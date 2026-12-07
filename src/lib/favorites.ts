"use client";

import { useCallback, useSyncExternalStore } from "react";

// Favourites live in the visitor's browser only (no account, no backend).
const KEY = "optika-one:te-preferuarat";
const EVT = "optika-one:favs";
const EMPTY: string[] = [];
let cache: { raw: string | null; list: string[] } = { raw: null, list: EMPTY };

function read(): string[] {
  const raw = localStorage.getItem(KEY);
  if (raw === cache.raw) return cache.list;
  let list: string[] = EMPTY;
  try {
    const v = JSON.parse(raw ?? "[]");
    if (Array.isArray(v)) list = v.filter((x) => typeof x === "string");
  } catch {}
  cache = { raw, list };
  return list;
}

function subscribe(cb: () => void) {
  const on = (e: Event) => (e.type === EVT || (e as StorageEvent).key === KEY) && cb();
  window.addEventListener(EVT, on);
  window.addEventListener("storage", on);
  return () => {
    window.removeEventListener(EVT, on);
    window.removeEventListener("storage", on);
  };
}

export function useFavorites() {
  const favs = useSyncExternalStore(subscribe, read, () => EMPTY);
  const toggle = useCallback((slug: string) => {
    const cur = read();
    const next = cur.includes(slug) ? cur.filter((s) => s !== slug) : [...cur, slug];
    localStorage.setItem(KEY, JSON.stringify(next));
    window.dispatchEvent(new Event(EVT));
  }, []);
  return { favs, toggle, has: (slug: string) => favs.includes(slug) };
}
