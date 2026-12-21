"use client";

import { useEffect, useState } from "react";
import type { FigureSummary } from "@/app/api/figures/route";
import { forgetFigures, useSavedFigures } from "@/lib/myFigures";

/** Fetch only designs remembered by this browser. The server decides purchase status. */
export function useFigureSummaries() {
  const saved = useSavedFigures();
  const ids = saved?.map((f) => f.id).join(",");
  const [result, setResult] = useState<{ ids: string; figures: FigureSummary[] | null; now: number }>();
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!ids) return;
    const controller = new AbortController();
    async function load(key: string) {
      try {
        const response = await fetch(`/api/figures?ids=${key}`, { signal: controller.signal, cache: "no-store" });
        if (!response.ok) throw new Error("Could not load designs");
        const { figures }: { figures: FigureSummary[] } = await response.json();
        if (controller.signal.aborted) return;
        const found = new Set(figures.map((f) => f.id));
        setResult({ ids: key, figures, now: Date.now() });
        // Only a successful lookup can tell us which saved previews were cleaned up.
        forgetFigures(key.split(",").filter((id) => !found.has(id)));
      } catch {
        if (!controller.signal.aborted) setResult({ ids: key, figures: null, now: Date.now() });
      }
    }
    void load(ids);
    return () => controller.abort();
  }, [ids, attempt]);

  useEffect(() => {
    const refresh = () => {
      if (document.visibilityState === "visible") setAttempt((n) => n + 1);
    };
    document.addEventListener("visibilitychange", refresh);
    return () => document.removeEventListener("visibilitychange", refresh);
  }, []);

  function retry() {
    setResult(undefined);
    setAttempt((n) => n + 1);
  }

  const figures = result?.figures?.filter((figure) => saved?.some((item) => item.id === figure.id)) ?? [];
  return {
    loading: !saved || (!!ids && result?.ids !== ids && !figures.length),
    error: !!ids && result?.ids === ids && !result.figures,
    figures,
    now: result?.now ?? 0,
    retry,
  };
}
