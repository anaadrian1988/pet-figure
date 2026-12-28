"use client";

import { ImagePlus, Sparkles } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import AddPhoto, { PhotoInput } from "@/components/AddPhoto";
import { BackTo } from "@/components/BackLink";
import SiteHeader from "@/components/SiteHeader";
import { cropToFile, DEFAULT_FRAMING } from "@/components/PhotoFramer";
import { forgetKeptPhoto, getKeptPhoto, keepPhoto, type KeptPhoto } from "@/lib/keptPhoto";
import { rememberFigure } from "@/lib/myFigures";
import type { PackExamples } from "@/lib/packExamples";
import { photoProblem } from "@/lib/photoFile";
import type { figureProducts } from "@/lib/pricing";
import { getPreset } from "@/lib/presets";
import { SUBJECTS } from "@/lib/subject";
import { boxes } from "./CollectorCard";
import FigureExperience, { type FigureResult, type Phase } from "./FigureExperience";
import PackAlternatives from "./PackAlternatives";
import PackPicker from "./PackPicker";
import PackShowcase from "./PackShowcase";
import "./PackPage.css";

const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;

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
  const top = useRef<HTMLDivElement>(null);
  const phase = stage === "kept" || stage === "upload" ? null : stage;
  const busy = phase !== null && phase !== "ready";
  const shown = pending?.src ?? photo?.src;

  useEffect(() => {
    if (stage === "who") top.current?.querySelector<HTMLButtonElement>("fieldset button")?.focus({ preventScroll: true });
  }, [stage]);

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
    const problem = photoProblem(file);
    if (problem) return setError(problem);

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

  const allPacks = <BackTo href="/action-figure" label="All packs" />;

  if (phase && shown) return (
    <main className="flex flex-1 flex-col *:w-full">
      <SiteHeader back={<BackTo icon href="/action-figure" label="All packs" />} />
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
              {allPacks}
              {phase === "ready" && (
                <label className="inline-flex min-h-11 cursor-pointer items-center gap-2 text-[14px] font-bold text-ink/75 hover:text-ink has-focus-visible:outline-2">
                  <ImagePlus size={16} aria-hidden /> Change photo<PhotoInput onFile={takePhoto} />
                </label>
              )}
            </div>
          }
          onPicture={phase === "ready" && (
            <label title="Change photo" className="absolute bottom-3 left-3 grid size-11 cursor-pointer place-items-center rounded-full bg-white shadow-sm has-focus-visible:outline-3 has-focus-visible:outline-toy-blue md:hidden">
              <ImagePlus size={19} aria-hidden /><span className="sr-only">Change photo</span><PhotoInput onFile={takePhoto} />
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
            {error && <p role="alert" className="px-4 text-center text-[13px] font-bold text-[#b8141b]">{error}</p>}
            <PackAlternatives current={id} examples={examples} onChoose={switchTo} />
          </div>
        )}
      </div>
    </main>
  );

  return (
    <main className="flex flex-1 flex-col *:w-full">
      <SiteHeader back={<BackTo icon href="/action-figure" label="All packs" />} />
      <div ref={top} className={`figure-page collector-${colour} scroll-mt-20`}>
        <AddPhoto
          picture={<>
            <PackShowcase key={id} pack={pack} example={examples[id]} />
            <PackPicker current={id} examples={examples} onChoose={switchTo} />
          </>}
          back={allPacks}
          hint="One pet or person, face in focus"
          photo={photo?.src}
          use={error ? "Try again" : undefined}
          error={error}
          onFile={takePhoto}
          onUse={() => photo && make(photo)}
        >
          <p className="mx-auto inline-flex items-center gap-1.5 text-[11px] font-extrabold tracking-[.09em] text-(--back) uppercase md:rounded-[10px] md:bg-(--tint) md:px-3 md:py-[7px] md:text-[12px] md:text-ink">
            <Sparkles size={16} aria-hidden /> Collector series &nbsp; / &nbsp; No. {String(number).padStart(2, "0")}
          </p>
          {/* On web the title starts where the description starts, and the pair is centred. */}
          <div className="md:mx-auto md:w-fit md:text-left">
            <h1 className="mt-3 font-display text-[clamp(12px,3.8vw,17px)]/[1.2] whitespace-nowrap uppercase md:text-[clamp(14px,1.95vw,25px)]/[1.2]">
              <span className="text-toy-red">{pack.label}:</span> {titles[id] ?? pack.tagline}
            </h1>
            <p className="mt-1.5 text-[14px]/[1.4] text-pretty text-[#494640] md:mt-2.5 md:text-base/[1.45] md:font-[550]">{description}</p>
          </div>
        </AddPhoto>
        <div className="mx-auto max-w-6xl md:px-6 md:pb-10">
          <PackAlternatives current={id} examples={examples} onChoose={switchTo} />
        </div>
      </div>
    </main>
  );
}
