import { useSyncExternalStore } from "react";

/**
 * A small value kept in this browser (localStorage) and shared by every component and open tab.
 * `parse` checks what was stored, because an older version of the site or the visitor may have changed it.
 */
export function browserStore<T>(key: string, empty: T, parse: (stored: unknown) => T) {
  const listeners = new Set<() => void>();
  let cachedRaw: string | null = null;
  let cached = empty;

  function read(): T {
    let raw: string | null;
    try {
      raw = window.localStorage.getItem(key);
    } catch {
      return cached; // storage blocked: the value lasts until the page is closed
    }
    if (raw === cachedRaw) return cached; // same object while unchanged
    cachedRaw = raw;
    try {
      cached = raw ? parse(JSON.parse(raw)) : empty;
    } catch {
      cached = empty;
    }
    return cached;
  }

  function save(value: T, persistent: boolean) {
    try {
      const raw = JSON.stringify(value);
      window.localStorage.setItem(key, raw);
      cachedRaw = raw;
    } catch {
      if (persistent) return false;
      // Storage full or blocked: keep the value for this visit only.
    }
    cached = value;
    listeners.forEach((listener) => listener());
    return true;
  }

  function subscribe(onChange: () => void) {
    listeners.add(onChange);
    const onStorage = (event: StorageEvent) => {
      if (event.key === key || event.key === null) onChange();
    };
    window.addEventListener("storage", onStorage);
    return () => {
      listeners.delete(onChange);
      window.removeEventListener("storage", onStorage);
    };
  }

  /** null until the page is ready in the browser, because the server doesn't know the value. */
  const useValue = (): T | null => useSyncExternalStore(subscribe, read, () => null);

  function write(value: T) { save(value, false); }
  const writePersisted = (value: T) => save(value, true);
  return { read, write, writePersisted, useValue };
}
