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
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2); // in-out cubic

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
    const specs = q<HTMLElement>("[data-spec]");
    const shadows = q<HTMLElement>("[data-shadow]");
    const words = q<HTMLElement>("[data-word]");
    const infos = q<HTMLElement>("[data-info]");
    const marks = q<HTMLElement>("[data-mark]");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const vw = () => window.innerWidth;
    const vh = () => window.innerHeight;
    const specW = () => (vw() < 768 ? Math.min(vw() * 0.86, 420) : Math.min(vw() * 0.5, 760));

    // ---- first paint: the first model is already in place; the rest wait off to the right
    let idx = 0;
    specs.forEach((s, i) => gsap.set(s, { xPercent: i ? 40 : 0, rotate: i ? 8 : 0, opacity: i ? 0 : 1 }));
    shadows.forEach((s, i) => gsap.set(s, { opacity: i ? 0 : 1, scaleX: 1 }));
    words.forEach((w, i) => gsap.set(w, { yPercent: i ? 30 : 0, opacity: i ? 0 : 1 }));
    infos.forEach((n, i) => gsap.set(n, { opacity: i ? 0 : 1, y: i ? 16 : 0, pointerEvents: i ? "none" : "auto" }));
    gsap.set(bg, { backgroundColor: SHOW[0].bg });
    if (!reduce) {
      gsap.from(specs[0], { xPercent: 30, rotate: 6, opacity: 0, duration: 1.1, ease: "power3.out", delay: 0.15 });
      gsap.from(words[0], { yPercent: 30, opacity: 0, duration: 1.1, ease: "power3.out" });
    }

    const show = (next: number) => {
      if (next === idx) return;
      const dir = next > idx ? 1 : -1;
      const prev = idx;
      idx = next;
      const d = reduce ? 0 : 1;
      gsap.to(specs[prev], { xPercent: -40 * dir, rotate: -8 * dir, opacity: 0, duration: 0.45 * d, ease: "power2.in", overwrite: true });
      gsap.fromTo(
        specs[next],
        { xPercent: 40 * dir, rotate: 8 * dir, opacity: 0 },
        { xPercent: 0, rotate: 0, opacity: 1, duration: 0.75 * d, delay: 0.12 * d, ease: "power3.out", overwrite: true },
      );
      gsap.to(shadows[prev], { opacity: 0, scaleX: 0.6, duration: 0.4 * d, overwrite: true });
      gsap.fromTo(shadows[next], { opacity: 0, scaleX: 0.6 }, { opacity: 1, scaleX: 1, duration: 0.8 * d, delay: 0.3 * d, overwrite: true });
      gsap.to(words[prev], { yPercent: -30 * dir, opacity: 0, duration: 0.5 * d, ease: "power2.in", overwrite: true });
      gsap.fromTo(words[next], { yPercent: 30 * dir, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.9 * d, delay: 0.15 * d, ease: "power3.out", overwrite: true });
      gsap.to(infos[prev], { opacity: 0, y: -12, duration: 0.3 * d, overwrite: true, pointerEvents: "none" });
      gsap.fromTo(infos[next], { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.6 * d, delay: 0.25 * d, ease: "power3.out", overwrite: true, pointerEvents: "auto" });
      gsap.to(bg, { backgroundColor: SHOW[next].bg, duration: 0.9 * d, ease: "power2.inOut" });
      marks.forEach((m, i) => m.toggleAttribute("data-on", i === next));
      infos.forEach((n, i) => n.querySelector("a")?.setAttribute("tabindex", i === next ? "0" : "-1"));
    };

    // ---- a little life: the glasses float and lean towards the mouse
    const look = { x: 0, y: 0 };
    const lean = { x: 0, y: 0 };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      look.x = (e.clientX / vw()) * 2 - 1;
      look.y = (e.clientY / vh()) * 2 - 1;
    };

    // ---- the flight: the last model leaves the hero and lands in the shop's "Syze optike" tile.
    // `goal` follows the scroll; `fly` chases it every frame, so wheel steps turn into one smooth glide.
    const html = document.documentElement;
    const lastPair = specs[N - 1].parentElement as HTMLElement;
    let goal = 0;
    let fly = -1; // set on the first scroll read, so a page opened lower down doesn't replay the flight
    let pinEnd = 0; // scrollY at which the hero stops being pinned
    const flight = () => {
      const target = document.querySelector<HTMLElement>("[data-fly-target]");
      if (!target) return 0;
      const y = window.scrollY;
      const from = pinEnd - vh() * 0.14; // take off a little before the hero lets go
      const to = y + target.getBoundingClientRect().top - vh() * 0.52; // land while the tile is just below the middle
      return idx === N - 1 ? clamp01((y - from) / Math.max(1, to - from)) : 0;
    };

    let last = performance.now();
    const t0 = last;
    const tick = () => {
      const now = performance.now();
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const t = (now - t0) / 1000;

      fly += (goal - fly) * (reduce ? 1 : 1 - Math.exp(-dt * 14));
      if (Math.abs(goal - fly) < 0.0008) fly = goal;
      const flying = fly > 0.0005 && fly < 0.9995;

      const k = fly > 0 ? 0 : 1;
      lean.x += (look.x * k - lean.x) * 0.08;
      lean.y += (look.y * k - lean.y) * 0.08;
      const bob = reduce ? 0 : Math.sin(t * 1.3) * 6 * k;
      const dx = lean.x * 14;
      const dy = lean.y * 8 + bob;
      tilt.style.transform = `translate3d(${dx}px, ${dy}px, 0) rotateY(${lean.x * 9}deg) rotateX(${-lean.y * 7}deg)`;

      html.toggleAttribute("data-fly-wait", fly < 0.9995);
      lastPair.style.visibility = flying || fly >= 0.9995 ? "hidden" : "";
      if (!flying) {
        flyer.style.visibility = "hidden";
        return;
      }
      const target = document.querySelector<HTMLElement>("[data-fly-target]");
      if (!target) return;
      const tr = target.getBoundingClientRect();
      // from: where the hero shows it (centre, moving up with the hero once it un-pins); to: the tile's image
      const w0 = specW();
      const h0 = w0 * IMG_RATIO;
      const x0 = vw() / 2 - w0 / 2 + dx;
      const y0 = vh() / 2 - h0 / 2 + dy - Math.max(0, window.scrollY - pinEnd);
      const e = ease(fly);
      const x = x0 + (tr.left - x0) * e;
      const yy = y0 + (tr.top - y0) * e;
      const w = w0 + (tr.width - w0) * e;
      flyer.style.visibility = "visible";
      flyer.style.width = `${w0}px`;
      flyer.style.transform = `translate3d(${x}px, ${yy}px, 0) scale(${w / w0})`;
    };
    gsap.ticker.add(tick);

    // ---- scroll: pick the model and set where the flight should be
    const onScroll = () => {
      const r = section.getBoundingClientRect();
      const run = section.offsetHeight - vh();
      const p = clamp01(-r.top / run);
      bar.style.transform = `scaleX(${p})`;
      show(Math.min(N - 1, Math.floor(p * N * 0.9999)));
      pinEnd = window.scrollY + r.top + run;
      goal = flight();
      if (fly < 0) fly = goal;
    };

    window.addEventListener("pointermove", onMove);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    onScroll();

    return () => {
      gsap.ticker.remove(tick);
      gsap.killTweensOf([...specs, ...shadows, ...words, ...infos, bg]);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      document.documentElement.removeAttribute("data-fly-wait");
    };
  }, []);

  // jump to a model from the list
  const go = (i: number) => {
    const s = sectionRef.current;
    if (!s) return;
    const run = s.offsetHeight - window.innerHeight;
    window.scrollTo({ top: s.offsetTop + run * ((i + 0.5) / N), behavior: "smooth" });
  };

  return (
    <section ref={sectionRef} id="top" className="relative h-[320svh]">
      <div ref={bgRef} className="sticky top-0 h-[100svh] overflow-hidden" style={{ backgroundColor: SHOW[0].bg }}>
        {/* the shape's name, very large, behind the glasses */}
        <div aria-hidden className="pointer-events-none absolute inset-0 grid place-items-center">
          {SHOW.map((s) => (
            <span
              key={s.word}
              data-word
              className="absolute whitespace-nowrap font-display font-semibold leading-none tracking-[-0.06em]"
              style={{ color: s.ink, fontSize: "clamp(84px, 25vw, 420px)" }}
            >
              {s.word}
            </span>
          ))}
        </div>

        {/* the glasses */}
        <div className="absolute inset-0 grid place-items-center [perspective:1200px]">
          <div ref={tiltRef} className="relative w-[min(86vw,420px)] will-change-transform md:w-[min(50vw,760px)]" style={{ aspectRatio: "2 / 1" }}>
            {SHOW.map((s, i) => (
              <div key={s.slug} className="absolute inset-0">
                <div data-shadow className="absolute inset-x-[10%] -bottom-[22%] h-[16%] rounded-[50%] bg-[rgb(16_24_40/0.22)] blur-[22px]" />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  data-spec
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
              <div key={s.slug} data-info className="absolute inset-x-0 bottom-0">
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
        className="pointer-events-none fixed left-0 top-0 z-40 origin-top-left drop-shadow-[0_18px_22px_rgb(16_24_40/0.16)] will-change-transform"
        style={{ visibility: "hidden" }}
      />
    </section>
  );
}
