"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { Search, X } from "lucide-react";

const Z = 2.4;

/** The product photo with the shop's lens: hover (or tap on a phone) to read the details up close. */
export default function Magnifier({ src, alt, priority = false }: { src: string; alt: string; priority?: boolean }) {
  const stage = useRef<HTMLDivElement>(null);
  const img = useRef<HTMLImageElement>(null);
  const [lens, setLens] = useState<{ x: number; y: number; bg: string; size: string; d: number } | null>(null);
  const [touchMode, setTouchMode] = useState(false);

  const place = (clientX: number, clientY: number) => {
    const s = stage.current;
    const el = img.current;
    if (!s || !el || !el.naturalWidth) return;
    const sr = s.getBoundingClientRect();
    const br = el.getBoundingClientRect();
    // the photo is object-contain: find the part of the box it really covers
    const k = Math.min(br.width / el.naturalWidth, br.height / el.naturalHeight);
    const rw = el.naturalWidth * k;
    const rh = el.naturalHeight * k;
    const rx = br.left + (br.width - rw) / 2;
    const ry = br.top + (br.height - rh) / 2;
    const d = sr.width < 520 ? 140 : 190;
    const x = clientX - sr.left;
    const y = clientY - sr.top;
    setLens({
      x,
      y,
      d,
      size: `${rw * Z}px ${rh * Z}px`,
      bg: `${-((clientX - rx) * Z - d / 2)}px ${-((clientY - ry) * Z - d / 2)}px`,
    });
  };

  return (
    <div
      ref={stage}
      className={`relative h-full w-full select-none ${touchMode ? "touch-none" : ""} ${lens ? "cursor-none" : "cursor-zoom-in"}`}
      onPointerMove={(e) => (e.pointerType === "mouse" || touchMode) && place(e.clientX, e.clientY)}
      onPointerLeave={(e) => e.pointerType === "mouse" && setLens(null)}
      onPointerDown={(e) => {
        if (e.pointerType === "mouse") return;
        if (!touchMode) {
          setTouchMode(true);
          place(e.clientX, e.clientY);
        }
      }}
    >
      <div className="absolute inset-x-[8%] inset-y-[14%]">
        <Image ref={img} src={src} alt={alt} fill sizes="(min-width:1024px) 720px, 92vw" priority={priority} className="object-contain drop-shadow-[0_22px_26px_rgb(16_24_40/0.18)]" draggable={false} />
      </div>

      {lens && (
        <div
          aria-hidden
          className="pointer-events-none absolute z-20 rounded-full border-[6px] border-ink bg-subtle shadow-[0_24px_50px_rgb(16_24_40/0.28),inset_0_0_0_1px_rgb(255_255_255/0.4)]"
          style={{
            width: lens.d,
            height: lens.d,
            left: lens.x - lens.d / 2,
            top: lens.y - lens.d / 2,
            backgroundImage: `url(${img.current?.currentSrc || (process.env.NEXT_PUBLIC_BASE_PATH || "") + src})`,
            backgroundRepeat: "no-repeat",
            backgroundSize: lens.size,
            backgroundPosition: lens.bg,
          }}
        >
          {/* handle, same as the lens on the home page */}
          <span
            className="absolute left-1/2 top-1/2 h-[22px] w-[64px] rounded-[9px] bg-ink"
            style={{ transformOrigin: "0 50%", transform: `translateY(-50%) rotate(45deg) translateX(${lens.d / 2 - 4}px)` }}
          />
          <span className="absolute left-[16%] top-[10%] h-[30%] w-[48%] -rotate-[26deg] rounded-[50%] bg-white/40 blur-[6px]" />
        </div>
      )}

      {touchMode ? (
        <button
          onClick={(e) => {
            e.stopPropagation();
            setTouchMode(false);
            setLens(null);
          }}
          className="absolute bottom-3 left-1/2 z-30 flex -translate-x-1/2 items-center gap-2 rounded-full bg-ink px-4 py-2 text-[13px] font-medium text-white"
        >
          <X className="size-4" /> Mbyll lupën
        </button>
      ) : (
        <span className="pointer-events-none absolute bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-full bg-white/90 px-3 py-[7px] text-[12.5px] font-medium text-ink-2 shadow-[0_4px_14px_rgb(16_24_40/0.08)] backdrop-blur lg:bottom-5">
          <Search className="size-3.5 text-brand" />
          <span className="lg:hidden">Prek për ta parë me lupë</span>
          <span className="hidden lg:inline">Kalo me kursor për detajet</span>
        </span>
      )}
    </div>
  );
}
