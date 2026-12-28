"use client";

import { useRouter } from "next/navigation";
import { PORTRAITS } from "@/lib/portraits";

// A surprise theme anyone can try, without adding anything to a cart or starting a generation.
const surprises = PORTRAITS.filter((theme) => theme.kind === "single" && theme.suits === "Pets, people, groups");

export default function SurpriseGift() {
  const router = useRouter();
  return (
    <button type="button" aria-label="Mystery unboxing — surprise me with a portrait theme"
      className="absolute bottom-0 left-[72%] h-[40%] w-[28%] rounded-xl hover:ring-2 hover:ring-ink/15 md:left-[82%] md:h-full md:w-[13%]"
      onClick={() => router.push(`/portrait/${surprises[Math.floor(Math.random() * surprises.length)].id}`)} />
  );
}
