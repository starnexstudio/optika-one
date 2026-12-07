import type { Metadata } from "next";
import { CONTACT } from "./data";

// One place for everything search engines and link previews read.
export const SITE = {
  name: "Optika One",
  // the live address of the site, without a trailing slash (GitHub Pages now; the shop's own domain later)
  url: (process.env.NEXT_PUBLIC_SITE_URL || "https://starnexstudio.github.io/optika-one").replace(/\/$/, ""),
  // the demo stays out of search results; on the shop's own domain set NEXT_PUBLIC_INDEXABLE=1
  indexable: process.env.NEXT_PUBLIC_INDEXABLE === "1",
  locale: "sq_AL",
  title: "Optika One — Syze optike, syze dielli dhe kontroll shikimi në Tiranë",
  description:
    "Optikë në qendër të Tiranës: syze optike dhe syze dielli nga €75, kontroll shikimi me optometrist të licencuar dhe syze gati për 48 orë. Zgjidh online, provoji në dyqan.",
  ogImage: "/og.jpg",
};

/** absolute URL for a path inside the site ("/koleksioni/" → https://…/optika-one/koleksioni/) */
export const abs = (path: string) => `${SITE.url}${path.startsWith("/") ? path : `/${path}`}`;

/** title, description, canonical and link preview for one page */
export function pageMeta({
  title,
  description,
  path,
  image,
  imageAlt,
}: {
  title?: string;
  description: string;
  path: string;
  image?: string;
  imageAlt?: string;
}): Metadata {
  const url = abs(path);
  const img = { url: abs(image ?? SITE.ogImage), alt: imageAlt ?? SITE.title, ...(image ? {} : { width: 1200, height: 630 }) };
  const full = title ? `${title} | ${SITE.name}` : SITE.title;
  return {
    ...(title ? { title } : {}),
    description,
    alternates: { canonical: url },
    openGraph: { type: "website", locale: SITE.locale, siteName: SITE.name, url, title: full, description, images: [img] },
    twitter: { card: "summary_large_image", title: full, description, images: [img.url] },
  };
}

/** the shop itself, as schema.org sees it (referenced by products as the seller) */
export const OPTICIAN_ID = abs("/#optika");
export function opticianLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Optician",
    "@id": OPTICIAN_ID,
    name: SITE.name,
    url: abs("/"),
    image: abs(SITE.ogImage),
    logo: abs("/icon.png"),
    description: SITE.description,
    telephone: CONTACT.phoneHref,
    email: CONTACT.email,
    priceRange: "€€",
    currenciesAccepted: "EUR, ALL",
    address: {
      "@type": "PostalAddress",
      streetAddress: CONTACT.street,
      addressLocality: "Tiranë",
      postalCode: "1001",
      addressCountry: "AL",
    },
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
        opens: "09:00",
        closes: "20:00",
      },
    ],
    areaServed: { "@type": "City", name: "Tiranë" },
  };
}

export function breadcrumbLd(items: [name: string, path: string][]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: abs(path) })),
  };
}
