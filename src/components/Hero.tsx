"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ArrowRight, Hand, MousePointer2 } from "lucide-react";
import { Button } from "./ui";
import { withBase } from "@/lib/base";

/*
 * "Vendosi syzet".
 * 1. Tirana as it looks without glasses (blurred). A real pair of frames follows the mouse / the finger;
 *    through the lenses — only there — the city is sharp, slightly magnified like real glass.
 * 2. Scrolling puts the glasses on: the left lens comes to the eye and fills the screen, the whole city in focus.
 * 3. The shop slides up over the city like a sheet; behind it the city settles back and dims.
 */

const FRAME = "/images/hero/frame.webp"; // 1200 × 426, lenses cut out
const GLASS = "/images/hero/frame-glass.png"; // edge shading + reflections, same box
const LENSES = "/images/hero/frame-lenses.png"; // the two lens openings, same box
const RATIO = 426 / 1200;
const LENS_X = 305 / 1200; // centre of the left lens
const LENS_Y = 217 / 426;
const LENS_MIN = 352 / 1200; // the lens' shorter side, as a share of the frame width
const MAG = 1.07; // lens magnification

const IMG_SM = "/images/hero/tirana-sm.webp";
const IMG = "/images/hero/tirana.webp";
const IMG_BLUR = "/images/hero/tirana-blur.webp";

const ON_END = 0.85; // share of the zoom run after which the glasses are fully on (the rest is a short hold)

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (v: number) => v * v * (3 - 2 * v);

function Headline({ sharp = false }: { sharp?: boolean }) {
  return (
    <div className="absolute inset-x-0 top-[40%] -translate-y-1/2 px-5 text-center md:top-[44%]" aria-hidden="true">
      <p
        className="font-display font-semibold leading-[0.92] tracking-[-0.045em] text-white"
        style={{
          fontSize: "clamp(64px, 11vw, 176px)",
          filter: sharp ? undefined : "blur(10px)",
          textShadow: "0 6px 40px rgb(0 0 0 / 0.3)",
        }}
      >
        Shiko <br className="md:hidden" />
        Tiranën
        <br />
        qartë.
      </p>
    </div>
  );
}

function Shade() {
  return (
    <div
      className="absolute inset-0"
      style={{
        background:
          "linear-gradient(180deg, rgb(8 12 24 / 0.55) 0%, rgb(8 12 24 / 0.08) 22%, rgb(8 12 24 / 0.1) 55%, rgb(8 12 24 / 0.8) 100%)",
      }}
    />
  );
}

export default function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const sharpRef = useRef<HTMLDivElement>(null);
  const sharpInnerRef = useRef<HTMLDivElement>(null);
  const specsRef = useRef<HTMLDivElement>(null);
  const uiRef = useRef<HTMLDivElement>(null);
  const hintRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const dimRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const sharp = sharpRef.current;
    const sharpInner = sharpInnerRef.current;
    const specs = specsRef.current;
    const ui = uiRef.current;
    const hint = hintRef.current;
    const stage = stageRef.current;
    const dim = dimRef.current;
    if (!section || !sharp || !sharpInner || !specs || !ui || !hint || !stage || !dim) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const coarse = window.matchMedia("(pointer: coarse)").matches;
    const lensUrl = `url(${withBase(LENSES)})`;
    sharp.style.setProperty("mask-image", lensUrl);
    sharp.style.setProperty("-webkit-mask-image", lensUrl);

    const vw = () => window.innerWidth;
    const vh = () => window.innerHeight;
    const phone = () => vw() < 768;
    const baseW = () => (phone() ? Math.min(vw() * 0.8, 340) : Math.max(380, Math.min(vw() * 0.4, 620)));
    const homeY = () => vh() * (phone() ? 0.4 : 0.44);

    // the bridge of the glasses; `aim` is where it is heading
    const pos = { x: vw() / 2, y: vh() + baseW() * 0.6 };
    const aim = { x: vw() / 2, y: homeY() };
    let user = false;
    let intro = true;
    let p = 0; // scroll progress through the hero
    let dragId: number | null = null;
    let last = "";
    const t0 = performance.now();

    const frame = () => {
      const W = vw();
      const H = vh();
      if (!user && !intro && !reduce) {
        // idle: a figure-eight over the headline, so the effect shows itself
        const t = (performance.now() - t0) / 1000;
        // phones: stay whole on screen and read the two lines; desktop: sweep the headline
        aim.x = W / 2 + Math.sin(t * 0.7) * W * (phone() ? 0.035 : 0.22);
        aim.y = homeY() + Math.sin(t * (phone() ? 0.9 : 1.4)) * H * (phone() ? 0.075 : 0.06);
      }
      if (!intro) {
        const k = dragId !== null ? 0.5 : user ? 0.24 : 0.12;
        pos.x += (aim.x - pos.x) * k;
        pos.y += (aim.y - pos.y) * k;
      }
      if (phone()) {
        // the frame never leaves the screen on a phone
        const half = baseW() / 2 + 6;
        pos.x = Math.min(W - half, Math.max(half, pos.x));
      }

      // glasses on: the left lens comes to the eye and grows past the screen
      const e = smooth(clamp01(p / ON_END));
      const w0 = baseW();
      const wEnd = (Math.hypot(W, H) / LENS_MIN) * 1.15;
      const w = w0 * Math.pow(wEnd / w0, Math.pow(e, 1.3));
      const h = w * RATIO;
      const f = Math.min(1, e * 1.8);
      const x = pos.x - w / 2 + (W / 2 - LENS_X * w - (pos.x - w / 2)) * f;
      const y = pos.y - h / 2 + (H / 2 - LENS_Y * h - (pos.y - h / 2)) * f;

      const key = `${x.toFixed(1)}|${y.toFixed(1)}|${w.toFixed(1)}`;
      if (key !== last) {
        last = key;
        const m = `${x}px ${y}px`;
        const s = `${w}px ${h}px`;
        sharp.style.setProperty("mask-position", m);
        sharp.style.setProperty("-webkit-mask-position", m);
        sharp.style.setProperty("mask-size", s);
        sharp.style.setProperty("-webkit-mask-size", s);
        // real lenses magnify a little; the effect fades as the lens fills the view
        sharpInner.style.transformOrigin = `${x + w / 2}px ${y + h / 2}px`;
        sharpInner.style.transform = `scale(${MAG - (MAG - 1) * e})`;
        specs.style.width = `${w0}px`;
        specs.style.height = `${w0 * RATIO}px`;
        specs.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${w / w0})`;
      }
    };
    gsap.ticker.add(frame);

    // the glasses come up from below and settle on the headline
    gsap.to(pos, {
      y: homeY(),
      duration: reduce ? 0 : 1,
      delay: reduce ? 0 : 0.15,
      ease: "power3.out",
      onComplete: () => {
        intro = false;
        if (!user) gsap.to(hint, { opacity: 1, y: 0, duration: 0.4, ease: "power2.out" });
      },
    });

    const takeOver = () => {
      if (user) return;
      user = true;
      gsap.to(hint, { opacity: 0, y: 6, duration: 0.25, overwrite: true });
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || p > 0.02) return;
      if (intro) {
        intro = false;
        gsap.killTweensOf(pos);
      }
      takeOver();
      aim.x = e.clientX;
      aim.y = e.clientY;
    };
    const onDown = (e: PointerEvent) => {
      if (e.pointerType === "mouse") return;
      dragId = e.pointerId;
      intro = false;
      gsap.killTweensOf(pos);
      takeOver();
      try {
        specs.setPointerCapture(e.pointerId);
      } catch {}
    };
    const onDrag = (e: PointerEvent) => {
      if (e.pointerId !== dragId) return;
      aim.x = e.clientX;
      aim.y = e.clientY;
    };
    const onUp = (e: PointerEvent) => {
      if (e.pointerId === dragId) dragId = null;
    };

    const onScroll = () => {
      const scrolled = -section.getBoundingClientRect().top;
      const run = section.offsetHeight - vh(); // the last screen of it is where the shop slides over
      const zoomRun = Math.max(1, run - vh());
      p = clamp01(scrolled / zoomRun);
      ui.style.opacity = String(clamp01(1 - p * 5));
      ui.style.transform = `translateY(${p * 60}px)`;
      ui.style.pointerEvents = p > 0.1 ? "none" : "";
      if (p > 0.02) takeOver();

      // the shop sheet comes up: the city behind it settles back and dims
      const q = clamp01((scrolled - zoomRun) / vh());
      stage.style.transform = `scale(${1 - 0.1 * q}) translateY(${-q * 6}%)`;
      stage.style.borderRadius = `${q * 40}px`;
      dim.style.opacity = String(q * 0.7);
    };

    section.addEventListener("pointermove", onMove);
    specs.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onDrag);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    onScroll();
    if (!coarse) specs.style.pointerEvents = "none";

    return () => {
      gsap.ticker.remove(frame);
      gsap.killTweensOf([pos, hint]);
      section.removeEventListener("pointermove", onMove);
      specs.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onDrag);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <section ref={sectionRef} id="top" className="relative h-[260svh] bg-black">
      <div className="sticky top-0 h-[100svh] overflow-hidden bg-black">
      <div ref={stageRef} className="absolute inset-0 origin-[50%_0%] overflow-hidden will-change-transform">
        {/* the city without glasses */}
        <div className="absolute inset-0">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={withBase(IMG_BLUR)} alt="" className="absolute inset-0 size-full scale-[1.04] object-cover" fetchPriority="high" />
          <Shade />
          <Headline />
        </div>

        {/* the same city, sharp: seen only through the lenses */}
        <div
          ref={sharpRef}
          className="absolute inset-0 overflow-hidden"
          style={{ maskRepeat: "no-repeat", WebkitMaskRepeat: "no-repeat", maskSize: "0px 0px", WebkitMaskSize: "0px 0px" }}
        >
          <div ref={sharpInnerRef} className="absolute inset-0 will-change-transform">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={withBase(IMG)}
              srcSet={`${withBase(IMG_SM)} 960w, ${withBase(IMG)} 1536w`}
              sizes="100vw"
              alt="Rrugë me kafene në Bllok, Tiranë, në mbrëmje"
              className="absolute inset-0 size-full scale-[1.04] object-cover"
              fetchPriority="high"
            />
            <Shade />
            <Headline sharp />
          </div>
        </div>

        {/* the frames: glass shading + the acetate itself, moving as one */}
        <div
          ref={specsRef}
          className="absolute left-0 top-0 z-10 origin-top-left touch-none select-none will-change-transform"
          style={{ width: 0, height: 0 }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={withBase(GLASS)} alt="" draggable={false} className="absolute inset-0 size-full" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={withBase(FRAME)}
            alt=""
            draggable={false}
            className="absolute inset-0 size-full"
            style={{ filter: "drop-shadow(0 22px 26px rgb(0 0 0 / 0.5))" }}
          />
        </div>

        {/* how to use it */}
        <div ref={hintRef} className="pointer-events-none absolute inset-x-0 top-[57%] z-20 md:top-[68%] flex justify-center opacity-0" style={{ transform: "translateY(6px)" }}>
          <span className="flex items-center gap-2 rounded-full bg-white/12 px-4 py-2 text-[13px] font-medium text-white ring-1 ring-inset ring-white/25 backdrop-blur-md">
            <MousePointer2 className="hidden size-4 [@media(pointer:fine)]:block" />
            <Hand className="size-4 [@media(pointer:fine)]:hidden" />
            <span className="hidden [@media(pointer:fine)]:inline">Lëviz mausin dhe shiko me syze</span>
            <span className="[@media(pointer:fine)]:hidden">Tërhiqi syzet me gisht</span>
          </span>
        </div>

        {/* copy + actions: always sharp, the first thing a visitor reads */}
        <div ref={uiRef} className="absolute inset-x-0 bottom-0 z-20">
          <div className="mx-auto flex max-w-[1440px] flex-col gap-4 px-5 pb-6 sm:gap-5 sm:pb-9 lg:flex-row lg:items-end lg:justify-between lg:px-16 lg:pb-12">
            <div className="max-w-[560px]">
              <p className="overline flex items-center gap-2.5 text-white/70">
                <span className="size-1.5 rounded-full bg-whatsapp" /> Optikë në qendër të Tiranës
              </p>
              <h1 className="mt-2.5 font-display text-[20px] font-semibold leading-[1.22] tracking-[-0.015em] text-white sm:mt-3 sm:text-[26px]">
                Syze optike, syze dielli dhe kontroll shikimi në Tiranë
              </h1>
              <p className="mt-1.5 text-[14px] text-white/70 sm:mt-2 sm:text-[15px]">Optometrist i licencuar · syze gati për 48 orë</p>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:flex">
              <Button href="/koleksioni" className="!h-[52px] !px-4 !text-[15px] sm:!px-6 sm:!text-[16px]">
                Shiko syzet <ArrowRight className="size-[18px]" />
              </Button>
              <Button href="#rezervo" variant="ghost-light" className="!h-[52px] !px-4 !text-[15px] backdrop-blur-md sm:!px-6 sm:!text-[16px]">
                Rezervo kontrollin
              </Button>
            </div>
          </div>
        </div>

        <div ref={dimRef} className="pointer-events-none absolute inset-0 z-40 bg-black" style={{ opacity: 0 }} />
      </div>
      </div>
    </section>
  );
}
