import { notFound } from "next/navigation";
import { Suspense } from "react";
import Review from "./Review";
import "../my-designs/preview/preview.css";
import "./review.css";

export const metadata = { title: "Gift pricing · Local preview", robots: { index: false } };

export default function PricingReview() {
  if (process.env.NODE_ENV !== "development") notFound();
  return <Suspense><Review /></Suspense>;
}
