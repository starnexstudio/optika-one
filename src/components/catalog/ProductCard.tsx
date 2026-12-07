"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Heart } from "lucide-react";
import { SHAPES, eur, type Product } from "@/lib/catalog";
import { useFavorites } from "@/lib/favorites";

const BADGE: Record<NonNullable<Product["badge"]>, string> = {
  "E re": "bg-brand text-white",
  "Më e shitura": "bg-white text-ink ring-1 ring-inset ring-line",
  Ofertë: "bg-whatsapp text-ink",
};

export function FavButton({ slug, name, className = "" }: { slug: string; name: string; className?: string }) {
  const { has, toggle } = useFavorites();
  const on = has(slug);
  return (
    <button
      type="button"
      aria-pressed={on}
      aria-label={on ? `Hiqe ${name} nga të preferuarat` : `Ruaje ${name} te të preferuarat`}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggle(slug);
      }}
      className={`grid size-10 place-items-center rounded-full bg-white shadow-[0_4px_14px_rgb(16_24_40/0.1)] transition active:scale-90 ${className}`}
    >
      <Heart className={`size-[18px] transition ${on ? "scale-110 fill-brand text-brand" : "text-ink-2"}`} strokeWidth={2} />
    </button>
  );
}

export default function ProductCard({ p, priority = false }: { p: Product; priority?: boolean }) {
  // models photographed in every lens tint show the sun version on hover
  const alt = p.tints && p.kind === "optike" ? `/images/syze/${p.tints}_sun.webp` : null;
  return (
    <Link href={`/koleksioni/${p.slug}`} className="group block focus-visible:outline-none">
      <div className="relative aspect-[5/4] overflow-hidden rounded-[22px] bg-subtle transition duration-500 group-hover:bg-muted group-focus-visible:ring-2 group-focus-visible:ring-brand sm:rounded-[26px]">
        {p.badge && (
          <span className={`absolute left-3 top-3 z-10 rounded-full px-[10px] py-[5px] font-mono text-[10px] font-medium uppercase tracking-[0.12em] sm:left-4 sm:top-4 ${BADGE[p.badge]}`}>
            {p.badge}
          </span>
        )}
        <FavButton slug={p.slug} name={p.name} className="absolute right-3 top-3 z-10 !size-9 sm:right-4 sm:top-4 sm:!size-10" />
        <div className="absolute inset-x-[9%] inset-y-[18%] transition duration-700 ease-out group-hover:scale-[1.06]">
          <Image
            src={p.img}
            alt={`Syze ${p.kind === "dielli" ? "dielli" : "optike"} ${p.name}, ${SHAPES[p.shape].toLowerCase()}, ${p.material.toLowerCase()}`}
            fill
            sizes="(min-width:1024px) 380px, 46vw"
            className={`object-contain drop-shadow-[0_14px_18px_rgb(16_24_40/0.16)] transition-opacity duration-500 ${alt ? "group-hover:opacity-0" : ""}`}
            priority={priority}
          />
          {alt && <Image src={alt} alt="" fill sizes="(min-width:1024px) 380px, 46vw" className="object-contain opacity-0 drop-shadow-[0_14px_18px_rgb(16_24_40/0.16)] transition-opacity duration-500 group-hover:opacity-100" />}
        </div>
        <span className="absolute bottom-4 left-4 hidden translate-y-2 items-center gap-1 rounded-full bg-white px-3 py-[7px] text-[13px] font-medium text-ink opacity-0 shadow-[0_6px_16px_rgb(16_24_40/0.1)] transition duration-300 group-hover:translate-y-0 group-hover:opacity-100 lg:flex">
          {alt ? "Me lente dielli" : "Shiko modelin"} <ArrowUpRight className="size-3.5 text-brand" />
        </span>
      </div>
      <div className="mt-3 flex flex-col gap-1 px-1 sm:mt-4 sm:flex-row sm:items-start sm:justify-between sm:gap-3">
        <div className="min-w-0">
          <p className="font-display text-[15px] font-medium leading-tight sm:truncate sm:text-[18px]">{p.name}</p>
          <p className="mt-1 truncate text-[12px] text-ink-3 sm:text-[13.5px]">
            {SHAPES[p.shape]} · {p.material}
            <span className="max-sm:hidden"> · {p.size.join("–")}</span>
          </p>
        </div>
        <p className="shrink-0 font-display text-[15px] font-medium max-sm:order-first sm:text-right sm:text-[18px]">
          {p.oldPrice && <span className="mr-1.5 text-[12px] text-ink-3 line-through sm:text-[14px]">{eur(p.oldPrice)}</span>}
          {eur(p.price)}
        </p>
      </div>
      <div className="mt-2 flex items-center gap-[6px] px-1">
        {p.colors.map((c) => (
          <span key={c.name} title={c.name} className="size-3 rounded-full ring-1 ring-inset ring-black/10 sm:size-[14px]" style={{ background: c.hex }} />
        ))}
        <span className="ml-1 text-[12px] text-ink-3">{p.colors.length} ngjyra</span>
      </div>
    </Link>
  );
}
