import type { Metadata } from "next";
import { ImplantQuiz } from "@/components/ImplantQuiz";
import { SiteHeader, SiteFooter } from "@/components/Chrome";
import "./implantologia.css";

export const metadata: Metadata = {
  title: "Valutazione implantologia",
  description:
    "Sei domande per capire da dove partire con l’implantologia e richiedere la prima visita allo Studio Dentistico Dott. Samuele Sanna di Oristano.",
};

const FACTS = [
  { k: "Prima visita", v: "Valutazione clinica e piano di cura scritto" },
  { k: "Diagnosi", v: "Pianificazione digitale 3D" },
  { k: "Anestesia", v: "Locale, con protocolli di comfort" },
];

export default function ImplantologiaLanding() {
  return (
    <>
      <a className="skip-link" href="#valutazione">Vai alla valutazione</a>
      <SiteHeader />
      <main className="lp">
        <section className="lp-hero" aria-labelledby="lp-title">
          <div className="container lp-hero__inner">
            <div className="lp-hero__copy">
              <p className="lp-eyebrow">Implantologia e chirurgia avanzata · Oristano</p>
              <h1 id="lp-title" className="lp-hero__title">
                Tornare a masticare <em>con stabilità</em>
              </h1>
              <p className="lp-hero__lead">
                Quando manca uno o più denti, un impianto può sostituire la radice e sostenere un dente fisso. Rispondi a
                sei domande: ci aiuti a preparare la tua prima visita e ti ricontattiamo noi.
              </p>
              <dl className="lp-facts">
                {FACTS.map((f) => (
                  <div key={f.k}>
                    <dt>{f.k}</dt>
                    <dd>{f.v}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <div className="lp-hero__quiz" id="valutazione">
              <ImplantQuiz />
              <p className="lp-hero__note">
                La valutazione non è una diagnosi: solo una visita odontoiatrica può valutare il tuo caso.
              </p>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter note="La valutazione ha solo scopo informativo e non sostituisce una visita odontoiatrica. Le risposte arrivano allo studio solo se invii la richiesta." />
    </>
  );
}
