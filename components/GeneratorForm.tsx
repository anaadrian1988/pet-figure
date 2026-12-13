"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { CATEGORIES, MAX_PACKS_PER_TAB, POPULAR_PACK_IDS, PRESETS, type PackCategory } from "@/lib/presets";

type PackTab = "popular" | PackCategory;
const PACK_TABS: { id: PackTab; label: string }[] = [{ id: "popular", label: "Popular" }, ...CATEGORIES];

const byId = (id: string) => PRESETS.find((p) => p.id === id);

function packsInTab(tab: PackTab) {
  return tab === "popular"
    ? POPULAR_PACK_IDS.map(byId).filter((p) => p !== undefined)
    : PRESETS.filter((p) => p.category === tab);
}

/** The category tabs in rows of three. */
const TAB_ROWS = Array.from({ length: Math.ceil(PACK_TABS.length / 3) }, (_, i) => PACK_TABS.slice(i * 3, i * 3 + 3));
/** Every tab reserves this many tile slots, so the pack area keeps the same height and the
 * button below never moves when switching tabs. */
const PACK_SLOTS = MAX_PACKS_PER_TAB;
import PhotoFramer, { cropToFile, DEFAULT_FRAMING, type Framing } from "@/components/PhotoFramer";
import { takeKeepForm } from "@/lib/keepForm";
import { rememberFigure } from "@/lib/myFigures";
import NotoEmoji from "@/components/NotoEmoji";
import Image from "next/image";
import { SUBJECTS, type Subject } from "@/lib/subject";

/** Originals can be large because we crop and shrink them in the browser before upload. */
const MAX_ORIGINAL_BYTES = 25 * 1024 * 1024;
/** Limit when the browser can't crop the photo (e.g. HEIC on desktop Chrome) and sends it as-is. */
const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;

const LOADING_STEPS = [
  "Sniffing out the best side…",
  "Melting the plastic…",
  "Painting every whisker…",
  "Snapping on the accessories…",
  "Sealing the blister pack…",
  "Printing the box art…",
];

/**
 * Next.js keeps this page alive (hidden) after the visitor leaves, so the form starts fresh each time it is
 * shown again. Two exceptions: a figure still being made, and "Try a different accessory pack", which brings
 * the visitor back with the same photo, name and age (lib/keepForm.ts).
 */
export default function GeneratorForm() {
  const [run, setRun] = useState(0);
  const shownBefore = useRef(false);
  const building = useRef(false);
  const photoUrl = useRef<string | null>(null);

  useLayoutEffect(() => {
    const keep = takeKeepForm();
    if (shownBefore.current && !keep && !building.current) {
      if (photoUrl.current) URL.revokeObjectURL(photoUrl.current);
      photoUrl.current = null;
      setRun((n) => n + 1);
    }
    shownBefore.current = true;
  }, []);

  return (
    <Form
      key={run}
      onPhotoUrl={(url) => {
        photoUrl.current = url;
      }}
      onBuilding={(now) => {
        building.current = now;
      }}
    />
  );
}

function Form({ onPhotoUrl, onBuilding }: { onPhotoUrl: (url: string) => void; onBuilding: (now: boolean) => void }) {
  const router = useRouter();
  const fileInput = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [framing, setFraming] = useState<Framing>(DEFAULT_FRAMING);
  /** Natural size once the photo loads; "unsupported" if this browser can't display it. */
  const [photoSize, setPhotoSize] = useState<{ w: number; h: number } | "unsupported" | null>(null);
  const [petName, setPetName] = useState("");
  const [age, setAge] = useState("");
  /** Chosen pack id. Starts on the first pack and stays selected while browsing other tabs. */
  const [preset, setPreset] = useState<string>(PRESETS[0].id);
  const [tab, setTab] = useState<PackTab>("popular");
  const [isDragging, setIsDragging] = useState(false);
  const [busy, setBusy] = useState(false);
  const [step, setStep] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const selectedPreset = byId(preset);

  // Who is in the photo. Guessed in the browser when a photo is picked (lib/detectSubject.ts),
  // shown as a chip the visitor can change; every prompt is built for it.
  const [subject, setSubject] = useState<Subject | null>(null);
  const [checkingSubject, setCheckingSubject] = useState(false);
  const [choosingSubject, setChoosingSubject] = useState(false);
  /** Bumped for each new photo, so a late guess for an old photo is ignored. */
  const detectRun = useRef(0);
  /** Set when the visitor picks a chip, so a guess arriving later never replaces their choice. */
  const pickedSubject = useRef(false);

  function checkSubject(src: string) {
    const run = ++detectRun.current;
    pickedSubject.current = false;
    setSubject(null);
    setChoosingSubject(false);
    setCheckingSubject(true);
    import("@/lib/detectSubject")
      .then(({ detectSubject }) => detectSubject(src))
      .catch(() => null)
      .then((guess) => {
        if (run !== detectRun.current) return;
        setCheckingSubject(false);
        if (pickedSubject.current) return;
        setSubject(guess);
        if (!guess) setChoosingSubject(true);
      });
  }

  // In-memory URL for showing the picked photo. It's released only when a different photo is
  // picked, not in an effect cleanup: Next.js runs cleanups when it hides this page during
  // navigation, which would break the photo when the user comes back.
  const [previewSrc, setPreviewSrc] = useState<string | null>(null);

  useEffect(() => {
    if (!busy) return;
    const t = setInterval(() => setStep((s) => Math.min(s + 1, LOADING_STEPS.length - 1)), 5000);
    return () => clearInterval(t);
  }, [busy]);

  // The progress card is much shorter than the form it replaces, so bring it into view.
  const progressRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!busy || !progressRef.current) return;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    progressRef.current.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
  }, [busy]);

  // Photo errors show at the photo; all others float above the button. Neither takes extra
  // space, so nothing below the form moves. Each error scrolls its spot into view; the counter
  // re-triggers this even when the same message is shown twice in a row.
  const [errorAt, setErrorAt] = useState<"photo" | "button">("button");
  const photoAreaRef = useRef<HTMLDivElement>(null);
  const buttonErrorRef = useRef<HTMLParagraphElement>(null);
  const [errorCount, setErrorCount] = useState(0);
  function fail(message: string, at: "photo" | "button" = "button") {
    setError(message);
    setErrorAt(at);
    setErrorCount((n) => n + 1);
  }
  useEffect(() => {
    const target = errorAt === "photo" ? photoAreaRef.current : buttonErrorRef.current;
    if (!errorCount || !target) return;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
  }, [errorCount, errorAt]);
  const photoError = error && errorAt === "photo" ? error : null;

  // Next.js keeps this page alive (hidden) after navigating to the result page, so the
  // "building" state would still be showing when the user comes back. Once a generation
  // has succeeded, clear it as the page is hidden. The rest of the form is cleared or kept
  // when the page is shown again (see GeneratorForm above).
  const resetAfterSuccess = useRef(false);
  useLayoutEffect(() => {
    return () => {
      if (!resetAfterSuccess.current) return;
      resetAfterSuccess.current = false;
      setBusy(false);
      setStep(0);
      setError(null);
    };
  }, []);

  // An error message describes the last attempt; any change to the form clears it
  // (it shows again on the next submit if the problem is still there).
  function pickFile(f: File | undefined) {
    setError(null);
    if (!f) return;
    if (!f.type.startsWith("image/")) return fail("That doesn't look like a photo.", "photo");
    if (f.size > MAX_ORIGINAL_BYTES) return fail("Photo must be under 25 MB.", "photo");
    setFraming(DEFAULT_FRAMING);
    setPhotoSize(null);
    setFile(f);
    const src = URL.createObjectURL(f);
    onPhotoUrl(src);
    setPreviewSrc((old) => {
      if (old) URL.revokeObjectURL(old);
      return src;
    });
    checkSubject(src);
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!file) return fail("Add a photo first.", "photo");
    if (!subject) {
      setChoosingSubject(true);
      return fail("Tell us who's in the photo.", "photo");
    }
    if (!petName.trim()) return fail("Add a name for the box.");
    if (!preset) return fail("Pick an accessory pack.");
    if (!photoSize || !previewSrc) return fail("Your photo is still loading. Try again in a second.", "photo");

    // Send only the framed area; fall back to the original if this browser can't crop it.
    const cropped = photoSize === "unsupported" ? null : await cropToFile(previewSrc, photoSize, framing);
    const photo = cropped ?? file;
    if (!cropped && photo.size > MAX_UPLOAD_BYTES) {
      return fail("This photo is too large to send as-is. Try a JPG or PNG under 10 MB.", "photo");
    }

    const body = new FormData();
    body.set("photo", photo);
    body.set("petName", petName.trim());
    body.set("preset", preset);
    body.set("subject", subject);
    if (age.trim()) body.set("age", age.trim());

    setStep(0);
    setBusy(true);
    onBuilding(true);
    try {
      const res = await fetch("/api/generate", { method: "POST", body });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error ?? "Something went wrong. Please try again.");
      rememberFigure(json.id);
      resetAfterSuccess.current = true;
      router.push(`/result/${json.id}`);
    } catch (err) {
      fail(err instanceof Error ? err.message : "Something went wrong.");
      setBusy(false);
    } finally {
      onBuilding(false);
    }
  }

  if (busy) {
    return (
      <div
        ref={progressRef}
        className="scroll-mt-4 rounded-3xl border-[1.5px] border-ink bg-white p-8 text-center"
        role="status"
        aria-live="polite"
      >
        <div className="mx-auto mb-5 grid h-24 w-24 place-items-center rounded-2xl border-[1.5px] border-ink bg-toy-yellow text-5xl animate-wiggle">
          <NotoEmoji emoji={selectedPreset?.emoji ?? "🐾"} size={56} />
        </div>
        <p className="font-display text-xl">Building {petName || "your figure"}…</p>
        <p className="mt-2 text-sm font-medium text-ink/75">{LOADING_STEPS[step]}</p>
        <div className="mt-6 h-3.5 overflow-hidden rounded-full border-[1.5px] border-ink bg-cream">
          <div
            className="h-full bg-toy-red transition-all duration-[5000ms] ease-linear"
            style={{ width: `${Math.round(((step + 1) / LOADING_STEPS.length) * 92)}%` }}
          />
        </div>
        <p className="mt-4 text-xs font-medium text-ink/60">Usually takes 20–40 seconds. Don&apos;t close this tab.</p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="w-full min-w-0 overflow-hidden rounded-3xl border-[1.5px] border-ink bg-white p-5 sm:p-7">
      {/* Step 1: photo */}
      <div ref={photoAreaRef}>
      <label className="mb-2 block font-display text-sm">1 · Photo</label>
      {previewSrc ? (
        <div>
          <PhotoFramer
            key={previewSrc}
            src={previewSrc}
            size={photoSize === "unsupported" ? null : photoSize}
            framing={framing}
            onChange={setFraming}
            onLoad={(size) => setPhotoSize(size ?? "unsupported")}
            error={photoError}
          />
          <div className="mt-3 rounded-xl border-[1.5px] border-ink/15 bg-cream/60 px-3 py-2 text-sm font-bold">
            {choosingSubject || (!checkingSubject && !subject) ? (
              <div>
                <p className="mb-1.5 text-xs">Who&apos;s in the photo?</p>
                <div className="grid grid-cols-3 gap-1.5" role="radiogroup" aria-label="Who's in the photo">
                  {SUBJECTS.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      role="radio"
                      aria-checked={subject === s.id}
                      onClick={() => {
                        pickedSubject.current = true;
                        setSubject(s.id);
                        setChoosingSubject(false);
                        setError(null);
                      }}
                      className={`flex items-center justify-center gap-1 whitespace-nowrap rounded-full border-[1.5px] px-1 py-1 text-xs font-bold transition ${
                        subject === s.id ? "border-ink bg-ink text-white" : "border-ink/30 bg-white hover:border-ink/60"
                      }`}
                    >
                      <Image src={s.icon} alt="" width={16} height={16} className="h-4 w-4" />
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>
            ) : checkingSubject ? (
              <p className="text-ink/60">Checking who&apos;s in the photo…</p>
            ) : (
              subject && (
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="font-medium text-ink/65">In the photo:</span>
                    <Image src={SUBJECTS.find((s) => s.id === subject)!.icon} alt="" width={20} height={20} className="h-5 w-5" />
                    {SUBJECTS.find((s) => s.id === subject)!.label}
                  </span>
                  <button type="button" onClick={() => setChoosingSubject(true)} className="text-xs underline underline-offset-2">
                    Change
                  </button>
                </div>
              )
            )}
          </div>
          {photoSize === "unsupported" && (
            <p className="mt-2 text-xs text-ink/70">
              Your browser can&apos;t show this photo format, so it will be used as-is. For best results, centre the face.
            </p>
          )}
          <button
            type="button"
            onClick={() => fileInput.current?.click()}
            className="toy-btn mt-3 w-full rounded-xl border-[1.5px] border-ink bg-white py-2 text-sm font-bold"
          >
            Choose a different photo
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => fileInput.current?.click()}
          onDragEnter={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragOver={(e) => {
            e.preventDefault();
            if (!isDragging) setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            pickFile(e.dataTransfer.files?.[0]);
          }}
          className={`relative flex aspect-[4/3] w-full items-center justify-center overflow-hidden rounded-2xl border-[1.5px] border-dashed halftone transition md:aspect-auto md:h-[150px] ${
            isDragging
              ? "scale-[1.01] border-ink bg-toy-yellow/40"
              : photoError
                ? "border-toy-red bg-cream"
                : "border-ink/40 bg-cream hover:border-ink hover:bg-toy-yellow/15"
          }`}
        >
          <span className="flex flex-col items-center gap-2 px-6 text-center">
            <span className="text-4xl" aria-hidden>
              {isDragging ? "✨" : "📸"}
            </span>
            <span className="font-extrabold">
              {isDragging ? "Drop the photo!" : "Tap or drop a photo"}
            </span>
            {/* A photo error takes the hint line's place (never drawn over it). */}
            {photoError ? (
              <span
                role="alert"
                className="flex h-6 items-center rounded-full bg-toy-red px-3 text-xs font-bold text-white"
              >
                {photoError}
              </span>
            ) : (
              // Same height as the error pill, so swapping them doesn't shift the text above.
              <span className="flex h-6 items-center text-xs font-medium text-ink/65">
                A clear, bright photo works best
              </span>
            )}
          </span>
        </button>
      )}
      </div>
      <input
        ref={fileInput}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/heic,image/heif"
        className="sr-only"
        onChange={(e) => {
          pickFile(e.target.files?.[0]);
          e.target.value = ""; // allow re-picking the same file
        }}
      />

      {/* Step 2: name + age */}
      <div className="mt-5 grid grid-cols-[1fr_6.5rem] gap-3">
        <div>
          <label htmlFor="petName" className="mb-1.5 block font-display text-sm">
            2 · Name
          </label>
          <input
            id="petName"
            value={petName}
            onChange={(e) => {
              setPetName(e.target.value);
              setError(null);
            }}
            maxLength={20}
            placeholder="Biscuit"
            autoComplete="off"
            className="w-full rounded-xl border-[1.5px] border-ink bg-white px-4 py-2.5 text-lg font-bold outline-none focus:bg-toy-yellow/20"
          />
        </div>
        <div>
          <label htmlFor="age" className="mb-1.5 block font-display text-sm">
            Age
          </label>
          <input
            id="age"
            value={age}
            onChange={(e) => {
              setAge(e.target.value);
              setError(null);
            }}
            maxLength={6}
            inputMode="numeric"
            placeholder="3"
            className="w-full rounded-xl border-[1.5px] border-ink bg-white px-4 py-2.5 text-lg font-bold outline-none focus:bg-toy-yellow/20"
          />
        </div>
      </div>

      {/* Step 3: preset */}
      <fieldset className="mt-6 min-w-0">
        <legend className="mb-2 font-display text-sm">3 · Accessory pack</legend>

        {/* Category tabs keep the list short: only one group of packs shows at a time. Three rows of
            three, every row the full width so the edges line up; inside a row each pill grows from
            its name's width, so long names (Music & Sport) take room from short ones (Jobs, Love). */}
        <div className="mb-3 flex flex-col gap-1.5" role="tablist" aria-label="Pack categories">
          {TAB_ROWS.map((row, r) => (
            <div key={r} className="flex gap-1.5">
              {row.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  aria-selected={tab === t.id}
                  onClick={() => {
                    // Switching category clears the pick, so only a pack visible in this tab can be selected.
                    if (t.id !== tab) setPreset("");
                    setTab(t.id);
                    setError(null);
                  }}
                  className={`flex-auto whitespace-nowrap rounded-full border-[1.5px] px-1 py-1 text-center text-xs font-bold transition ${
                    tab === t.id ? "border-ink bg-ink text-white" : "border-ink/30 bg-white hover:border-ink/60"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-3 gap-2" role="tabpanel">
          {packsInTab(tab).map((p) => (
            <label
              key={p.id}
              className={`flex cursor-pointer flex-col items-center gap-1 rounded-xl border-[1.5px] px-1 py-3 text-center text-xs font-bold transition ${
                preset === p.id ? "border-ink bg-toy-yellow" : "border-ink/30 bg-white hover:border-ink/60"
              }`}
            >
              <input
                type="radio"
                name="preset"
                value={p.id}
                checked={preset === p.id}
                onChange={() => {
                  setPreset(p.id);
                  setError(null);
                }}
                className="sr-only"
              />
              <NotoEmoji emoji={p.emoji} size={28} />
              {p.label}
            </label>
          ))}
          {/* Invisible placeholders keep smaller tabs as tall as the biggest one. */}
          {Array.from({ length: Math.max(0, PACK_SLOTS - packsInTab(tab).length) }, (_, i) => (
            <div key={`slot-${i}`} aria-hidden className="invisible flex flex-col items-center gap-1 rounded-xl border-[1.5px] px-1 py-3 text-xs font-bold">
              <span className="h-7 w-7" />
              ·
            </div>
          ))}
        </div>
      </fieldset>

      <div className="relative mt-6">
        {error && errorAt === "button" && (
          <p
            ref={buttonErrorRef}
            role="alert"
            className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-2 w-max max-w-[92%] -translate-x-1/2 rounded-full bg-toy-red px-3 py-1.5 text-center text-xs font-bold text-white"
          >
            {error}
          </p>
        )}
        <button
          type="submit"
          className="btn-tint cursor-paw w-full rounded-2xl border-[1.5px] border-ink bg-toy-red px-3 py-4 font-display text-base text-white toy-shadow-sm sm:text-lg"
        >
          Make my figure, free →
        </button>
      </div>
      <p className="mt-3 text-center text-xs font-medium text-ink/65">Free preview · No sign-up · 2 free tries per day</p>
    </form>
  );
}
