import type { Metadata } from "next";
import { ImplantQuiz } from "@/components/ImplantQuiz";
import { SiteHeader, SiteFooter } from "@/components/Chrome";
import { COMFORT, JOURNEY, SOLUTIONS } from "@/lib/quiz-implantologia";
import { STUDIO } from "@/lib/site";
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

        <section className="lp-section" aria-labelledby="sol-title">
          <div className="container">
            <div className="lp-head">
              <p className="lp-eyebrow lp-eyebrow--dark">Le soluzioni, caso per caso</p>
              <h2 id="sol-title">Ogni bocca è diversa</h2>
              <p>Queste sono le soluzioni più comuni: alla visita ti diciamo quale è adatta a te e perché.</p>
            </div>
            <ol className="lp-solutions">
              {SOLUTIONS.map((s) => (
                <li key={s.n}>
                  <span className="lp-solutions__n" aria-hidden="true">{s.n}</span>
                  <h3>{s.title}</h3>
                  <p className="lp-solutions__when">{s.when}</p>
                  <p>{s.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="lp-section lp-section--sand" aria-labelledby="path-title">
          <div className="container">
            <div className="lp-head">
              <p className="lp-eyebrow lp-eyebrow--dark">Il percorso, passo dopo passo</p>
              <h2 id="path-title">Sai sempre a che punto sei</h2>
              <p>I tempi indicati sono indicativi e cambiano da persona a persona.</p>
            </div>
            <ol className="lp-journey">
              {JOURNEY.map((j, i) => (
                <li key={j.title}>
                  <span className="lp-journey__dot" aria-hidden="true">{i + 1}</span>
                  <p className="lp-journey__when">{j.when}</p>
                  <h3>{j.title}</h3>
                  <p>{j.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="lp-calm" aria-labelledby="calm-title">
          <div className="container lp-calm__inner">
            <div>
              <p className="lp-eyebrow">Dolore e ansia</p>
              <h2 id="calm-title">La parola “chirurgia” spaventa. Ne parliamo prima.</h2>
              <p className="lp-calm__lead">
                È normale avere qualche timore. Per questo il giorno dell’intervento non è una sorpresa: sai già quanto
                dura, cosa sentirai e cosa fare a casa.
              </p>
            </div>
            <ul className="lp-calm__list">
              {COMFORT.map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ul>
          </div>
        </section>

        <section className="lp-cta" aria-labelledby="cta-title">
          <div className="container lp-cta__inner">
            <h2 id="cta-title">Da dove partire? Dalle tue risposte.</h2>
            <div className="lp-cta__actions">
              <a className="btn btn-navy btn-lg" href="#valutazione">Inizia la valutazione</a>
              <a className="btn btn-ghost btn-lg" href={STUDIO.phoneHref}>Chiama {STUDIO.phoneDisplay}</a>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter note="La valutazione ha solo scopo informativo e non sostituisce una visita odontoiatrica. Le risposte arrivano allo studio solo se invii la richiesta." />
    </>
  );
}
