import type { Metadata } from "next";
import { notFound } from "next/navigation";
import PackPage from "@/components/figure/PackPage";
import { getPackExamples } from "@/lib/packExamples";
import { figureProducts } from "@/lib/pricing";
import { getPreset, PRESETS } from "@/lib/presets";

/**
 * Every pack's page is built ahead of time, so reading `params` at the top costs nothing, and it lets
 * an unknown pack answer with a real 404. `instant = false` says this wait is intended.
 */
export const instant = false;

export function generateStaticParams() {
  return PRESETS.map((p) => ({ pack: p.id }));
}

export async function generateMetadata({ params }: PageProps<"/action-figure/[pack]">): Promise<Metadata> {
  const pack = getPreset((await params).pack);
  return pack
    ? { title: `${pack.label} action figure from your photo · Unboxd`, description: `Your photo boxed up as a retro ${pack.label.toLowerCase()} action figure. Free preview, no sign-up.` }
    : { title: "Pack not found · Unboxd" };
}

/**
 * One pack's page: its examples and the photo uploader (components/figure/PackPage.tsx). With
 * generateStaticParams, params are read here (not inside Suspense) so unknown packs get a real 404.
 */
export default async function PackRoute({ params }: PageProps<"/action-figure/[pack]">) {
  const { pack } = await params;
  if (!getPreset(pack)) notFound();
  return <PackPage packId={pack} examples={getPackExamples()} products={figureProducts} />;
}
