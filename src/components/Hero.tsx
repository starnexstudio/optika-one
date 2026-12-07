"use client";

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import gsap from "gsap";
import { ArrowRight, ArrowUpRight, Hand, Star } from "lucide-react";
import { HERO_LINES } from "@/lib/data";
import { PRODUCTS, eur } from "@/lib/catalog";
import { Button } from "./ui";

/* ---------- the eye chart: one composition, scaled to its card on every screen ---------- */
const W = 560;
const H = 650;
const K = 0.6;
const LINES = HERO_LINES.map((l) => ({
  ...l,
  size: +(l.size * K).toFixed(2),
  top: Math.round(40 + (l.top - 150) * 0.92),
  blur: +(l.blur * 0.8).toFixed(2),
}));
type Line = (typeof LINES)[number];
const mid = (i: number) => Math.round(LINES[i].top + LINES[i].size * 0.62);

type Lens = { D: number; M: number; rim: number; handle: { w: number; h: number; font: number } };
const LENS_DESKTOP: Lens = { D: 206, M: 1.45, rim: 6, handle: { w: 84, h: 27, font: 9.6 } };
const LENS_PHONE: Lens = { D: 220, M: 1.45, rim: 7, handle: { w: 88, h: 28, font: 10 } };

// one calm reading pass down the chart, then it rests on the small print
const PASS = [
  { x: 330, y: mid(1) },
  { x: 230, y: mid(2) },
  { x: 340, y: mid(3) },
  { x: 236, y: mid(4) },
];
const REST = { x: 330, y: mid(4) + 10 };
const MAX_Y = 560; // the lowest lens centre: the bestseller tag sits under the chart's corner

const BEST = PRODUCTS.find((p) => p.slug === "pilot-titan")!;

function ChartLines({ sharp = false }: { sharp?: boolean }) {
  return (
    <>
      {LINES.map((l: Line, i) => (
        <div
          key={l.text}
          className={`absolute inset-x-0 text-center font-display font-semibold leading-[1.25] whitespace-nowrap text-ink select-none ${sharp ? "" : "hero-line"}`}
          style={
            {
              top: l.top,
              fontSize: l.size,
              letterSpacing: `${l.ls}em`,
              "--b": sharp ? "0px" : `${l.blur}px`,
              animationDelay: sharp ? undefined : `${0.35 + i * 0.1}s`,
            } as CSSProperties
          }
        >
          {l.text}
        </div>
      ))}
    </>
  );
}

function useIsDesktop() {
  const [v, setV] = useState<boolean | null>(null);
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const f = () => setV(mq.matches);
    f();
    mq.addEventListener("change", f);
    return () => mq.removeEventListener("change", f);
  }, []);
  return v;
}

function ChartStage({ lens: L, active }: { lens: Lens; active: boolean }) {
  const { D, M } = L;
  const R = D / 2;
  const wrapRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const lensRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.893);

  useLayoutEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => e.contentRect.width && setScale(e.contentRect.width / W));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    if (!active) return;
    const stage = stageRef.current;
    const lens = lensRef.current;
    const inner = innerRef.current;
    if (!stage || !lens || !inner) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const p = { x: REST.x, y: REST.y, z: 0 };
    const apply = () => {
      lens.style.transform = `translate(${p.x - R}px, ${p.y - R}px) scale(${p.z})`;
      inner.style.transform = `translate(${R - p.x * M}px, ${R - p.y * M}px) scale(${M})`;
    };
    apply();
    gsap.ticker.add(apply);

    let idx = 0;
    let touring = false;
    let used = false;
    let drag: { id: number; dx: number; dy: number } | null = null;
    let resumeTimer: ReturnType<typeof setTimeout> | undefined;
    let startTimer: ReturnType<typeof setTimeout> | undefined;

    const step = () => {
      if (!touring) return;
      if (idx >= PASS.length) {
        touring = false;
        gsap.to(p, { x: REST.x, y: REST.y, duration: 1.5, ease: "power2.inOut" });
        return;
      }
      gsap.to(p, {
        ...PASS[idx],
        duration: 1.4,
        ease: "power2.inOut",
        onComplete: () => {
          idx++;
          resumeTimer = setTimeout(step, 650);
        },
      });
    };
    const stopTour = () => {
      touring = false;
      clearTimeout(resumeTimer);
      clearTimeout(startTimer);
      gsap.killTweensOf(p);
      gsap.to(p, { z: 1, duration: 0.25 });
    };

    // the lens comes in once the chart has settled, reads it once, then rests
    gsap.to(p, {
      z: 1,
      duration: 0.6,
      ease: "power3.out",
      delay: 1.3,
      onComplete: () => {
        startTimer = setTimeout(() => {
          if (reduce || used || drag) return;
          touring = true;
          step();
        }, 900);
      },
    });

    const onEnter = (e: PointerEvent) => {
      if (e.pointerType === "touch" || drag) return;
      if (touring) stopTour();
      clearTimeout(startTimer);
      gsap.to(p, { z: 1.04, duration: 0.25, ease: "power2.out" });
    };
    const onLeave = (e: PointerEvent) => {
      if (e.pointerType === "touch" || drag) return;
      gsap.to(p, { z: 1, duration: 0.3 });
    };

    const toStage = (e: PointerEvent) => {
      const r = stage.getBoundingClientRect();
      const k = r.width / W;
      return { x: (e.clientX - r.left) / k, y: (e.clientY - r.top) / k };
    };
    const onDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      e.preventDefault();
      stopTour();
      used = true;
      const s = toStage(e);
      drag = { id: e.pointerId, dx: s.x - p.x, dy: s.y - p.y };
      try {
        lens.setPointerCapture(e.pointerId);
      } catch {}
      lens.style.cursor = "grabbing";
      gsap.to(p, { z: 1.04, duration: 0.2, ease: "power2.out" });
    };
    const onMove = (e: PointerEvent) => {
      if (!drag || e.pointerId !== drag.id) return;
      const s = toStage(e);
      const x = Math.max(R * 0.8, Math.min(W - R * 0.8, s.x - drag.dx));
      const y = Math.max(R * 0.6, Math.min(MAX_Y, s.y - drag.dy));
      gsap.to(p, { x, y, duration: 0.12, ease: "power2.out", overwrite: "auto" });
    };
    const onUp = (e: PointerEvent) => {
      if (!drag || e.pointerId !== drag.id) return;
      drag = null;
      lens.style.cursor = "";
      try {
        if (lens.hasPointerCapture(e.pointerId)) lens.releasePointerCapture(e.pointerId);
      } catch {}
      gsap.to(p, { z: 1, duration: 0.3, ease: "power2.out" });
    };
    lens.addEventListener("pointerdown", onDown);
    lens.addEventListener("pointerenter", onEnter);
    lens.addEventListener("pointerleave", onLeave);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);

    return () => {
      gsap.ticker.remove(apply);
      gsap.killTweensOf(p);
      clearTimeout(resumeTimer);
      clearTimeout(startTimer);
      lens.removeEventListener("pointerdown", onDown);
      lens.removeEventListener("pointerenter", onEnter);
      lens.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      p.z = 0;
      apply();
    };
  }, [active, R, M]);

  return (
    <div ref={wrapRef} className="relative w-full" style={{ height: H * scale }}>
      <div ref={stageRef} className="absolute left-0 top-0 origin-top-left" style={{ width: W, height: H, transform: `scale(${scale})` }}>
        <ChartLines />

        <div
          ref={lensRef}
          data-hero-lens
          aria-hidden="true"
          title="Tërhiqe lupën"
          className="absolute left-0 top-0 z-20 cursor-grab touch-none select-none will-change-transform"
          style={{ width: D, height: D, transform: "scale(0)" }}
        >
          <div
            className="absolute flex items-center justify-center bg-ink font-mono font-medium text-white shadow-[0_10px_24px_rgb(16_24_40/0.25)]"
            style={{
              left: R,
              top: R,
              width: L.handle.w,
              height: L.handle.h,
              fontSize: L.handle.font,
              borderRadius: L.handle.h * 0.4,
              transformOrigin: "0 50%",
              transform: `translateY(-50%) rotate(45deg) translateX(${R - L.rim * 1.7}px)`,
            }}
          >
            <span style={{ paddingLeft: L.handle.h * 0.66 }}>−1.25 D</span>
          </div>
          <div
            className="absolute inset-0 overflow-hidden rounded-full"
            style={{
              background: "radial-gradient(circle at 50% 50%, #ffffff 0%, #ffffff 60%, #eef1fb 100%)",
              boxShadow: "0 24px 50px rgb(16 24 40 / 0.22), inset 0 0 24px rgb(1 53 166 / 0.10)",
            }}
          >
            <div ref={innerRef} className="absolute left-0 top-0 origin-top-left" style={{ width: W, height: H }}>
              <ChartLines sharp />
            </div>
            <div className="absolute left-[18%] top-[10%] h-[34%] w-[46%] -rotate-[24deg] rounded-full bg-white/45 blur-[12px]" />
          </div>
          <div className="absolute inset-0 rounded-full border-ink" style={{ borderWidth: L.rim }} />
        </div>
      </div>
    </div>
  );
}

function BestTag({ className = "" }: { className?: string }) {
  return (
    <Link
      href={`/koleksioni/${BEST.slug}`}
      className={`group flex items-center gap-4 rounded-[20px] bg-white p-3 pr-4 shadow-[0_20px_44px_-12px_rgb(16_24_40/0.28)] ring-1 ring-line transition hover:-translate-y-0.5 hover:shadow-[0_26px_50px_-12px_rgb(16_24_40/0.32)] ${className}`}
    >
      <span className="relative h-[60px] w-[84px] shrink-0 overflow-hidden rounded-[12px] bg-subtle">
        <Image src={BEST.img} alt="" fill sizes="84px" className="object-contain p-1.5" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-mono text-[10px] font-medium tracking-[0.16em] text-brand">MË E SHITURA</span>
        <span className="mt-1 block font-display text-[16px] font-semibold leading-tight text-ink">{BEST.name}</span>
        <span className="mt-0.5 block text-[13px] text-ink-3">
          {eur(BEST.price)} · {BEST.material}
        </span>
      </span>
      <span className="grid size-9 shrink-0 place-items-center rounded-full bg-subtle text-ink transition group-hover:bg-brand group-hover:text-white">
        <ArrowUpRight className="size-4" />
      </span>
    </Link>
  );
}

const TRUST = [
  { big: "4.9", small: "312 vlerësime", stars: true },
  { big: "48 orë", small: "syze gati me numër" },
  { big: "1 vit", small: "garanci për thyerje" },
];

export default function Hero() {
  const desktop = useIsDesktop();
  return (
    <section id="top" className="relative overflow-hidden bg-white">
      <div className="mx-auto grid max-w-[1440px] items-center gap-12 px-5 pb-16 pt-[104px] sm:px-8 lg:grid-cols-[minmax(0,1fr)_420px] lg:gap-14 lg:px-16 lg:pb-20 lg:pt-[140px] xl:grid-cols-[minmax(0,1fr)_500px] 2xl:grid-cols-[minmax(0,1fr)_540px] 2xl:gap-20">
        {/* copy */}
        <div className="max-w-[640px]">
          <p className="hero-up overline flex items-center gap-2.5 text-ink-3" style={{ animationDelay: "0.05s" }}>
            <span className="size-1.5 rounded-full bg-brand" /> Optikë në qendër të Tiranës
          </p>
          <h1
            className="hero-up mt-5 font-display text-[40px] font-semibold leading-[1.04] tracking-[-0.035em] text-ink sm:text-[52px] xl:text-[66px] 2xl:text-[72px]"
            style={{ animationDelay: "0.12s" }}
          >
            Syze optike dhe syze dielli në Tiranë.
          </h1>
          <p className="hero-up mt-5 max-w-[500px] text-[17px] leading-[1.6] text-ink-2 lg:text-[18px]" style={{ animationDelay: "0.2s" }}>
            Zgjidh kornizën online dhe provoje në dyqan. Kontrolli i shikimit me optometrist të licencuar është falas kur blen syze.
          </p>
          <div className="hero-up mt-8 grid grid-cols-2 gap-3 sm:flex" style={{ animationDelay: "0.28s" }}>
            <Button href="/koleksioni" className="!h-[52px] !px-4 !text-[15px] sm:!px-6 sm:!text-[16px]">
              Shiko syzet <ArrowRight className="size-[18px]" />
            </Button>
            <Button href="#rezervo" variant="secondary" className="!h-[52px] !px-4 !text-[15px] sm:!px-6 sm:!text-[16px]">
              Rezervo kontrollin
            </Button>
          </div>
          <dl className="hero-up mt-10 grid max-w-[520px] grid-cols-3 gap-4 border-t border-line pt-6 sm:gap-8" style={{ animationDelay: "0.36s" }}>
            {TRUST.map((t) => (
              <div key={t.big}>
                <dt className="flex items-center gap-1.5 font-display text-[22px] font-semibold leading-none tracking-[-0.02em] text-ink sm:text-[26px]">
                  {t.big}
                  {t.stars && <Star className="size-4 fill-brand text-brand sm:size-[18px]" aria-label="yje" />}
                </dt>
                <dd className="mt-2 text-[13px] leading-snug text-ink-3 sm:text-[14px]">{t.small}</dd>
              </div>
            ))}
          </dl>
        </div>

        {/* the eye chart, with its lens */}
        <div className="hero-up relative mx-auto w-full max-w-[460px] lg:max-w-none" style={{ animationDelay: "0.2s" }}>
          <div className="rounded-[28px] bg-white shadow-[0_40px_90px_-40px_rgb(16_24_40/0.35)] ring-1 ring-line">
            <div className="flex items-center justify-between px-5 pt-5 font-mono text-[10.5px] font-medium tracking-[0.16em] text-ink-3 sm:px-6 sm:text-[11px]">
              <span>TABELA E SHIKIMIT</span>
              <span className="flex items-center gap-1.5 text-ink-2">
                <Hand className="size-3.5" strokeWidth={2} /> TËRHIQE LUPËN
              </span>
            </div>
            <ChartStage key={desktop === false ? "phone" : "desk"} lens={desktop === false ? LENS_PHONE : LENS_DESKTOP} active={desktop !== null} />
          </div>
          <BestTag className="relative z-10 mx-4 -mt-8 lg:absolute lg:-bottom-7 lg:-right-7 lg:mx-0 lg:mt-0 lg:w-[300px]" />
        </div>
      </div>
    </section>
  );
}
