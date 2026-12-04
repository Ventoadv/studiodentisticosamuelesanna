import type { Metadata, Viewport } from "next";
import { Jost, Open_Sans } from "next/font/google";
import "./globals.css";

const jost = Jost({ subsets: ["latin"], weight: ["300", "400", "500", "600"], variable: "--font-jost", display: "swap" });
const openSans = Open_Sans({ subsets: ["latin"], weight: ["300", "400"], variable: "--font-open-sans", display: "swap" });

export const metadata: Metadata = {
  title: {
    default: "Test salute orale | Studio Dentistico Dott. Samuele Sanna",
    template: "%s | Studio Dentistico Dott. Samuele Sanna",
  },
  description:
    "Quattro domande per raccontarci cosa cerchi e prepararti alla prima visita allo Studio Dentistico Dott. Samuele Sanna di Oristano.",
  // Anteprima: resta fuori dai motori di ricerca finché non è pubblicata sul dominio definitivo.
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: "#0A1C3E" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="it" className={`${jost.variable} ${openSans.variable}`}>
      <body>{children}</body>
    </html>
  );
}
