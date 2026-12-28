"use client";

import ClosePage from "@/components/ClosePage";
import { pageTitle } from "@/components/pageTitle";
import { SavedProduct } from "@/components/portrait/ProductView";
import { useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowDownWideNarrow, ArrowRight, ArrowUpWideNarrow, ChevronDown, ChevronRight,
  BookOpen, CircleCheck, Clock3, Download, Ellipsis, Frame, Images, ImageOff,
  ListFilter, Maximize2, MonitorSmartphone, Package, Plus, Trash2, X,
} from "lucide-react";
import type { FigureSummary } from "@/app/api/figures/route";
import LinkProgress from "@/components/LinkProgress";
import NewDesignPicker from "@/components/NewDesignPicker";
import type { Sample } from "./_samples/collection";
import { useFigureSummaries } from "./useFigureSummaries";
import { boxes } from "@/components/figure/CollectorCard";
import { useSwipe } from "@/components/figure/packShared";
import { figureName, getPreset } from "@/lib/presets";
import { getPhotoForFigure } from "@/lib/keptPhoto";
import { usePortraits, editHref } from "@/lib/portraitCart";
import { forgetFigures } from "@/lib/myFigures";

const filters = ["All designs", "Previews", "Purchased"] as const;
type Filter = (typeof filters)[number];
const DAY = 86_400_000;

function describe(figure: FigureSummary, now: number, retentionDays: number) {
  const pack = getPreset(figure.preset);
  const box = pack && boxes[pack.id];
  const remaining = Date.parse(figure.createdAt) + retentionDays * DAY - now;
  const days = Math.ceil(remaining / DAY);
  const time = days === 1 ? "1 day" : `${days} days`;
  return {
    ...figure,
    name: figureName(figure.petName, figure.preset),
    pack: pack?.label ?? "Action figure",
    description: pack ? `${pack.label} figure` : "Action figure",
    number: box ? String(box[0]).padStart(2, "0") : "",
    Badge: box?.[3] ?? Package,
    theme: `collector-${box?.[1] ?? "blue"}`,
    shortExpiry: days > 0 ? `${time} left` : "Expiring",
    expiry: days > 0 ? `Preview expires in ${time}` : "Preview expiring soon",
  };
}
type Design = ReturnType<typeof describe> & { sample?: Sample };

function describeSample(sample: Sample, index: number): Design {
  const product = "product" in sample ? sample.product : undefined;
  const design = describe({
    id: `sample-${index}`,
    petName: sample.name,
    preset: "preset" in sample ? sample.preset : "",
    previewUrl: sample.src,
    isPaid: sample.paid,
    createdAt: new Date(-(index + 1) * DAY).toISOString(),
  }, 0, 7);
  const appearance = product === "portrait"
    ? { pack: "Royal Court", description: "Royal Court portrait", Badge: Frame, theme: "collector-purple" }
    : product === "storybook"
      ? { pack: "Storybook", description: "Storybook", Badge: BookOpen, theme: "collector-green" }
      : {};
  return { ...design, ...appearance, sample };
}

function Preview({ design, thumbnail = false }: { design: Design; thumbnail?: boolean }) {
  const [unavailable, setUnavailable] = useState(false);
  if (!design.previewUrl || unavailable) {
    return <span className="designs-missing"><ImageOff size={20} aria-hidden />{!thumbnail && "Preview unavailable"}</span>;
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element -- same hosted preview file in the list and spotlight
    <img
      src={design.previewUrl}
      alt={thumbnail ? "" : `${design.name} · ${design.pack}`}
      draggable={false}
      loading={thumbnail ? "lazy" : "eager"}
      onError={() => setUnavailable(true)}
    />
  );
}

function Options({ design }: { design: Design }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [confirming, setConfirming] = useState(false);
  return (
    <>
      <button
        type="button" className="designs-more" aria-label={`Options for ${design.name}`} aria-haspopup="dialog"
        onClick={() => { setConfirming(false); dialog.current?.showModal(); }}
      >
        <Ellipsis size={20} aria-hidden />
      </button>
      <dialog ref={dialog} className="designs-dialog" aria-labelledby="options-title">
        <button type="button" aria-label="Close" className="designs-close" onClick={() => dialog.current?.close()}>
          <X size={19} aria-hidden />
        </button>
        <h3 id="options-title">{confirming ? "Remove from this browser?" : design.name}</h3>
        {confirming ? (
          <>
            <p>This removes {design.name} from this browser’s list. {design.isPaid
              ? "Keep your purchase email so you can download it again."
              : "Keep the link if you want to open the preview again before it expires."}</p>
            <button type="button" onClick={() => dialog.current?.close()}>Cancel</button>
            <button type="button" className="designs-remove" onClick={() => {
              dialog.current?.close();
              forgetFigures([design.id]);
            }}>Remove from list</button>
          </>
        ) : (
          <>
            <Link prefetch={false} href={`/result/${design.id}`} onClick={() => dialog.current?.close()}>
              <Images size={17} aria-hidden /> Open design
            </Link>
            <button type="button" className="designs-remove" onClick={() => setConfirming(true)}>
              <Trash2 size={17} aria-hidden /> Remove from list
            </button>
          </>
        )}
      </dialog>
    </>
  );
}

function Featured({ design, step, openPicker }: { design: Design; step: (direction: number) => void; openPicker: () => void }) {
  const sample = design.sample;
  const photo = sample && "photo" in sample ? sample.photo : getPhotoForFigure(design.id);
  const viewer = useRef<HTMLDialogElement>(null);
  const swipe = useSwipe(step);
  return (
    <article className={`designs-featured ${design.theme}`} aria-label="Selected design">
      <div className="designs-panel">
        <div className="designs-art" data-photo={!!photo} {...swipe}>
          <Preview key={design.previewUrl} design={design} />
          {photo && (
            <div className="designs-original">
              {/* eslint-disable-next-line @next/next/no-img-element -- local object URL, only while this tab holds the matching photo */}
              <img src={photo} alt="Original photo" draggable={false} />
            </div>
          )}
        </div>
        <div className="designs-pack">
          <design.Badge size={16} aria-hidden /> {design.pack}
          {design.number && <span>/ &nbsp;No. {design.number}</span>}
        </div>
        {sample ? (
          <>
            <button type="button" className="designs-more" aria-label="View sample" aria-haspopup="dialog"
              onClick={() => viewer.current?.showModal()}>
              <Maximize2 size={17} aria-hidden />
            </button>
            <dialog ref={viewer} className="designs-dialog designs-sample" aria-label={`Sample design · ${design.name}`}>
              <button type="button" className="designs-close" aria-label="Close" onClick={() => viewer.current?.close()}>
                <X size={19} aria-hidden />
              </button>
              <h3>{design.name}</h3>
              <Preview design={design} />
              <p>Sample design · {design.description}</p>
              <button type="button" className="designs-sample-create" aria-haspopup="dialog" onClick={() => {
                viewer.current?.close();
                openPicker();
              }}>New design <ArrowRight size={17} aria-hidden /></button>
            </dialog>
          </>
        ) : <Options key={design.id} design={design} />}
      </div>
      <div className="designs-info">
        <div aria-live="polite" aria-atomic="true">
          <h2>{design.name}</h2>
          {design.isPaid
            ? <p className="designs-paid"><CircleCheck size={15} aria-hidden /> Purchased</p>
            : <p><Clock3 size={15} aria-hidden /> {design.expiry}</p>}
        </div>
        {design.isPaid ? (
          <a className="designs-action" href={sample?.src ?? `/api/download/${design.id}`} download={sample ? `sample-${design.name}` : true}>
            <Download size={17} aria-hidden /> Download
          </a>
        ) : sample ? (
          <button type="button" className="designs-action" aria-haspopup="dialog" onClick={() => viewer.current?.showModal()}>
            Continue <ArrowRight size={18} aria-hidden />
          </button>
        ) : (
          <Link className="designs-action" href={`/result/${design.id}`} prefetch={false}>
            Continue <LinkProgress><ArrowRight size={18} aria-hidden /></LinkProgress>
          </Link>
        )}
      </div>
    </article>
  );
}

export default function Spotlight({ retentionDays, examples }: { retentionDays: number; examples?: readonly Sample[] }) {
  const { figures, now, loading, error, retry } = useFigureSummaries();
  const picker = useRef<HTMLDialogElement>(null);
  const openPicker = () => picker.current?.showModal();
  const [showSamples, setShowSamples] = useState<boolean>();
  // Real designs always take priority when opening the page.
  const portraits = (usePortraits() ?? []).filter((item) => item.preview);
  const preview = examples && (showSamples ?? (!loading && !error && !figures.length && !portraits.length));
  return (
    <>
      <div className="designs-intro">
        <div>
          <h1 id="my-designs-title" tabIndex={-1} className={pageTitle}>My designs</h1>
          <p>
            {preview ? <><Images size={17} aria-hidden /> Sample designs</>
              : <><MonitorSmartphone size={17} aria-hidden /> Saved in this browser</>}
            {examples && <button type="button" onClick={() => setShowSamples(!preview)}>
              {preview ? "Show mine" : "Samples"}
            </button>}
          </p>
        </div>
        <div className="flex items-center gap-2 md:gap-3">
          <button type="button" className="designs-create" aria-haspopup="dialog" onClick={openPicker}>
            <Plus size={17} aria-hidden /> <span>New<span className="max-[350px]:sr-only"> design</span></span>
          </button>
          <ClosePage />
        </div>
      </div>
      <NewDesignPicker dialog={picker} />
      {!preview && portraits.length > 0 && (
        <section aria-label="Saved portraits" className="mt-6">
          <h2 className="text-[15px] font-extrabold">Portraits in your cart</h2>
          <p className="mt-1 text-sm text-ink/75">Saved on this device for {retentionDays} days or until removed from the cart.</p>
          <ul className="mt-3 grid gap-3 md:grid-cols-2">
            {portraits.map((portrait) => (
              <li key={portrait.key}>
                <Link href={editHref(portrait)} className="flex items-center gap-3 rounded-2xl bg-white p-3 shadow-sm hover:bg-cream-deep">
                  <div className="size-16"><SavedProduct item={portrait} /></div>
                  <span className="flex-1"><strong>{portrait.name}</strong><span className="block text-sm">{portrait.detail}</span></span>
                  <span className="text-sm font-bold underline underline-offset-4">Edit</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
      {preview ? (
        <Collection key="samples" openPicker={openPicker} items={examples.map(describeSample)} />
      ) : loading ? (
        <p role="status" className="designs-notice">Loading your designs…</p>
      ) : error ? (
        <div className="designs-notice" role="alert">
          We couldn’t load your designs.
          <button type="button" onClick={retry}>Try again</button>
        </div>
      ) : (
        (figures.length > 0 || !portraits.length) && <Collection key="mine" openPicker={openPicker} items={figures.map((f) => describe(f, now, retentionDays))} />
      )}
    </>
  );
}

function Collection({ items, openPicker }: { items: Design[]; openPicker: () => void }) {
  const [filter, setFilter] = useState<Filter>("All designs");
  const [oldest, setOldest] = useState(false);
  const [selectedId, setSelectedId] = useState<string>();
  const studio = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLUListElement>(null);

  if (!items.length) return (
    <div className="designs-empty">
      <Images size={36} aria-hidden />
      <h2>Your collection starts here</h2>
      <p>Use New design to make a free preview. You’ll find it here when you come back in this browser.</p>
    </div>
  );

  const designs = items
    .filter((f) => filter === "All designs" || f.isPaid === (filter === "Purchased"))
    .sort((a, b) => (oldest ? 1 : -1) * (Date.parse(a.createdAt) - Date.parse(b.createdAt)));
  const selected = designs.find((d) => d.id === selectedId) ?? designs[0];

  function choose(id: string) {
    setSelectedId(id);
    const top = studio.current?.getBoundingClientRect().top;
    if (top !== undefined && top < 0 && window.matchMedia("(max-width: 767px)").matches) {
      studio.current?.scrollIntoView({ block: "start" });
    }
  }

  function step(direction: number) {
    const index = (designs.indexOf(selected) + direction + designs.length) % designs.length;
    setSelectedId(designs[index].id);
    const row = list.current?.children[index];
    if (row && window.matchMedia("(min-width: 768px)").matches) row.scrollIntoView({ block: "nearest" });
  }

  return (
    <div ref={studio} className="designs-studio">
      {selected ? <Featured design={selected} step={step} openPicker={openPicker} /> : (
        <div className="designs-empty" role="status">
          <Images size={34} aria-hidden />
          <h2>{filter === "Purchased" ? "No purchases yet" : "No previews yet"}</h2>
          <button type="button" onClick={() => setFilter("All designs")}>Show all designs</button>
        </div>
      )}
      <section className="designs-list" aria-label="Your designs">
        <div className="designs-tools">
          <label className="designs-filter">
            <ListFilter size={17} aria-hidden />
            {filter} <span>{designs.length}</span>
            <ChevronDown size={16} aria-hidden />
            <select aria-label="Filter designs" value={filter} onChange={(e) => {
              setFilter(e.target.value as Filter);
              setSelectedId(undefined);
            }}>
              {filters.map((name) => <option key={name}>{name}</option>)}
            </select>
          </label>
          <label className="designs-sort">
            {oldest ? <ArrowUpWideNarrow size={17} aria-hidden /> : <ArrowDownWideNarrow size={17} aria-hidden />}
            {oldest ? "Oldest first" : "Newest first"}
            <ChevronDown size={16} aria-hidden />
            <select aria-label="Sort designs" value={oldest ? "oldest" : "newest"} onChange={(e) => setOldest(e.target.value === "oldest")}>
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
            </select>
          </label>
        </div>
        <ul ref={list}>
          {designs.map((design) => (
            <li key={design.id}>
              <button type="button" className={`designs-row ${design.theme}`} aria-pressed={selected.id === design.id}
                onClick={() => choose(design.id)}>
                <span className="designs-thumb"><Preview key={design.previewUrl} design={design} thumbnail /></span>
                <span className="designs-desc">
                  <strong>{design.name}</strong>
                  <span>{design.description}</span>
                </span>
                {design.isPaid
                  ? <span className="designs-paid"><CircleCheck size={14} aria-hidden /> Purchased</span>
                  : <span className="designs-left"><Clock3 size={14} aria-hidden /> {design.shortExpiry}</span>}
                <ChevronRight className="designs-chevron" size={18} aria-hidden />
              </button>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
