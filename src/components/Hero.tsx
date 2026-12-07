"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { bySlug, eur, type Product } from "@/lib/catalog";
import { withBase } from "@/lib/base";

/*
 * Product showcase. One pair of glasses at a time, big, on its own colour. Scrolling changes the model
 * (pilot → cat-eye → sun → panto); the last one then glides out of the hero and lands in the shop's
 * "Syze optike" tile, which shows the same photo ([data-fly-target] in Shop.tsx).
 */

const SHOW = [
  { slug: "pilot-titan", img: "/images/hero/pilot.webp", word: "PILOT", bg: "#E4EAF2", ink: "#CFD9E6", kind: "Syze optike", color: "Ari shampanjë" },
  { slug: "cat-eye-havana", img: "/images/hero/cateye.webp", word: "CAT-EYE", bg: "#F3E7E6", ink: "#E9D3D1", kind: "Syze optike", color: "Rozë" },
  { slug: "dielli-katrore", img: "/images/hero/sun.webp", word: "DIELLI", bg: "#E5E9DF", ink: "#D0D8C8", kind: "Syze dielli", color: "Ulli" },
  { slug: "panto-mjalte", img: "/images/hero/panto.webp", word: "PANTO", bg: "#F2E9DC", ink: "#E4D5BF", kind: "Syze optike", color: "Mjaltë" },
].map((s) => ({ ...s, p: bySlug(s.slug) as Product }));

const N = SHOW.length;
const IMG_RATIO = 1 / 2; // every hero photo sits on a 2:1 canvas, same as the shop tile's image (800×400)
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const ease = (t: number) => -(Math.cos(Math.PI * t) - 1) / 2; // in-out sine: a soft start and a soft landing

export default function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const bgRef = useRef<HTMLDivElement>(null);
  const tiltRef = useRef<HTMLDivElement>(null);
  const flyerRef = useRef<HTMLImageElement>(null);
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const bg = bgRef.current;
    const tilt = tiltRef.current;
    const flyer = flyerRef.current;
    const bar = barRef.current;
    if (!section || !bg || !tilt || !flyer || !bar) return;
    const q = <T extends Element>(sel: string) => Array.from(section.querySelectorAll<T>(sel));
    const pairs = q<HTMLElement>("[data-pair]");
    const shadows = q<HTMLElement>("[data-shadow]");
    const words = q<HTMLElement>("[data-word]");
    const infos = q<HTMLElement>("[data-info]");
    const marks = q<HTMLElement>("[data-mark]");
    const html = document.documentElement;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const vw = () => window.innerWidth;
    const vh = () => window.innerHeight;
    const specW = () => (vw() < 768 ? Math.min(vw() * 0.86, 420) : Math.min(vw() * 0.5, 760));

    // ---- the slider: `posGoal` comes from the scroll (each model holds, then slides on), `pos` glides after it.
    // Every pair sits on one horizontal track: the current one leaves to the left as the next comes in from the right.
    let posGoal = 0;
    let pos = 0;
    let shown = -1;
    let prevPos = 0;
    const fromScroll = (p: number) => {
      const u = p * N;
      const k = Math.min(N - 1, Math.floor(u));
      if (k >= N - 1) return N - 1;
      const t = clamp01((u - k - 0.55) / 0.45); // hold 55% of each step, slide in the rest
      return k + t * t * (3 - 2 * t);
    };

    // ---- word, colour and text change in place (timed, not scrubbed) when a new pair takes the centre
    const wordsBox = words[0].parentElement as HTMLElement;
    const infoBox = infos[0].parentElement as HTMLElement;
    gsap.set(words, { yPercent: 0 });
    if (!reduce) gsap.from(words[0], { yPercent: 30, opacity: 0, duration: 1.1, ease: "power3.out" });
    const show = (next: number) => {
      if (next === shown) return;
      const prev = shown;
      shown = next;
      const dir = next > prev ? 1 : -1;
      const d = reduce ? 0 : 1;
      if (prev >= 0) {
        gsap.to(words[prev], { yPercent: -30 * dir, opacity: 0, duration: 0.5 * d, ease: "power2.in", overwrite: true });
        gsap.to(infos[prev], { opacity: 0, y: -12, duration: 0.3 * d, overwrite: true });
        gsap.fromTo(words[next], { yPercent: 30 * dir, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.9 * d, delay: 0.1 * d, ease: "power3.out", overwrite: true });
        gsap.fromTo(infos[next], { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.6 * d, delay: 0.2 * d, ease: "power3.out", overwrite: true });
        gsap.to(bg, { backgroundColor: SHOW[next].bg, duration: 0.9 * d, ease: "power2.inOut", overwrite: true });
      } else {
        words.forEach((el, i) => gsap.set(el, { opacity: i === next ? 1 : 0 }));
        infos.forEach((el, i) => gsap.set(el, { opacity: i === next ? 1 : 0, y: 0 }));
        gsap.set(bg, { backgroundColor: SHOW[next].bg });
      }
      marks.forEach((el, i) => el.toggleAttribute("data-on", i === next));
      infos.forEach((el, i) => {
        el.style.pointerEvents = i === next ? "auto" : "none";
        el.querySelector("a")?.setAttribute("tabindex", i === next ? "0" : "-1");
      });
    };

    // ---- a little life: the glasses float and lean towards the mouse
    const look = { x: 0, y: 0 };
    const lean = { x: 0, y: 0 };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      look.x = (e.clientX / vw()) * 2 - 1;
      look.y = (e.clientY / vh()) * 2 - 1;
    };

    // ---- the flight: once the hero lets go, the last pair glides into the shop's "Syze optike" tile.
    // The flyer lives in page coordinates (absolute, not fixed), so the browser scrolls it together with the
    // tile and only the glide itself is drawn from script: no lag, no jitter.
    let goal = 0;
    let fly = -1; // set on the first scroll read, so a page opened lower down doesn't replay the flight
    let pinEnd = 0; // scrollY at which the hero stops being pinned
    let landAt = 1;
    const intro = { v: reduce ? 1 : 0 };
    if (!reduce) gsap.to(intro, { v: 1, duration: 1.2, ease: "power3.out", delay: 0.1 });

    let last = performance.now();
    const t0 = last;
    const tick = () => {
      const now = performance.now();
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const t = (now - t0) / 1000;
      const follow = (k: number) => (reduce ? 1 : 1 - Math.exp(-dt * k));

      pos += (posGoal - pos) * follow(9);
      if (Math.abs(posGoal - pos) < 0.0005) pos = posGoal;
      fly += (goal - fly) * follow(8);
      if (Math.abs(goal - fly) < 0.0006) fly = goal;
      const flying = fly > 0.0005 && fly < 0.9995;
      const away = clamp01(fly * 2.5); // the hero's word, shadow and text bow out as the pair takes off

      // slider: the pair on show slides out to the left, then the next one slides in from the right
      const W = vw();
      const step = (W + specW()) / 2 + 40; // far enough to be fully off-screen
      const easeIn = (x: number) => x * x * x;
      const easeOut = (x: number) => 1 - Math.pow(1 - x, 3);
      pairs.forEach((el, i) => {
        const d = i - pos;
        let x = d <= -1 ? -step : step;
        if (d > -1 && d <= 0) x = -easeIn(clamp01(-d / 0.55)) * step; // leaving
        else if (d > 0 && d < 1) x = (1 - easeOut(clamp01((1 - d - 0.45) / 0.55))) * step; // arriving
        if (i === 0) x += (1 - intro.v) * step * 0.35;
        el.style.transform = `translate3d(${x}px, 0, 0)`;
        el.style.opacity = String(i === 0 ? intro.v : 1);
        el.style.visibility = Math.abs(x) >= step - 1 || (i === N - 1 && fly > 0.0005) ? "hidden" : "";
      });
      shadows[N - 1].style.opacity = String(1 - away);
      wordsBox.style.opacity = String(1 - away);
      infoBox.style.opacity = String(1 - away);
      // colour, word and text change the moment a pair starts to leave (not when the next one arrives)
      if (pos > prevPos + 1e-5) show(Math.min(N - 1, Math.ceil(pos - 0.08)));
      else if (pos < prevPos - 1e-5) show(Math.max(0, Math.floor(pos + 0.08)));
      else if (shown < 0) show(Math.round(pos));
      prevPos = pos;

      // float + lean (stops while the pair is in the air)
      const k = fly > 0 ? 0 : 1;
      lean.x += (look.x * k - lean.x) * 0.08;
      lean.y += (look.y * k - lean.y) * 0.08;
      const bob = reduce ? 0 : Math.sin(t * 1.3) * 6 * k;
      const dx = lean.x * 14;
      const dy = lean.y * 8 + bob;
      tilt.style.transform = `translate3d(${dx}px, ${dy}px, 0) rotateY(${lean.x * 9}deg) rotateX(${-lean.y * 7}deg)`;

      // flight
      html.toggleAttribute("data-fly-wait", fly < 0.9995);
      if (!flying) {
        flyer.style.visibility = "hidden";
        return;
      }
      const target = document.querySelector<HTMLElement>("[data-fly-target]");
      if (!target) return;
      const sy = window.scrollY;
      const top = section.getBoundingClientRect().top + sy; // the section's place on the page
      const tr = target.getBoundingClientRect();
      const w0 = specW();
      const h0 = w0 * IMG_RATIO;
      // page coordinates, relative to the section: from where the hero left it, to the tile's photo
      const x0 = W / 2 - w0 / 2 + dx;
      const y0 = pinEnd + vh() / 2 - h0 / 2 + dy - top;
      const x1 = tr.left;
      const y1 = tr.top + sy - top;
      const e = ease(fly);
      const w = w0 + (tr.width - w0) * e;
      flyer.style.visibility = "visible";
      flyer.style.width = `${w0}px`;
      flyer.style.transform = `translate3d(${x0 + (x1 - x0) * e}px, ${y0 + (y1 - y0) * e}px, 0) scale(${w / w0})`;
    };
    gsap.ticker.add(tick);

    // ---- scroll: where the slider and the flight should be
    const onScroll = () => {
      const r = section.getBoundingClientRect();
      const run = section.offsetHeight - vh();
      const p = clamp01(-r.top / run);
      bar.style.transform = `scaleX(${p})`;
      posGoal = fromScroll(p);
      pinEnd = window.scrollY + r.top + run;
      const target = document.querySelector<HTMLElement>("[data-fly-target]");
      if (target) landAt = window.scrollY + target.getBoundingClientRect().top - vh() * 0.55; // tile a little below the middle
      goal = posGoal === N - 1 ? clamp01((window.scrollY - pinEnd) / Math.max(1, landAt - pinEnd)) : 0;
      if (fly < 0) {
        fly = goal;
        pos = posGoal;
      }
    };

    window.addEventListener("pointermove", onMove);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    onScroll();

    return () => {
      gsap.ticker.remove(tick);
      gsap.killTweensOf([intro, ...words, ...infos, bg]);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      html.removeAttribute("data-fly-wait");
    };
  }, []);

  // jump to a model from the list
  const go = (i: number) => {
    const s = sectionRef.current;
    if (!s) return;
    const run = s.offsetHeight - window.innerHeight;
    window.scrollTo({ top: s.offsetTop + run * ((i + 0.25) / N), behavior: "smooth" });
  };

  return (
    <section ref={sectionRef} id="top" className="relative h-[320svh]">
      <div ref={bgRef} className="sticky top-0 h-[100svh] overflow-hidden" style={{ backgroundColor: SHOW[0].bg }}>
        {/* the shape's name, very large, behind the glasses */}
        <div aria-hidden className="pointer-events-none absolute inset-0 grid place-items-center">
          {SHOW.map((s, i) => (
            <span
              key={s.word}
              data-word
              className="absolute whitespace-nowrap font-display font-semibold leading-none tracking-[-0.06em]"
              style={{ color: s.ink, fontSize: "clamp(84px, 25vw, 420px)", opacity: i ? 0 : 1 }}
            >
              {s.word}
            </span>
          ))}
        </div>

        {/* the glasses */}
        <div className="absolute inset-0 grid place-items-center [perspective:1200px]">
          <div ref={tiltRef} className="relative w-[min(86vw,420px)] will-change-transform md:w-[min(50vw,760px)]" style={{ aspectRatio: "2 / 1" }}>
            {SHOW.map((s, i) => (
              <div key={s.slug} data-pair className="absolute inset-0 will-change-transform" style={{ opacity: i ? 0 : 1 }}>
                <div data-shadow className="absolute inset-x-[10%] -bottom-[22%] h-[16%] rounded-[50%] bg-[rgb(16_24_40/0.22)] blur-[22px]" />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={withBase(s.img)}
                  alt={i === 0 ? `${s.p.name}, ${s.kind.toLowerCase()} ${s.color.toLowerCase()}` : ""}
                  className="absolute inset-0 size-full object-contain will-change-transform"
                  fetchPriority={i === 0 ? "high" : "auto"}
                  draggable={false}
                />
              </div>
            ))}
          </div>
        </div>

        {/* headline */}
        <div className="absolute inset-x-0 top-0 mx-auto max-w-[1440px] px-5 pt-[96px] lg:px-16 lg:pt-[150px]">
          <p className="overline text-ink-3">Optika One · Tiranë</p>
          <h1 className="mt-3 max-w-[560px] font-display text-[30px] font-semibold leading-[1.08] tracking-[-0.03em] text-ink sm:text-[40px] lg:text-[48px]">
            Syze optike dhe syze dielli në Tiranë.
          </h1>
        </div>

        {/* the model on show */}
        <div className="absolute inset-x-0 bottom-0 mx-auto flex max-w-[1440px] items-end justify-between gap-6 px-5 pb-7 lg:px-16 lg:pb-12">
          <div className="relative h-[132px] w-full max-w-[420px] lg:h-[150px]">
            {SHOW.map((s, i) => (
              <div key={s.slug} data-info className="absolute inset-x-0 bottom-0" style={{ opacity: i ? 0 : 1, pointerEvents: i ? "none" : "auto" }}>
                <p className="font-mono text-[11px] font-medium tracking-[0.16em] text-ink-3">
                  {String(i + 1).padStart(2, "0")} / {String(N).padStart(2, "0")} · {s.kind.toUpperCase()}
                </p>
                <p className="mt-2 font-display text-[28px] font-semibold leading-none tracking-[-0.025em] text-ink lg:text-[36px]">{s.p.name}</p>
                <div className="mt-4 flex items-center gap-5">
                  <span className="font-display text-[20px] font-semibold text-ink lg:text-[22px]">{eur(s.p.price)}</span>
                  <span className="text-[14px] text-ink-3">
                    {s.color}
                    <span className="hidden sm:inline"> · {s.p.material}</span>
                  </span>
                  <Link
                    href={`/koleksioni/${s.p.slug}`}
                    tabIndex={i === 0 ? 0 : -1}
                    className="group ml-auto flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full bg-ink py-2.5 pl-4 pr-3 text-[14px] font-medium text-white transition hover:bg-brand lg:ml-2"
                  >
                    Shiko modelin <ArrowUpRight className="size-4 transition group-hover:rotate-45" />
                  </Link>
                </div>
              </div>
            ))}
          </div>

          {/* the four models: where you are, and a shortcut to each */}
          <div className="hidden w-[260px] shrink-0 lg:block">
            <ol className="flex flex-col">
              {SHOW.map((s, i) => (
                <li key={s.slug}>
                  <button
                    data-mark
                    data-on={i === 0 ? "" : undefined}
                    onClick={() => go(i)}
                    className="group flex w-full items-center justify-between border-t border-ink/10 py-2.5 text-left text-[14px] text-ink-3 transition hover:text-ink data-[on]:text-ink"
                  >
                    <span className="flex items-center gap-3">
                      <span className="font-mono text-[11px]">{String(i + 1).padStart(2, "0")}</span>
                      {s.p.name}
                    </span>
                    <ArrowRight className="size-4 -translate-x-1 opacity-0 transition group-hover:translate-x-0 group-hover:opacity-100 group-data-[on]:translate-x-0 group-data-[on]:opacity-100" />
                  </button>
                </li>
              ))}
            </ol>
            <div className="mt-3 h-[2px] overflow-hidden rounded-full bg-ink/10">
              <div ref={barRef} className="h-full origin-left bg-ink" style={{ transform: "scaleX(0)" }} />
            </div>
          </div>
        </div>
      </div>

      {/* the last model on its way to the shop (fixed, above the page while it flies) */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        ref={flyerRef}
        src={withBase(SHOW[N - 1].img)}
        alt=""
        aria-hidden
        className="pointer-events-none absolute left-0 top-0 z-40 origin-top-left drop-shadow-[0_18px_22px_rgb(16_24_40/0.16)] will-change-transform"
        style={{ visibility: "hidden" }}
      />
    </section>
  );
}
