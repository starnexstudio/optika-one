"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { ArrowRight, Heart, MessageCircle, SlidersHorizontal, X } from "lucide-react";
import { FACE_LABEL, FOR_LABEL, PRODUCTS, SHAPES, bySlug, eur, type Face, type For, type Shape } from "@/lib/catalog";
import { useFavorites } from "@/lib/favorites";
import { waLink } from "@/lib/data";
import { Reveal } from "../ui";
import ProductCard from "./ProductCard";

const TABS = [
  { id: "te-gjitha", label: "Të gjitha" },
  { id: "optike", label: "Optike" },
  { id: "dielli", label: "Dielli" },
  { id: "femije", label: "Fëmijë" },
  { id: "preferuarat", label: "Të preferuarat" },
] as const;
type Tab = (typeof TABS)[number]["id"];

const SORTS = [
  { id: "sugjeruar", label: "Të sugjeruara" },
  { id: "lire", label: "Çmimi: nga më i ulëti" },
  { id: "shtrenjte", label: "Çmimi: nga më i larti" },
  { id: "lehte", label: "Më të lehtat" },
] as const;
type Sort = (typeof SORTS)[number]["id"];

const isTab = (v: string | null): v is Tab => !!v && TABS.some((t) => t.id === v);
const isFace = (v: string | null): v is Face => !!v && v in FACE_LABEL;

function Select<T extends string>({
  label,
  value,
  onChange,
  options,
  empty = "Të gjitha",
}: {
  label: string;
  value: T | "";
  onChange: (v: T | "") => void;
  options: [T, string][];
  empty?: string;
}) {
  const on = value !== "";
  return (
    <label className={`relative flex h-11 shrink-0 items-center rounded-full pl-4 pr-9 text-[14px] font-medium transition ${on ? "bg-ink text-white" : "bg-white text-ink ring-1 ring-inset ring-line hover:ring-ink-3"}`}>
      <span className={on ? "text-white/60" : "text-ink-3"}>{label}:</span>
      <span className="ml-1.5">{on ? options.find((o) => o[0] === value)?.[1] : empty}</span>
      <svg viewBox="0 0 12 12" className={`pointer-events-none absolute right-3.5 size-3 ${on ? "text-white/70" : "text-ink-3"}`} aria-hidden>
        <path d="M2.5 4.5 6 8l3.5-3.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
      {/* native select: the phone opens its own picker */}
      <select value={value} onChange={(e) => onChange(e.target.value as T | "")} className="absolute inset-0 cursor-pointer opacity-0" aria-label={label}>
        <option value="">{empty}</option>
        {options.map(([v, l]) => (
          <option key={v} value={v}>
            {l}
          </option>
        ))}
      </select>
    </label>
  );
}

export default function Catalog() {
  const params = useSearchParams();
  const [tab, setTab] = useState<Tab>(isTab(params.get("lloji")) ? (params.get("lloji") as Tab) : "te-gjitha");
  const [shape, setShape] = useState<Shape | "">("");
  const [face, setFace] = useState<Face | "">(isFace(params.get("fytyra")) ? (params.get("fytyra") as Face) : "");
  const [who, setWho] = useState<For | "">("");
  const [sort, setSort] = useState<Sort>("sugjeruar");
  const [sheet, setSheet] = useState(false);
  const { favs } = useFavorites();

  // keep the address shareable ("send me the link with the round ones")
  useEffect(() => {
    const q = new URLSearchParams();
    if (tab !== "te-gjitha") q.set("lloji", tab);
    if (face) q.set("fytyra", face);
    const s = q.toString();
    window.history.replaceState(null, "", s ? `?${s}` : window.location.pathname);
  }, [tab, face]);

  const list = useMemo(() => {
    let l = PRODUCTS.filter((p) => {
      if (tab === "optike" && (p.kind !== "optike" || p.for === "femije")) return false;
      if (tab === "dielli" && p.kind !== "dielli") return false;
      if (tab === "femije" && p.for !== "femije") return false;
      if (tab === "preferuarat" && !favs.includes(p.slug)) return false;
      if (shape && p.shape !== shape) return false;
      if (face && !p.faces.includes(face)) return false;
      if (who && p.for !== who && !(p.for === "unisex" && who !== "femije")) return false;
      return true;
    });
    if (sort === "lire") l = [...l].sort((a, b) => a.price - b.price);
    if (sort === "shtrenjte") l = [...l].sort((a, b) => b.price - a.price);
    if (sort === "lehte") l = [...l].sort((a, b) => a.weight - b.weight);
    return l;
  }, [tab, shape, face, who, sort, favs]);

  const count = (t: Tab) =>
    t === "te-gjitha"
      ? PRODUCTS.length
      : t === "preferuarat"
        ? favs.length
        : PRODUCTS.filter((p) => (t === "femije" ? p.for === "femije" : t === "dielli" ? p.kind === "dielli" : p.kind === "optike" && p.for !== "femije")).length;

  const active = [shape, face, who].filter(Boolean).length;
  const clear = () => {
    setShape("");
    setFace("");
    setWho("");
  };

  const favMessage = () => {
    const items = favs.map(bySlug).filter(Boolean);
    return [
      "Përshëndetje Optika One! Do doja t'i provoja këto modele në dyqan:",
      "",
      ...items.map((p) => `• ${p!.name} (${p!.code}), ${eur(p!.price)}`),
      "",
      "Kur mund të vij?",
    ].join("\n");
  };

  const filters = (
    <>
      <Select label="Forma" value={shape} onChange={setShape} options={Object.entries(SHAPES) as [Shape, string][]} />
      <Select label="Fytyra" value={face} onChange={setFace} options={Object.entries(FACE_LABEL) as [Face, string][]} />
      <Select label="Për" value={who} onChange={setWho} options={Object.entries(FOR_LABEL) as [For, string][]} />
    </>
  );

  // an editorial tile sits in the grid after the 4th frame
  const cells: ({ type: "p"; i: number } | { type: "tile" })[] = list.map((_, i) => ({ type: "p" as const, i }));
  if (list.length > 4 && tab !== "preferuarat") cells.splice(4, 0, { type: "tile" });

  return (
    <>
      {/* category tabs */}
      <div className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 lg:mx-0 lg:px-0">
        {TABS.map((t) => {
          const on = t.id === tab;
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`flex h-11 shrink-0 items-center gap-2 rounded-full px-5 text-[15px] font-medium transition ${on ? "bg-brand text-white shadow-[0_8px_20px_rgb(1_53_166/0.25)]" : "bg-subtle text-ink-2 hover:bg-muted hover:text-ink"}`}
            >
              {t.id === "preferuarat" && <Heart className={`size-4 ${on ? "fill-white" : ""}`} />}
              {t.label}
              <span className={`font-mono text-[11px] ${on ? "text-white/70" : "text-ink-3"}`}>{count(t.id)}</span>
            </button>
          );
        })}
      </div>

      {/* filter bar */}
      <div className="sticky top-[64px] z-30 -mx-5 mt-5 border-y border-line bg-white/90 px-5 py-3 backdrop-blur-md lg:top-[84px] lg:mx-0 lg:rounded-[20px] lg:border lg:px-3">
        <div className="flex items-center gap-2">
          <div className="hidden items-center gap-2 lg:flex">{filters}</div>
          <button
            onClick={() => setSheet(true)}
            className={`flex h-11 items-center gap-2 rounded-full px-4 text-[14px] font-medium lg:hidden ${active ? "bg-ink text-white" : "bg-white ring-1 ring-inset ring-line"}`}
          >
            <SlidersHorizontal className="size-4" /> Filtrat{active ? ` · ${active}` : ""}
          </button>
          {active > 0 && (
            <button onClick={clear} className="hidden h-11 items-center gap-1 px-3 text-[14px] font-medium text-brand lg:flex">
              <X className="size-4" /> Pastro
            </button>
          )}
          <div className="ml-auto flex items-center gap-3">
            <span className="hidden font-mono text-[11px] tracking-[0.14em] text-ink-3 uppercase xl:block">{list.length} modele</span>
            <Select
              label="Rendit"
              empty="Të sugjeruara"
              value={sort === "sugjeruar" ? "" : sort}
              onChange={(v) => setSort((v || "sugjeruar") as Sort)}
              options={SORTS.filter((s) => s.id !== "sugjeruar").map((s) => [s.id, s.label] as [Sort, string])}
            />
          </div>
        </div>
      </div>

      {/* phone filter sheet */}
      <div className={`fixed inset-0 z-50 lg:hidden ${sheet ? "" : "pointer-events-none"}`} aria-hidden={!sheet}>
        <div onClick={() => setSheet(false)} className={`absolute inset-0 bg-ink/40 transition-opacity duration-300 ${sheet ? "opacity-100" : "opacity-0"}`} />
        <div className={`absolute inset-x-0 bottom-0 rounded-t-[28px] bg-white px-5 pb-8 pt-3 transition-transform duration-300 ease-out ${sheet ? "translate-y-0" : "translate-y-full"}`}>
          <span className="mx-auto block h-1 w-10 rounded-full bg-line" />
          <div className="mt-4 flex items-center justify-between">
            <p className="font-display text-[22px] font-semibold">Filtrat</p>
            <button onClick={() => setSheet(false)} aria-label="Mbyll filtrat" className="grid size-10 place-items-center rounded-full bg-subtle">
              <X className="size-5" />
            </button>
          </div>
          <div className="mt-5 flex flex-col gap-3 [&>label]:justify-between">{filters}</div>
          <div className="mt-6 grid grid-cols-[auto_1fr] gap-3">
            <button onClick={clear} className="h-12 rounded-[14px] px-5 text-[15px] font-semibold text-brand ring-1 ring-inset ring-line">
              Pastro
            </button>
            <button onClick={() => setSheet(false)} className="h-12 rounded-[14px] bg-brand text-[15px] font-semibold text-white">
              Shfaq {list.length} modele
            </button>
          </div>
        </div>
      </div>

      {/* grid */}
      {list.length ? (
        <div className="mt-6 grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 lg:mt-8 lg:grid-cols-3 lg:gap-x-6 lg:gap-y-12">
          {cells.map((c, k) =>
            c.type === "tile" ? (
              <Link
                key="tile"
                href="/#gjej-kornizen"
                className="group relative col-span-2 flex min-h-[220px] flex-col justify-between overflow-hidden rounded-[22px] bg-inverse p-6 text-white sm:rounded-[26px] lg:col-span-1 lg:p-8"
              >
                <span className="pointer-events-none absolute -right-16 -top-16 size-64 rounded-full border-[14px] border-white/[0.06]" />
                <span className="pointer-events-none absolute -bottom-24 right-10 size-56 rounded-full bg-brand/40 blur-3xl" />
                <span className="overline relative text-white/55">S&apos;e di cilën?</span>
                <div className="relative">
                  <p className="font-display text-[26px] font-semibold leading-[1.1] tracking-[-0.02em] lg:text-[30px]">
                    Gjej formën që i shkon fytyrës tënde.
                  </p>
                  <p className="mt-3 flex items-center gap-2 text-[15px] font-medium text-white/80 transition group-hover:text-white">
                    Testi i fytyrës, 30 sekonda <ArrowRight className="size-4 transition group-hover:translate-x-1" />
                  </p>
                </div>
              </Link>
            ) : (
              <Reveal key={list[c.i].slug} delay={(k % 3) * 0.05}>
                <ProductCard p={list[c.i]} priority={k < 3} />
              </Reveal>
            ),
          )}
        </div>
      ) : (
        <div className="mt-8 flex flex-col items-center rounded-[26px] bg-subtle px-6 py-16 text-center">
          {tab === "preferuarat" ? (
            <>
              <Heart className="size-8 text-ink-3" />
              <p className="mt-4 font-display text-[24px] font-semibold">Ende asnjë model i ruajtur</p>
              <p className="mt-2 max-w-[380px] text-[15px] text-ink-2">Shtyp zemrën te modelet që të pëlqejnë. Pastaj na i dërgon me një mesazh dhe t&apos;i kemi gati për provë.</p>
              <button onClick={() => setTab("te-gjitha")} className="mt-6 h-12 rounded-[14px] bg-brand px-6 text-[15px] font-semibold text-white">
                Shiko të gjitha modelet
              </button>
            </>
          ) : (
            <>
              <p className="font-display text-[24px] font-semibold">Asnjë model me këto filtra</p>
              <p className="mt-2 text-[15px] text-ink-2">Provo të heqësh një filtër. Në dyqan kemi edhe modele që nuk janë këtu.</p>
              <button onClick={clear} className="mt-6 h-12 rounded-[14px] bg-brand px-6 text-[15px] font-semibold text-white">
                Pastro filtrat
              </button>
            </>
          )}
        </div>
      )}

      {/* favourites → try-on request */}
      <div
        className={`fixed inset-x-3 bottom-3 z-40 mx-auto max-w-[560px] transition duration-500 sm:bottom-6 ${favs.length ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-6 opacity-0"}`}
      >
        <div className="flex items-center gap-3 rounded-[20px] bg-ink py-2.5 pl-4 pr-2.5 text-white shadow-[0_24px_60px_rgb(16_24_40/0.35)]">
          <span className="relative grid size-10 shrink-0 place-items-center rounded-full bg-white/10">
            <Heart className="size-[18px] fill-white" />
            <span className="absolute -right-1 -top-1 grid size-5 place-items-center rounded-full bg-brand font-mono text-[11px]">{favs.length}</span>
          </span>
          <p className="min-w-0 flex-1 text-[13.5px] leading-snug text-white/80 sm:text-[14px]">
            <span className="font-medium text-white">I ke zgjedhur?</span> Na i dërgo dhe t&apos;i kemi gati për provë.
          </p>
          <a
            href={waLink(favMessage())}
            target="_blank"
            rel="noopener noreferrer"
            className="flex h-11 shrink-0 items-center gap-2 rounded-[14px] bg-whatsapp px-4 text-[14px] font-semibold text-ink transition hover:brightness-95"
          >
            <MessageCircle className="size-[18px]" /> Dërgo
          </a>
        </div>
      </div>
    </>
  );
}
