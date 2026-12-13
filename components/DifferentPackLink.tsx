"use client";

import Link from "next/link";
import { keepForm } from "@/lib/keepForm";

/** Back to the form with the same photo, name and age, so only the pack needs choosing. */
export default function DifferentPackLink() {
  return (
    <Link
      href="/action-figure#make"
      onNavigate={keepForm}
      className="block text-center text-sm font-bold underline underline-offset-4"
    >
      Try a different accessory pack
    </Link>
  );
}
