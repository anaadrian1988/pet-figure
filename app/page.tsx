import type { Metadata } from "next";
import HomePage from "@/components/home/HomePage";

export const metadata: Metadata = {
  title: "Unboxd: personalised gifts from your photos",
  description:
    "Action figures, portraits and storybooks made from your photos, for pets and their humans. See a free preview first.",
};

/** Home: the Unboxd shelf of gifts and the three products. The action figure lives at /action-figure. */
export default function Home() {
  return <HomePage />;
}
