"use client";

import Link from "next/link";
import dynamic from "next/dynamic";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { LoaderCircle, Pencil } from "lucide-react";
import { Suspense, use, useEffect, useRef, useState, type ReactNode } from "react";
import { PhotoBox, PhotoInput, PhotoPromise } from "@/components/AddPhoto";
import BackLink from "@/components/BackLink";
import { buyBar } from "@/components/buyBar";
import { BackToWall, DeliveryTo } from "@/components/portrait/choices";
import { PortraitDialog } from "@/components/portrait/PortraitDialog";
import PriceButton from "@/components/PriceButton";
import SiteHeader from "@/components/SiteHeader";
import { backToCart, openCart } from "@/lib/cartWindow";
import { zoneOf } from "@/lib/countries";
import { giftDelivery } from "@/lib/delivery";
import { faceOf, findFaces, openImage, type Face, type Photo } from "@/lib/findFaces";
import type { Design } from "@/lib/giftDesign";
import { makeGiftPicture } from "@/lib/giftPictures";
import { printOf } from "@/lib/giftPrints";
import { getGift, getModel, GIFTS, giftsFor, giftText, lookOn, PENCIL, type GiftKind, type GiftLook } from "@/lib/gifts";
import { currencyOf } from "@/lib/money";
import { photoProblem } from "@/lib/photoFile";
import { daysFromNow, savePortrait, savePortraits, usePortraits, type PortraitItem } from "@/lib/portraitCart";
import { readPhoto } from "@/lib/portraitPictures";
import { giftPrice, giftPriceText } from "@/lib/prices";
import { useCountry } from "@/lib/useCountry";
import { fitted, placed, placeOf } from "./design/arrange";
import { usePreload } from "@/components/usePreload";
import { filesOf } from "./GiftPhoto";
import GiftScene, { type Piece } from "./GiftScene";
import PeoplePhoto from "./PeoplePhoto";
import PictureChoices, { styleName } from "./PictureChoices";
import ProductChoices from "./ProductChoices";
import "@/components/figure/PackPage.css";

/** The editor and its touch controls are only loaded once there is a picture to edit. */
const loadEditor = () => import("./editor/GiftEditor");
const GiftEditor = dynamic(loadEditor, {
  ssr: false, loading: () => <div className="grid h-dvh place-items-center md:h-[60dvh]"><LoaderCircle role="status" aria-label="Opening the editor" size={30} className="animate-spin text-ink/60" /></div>,
});

/** What was made in the editor. `model`: the one it was made on. `added`: the pictures that were added. */
type Made = { design: Design; model: string; added: readonly string[] };

/** The second step has its own place in the browser's history, so Back returns to the first. */
const PICTURE = "#picture";
/** Everyone on one gift. */
const ALL = "all";
const EXAMPLE = { name: "Biscuit", src: "/gifts/example.webp", photo: "/gifts/example-photo.webp" };

type PageProps = { kind: string; guess: Promise<string | null>; retentionDays: number };

/** One gift from product to cart: choose it and its model, colour and size, then who goes on it. */
export default function GiftPage(props: PageProps) {
  return <Suspense fallback={<Flow {...props} />}><Requested {...props} /></Suspense>;
}

function Requested(props: PageProps) {
  const key = useSearchParams().get("edit");
  // Another gift chosen on the page changes the address only, so after Back the address knows best.
  const kind = getGift(usePathname().split("/").pop()!)?.id ?? props.kind;
  return key ? <SavedGift {...props} itemKey={key} key={key} /> : <Flow {...props} kind={kind} />;
}

function SavedGift({ itemKey, ...props }: PageProps & { itemKey: string }) {
  const items = usePortraits();
  if (!items) return null;
  const item = items.find(({ key, gift }) => key === itemKey && gift);
  if (!item) return <main><SiteHeader /><p className="p-8 text-center">This gift is no longer in your cart. <Link className="underline" href="/cart">Return to cart</Link></p></main>;
  return <Flow {...props} saved={item} />;
}

const change = <T,>(record: Readonly<Record<string, T>>, key: string, value: T) => ({ ...record, [key]: value });
/** A face that was moved needs a new picture. */
const pictureKey = (faces: readonly Face[], style: string) => [style, ...faces.map(({ id, x, y }) => `${id}@${Math.round(x)},${Math.round(y)}`)].join("|");

function Flow({ kind: first, guess, retentionDays, saved }: PageProps & { saved?: PortraitItem }) {
  const router = useRouter();
  const location = use(guess);
  const country = useCountry(location);
  const currency = currencyOf(country);
  const was = saved?.gift;

  // The gift. Each kind remembers its choices, and so does each face when everyone gets one.
  const [kindId, setKind] = useState(was?.kind ?? first);
  const [looks, setLooks] = useState<Readonly<Record<string, GiftLook>>>(was ? { [`${was.kind}/${ALL}`]: was } : {});
  const [places, setPlaces] = useState<Readonly<Record<string, string>>>(was ? { [was.kind]: was.place } : {});
  // The picture.
  const [faces, setFaces] = useState<readonly Face[]>([]);
  const [chosen, setChosen] = useState<readonly string[]>([]);
  const [photo, setPhoto] = useState<Photo>();
  const [each, setEach] = useState(false);
  const [style, setStyle] = useState(was?.style ?? PENCIL);
  const [names, setNames] = useState<Readonly<Record<string, string>>>(was ? { [ALL]: was.name } : {});
  const [designs, setDesigns] = useState<Readonly<Record<string, Made>>>(was?.design ? { [`${was.kind}/${ALL}`]: { design: was.design, model: was.model, added: saved!.preview!.sources.slice(1) } } : {});
  const [pictures, setPictures] = useState<Readonly<Record<string, string>>>({});

  const [step, setStep] = useState<"gift" | "picture">("gift");
  const [showing, setShowing] = useState<"photo" | "gift">("gift");
  /** With one each: the one being changed. Otherwise a change is for all of them. */
  const [picked, setPicked] = useState<string | null>(null);
  const [finding, setFinding] = useState(false);
  const [problem, setProblem] = useState("");
  const [dragging, setDragging] = useState(false);
  const run = useRef(0);

  const kinds = giftsFor(country);
  const here = kinds.find(({ id }) => id === kindId);
  const kind: GiftKind = here ?? getGift(kindId)!;
  const available = !!here;
  // Every gift and model that one tap can show.
  usePreload(kinds.flatMap(({ models }) => models.flatMap(({ photo, tile }) => [...filesOf(photo), ...(tile ? filesOf(tile) : [])])));
  const place = kind.places?.find((option) => option === places[kind.id]) ?? kind.places?.[0] ?? "";
  const people = faces.filter(({ id }) => chosen.includes(id));
  const separate = each && people.length > 1;
  const current = separate && people.some(({ id }) => id === picked) ? picked : null;

  const lookOf = (id: string) => {
    const wanted = looks[`${kind.id}/${id}`] ?? looks[`${kind.id}/${ALL}`];
    return lookOn(getModel(kind, wanted?.model ?? ""), wanted);
  };
  const groups = separate ? people.map((face) => ({ id: face.id, faces: [face] })) : [{ id: ALL, faces: people }];
  const pieces = groups.map(({ id, faces }): Piece & { key: string } => {
    const key = faces.length ? pictureKey(faces, style) : "";
    const src = key ? pictures[key] : saved?.preview?.sources[0];
    const gift = { kind: kind.id, ...lookOf(id), place, style, name: (names[id] ?? "").trim() };
    const own = designs[`${kind.id}/${id}`] ?? designs[`${kind.id}/${ALL}`];
    return { id, key, sources: src ? [src, ...(own?.added ?? [])] : undefined, gift: own ? { ...gift, design: fitted(own, gift) } : gift };
  });
  const made = showing === "gift" && (people.length > 0 || !!saved);
  const ready = pieces.every(({ sources }) => sources);
  const editable = made && ready;
  useEffect(() => { if (editable) void loadEditor(); }, [editable]);
  const example: Piece = { id: ALL, sources: [EXAMPLE.src], gift: { kind: kind.id, ...lookOf(current ?? ALL), place, style: PENCIL, name: EXAMPLE.name } };
  const shown = made ? pieces : [example];
  const active = shown.find(({ id }) => id === current) ?? shown[0];
  const look = lookOf(current ?? ALL);
  const model = getModel(kind, look.model);

  // Pictures that are asked for and not there yet. Each one is made once, and kept while the page is open.
  const missing = made ? pieces.filter(({ key, sources }) => key && !sources).map(({ key }) => key).join(" ") : "";
  useEffect(() => {
    if (!missing) return;
    let current = true;
    const wanted = missing.split(" ");
    Promise.all((separate ? people.map((face) => [face]) : [people])
      .filter((group) => wanted.includes(pictureKey(group, style)))
      .map(async (group) => [pictureKey(group, style), await makeGiftPicture(group, style)] as const))
      .then((made) => { if (current) setPictures((all) => ({ ...all, ...Object.fromEntries(made) })); })
      .catch(() => { if (current) { setProblem("We couldn’t make the picture. Try another photo."); setShowing("photo"); } });
    return () => { current = false; };
    // The key says everything about who and how.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [missing]);

  useEffect(() => {
    if (saved) return;
    // Refreshed on the second step: the photo is gone, so the page starts again.
    if (window.location.hash === PICTURE) window.history.replaceState({ cart: window.history.state?.cart }, "", window.location.pathname);
    const onBack = () => setStep(window.location.hash === PICTURE ? "picture" : "gift");
    window.addEventListener("popstate", onBack);
    return () => window.removeEventListener("popstate", onBack);
  }, [saved]);

  function goTo(next: typeof step) {
    if (next === step) return;
    if (saved) setStep(next);
    else if (next === "gift") window.history.back();
    else {
      window.history.pushState(null, "", PICTURE);
      setStep(next);
    }
  }

  function chooseKind(id: string) {
    setKind(id);
    // The address follows, so the page can be shared and comes back the same.
    if (!saved) window.history.replaceState(null, "", `/gifts/${id}`);
  }

  function changeLook(patch: Partial<GiftLook>) {
    const next = lookOn(getModel(kind, patch.model ?? look.model), { ...look, ...patch });
    setLooks((all) => current
      ? change(all, `${kind.id}/${current}`, next)
      : { ...Object.fromEntries(Object.entries(all).filter(([key]) => !key.startsWith(`${kind.id}/`))), [`${kind.id}/${ALL}`]: next });
  }

  async function addPhoto(file?: File) {
    if (!file) return;
    const wrong = photoProblem(file);
    if (wrong) return setProblem(wrong);
    const mine = ++run.current;
    setProblem("");
    setFinding(true);
    goTo("picture");
    try {
      const src = await readPhoto(file);
      const image = await openImage(src);
      const added: Photo = { src, width: image.naturalWidth, height: image.naturalHeight };
      if (mine !== run.current) return;
      setPhoto(added);
      setShowing("photo");
      // Without the finder, or with nobody in sight, one circle in the middle can be moved to the face.
      const found = await findFaces(added).catch(() => []);
      const places = found.length ? found : [{ x: added.width / 2, y: added.height * 0.42, size: Math.min(added.width, added.height) * 0.6 }];
      const heads = await Promise.all(places.map((circle) => faceOf(added, circle)));
      if (mine !== run.current) return;
      setFaces((all) => [...all, ...heads]);
      setChosen((all) => [...all, ...heads.map(({ id }) => id)]);
    } catch {
      if (mine === run.current) setProblem("Choose a JPG or PNG photo.");
    }
    if (mine === run.current) setFinding(false);
  }

  function toggle(id: string) {
    setChosen((all) => (all.includes(id) ? all.filter((other) => other !== id) : [...all, id]));
    setPhoto(faces.find((face) => face.id === id)!.photo);
    setShowing("photo");
  }

  async function moveFace(id: string, circle: Pick<Face, "x" | "y" | "size">) {
    const moved = await faceOf(photo!, circle, id);
    setFaces((all) => all.map((face) => (face.id === id ? moved : face)));
    setChosen((all) => (all.includes(id) ? all : [...all, id]));
  }

  async function addFace(circle: Pick<Face, "x" | "y" | "size">) {
    const face = await faceOf(photo!, circle);
    setFaces((all) => [...all, face]);
    setChosen((all) => [...all, face.id]);
  }

  function makePicture() {
    setProblem("");
    setShowing("gift");
    goTo("picture");
  }

  /** From the editor: for the one that is picked, or for all of them. */
  function keepDesign({ design, sources, name }: { design: Design; sources: readonly string[]; name: string }) {
    const { id, gift } = active;
    setDesigns((all) => ({
      ...(current ? all : Object.fromEntries(Object.entries(all).filter(([key]) => !key.startsWith(`${kind.id}/`)))),
      [`${kind.id}/${current ?? ALL}`]: { design, model: gift.model, added: sources.slice(1) },
    }));
    setNames((all) => change(all, id, name));
    setPlaces((all) => change(all, kind.id, placeOf(design, place, printOf(gift), kind.places ?? []) ?? place));
  }

  async function choosePlace(value: string) {
    setPlaces((all) => change(all, kind.id, value));
    const { gift, sources } = active;
    if (!gift.design || !sources) return;
    const mine = Object.entries(designs).filter(([key]) => key.startsWith(`${kind.id}/`));
    const moved = await Promise.all(mine.map(async ([key, made]) => {
      const pictures = await Promise.all([sources[0], ...made.added].map(openImage));
      const setting = { photo: getModel(kind, made.model).photo, print: printOf({ ...gift, model: made.model }), pictures, style };
      return [key, { ...made, design: placed(made.design, value, setting) }] as const;
    }));
    setDesigns((all) => ({ ...all, ...Object.fromEntries(moved) }));
  }

  function save() {
    const expires = saved?.preview?.expires ?? daysFromNow(retentionDays);
    const items = pieces.map(({ gift, sources }) => ({
      themeId: style, name: gift.name || styleName(style), detail: giftText(gift), scenes: [], pictures: [], gift, preview: { sources: sources!, expires },
    }));
    const ok = saved ? savePortrait(items[0], saved.key) : savePortraits(items);
    if (!ok) return setProblem("Couldn’t save this gift. Check your browser storage and try again.");
    if (!saved) openCart();
    else if (!backToCart()) router.replace("/cart");
  }

  const kindName = kind.name.replace(/^[A-Z](?!-)/, (letter) => letter.toLowerCase());
  const which = look.colour || (kind.models.length > 1 ? model.name : "");
  const size = look.size ? `, ${look.size.replace(/ cm$/, "")}` : "";
  const full = `${which ? `${which} ${kindName}` : kind.name}${size}`;
  // The row below already shows which gift it is, so a long one leaves that out.
  const title = which && full.length > 18 ? `${which}${size}` : full;
  const tabs = [
    { id: "gift", name: "Gift", value: separate && made ? `${pieces.length} ${kind.many.replace(/^[A-Z](?!-)/, (letter) => letter.toLowerCase())}` : title },
    { id: "picture", name: "Picture", value: finding ? "Your photo" : made ? styleName(style) : faces.length ? `${people.length} chosen` : "Your photo" },
  ] as const;

  const total = shown.reduce((sum, { gift }) => sum + giftPrice(gift, currency), 0);
  const price = giftPriceText(total, currency);
  const count = pieces.length > 1 ? `${pieces.length} ` : "";
  const needsPhoto = !faces.length && !saved;
  const days = country ? giftDelivery(active.gift, zoneOf(country))?.days : undefined;
  const onPhoto = step === "picture" && showing === "photo" && !!photo;

  let button: ReactNode;
  if (!available) button = <PriceButton disabled>Gift unavailable</PriceButton>;
  else if (finding) button = <PriceButton disabled price="Free">Make my picture</PriceButton>;
  else if (needsPhoto) button = (
    <label className="photo-button relative cursor-pointer rounded-full px-6 has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-toy-blue max-[379px]:text-[14px]">
      Add your photo
      <PhotoInput onFile={addPhoto} />
    </label>
  );
  else if (!made) button = <PriceButton price="Free" disabled={!people.length} onClick={makePicture}>Make my picture</PriceButton>;
  else button = <PriceButton price={price} disabled={!ready} onClick={save}>{saved ? "Save changes" : `Save ${count}to cart`}</PriceButton>;

  return (
    <main className="flex flex-1 flex-col *:w-full">
      <SiteHeader back={saved ? <BackToWall icon editing /> : step === "gift" ? <BackLink icon fallback="/gifts" /> : <BackToWall icon editing={false} />} />
      <section className="figure-page mx-auto flex max-w-6xl flex-col [--row:clamp(40px,5.8svh,48px)] max-md:min-h-[calc(100svh-58px)] max-md:pb-[calc(130px+env(safe-area-inset-bottom))] md:grid md:grid-cols-[1.35fr_minmax(368px,1fr)] md:gap-7 md:px-6 md:pt-2 md:pb-10 md:[--row:46px] lg:gap-11"
        onDragOver={(event) => { event.preventDefault(); setDragging(true); }}
        onDragLeave={(event) => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDragging(false); }}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          addPhoto(event.dataTransfer.files[0]);
        }}>
        <h1 className="sr-only">{kind.name} from your photo</h1>
        <div className="relative min-h-[150px] flex-1 overflow-hidden bg-[#e9e5df] md:sticky md:top-[84px] md:h-[clamp(558px,100svh-124px,672px)] md:self-start md:rounded-[34px]">
          <GiftScene className="absolute! inset-0" pieces={shown} current={current} photo={made ? undefined : EXAMPLE.photo} eager
            label={`${made ? "Your gift" : "Example"}: ${shown.map(({ gift }) => giftText(gift)).join("; ")}`} />
          {/* What the gift costs, beside it. Once the picture is made, the red button says it. */}
          {!made && !onPhoto && available && (
            <p className="absolute right-3 bottom-3 rounded-full bg-white px-4 py-1.5 text-[18px]/[1.3] font-extrabold tabular-nums shadow-sm md:right-5 md:bottom-5 md:px-5 md:py-2 md:text-[22px]/[1.3]"><span className="sr-only">Price: </span>{price}</p>
          )}
          {onPhoto && <PeoplePhoto key={`${photo.src.length}-${finding}`} photo={photo} faces={finding ? [] : faces} chosen={chosen} onToggle={toggle} onMove={moveFace} onAdd={addFace} />}
          {onPhoto && (
            <p role="status" className="pointer-events-none absolute bottom-3 left-1/2 flex min-h-9 -translate-x-1/2 items-center gap-2 rounded-full bg-white px-4 text-[13.5px] font-bold whitespace-nowrap shadow-sm">
              {finding ? <><LoaderCircle size={16} className="animate-spin" aria-hidden />Looking for faces</> : `Who goes on the ${kindName}?`}
            </p>
          )}
          {made && !ready && <LoaderCircle role="status" aria-label="Making your picture" size={30} className="absolute top-3 left-3 animate-spin text-ink/60" />}
          {made && separate && (
            <div role="group" aria-label="Which one to change" className="absolute top-2.5 left-2.5 flex max-w-[calc(100%-20px)] gap-1 overflow-x-auto rounded-full bg-white/90 p-1 [scrollbar-width:none] md:top-4 md:left-4">
              <button type="button" aria-pressed={!current} onClick={() => setPicked(null)} className="h-9 flex-none rounded-full px-3.5 text-[13px] font-bold aria-pressed:bg-chosen">All</button>
              {people.map(({ id, thumb }, i) => (
                <button key={id} type="button" aria-pressed={id === current} aria-label={names[id]?.trim() || `Gift ${i + 1}`} onClick={() => setPicked(id)}
                  className="grid size-9 flex-none place-items-center rounded-full aria-pressed:bg-toy-yellow">
                  {/* eslint-disable-next-line @next/next/no-img-element -- from the visitor's own photo */}
                  <img src={thumb} alt="" className="size-[30px] rounded-full" />
                </button>
              ))}
            </div>
          )}
          {editable && (
            <PortraitDialog editor title="Edit picture" label={<><Pencil size={17} aria-hidden /><span>Edit<span className="sr-only"> picture</span></span></>}
              className="absolute bottom-3 left-3 flex h-11 items-center gap-2 rounded-full bg-white px-4 text-[14px] font-bold text-ink shadow-sm hover:bg-cream-deep">
              <GiftEditor gift={active.gift} sources={active.sources!} onDone={keepDesign} />
            </PortraitDialog>
          )}
        </div>

        <div className="flex min-w-0 flex-col md:min-h-[clamp(558px,100svh-124px,672px)]">
          {saved && <div className="max-md:hidden"><BackToWall editing /></div>}
          <div role="group" aria-label="Steps" className="grid h-[clamp(52px,7.8svh,62px)] flex-none grid-cols-2 shadow-[inset_0_-1px_0_#1414141f] md:h-[62px]">
            {tabs.map(({ id, name, value }, i) => (
              <button key={id} type="button" aria-pressed={id === step} onClick={() => goTo(id)}
                className="group flex min-w-0 items-center gap-2.5 px-4 text-left aria-pressed:shadow-[inset_0_-3px_0_var(--color-toy-red)] md:px-2">
                <span className="grid size-[27px] flex-none place-items-center rounded-full bg-[#ece4d3] text-[14px] font-extrabold group-aria-pressed:bg-toy-yellow">{i + 1}</span>
                <span className="min-w-0">
                  <span className="block text-[12.5px]/[1.35] font-semibold text-ink/65">{name}</span>
                  <span className="block truncate text-[14.5px]/[1.3] font-extrabold max-[350px]:text-[13px]/[1.3]">{value}</span>
                </span>
              </button>
            ))}
          </div>

          {/* Both steps share one space, as tall as the taller of the two, so the picture above never moves. */}
          <div className="grid pt-[clamp(8px,1.4svh,13px)] md:pt-5 [&>*]:col-start-1 [&>*]:row-start-1 [&>*]:flex [&>*]:min-w-0 [&>*]:flex-col [&>*]:gap-[clamp(5px,1svh,10px)] md:[&>*]:gap-3">
            <div className={step === "gift" ? "" : "invisible"}>
              <ProductChoices kinds={GIFTS.filter(({ id }) => id === kind.id || kinds.some((option) => option.id === id))} kind={kind} look={look} onKind={chooseKind} onLook={changeLook} />
            </div>
            <div className={step === "picture" ? "" : "invisible"}>
              {needsPhoto && !finding ? (
                <div className="my-auto grid gap-3 px-4 text-center md:mx-auto md:my-0 md:w-full md:max-w-[358px] md:px-0 md:pt-6">
                  <PhotoBox hint="One pet or person, or everyone together" dragging={dragging} onFile={addPhoto} />
                  <div id="photo-tips" className="text-[12.5px] text-[#494640] md:text-[14px]"><PhotoPromise /></div>
                </div>
              ) : (
                <PictureChoices kind={kind} faces={faces} chosen={chosen} each={each} style={style} place={active.gift.design ? placeOf(active.gift.design, place, printOf(active.gift), kind.places ?? []) ?? "" : place} names={names} made={made} pieces={pieces.map(({ id }) => id)}
                  onToggle={toggle} onFile={addPhoto} onEach={setEach} onStyle={setStyle} onPlace={choosePlace}
                  onName={(id, name) => setNames((all) => change(all, id, name))} />
              )}
            </div>
            {/* The height of the fullest step: a row of faces and four more. */}
            <div aria-hidden className="pointer-events-none max-md:h-[calc(clamp(42px,6.3svh,54px)+4px+4*(var(--row)+clamp(5px,1svh,10px)))]" />
          </div>

          <div className={`${buyBar} before:hidden md:mt-auto md:pt-7`}>
            {problem ? <p role="alert" className="mb-2 flex min-h-[46px] items-center justify-center text-center text-[13px] font-bold text-[#b8141b]">{problem}</p>
              : <DeliveryTo guess={location} country={country} total={total} available={available} days={days} />}
            {button}
          </div>
        </div>
      </section>
    </main>
  );
}
