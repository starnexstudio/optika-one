import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { PRODUCTS, bySlug, eur } from "@/lib/catalog";
import ProductCard from "./catalog/ProductCard";
import { Button, Reveal, SectionHead } from "./ui";

// the shop comes first on the home page: categories, then the models people ask for most
const PICKS = [
  "pilot-titan",
  "katrore-acetat",
  "cat-eye-havana",
  "rrumbullake-ari",
  "browline-klasike",
  "panto-mjalte",
  "dielli-katrore",
  "pilot-dielli",
];

const optike = PRODUCTS.filter((p) => p.kind === "optike");
const dielli = PRODUCTS.filter((p) => p.kind === "dielli");
const from = (l: typeof PRODUCTS) => Math.min(...l.map((p) => p.price));

const CATS = [
  {
    href: "/koleksioni?lloji=optike",
    title: "Syze optike",
    meta: `${optike.length} modele · nga ${eur(from(optike))}`,
    img: "/images/hero/panto.webp",
    alt: "Syze optike panto me kornizë mjalti",
  },
  {
    href: "/koleksioni?lloji=dielli",
    title: "Syze dielli",
    meta: `${dielli.length} modele · edhe me numër`,
    img: "/images/hero/sun.webp",
    alt: "Syze dielli katrore ngjyrë ulli me lente gradient",
  },
];

export default function Shop() {
  const picks = PICKS.map(bySlug).filter((p) => !!p);
  return (
    <section id="koleksioni" className="section mx-auto max-w-[1440px] !min-h-0">
      <SectionHead index="02" label="Dyqani" right={`${PRODUCTS.length} modele  ·  Provë falas në dyqan`} />

      <div className="mt-6 flex flex-col justify-between gap-5 lg:mt-8 lg:flex-row lg:items-end">
        <Reveal>
          <h2 className="font-display text-[40px] font-semibold leading-[1] tracking-[-0.035em] lg:text-[64px]">
            Zgjidh online,
            <br />
            provoji në dyqan.
          </h2>
        </Reveal>
        <Reveal delay={0.1} className="max-w-[420px]">
          <p className="text-[16px] leading-[1.6] text-ink-2">
            Çdo model ka çmimin, përmasat dhe ngjyrat. Rezervo provën me një mesazh dhe e gjen gati kur vjen, me optometristin pranë.
          </p>
        </Reveal>
      </div>

      {/* categories */}
      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:mt-12 lg:grid-cols-3 lg:gap-6">
        {CATS.map((c, i) => (
          <Reveal key={c.href} delay={0.05 * i}>
            <Link
              href={c.href}
              className="group relative flex h-[200px] items-end overflow-hidden rounded-[22px] bg-subtle p-6 transition duration-500 hover:bg-muted sm:rounded-[26px] lg:h-[240px] lg:p-7"
            >
              <Image
                src={c.img}
                alt={c.alt}
                width={800}
                height={400}
                sizes="(min-width:1024px) 420px, 90vw"
                {...(i === 0 ? { "data-fly-target": "" } : {})}
                className="absolute right-[-4%] top-[6%] w-[60%] max-w-[360px] sm:top-[12%] sm:w-[70%] lg:right-[-6%] lg:top-[14%] lg:w-[72%] drop-shadow-[0_18px_22px_rgb(16_24_40/0.16)] transition duration-700 group-hover:-translate-y-1 group-hover:scale-[1.03]"
              />
              <span className="relative">
                <span className="block font-display text-[26px] font-semibold tracking-[-0.02em] lg:text-[30px]">{c.title}</span>
                <span className="mt-1 block text-[14px] text-ink-3">{c.meta}</span>
              </span>
              <span className="absolute bottom-6 right-6 grid size-10 lg:bottom-7 lg:right-7 place-items-center rounded-full bg-white text-ink shadow-[0_4px_14px_rgb(16_24_40/0.1)] transition group-hover:bg-brand group-hover:text-white">
                <ArrowUpRight className="size-[18px]" />
              </span>
            </Link>
          </Reveal>
        ))}
        <Reveal delay={0.1} className="sm:col-span-2 lg:col-span-1">
          <Link
            href="/#gjej-kornizen"
            className="group relative flex h-[200px] flex-col justify-between overflow-hidden rounded-[22px] bg-inverse p-6 text-white sm:rounded-[26px] lg:h-[240px] lg:p-7"
          >
            <span className="overline text-white/55">Nuk e di cila të shkon?</span>
            <span>
              <span className="block font-display text-[26px] font-semibold leading-[1.1] tracking-[-0.02em] lg:text-[30px]">
                Gjej kornizën sipas formës së fytyrës
              </span>
              <span className="mt-3 flex items-center gap-2 text-[14px] text-white/70 transition group-hover:text-white">
                4 forma, sugjerime nga optometristi <ArrowRight className="size-4 transition group-hover:translate-x-1" />
              </span>
            </span>
          </Link>
        </Reveal>
      </div>

      {/* most requested models */}
      <div className="mt-14 flex items-end justify-between gap-4 lg:mt-20">
        <h3 className="font-display text-[24px] font-semibold tracking-[-0.02em] lg:text-[30px]">Më të kërkuarat</h3>
        <Link href="/koleksioni" className="group hidden items-center gap-2 text-[15px] font-medium text-brand sm:flex">
          Të gjitha modelet <ArrowRight className="size-4 transition group-hover:translate-x-1" />
        </Link>
      </div>
      <div id="dyqani-modelet" className="mt-6 grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 lg:mt-8 lg:grid-cols-4 lg:gap-x-6 lg:gap-y-12">
        {picks.map((p) => (
          <ProductCard key={p!.slug} p={p!} />
        ))}
      </div>
      <div className="mt-10 flex justify-center lg:mt-14">
        <Button href="/koleksioni" variant="secondary">
          Shiko të {PRODUCTS.length} modelet
        </Button>
      </div>
    </section>
  );
}
