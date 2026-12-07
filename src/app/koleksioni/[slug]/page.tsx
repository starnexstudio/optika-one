import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight } from "lucide-react";
import Header from "@/components/Header";
import Visit from "@/components/Visit";
import ProductCard from "@/components/catalog/ProductCard";
import ProductView from "@/components/catalog/ProductView";
import { PRODUCTS, SHAPES, bySlug, eur } from "@/lib/catalog";
import JsonLd from "@/components/seo/JsonLd";
import { OPTICIAN_ID, SITE, abs, breadcrumbLd, pageMeta } from "@/lib/site";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export function generateStaticParams() {
  return PRODUCTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = bySlug((await params).slug);
  if (!p) return {};
  return pageMeta({
    title: `${p.name} — syze ${p.kind === "dielli" ? "dielli" : "optike"} ${SHAPES[p.shape].toLowerCase()}, ${eur(p.price)}`,
    description: `${p.blurb} ${SHAPES[p.shape]}, ${p.material.toLowerCase()}, ${p.size.join("–")} mm. ${eur(p.price)}, provë falas në dyqan, Rr. Myslym Shyri 24, Tiranë.`,
    path: `/koleksioni/${p.slug}/`,
    image: p.img,
    imageAlt: `Syze ${p.kind === "dielli" ? "dielli" : "optike"} ${p.name}`,
  });
}

const STEPS = [
  ["01", "Zgjidh online", "Shëno modelet që të pëlqejnë dhe na i dërgo në WhatsApp."],
  ["02", "Provoji në dyqan", "T'i kemi gati në tavolinë. Bëjmë edhe kontrollin e shikimit, falas."],
  ["03", "Merri pas 48 orësh", "Lentet priten këtu. Të shkruajmë sapo syzet janë gati."],
];

export default async function ProductPage({ params }: Props) {
  const p = bySlug((await params).slug);
  if (!p) notFound();

  // same kind first, then the closest price
  const related = PRODUCTS.filter((o) => o.slug !== p.slug)
    .sort((a, b) => Number(b.kind === p.kind) - Number(a.kind === p.kind) || Math.abs(a.price - p.price) - Math.abs(b.price - p.price))
    .slice(0, 4);

  return (
    <>
      <JsonLd
        data={[
          {
            "@context": "https://schema.org",
            "@type": "Product",
            name: p.name,
            sku: p.code,
            mpn: p.code,
            description: p.blurb,
            image: [abs(p.img), ...(p.life ? [abs(p.life.img)] : [])],
            url: abs(`/koleksioni/${p.slug}/`),
            brand: { "@type": "Brand", name: SITE.name },
            category: p.kind === "dielli" ? "Syze dielli" : "Syze optike",
            material: p.material,
            color: p.colors.map((c) => c.name).join(", "),
            offers: {
              "@type": "Offer",
              url: abs(`/koleksioni/${p.slug}/`),
              priceCurrency: "EUR",
              price: p.price.toFixed(2),
              availability: "https://schema.org/InStoreOnly",
              itemCondition: "https://schema.org/NewCondition",
              seller: { "@id": OPTICIAN_ID },
            },
          },
          breadcrumbLd([
            ["Kreu", "/"],
            ["Koleksioni", "/koleksioni/"],
            [p.name, `/koleksioni/${p.slug}/`],
          ]),
        ]}
      />
      <Header />
      <main className="pt-[64px] pb-24 lg:pb-0 lg:pt-[76px]">
        <section className="mx-auto max-w-[1440px] px-5 pb-16 pt-6 lg:px-16 lg:pb-24 lg:pt-10">
          <nav aria-label="Ku ndodhesh" className="overline flex items-center gap-2 text-ink-3">
            <Link href="/" className="transition hover:text-ink">
              Kreu
            </Link>
            <span>/</span>
            <Link href="/koleksioni" className="transition hover:text-ink">
              Koleksioni
            </Link>
            <span>/</span>
            <span className="truncate text-ink">{p.name}</span>
          </nav>
          <div className="mt-6 lg:mt-8">
            <ProductView p={p} />
          </div>
        </section>

        {/* how it works */}
        <section className="bg-inverse text-white">
          <div className="mx-auto grid max-w-[1440px] gap-8 px-5 py-14 lg:grid-cols-[360px_1fr] lg:gap-16 lg:px-16 lg:py-20">
            <h2 className="font-display text-[34px] font-semibold leading-[1.05] tracking-[-0.03em] lg:text-[44px]">
              Nga ekrani
              <br />
              në fytyrë.
            </h2>
            <ol className="grid gap-6 sm:grid-cols-3 sm:gap-8">
              {STEPS.map(([n, t, d]) => (
                <li key={n} className="border-t border-white/15 pt-5">
                  <span className="font-mono text-[12px] tracking-[0.18em] text-white/50">{n}</span>
                  <p className="mt-3 font-display text-[20px] font-medium">{t}</p>
                  <p className="mt-2 text-[14.5px] leading-[1.55] text-white/65">{d}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* related */}
        <section className="mx-auto max-w-[1440px] px-5 py-16 lg:px-16 lg:py-24">
          <div className="flex items-end justify-between gap-6">
            <h2 className="font-display text-[30px] font-semibold tracking-[-0.03em] lg:text-[40px]">Mund të të pëlqejnë edhe</h2>
            <Link href="/koleksioni" className="group hidden items-center gap-2 text-[15px] font-medium text-brand sm:flex">
              Gjithë koleksioni <ArrowRight className="size-4 transition group-hover:translate-x-1" />
            </Link>
          </div>
          <div className="mt-8 grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 lg:grid-cols-4 lg:gap-x-6">
            {related.map((r) => (
              <ProductCard key={r.slug} p={r} />
            ))}
          </div>
          <Link href="/koleksioni" className="mt-10 flex h-12 items-center justify-center rounded-[14px] text-[15px] font-semibold ring-1 ring-inset ring-line-strong sm:hidden">
            Gjithë koleksioni
          </Link>
        </section>
      </main>
      <Visit />
    </>
  );
}
