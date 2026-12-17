import { clientIp, underHourlyLimit } from "@/lib/guard";
import { getOccasion } from "@/lib/occasions";
import { figureName } from "@/lib/presets";
import { getProduct } from "@/lib/products";
import { getStyle } from "@/lib/styles";
import { getGeneration, HD_BUCKET, PREVIEW_BUCKET, supabaseAdmin } from "@/lib/supabase";

/** Redraws per visitor per hour. Redrawing is free (sharp only), this just keeps the server calm. */
const REDRAWS_PER_HOUR = 30;

function bad(status: number, error: string) {
  return Response.json({ error }, { status });
}

/**
 * POST /api/figures/:id/name { name, age } → puts a new name and age on a figure's box before it is bought.
 * The box is drawn again from the saved plain artwork (art_path) with our own code: no AI call, no cost,
 * no free try used. An empty name shows the pack's name; an empty age leaves the age badge off.
 */
export async function POST(request: Request, ctx: RouteContext<"/api/figures/[id]/name">) {
  const { id } = await ctx.params;
  let body: { name?: unknown; age?: unknown };
  try {
    body = await request.json();
  } catch {
    return bad(400, "Expected JSON.");
  }
  const name = String(body.name ?? "").trim().slice(0, 20);
  const age = String(body.age ?? "").trim().slice(0, 6);

  const gen = await getGeneration(id);
  if (!gen) return bad(404, "We couldn't find this figure.");
  if (gen.is_paid) return bad(409, "This figure is unlocked, so its box is final.");
  if (!gen.art_path) return bad(409, "This figure keeps the name it was made with.");
  if (name === gen.pet_name && age === gen.age_label) return Response.json({ previewUrl: gen.preview_url });

  if (!(await underHourlyLimit("redraw", clientIp(request.headers), REDRAWS_PER_HOUR))) return bad(429, "That's a lot of changes! Try again in a few minutes.");

  const style = getStyle(gen.style ?? "");
  const preset = style?.getOption(gen.preset);
  const product = getProduct();
  if (!style || !preset || !product) return bad(409, "This figure keeps the name it was made with.");

  try {
    const supabase = supabaseAdmin();
    const art = await supabase.storage.from(HD_BUCKET).download(gen.art_path);
    if (art.error) throw art.error;

    const { full, preview } = await product.prepare({
      art: Buffer.from(await art.data.arrayBuffer()),
      name: figureName(name, preset.id),
      option: preset,
      ageLabel: age,
      occasion: getOccasion(preset.occasion),
    });

    // New file names, so browsers and the CDN never show the old box from cache.
    const version = Date.now().toString(36);
    const previewPath = `${id}-${version}.${preview.ext}`;
    const hdPath = `${id}-${version}.${full.ext}`;
    const uploads = await Promise.all([
      supabase.storage.from(PREVIEW_BUCKET).upload(previewPath, preview.data, { contentType: preview.contentType, upsert: false }),
      supabase.storage.from(HD_BUCKET).upload(hdPath, full.data, { contentType: full.contentType, upsert: false }),
    ]);
    for (const up of uploads) if (up.error) throw up.error;
    const previewUrl = supabase.storage.from(PREVIEW_BUCKET).getPublicUrl(previewPath).data.publicUrl;

    // Only while still unpaid: if it was bought a moment ago, the bought box stays.
    const { data: updated, error } = await supabase
      .from("generations")
      .update({ pet_name: name, age_label: age, preview_url: previewUrl, hd_path: hdPath })
      .eq("id", id)
      .eq("is_paid", false)
      .select("id");
    if (error) throw error;

    const oldPreview = decodeURIComponent(new URL(gen.preview_url).pathname.split("/").pop() ?? "");
    if (!updated?.length) {
      await Promise.all([supabase.storage.from(PREVIEW_BUCKET).remove([previewPath]), supabase.storage.from(HD_BUCKET).remove([hdPath])]);
      return bad(409, "This figure is unlocked, so its box is final.");
    }
    // The old box files are no longer used.
    await Promise.all([
      oldPreview ? supabase.storage.from(PREVIEW_BUCKET).remove([oldPreview]) : null,
      supabase.storage.from(HD_BUCKET).remove([gen.hd_path]),
    ]).catch((err) => console.error("[name] could not remove old files", err));

    return Response.json({ previewUrl });
  } catch (err) {
    console.error("[name] redraw failed", err);
    return bad(500, "Something went wrong updating the box. Please try again.");
  }
}
