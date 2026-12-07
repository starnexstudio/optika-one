import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import Catalog from "@/components/catalog/Catalog";
import Header from "@/components/Header";
import Visit from "@/components/Visit";
import { PRODUCTS } from "@/lib/catalog";
import JsonLd from "@/components/seo/JsonLd";
import { abs, breadcrumbLd, pageMeta } from "@/lib/site";

const from = Math.min(...PRODUCTS.map((p) => p.price));

export const metadata: Metadata = pageMeta({
  title: "Syze optike dhe syze dielli në Tiranë — Koleksioni",
  description: `${PRODUCTS.length} modele syzesh optike dhe dielli, nga €${from}: pilot, katrore, rrumbullakë, cat-eye. Shiko çmimet dhe provoji falas në dyqan, Rr. Myslym Shyri 24, Tiranë.`,
  path: "/koleksioni/",
});

export default function Koleksioni() {
  return (
    <>
      <JsonLd
        data={[
          {
            "@context": "https://schema.org",
            "@type": "CollectionPage",
            name: "Koleksioni i syzeve",
            url: abs("/koleksioni/"),
            inLanguage: "sq",
            mainEntity: {
              "@type": "ItemList",
              numberOfItems: PRODUCTS.length,
              itemListElement: PRODUCTS.map((p, i) => ({ "@type": "ListItem", position: i + 1, url: abs(`/koleksioni/${p.slug}/`), name: p.name })),
            },
          },
          breadcrumbLd([
            ["Kreu", "/"],
            ["Koleksioni", "/koleksioni/"],
          ]),
        ]}
      />
      <Header />
      <main className="pt-[64px] lg:pt-[76px]">
        <section className="mx-auto max-w-[1440px] px-5 pb-20 pt-8 lg:px-16 lg:pb-28 lg:pt-12">
          <nav aria-label="Ku ndodhesh" className="overline flex items-center gap-2 text-ink-3">
            <Link href="/" className="transition hover:text-ink">
              Kreu
            </Link>
            <span>/</span>
            <span className="text-ink">Koleksioni</span>
          </nav>

          <div className="mt-6 flex flex-col justify-between gap-6 lg:mt-8 lg:flex-row lg:items-end">
            <h1 className="font-display text-[52px] font-semibold leading-[0.95] tracking-[-0.04em] sm:text-[72px] lg:text-[104px]">Koleksioni</h1>
            <div className="max-w-[420px] lg:pb-3">
              <p className="text-[16px] leading-[1.5] text-ink-2 lg:text-[18px]">
                {PRODUCTS.length} modele që i ke në dyqan, nga {`€${from}`}. Provoji falas, pa detyrim blerjeje. Kontrolli i shikimit është falas me çdo palë.
              </p>
            </div>
          </div>

          <div className="mt-8 lg:mt-12">
            <Suspense>
              <Catalog />
            </Suspense>
          </div>
        </section>
      </main>
      <Visit />
    </>
  );
}
