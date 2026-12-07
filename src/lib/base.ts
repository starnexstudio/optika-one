// Prefix for plain <a> links to own pages (next/link adds basePath by itself).
export const BASE = process.env.NEXT_PUBLIC_BASE_PATH || "";
export const withBase = (href: string) => (href.startsWith("/") ? `${BASE}${href}` : href);
