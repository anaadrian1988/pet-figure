"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useGoBack } from "@/lib/useGoBack";

const place = (icon?: boolean) => icon ? "grid size-11 place-items-center" : "inline-flex min-h-11 items-center gap-1.5 text-[14px] text-ink/70 hover:text-ink";
const content = (label: string, icon?: boolean) => <><ArrowLeft size={icon ? 23 : 15} aria-hidden /> <span className={icon ? "sr-only" : ""}>{label}</span></>;

/** To a fixed page, such as every pack. In the top bar it is only the arrow (`icon`). */
export function BackTo({ href, label, icon }: { href: string; label: string; icon?: boolean }) {
  return <Link href={href} className={place(icon)}>{content(label, icon)}</Link>;
}

/** Back to where the visitor was. In the top bar it is only the arrow (`icon`). */
export default function BackLink({ fallback, icon }: { fallback: string; icon?: boolean }) {
  const back = useGoBack(fallback);
  return <button type="button" onClick={back} className={place(icon)}>{content("Back", icon)}</button>;
}
