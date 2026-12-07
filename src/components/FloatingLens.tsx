"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";

/**
 * The hero's reading lens, carried through the rest of the page.
 * Past the hero it docks small on the right edge. Grab it to magnify any
 * part of the page; drop it anywhere and it stays there. Double-click it,
 * press Esc, or drop it against the right edge to send it back to the dock.
 */
const D = 220;
const R = D / 2;
const M_USE = 1.35; // magnification while in the hand
// hero handle points down-right (45°), ours down-left (135°): one full turn plus the difference
const HAND_OFF_R = -450;
// the hero lens magnification (Hero.tsx: desktop 1.25, phone 1.4), so the picture inside matches at the hand-off
const heroM = () => (typeof window !== "undefined" && window.innerWidth < 768 ? 1.4 : 1.25);
const M_DOCK = 1.9; // stronger while it rests on the side, so it reads as a lens at a glance
const small = () => typeof window !== "undefined" && window.innerWidth < 768;
const dockZ = () => (small() ? 0.4 : 0.5);
const handZ = () => (small() ? 0.82 : 1);
const margin = () => (small() ? 10 : 18);

export default function FloatingLens() {
  const lensRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const hintRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const lens = lensRef.current;
    const inner = innerRef.current;
    const hint = hintRef.current;
    if (!lens || !inner || !hint) return;

    const p = { x: window.innerWidth + 200, y: window.innerHeight * 0.55, z: dockZ(), m: M_DOCK, o: 0, r: 90 };
    let shown = false;
    let docked = true;
    let dirty = true;
    let drag: { id: number; dx: number; dy: number } | null = null;
    let rebuildTimer: ReturnType<typeof setTimeout> | undefined;
    let hintTimer: ReturnType<typeof setTimeout> | undefined;
    let hintedOnce = false;

    const apply = () => {
      lens.style.transform = `translate(${p.x - R}px, ${p.y - R}px) rotate(${p.r}deg) scale(${p.z})`;
      inner.style.opacity = String(p.o);
      if (p.o > 0.01) {
        // on screen the page must appear p.m times larger, whatever size the lens itself is
        const k = p.m / p.z;
        const dx = p.x + window.scrollX;
        const dy = p.y + window.scrollY;
        inner.style.transform = `translate(${R - dx * k}px, ${R - dy * k}px) scale(${k})`;
      }
    };
    // scroll-linked hand-off from the hero lens to the dock (see onScroll)
    let t = 0; // 0 = lens still in the hero, 1 = docked on the right
    let scrubbing = false;
    const follow = { k: 1 }; // < 1 eases into the scroll position when scrubbing starts from elsewhere
    const lerp = (a: number, b: number, e: number) => a + (b - a) * e;
    const scrub = () => {
      if (!scrubbing || t <= 0) return;
      const d = dockPos();
      const h = heroLensAt();
      const e = t * t * (3 - 2 * t);
      const y = lerp(h ? h.y : d.y, d.y, e);
      const z = lerp(h ? h.z : dockZ(), dockZ(), e);
      const target = {
        x: lerp(h ? h.x : d.x, d.x, e),
        y,
        z,
        r: lerp(HAND_OFF_R, 0, e),
        o: 1,
        m: lerp(heroM(), M_DOCK, e),
      };
      for (const key of ["x", "y", "z", "r", "o", "m"] as const) p[key] += (target[key] - p[key]) * follow.k;
    };
    const tick = () => {
      scrub();
      apply();
    };
    apply();
    gsap.ticker.add(tick);

    // The whole page as it sits in the document (the hero too, so the hand-off from the hero lens is seamless)
    const parts = () => {
      const main = document.querySelector("main");
      const list = main ? (Array.from(main.children) as HTMLElement[]) : [];
      const foot = document.getElementById("vizito");
      if (foot) list.push(foot);
      return list;
    };

    // Snapshot the page into the lens (live enough: rebuilt whenever the page changes)
    const build = () => {
      const src = parts();
      if (!src.length) return;
      const wrap = document.createElement("div");
      wrap.className = "lens-clone";
      wrap.setAttribute("aria-hidden", "true");
      wrap.inert = true;
      wrap.style.cssText = `position:absolute;left:0;top:0;width:${document.documentElement.clientWidth}px;padding-top:${
        src[0].getBoundingClientRect().top + window.scrollY
      }px;background:var(--color-page);`;
      const clones = src.map((el) => el.cloneNode(true) as HTMLElement);
      clones.forEach((c) => wrap.appendChild(c));
      wrap.setAttribute("data-nosnippet", "");
      wrap.querySelectorAll("[id]").forEach((n) => n.removeAttribute("id"));
      // the copy keeps the look but not the outline: headings become plain blocks
      wrap.querySelectorAll<HTMLElement>("h1, h2, h3, h4, h5, h6").forEach((h) => {
        const d = document.createElement("div");
        d.className = h.className;
        d.style.cssText = h.style.cssText;
        d.innerHTML = h.innerHTML;
        h.replaceWith(d);
      });
      wrap.querySelectorAll(".reveal").forEach((n) => n.classList.add("in"));
      // the hero's own lens never appears inside this one (and must not be mistaken for the real one)
      wrap.querySelectorAll<HTMLElement>("[data-hero-lens], [data-hero-lens-hint]").forEach((n) => {
        n.removeAttribute("data-hero-lens");
        n.removeAttribute("data-hero-lens-hint");
        n.style.visibility = "hidden";
      });
      // lazy images never "enter the viewport" inside the lens; the originals are cached, so load at once
      // (only once the lens is out: a snapshot made early must not pull every photo on a phone's first load)
      wrap.querySelectorAll("img").forEach((img) => {
        if (!shown) {
          // parked: no src until the lens comes out (the lens box sits in the viewport, so lazy alone isn't enough)
          img.dataset.src = img.getAttribute("src") ?? "";
          img.dataset.srcset = img.getAttribute("srcset") ?? "";
          img.removeAttribute("srcset");
          img.removeAttribute("src");
        }
        img.decoding = "async";
        img.loading = "eager";
      });
      inner.replaceChildren(wrap);
      inner.dataset.awake = shown ? "1" : "";

      const anims = document.getAnimations().filter((a): a is CSSAnimation => a instanceof CSSAnimation);
      src.forEach((el, k) => {
        // typed values
        const oIn = el.querySelectorAll("input");
        const cIn = clones[k].querySelectorAll("input");
        oIn.forEach((inp, i) => cIn[i] && (cIn[i].value = inp.value));
        // keep marquees etc. in step with the real page
        const oAll = Array.from(el.querySelectorAll("*"));
        const cAll = clones[k].querySelectorAll("*");
        for (const a of anims) {
          const t = (a.effect as KeyframeEffect | null)?.target;
          if (!t || !el.contains(t)) continue;
          const i = oAll.indexOf(t);
          if (i < 0 || !cAll[i]) continue;
          cAll[i].getAnimations().forEach((ca) => {
            if (ca instanceof CSSAnimation && ca.animationName === a.animationName) ca.currentTime = a.currentTime;
          });
        }
      });
      dirty = false;
    };

    const scheduleRebuild = () => {
      dirty = true;
      if (!shown) return;
      clearTimeout(rebuildTimer);
      rebuildTimer = setTimeout(build, 220);
    };
    const mo = new MutationObserver(scheduleRebuild);
    // the hero itself is static text; its lens moves every frame, so it is left out of the watch list
    parts().filter((el) => el.id !== "top").forEach((el) =>
      mo.observe(el, { subtree: true, childList: true, attributes: true, characterData: true }),
    );

    // on a phone it tucks part-way behind the screen edge, so it covers less text
    const dockPos = () => ({
      x: small() ? window.innerWidth - R * dockZ() * 0.55 : window.innerWidth - margin() - R * dockZ(),
      // phones: bottom-right like a floating button, so it never sits on top of text
      y: small() ? window.innerHeight - R * dockZ() - 22 : window.innerHeight * 0.55,
    });

    const showHint = (ms = 0) => {
      hint.dataset.show = "1";
      clearTimeout(hintTimer);
      if (ms) hintTimer = setTimeout(() => (hint.dataset.show = ""), ms);
    };
    const hideHint = () => {
      clearTimeout(hintTimer);
      hint.dataset.show = "";
    };

    const dock = () => {
      docked = true;
      drag = null;
      lens.dataset.docked = "1";
      const d = dockPos();
      gsap.to(p, { x: d.x, y: d.y, z: dockZ(), m: M_DOCK, o: 1, r: 0, duration: 0.7, ease: "back.out(1.3)", overwrite: true });
    };
    // The hero's own lens (the one the current layout shows). The floating lens starts exactly on top of it,
    // so the visitor sees one lens that spins once and slides to the right as they scroll, never two.
    function heroLensAt() {
      for (const el of Array.from(document.querySelectorAll<HTMLElement>("[data-hero-lens]"))) {
        const r = el.getBoundingClientRect();
        if (r.width > 0) return { x: r.left + r.width / 2, y: r.top + r.height / 2, z: r.width / D };
      }
      return null;
    }
    const wakeImages = () => {
      if (inner.dataset.awake === "1") return;
      inner.dataset.awake = "1";
      inner.querySelectorAll<HTMLImageElement>("img[data-src]").forEach((img) => {
        if (img.dataset.srcset) img.setAttribute("srcset", img.dataset.srcset);
        img.setAttribute("src", img.dataset.src!);
        img.removeAttribute("data-src");
      });
    };
    const setHeroOut = (out: boolean) => document.documentElement.toggleAttribute("data-lens-out", out);

    // phones only: slide away / back while the booking form or footer is on screen
    const enter = () => {
      shown = true;
      if (dirty) build();
      lens.style.visibility = "visible";
      const d = dockPos();
      p.x = window.innerWidth + 160;
      p.y = d.y;
      p.r = 120;
      dock();
    };
    const leave = () => {
      shown = false;
      docked = true;
      drag = null;
      lens.dataset.docked = "1";
      hideHint();
      gsap.to(p, {
        x: window.innerWidth + 160,
        z: dockZ(),
        o: 0,
        r: 120,
        duration: 0.5,
        ease: "power2.in",
        overwrite: true,
        onComplete: () => {
          if (!shown) lens.style.visibility = "hidden";
        },
      });
    };

    const progress = () => {
      const hero = document.getElementById("top");
      if (!hero) return 1;
      const scrolled = -hero.getBoundingClientRect().top;
      const span = hero.offsetHeight * 0.7;
      return Math.min(1, Math.max(0, (scrolled - 24) / (span - 24)));
    };

    // the visitor took the lens while scrolling through the hero: it stays in the hand, the scroll no longer steers it
    let returning = false;
    const returnHome = () => {
      const h = heroLensAt();
      if (!h) return;
      returning = true;
      docked = true;
      lens.dataset.docked = "1";
      gsap.to(p, {
        x: h.x,
        y: h.y,
        z: h.z,
        r: -90, // same pose as HAND_OFF_R, one turn less
        m: heroM(),
        duration: 0.55,
        ease: "power3.inOut",
        overwrite: true,
        onComplete: () => {
          returning = false;
          p.r = HAND_OFF_R;
          if (t > 0) return onScroll();
          shown = false;
          lens.style.visibility = "hidden";
          setHeroOut(false);
        },
      });
    };

    const onScroll = () => {
      t = progress();
      if (returning) return;
      if (t < 1 && !docked) {
        // free in the hand (or dropped somewhere) while the hero is still on screen
        shown = true;
        lens.style.visibility = "visible";
        setHeroOut(true);
        wakeImages();
        if (t === 0 && !drag) returnHome(); // back at the top: it goes home to the eye chart
        return;
      }
      if (t < 1) {
        if (!scrubbing) {
          scrubbing = true;
          gsap.killTweensOf(p);
          gsap.killTweensOf(follow);
          // coming from the hand or a slide-out: glide onto the scroll path instead of jumping
          follow.k = shown && t > 0 ? 0.12 : 1;
          if (follow.k < 1) gsap.to(follow, { k: 1, duration: 0.5, ease: "power1.out" });
          docked = true;
          drag = null;
          lens.dataset.docked = "1";
          lens.style.cursor = "";
          hideHint();
        }
        const out = t > 0;
        if (out && dirty) build();
        if (out) wakeImages();
        shown = out;
        lens.style.visibility = out ? "visible" : "hidden";
        setHeroOut(out);
        if (!out) {
          // back in the hero: sit exactly on the hero lens, ready for the next hand-off
          const h = heroLensAt();
          if (h) Object.assign(p, { x: h.x, y: h.y, z: h.z, r: HAND_OFF_R, o: 1, m: heroM() });
        }
        return;
      }

      // past the hero
      setHeroOut(true);
      wakeImages();
      if (scrubbing) {
        scrubbing = false;
        shown = true;
        lens.style.visibility = "visible";
        dock(); // settles exactly on the dock if the scroll was faster than the lens
        if (!hintedOnce) {
          hintedOnce = true;
          setTimeout(() => docked && shown && !scrubbing && showHint(2600), 500);
        }
      }
      // step aside while the shop grid, the booking form or the footer is on screen, so the lens never covers fields or buttons
      const quiet =
        docked &&
        ["dyqani-modelet", "rezervo", "vizito"].some((id) => {
          const r = document.getElementById(id)?.getBoundingClientRect();
          return !!r && r.top < window.innerHeight * 0.75 && r.bottom > window.innerHeight * 0.25;
        });
      if (!quiet && !shown) enter();
      else if (quiet && shown) leave();
    };

    const onDown = (e: PointerEvent) => {
      if (e.button !== 0 || !shown) return;
      e.preventDefault();
      hideHint();
      if (dirty) build();
      // grabbed mid-scroll: take it from where it is, without a jump to the finger
      const fromDock = docked && !scrubbing && !returning;
      if (scrubbing || returning) {
        scrubbing = false;
        returning = false;
        gsap.killTweensOf(p);
        gsap.killTweensOf(follow);
        follow.k = 1;
      }
      docked = false;
      lens.dataset.docked = "";
      drag = { id: e.pointerId, dx: fromDock ? 0 : e.clientX - p.x, dy: fromDock ? 0 : e.clientY - p.y };
      try {
        lens.setPointerCapture(e.pointerId);
      } catch {}
      lens.style.cursor = "grabbing";
      gsap.to(p, { z: handZ() * 1.05, m: M_USE, o: 1, r: 0, duration: 0.3, ease: "power2.out" });
      if (fromDock) gsap.to(p, { x: e.clientX, y: e.clientY, duration: 0.25, ease: "power2.out" });
    };
    const onMove = (e: PointerEvent) => {
      if (!drag || e.pointerId !== drag.id) return;
      const x = Math.max(0, Math.min(window.innerWidth, e.clientX - drag.dx));
      const y = Math.max(0, Math.min(window.innerHeight, e.clientY - drag.dy));
      gsap.to(p, { x, y, duration: 0.12, ease: "power2.out", overwrite: "auto" });
    };
    const onUp = (e: PointerEvent) => {
      if (!drag || e.pointerId !== drag.id) return;
      drag = null;
      lens.style.cursor = "";
      try {
        if (lens.hasPointerCapture(e.pointerId)) lens.releasePointerCapture(e.pointerId);
      } catch {}
      if (e.clientX > window.innerWidth - 90) dock();
      else gsap.to(p, { z: handZ(), duration: 0.35, ease: "back.out(2)" });
    };
    const onDbl = () => shown && dock();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && shown && !docked && dock();
    const onEnterLens = () => docked && shown && showHint();
    const onLeaveLens = () => docked && hideHint();
    const onResize = () => {
      dirty = true;
      if (shown && docked) {
        const d = dockPos();
        p.x = d.x;
        p.y = d.y;
      }
      onScroll();
    };

    lens.addEventListener("pointerdown", onDown);
    lens.addEventListener("dblclick", onDbl);
    lens.addEventListener("pointerenter", onEnterLens);
    lens.addEventListener("pointerleave", onLeaveLens);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    window.addEventListener("keydown", onKey);
    // build the snapshot while the visitor is still reading the hero, so the first scroll doesn't stutter
    const prebuild = setTimeout(() => dirty && build(), 3000);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    onScroll();

    return () => {
      gsap.ticker.remove(tick);
      gsap.killTweensOf(p);
      mo.disconnect();
      clearTimeout(rebuildTimer);
      clearTimeout(hintTimer);
      lens.removeEventListener("pointerdown", onDown);
      lens.removeEventListener("dblclick", onDbl);
      lens.removeEventListener("pointerenter", onEnterLens);
      lens.removeEventListener("pointerleave", onLeaveLens);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      window.removeEventListener("keydown", onKey);
      clearTimeout(prebuild);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return (
    <>
      <div
        ref={hintRef}
        aria-hidden
        className="pointer-events-none fixed right-[82px] z-[61] flex h-[34px] max-md:!top-auto max-md:bottom-[49px] md:right-[142px] items-center rounded-full bg-ink px-4 font-mono text-[11px] font-medium tracking-[0.12em] text-white translate-x-2 opacity-0 shadow-[0_10px_24px_rgb(16_24_40/0.25)] transition-[opacity,translate] duration-300 data-[show='1']:translate-x-0 data-[show='1']:opacity-100"
        style={{ top: "calc(55vh - 17px)" }}
      >
        MERRE LUPËN
      </div>

      <div
        ref={lensRef}
        data-docked="1"
        aria-hidden
        title="Lupa — tërhiqe mbi faqe. Dy klikime e kthejnë në vend."
        data-lens
        className="fixed left-0 top-0 z-[60] cursor-grab touch-none select-none will-change-transform"
        style={{ width: D, height: D, visibility: "hidden" }}
      >
        {/* handle, pointing down-left so it stays on screen while docked */}
        <div
          className="absolute flex h-[30px] w-[96px] items-center justify-center rounded-[12px] bg-ink font-mono text-[10.2px] font-medium text-white shadow-[0_10px_24px_rgb(16_24_40/0.25)]"
          style={{ left: R, top: R, transformOrigin: "0 50%", transform: `translateY(-50%) rotate(135deg) translateX(${R - 12}px)` }}
        >
          <span className="rotate-180 pl-5">−1.25 D</span>
        </div>
        <div
          className="absolute inset-0 overflow-hidden rounded-full bg-page shadow-[0_24px_50px_rgb(16_24_40/0.3)]"
        >
          {/* the page, magnified */}
          <div ref={innerRef} className="pointer-events-none absolute left-0 top-0 origin-top-left" style={{ opacity: 0 }} />
          {/* clear glass: a hint of blue coating, darker refracting edge, rim depth */}
          <div
            className="pointer-events-none absolute inset-0 rounded-full"
            style={{
              background:
                "radial-gradient(circle at 50% 50%, rgb(120 150 255 / 0.03) 0%, rgb(120 150 255 / 0.05) 58%, rgb(1 53 166 / 0.12) 80%, rgb(16 24 40 / 0.32) 100%)",
              boxShadow: "inset 0 0 0 2px rgb(255 255 255 / 0.55), inset 0 8px 16px rgb(16 24 40 / 0.22), inset 0 -6px 14px rgb(255 255 255 / 0.25)",
            }}
          />
          {/* reflections */}
          <div
            className="pointer-events-none absolute left-[14%] top-[9%] h-[30%] w-[52%] -rotate-[28deg] rounded-[50%] blur-[3px]"
            style={{ background: "linear-gradient(180deg, rgb(255 255 255 / 0.75) 0%, rgb(255 255 255 / 0.12) 70%, transparent 100%)" }}
          />
          <div className="pointer-events-none absolute bottom-[14%] right-[17%] size-[9%] rounded-full bg-white/60 blur-[2px]" />
        </div>
        <div className="pointer-events-none absolute inset-0 rounded-full border-[7px] border-ink shadow-[0_0_0_1.5px_rgb(255_255_255/0.35),inset_0_0_0_1px_rgb(255_255_255/0.18)]" />
      </div>
    </>
  );
}
