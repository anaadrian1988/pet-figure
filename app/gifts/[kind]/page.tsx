import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import GiftPage from "@/components/gifts/GiftPage";
import { UNPAID_RETENTION_DAYS } from "@/lib/cleanup";
import { getGift, GIFTS } from "@/lib/gifts";
import { visitorCountry } from "@/lib/region";

/** Built ahead of time, and an unknown gift answers with a real 404, as in app/portrait/[theme]. */
export const instant = false;

export function generateStaticParams() {
  return GIFTS.map(({ id }) => ({ kind: id }));
}

export async function generateMetadata({ params }: PageProps<"/gifts/[kind]">): Promise<Metadata> {
  const gift = getGift((await params).kind);
  return gift
    ? { title: `${gift.name} from your photo · Unboxd`, description: `${gift.many} with your pet, your family or you, drawn from your own photo. Free preview, no sign-up.` }
    : { title: "Gift not found · Unboxd" };
}

export default async function GiftRoute({ params }: PageProps<"/gifts/[kind]">) {
  const { kind } = await params;
  if (!getGift(kind)) notFound();
  return <GiftPage key={kind} kind={kind} retentionDays={UNPAID_RETENTION_DAYS} guess={headers().then((sent) => visitorCountry(sent))} />;
}
