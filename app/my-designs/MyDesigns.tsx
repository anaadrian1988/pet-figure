"use client";

import { Download, Ellipsis, Images, ImageOff, Trash2, X } from "lucide-react";
import Link from "next/link";
import { useRef, useState, type ReactNode } from "react";
import type { FigureSummary } from "@/app/api/figures/route";
import ClosePage from "@/components/ClosePage";
import { boxes } from "@/components/figure/CollectorCard";
import FloatingButton from "@/components/FloatingButton";
import LinkProgress from "@/components/LinkProgress";
import NewDesignPicker from "@/components/NewDesignPicker";
import { pageTitle } from "@/components/pageTitle";
import { SavedProduct } from "@/components/portrait/ProductView";
import { closeOnEscape, closeWindow, openWindow } from "@/lib/giftWindow";
import { forgetFigures } from "@/lib/myFigures";
import { editHref, usePortraits } from "@/lib/portraitCart";
import { figureName, getPreset } from "@/lib/presets";
import type { Sample } from "./_samples/collection";
import { useFigureSummaries } from "./useFigureSummaries";

const DAY = 86_400_000;

function describe(preset: string) {
  const pack = getPreset(preset);
  return {
    description: pack ? `${pack.label} figure` : "Action figure",
    theme: `collector-${(pack && boxes[pack.id]?.[1]) ?? "blue"}`,
  };
}

function timeLeft(createdAt: string, now: number, retentionDays: number) {
  const days = Math.ceil((Date.parse(createdAt) + retentionDays * DAY - now) / DAY);
  return days > 1 ? `${days} days left` : days === 1 ? "1 day left" : "Expiring";
}

/** The whole card opens the design: `open` is a link or a button whose click area covers it. */
const opens = "group-hover:underline underline-offset-3 after:absolute after:inset-0 after:rounded-[22px] focus-visible:outline-none focus-visible:after:outline-3 focus-visible:after:outline-offset-3 focus-visible:after:outline-toy-blue lg:after:rounded-[28px]";

function Card({ theme = "", picture, open, description, status, paid, options, children }: {
  theme?: string; picture: ReactNode; open: ReactNode; description: string; status: string; paid?: boolean; options?: ReactNode; children?: ReactNode;
}) {
  return (
    <li className="group relative min-w-0">
      <div className={`${theme} grid aspect-[173/196] grid-rows-1 place-items-center overflow-hidden rounded-[22px] bg-(--tint) lg:aspect-[9/10] lg:rounded-[28px]`}>{picture}</div>
      <div className="mt-2 flex items-start justify-between gap-1 lg:mt-3">
        <h2 className="text-[16px]/[1.25] font-extrabold tracking-[-.01em] wrap-anywhere lg:text-[18px]/[1.25]">{open}</h2>
        {options}
      </div>
      <p className="mt-0.5 text-[13.5px]/[1.4] text-ink/70 lg:text-[15px]/[1.4]">{description}</p>
      <p className={`text-[13.5px]/[1.4] font-bold lg:text-[14.5px]/[1.4] ${paid ? "text-[#176348]" : "text-ink/70"}`}>{status}</p>
      {children}
    </li>
  );
}

/** A figure in its box stands inside the tile. A drawn product picture has its own background and fills it. */
function Picture({ src, fill }: { src: string; fill?: boolean }) {
  const [unavailable, setUnavailable] = useState(false);
  if (!src || unavailable) return <ImageOff size={26} className="text-ink/50" aria-hidden />;
  return (
    // eslint-disable-next-line @next/next/no-img-element -- hosted previews, already the right size
    <img src={src} alt="" draggable={false} loading="lazy" onError={() => setUnavailable(true)}
      className={fill ? "size-full object-cover" : "h-[83%] max-w-[88%] rounded-lg object-contain"} />
  );
}

const dialogBox = "gift-window m-auto rounded-[23px] bg-cream p-6 text-ink backdrop:bg-ink/50";
const dialogTitle = "mr-11 mb-4 font-display text-[20px]/[1.25] wrap-anywhere";
const dialogRow = "flex min-h-12 w-full items-center gap-2.5 rounded-xl px-3 text-[14.5px] font-bold hover:bg-white";

function CloseButton({ onClose }: { onClose: () => void }) {
  return <button type="button" aria-label="Close" onClick={onClose} className="absolute top-3.5 right-3.5 grid size-11 place-items-center rounded-full hover:bg-cream-deep"><X size={22} aria-hidden /></button>;
}

function Options({ id, name, isPaid }: { id: string; name: string; isPaid: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [confirming, setConfirming] = useState(false);
  const close = () => closeWindow(dialog.current);
  return (
    <>
      <button type="button" aria-label={`Options for ${name}`} aria-haspopup="dialog"
        onClick={() => { setConfirming(false); openWindow(dialog.current); }}
        className="relative z-1 -my-3 -mr-2.5 grid size-11 shrink-0 place-items-center rounded-full hover:bg-cream-deep">
        <Ellipsis size={20} aria-hidden />
      </button>
      <dialog ref={dialog} onCancel={(event) => closeOnEscape(event)} aria-label={`Options for ${name}`} className={`${dialogBox} w-[min(90vw,360px)]`}>
        <CloseButton onClose={close} />
        <h3 className={dialogTitle}>{confirming ? "Remove from this browser?" : name}</h3>
        {confirming ? (
          <>
            <p className="mb-4 text-[14px]">This removes {name} from this browser’s list. {isPaid
              ? "Keep your purchase email so you can download it again."
              : "Keep the link if you want to open the preview again before it expires."}</p>
            <button type="button" className={dialogRow} onClick={close}>Cancel</button>
            <button type="button" className={`${dialogRow} text-[#ba151d]`} onClick={() => { close(); forgetFigures([id]); }}>Remove from list</button>
          </>
        ) : (
          <>
            {isPaid && <a href={`/api/download/${id}`} download className={dialogRow}><Download size={18} aria-hidden /> Download</a>}
            <button type="button" className={`${dialogRow} text-[#ba151d]`} onClick={() => setConfirming(true)}><Trash2 size={18} aria-hidden /> Remove from list</button>
          </>
        )}
      </dialog>
    </>
  );
}

function FigureCard({ figure, now, retentionDays }: { figure: FigureSummary; now: number; retentionDays: number }) {
  const name = figureName(figure.petName, figure.preset);
  return (
    <Card {...describe(figure.preset)} paid={figure.isPaid} status={figure.isPaid ? "Purchased" : timeLeft(figure.createdAt, now, retentionDays)}
      picture={<Picture key={figure.previewUrl} src={figure.previewUrl} />}
      options={<Options id={figure.id} name={name} isPaid={figure.isPaid} />}
      open={
        <Link href={`/result/${figure.id}`} prefetch={false} className={opens}>
          {name}
          <span className="absolute top-3 right-3"><LinkProgress size={22}>{null}</LinkProgress></span>
        </Link>
      } />
  );
}

const SAMPLE_LOOKS = {
  "action-figure": { description: "Superhero figure", theme: "collector-blue" },
  portrait: { description: "Royal Court portrait", theme: "collector-purple" },
  gifts: { description: "Photo gifts", theme: "[--tint:#ffd9b0]" },
  storybook: { description: "Storybook", theme: "collector-green" },
};

function SampleCard({ sample, daysLeft, onCreate }: { sample: Sample; daysLeft: number; onCreate: () => void }) {
  const viewer = useRef<HTMLDialogElement>(null);
  const drawn = "product" in sample;
  const look = drawn ? SAMPLE_LOOKS[sample.product] : describe(sample.preset);
  return (
    <Card {...look} paid={sample.paid} status={sample.paid ? "Purchased" : daysLeft === 1 ? "1 day left" : `${daysLeft} days left`}
      picture={<Picture src={sample.src} fill={drawn} />}
      open={<button type="button" aria-haspopup="dialog" className={`text-left ${opens}`} onClick={() => openWindow(viewer.current)}>{sample.name}</button>}>
      <dialog ref={viewer} onCancel={(event) => closeOnEscape(event)} aria-label={`Sample design · ${sample.name}`} className={`${dialogBox} w-[min(90vw,460px)] text-center`}>
        <CloseButton onClose={() => closeWindow(viewer.current)} />
        <h3 className={`${dialogTitle} ml-11`}>{sample.name}</h3>
        {/* eslint-disable-next-line @next/next/no-img-element -- the same picture as in the card */}
        <img src={sample.src} alt="" className="mx-auto max-h-[52dvh] rounded-xl" />
        <p className="my-3.5 text-[14px] text-ink/70">Sample design · {look.description}</p>
        <button type="button" aria-haspopup="dialog" onClick={() => { closeWindow(viewer.current); onCreate(); }}
          className="btn-tint h-[52px] w-full rounded-full bg-toy-red font-display text-[15px] text-white">New design</button>
      </dialog>
    </Card>
  );
}

export default function MyDesigns({ retentionDays, examples }: { retentionDays: number; examples?: readonly Sample[] }) {
  const { figures, now, loading, error, retry } = useFigureSummaries();
  const portraits = (usePortraits() ?? []).filter((item) => item.preview);
  const picker = useRef<HTMLDialogElement>(null);
  const openPicker = () => openWindow(picker.current);

  const count = figures.length + portraits.length;
  const samples = !loading && !error && !count ? examples : undefined;
  const newest = [...figures].sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pt-2.5 pb-28 sm:px-6 md:pt-5">
      <div className="mb-3.5 flex min-h-8 items-center gap-4 md:mb-5">
        <h1 id="my-designs-title" tabIndex={-1} className={pageTitle}>My designs</h1>
        <p className="text-[14.5px] font-bold text-ink/65 max-md:ml-auto md:text-[16px]">
          {samples ? "Sample designs" : count > 0 && `${count} ${count === 1 ? "design" : "designs"}`}
        </p>
        <ClosePage plain className="ml-auto -mr-2.5 max-md:hidden" />
      </div>

      {error && (
        <div role="alert" className="my-8 text-center text-[15px]">
          We couldn’t load your designs.{" "}
          <button type="button" onClick={retry} className="min-h-11 px-2 font-bold underline underline-offset-3">Try again</button>
        </div>
      )}
      {loading && !count && <p role="status" className="my-8 text-center text-[15px] text-ink/70">Loading your designs…</p>}

      {(count > 0 || samples) && (
        <ul className="grid grid-cols-2 gap-x-3 gap-y-[22px] sm:grid-cols-3 lg:grid-cols-4 lg:gap-x-[22px] lg:gap-y-[34px]">
          {samples?.map((sample, index) => (
            <SampleCard key={sample.name} sample={sample} daysLeft={Math.max(1, retentionDays - index - 1)} onCreate={openPicker} />
          ))}
          {portraits.map((portrait) => (
            <Card key={portrait.key} description={portrait.detail} status="In your cart" theme="[--tint:#efe3cd]"
              picture={<div className="size-full p-[9%]"><SavedProduct item={portrait} className="gap-2" /></div>}
              open={<Link href={editHref(portrait)} className={opens}>{portrait.name}</Link>} />
          ))}
          {newest.map((figure) => <FigureCard key={figure.id} figure={figure} now={now} retentionDays={retentionDays} />)}
        </ul>
      )}
      {count > 0 && <p className="mt-9 text-center text-[13.5px] text-ink/65">Saved in this browser</p>}

      {!loading && !error && !count && !samples && (
        <div className="grid justify-items-center gap-3.5 rounded-[23px] bg-cream-deep px-6 py-12 text-center">
          <Images size={36} aria-hidden />
          <h2 className="font-display text-[20px]/[1.25]">Your collection starts here</h2>
          <p className="max-w-[42ch] text-[15px] text-balance text-ink/70">Use New design to make a free preview. You’ll find it here when you come back in this browser.</p>
        </div>
      )}

      <NewDesignPicker dialog={picker} />
      <FloatingButton onClick={openPicker}>New design</FloatingButton>
    </div>
  );
}
