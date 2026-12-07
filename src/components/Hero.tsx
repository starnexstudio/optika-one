"use client";

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import gsap from "gsap";
import { ArrowDown, Hand } from "lucide-react";
import { HERO_LINES, WA_HELLO, waLink } from "@/lib/data";
import { Button } from "./ui";

type Line = { text: string; size: number; ls: number; top: number; blur: number; acuity: string };
type Pt = { x: number; y: number };
type Cfg = {
  mobile: boolean;
  W: number;
  H: number;
  D: number; // lens diameter
  M: number; // lens magnification
  rim: number;
  lines: Line[];
  stops: Pt[]; // the lens tour, one stop per line
  rest: Pt;
  caption: { text: string; top: number; size: number };
  labels: { inset: number; size: number };
  sticker: { left: number; top: number; size: number; font: number };
  handle: { w: number; h: number; font: number };
};

/* ---------- desktop: the approved 1440 × 900 composition ---------- */
const DESKTOP: Cfg = {
  mobile: false,
  W: 1440,
  H: 900,
  D: 234,
  M: 1.25,
  rim: 7,
  lines: HERO_LINES,
  stops: [
    { x: 640, y: 222 },
    { x: 800, y: 372 },
    { x: 650, y: 483 },
    { x: 800, y: 570 },
    { x: 650, y: 636 },
    { x: 600, y: 688 },
    { x: 760, y: 722 },
    { x: 836, y: 640 },
  ],
  rest: { x: 836, y: 640 },
  caption: { text: "TABELA E SHIKIMIT  ·  KAP LUPËN DHE LEXO RRESHTAT", top: 116, size: 12 },
  labels: { inset: 64, size: 12 },
  sticker: { left: 994, top: 182, size: 110, font: 14.6 },
  handle: { w: 96, h: 30, font: 10.2 },
};

/* ---------- phone: same chart, re-set for a 390 px screen ---------- */
const K = 0.52;
const MW = 390;
const mx = (x: number) => Math.round(MW / 2 + (x - 720) * K);
const my = (y: number) => Math.round(46 + (y - 150) * K);
const MOBILE: Cfg = {
  mobile: true,
  W: MW,
  H: 405,
  D: 140,
  M: 1.4,
  rim: 5,
  lines: HERO_LINES.map((l) => ({ ...l, size: +(l.size * K).toFixed(2), top: my(l.top), blur: l.blur * 0.6 })),
  stops: DESKTOP.stops.map((s) => ({ x: mx(s.x), y: my(s.y) })),
  rest: { x: mx(836), y: my(640) },
  caption: { text: "TABELA E SHIKIMIT  ·  KAP LUPËN", top: 14, size: 9.5 },
  labels: { inset: 12, size: 9 },
  sticker: { left: 302, top: 30, size: 70, font: 9.6 },
  handle: { w: 62, h: 21, font: 7.2 },
};

function ChartLines({ lines, sharp = false }: { lines: Line[]; sharp?: boolean }) {
  return (
    <>
      {lines.map((l, i) => (
        <div
          key={l.text}
          data-line
          className={`absolute inset-x-0 text-center font-display font-semibold leading-[1.25] whitespace-nowrap text-ink select-none ${
            sharp ? "" : "hero-line"
          }`}
          style={
            {
              top: l.top,
              fontSize: l.size,
              letterSpacing: `${l.ls}em`,
              "--b": sharp ? "0px" : `${l.blur}px`,
              animationDelay: sharp ? undefined : `${0.15 + i * 0.12}s`,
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
    const mq = window.matchMedia("(min-width: 768px)");
    const f = () => setV(mq.matches);
    f();
    mq.addEventListener("change", f);
    return () => mq.removeEventListener("change", f);
  }, []);
  return v;
}

function HeroStage({ cfg, active, className = "" }: { cfg: Cfg; active: boolean; className?: string }) {
  const { W, H, D, M } = cfg;
  const R = D / 2;
  const wrapRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const lensRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const hintRef = useRef<HTMLDivElement>(null);
  const pingRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);

  useLayoutEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => {
      const w = e.contentRect.width;
      if (w) setScale(cfg.mobile ? w / W : Math.min(1, w / W));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [W, cfg.mobile]);

  useEffect(() => {
    if (!active) return;
    const stage = stageRef.current;
    const lens = lensRef.current;
    const inner = innerRef.current;
    const hint = hintRef.current;
    const ping = pingRef.current;
    if (!stage || !lens || !inner || !hint || !ping) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const STOPS = cfg.stops;

    const p = { x: cfg.rest.x, y: cfg.rest.y, z: 0 };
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
      // while the lens is out on the page (scrolled past the hero) the hero's copy holds still
      if (document.documentElement.hasAttribute("data-lens-out")) {
        resumeTimer = setTimeout(step, 400);
        return;
      }
      const s = STOPS[idx % STOPS.length];
      gsap.to(p, {
        x: s.x,
        y: s.y,
        duration: 1.0,
        ease: "power2.inOut",
        onComplete: () => {
          gsap
            .timeline({ onComplete: () => { idx++; step(); } })
            .to(p, { z: 1.15, duration: 0.35, ease: "power2.out" })
            .to(p, { z: 1, duration: 0.4, ease: "power2.inOut" }, "+=0.35");
        },
      });
    };
    const startTour = () => {
      if (reduce || touring || used || drag) return;
      touring = true;
      step();
    };
    const stopTour = () => {
      touring = false;
      gsap.killTweensOf(p);
      gsap.to(p, { z: 1, duration: 0.25 });
    };

    // the floating lens takes over once the visitor scrolls: hold still right away, pick the tour up again on return
    let paused = false;
    const mo = new MutationObserver(() => {
      const out = document.documentElement.hasAttribute("data-lens-out");
      if (out && touring) {
        paused = true;
        touring = false;
        gsap.killTweensOf(p);
        p.z = 1;
      } else if (!out && paused) {
        paused = false;
        startTour();
      }
    });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-lens-out"] });

    const from = cfg.mobile ? { y: 8 } : { x: -16 };
    const showHint = () => !used && gsap.to(hint, { opacity: 1, x: 0, y: 0, duration: 0.45, ease: "back.out(2)", overwrite: true });
    const hideHint = () => gsap.to(hint, { opacity: 0, ...from, duration: 0.25, overwrite: true });
    gsap.set(hint, from);

    // lens pops in, says it can be moved, then starts reading the chart
    gsap.to(p, {
      z: 1,
      duration: 0.7,
      ease: "back.out(1.7)",
      delay: 1.7,
      onComplete: () => {
        showHint();
        startTimer = setTimeout(startTour, 900);
      },
    });

    // hovering the lens pauses it, so it's easy to catch (mouse only)
    const onEnter = (e: PointerEvent) => {
      if (e.pointerType === "touch" || drag) return;
      clearTimeout(resumeTimer);
      if (touring) stopTour();
      gsap.to(p, { z: 1.06, duration: 0.25, ease: "power2.out" });
      showHint();
    };
    const onLeaveLens = (e: PointerEvent) => {
      if (e.pointerType === "touch" || drag) return;
      gsap.to(p, { z: 1, duration: 0.3 });
      if (used) return;
      clearTimeout(resumeTimer);
      resumeTimer = setTimeout(() => {
        idx = Math.max(0, STOPS.findIndex((s) => s.y > p.y));
        startTour();
      }, 1200);
    };

    // drag & drop — once dropped, it stays where it was left
    const toStage = (e: PointerEvent) => {
      const r = stage.getBoundingClientRect();
      const k = r.width / W;
      return { x: (e.clientX - r.left) / k, y: (e.clientY - r.top) / k };
    };
    const onDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      e.preventDefault();
      stopTour();
      clearTimeout(resumeTimer);
      clearTimeout(startTimer);
      const s = toStage(e);
      drag = { id: e.pointerId, dx: s.x - p.x, dy: s.y - p.y };
      try {
        lens.setPointerCapture(e.pointerId);
      } catch {}
      lens.style.cursor = "grabbing";
      gsap.to(p, { z: 1.06, duration: 0.2, ease: "power2.out" });
      if (!used) {
        used = true;
        hideHint();
        gsap.to(ping, { opacity: 0, duration: 0.3, onComplete: () => void (ping.style.display = "none") });
      }
    };
    const onMove = (e: PointerEvent) => {
      if (!drag || e.pointerId !== drag.id) return;
      const s = toStage(e);
      const x = Math.max(R * 0.6, Math.min(W - R * 0.6, s.x - drag.dx));
      const y = Math.max(R * 0.6, Math.min(H - R * 0.6, s.y - drag.dy));
      gsap.to(p, { x, y, duration: 0.12, ease: "power2.out", overwrite: "auto" });
    };
    const onUp = (e: PointerEvent) => {
      if (!drag || e.pointerId !== drag.id) return;
      drag = null;
      lens.style.cursor = "";
      try {
        if (lens.hasPointerCapture(e.pointerId)) lens.releasePointerCapture(e.pointerId);
      } catch {}
      gsap.to(p, { z: 1, duration: 0.35, ease: "back.out(2)" });
    };
    lens.addEventListener("pointerdown", onDown);
    lens.addEventListener("pointerenter", onEnter);
    lens.addEventListener("pointerleave", onLeaveLens);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);

    return () => {
      mo.disconnect();
      gsap.ticker.remove(apply);
      gsap.killTweensOf([p, hint, ping]);
      clearTimeout(resumeTimer);
      clearTimeout(startTimer);
      lens.removeEventListener("pointerdown", onDown);
      lens.removeEventListener("pointerenter", onEnter);
      lens.removeEventListener("pointerleave", onLeaveLens);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      p.z = 0;
      apply();
    };
  }, [active, cfg, R, W, H, M]);

  const hintPill = (
    <span className="flex items-center gap-2 whitespace-nowrap rounded-full bg-brand py-[10px] pl-3 pr-4 text-[15px] font-semibold text-white shadow-[0_12px_26px_rgb(1_53_166/0.35)]">
      <Hand className="size-[18px]" strokeWidth={2.2} />
      {cfg.mobile ? "Tërhiqe lupën me gisht" : "Tërhiqe lupën"}
    </span>
  );

  return (
    <div ref={wrapRef} className={`relative mx-auto w-full ${cfg.mobile ? "" : "max-w-[1440px]"} ${className}`} style={{ height: H * scale + (cfg.mobile ? 58 * scale : 0) }}>
      <div ref={stageRef} className="absolute left-0 top-0 origin-top-left" style={{ width: W, height: H, transform: `scale(${scale})` }}>
        <p
          className="hero-side absolute inset-x-0 text-center font-mono font-medium whitespace-pre text-ink-3"
          style={{ top: cfg.caption.top, fontSize: cfg.caption.size, letterSpacing: cfg.mobile ? "0.12em" : "0.18em" }}
        >
          {cfg.caption.text}
        </p>

        {/* row numbers + acuity */}
        {cfg.lines.map((l, i) => (
          <div
            key={l.acuity}
            className="hero-side absolute flex justify-between font-mono text-ink-3"
            style={{
              top: l.top + l.size * 0.62 - cfg.labels.size * 0.6,
              left: cfg.labels.inset,
              right: cfg.labels.inset,
              fontSize: cfg.labels.size,
              animationDelay: `${0.6 + i * 0.04}s`,
            }}
          >
            <span>{String(i + 1).padStart(2, "0")}</span>
            <span>{l.acuity}</span>
          </div>
        ))}

        <div className="absolute inset-0">
          <ChartLines lines={cfg.lines} />
        </div>

        {/* sticker */}
        <div className="hero-sticker absolute z-10" style={{ left: cfg.sticker.left, top: cfg.sticker.top }}>
          <a
            href="#rezervo"
            className="group grid place-items-center rounded-full bg-brand text-white shadow-[0_18px_40px_rgb(1_53_166/0.35)] transition-transform duration-300 hover:scale-105"
            style={{ width: cfg.sticker.size, height: cfg.sticker.size }}
          >
            <span
              className="rotate-[12deg] text-center font-display font-semibold leading-[1.05] transition-transform duration-700 group-hover:rotate-[372deg]"
              style={{ fontSize: cfg.sticker.font }}
            >
              Testo
              <br />
              shikimin
              <br />
              falas
            </span>
          </a>
        </div>

        {/* the lens */}
        <div
          ref={lensRef}
          data-hero-lens
          title="Tërhiqe lupën"
          className="absolute left-0 top-0 z-20 cursor-grab touch-none select-none will-change-transform"
          style={{ width: D, height: D, transform: "scale(0)" }}
        >
          {/* invitation: pulsing ring + tag, until the visitor uses the lens */}
          <div ref={pingRef} className="pointer-events-none absolute -inset-[6px] rounded-full ring-[3px] ring-brand/70 [animation:lens-ping_2.4s_ease-out_infinite]" />
          {!cfg.mobile && (
            <div ref={hintRef} className="pointer-events-none absolute right-[calc(100%+18px)] top-1/2 flex -translate-y-1/2 items-center opacity-0">
              <span className="flex items-center [animation:nudge_1.8s_ease-in-out_infinite]">
                {hintPill}
                <span className="-ml-[6px] size-[12px] rotate-45 rounded-[2px] bg-brand" />
              </span>
            </div>
          )}
          {/* handle */}
          <div
            className="absolute flex items-center justify-center bg-ink font-mono font-medium text-white shadow-[0_10px_24px_rgb(16_24_40/0.25)]"
            style={{
              left: R,
              top: R,
              width: cfg.handle.w,
              height: cfg.handle.h,
              fontSize: cfg.handle.font,
              borderRadius: cfg.handle.h * 0.4,
              transformOrigin: "0 50%",
              transform: `translateY(-50%) rotate(45deg) translateX(${R - cfg.rim * 1.7}px)`,
            }}
          >
            <span style={{ paddingLeft: cfg.handle.h * 0.66 }}>−1.25 D</span>
          </div>
          <div
            className="absolute inset-0 overflow-hidden rounded-full shadow-[0_30px_60px_rgb(16_24_40/0.22)]"
            style={{ background: "radial-gradient(circle at 38% 30%, #ffffff 0%, #f1f3ff 55%, #dfe5ff 100%)" }}
          >
            <div ref={innerRef} className="absolute left-0 top-0 origin-top-left" style={{ width: W, height: H }}>
              <ChartLines lines={cfg.lines} sharp />
            </div>
            <div className="absolute left-[18%] top-[10%] h-[34%] w-[46%] -rotate-[24deg] rounded-full bg-white/45 blur-[14px]" />
          </div>
          <div className="absolute inset-0 rounded-full border-ink" style={{ borderWidth: cfg.rim }} />
        </div>

        {/* phone: the tag sits under the chart, out of the lens' way */}
        {cfg.mobile && (
          <div ref={hintRef} data-hero-lens-hint className="pointer-events-none absolute inset-x-0 flex justify-center opacity-0" style={{ top: H + 6 }}>
            <span className="origin-top scale-[0.86]">{hintPill}</span>
          </div>
        )}

        {/* desktop bottom row */}
        {!cfg.mobile && (
          <div className="hero-side absolute inset-x-16 top-[812px] hidden items-center justify-between lg:flex" style={{ animationDelay: "0.9s" }}>
            <p className="w-[400px] text-[15px] leading-[1.55] text-ink-2">
              Kontroll shikimi me optometrist të licencuar dhe syze gati brenda 48 orëve. Në qendër të Tiranës.
            </p>
            <a href="#koleksioni" className="flex items-center gap-3 font-mono text-[11px] font-medium tracking-[0.14em] text-ink-3 transition hover:text-ink">
              <ArrowDown className="size-4 animate-bounce" strokeWidth={1.5} /> RRESHTI TJETËR: KOLEKSIONI
            </a>
            <div className="flex gap-3">
              <Button href="/koleksioni" variant="secondary" className="!h-[44px] !px-5 !text-[14px]">
                Shiko koleksionin
              </Button>
              <Button href={waLink(WA_HELLO)} variant="whatsapp" className="!h-[44px] !px-5 !text-[14px]">
                Na shkruaj
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function Hero() {
  const desktop = useIsDesktop();
  return (
    <section id="top" className="relative overflow-hidden bg-white pt-[76px] md:pt-[88px] lg:pt-0">
      <HeroStage cfg={DESKTOP} active={desktop === true} className="hidden md:block" />
      <HeroStage cfg={MOBILE} active={desktop === false} className="md:hidden" />

      {/* phone / tablet bottom row */}
      <div className="flex flex-col gap-5 px-5 pb-12 pt-4 lg:hidden">
        <p className="text-[15px] leading-[1.55] text-ink-2">
          Kontroll shikimi me optometrist të licencuar dhe syze gati brenda 48 orëve. Në qendër të Tiranës.
        </p>
        <div className="grid grid-cols-2 gap-3 sm:flex">
          <Button href="/koleksioni" variant="secondary" className="!h-12 !px-4 !text-[15px]">
            Shiko koleksionin
          </Button>
          <Button href={waLink(WA_HELLO)} variant="whatsapp" className="!h-12 !px-4 !text-[15px]">
            Na shkruaj
          </Button>
        </div>
      </div>
    </section>
  );
}
