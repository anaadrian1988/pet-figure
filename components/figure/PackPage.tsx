"use client";

import { ArrowLeft, ImagePlus, Sparkles } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import SiteHeader from "@/components/SiteHeader";
import { cropToFile, DEFAULT_FRAMING } from "@/components/PhotoFramer";
import { forgetKeptPhoto, getKeptPhoto, keepPhoto, type KeptPhoto } from "@/lib/keptPhoto";
import { rememberFigure } from "@/lib/myFigures";
import type { PackExamples } from "@/lib/packExamples";
import type { figureProducts } from "@/lib/pricing";
import { getPreset } from "@/lib/presets";
import { SUBJECTS } from "@/lib/subject";
import { boxes } from "./CollectorCard";
import FigureExperience, { type FigureResult, type Phase } from "./FigureExperience";
import PackAlternatives from "./PackAlternatives";
import PackPicker from "./PackPicker";
import PackShowcase from "./PackShowcase";
import "./PackPage.css";

const MAX_ORIGINAL_BYTES = 25 * 1024 * 1024;
const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;
const ACCEPT = "image/jpeg,image/png,image/webp,image/heic,image/heif";

/** The whole label opens the file picker, so it shows the keyboard focus of the hidden input inside it. */
const photoLabel =
  "cursor-pointer has-focus-visible:rounded-[14px] has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-toy-blue";
const errorText = "text-[13px] font-bold text-[#b8141b]";

/** The page title is the name and the short text on the box. Where that only repeats the name or is too long for one line, the title is here. */
const titles: Record<string, string> = {
  superhero: "Saving the Day",
  "dragon-tamer": "Ready to Fly",
  chef: "Boss of the Kitchen",
  reindeer: "Leading the Sleigh",
  "let-it-snow": "Cocoa Weather",
  "cake-boss": "First Slice",
  cupid: "Straight to the Heart",
  "welcome-home": "Key in Hand",
  "best-mum": "Tea and Tulips",
  "best-dad": "Grill Master",
  "sealed-with-a-lick": "With a Kiss",
  grandparent: "Extra Cosy",
};

type Stage = "upload" | "kept" | Phase;
type Props = { packId: string; examples: PackExamples; products: typeof figureProducts };

/** A new file starts its preview immediately. Browsing examples never spends a try. */
export default function PackPage({ packId, examples, products }: Props) {
  const [id, setId] = useState(packId);
  const pack = getPreset(id)!;
  const [number, colour, description] = boxes[id];
  const [photo, setPhoto] = useState(getKeptPhoto);
  const [pending, setPending] = useState<Pick<KeptPhoto, "file" | "src"> | null>(null);
  const [stage, setStage] = useState<Stage>(photo ? "kept" : "upload");
  const [result, setResult] = useState<FigureResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const top = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const phase = stage === "kept" || stage === "upload" ? null : stage;
  const busy = phase !== null && phase !== "ready";
  const shown = pending?.src ?? photo?.src;

  useEffect(() => {
    if (stage === "who") top.current?.querySelector<HTMLButtonElement>("fieldset button")?.focus({ preventScroll: true });
    if (error) panel.current?.querySelector<HTMLElement>("button, input")?.focus({ preventScroll: true });
  }, [stage, error]);

  async function make(kept: KeptPhoto) {
    setError(null);
    setResult(null);
    setStage("preparing");
    keepPhoto(kept);
    setPhoto(kept);
    setPending(null);

    try {
      // Send a 4:5 centred crop, or the original if this browser can't decode it.
      const img = new window.Image();
      img.src = kept.src;
      const size = await img.decode()
        .then(() => ({ w: img.naturalWidth, h: img.naturalHeight }))
        .catch(() => null);
      const cropped = size ? await cropToFile(kept.src, size, DEFAULT_FRAMING) : null;
      const upload = cropped ?? kept.file;
      if (!cropped && upload.size > MAX_UPLOAD_BYTES) {
        setError("Choose a JPG or PNG under 10 MB.");
        forgetKeptPhoto();
        setPhoto(null);
        setStage("upload");
        return;
      }

      const body = new FormData();
      body.set("photo", upload);
      body.set("preset", id);
      body.set("subject", kept.subject);
      setStage("making");
      const res = await fetch("/api/generate", { method: "POST", body });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.id) {
        const replace = [413, 415, 422].includes(res.status);
        if (replace) {
          forgetKeptPhoto();
          setPhoto(null);
        }
        setError(json.error ?? "Something went wrong. Please try again.");
        setStage(replace ? "upload" : "kept");
        return;
      }
      rememberFigure(json.id);
      if (!json.previewUrl) {
        setError("Your figure was saved. Open My designs from the menu to see it.");
        setStage("kept");
        return;
      }
      setResult({
        id: json.id,
        previewUrl: json.previewUrl,
        withdrawalNotice: json.withdrawalNotice ?? true,
        country: json.country,
        name: "",
        age: "",
      });
      setStage("opening");
    } catch {
      setError("Something went wrong. Please try again.");
      setStage("kept");
    }
  }

  async function takePhoto(file?: File) {
    if (!file || busy) return;
    if (!file.type.startsWith("image/")) return setError("Choose a JPG, PNG, WebP or HEIC photo.");
    if (file.size > MAX_ORIGINAL_BYTES) return setError("Choose a photo under 25 MB.");

    setError(null);
    setResult(null);
    const src = URL.createObjectURL(file);
    setPending({ file, src });
    setStage("checking");
    const guess = await import("@/lib/detectSubject")
      .then(({ detectSubject }) => detectSubject(src))
      .catch(() => null);
    if (guess) await make({ file, src, subject: guess });
    else setStage("who");
  }

  function switchTo(next: string) {
    if (busy || next === id) return;
    setError(null);
    setResult(null);
    setStage(photo ? "kept" : "upload");
    setId(next);
    window.history.replaceState(null, "", `/action-figure/${next}`);
    top.current?.scrollIntoView({ block: "start" });
  }

  const input = (
    <input
      type="file"
      accept={ACCEPT}
      className="sr-only"
      aria-describedby={stage === "ready" ? undefined : "photo-tips"}
      onChange={(e) => {
        takePhoto(e.target.files?.[0]);
        e.target.value = "";
      }}
    />
  );

  const allPacks = (icon: boolean) => (
    <Link href="/action-figure" className={icon ? "grid size-11 place-items-center" : "inline-flex min-h-11 items-center gap-1.5 text-[14px] text-ink/70 hover:text-ink"}>
      <ArrowLeft size={icon ? 23 : 15} aria-hidden /> <span className={icon ? "sr-only" : ""}>All packs</span>
    </Link>
  );

  if (phase && shown) return (
    <main className="flex flex-1 flex-col *:w-full">
      <SiteHeader back={allPacks(true)} />
      <div ref={top} className={`figure-page collector-${colour}`}>
        <FigureExperience
          key={shown}
          photo={shown}
          subject={photo?.subject}
          pack={pack}
          phase={phase}
          products={products}
          result={result}
          onReady={() => setStage("ready")}
          onUpdate={setResult}
          back={
            <div className="flex items-center justify-between">
              {allPacks(false)}
              {phase === "ready" && (
                <label className="inline-flex min-h-11 cursor-pointer items-center gap-2 text-[14px] font-bold text-ink/75 hover:text-ink has-focus-visible:outline-2">
                  <ImagePlus size={16} aria-hidden /> Change photo{input}
                </label>
              )}
            </div>
          }
          onPicture={phase === "ready" && (
            <label title="Change photo" className="absolute bottom-3 left-3 grid size-11 cursor-pointer place-items-center rounded-full bg-white shadow-sm has-focus-visible:outline-3 has-focus-visible:outline-toy-blue md:hidden">
              <ImagePlus size={19} aria-hidden /><span className="sr-only">Change photo</span>{input}
            </label>
          )}
        >
          {pending && (
            <fieldset className="mt-4 text-[14px]">
              <legend className="mx-auto font-bold md:mx-0">Who’s in your photo?</legend>
              <div className="mt-1.5 grid grid-cols-3 gap-[5px]">
                {SUBJECTS.map((s) => (
                  <button key={s.id} type="button" onClick={() => make({ ...pending, subject: s.id })}
                    className="flex min-h-11 items-center justify-center gap-[5px] rounded-[10px] bg-white text-[12px] font-[750] hover:shadow-[inset_0_0_0_1px_var(--tint)]">
                    <Image src={s.icon} alt="" width={18} height={18} /> {s.label}
                  </button>
                ))}
              </div>
            </fieldset>
          )}
        </FigureExperience>
        {!busy && (
          <div className="mx-auto max-w-6xl md:px-6 md:pb-10">
            {error && <p role="alert" className={`px-4 text-center ${errorText}`}>{error}</p>}
            <PackAlternatives current={id} examples={examples} onChoose={switchTo} />
          </div>
        )}
      </div>
    </main>
  );

  return (
    <main className="flex flex-1 flex-col *:w-full">
      <SiteHeader />
      <div ref={top} className={`figure-page collector-${colour} mx-auto flex max-w-[1032px] scroll-mt-20 flex-col px-4 max-md:min-h-[calc(100svh-72px)] max-md:flex-none sm:max-md:min-h-[calc(100svh-76px)] md:block md:pb-10`}>
        <Link href="/action-figure" className="inline-flex min-h-11 items-center gap-1.5 self-start text-[14px] font-normal text-ink/70 hover:text-ink">
          <ArrowLeft size={15} aria-hidden /> All packs
        </Link>
        {/* On phones the picture shrinks to the space that is left, so everything fits on one screen and nothing scrolls. */}
        <div className="flex flex-1 flex-col text-center max-md:pb-14 md:mt-3 md:grid md:grid-cols-[47%_1fr] md:items-center md:gap-[5%]">
          <PackShowcase key={id} pack={pack} example={examples[id]} />

          <div className="min-w-0 max-md:flex max-md:grow max-md:flex-col">
            <div>
              <div className="mt-2 inline-flex items-center gap-1.5 text-[11px] font-extrabold tracking-[.09em] text-(--back) uppercase md:mt-0 md:rounded-[10px] md:bg-(--tint) md:px-3 md:py-[7px] md:text-[12px] md:text-ink">
                <Sparkles size={16} aria-hidden /> Collector series &nbsp; / &nbsp; No. {String(number).padStart(2, "0")}
              </div>
              {/* On web the title starts where the description starts, and the pair is centred. */}
              <div className="md:mx-auto md:w-fit md:text-left">
                <h1 className="mt-3.5 font-display text-[clamp(12px,3.8vw,17px)]/[1.2] whitespace-nowrap uppercase md:mt-3 md:text-[clamp(16px,2vw,25px)]/[1.2]">
                  <span className="text-toy-red">{pack.label}:</span> {titles[id] ?? pack.tagline}
                </h1>
                <p className="mt-1.5 mb-3 text-[14px]/[1.4] text-pretty text-[#494640] md:font-[550] md:mt-2.5 md:mb-[22px] md:text-base/[1.45]">{description}</p>
              </div>
            </div>

            {/* Spare height on phones: a little above the upload box, the rest under the privacy line. */}
            <div aria-hidden className="max-h-3 flex-1 md:hidden" />
            <div
              ref={panel}
              className="flex flex-col justify-center rounded-[20px] border-2 border-dashed border-(--back) bg-[color-mix(in_srgb,var(--tint)_45%,white)] text-center text-[12px] text-[#494640] md:font-[550] hover:bg-[color-mix(in_srgb,var(--tint)_30%,white)] data-[dragging=true]:border-solid data-[dragging=true]:bg-(--tint) md:min-h-[152px] md:text-[14px]"
              data-dragging={dragging}
              onDragOver={(event) => {
                event.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={(event) => {
                event.preventDefault();
                setDragging(false);
                takePhoto(event.dataTransfer.files[0]);
              }}
            >
              {stage === "upload" && (
                <label className={`grid flex-1 content-center justify-items-center gap-0.5 p-3 md:p-5 ${photoLabel}`}>
                  <span className="mb-1 grid size-11 place-items-center rounded-full bg-(--back) text-white md:mb-2 md:size-15"><ImagePlus size={26} aria-hidden /></span>
                  <span className="font-display text-[16px]/[1.2] font-normal text-ink md:text-[20px]/[1.2]">
                    {dragging ? "Drop it here" : "Add your photo"}
                  </span>
                  <span>One pet or person, face in focus</span>
                  {input}
                </label>
              )}

              {stage === "kept" && photo && (
                <div className="grid grid-cols-[min(24%,96px)_1fr] items-center gap-3.5 p-3 md:p-4">
                  {/* eslint-disable-next-line @next/next/no-img-element -- in-memory object URL */}
                  <img src={photo.src} alt="Your selected photo" className="aspect-square w-full rounded-xl object-cover" />
                  <div>
                    <button className="photo-button text-[14px]" type="button" onClick={() => make(photo)}>
                      {error ? "Try again" : "Use this photo"}
                    </button>
                    <label className={`flex min-h-11 items-center justify-center gap-[5px] text-[12px] font-[750] ${photoLabel}`}><ImagePlus size={16} aria-hidden />Choose another photo{input}</label>
                  </div>
                </div>
              )}
            </div>
            <div className="mt-2.5 grid gap-1 text-[12px] max-md:mb-auto text-[#494640] md:mt-3.5 md:font-[550] md:text-[14px]" id="photo-tips">
              {error && <p role="alert" className={errorText}>{error}</p>}
              {/* This page has no footer, and visitors hand over a photo here, so Privacy sits under the upload box. */}
              <p className={error ? "max-md:hidden" : ""}>
                Free preview · No sign-up · <Link href="/privacy" className="-my-2 py-2 underline decoration-[#14141445] underline-offset-4 hover:decoration-current">Privacy</Link>
              </p>
            </div>
          </div>
        </div>

        <PackAlternatives current={id} examples={examples} onChoose={switchTo} />
        <PackPicker current={id} examples={examples} onChoose={switchTo} />
      </div>
    </main>
  );
}
