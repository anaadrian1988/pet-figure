import type { Metadata } from "next";
import ClosePage from "@/components/ClosePage";
import SiteHeader from "@/components/SiteHeader";
import { UNPAID_RETENTION_DAYS } from "@/lib/cleanup";
import MyDesigns from "./MyDesigns";
import { samples } from "./_samples/collection";

export const metadata: Metadata = {
  title: "My designs · Unboxd",
  robots: { index: false, follow: false },
};

/** The sample designs show on the live site too for now; drop `examples` to hide them again. */
export default function MyDesignsPage() {
  return (
    <main>
      <SiteHeader back={<ClosePage plain />} />
      <MyDesigns retentionDays={UNPAID_RETENTION_DAYS} examples={samples} />
    </main>
  );
}
