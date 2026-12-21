import { notFound } from "next/navigation";
import SiteFooter from "@/components/SiteFooter";
import "../review.css";

export default function FooterPreview() {
  if (process.env.NODE_ENV !== "development") notFound();

  return (
    <main className="nav-sample pt-2">
      <SiteFooter still />
    </main>
  );
}
