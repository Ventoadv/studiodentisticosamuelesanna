import type { NextConfig } from "next";

// Export statico: la cartella out/ si può pubblicare su qualsiasi hosting
// (GitHub Pages, Netlify, Vercel, una sottocartella del server WordPress).
// Su GitHub Pages il sito vive in /studiodentisticosamuelesanna: il workflow
// imposta NEXT_PUBLIC_BASE_PATH. In locale resta vuoto.
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  basePath,
  images: { unoptimized: true },
};

export default nextConfig;
