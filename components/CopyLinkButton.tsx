"use client";

import { useState } from "react";

/** Copies the current figure URL so the user can share their collectible easily. */
export default function CopyLinkButton() {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard blocked in some embedded contexts; ignore gracefully.
    }
  }

  return (
    <button
      type="button"
      onClick={copy}
      className="btn-tint mt-3 w-full rounded-2xl border-[0.5px] border-ink bg-toy-yellow px-5 py-3 text-center font-display text-sm"
    >
      {copied ? "✓ Link copied!" : "Share figure link"}
    </button>
  );
}
