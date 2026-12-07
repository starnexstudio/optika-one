import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false,
  // lets a production build run next to the dev server without sharing .next
  distDir: process.env.NEXT_DIST_DIR || ".next",
  output: "export",
  // every page becomes folder/index.html, so any static host (Netlify, GitHub Pages, cPanel) serves it
  trailingSlash: true,
  // GitHub Pages serves the site under /<repo>; empty locally and on a custom domain
  basePath: process.env.NEXT_PUBLIC_BASE_PATH || "",
  images: { loader: "custom", loaderFile: "./src/lib/image-loader.ts" },
};

export default nextConfig;
