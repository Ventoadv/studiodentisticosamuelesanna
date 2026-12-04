import type { Metadata } from "next";
import { Quiz } from "@/components/Quiz";
import { SiteHeader, SiteFooter } from "@/components/Chrome";

export const metadata: Metadata = {
  title: "Test salute orale",
};

export default function TestSaluteOralePage() {
  return (
    <>
      <a className="skip-link" href="#test">Vai al test</a>
      <SiteHeader />
      <main id="test" className="page">
        <Quiz />
      </main>
      <SiteFooter />
    </>
  );
}
