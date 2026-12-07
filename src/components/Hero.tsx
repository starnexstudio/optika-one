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
  maxY: number; // lowest lens centre, so it never sits on the row below the chart
};

/* ---------- desktop: the approved 1440 × 900 composition ---------- */
// the chart's own height; the copy + buttons row follows it in the normal flow (one H1 for every screen)
const CHART_H = 800;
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
  maxY: 650,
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
  maxY: 405 - 52,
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

/* caption, row numbers, letters and the sticker: drawn once on the page and once, sharp, inside the lens */
function ChartDecor({ cfg, sharp = false }: { cfg: Cfg; sharp?: boolean }) {
  const anim = (c: string) => (sharp ? "" : c);
  const stickerFace = (
    <span
      className={`rotate-[12deg] text-center font-display font-semibold leading-[1.05] ${sharp ? "" : "transition-transform duration-700 group-hover:rotate-0"}`}
      style={{ fontSize: cfg.sticker.font }}
    >
      Testo
      <br />
      shikimin
      <br />
      falas
    </span>
  );
  const stickerCls = "grid place-items-center rounded-full bg-brand text-white shadow-[0_18px_40px_rgb(1_53_166/0.35)]";
  return (
    <>
      <p
        className={`${anim("hero-side")} absolute inset-x-0 text-center font-mono font-medium whitespace-pre text-ink-3`}
        style={{ top: cfg.caption.top, fontSize: cfg.caption.size, letterSpacing: cfg.mobile ? "0.12em" : "0.18em" }}
      >
        {cfg.caption.text}
      </p>

      {/* row numbers + acuity */}
      {cfg.lines.map((l, i) => (
        <div
          key={l.acuity}
          className={`${anim("hero-side")} absolute flex justify-between font-mono text-ink-3`}
          style={{
            top: l.top + l.size * 0.62 - cfg.labels.size * 0.6,
            left: cfg.labels.inset,
            right: cfg.labels.inset,
            fontSize: cfg.labels.size,
            animationDelay: sharp ? undefined : `${0.6 + i * 0.04}s`,
          }}
        >
          <span>{String(i + 1).padStart(2, "0")}</span>
          <span>{l.acuity}</span>
        </div>
      ))}

      <div className="absolute inset-0">
        <ChartLines lines={cfg.lines} sharp={sharp} />
      </div>

      {/* sticker (desktop: on a phone the header's Rezervo does this job) */}
      {!cfg.mobile && (
        <div className={`${anim("hero-sticker")} absolute z-10`} style={{ left: cfg.sticker.left, top: cfg.sticker.top }}>
          {sharp ? (
            <div className={stickerCls} style={{ width: cfg.sticker.size, height: cfg.sticker.size }}>
              {stickerFace}
            </div>
          ) : (
            <a href="#rezervo" className={`group ${stickerCls} transition-transform duration-300 hover:scale-105`} style={{ width: cfg.sticker.size, height: cfg.sticker.size }}>
              {stickerFace}
            </a>
          )}
        </div>
      )}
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
    if (!stage || !lens || !inner) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const STOPS = cfg.stops;

    const p = { x: cfg.rest.x, y: cfg.rest.y, z: 0 };
    const apply = () => {
      lens.style.transform = `translate(${p.x - R}px, ${p.y - R}px) scale(${p.z})`;
      inner.style.transform = `translate(${R - p.x * M}px, ${R - p.y * M}px) scale(${M})`;
    };
    apply();
    gsap.ticker.add(apply);

    // one calm reading pass down the chart (lines 2–5), then the lens settles and stays put
    const PASS = STOPS.slice(1, 5);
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
      if (idx >= PASS.length) {
        touring = false;
        gsap.to(p, { x: cfg.rest.x, y: cfg.rest.y, duration: 1.6, ease: "power2.inOut" });
        return;
      }
      const s = PASS[idx];
      gsap.to(p, {
        x: s.x,
        y: s.y,
        duration: 1.5,
        ease: "power2.inOut",
        onComplete: () => {
          idx++;
          resumeTimer = setTimeout(step, 700);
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
      clearTimeout(resumeTimer);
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
    // the tag only exists on phones (under the chart); on desktop the caption and the grab cursor say it
    const showHint = () => hint && !used && gsap.to(hint, { opacity: 1, x: 0, y: 0, duration: 0.45, ease: "power3.out", overwrite: true });
    const hideHint = () => hint && gsap.to(hint, { opacity: 0, ...from, duration: 0.25, overwrite: true });
    if (hint) gsap.set(hint, from);

    // lens appears, says it can be moved, then reads the chart once
    gsap.to(p, {
      z: 1,
      duration: 0.6,
      ease: "power3.out",
      delay: 1.4,
      onComplete: () => {
        showHint();
        startTimer = setTimeout(() => {
          // desktop: the tag rides on the lens, so it goes before the lens moves; on a phone it sits still under the chart
          if (!cfg.mobile) hideHint();
          startTour();
        }, 2200);
      },
    });

    // hovering the lens pauses it, so it's easy to catch (mouse only)
    const onEnter = (e: PointerEvent) => {
      if (e.pointerType === "touch" || drag) return;
      clearTimeout(resumeTimer);
      if (touring) stopTour();
      clearTimeout(startTimer);
      gsap.to(p, { z: 1.04, duration: 0.25, ease: "power2.out" });
      showHint();
    };
    const onLeaveLens = (e: PointerEvent) => {
      if (e.pointerType === "touch" || drag) return;
      gsap.to(p, { z: 1, duration: 0.3 });
      hideHint();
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
      gsap.to(p, { z: 1.04, duration: 0.2, ease: "power2.out" });
      if (!used) {
        used = true;
        hideHint();
      }
    };
    const onMove = (e: PointerEvent) => {
      if (!drag || e.pointerId !== drag.id) return;
      const s = toStage(e);
      const x = Math.max(R * 0.6, Math.min(W - R * 0.6, s.x - drag.dx));
      const y = Math.max(R * 0.75, Math.min(cfg.maxY, s.y - drag.dy));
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
    lens.addEventListener("pointerleave", onLeaveLens);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);

    return () => {
      mo.disconnect();
      gsap.ticker.remove(apply);
      gsap.killTweensOf(hint ? [p, hint] : [p]);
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
    <div ref={wrapRef} className={`relative mx-auto w-full ${cfg.mobile ? "" : "max-w-[1440px]"} ${className}`} style={{ height: (cfg.mobile ? H + 58 : CHART_H) * scale }}>
      <div ref={stageRef} className="absolute left-0 top-0 origin-top-left" style={{ width: W, height: H, transform: `scale(${scale})` }}>
        <ChartDecor cfg={cfg} />

        {/* the lens */}
        <div
          ref={lensRef}
          data-hero-lens
          aria-hidden="true"
          title="Tërhiqe lupën"
          className="absolute left-0 top-0 z-20 cursor-grab touch-none select-none will-change-transform"
          style={{ width: D, height: D, transform: "scale(0)" }}
        >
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
            className="absolute inset-0 overflow-hidden rounded-full"
            style={{
              background: "radial-gradient(circle at 50% 50%, #ffffff 0%, #ffffff 60%, #eef1fb 100%)",
              boxShadow: "0 30px 60px rgb(16 24 40 / 0.22), inset 0 0 28px rgb(1 53 166 / 0.10)",
            }}
          >
            <div ref={innerRef} className="absolute left-0 top-0 origin-top-left" style={{ width: W, height: H }}>
              <ChartDecor cfg={cfg} sharp />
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

      {/* copy + actions: under the chart on every screen */}
      <div className="relative z-10 mx-auto flex max-w-[1440px] flex-col gap-5 px-5 pb-12 pt-4 lg:flex-row lg:items-center lg:justify-between lg:px-16 lg:pb-12 lg:pt-0">
        <div className="lg:w-[540px]">
          <h1 className="font-display text-[22px] font-semibold leading-[1.25] tracking-[-0.015em] text-ink sm:text-[24px] lg:text-[19px] lg:leading-[1.3] lg:tracking-[-0.01em]">
            Syze optike, syze dielli dhe kontroll shikimi në Tiranë
          </h1>
          <p className="mt-2 text-[15px] leading-[1.5] text-ink-2 lg:mt-1 lg:text-[14px]">Optometrist i licencuar · syze gati për 48 orë</p>
        </div>
        <a href="#koleksioni" className="hidden items-center gap-3 font-mono text-[11px] font-medium tracking-[0.14em] text-ink-3 transition hover:text-ink lg:flex">
          <ArrowDown className="size-4 animate-bounce" strokeWidth={1.5} /> SYZET NË DYQAN
        </a>
        <div className="grid grid-cols-2 gap-3 sm:flex">
          <Button href="/koleksioni" className="!h-12 !px-4 !text-[15px] lg:!h-[44px] lg:!px-5 lg:!text-[14px]">
            Shiko syzet
          </Button>
          <Button href={waLink(WA_HELLO)} variant="whatsapp" className="!h-12 !px-4 !text-[15px] lg:!h-[44px] lg:!px-5 lg:!text-[14px]">
            Na shkruaj
          </Button>
        </div>
      </div>
    </section>
  );
}
