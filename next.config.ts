import type { NextConfig } from "next";

// Export statico: la cartella out/ si può pubblicare su qualsiasi hosting
// (Vercel, Netlify, una sottocartella del server WordPress).
// NEXT_PUBLIC_BASE_PATH serve solo se la pagina vive in una sottocartella;
// su Vercel resta vuoto.
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  basePath,
  images: { unoptimized: true },
};

export default nextConfig;
