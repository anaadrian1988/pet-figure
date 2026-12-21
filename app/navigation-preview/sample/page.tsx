import "../review.css";
import { notFound } from "next/navigation";
import { HeaderView } from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import ProductPicker from "@/components/home/ProductPicker";

export default function SamplePage() {
  if (process.env.NODE_ENV !== "development") notFound();

  return (
    <main className="nav-sample">
      <HeaderView counts={{ designs: 6, cart: 2 }} initiallyOpen />
      <ProductPicker />
      <SiteFooter still />
    </main>
  );
}
