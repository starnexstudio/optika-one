import type { MetadataRoute } from "next";
import { SITE, abs } from "@/lib/site";

export const dynamic = "force-static";

// Crawling stays open either way: a page has to be crawled for its noindex tag to be seen.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    ...(SITE.indexable ? { sitemap: abs("/sitemap.xml"), host: SITE.url } : {}),
  };
}
