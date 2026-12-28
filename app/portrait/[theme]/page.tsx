import type { Metadata } from "next";
import { headers } from "next/headers";
import { UNPAID_RETENTION_DAYS } from "@/lib/cleanup";
import { visitorCountry } from "@/lib/region";
import { notFound } from "next/navigation";
import PortraitPage from "@/components/portrait/PortraitPage";
import { getPortrait, PORTRAITS } from "@/lib/portraits";

/** Every theme's page is built ahead of time, and an unknown one answers with a real 404, as in app/action-figure/[pack]. */
export const instant = false;

export function generateStaticParams() {
  return PORTRAITS.map((theme) => ({ theme: theme.id }));
}

export async function generateMetadata({ params }: PageProps<"/portrait/[theme]">): Promise<Metadata> {
  const theme = getPortrait((await params).theme);
  return theme
    ? { title: `${theme.name} portrait from your photo · Unboxd`, description: `${theme.line}. Free preview, no sign-up.` }
    : { title: "Portrait not found · Unboxd" };
}

export default async function PortraitRoute({ params }: PageProps<"/portrait/[theme]">) {
  const { theme } = await params;
  if (!getPortrait(theme)) notFound();
  return <PortraitPage key={theme} themeId={theme} retentionDays={UNPAID_RETENTION_DAYS} guess={headers().then((sent) => visitorCountry(sent))} />;
}
