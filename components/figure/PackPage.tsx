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
import { FIGURE_FORMATS } from "@/lib/shop";
import PackShowcase from "./PackShowcase";
import "./PackPage.css";

const MAX_ORIGINAL_BYTES = 25 * 1024 * 1024;
const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;
const ACCEPT = "image/jpeg,image/png,image/webp,image/heic,image/heif";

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
    if (stage === "who") top.current?.querySelector<HTMLButtonElement>(".subject-options button")?.focus({ preventScroll: true });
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
      <div ref={top} className={`figure-page collector-${colour} mx-auto max-w-[1032px] scroll-mt-20 px-4 pb-10`}>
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
        {stage === "ready" && error && <p role="alert" className="photo-error text-right">{error}</p>}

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
              <fieldset>
                <legend>Who’s in your photo?</legend>
                <div className="subject-options">
                  {SUBJECTS.map((s) => (
                    <button key={s.id} type="button" onClick={() => make({ ...pending, subject: s.id })}>
                      <Image src={s.icon} alt="" width={18} height={18} /> {s.label}
                    </button>
                  ))}
                </div>
              </fieldset>
            )}
          </FigureExperience>
        ) : (
          <div className="figure-layout">
            <PackShowcase key={id} pack={pack} example={examples[id]} index={formatIndex} onChange={setFormatIndex} />

            <div className="figure-info">
              <div className="figure-series">
                <Sparkles size={16} aria-hidden /> Collector series &nbsp; / &nbsp; No. {String(number).padStart(2, "0")}
              </div>
              <h1><span>{pack.label}</span> action figure</h1>
              <p className="figure-description">{description}</p>

              <div
                ref={panel}
                className="photo-panel"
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
                  <label className="figure-upload">
                    <span className="photo-button"><Upload size={20} aria-hidden />{dragging ? "Drop it here" : "Add your photo"}</span>
                    <span><span className="hidden md:inline">Or drop it here. </span>Your free preview starts right away.</span>
                    {input}
                  </label>
                )}

                {stage === "kept" && photo && (
                  <div className="photo-in-use">
                    {/* eslint-disable-next-line @next/next/no-img-element -- in-memory object URL */}
                    <img src={photo.src} alt="Your selected photo" />
                    <div>
                      <button className="photo-button" type="button" onClick={() => make(photo)}>
                        {error ? "Try again" : "Use this photo"}
                      </button>
                      <label className="photo-replace"><ImagePlus size={16} aria-hidden />Choose another photo{input}</label>
                    </div>
                  </div>
                )}
              </div>
              <div className="photo-notes" id="photo-tips">
                {error ? (
                  <p role="alert" className="photo-error">{error}</p>
                ) : (
                  <p><Sun size={17} aria-hidden /> One pet or person, face in focus, good light.</p>
                )}
                <p aria-live="polite" aria-atomic="true">
                  {product.includesFreeDownload ? format : product.name} <strong>{product.price}</strong> <span>·</span>
                  {product.includesFreeDownload ? product.detail : "No sign-up"}
                </p>
              </div>
            </div>
          </div>
        )}

        {!busy && <PackAlternatives current={id} examples={examples} onChoose={switchTo} />}
      </div>
      {!phase && <SiteFooter still />}
    </main>
  );
}
