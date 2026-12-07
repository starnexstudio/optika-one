"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { FACES, MODELS, TINTS } from "@/lib/data";

// the four suggested frames, as they appear in the catalogue
const SLUG: Record<string, string> = { pilot: "pilot-titan", katrore: "katrore-acetat", round: "rrumbullake-ari", cateye: "cat-eye-havana" };
import { Button, Reveal } from "./ui";

function FaceIcon({ i, active }: { i: number; active: boolean }) {
  const c = active ? "#0135a6" : "#9a9ea8";
  return (
    <svg viewBox="0 0 32 32" className="size-6 shrink-0 lg:size-8 transition-colors" aria-hidden>
      {i === 0 && <ellipse cx="16" cy="16" rx="10" ry="14" fill={c} />}
      {i === 1 && <circle cx="16" cy="16" r="13" fill={c} />}
      {i === 2 && <rect x="4" y="4" width="24" height="24" rx="5" fill={c} />}
      {i === 3 && <path d="M16 5 L29 27 H3 Z" fill={c} strokeLinejoin="round" />}
    </svg>
  );
}

function useCountUp(target: number) {
  const [v, setV] = useState(target);
  const from = useRef(target);
  useEffect(() => {
    const start = performance.now();
    const a = from.current;
    let raf = 0;
    const tick = (t: number) => {
      const k = Math.min(1, (t - start) / 600);
      const e = 1 - Math.pow(1 - k, 3);
      setV(Math.round(a + (target - a) * e));
      if (k < 1) raf = requestAnimationFrame(tick);
      else from.current = target;
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target]);
  return v;
}

const TICKS = Array.from({ length: 37 }, (_, i) => i * 5);

function Dial({ angle }: { angle: number }) {
  return (
    <div className="absolute inset-0">
      <svg viewBox="0 0 640 640" className="absolute inset-0 size-full" aria-hidden>
        <defs>
          <radialGradient id="disc" cx="50%" cy="46%" r="50%">
            <stop offset="0%" stopColor="#1f45a8" />
            <stop offset="45%" stopColor="#1a2f6b" />
            <stop offset="100%" stopColor="#212226" />
          </radialGradient>
        </defs>
        <circle cx="320" cy="320" r="262" fill="url(#disc)" stroke="rgb(255 255 255 / 0.14)" />
        {TICKS.map((a) => {
          const major = a % 30 === 0;
          const rad = (a * Math.PI) / 180;
          const r1 = 272;
          const r2 = major ? 290 : 281;
          const f = (v: number) => Math.round(v * 100) / 100;
          const x1 = f(320 + r1 * Math.cos(rad));
          const y1 = f(320 - r1 * Math.sin(rad));
          const x2 = f(320 + r2 * Math.cos(rad));
          const y2 = f(320 - r2 * Math.sin(rad));
          const lx = f(320 + 306 * Math.cos(rad));
          const ly = f(320 - 306 * Math.sin(rad));
          return (
            <g key={a}>
              <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={major ? "rgb(255 255 255 / 0.75)" : "rgb(255 255 255 / 0.3)"} strokeWidth={major ? 2 : 1} />
              {major && (
                <text x={lx} y={f(ly + 4)} textAnchor="middle" className="fill-white/70 font-mono text-[11px] max-lg:hidden">
                  {a}
                </text>
              )}
            </g>
          );
        })}
      </svg>
      {/* moving axis indicator */}
      <div className="absolute inset-0 transition-transform duration-700 ease-[cubic-bezier(.3,1.4,.5,1)]" style={{ transform: `rotate(${90 - angle}deg)` }}>
        <span className="absolute left-1/2 top-[51px] size-[14px] -translate-x-1/2 rounded-full bg-white shadow-[0_0_0_5px_rgb(255_255_255/0.12),0_0_18px_rgb(255_255_255/0.8)]" />
        <span
          className="absolute left-1/2 top-[94px] -translate-x-1/2 font-mono text-[11px] tracking-[0.15em] text-white/80 transition-transform duration-700"
          style={{ transform: `translateX(-50%) rotate(${angle - 90}deg)` }}
        >
          AKS
        </span>
      </div>
    </div>
  );
}

export default function Finder() {
  const [face, setFace] = useState(0);
  // load a frame's 4 tints only once it (or a neighbour) is picked, so phones don't download all 16 photos up front
  const [seen, setSeen] = useState<number[]>([0, 1, 3]);
  useEffect(() => {
    setSeen((s) => Array.from(new Set([...s, face, (face + 1) % 4, (face + 3) % 4])));
  }, [face]);
  const [tint, setTint] = useState(1);
  const [swatch, setSwatch] = useState<number[]>([0, 0, 0, 0]);
  const m = MODELS[face];
  const pct = useCountUp(m.match);

  const go = (d: number) => setFace((f) => (f + d + 4) % 4);

  return (
    <section
      id="gjej-kornizen"
      className="overflow-hidden bg-inverse text-white"
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") go(1);
        if (e.key === "ArrowLeft") go(-1);
      }}
    >
      <div className="section mx-auto max-w-[1440px]">
        <div className="flex justify-between text-white/60">
          <span className="overline">03 — Koleksioni &nbsp;·&nbsp; Gjej kornizën</span>
          <span className="overline hidden sm:block">Sugjerimi {face + 1} / 4</span>
        </div>

        <div className="mt-6 grid gap-12 lg:grid-cols-[336px_minmax(0,1fr)_304px] lg:gap-8">
          {/* left: face shapes */}
          <Reveal className="flex flex-col">
            <h2 className="font-display text-[38px] font-semibold leading-[1.08] tracking-[-0.03em] lg:text-[50px]">
              Cila formë ka fytyra jote?
            </h2>
            <div className="mt-7 grid grid-cols-2 gap-2 lg:mt-11 lg:flex lg:flex-col lg:gap-[10px]" role="radiogroup" aria-label="Forma e fytyrës">
              {FACES.map((f, i) => {
                const on = i === face;
                return (
                  <button
                    key={f.id}
                    role="radio"
                    aria-checked={on}
                    onClick={() => setFace(i)}
                    className={`flex h-[52px] items-center gap-[10px] rounded-[14px] px-3 text-left lg:h-16 lg:gap-[14px] lg:px-[18px] transition duration-300 ${
                      on ? "bg-white text-ink shadow-[0_10px_30px_rgb(0_0_0/0.25)]" : "text-white ring-1 ring-inset ring-white/15 hover:bg-white/5 hover:ring-white/30"
                    }`}
                  >
                    <FaceIcon i={i} active={on} />
                    <span className="flex-1 text-[15px] font-medium leading-tight lg:text-[17px]">{f.label}</span>
                    <span className={`hidden font-mono text-[11px] lg:inline tracking-[0.12em] ${on ? "text-ink-3" : "text-white/70"}`}>{f.count} MODELE</span>
                  </button>
                );
              })}
            </div>
            <div className="mt-6 lg:mt-8">
              <p className="overline text-white/75">Këshilla e optometristit</p>
              <p key={face} className="mt-2 max-w-[330px] text-[16px] leading-[1.45] text-white/85 [animation:fade-up_.5s_ease-out]">
                {m.tip}
              </p>
            </div>
          </Reveal>

          {/* center: dial + glasses */}
          <Reveal delay={0.1} className="relative mx-auto aspect-square w-full max-w-[640px] self-start">
            <div className="absolute inset-[6%] rounded-full bg-[radial-gradient(circle,rgb(37_83_210/0.35),transparent_65%)] blur-2xl" />
            <Dial angle={m.angle} />
            <div className="absolute left-1/2 top-[31%] h-[31%] w-[72%] -translate-x-1/2">
              {MODELS.map((mm, mi) =>
                !seen.includes(mi) ? null : TINTS.map((t, ti) => {
                  const on = mi === face && ti === tint;
                  const dir = mi === face ? 0 : mi < face ? -1 : 1;
                  return (
                    <Image
                      key={`${mm.file}-${t.id}`}
                      src={`/images/syze/${mm.file}_${t.id}.webp`}
                      alt={on ? `${mm.name}, lente ${t.label.toLowerCase()}` : ""}
                      fill
                      sizes="(min-width:1024px) 460px, 72vw"
                      className="object-contain drop-shadow-[0_18px_30px_rgb(0_0_0/0.35)] transition-all duration-500 ease-out"
                      style={{
                        opacity: on ? 1 : 0,
                        transform: on ? "none" : `translateX(${dir * 40}px) scale(${mi === face ? 1 : 0.94})`,
                      }}
                      loading={mi === face ? "eager" : "lazy"}
                    />
                  );
                }),
              )}
            </div>
            <div className="absolute left-1/2 top-[66%] h-[3.5%] w-[56%] -translate-x-1/2 rounded-[50%] bg-black/60 blur-[18px]" />
            {/* model switcher */}
            <div className="absolute left-1/2 top-[73%] flex -translate-x-1/2 items-center gap-[10px]">
              <button aria-label="Modeli i mëparshëm" onClick={() => go(-1)} className="grid size-11 place-items-center rounded-full ring-1 ring-white/30 transition hover:bg-white hover:text-ink">
                <ArrowLeft className="size-[18px]" />
              </button>
              <span className="flex h-[42px] items-center whitespace-nowrap rounded-full bg-white/10 px-[14px] font-mono text-[11px] tracking-[0.14em] text-white/90 backdrop-blur lg:px-[18px] lg:text-[12px] lg:tracking-[0.18em]">
                ZGJEDHJA&nbsp;&nbsp;0{face + 1} / 04
              </span>
              <button aria-label="Modeli tjetër" onClick={() => go(1)} className="grid size-11 place-items-center rounded-full ring-1 ring-white/30 transition hover:bg-white hover:text-ink">
                <ArrowRight className="size-[18px]" />
              </button>
            </div>
            {/* lens tints */}
            <div className="absolute inset-x-0 top-[calc(100%+14px)] grid grid-cols-2 gap-1 rounded-[22px] bg-white/[0.07] p-[6px] ring-1 ring-white/10 lg:inset-x-auto lg:top-auto lg:-bottom-[14%] lg:left-1/2 lg:flex lg:w-max lg:-translate-x-1/2 lg:rounded-full" role="radiogroup" aria-label="Lloji i lenteve">
              {TINTS.map((t, i) => {
                const on = i === tint;
                return (
                  <button
                    key={t.id}
                    role="radio"
                    aria-checked={on}
                    onClick={() => setTint(i)}
                    className={`flex h-10 items-center justify-center gap-2 rounded-full px-3 text-[13.5px] font-medium lg:h-[37px] lg:justify-start lg:px-[14px] lg:text-[14px] transition duration-300 ${on ? "bg-white text-ink" : "text-white/90 hover:bg-white/10"}`}
                  >
                    <span className="size-4 rounded-full ring-1 ring-black/10" style={{ background: t.dot }} />
                    {t.label}
                  </button>
                );
              })}
            </div>
          </Reveal>

          {/* right: product panel */}
          <Reveal delay={0.2} className="mt-28 flex flex-col lg:mt-4">
            <p className="overline text-white/75">Përputhja &nbsp;·&nbsp; {FACES[face].label}</p>
            <p className="mt-1 font-display text-[64px] font-semibold lg:text-[78px] leading-none tracking-[-0.04em]">
              {pct}
              <span className="ml-1 text-[30px] tracking-normal">%</span>
            </p>
            <div className="mt-2 h-[6px] rounded-full bg-white/15">
              <div className="h-full rounded-full bg-white transition-[width] duration-700 ease-out" style={{ width: `${m.match}%` }} />
            </div>
            <h3 key={m.name} className="mt-7 font-display text-[32px] lg:mt-9 lg:text-[38px] font-medium tracking-[-0.02em] [animation:fade-up_.45s_ease-out]">
              {m.name}
            </h3>
            <dl className="mt-3 divide-y divide-white/15 border-y border-white/15">
              {[
                ["Pesha", m.weight],
                ["Matja", m.size],
                ["Materiali", m.material],
              ].map(([k, v]) => (
                <div key={k} className="flex items-center justify-between py-[11px]">
                  <dt className="font-mono text-[11px] tracking-[0.14em] text-white/75 uppercase">{k}</dt>
                  <dd className="font-mono text-[14px]">{v}</dd>
                </div>
              ))}
            </dl>
            <p className="overline mt-8 text-white/75">Ngjyra e kornizës &nbsp;·&nbsp; {m.colorName}</p>
            <div className="mt-3 flex gap-3">
              {m.swatches.map((c, i) => (
                <button
                  key={c + i}
                  aria-label={`Ngjyra ${i + 1}`}
                  onClick={() => setSwatch((s) => s.map((v, k) => (k === face ? i : v)))}
                  className={`size-8 rounded-full ring-offset-2 lg:size-[26px] ring-offset-inverse transition ${swatch[face] === i ? "ring-2 ring-white" : "ring-1 ring-white/20 hover:scale-110"}`}
                  style={{ background: c }}
                />
              ))}
            </div>
            <p className="mt-8 flex items-baseline gap-3">
              <span className="font-display text-[42px] font-semibold tracking-[-0.03em]">€{m.price}</span>
              <span className="text-[14px] text-white/75">me lente bazë</span>
            </p>
            <Button href="#rezervo" className="mt-4 w-full !justify-start">
              Rezervo provën në dyqan
            </Button>
            <Link href={`/koleksioni/${SLUG[m.file]}`} className="group mt-4 flex items-center gap-2 text-[15px] font-medium text-white/80 transition hover:text-white">
              Shiko modelin nga afër <ArrowRight className="size-4 transition group-hover:translate-x-1" />
            </Link>
          </Reveal>
        </div>

        <div className="mt-14 flex items-center justify-between border-t border-white/15 pt-6 lg:mt-20">
          <Link href={`/koleksioni?fytyra=${FACES[face].id}`} className="group flex items-center gap-3 font-display text-[18px] font-medium">
            Të gjitha modelet për fytyrë {FACES[face].label.toLowerCase()} <ArrowRight className="size-5 shrink-0 transition group-hover:translate-x-1" />
          </Link>
          <span className="overline hidden text-white/60 sm:block">Çmimet përfshijnë lentet bazë</span>
        </div>
      </div>
    </section>
  );
}
