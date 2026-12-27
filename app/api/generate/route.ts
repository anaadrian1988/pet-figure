import { createHash, randomUUID } from "node:crypto";
import { clientIp, guardedCall } from "@/lib/guard";
import { getOccasion } from "@/lib/occasions";
import { figureName } from "@/lib/presets";
import { getProduct } from "@/lib/products";
import { showWithdrawalNotice, visitorCountry } from "@/lib/region";
import { getStyle } from "@/lib/styles";
import { parseSubject } from "@/lib/subject";
import { HD_BUCKET, PREVIEW_BUCKET, supabaseAdmin } from "@/lib/supabase";

export const maxDuration = 120;

const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;
const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/heic", "image/heif"]);

function bad(status: number, error: string, extra?: Record<string, unknown>) {
  return Response.json({ error, ...extra }, { status });
}

export async function POST(request: Request) {
  // 1. Validate input before spending a rate-limit slot.
  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return bad(400, "Expected multipart/form-data.");
  }

  const photo = form.get("photo");
  const petName = String(form.get("petName") ?? "").trim().slice(0, 20);
  // The form doesn't send a style yet; every figure is a pet figure until there are more styles.
  const style = getStyle(String(form.get("style") ?? ""));
  const preset = style?.getOption(String(form.get("preset") ?? ""));
  const product = getProduct();
  // The pack's occasion (if any) sets the card texts.
  const occasion = getOccasion(preset?.occasion);
  // Who is in the photo (checked in the browser, confirmed by the visitor); every prompt is built for it.
  const subject = parseSubject(form.get("subject"));
  // Name and age are optional: they can be added on the result page once the figure is ready
  // (redrawing the box is free). An empty name shows the pack's name; an empty age, no age badge.
  const ageLabel = String(form.get("age") ?? "").trim().slice(0, 6);

  if (!(photo instanceof File) || photo.size === 0) return bad(400, "Please upload a photo.");
  if (photo.size > MAX_UPLOAD_BYTES) return bad(413, "That photo is over 10 MB. Try a smaller one.");
  if (!ALLOWED_TYPES.has(photo.type)) return bad(415, "Please upload a JPG, PNG, WEBP or HEIC photo.");
  if (!style || !product || !product.accepts.includes(style.produces)) return bad(400, "That style isn't available.");
  if (!preset) return bad(400, "Pick an accessory pack.");
  if (!subject) return bad(400, "Tell us who's in the photo.");

  // 2 + 3. Generate through the guard: free tries per visitor, today's free budget (grows with
  //        sales), the hard daily ceiling, alerts, and the fal safety checker.
  const ip = clientIp(request.headers);
  let refundTry: (() => Promise<void>) | null = null;
  try {
    const generated = await guardedCall(
      { kind: "free", feature: style.id, ip, costCents: style.costCents, tries: style.freeTries },
      (p) => p.fal.editImage({ model: style.model, prompt: style.buildPrompt(preset, subject), photo, imageSize: style.imageSize }),
    );
    if (!generated.ok) {
      switch (generated.reason) {
        case "tries":
          return bad(429, "You've made a lot of figures today! Come back tomorrow to make more.", { remaining: 0 });
        case "unsafe":
          return bad(422, "We couldn't use that photo. Try a different one.");
        default:
          return bad(503, "We're very busy today and have paused new previews. Please try again tomorrow!");
      }
    }
    refundTry = generated.refundTry;
    const raw = generated.value;

    // 4. Let the product build its files: the clean HD file and the watermarked preview.
    const { full, preview } = await product.prepare({ art: raw, name: figureName(petName, preset.id), option: preset, ageLabel, occasion });

    // 5. Store in Supabase. The plain art (before the card layout) is kept privately so other
    //    products can be made from the same design later.
    const id = randomUUID();
    const supabase = supabaseAdmin();
    const previewPath = `${id}.${preview.ext}`;
    const hdPath = `${id}.${full.ext}`;
    const artPath = `${id}-art.png`;

    const uploads = await Promise.all([
      supabase.storage.from(PREVIEW_BUCKET).upload(previewPath, preview.data, { contentType: preview.contentType, upsert: false }),
      supabase.storage.from(HD_BUCKET).upload(hdPath, full.data, { contentType: full.contentType, upsert: false }),
      supabase.storage.from(HD_BUCKET).upload(artPath, raw, { contentType: "image/png", upsert: false }),
    ]);
    for (const up of uploads) if (up.error) throw up.error;

    const previewUrl = supabase.storage.from(PREVIEW_BUCKET).getPublicUrl(previewPath).data.publicUrl;

    const { error: insertError } = await supabase.from("generations").insert({
      id,
      pet_name: petName,
      style: style.id,
      preset: preset.id,
      age_label: ageLabel,
      preview_url: previewUrl,
      hd_path: hdPath,
      art_path: artPath,
      ip_hash: createHash("sha256").update(`${ip}:${process.env.IP_HASH_SALT ?? ""}`).digest("hex"),
      is_paid: false,
    });
    if (insertError) throw insertError;

    return Response.json({ id, previewUrl, withdrawalNotice: showWithdrawalNotice(request.headers), country: visitorCountry(request.headers) });
  } catch (err) {
    console.error("[generate] failed", err);
    // The visitor gets their try back; money already spent stays counted in today's budget.
    if (refundTry) await refundTry();
    return bad(500, "Something went wrong making your figure. Your free try wasn't used. Please try again.");
  }
}
