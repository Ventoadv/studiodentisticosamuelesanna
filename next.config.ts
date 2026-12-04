import type { NextConfig } from "next";

// Hosting su Vercel: la pagina del test è statica, la richiesta di
// appuntamento passa da una route serverless (app/api/richiesta-appuntamento).
const nextConfig: NextConfig = {
  trailingSlash: true,
  async redirects() {
    return [{ source: "/", destination: "/test-salute-orale/", permanent: false }];
  },
};

export default nextConfig;
