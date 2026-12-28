"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

/**
 * The optional name and age on the box, added after the figure is made. Saving redraws the box from the
 * saved artwork (app/api/figures/[id]/name): free, and no free try is used. The button is always there
 * (greyed until something changes), so nothing moves while typing.
 */
type Props = {
  id: string;
  name: string;
  age: string;
  onSavedAction?: (update: { name: string; age: string; previewUrl: string }) => void;
  onDirtyAction?: (dirty: boolean) => void;
  /** Without the line above, where the page already has a title for it. */
  bare?: boolean;
};

export default function BoxNameEditor({ id, name, age, onSavedAction, onDirtyAction, bare }: Props) {
  const router = useRouter();
  const [newName, setNewName] = useState(name);
  const [newAge, setNewAge] = useState(age);
  const [saving, setSaving] = useState(false);
  const [refreshing, startRefresh] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const busy = saving || refreshing;
  const changed = newName.trim() !== name || newAge.trim() !== age;

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!changed || busy) return;
    // On phones, close the keyboard so the new box and the Download button are in view, also after Return.
    if (window.matchMedia("(max-width: 767px)").matches) (document.activeElement as HTMLElement | null)?.blur();
    setSaving(true);
    setError(null);
    try {
      const res = await fetch(`/api/figures/${id}/name`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ name: newName, age: newAge }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error ?? "Something went wrong updating the box. Please try again.");
      if (onSavedAction) {
        onSavedAction({ name: newName.trim(), age: newAge.trim(), previewUrl: json.previewUrl });
        onDirtyAction?.(false);
      } else {
        startRefresh(() => router.refresh());
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setSaving(false);
    }
  }

  const input =
    "h-11 w-full min-w-0 rounded-lg border-[0.5px] border-ink/15 bg-white px-3 text-base outline-none placeholder:text-ink/40 focus:border-ink/40";

  return (
    <form onSubmit={save} className={bare ? "" : "mt-[9px] md:mt-3.5"}>
      {!bare && <p className="mb-2 max-md:hidden text-[13px]/[calc(4/3)] font-[550] text-[#514e49]">Name and age on the box · optional</p>}
      <div className="grid grid-cols-[minmax(0,1fr)_4.5rem_auto] gap-2">
        <div className="relative">
          <input
            aria-label="Name on the box (optional)"
            readOnly={busy}
            value={newName}
            onChange={(e) => {
              setNewName(e.target.value);
              onDirtyAction?.(e.target.value.trim() !== name || newAge.trim() !== age);
              setError(null);
            }}
            maxLength={20}
            placeholder="Name"
            autoComplete="off"
            className={`peer max-md:placeholder:text-transparent ${input}`}
          />
          {/* Phones have no line of text above, so the box itself says what the name is for. */}
          <span aria-hidden className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-base whitespace-nowrap text-ink/40 max-[359px]:text-[11px] peer-not-placeholder-shown:hidden md:hidden">
            Name on the box
          </span>
        </div>
        <input
          aria-label="Age on the box (optional)"
          readOnly={busy}
          value={newAge}
          onChange={(e) => {
            setNewAge(e.target.value);
            onDirtyAction?.(newName.trim() !== name || e.target.value.trim() !== age);
            setError(null);
          }}
          maxLength={6}
          inputMode="numeric"
          placeholder="Age"
          className={input}
        />
        <button
          type="submit"
          disabled={!changed || busy}
          className="btn-tint rounded-lg bg-ink px-3.5 text-sm font-bold text-white disabled:bg-[#ede9e2] disabled:text-[#706b63]"
        >
          {busy ? "Updating…" : "Update"}
        </button>
      </div>
      {error && (
        <p role="alert" className="mt-2 text-xs font-bold text-toy-red">
          {error}
        </p>
      )}
    </form>
  );
}
