"use client";

import { useEffect } from "react";
import { rememberFigure } from "@/lib/myFigures";

/** Adds the figure being viewed to this browser's list (e.g. when opened from an email link). */
export function RememberFigure({ id }: { id: string }) {
  useEffect(() => {
    rememberFigure(id);
  }, [id]);
  return null;
}
