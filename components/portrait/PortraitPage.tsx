"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import AddPhoto, { onPictureButton } from "@/components/AddPhoto";
import { BackTo } from "@/components/BackLink";
import SiteHeader from "@/components/SiteHeader";
import { backToCart, openCart } from "@/lib/cartWindow";
import { photoProblem } from "@/lib/photoFile";
import { savePortrait, usePortraits, type PortraitItem } from "@/lib/portraitCart";
import { validOptions, defaults, type PortraitOptions } from "@/lib/portraitOptions";
import { thumbnail, getDraft, keepDraft, makePicture, readPhoto, takeAlong } from "@/lib/portraitPictures";
import { getPortrait, scenesOf, type PortraitTheme } from "@/lib/portraits";
import AllPortraits from "./AllPortraits";
import { BackToWall, giftDetail } from "./choices";
import ChooseProduct from "./ChooseProduct";
import ChooseTiles from "./ChooseTiles";
import { ThemeRoom } from "./Wall";
import WallReady from "./WallReady";
import "@/components/figure/PackPage.css";

const CHOOSE = "#choose";
/** Time between two pictures appearing on the wall. */
const HANGING_MS = 650;

const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));

function Example({ theme, example }: { theme: PortraitTheme; example: number }) {
  return <ThemeRoom theme={theme} example={example} view="step" eager sizes="(max-width: 1023px) 210vw, 1060px" className="absolute inset-0" />;
}

function ChosenExample({ theme }: { theme: PortraitTheme }) {
  const index = Number(useSearchParams().get("example"));
  return <Example theme={theme} example={theme.examples?.[index] ? index : 0} />;
}

function PhotoStep({ theme, photo, onPhoto }: { theme: PortraitTheme; photo: string | null; onPhoto: (photo: string) => void }) {
  const [error, setError] = useState<string | null>(null);
  const [opening, setOpening] = useState(false);

  async function take(file?: File) {
    if (!file || opening) return;
    const problem = photoProblem(file);
    if (problem) return setError(problem);
    setError(null);
    setOpening(true);
    try {
      onPhoto(await readPhoto(file));
    } catch {
      setError("Choose a JPG or PNG photo.");
      setOpening(false);
    }
  }

  return (
    <AddPhoto
      picture={<>
        <Suspense fallback={<Example theme={theme} example={0} />}>
          <ChosenExample theme={theme} />
        </Suspense>
        <AllPortraits label="Try a different portrait" current={theme.id} className={onPictureButton} />
      </>}
      back={<BackTo href="/portrait" label="All portraits" />}
      hint={theme.id === "side-by-side" ? "The two of you, faces in focus" : theme.kind === "single" ? "One pet or person, or everyone together" : "One pet or person, face in focus"}
      photo={photo ?? undefined}
      error={error}
      onFile={take}
      onUse={() => photo && onPhoto(photo)}
    >
      <h1 className="font-display text-[clamp(18px,5.6vw,24px)]/[1.2] md:text-[32px]/[1.2]">{theme.name}</h1>
      <p className="mt-1 text-[14px]/[1.4] text-pretty text-[#494640] md:mt-2.5 md:text-[17px]/[1.45]">{theme.line}</p>
    </AddPhoto>
  );
}

/** One theme from photo to cart: add a photo, see it on the wall, choose what to order. */
type PageProps = { retentionDays: number; themeId: string; guess: Promise<string | null> };

export default function PortraitPage(props: PageProps) {
  return <Suspense fallback={<Flow {...props} />}><RequestedGift {...props} /></Suspense>;
}

function RequestedGift(props: PageProps) {
  const params = useSearchParams();
  const key = params.get("edit");
  if (key) return <SavedGift {...props} itemKey={key} key={key} />;
  if (process.env.NODE_ENV === "development" && props.themeId === "royal-court" && params.has("sample")) {
    return <SampleGift {...props} />;
  }
  return <Flow {...props} />;
}

/** Local design review using the gallery artwork, without touching the visitor's draft. */
function SampleGift(props: PageProps) {
  const [sample, setSample] = useState("");
  useEffect(() => {
    const controller = new AbortController();
    fetch("/portrait/royal-dog.webp", { signal: controller.signal })
      .then((response) => response.blob())
      .then((blob) => readPhoto(new File([blob], "sample.webp", { type: blob.type })))
      .then(setSample)
      .catch(() => { if (!controller.signal.aborted) setSample("error"); });
    return () => controller.abort();
  }, []);
  if (!sample) return <p role="status">Opening sample…</p>;
  if (sample === "error") return <p role="alert">Couldn’t open the gallery sample.</p>;
  return <Flow {...props} sample={sample} />;
}

function SavedGift({ itemKey, ...props }: PageProps & { itemKey: string }) {
  const items = usePortraits();
  if (!items) return null;
  const item = items.find((entry) => entry.key === itemKey && entry.themeId === props.themeId);
  const preview = item?.preview;
  const count = scenesOf(getPortrait(props.themeId)!).length;
  if (!preview || !Array.isArray(preview.sources) || preview.sources.length !== count ||
    !preview.sources.every((src) => typeof src === "string" && src.startsWith("data:image/jpeg;")) ||
    !validOptions(preview.options, count)) {
    return <main><SiteHeader /><p className="p-8 text-center">This preview is no longer available. <Link className="underline" href="/cart">Return to cart</Link></p></main>;
  }
  return <Flow {...props} saved={item} />;
}

function Flow({ themeId, guess, retentionDays, saved, sample }: PageProps & { sample?: string; saved?: PortraitItem }) {
  const router = useRouter();
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState("");
  const theme = getPortrait(themeId)!;
  const scenes = scenesOf(theme);
  const [photo, setPhoto] = useState(() => sample ? "/portrait/photo-dog.webp" : getDraft()?.photo ?? null);
  // Coming back from the cart, the pictures are still there.
  const [pictures, setPictures] = useState<string[]>(() => {
    if (sample) return [sample];
    if (saved?.preview) return [...saved.preview.sources];
    const draft = getDraft();
    return draft?.themeId === themeId ? draft.pictures : [];
  });
  const [step, setStep] = useState<"photo" | "wall" | "choose">(() => (!pictures.length ? "photo" : saved || window.location.hash === CHOOSE ? "choose" : "wall"));
  const [options, setOptions] = useState(saved?.preview?.options ?? defaults);
  const change = (patch: Partial<PortraitOptions>) => setOptions((current) => ({ ...current, ...patch }));
  const run = useRef(0);

  // The phone's back gesture leaves the choice for the wall, not for the gallery.
  useEffect(() => {
    const onBack = () => setStep((now) => (now === "photo" ? now : window.location.hash === CHOOSE ? "choose" : "wall"));
    const stopHanging = () => {
      run.current++;
    };
    if (!saved) window.addEventListener("popstate", onBack);
    return () => {
      window.removeEventListener("popstate", onBack);
      stopHanging();
    };
  }, [saved]);

  async function hang(chosen: string) {
    const mine = ++run.current;
    setPhoto(chosen);
    setPictures([]);
    setOptions(defaults);
    setStep("wall");
    window.scrollTo({ top: 0, behavior: "instant" });
    keepDraft({ photo: chosen, pictures: [] });
    const made: string[] = [];
    for (const scene of scenes) {
      const [picture] = await Promise.all([makePicture(chosen, scene, theme.kind === "pack"), wait(HANGING_MS)]);
      if (mine !== run.current) return;
      made.push(picture);
      setPictures([...made]);
    }
    keepDraft({ photo: chosen, themeId, pictures: made });
  }

  async function save(fromEditor?: PortraitOptions, onSaved?: () => void) {
    const selection = fromEditor ?? options;
    if (adding) return;
    setAdding(true);
    setError("");
    try {
      const selected = pictures.flatMap((src, i) => selection.omitted.includes(i) ? [] : [selection.edits[i]?.src ?? src]);
      const ok = savePortrait({
        name: theme.name, themeId, detail: giftDetail(selection, theme.kind === "pack" ? selected.length : undefined),
        scenes: theme.kind === "pack" ? scenes.filter((_, i) => !selection.omitted.includes(i)).map((scene) => scene.label) : [],
        pictures: await Promise.all(selected.slice(0, 4).map(thumbnail)),
        preview: { sources: pictures, options: selection, expires: saved?.preview?.expires ?? Date.now() + retentionDays * 86400000 },
      }, saved?.key);
      if (!ok) throw new Error("Storage unavailable");
      onSaved?.();
      // The editor closed without going back in the history, so the cart takes its place there.
      if (!saved) openCart(!!fromEditor);
      else if (!backToCart()) router.replace("/cart");
    } catch {
      setError("Couldn’t save this preview. Check your browser storage and try again.");
    } finally {
      setAdding(false);
    }
  }

  const choices = { options, change, guess, save, adding, error, editing: !!saved };

  function choose() {
    window.history.pushState(null, "", CHOOSE);
    setStep("choose");
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  return (
    <main className="flex flex-1 flex-col *:w-full">
      <SiteHeader back={step === "photo" ? <BackTo icon href="/portrait" label="All portraits" /> : step === "choose" && theme.kind !== "pack" && <BackToWall icon editing={!!saved} />} />
      {step === "photo" && <PhotoStep theme={theme} photo={photo} onPhoto={hang} />}
      {step === "wall" && <WallReady photo={photo} theme={theme} pictures={pictures.map((src, i) => options.edits[i]?.src ?? src)} total={scenes.length} onChoose={choose} onChangePhoto={() => setStep("photo")} />}
      {step === "choose" && (theme.kind === "pack"
        ? <ChooseTiles theme={theme} pictures={pictures} {...choices} />
        : <ChooseProduct theme={theme} picture={pictures[0]} {...choices}
            takeAlong={() => takeAlong({ themeId, src: pictures[0], photo: saved ? null : photo, crop: options.edits[0]?.crop })} />)}
    </main>
  );
}
