import { notFound } from "next/navigation";
import { Suspense } from "react";
import Templates from "./Templates";
import "./templates.css";

export const metadata = { title: "Pricing samples · Local preview", robots: { index: false } };

export default function Sample() {
  if (process.env.NODE_ENV !== "development") notFound();
  return <Suspense><Templates /></Suspense>;
}
