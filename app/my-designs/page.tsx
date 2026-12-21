import type { Metadata } from "next";
import SiteHeader from "@/components/SiteHeader";
import { UNPAID_RETENTION_DAYS } from "@/lib/cleanup";
import Spotlight from "./Spotlight";
import "./designs.css";

export const metadata: Metadata = {
  title: "My designs · Unboxd",
  robots: { index: false, follow: false },
};

export default async function MyDesignsPage() {
  const examples = process.env.NODE_ENV === "development"
    ? (await import("./_samples/collection")).samples
    : undefined;

  return (
    <main>
      <SiteHeader />
      <div className="designs-page">
        <Spotlight retentionDays={UNPAID_RETENTION_DAYS} examples={examples} />
      </div>
    </main>
  );
}
