import type { Metadata } from "next";
import SiteHeader from "@/components/SiteHeader";
import { UNPAID_RETENTION_DAYS } from "@/lib/cleanup";
import Spotlight from "./Spotlight";
import { samples } from "./_samples/collection";
import "./designs.css";

export const metadata: Metadata = {
  title: "My designs · Unboxd",
  robots: { index: false, follow: false },
};

/** The sample designs show on the live site too for now; drop `examples` to hide them again. */
export default function MyDesignsPage() {
  return (
    <main>
      <SiteHeader />
      <div className="designs-page">
        <Spotlight retentionDays={UNPAID_RETENTION_DAYS} examples={samples} />
      </div>
    </main>
  );
}
