"use client";

import { ArrowLeft, ChevronLeft, ChevronRight, Upload } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import { ExampleSlider, LiveBox, TINT, useDragScroll } from "@/components/figure/packShared";
import { cropToFile, DEFAULT_FRAMING } from "@/components/PhotoFramer";
import { getKeptPhoto, keepPhoto } from "@/lib/keptPhoto";
import { rememberFigure } from "@/lib/myFigures";
import { PRESETS } from "@/lib/presets";
import { SUBJECTS, type Subject } from "@/lib/subject";

/** Originals can be large because we crop and shrink them in the browser before upload. */
const MAX_ORIGINAL_BYTES = 25 * 1024 * 1024;
/** Limit when the browser can't crop the photo (e.g. HEIC on desktop Chrome) and sends it as-is. */
const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;
const ACCEPT = "image/jpeg,image/png,image/webp,image/heic,image/heif";

const LOADING_STEPS = [
  "Sniffing out the best side…",
  "Melting the plastic…",
  "Painting every whisker…",
  "Snapping on the accessories…",
  "Sealing the blister pack…",
  "Printing the box art…",
];

/**
 * upload: the uploader. kept: a photo is already here (from another pack or an earlier figure), so one
 * tap makes this pack with it. who: we couldn't tell who is in the photo, so we ask. making: in progress.
 */
type Stage = "upload" | "kept" | "who" | "making";

/**
 * One pack's own page (/action-figure/[pack]), built like Evertiles' style page in our colours and fonts:
 * the pack's big example, and the uploader as the only step. Choosing a photo starts the figure straight
 * away (through /api/generate and its guard); the name and age are added on the result page afterwards.
 * Under it, "Try another pack" makes a different pack from the same photo.
 */
export default function PackPage({ packId }: { packId: string }) {
  const router = useRouter();
  const [id, setId] = useState(packId);
  const pack = PRESETS.find((p) => p.id === id) ?? PRESETS[0];

  const [photo, setPhoto] = useState(() => getKeptPhoto());
  const [pending, setPending] = useState<{ file: File; src: string } | null>(null);
  const [stage, setStage] = useState<Stage>(() => (getKeptPhoto() ? "kept" : "upload"));
  const [error, setError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const [progress, setProgress] = useState(0);
  const strip = useDragScroll<HTMLDivElement>();
  const top = useRef<HTMLDivElement>(null);
  /** Bumped for each new photo, so a late "who's in it" answer for an older photo is ignored. */
  const photoRun = useRef(0);

  /** The photo on show: a new one while we check who is in it, otherwise the kept one. */
  const shown = pending?.src ?? photo?.src;
  const look = { name: "", age: "", photo: shown ?? null };

  // Pretend progress while the real request runs: quick at first, then slowing, never reaching the end.
  useEffect(() => {
    if (stage !== "making") return;
    const t0 = Date.now();
    const t = setInterval(() => setProgress(92 * (1 - Math.exp(-(Date.now() - t0) / 12000))), 250);
    return () => clearInterval(t);
  }, [stage]);

  async function make(packIdToMake: string, kept: { file: File; src: string; subject: Subject }) {
    setError(null);
    setProgress(0);
    setStage("making");
    keepPhoto(kept);
    setPhoto(kept);
    setPending(null);

    try {
      // Send a 4:5 centred crop, shrunk in the browser; the original if this browser can't read the photo.
      const img = new window.Image();
      img.src = kept.src;
      const size = await img
        .decode()
        .then(() => ({ w: img.naturalWidth, h: img.naturalHeight }))
        .catch(() => null);
      const cropped = size ? await cropToFile(kept.src, size, DEFAULT_FRAMING) : null;
      const upload = cropped ?? kept.file;
      if (!cropped && upload.size > MAX_UPLOAD_BYTES) {
        throw new Error("This photo is too large to send as-is. Try a JPG or PNG under 10 MB.");
      }

      const body = new FormData();
      body.set("photo", upload);
      body.set("preset", packIdToMake);
      body.set("subject", kept.subject);
      const res = await fetch("/api/generate", { method: "POST", body });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        // A photo we can't use needs a new one; anything else can be tried again with the same photo.
        if (res.status === 422) setPhoto(null);
        throw Object.assign(new Error(json.error ?? "Something went wrong. Please try again."), { status: res.status });
      }
      rememberFigure(json.id);
      router.push(`/result/${json.id}`);
      // Coming back to this page later: the photo is still here, one tap makes another pack.
      setStage("kept");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
      setStage((err as { status?: number }).status === 422 ? "upload" : "kept");
    }
  }

  function takePhoto(f: File | undefined) {
    setError(null);
    if (!f) return;
    if (!f.type.startsWith("image/")) return setError("That doesn't look like a photo.");
    if (f.size > MAX_ORIGINAL_BYTES) return setError("Photo must be under 25 MB.");

    const src = URL.createObjectURL(f);
    const run = ++photoRun.current;
    setPending({ file: f, src });
    setProgress(0);
    setStage("making");
    // Who's in the photo shapes the figure's body (lib/subject.ts). Checked in the browser; asked only when unsure.
    import("@/lib/detectSubject")
      .then(({ detectSubject }) => detectSubject(src))
      .catch(() => null)
      .then((guess) => {
        if (run !== photoRun.current) return;
        if (guess) make(id, { file: f, src, subject: guess });
        else setStage("who");
      });
  }

  function switchTo(next: string) {
    if (stage === "making") return;
    setId(next);
    window.history.replaceState(null, "", `/action-figure/${next}`);
    top.current?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    // With a photo already here, the new pack starts straight away.
    if (photo) make(next, photo);
  }

  const uploader = (
    <label
      onDragOver={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragging(false);
        takePhoto(e.dataTransfer.files[0]);
      }}
      className={`group relative mt-5 flex cursor-pointer flex-col items-center rounded-2xl border-[1.5px] border-dashed px-4 pb-5 pt-7 transition-colors ${
        dragging ? "border-toy-red bg-toy-yellow/35" : error ? "border-toy-red bg-toy-yellow/15" : "border-[#f2c200] bg-toy-yellow/15 hover:bg-toy-yellow/25"
      }`}
    >
      {/* The hanging tab of a toy package, so the box reads as the empty slot the figure goes into. */}
      <span className="absolute -top-[9px] left-1/2 h-4 w-14 -translate-x-1/2 rounded-full border-[1.5px] border-dashed border-[#f2c200] bg-cream" aria-hidden />

      {/* Three empty polaroids fanned out behind the upload button. */}
      <span className="relative block h-20 w-40" aria-hidden>
        {[
          { e: "🐶", c: "-rotate-12 left-3" },
          { e: "🧑", c: "rotate-12 right-3" },
          { e: "🐱", c: "rotate-0 left-1/2 -translate-x-1/2 -top-1" },
        ].map((p) => (
          <span
            key={p.e}
            className={`absolute top-1 grid h-[4.5rem] w-14 place-items-start bg-white p-1 pb-3 shadow-[0_2px_6px_rgba(20,20,20,0.12)] transition-transform group-hover:-translate-y-0.5 ${p.c}`}
          >
            <span className="grid h-full w-full place-items-center bg-toy-sky/40 text-xl">{p.e}</span>
          </span>
        ))}
        <span className="absolute -bottom-2 left-1/2 grid h-10 w-10 -translate-x-1/2 place-items-center rounded-full bg-toy-red text-white shadow-[0_3px_8px_rgba(229,38,46,0.35)] transition-transform group-hover:scale-105">
          <Upload className="h-5 w-5" strokeWidth={2.5} aria-hidden />
        </span>
      </span>

      <span className="mt-5 font-display text-lg">{dragging ? "Drop it here" : "Add your photo"}</span>
      <span className="mt-0.5 text-sm text-ink/65">
        Tap to choose<span className="hidden md:inline">, or drop it here</span>. We start right away.
      </span>
      {error ? (
        <span role="alert" className="mt-3 rounded-full bg-toy-red px-3 py-1 text-xs font-bold text-white">
          {error}
        </span>
      ) : (
        <span className="mt-3 flex flex-wrap justify-center gap-1.5 text-[11px] font-semibold text-ink/70">
          {["Bright light", "Face showing", "One pet or person"].map((t) => (
            <span key={t} className="rounded-full bg-white px-2.5 py-0.5 shadow-[0_1px_3px_rgba(20,20,20,0.08)]">
              <span className="text-emerald-600">✓</span> {t}
            </span>
          ))}
        </span>
      )}
      <input
        type="file"
        accept={ACCEPT}
        className="sr-only"
        onChange={(e) => {
          takePhoto(e.target.files?.[0]);
          e.target.value = ""; // allow picking the same photo again
        }}
      />
    </label>
  );

  return (
    <main className="flex flex-1 flex-col *:w-full">
      <SiteHeader />

      <div ref={top} className="mx-auto max-w-4xl scroll-mt-20 px-5 pb-16 md:px-6">
        <Link href="/action-figure" className="inline-flex items-center gap-1.5 pt-3 text-sm text-ink/70 transition-colors hover:text-ink">
          <ArrowLeft className="h-4 w-4" aria-hidden />
          All packs
        </Link>

        <div className="mt-3 md:grid md:grid-cols-2 md:items-center md:gap-10 md:pt-4">
          {/* Square on phones (so the upload stays near the top), 3:4 on wider screens. */}
          <div className="relative">
            <ExampleSlider key={pack.id} pack={pack} look={look} big className="aspect-square rounded-2xl md:aspect-[3/4]" />
            {stage === "making" && (
              <div className="absolute inset-0 grid place-items-center rounded-2xl bg-white/45 backdrop-blur-[3px]">
                <span className="rounded-full bg-white px-4 py-1.5 font-display text-sm shadow-[0_2px_8px_rgba(20,20,20,0.12)]">Boxing up…</span>
              </div>
            )}
          </div>

          <div className="mt-5 text-center md:mt-0">
            <h1 className="font-display text-xl leading-tight sm:text-2xl">{pack.label} action figure</h1>
            <p className="mt-1.5 text-sm text-ink/65">
              Your photo boxed up as a {pack.tagline.toLowerCase()}. Keep it as a download, or get it as a sticker or a card.
            </p>

            {stage === "upload" && uploader}

            {stage === "kept" && photo && (
              <div className="mt-5 flex items-center gap-4 rounded-2xl bg-white p-4 text-left shadow-[0_2px_10px_rgba(20,20,20,0.08)]">
                <span className="w-16 shrink-0 -rotate-6 bg-white p-1 pb-3 shadow-[0_2px_6px_rgba(20,20,20,0.15)]">
                  {/* eslint-disable-next-line @next/next/no-img-element -- local object URL */}
                  <img src={photo.src} alt="" className="aspect-square w-full object-cover" />
                </span>
                <div className="min-w-0 flex-1">
                  <button
                    type="button"
                    onClick={() => make(pack.id, photo)}
                    className="btn-tint w-full rounded-xl bg-toy-red px-4 py-3 font-display text-sm text-white"
                  >
                    Make my {pack.label}
                  </button>
                  <label className="mt-2 block cursor-pointer text-center text-xs text-ink/65 underline underline-offset-4 transition-colors hover:text-ink">
                    Use another photo
                    <input
                      type="file"
                      accept={ACCEPT}
                      className="sr-only"
                      onChange={(e) => {
                        takePhoto(e.target.files?.[0]);
                        e.target.value = "";
                      }}
                    />
                  </label>
                  {error && (
                    <p role="alert" className="mt-2 text-center text-xs font-bold text-toy-red">
                      {error}
                    </p>
                  )}
                </div>
              </div>
            )}

            {stage === "who" && pending && (
              <div className="mt-5 rounded-2xl bg-white p-4 shadow-[0_2px_10px_rgba(20,20,20,0.08)]">
                <p className="font-display text-base">Who&apos;s in the photo?</p>
                <p className="mt-0.5 text-sm text-ink/65">So the figure gets the right paws, wings or hands.</p>
                <div className="mt-3 grid grid-cols-3 gap-1.5" role="radiogroup" aria-label="Who's in the photo">
                  {SUBJECTS.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      role="radio"
                      aria-checked={false}
                      onClick={() => make(pack.id, { ...pending, subject: s.id })}
                      className="btn-tint flex items-center justify-center gap-1 whitespace-nowrap rounded-full bg-cream px-1 py-1.5 text-xs font-bold"
                    >
                      <Image src={s.icon} alt="" width={16} height={16} className="h-4 w-4" />
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {stage === "making" && (
              <div role="status" aria-live="polite" className="mt-5 flex items-center gap-4 rounded-2xl bg-white p-4 text-left shadow-[0_2px_10px_rgba(20,20,20,0.08)]">
                <span className="w-16 shrink-0 -rotate-6 bg-white p-1 pb-3 shadow-[0_2px_6px_rgba(20,20,20,0.15)]">
                  {/* eslint-disable-next-line @next/next/no-img-element -- local object URL */}
                  {shown && <img src={shown} alt="" className="aspect-square w-full object-cover" />}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-display text-base">Boxing up your figure</p>
                  <p className="mt-0.5 truncate text-sm text-ink/65">
                    {LOADING_STEPS[Math.min(LOADING_STEPS.length - 1, Math.floor((progress / 92) * LOADING_STEPS.length))]}
                  </p>
                  <div className="mt-2.5 h-2 overflow-hidden rounded-full bg-toy-yellow/30">
                    <div className="h-full rounded-full bg-toy-red transition-[width] duration-300 ease-linear" style={{ width: `${progress}%` }} />
                  </div>
                  <p className="mt-2 text-xs text-ink/55">Usually 20–40 seconds. Keep this tab open.</p>
                </div>
              </div>
            )}

            <p className="mt-3 flex justify-center gap-x-4 whitespace-nowrap text-xs text-ink/70 sm:text-sm">
              <span>
                <span className="text-emerald-600">✓</span> Free preview
              </span>
              <span>
                <span className="text-emerald-600">✓</span> No sign-up
              </span>
              <span>
                <span className="text-emerald-600">✓</span> Ready in ~30s
              </span>
            </p>
          </div>
        </div>

        {/* The same photo in every other pack. With a photo here, one tap makes that pack. Drag, swipe or use the arrows. */}
        <section id="more-packs" className="mt-16 scroll-mt-20 border-t-[0.5px] border-ink/10 pt-10 md:mt-24">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-lg sm:text-xl">{photo ? "Your photo in other packs" : "Try another pack"}</h2>
              <p className="mt-0.5 text-sm text-ink/60">{photo ? "Tap one to make it." : `${PRESETS.length} packs to choose from.`}</p>
            </div>
            <div className="flex shrink-0 gap-1.5">
              {[
                { d: -1, label: "Earlier packs", Icon: ChevronLeft },
                { d: 1, label: "More packs", Icon: ChevronRight },
              ].map((b) => (
                <button
                  key={b.d}
                  type="button"
                  aria-label={b.label}
                  onClick={() => strip.current?.scrollBy({ left: b.d * strip.current.clientWidth * 0.8, behavior: "smooth" })}
                  className="btn-tint grid h-9 w-9 place-items-center rounded-full bg-white text-ink shadow-[0_1px_4px_rgba(20,20,20,0.12)]"
                >
                  <b.Icon className="h-[18px] w-[18px]" strokeWidth={2.5} aria-hidden />
                </button>
              ))}
            </div>
          </div>
          <div
            ref={strip}
            className="mt-4 flex cursor-grab snap-x snap-mandatory gap-3 overflow-x-auto overscroll-x-contain pb-2 pt-1.5 [scrollbar-width:none] sm:gap-4 [&::-webkit-scrollbar]:hidden"
          >
            {PRESETS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => switchTo(p.id)}
                disabled={stage === "making"}
                aria-pressed={p.id === pack.id}
                className="group w-28 shrink-0 snap-start pl-0.5 text-center disabled:cursor-wait sm:w-32"
              >
                <div
                  className={`grid aspect-[3/4] place-items-center rounded-xl ${TINT[p.category]} ${p.id === pack.id ? "ring-2 ring-ink ring-offset-2 ring-offset-cream" : ""}`}
                >
                  <LiveBox pack={p} look={{ name: "", age: "", photo: photo?.src ?? null }} className="w-[60%] transition-transform group-hover:-rotate-3" />
                </div>
                <span className={`mt-2 block truncate text-xs ${p.id === pack.id ? "font-bold" : "text-ink/70"}`}>{p.label}</span>
              </button>
            ))}
          </div>
        </section>
      </div>

      <SiteFooter />
    </main>
  );
}
