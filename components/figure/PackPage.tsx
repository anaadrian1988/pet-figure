"use client";

import { ArrowLeft, ImagePlus, Sparkles, Sun, Upload } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import { cropToFile, DEFAULT_FRAMING } from "@/components/PhotoFramer";
import { forgetKeptPhoto, getKeptPhoto, keepPhoto, matchPhotoToFigure, type KeptPhoto } from "@/lib/keptPhoto";
import { rememberFigure } from "@/lib/myFigures";
import type { PackExamples } from "@/lib/packExamples";
import type { figureProducts } from "@/lib/pricing";
import { getPreset } from "@/lib/presets";
import { SUBJECTS } from "@/lib/subject";
import { boxes } from "./CollectorCard";
import FigureExperience, { type FigureResult, type Phase } from "./FigureExperience";
import PackAlternatives from "./PackAlternatives";
import PackPicker from "./PackPicker";
import { FIGURE_FORMATS } from "@/lib/shop";
import PackShowcase from "./PackShowcase";
import "./PackPage.css";

const MAX_ORIGINAL_BYTES = 25 * 1024 * 1024;
const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;
const ACCEPT = "image/jpeg,image/png,image/webp,image/heic,image/heif";

/** The whole label opens the file picker, so it shows the keyboard focus of the hidden input inside it. */
const photoLabel =
  "cursor-pointer has-focus-visible:rounded-[14px] has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-toy-blue";
const errorText = "text-[13px] font-bold text-[#b8141b]";

type Stage = "upload" | "kept" | Phase;
type Props = { packId: string; examples: PackExamples; products: typeof figureProducts };

/** A new file starts its preview immediately. Browsing examples never spends a try. */
export default function PackPage({ packId, examples, products }: Props) {
  const [id, setId] = useState(packId);
  const [formatIndex, setFormatIndex] = useState(0);
  const format = FIGURE_FORMATS[formatIndex];
  const product = products[format];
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
      matchPhotoToFigure(json.id, kept.src);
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

  return (
    <main className="flex flex-1 flex-col *:w-full">
      <SiteHeader />
      <div ref={top} className={`figure-page collector-${colour} mx-auto max-w-[1032px] scroll-mt-20 px-4 max-md:flex max-md:flex-1 max-md:flex-col md:pb-10`}>
        <div className="flex items-center justify-between text-sm font-bold text-ink/75">
          <Link href="/action-figure" className="inline-flex min-h-11 items-center gap-2">
            <ArrowLeft size={17} aria-hidden /> All packs
          </Link>
          {stage === "ready" && (
            <label className="inline-flex min-h-11 cursor-pointer items-center gap-2 has-focus-visible:outline-2">
              <ImagePlus size={16} aria-hidden /> Change photo{input}
            </label>
          )}
        </div>
        {stage === "ready" && error && <p role="alert" className={`text-right ${errorText}`}>{error}</p>}

        {phase && shown ? (
          <FigureExperience
            key={shown}
            photo={shown}
            subject={photo?.subject}
            pack={pack}
            phase={phase}
            products={products}
            initialFormat={format}
            result={result}
            onReady={() => setStage("ready")}
            onUpdate={setResult}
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
        ) : (
          <div className="mt-1.5 grid items-center gap-[18px] max-md:pb-5 md:mt-3 md:grid-cols-[47%_1fr] md:gap-[4%]">
            <PackShowcase key={id} pack={pack} example={examples[id]} index={formatIndex} onChange={setFormatIndex} />

            <div className="min-w-0 text-center">
              <div className="inline-flex items-center gap-1.5 text-[11px] font-extrabold tracking-[.09em] text-(--back) uppercase md:rounded-[10px] md:bg-(--tint) md:px-3 md:py-[7px] md:text-[12px] md:text-ink">
                <Sparkles size={16} aria-hidden /> Collector series &nbsp; / &nbsp; No. {String(number).padStart(2, "0")}
              </div>
              <h1 className="mt-1.5 font-display text-[clamp(21px,6vw,30px)]/[1.16] text-balance md:mt-3 md:text-[clamp(25px,3.15vw,35px)]/[1.16]">
                <span className="whitespace-nowrap text-toy-red">{pack.label}</span> action figure
              </h1>
              <p className="mx-auto mt-2 mb-4 max-w-[38ch] text-[14px]/[1.45] font-[550] text-balance text-[#494640] md:mt-3.5 md:mb-[22px] md:text-base/[1.45]">{description}</p>

              <div
                ref={panel}
                className="flex min-h-[146px] flex-col justify-center rounded-[20px] border border-dashed border-[#14141438] bg-white p-3 text-[13px] font-[550] shadow-[0_5px_16px_#3b280c08] data-[dragging=true]:border-toy-red data-[dragging=true]:bg-cream-deep md:min-h-[158px] md:p-4 md:text-[14px]"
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
                  <label className={`group grid flex-1 content-center gap-3 text-[#494640] md:max-[921px]:text-balance ${photoLabel}`}>
                    <span className="photo-button group-hover:bg-toy-red-hover"><Upload size={20} aria-hidden />{dragging ? "Drop it here" : "Add your photo"}</span>
                    <span><span className="hidden md:inline">Or drop it here. </span>Your free preview starts right away.</span>
                    {input}
                  </label>
                )}

                {stage === "kept" && photo && (
                  <div className="grid grid-cols-[min(24%,96px)_1fr] items-center gap-3.5">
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
              <div className="mt-3 grid min-h-[calc(2lh+6px)] content-center gap-1.5 text-[13px] font-[550] text-[#494640] *:flex *:items-center *:justify-center *:gap-[5px] md:mt-[18px] md:text-[14px]" id="photo-tips">
                {error ? (
                  <p role="alert" className={errorText}>{error}</p>
                ) : (
                  <p><Sun size={17} aria-hidden /> One pet or person, face in focus, good light.</p>
                )}
                <p aria-live="polite" aria-atomic="true">
                  {product.includesFreeDownload ? format : product.name} <strong className="font-extrabold text-ink">{product.price}</strong> <span className="mx-[3px]">·</span>
                  {product.includesFreeDownload ? product.detail : "No sign-up"}
                </p>
              </div>
            </div>
          </div>
        )}

        {!busy && (
          <>
            <PackAlternatives current={id} examples={examples} onChoose={switchTo} />
            <PackPicker current={id} examples={examples} onChoose={switchTo} className="md:hidden" />
          </>
        )}
      </div>
      {!phase && <SiteFooter />}
    </main>
  );
}
