"use client";

import Image from "next/image";
import { useState } from "react";
import { Check, Clock, Eye, MessageCircle, ShieldCheck, Wrench } from "lucide-react";
import { FACE_LABEL, FOR_LABEL, LENSES, SHAPES, eur, type Product } from "@/lib/catalog";
import { waLink } from "@/lib/data";
import { FavButton } from "./ProductCard";

const SUN_LENSES = [
  { id: "plano", label: "Pa numër", note: "Lente dielli UV400, të përfshira në çmim", add: 0, tint: "" },
  { id: "rx", label: "Me numër", note: "Të njëjtat lente, me recetën tënde", add: 40, tint: "" },
] as const;

const PERKS = [
  { icon: Eye, t: "Kontroll shikimi falas", d: "me çdo palë syze optike" },
  { icon: Clock, t: "Gati brenda 48 orëve", d: "lentet priten në laboratorin tonë" },
  { icon: ShieldCheck, t: "1 vit garanci", d: "për kornizën dhe lentet" },
  { icon: Wrench, t: "Rregullim falas", d: "sa herë të duhet, pa takim" },
];

export default function ProductView({ p }: { p: Product }) {
  const lenses = p.kind === "dielli" ? SUN_LENSES : LENSES;
  const [color, setColor] = useState(0);
  const [lensId, setLensId] = useState<string>(lenses[0].id);
  const [view, setView] = useState<"front" | "life">("front");
  const lens = lenses.find((l) => l.id === lensId)!;
  const total = p.price + lens.add;

  // models photographed in every tint show the lens you pick
  const front = p.tints && lens.tint ? `/images/syze/${p.tints}_${lens.tint}.webp` : p.img;
  const views = [{ id: "front" as const, src: front }, ...(p.life ? [{ id: "life" as const, src: p.life.img }] : [])];

  const tryOn = () =>
    waLink(
      [
        "Përshëndetje Optika One! Dua ta provoj këtë model në dyqan:",
        "",
        `• Modeli: ${p.name} (${p.code})`,
        `• Ngjyra: ${p.colors[color].name}`,
        `• Lentet: ${lens.label}`,
        `• Çmimi: ${eur(total)}`,
        "",
        "Kur mund të vij?",
      ].join("\n"),
    );
  const ask = () => waLink(`Përshëndetje Optika One! Kam një pyetje për modelin ${p.name} (${p.code}):`);

  return (
    <>
      <div className="grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[minmax(0,1fr)_460px] lg:gap-14 xl:grid-cols-[minmax(0,1fr)_500px]">
        {/* gallery */}
        <div className="lg:sticky lg:top-[112px] lg:self-start">
          <div className="relative aspect-[5/4] overflow-hidden rounded-[26px] bg-subtle lg:rounded-[32px]">
            {view === "front" ? (
              <div className="absolute inset-x-[8%] inset-y-[14%]">
                <Image
                  key={front}
                  src={front}
                  alt={`${p.name} nga përpara, ${p.colors[color].name.toLowerCase()}`}
                  fill
                  sizes="(min-width:1024px) 720px, 92vw"
                  priority
                  className="object-contain drop-shadow-[0_22px_26px_rgb(16_24_40/0.18)]"
                />
              </div>
            ) : (
              <Image src={p.life!.img} alt={p.life!.alt} fill sizes="(min-width:1024px) 720px, 92vw" className="object-cover" />
            )}
            {p.badge && (
              <span className="absolute left-4 top-4 rounded-full bg-white px-3 py-[6px] font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-ink shadow-[0_4px_14px_rgb(16_24_40/0.08)] lg:left-6 lg:top-6">
                {p.badge}
              </span>
            )}
            <FavButton slug={p.slug} name={p.name} className="absolute right-4 top-4 z-30 lg:right-6 lg:top-6" />
          </div>
          {views.length > 1 && (
            <div className="mt-3 flex gap-3">
              {views.map((v) => (
                <button
                  key={v.id}
                  onClick={() => setView(v.id)}
                  aria-label={v.id === "front" ? "Fotoja e kornizës" : "Fotoja në fytyrë"}
                  className={`relative h-[76px] w-[96px] overflow-hidden rounded-[14px] bg-subtle transition ${view === v.id ? "ring-2 ring-brand" : "ring-1 ring-line hover:ring-ink-3"}`}
                >
                  <Image src={v.src} alt="" fill sizes="96px" className={v.id === "front" ? "object-contain p-2" : "object-cover"} />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* details */}
        <div>
          <p className="overline text-ink-3">
            {p.code} &nbsp;·&nbsp; {SHAPES[p.shape]} &nbsp;·&nbsp; {FOR_LABEL[p.for]}
          </p>
          <h1 className="mt-3 font-display text-[38px] font-semibold leading-[1.02] tracking-[-0.03em] lg:text-[52px]">{p.name}</h1>
          <p className="mt-4 flex items-baseline gap-3">
            <span className="font-display text-[34px] font-semibold tracking-[-0.02em]">{eur(total)}</span>
            {p.oldPrice && lens.add === 0 && <span className="text-[18px] text-ink-3 line-through">{eur(p.oldPrice)}</span>}
            <span className="text-[14px] text-ink-3">{lens.add ? `korniza ${eur(p.price)} + lentet ${eur(lens.add)}` : p.kind === "dielli" ? "me lente UV400" : "me lente bazë"}</span>
          </p>
          <p className="mt-4 text-[16px] leading-[1.6] text-ink-2 lg:text-[17px]">{p.blurb}</p>

          {/* colour */}
          <div className="mt-8">
            <p className="text-[14px] text-ink-3">
              Ngjyra: <span className="font-medium text-ink">{p.colors[color].name}</span>
            </p>
            <div className="mt-3 flex flex-wrap gap-3">
              {p.colors.map((c, i) => (
                <button
                  key={c.name}
                  onClick={() => setColor(i)}
                  aria-label={c.name}
                  aria-pressed={i === color}
                  className={`size-10 rounded-full ring-offset-[3px] transition ${i === color ? "ring-2 ring-ink" : "ring-1 ring-black/10 hover:scale-110"}`}
                  style={{ background: c.hex }}
                />
              ))}
            </div>
            {p.colors.length > 1 && <p className="mt-2 text-[13px] text-ink-3">Fotoja tregon ngjyrën e parë. Të tjerat i ke në dyqan.</p>}
          </div>

          {/* lenses */}
          <div className="mt-8">
            <p className="text-[14px] text-ink-3">Lentet</p>
            <div className="mt-3 grid gap-2" role="radiogroup" aria-label="Lentet">
              {lenses.map((l) => {
                const on = l.id === lensId;
                return (
                  <button
                    key={l.id}
                    role="radio"
                    aria-checked={on}
                    onClick={() => setLensId(l.id)}
                    className={`flex items-center gap-4 rounded-[16px] px-4 py-[14px] text-left transition ${on ? "bg-brand-soft ring-2 ring-inset ring-brand" : "ring-1 ring-inset ring-line hover:ring-ink-3"}`}
                  >
                    <span className={`grid size-5 shrink-0 place-items-center rounded-full ring-2 transition ${on ? "ring-brand" : "ring-line-strong/60"}`}>
                      <span className={`size-2 rounded-full bg-brand transition ${on ? "scale-100" : "scale-0"}`} />
                    </span>
                    <span className="flex-1">
                      <span className="block text-[15.5px] font-medium">{l.label}</span>
                      <span className="block text-[13px] text-ink-3">{l.note}</span>
                    </span>
                    <span className="font-mono text-[13px] font-medium text-brand">{l.add ? `+${eur(l.add)}` : "Përfshirë"}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* actions */}
          <div className="mt-8 grid gap-3">
            <a
              href={tryOn()}
              target="_blank"
              rel="noopener noreferrer"
              className="flex h-[56px] items-center justify-between rounded-[16px] bg-brand px-6 text-[16px] font-semibold text-white shadow-[0_8px_20px_rgb(1_53_166/0.25)] transition hover:bg-brand-hover active:scale-[0.99]"
            >
              Rezervo provën në dyqan
              <span className="flex items-center gap-2 text-[13px] font-medium text-white/75">
                <MessageCircle className="size-[18px]" /> WhatsApp
              </span>
            </a>
            <a
              href={ask()}
              target="_blank"
              rel="noopener noreferrer"
              className="flex h-[52px] items-center justify-center gap-2 rounded-[16px] text-[15px] font-semibold text-ink ring-1 ring-inset ring-line-strong transition hover:bg-subtle hover:ring-ink"
            >
              Pyet për këtë model
            </a>
            <p className="text-center text-[13px] text-ink-3">Prova është falas dhe pa detyrim blerjeje. E konfirmojmë orarin në WhatsApp.</p>
          </div>

          {/* measurements */}
          <div className="mt-10 border-t border-line pt-8">
            <p className="overline text-ink-3">Masat</p>
            <div className="mt-4 grid grid-cols-3 gap-2">
              {[
                [p.size[0], "Lentja"],
                [p.size[1], "Ura"],
                [p.size[2], "Krahët"],
              ].map(([v, k]) => (
                <div key={k} className="rounded-[16px] bg-subtle px-4 py-4">
                  <p className="font-display text-[30px] font-semibold leading-none tracking-[-0.02em]">
                    {v}
                    <span className="ml-1 text-[14px] font-medium text-ink-3">mm</span>
                  </p>
                  <p className="mt-2 text-[13px] text-ink-2">{k}</p>
                </div>
              ))}
            </div>
            <p className="mt-3 text-[13.5px] leading-[1.5] text-ink-3">
              Këta numra janë shkruar nga brenda krahut te syzet që ke tani. Nëse janë afër, masa të shkon mirë. Pesha: {p.weight} gram.
            </p>
          </div>

          {/* fit + material */}
          <dl className="mt-8 divide-y divide-line border-y border-line">
            <div className="flex items-center justify-between gap-4 py-4">
              <dt className="text-[14px] text-ink-3">I shkon fytyrës</dt>
              <dd className="flex flex-wrap justify-end gap-1.5">
                {p.faces.map((f) => (
                  <span key={f} className="rounded-full bg-brand-soft px-3 py-1 text-[13px] font-medium text-brand">
                    {FACE_LABEL[f]}
                  </span>
                ))}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-4 py-4">
              <dt className="text-[14px] text-ink-3">Materiali</dt>
              <dd className="text-[15px] font-medium">{p.material}</dd>
            </div>
            <div className="py-4">
              <dt className="text-[14px] text-ink-3">Detaje</dt>
              <dd className="mt-3 grid gap-2">
                {p.notes.map((n) => (
                  <span key={n} className="flex items-center gap-2.5 text-[15px]">
                    <Check className="size-4 shrink-0 text-brand" strokeWidth={2.5} />
                    {n}
                  </span>
                ))}
              </dd>
            </div>
          </dl>

          {/* perks */}
          <div className="mt-8 grid grid-cols-2 gap-3">
            {PERKS.map(({ icon: Ico, t, d }) => (
              <div key={t} className="rounded-[18px] bg-subtle p-4">
                <Ico className="size-5 text-brand" />
                <p className="mt-3 text-[14.5px] font-medium leading-tight">{t}</p>
                <p className="mt-1 text-[12.5px] leading-snug text-ink-3">{d}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* phone: price + action always in reach */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white/95 px-4 pb-[max(12px,env(safe-area-inset-bottom))] pt-3 backdrop-blur-md lg:hidden">
        <div className="flex items-center gap-3">
          <div className="min-w-0 flex-1">
            <p className="truncate text-[13px] text-ink-3">
              {p.name} · {lens.label}
            </p>
            <p className="font-display text-[22px] font-semibold leading-tight">{eur(total)}</p>
          </div>
          <a href={tryOn()} target="_blank" rel="noopener noreferrer" className="flex h-12 items-center gap-2 rounded-[14px] bg-brand px-5 text-[15px] font-semibold text-white">
            <MessageCircle className="size-[18px]" /> Rezervo provën
          </a>
        </div>
      </div>
    </>
  );
}
