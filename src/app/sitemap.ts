import type { MetadataRoute } from "next";
import { PRODUCTS } from "@/lib/catalog";
import { abs } from "@/lib/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: abs("/"), changeFrequency: "weekly", priority: 1 },
    { url: abs("/koleksioni/"), changeFrequency: "weekly", priority: 0.9 },
    ...PRODUCTS.map((p) => ({ url: abs(`/koleksioni/${p.slug}/`), changeFrequency: "monthly" as const, priority: 0.7, images: [abs(p.img)] })),
  ];
}
