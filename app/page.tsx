import type { Metadata } from "next";
import HomePage from "@/components/home/HomePage";

export const metadata: Metadata = {
  title: "Unboxd: personalised gifts from your photos",
  description:
    "Figures, storybooks, mugs and more, made from your photos, for pets and their humans. See a free preview first.",
};

/** Home: the Unboxd shelf of gifts and "Who is it for?". The pet action figure lives at /pets/action-figure. */
export default function Home() {
  return <HomePage />;
}
