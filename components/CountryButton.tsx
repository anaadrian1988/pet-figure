"use client";

import { useEffect, useId, useImperativeHandle, useRef, useState, type Ref } from "react";
import { ChevronDown, X } from "lucide-react";
import { COUNTRIES, COUNTRY_CODES, type Country } from "@/lib/countries";
import { closeOnEscape, closeWindow, openWindow } from "@/lib/giftWindow";
import { chooseCountry, useCountry } from "@/lib/useCountry";
import Flag from "./Flag";
import { useHoldPage } from "./useHoldPage";
import "./NewDesignPicker.css";

export type CountryWindowHandle = { open: () => void };

/** The list of countries, in the same window as "New design". */
export function CountryWindow({ ref, country }: { ref: Ref<CountryWindowHandle>; country: Country | null }) {
  const titleId = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  useHoldPage(dialog);

  useImperativeHandle(ref, () => ({
    open() {
      setSearch("");
      setOpen(true);
      openWindow(dialog.current);
      // On phones the keyboard would cover the list, so it only opens when the search is tapped.
      (window.matchMedia("(hover: hover)").matches ? field : title).current?.focus();
    },
  }), []);

  // The phone keyboard covers the end of the list. Add that much room below it, so every match can scroll into view.
  useEffect(() => {
    const view = window.visualViewport;
    const box = dialog.current;
    if (!open || !view || !box) return;
    const fit = () => {
      const covered = box.getBoundingClientRect().bottom - view.offsetTop - view.height * view.scale;
      box.style.setProperty("--covered", `${Math.max(0, Math.round(covered))}px`);
    };
    view.addEventListener("resize", fit);
    return () => {
      view.removeEventListener("resize", fit);
      box.style.removeProperty("--covered");
    };
  }, [open]);

  const words = search.trim().toLowerCase();
  const matches = [...COUNTRY_CODES]
    .sort((a, b) => Number(b === country) - Number(a === country))
    .filter((code) => COUNTRIES[code].toLowerCase().includes(words));

  return (
    <dialog
      ref={dialog}
      className="gift-picker gift-window overflow-hidden text-left text-base text-ink open:flex open:flex-col max-md:h-[88dvh] md:h-[560px] md:w-[420px]"
      aria-labelledby={titleId}
      onClose={() => setOpen(false)}
      onCancel={(event) => closeOnEscape(event)}
      onClick={(event) => {
        if (event.target === event.currentTarget) closeWindow(event.currentTarget);
      }}
    >
      <div className="border-b border-ink/10 px-5 pt-4 pb-3">
        <div className="flex items-center justify-between">
          <h2 ref={title} tabIndex={-1} id={titleId} className="font-display text-[20px]/[1.2] tracking-[-.02em] outline-none">
            Where to <span className="text-toy-red">send it?</span>
          </h2>
          <button type="button" className="gift-picker-close md:static" aria-label="Close" onClick={() => closeWindow(dialog.current)}>
            <X size={20} aria-hidden />
          </button>
        </div>
        <input ref={field} type="search" value={search}
          onChange={(event) => {
            setSearch(event.target.value);
            list.current?.scrollTo(0, 0);
          }}
          aria-label="Search for a country" placeholder="Search for a country" autoComplete="off" enterKeyHint="search"
          className="mt-3 h-[46px] w-full appearance-none rounded-[13px] border border-[#1414142e] bg-white px-3.5 text-base outline-none focus:border-ink/50" />
      </div>
      {/* Only the list scrolls, so its thin bar stays inside the round corners. The bar's room is kept when a search is short. */}
      <ul ref={list} data-scrolls
        className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 pt-2.5 pb-[calc(var(--covered,0px)+max(16px,env(safe-area-inset-bottom)))] select-none [scrollbar-color:#14141480_transparent] [scrollbar-gutter:stable] [scrollbar-width:thin] md:mr-1.5 md:mb-4 md:pr-1">
        {open && matches.map((code) => (
          <li key={code}>
            <button type="button" aria-pressed={code === country}
              className="flex h-[46px] w-full items-center gap-3 rounded-[12px] px-3 text-[15px] font-semibold hover:bg-white aria-pressed:bg-white aria-pressed:font-extrabold aria-pressed:shadow-[inset_0_0_0_1.5px_var(--color-ink)]"
              onClick={() => {
                chooseCountry(code);
                closeWindow(dialog.current);
              }}>
              <Flag country={code} width={24} /> {COUNTRIES[code]}
            </button>
          </li>
        ))}
        {open && !matches.length && <li role="status" className="px-3 py-3 text-[15px] text-[#54504a]">No country found</li>}
      </ul>
    </dialog>
  );
}

/** The country an order ships to, as a button inside a sentence. */
export default function CountryButton({ guess }: { guess?: string | null }) {
  const country = useCountry(guess);
  const countries = useRef<CountryWindowHandle>(null);

  return (
    <>
      <button type="button" aria-haspopup="dialog" aria-label={country ? `${COUNTRIES[country]}, change country` : undefined}
        // The invisible edge makes it easy to tap without making the line taller.
        className="relative inline-flex items-center gap-[5px] border-b-[1.5px] border-[#14141440] font-bold whitespace-nowrap text-ink after:absolute after:-inset-x-2 after:-inset-y-3 hover:border-ink"
        onClick={() => countries.current?.open()}>
        {country && <Flag country={country} />}
        {country ? COUNTRIES[country] : "Choose a country"}
        <ChevronDown size={12} strokeWidth={3} aria-hidden />
      </button>
      <CountryWindow ref={countries} country={country} />
    </>
  );
}
