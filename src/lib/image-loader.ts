// Static export: next/image doesn't resize, it only needs the right public path.
// On GitHub Pages the site lives under /<repo>, so local paths get that prefix.
const base = process.env.NEXT_PUBLIC_BASE_PATH || "";

export default function imageLoader({ src }: { src: string; width: number; quality?: number }) {
  return src.startsWith("/") ? `${base}${src}` : src;
}
