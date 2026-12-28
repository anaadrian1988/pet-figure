"use client";

import { ArrowLeft, ImagePlus } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState, type CSSProperties } from "react";
import SiteHeader from "@/components/SiteHeader";
import { savePortrait, usePortraits, type PortraitItem } from "@/lib/portraitCart";
import { validOptions, portraitHref, shelfGift, defaults, type PortraitOptions } from "@/lib/portraitOptions";
import { thumbnail, getDraft, keepDraft, makePicture, readPhoto } from "@/lib/portraitPictures";
import { getPortrait, scenesOf, type PortraitTheme } from "@/lib/portraits";
import AllPortraits from "./AllPortraits";
import { giftDetail } from "./choices";
import ChooseProduct from "./ChooseProduct";
import ChooseTiles from "./ChooseTiles";
import { ThemeRoom } from "./Wall";
import WallReady from "./WallReady";
import "@/components/figure/PackPage.css";

const ACCEPT = "image/jpeg,image/png,image/webp,image/heic,image/heif";
const MAX_BYTES = 25 * 1024 * 1024;
const CHOOSE = "#choose";
/** Time between two pictures appearing on the wall. */
const HANGING_MS = 650;

const photoLabel = "cursor-pointer has-focus-visible:rounded-[14px] has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-toy-blue";
const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));

function Example({ theme, example }: { theme: PortraitTheme; example: number }) {
  return (
    <>
      <ThemeRoom theme={theme} example={example} view="wide" eager sizes="(max-width: 767px) 175vw, 800px" className="h-[clamp(150px,100svh-400px,110vw)] md:hidden" />
      <ThemeRoom theme={theme} example={example} view="tall" eager sizes="(max-width: 767px) 175vw, 800px" className="aspect-[3/4] h-[clamp(440px,100svh-190px,600px)] rounded-[24px] max-md:hidden" />
    </>
  );
}

function ChosenExample({ theme }: { theme: PortraitTheme }) {
  const index = Number(useSearchParams().get("example"));
  return <Example theme={theme} example={theme.examples?.[index] ? index : 0} />;
}

function PhotoStep({ theme, photo, onPhoto, gift }: { gift?: string; theme: PortraitTheme; photo: string | null; onPhoto: (photo: string) => void }) {
  const [error, setError] = useState<string | null>(null);
  const [opening, setOpening] = useState(false);
  const [dragging, setDragging] = useState(false);

  async function take(file?: File) {
    if (!file || opening) return;
    if (!file.type.startsWith("image/")) return setError("Choose a JPG, PNG, WebP or HEIC photo.");
    if (file.size > MAX_BYTES) return setError("Choose a photo under 25 MB.");
    setError(null);
    setOpening(true);
    try {
      onPhoto(await readPhoto(file));
    } catch {
      setError("Choose a JPG or PNG photo.");
      setOpening(false);
    }
  }

  const input = (
    <input type="file" accept={ACCEPT} className="sr-only" aria-describedby="photo-tips"
      onChange={(event) => {
        take(event.target.files?.[0]);
        event.target.value = "";
      }} />
  );

  return (
    // On phones the picture gives up height first, so everything fits on one screen.
    <div className="mx-auto flex max-w-[1032px] flex-1 flex-col px-4 text-center max-md:min-h-[calc(100svh-72px)] max-md:flex-none max-md:pb-[60px] md:pb-10"
      style={{ "--tint": "var(--color-cream-deep)", "--back": "#b07a00" } as CSSProperties}>
      <Link href={portraitHref(undefined, gift)} className="inline-flex min-h-11 items-center gap-1.5 self-start text-[14px] text-ink/70 hover:text-ink">
        <ArrowLeft size={15} aria-hidden /> All portraits
      </Link>
      <div className="flex flex-1 flex-col md:mt-3 md:grid md:flex-none md:grid-cols-[47%_1fr] md:items-center md:gap-[5%]">
        {/* Edge to edge on phones, tall on the web, so it looks like a wall. */}
        <div className="max-md:-mx-4 md:justify-self-end">
          <Suspense fallback={<Example theme={theme} example={0} />}>
            <ChosenExample theme={theme} />
          </Suspense>
        </div>
        <div>
          <h1 className="mt-4 font-display text-[clamp(18px,5.6vw,24px)]/[1.2] md:mt-0 md:text-[32px]/[1.2]">{theme.name}</h1>
          <p className="mt-1 mb-3.5 text-[14px]/[1.4] text-pretty text-[#494640] md:mt-2.5 md:mb-[22px] md:text-[17px]/[1.45]">{theme.line}</p>
          <div data-dragging={dragging}
            className="flex flex-col justify-center rounded-[20px] border-2 border-dashed border-(--back) bg-[color-mix(in_srgb,var(--tint)_45%,white)] text-[12px] text-[#494640] hover:bg-[color-mix(in_srgb,var(--tint)_30%,white)] data-[dragging=true]:border-solid data-[dragging=true]:bg-(--tint) md:min-h-[152px] md:text-[14px]"
            onDragOver={(event) => {
              event.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(event) => {
              event.preventDefault();
              setDragging(false);
              take(event.dataTransfer.files[0]);
            }}>
            {photo ? (
              <div className="grid grid-cols-[min(24%,96px)_1fr] items-center gap-3.5 p-3 md:p-4">
                {/* eslint-disable-next-line @next/next/no-img-element -- the visitor's own photo, only in this tab */}
                <img src={photo} alt="Your selected photo" className="aspect-square w-full rounded-xl object-cover" />
                <div>
                  <button type="button" className="photo-button text-[14px]" onClick={() => onPhoto(photo)}>Use this photo</button>
                  <label className={`flex min-h-11 items-center justify-center gap-[5px] text-[12px] font-[750] ${photoLabel}`}>
                    <ImagePlus size={16} aria-hidden />Choose another photo{input}
                  </label>
                </div>
              </div>
            ) : (
              <label className={`grid flex-1 content-center justify-items-center gap-0.5 p-3 md:p-5 ${photoLabel}`}>
                <span className="mb-1 grid size-11 place-items-center rounded-full bg-(--back) text-white md:mb-2 md:size-15"><ImagePlus size={26} aria-hidden /></span>
                <span className="font-display text-[16px]/[1.2] text-ink md:text-[20px]/[1.2]">{dragging ? "Drop it here" : "Add your photo"}</span>
                <span>{theme.id === "side-by-side" ? "The two of you, faces in focus" : theme.kind === "single" ? "One pet or person, or everyone together" : "One pet or person, face in focus"}</span>
                {input}
              </label>
            )}
          </div>
          <div id="photo-tips" className="mt-2.5 text-[12px] text-[#494640] md:mt-3.5 md:text-[14px]">
            {error && <p role="alert" className="mb-1 text-[13px] font-bold text-[#b8141b]">{error}</p>}
            <p>Free preview · No sign-up · <Link href="/privacy" className="-my-2 py-2 underline decoration-[#14141445] underline-offset-4 hover:decoration-current">Privacy</Link></p>
          </div>
        </div>
      </div>
      {/* Held at the bottom on phones, as on the action figure's photo page. */}
      <div className="max-md:fixed max-md:inset-x-0 max-md:bottom-0 max-md:z-10 max-md:bg-cream max-md:pb-[env(safe-area-inset-bottom)] md:mt-7">
        <AllPortraits gift={gift} label="Try a different portrait" current={theme.id} className="h-11 px-4 text-sm font-bold underline underline-offset-4" />
      </div>
    </div>
  );
}

/** One theme from photo to cart: add a photo, see it on the wall, choose what to order. */
type PageProps = { retentionDays: number; themeId: string; guess: Promise<string | null> };

export default function PortraitPage(props: PageProps) {
  return <Suspense fallback={<Flow {...props} />}><RequestedGift {...props} /></Suspense>;
}

function RequestedGift(props: PageProps) {
  const params = useSearchParams();
  const gift = shelfGift(params.get("gift"));
  const key = params.get("edit");
  if (key) return <SavedGift {...props} itemKey={key} key={key} />;
  if (process.env.NODE_ENV === "development" && props.themeId === "royal-court" && params.has("sample")) {
    return <SampleGift {...props} />;
  }
  return <Flow key={gift?.id} {...props} gift={gift} />;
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

function Flow({ themeId, guess, gift, retentionDays, saved, sample }: PageProps & { sample?: string; gift?: ReturnType<typeof shelfGift>; saved?: PortraitItem }) {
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
  const [options, setOptions] = useState(saved?.preview?.options ?? { ...defaults, product: gift?.id ?? defaults.product });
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
    setOptions({ ...defaults, product: gift?.id ?? defaults.product });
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
      if (saved || fromEditor) router.replace("/cart");
      else router.push("/cart");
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
      <SiteHeader />
      {step === "photo" && <PhotoStep gift={gift?.id} theme={theme} photo={photo} onPhoto={hang} />}
      {step === "wall" && <WallReady photo={photo} gift={gift?.name} theme={theme} pictures={pictures.map((src, i) => options.edits[i]?.src ?? src)} total={scenes.length} onChoose={choose} onChangePhoto={() => setStep("photo")} />}
      {step === "choose" && (theme.kind === "pack"
        ? <ChooseTiles theme={theme} pictures={pictures} {...choices} />
        : <ChooseProduct theme={theme} picture={pictures[0]} {...choices} />)}
    </main>
  );
}
