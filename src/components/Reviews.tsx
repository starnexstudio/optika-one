"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { REVIEWS } from "@/lib/data";
import { Reveal, SectionHead } from "./ui";

function Stars({ className = "", size = 14 }: { className?: string; size?: number }) {
  return (
    <span className={`flex gap-[3px] ${className}`} aria-label="5 yje">
      {Array.from({ length: 5 }).map((_, i) => (
        <svg key={i} viewBox="0 0 20 20" width={size} height={size} fill="currentColor" aria-hidden>
          <path d="M10 1.5l2.6 5.6 6.1.7-4.5 4.2 1.2 6L10 15l-5.4 3 1.2-6L1.3 7.8l6.1-.7z" />
        </svg>
      ))}
    </span>
  );
}

function Card({ r }: { r: (typeof REVIEWS)[number] }) {
  const f = "featured" in r && r.featured;
  return (
    <figure
      className={`flex w-[290px] shrink-0 flex-col rounded-[20px] p-5 lg:w-[440px] lg:rounded-[24px] lg:p-6 transition duration-300 hover:-translate-y-1 ${
        f ? "bg-brand text-white shadow-[0_24px_50px_rgb(1_53_166/0.35)]" : "bg-white shadow-[var(--shadow-card)]"
      }`}
    >
      <Stars className={f ? "text-white" : "text-brand"} />
      <blockquote className={`mt-3 text-[15px] leading-[1.6] lg:mt-4 lg:text-[17px] lg:leading-[1.7] ${f ? "text-white" : "text-ink"}`}>{r.text}</blockquote>
      <figcaption className="mt-auto flex items-center gap-3 pt-5">
        <span className={`grid size-10 place-items-center rounded-full font-display text-[15px] font-semibold ${f ? "bg-white text-brand" : "bg-brand-soft text-brand"}`}>
          {r.name[0]}
        </span>
        <span>
          <span className="block text-[15px] font-medium">{r.name}</span>
          <span className={`block text-[13px] ${f ? "text-white/80" : "text-ink-3"}`}>Vlerësim në Google</span>
        </span>
      </figcaption>
    </figure>
  );
}

function Row({ items, dur, reverse = false }: { items: typeof REVIEWS; dur: number; reverse?: boolean }) {
  const loop = [...items, ...items];
  return (
    <div className="marquee-wrap overflow-visible">
      <div className="marquee flex w-max gap-4 py-3" style={{ "--dur": `${dur}s`, "--dir": reverse ? "reverse" : "normal" } as CSSProperties}>
        {loop.map((r, i) => (
          <Card key={i} r={r} />
        ))}
      </div>
    </div>
  );
}

function CountUp({ to, suffix = "", decimals = 0, thousands = false }: { to: number; suffix?: string; decimals?: number; thousands?: boolean }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [v, setV] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const t0 = performance.now();
      const tick = (t: number) => {
        const k = Math.min(1, (t - t0) / 1400);
        setV(to * (1 - Math.pow(1 - k, 3)));
        if (k < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
    io.observe(el);
    return () => io.disconnect();
  }, [to]);
  const txt = thousands ? Math.round(v).toLocaleString("de-DE") : v.toFixed(decimals);
  return (
    <span ref={ref}>
      {txt}
      {suffix}
    </span>
  );
}

export default function Reviews() {
  return (
    <section id="klientet" className="overflow-hidden bg-white">
      <div className="section mx-auto max-w-[1440px]">
        <SectionHead index="05" label="Klientët" right="Vlerësime nga Google" />
        <div className="mt-8 grid grid-cols-[minmax(0,1fr)] gap-12 lg:grid-cols-[440px_minmax(0,1fr)] lg:gap-10">
          <div className="relative z-10 flex flex-col bg-white lg:pr-6">
            <Reveal>
              <h2 className="font-display text-[38px] font-semibold leading-[1.05] tracking-[-0.03em] lg:text-[50px]">
                Ata që tani lexojnë rreshtin e fundit.
              </h2>
            </Reveal>
            <Reveal delay={0.1} className="mt-10 flex items-end gap-5 lg:mt-24">
              <span className="font-display text-[110px] font-semibold leading-[0.8] tracking-[-0.05em] lg:text-[128px]">
                <CountUp to={4.9} decimals={1} />
              </span>
              <span className="pb-2">
                <Stars className="text-brand" size={22} />
                <span className="mt-2 block font-mono text-[12px] tracking-[0.18em] text-ink-3">312 VLERËSIME</span>
              </span>
            </Reveal>
            <Reveal delay={0.2} className="mt-auto grid grid-cols-3 gap-4 pt-10 lg:gap-6 lg:pt-16">
              {[
                { to: 2400, s: "+", l: "kontrolle në vit", th: true },
                { to: 12, s: "", l: "vjet në Tiranë" },
                { to: 48, s: "h", l: "syze gati" },
              ].map((x) => (
                <div key={x.l} className="border-t-2 border-line pt-5">
                  <p className="font-display text-[26px] font-semibold tracking-[-0.02em] lg:text-[30px]">
                    <CountUp to={x.to} suffix={x.s} thousands={x.th} />
                  </p>
                  <p className="mt-1 text-[14px] text-ink-3">{x.l}</p>
                </div>
              ))}
            </Reveal>
          </div>

          <div
            className="relative -mr-5 flex flex-col gap-2 lg:-mr-16 lg:-ml-10"
            style={{ maskImage: "linear-gradient(90deg, transparent, #000 10%, #000 90%, transparent)", WebkitMaskImage: "linear-gradient(90deg, transparent, #000 10%, #000 90%, transparent)" }}
          >
            <Row items={REVIEWS.slice(0, 3)} dur={55} />
            <Row items={[REVIEWS[3], REVIEWS[4], REVIEWS[5]]} dur={65} reverse />
            <Row items={REVIEWS.slice(6)} dur={60} />
          </div>
        </div>
      </div>
    </section>
  );
}
