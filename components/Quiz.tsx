"use client";

import { useEffect, useRef, useState } from "react";
import { QUESTIONS, type Option } from "@/lib/quiz";
import { STUDIO } from "@/lib/site";

type Answers = Record<string, string>;
type Stage = "intro" | number | "result";

const TOTAL = QUESTIONS.length;

export function Quiz() {
  const [stage, setStage] = useState<Stage>("intro");
  const [answers, setAnswers] = useState<Answers>({});
  const headingRef = useRef<HTMLHeadingElement>(null);
  const first = useRef(true);

  // A ogni cambio di passo il focus va sul titolo, così chi usa
  // tastiera o lettore di schermo sa dove si trova.
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    headingRef.current?.focus();
    headingRef.current?.scrollIntoView({ block: "center", behavior: "smooth" });
  }, [stage]);

  const restart = () => {
    setAnswers({});
    setStage("intro");
  };

  if (stage === "intro") return <Intro headingRef={headingRef} onStart={() => setStage(0)} />;
  if (stage === "result") return <Result headingRef={headingRef} answers={answers} onRestart={restart} />;

  const index = stage;
  const q = QUESTIONS[index];
  const selected = answers[q.id];

  const next = () => setStage(index + 1 < TOTAL ? index + 1 : "result");
  const back = () => setStage(index === 0 ? "intro" : index - 1);

  return (
    <section className="quiz-card" aria-labelledby="q-title">
      <Progress current={index + 1} />
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (selected) next();
        }}
      >
        <fieldset className="quiz-fieldset">
          <legend className="visually-hidden">{q.title}</legend>
          <p className="eyebrow">
            Domanda {index + 1} di {TOTAL}
          </p>
          <h1 id="q-title" ref={headingRef} tabIndex={-1} className="quiz-title">
            {q.title}
          </h1>
          <p className="quiz-hint">{q.hint}</p>

          <div className="options">
            {q.options.map((o, i) => (
              <label key={o.id} className="option" data-checked={selected === o.id || undefined}>
                <input
                  type="radio"
                  name={q.id}
                  value={o.id}
                  checked={selected === o.id}
                  onChange={() => setAnswers((a) => ({ ...a, [q.id]: o.id }))}
                />
                <span className="option__key" aria-hidden="true">
                  {String.fromCharCode(65 + i)}
                </span>
                <span className="option__label">{o.label}</span>
                <span className="option__check" aria-hidden="true" />
              </label>
            ))}
          </div>
        </fieldset>

        <div className="quiz-nav">
          <button type="button" className="btn btn-ghost" onClick={back}>
            Indietro
          </button>
          <button type="submit" className="btn btn-navy" disabled={!selected} aria-disabled={!selected}>
            {index + 1 < TOTAL ? "Avanti" : "Vedi il riepilogo"}
          </button>
        </div>
      </form>
    </section>
  );
}

function Progress({ current }: { current: number }) {
  return (
    <div className="progress">
      <div
        className="progress__bar"
        role="progressbar"
        aria-label="Avanzamento del test"
        aria-valuemin={0}
        aria-valuemax={TOTAL}
        aria-valuenow={current}
        aria-valuetext={`Domanda ${current} di ${TOTAL}`}
      >
        <span style={{ width: `${(current / TOTAL) * 100}%` }} />
      </div>
      <ol className="progress__steps" aria-hidden="true">
        {QUESTIONS.map((q, i) => (
          <li key={q.id} data-state={i + 1 < current ? "done" : i + 1 === current ? "current" : "todo"}>
            {i + 1}
          </li>
        ))}
      </ol>
    </div>
  );
}

type HeadingRef = React.RefObject<HTMLHeadingElement | null>;

function Intro({ headingRef, onStart }: { headingRef: HeadingRef; onStart: () => void }) {
  return (
    <section className="intro" aria-labelledby="intro-title">
      <p className="eyebrow eyebrow--gold">Test salute orale</p>
      <h1 id="intro-title" ref={headingRef} tabIndex={-1} className="intro__title">
        Quattro domande per conoscerti prima della visita
      </h1>
      <p className="intro__lead">
        Raccontaci cosa cerchi e chi vuoi accompagnare dal dentista. Alla fine trovi un riepilogo con i
        prossimi passi per prenotare la prima visita.
      </p>
      <ul className="intro__facts">
        <li>
          <strong>4</strong> domande
        </li>
        <li>
          <strong>1</strong> minuto circa
        </li>
        <li>Nessun dato inviato</li>
      </ul>
      <button type="button" className="btn btn-gold btn-lg" onClick={onStart}>
        Inizia il test
      </button>
      <p className="intro__note">Il test non è una diagnosi: solo una visita odontoiatrica può valutare il tuo caso.</p>
    </section>
  );
}

function Result({
  headingRef,
  answers,
  onRestart,
}: {
  headingRef: HeadingRef;
  answers: Answers;
  onRestart: () => void;
}) {
  const picked = QUESTIONS.map((q) => ({
    question: q,
    option: q.options.find((o) => o.id === answers[q.id]) as Option | undefined,
  }));
  const area = picked[0].option;
  const notes = picked.map((p) => p.option?.note).filter(Boolean) as string[];

  return (
    <section className="result" aria-labelledby="result-title">
      <div className="result__head">
        <p className="eyebrow eyebrow--gold">Il tuo riepilogo</p>
        <h1 id="result-title" ref={headingRef} tabIndex={-1} className="result__title">
          Grazie, ora sappiamo da dove partire
        </h1>
        <p className="result__lead">
          Ecco cosa ci hai raccontato e come possiamo accoglierti alla prima visita.
        </p>
      </div>

      <div className="result__grid">
        <div className="result__panel">
          <h2>Come ti accompagniamo</h2>
          <ul className="notes">
            {notes.map((n) => (
              <li key={n}>{n}</li>
            ))}
          </ul>
          {area?.link && (
            <p className="result__more">
              Approfondisci: <a href={area.link.href}>{area.link.label}</a>
            </p>
          )}
        </div>

        <div className="result__panel result__panel--answers">
          <h2>Le tue risposte</h2>
          <dl className="answers">
            {picked.map(({ question, option }) => (
              <div key={question.id}>
                <dt>{question.title}</dt>
                <dd>{option?.label ?? "Nessuna risposta"}</dd>
              </div>
            ))}
          </dl>
          <button type="button" className="link-button" onClick={onRestart}>
            Rifai il test
          </button>
        </div>
      </div>

      <div className="cta">
        <div>
          <h2>Prenota la tua prima visita</h2>
          <p>
            Chiamaci o scrivici dalla pagina contatti. {STUDIO.hours}.
          </p>
        </div>
        <div className="cta__buttons">
          <a className="btn btn-gold" href={STUDIO.contactsUrl}>
            Prenota la prima visita
          </a>
          <a className="btn btn-ghost-light" href={STUDIO.phoneHref}>
            Chiama {STUDIO.phoneDisplay}
          </a>
        </div>
      </div>
    </section>
  );
}
