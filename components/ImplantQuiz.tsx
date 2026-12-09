"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { IMPLANT_QUESTIONS, notesFor, summarize, type ImplantAnswers } from "@/lib/quiz-implantologia";
import { STUDIO } from "@/lib/site";

// Quiz a un passo per schermata: 6 domande a scelta, poi nome e recapiti.
// Clic o tasto rapido (A, B, C… / S, N) scelgono e vanno avanti da soli;
// con le frecce si sceglie senza avanzare e si conferma con Invio.

const CHOICES = IMPLANT_QUESTIONS.length;
const NAME_STEP = CHOICES;
const CONTACT_STEP = CHOICES + 1;
const TOTAL = CHOICES + 2;
const ADVANCE_MS = 320;

type Status = { kind: "idle" | "sending" | "sent" } | { kind: "error"; message: string };

export function ImplantQuiz() {
  const [step, setStep] = useState(0);
  const [dir, setDir] = useState<"fwd" | "back">("fwd");
  const [answers, setAnswers] = useState<ImplantAnswers>({});
  const [nome, setNome] = useState("");
  const [cognome, setCognome] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const headingRef = useRef<HTMLHeadingElement>(null);
  const timer = useRef<number | undefined>(undefined);
  const mounted = useRef(false);

  const go = useCallback((to: number) => {
    window.clearTimeout(timer.current);
    setDir(to > step ? "fwd" : "back");
    setStep(to);
  }, [step]);

  // A ogni cambio di passo il focus va sul titolo (tastiera e lettori di schermo).
  useEffect(() => {
    if (!mounted.current) {
      mounted.current = true;
      return;
    }
    headingRef.current?.focus({ preventScroll: true });
  }, [step, status.kind]);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const choose = useCallback(
    (qid: string, oid: string, advance: boolean) => {
      setAnswers((a) => ({ ...a, [qid]: oid }));
      if (advance) {
        window.clearTimeout(timer.current);
        timer.current = window.setTimeout(() => {
          setDir("fwd");
          setStep((s) => s + 1);
        }, ADVANCE_MS);
      }
    },
    [],
  );

  // Tasti rapidi sulle domande a scelta.
  useEffect(() => {
    if (step >= CHOICES) return;
    const q = IMPLANT_QUESTIONS[step];
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const t = e.target as HTMLElement;
      if (t.tagName === "INPUT" && (t as HTMLInputElement).type !== "radio") return;
      const opt = q.options.find((o) => o.key.toLowerCase() === e.key.toLowerCase());
      if (opt) {
        e.preventDefault();
        choose(q.id, opt.id, true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [step, choose]);

  if (status.kind === "sent") {
    return <Done headingRef={headingRef} nome={nome} answers={answers} />;
  }

  const progress = Math.min(step + 1, TOTAL);

  return (
    <div className="iq" data-dir={dir}>
      <div className="iq__top">
        <p className="iq__count" aria-hidden="true">
          <span>{String(progress).padStart(2, "0")}</span> / {String(TOTAL).padStart(2, "0")}
        </p>
        <div
          className="iq__bar"
          role="progressbar"
          aria-label="Avanzamento della valutazione"
          aria-valuemin={0}
          aria-valuemax={TOTAL}
          aria-valuenow={progress}
          aria-valuetext={`Passo ${progress} di ${TOTAL}`}
        >
          <span style={{ width: `${(progress / TOTAL) * 100}%` }} />
        </div>
      </div>

      {step < CHOICES && (
        <ChoiceScreen
          key={step}
          index={step}
          headingRef={headingRef}
          selected={answers[IMPLANT_QUESTIONS[step].id]}
          onChoose={choose}
          onBack={step > 0 ? () => go(step - 1) : undefined}
          onNext={() => go(step + 1)}
        />
      )}

      {step === NAME_STEP && (
        <form
          key="nome"
          className="iq__screen"
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            const next: Record<string, string> = {};
            if (!nome.trim()) next.nome = "Inserisci il nome.";
            if (!cognome.trim()) next.cognome = "Inserisci il cognome.";
            setErrors(next);
            if (Object.keys(next).length) {
              e.currentTarget.querySelector<HTMLInputElement>(`[name="${Object.keys(next)[0]}"]`)?.focus();
              return;
            }
            go(CONTACT_STEP);
          }}
        >
          <p className="iq__eyebrow">Quasi fatto</p>
          <h2 ref={headingRef} tabIndex={-1} className="iq__title">Come ti chiami?</h2>
          <p className="iq__hint">Così sappiamo come rivolgerci a te quando ti ricontattiamo.</p>
          <div className="iq__fields">
            <Field label="Nome" name="nome" value={nome} onChange={setNome} autoComplete="given-name" error={errors.nome} />
            <Field label="Cognome" name="cognome" value={cognome} onChange={setCognome} autoComplete="family-name" error={errors.cognome} />
          </div>
          <Nav onBack={() => go(CHOICES - 1)} nextLabel="Continua" />
        </form>
      )}

      {step === CONTACT_STEP && (
        <ContactScreen
          headingRef={headingRef}
          nome={nome}
          cognome={cognome}
          answers={answers}
          status={status}
          setStatus={setStatus}
          onBack={() => go(NAME_STEP)}
        />
      )}
    </div>
  );
}

type HeadingRef = React.RefObject<HTMLHeadingElement | null>;

function ChoiceScreen({
  index,
  headingRef,
  selected,
  onChoose,
  onBack,
  onNext,
}: {
  index: number;
  headingRef: HeadingRef;
  selected?: string;
  onChoose: (qid: string, oid: string, advance: boolean) => void;
  onBack?: () => void;
  onNext: () => void;
}) {
  const q = IMPLANT_QUESTIONS[index];
  return (
    <form
      className="iq__screen"
      onSubmit={(e) => {
        e.preventDefault();
        if (selected) onNext();
      }}
    >
      <fieldset className="iq__fieldset">
        <legend className="visually-hidden">{q.title}</legend>
        <p className="iq__eyebrow">Domanda {index + 1} di {CHOICES}</p>
        <h2 ref={headingRef} tabIndex={-1} className="iq__title">{q.title}</h2>
        {q.hint && <p className="iq__hint">{q.hint}</p>}
        <div className={`iq__options${q.options.length === 2 ? " iq__options--pair" : ""}`}>
          {q.options.map((o) => (
            <label key={o.id} className="iq__option" data-checked={selected === o.id || undefined}>
              <input
                type="radio"
                name={q.id}
                value={o.id}
                checked={selected === o.id}
                onChange={() => onChoose(q.id, o.id, false)}
                // Clic o tocco (detail > 0): scelta e passo successivo.
                // Frecce e barra spaziatrice: solo scelta.
                onClick={(e) => e.detail > 0 && onChoose(q.id, o.id, true)}
              />
              <kbd className="iq__key" aria-hidden="true">{o.key}</kbd>
              <span className="iq__label">{o.label}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <p className="iq__tip" aria-hidden="true">
        Premi <kbd>{q.options[0].key}</kbd>
        {q.options.length > 2 ? "…" : " o "}
        <kbd>{q.options[q.options.length - 1].key}</kbd> per rispondere
      </p>
      <Nav onBack={onBack} nextDisabled={!selected} />
    </form>
  );
}

function Nav({ onBack, nextLabel = "Avanti", nextDisabled, busy }: {
  onBack?: () => void;
  nextLabel?: string;
  nextDisabled?: boolean;
  busy?: boolean;
}) {
  return (
    <div className="iq__nav">
      {onBack ? (
        <button type="button" className="iq__back" onClick={onBack}>
          <span aria-hidden="true">←</span> Indietro
        </button>
      ) : (
        <span />
      )}
      <button type="submit" className="btn btn-gold" disabled={nextDisabled || busy} aria-disabled={nextDisabled || undefined}>
        {nextLabel} {!busy && <span aria-hidden="true">→</span>}
      </button>
    </div>
  );
}

function Field({
  label,
  name,
  value,
  onChange,
  error,
  type = "text",
  ...rest
}: {
  label: string;
  name: string;
  value: string;
  onChange: (v: string) => void;
  error?: string;
  type?: string;
  autoComplete?: string;
  inputMode?: React.HTMLAttributes<HTMLInputElement>["inputMode"];
}) {
  const id = `iq-${name}`;
  return (
    <div className="iq__field">
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        name={name}
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={!!error || undefined}
        aria-describedby={error ? `${id}-err` : undefined}
        required
        {...rest}
      />
      {error && (
        <p className="iq__error" id={`${id}-err`}>
          {error}
        </p>
      )}
    </div>
  );
}

function ContactScreen({
  headingRef,
  nome,
  cognome,
  answers,
  status,
  setStatus,
  onBack,
}: {
  headingRef: HeadingRef;
  nome: string;
  cognome: string;
  answers: ImplantAnswers;
  status: Status;
  setStatus: (s: Status) => void;
  onBack: () => void;
}) {
  const [telefono, setTelefono] = useState("");
  const [email, setEmail] = useState("");
  const [privacy, setPrivacy] = useState(false);
  const [sito, setSito] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const next: Record<string, string> = {};
    if (!/^\+?[\d\s.-]{8,16}$/.test(telefono.trim())) next.telefono = "Inserisci un numero di telefono valido.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) next.email = "Inserisci un indirizzo email valido.";
    if (!privacy) next.privacy = "Per inviare la richiesta serve il consenso.";
    setErrors(next);
    if (Object.keys(next).length) {
      form.querySelector<HTMLInputElement>(`[name="${Object.keys(next)[0]}"]`)?.focus();
      return;
    }

    setStatus({ kind: "sending" });
    try {
      const res = await fetch("/api/richiesta-appuntamento/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fonte: "implantologia",
          nome: nome.trim(),
          cognome: cognome.trim(),
          telefono: telefono.trim(),
          email: email.trim(),
          privacy: true,
          sito, // honeypot
          quiz: summarize(answers),
        }),
      });
      if (!res.ok) throw new Error("Invio non riuscito");
      setStatus({ kind: "sent" });
    } catch {
      setStatus({
        kind: "error",
        message: `Non siamo riusciti a inviare la richiesta. Riprova tra poco o chiamaci al ${STUDIO.phoneDisplay}.`,
      });
    }
  }

  return (
    <form className="iq__screen" noValidate onSubmit={onSubmit}>
      <p className="iq__eyebrow">Ultimo passo</p>
      <h2 ref={headingRef} tabIndex={-1} className="iq__title">
        {nome.trim() ? `${nome.trim()}, dove possiamo ricontattarti?` : "Dove possiamo ricontattarti?"}
      </h2>
      <p className="iq__hint">Ti chiamiamo per fissare la prima visita di valutazione. Nessun impegno.</p>
      <div className="iq__fields">
        <Field label="Telefono" name="telefono" type="tel" inputMode="tel" autoComplete="tel" value={telefono} onChange={setTelefono} error={errors.telefono} />
        <Field label="Email" name="email" type="email" autoComplete="email" value={email} onChange={setEmail} error={errors.email} />
      </div>
      {/* Campo esca per i bot: nascosto alle persone */}
      <div className="hp" aria-hidden="true">
        <label htmlFor="iq-sito">Sito web</label>
        <input id="iq-sito" name="sito" tabIndex={-1} autoComplete="off" value={sito} onChange={(e) => setSito(e.target.value)} />
      </div>

      <div className="iq__consent">
        <label className="iq__check">
          <input
            type="checkbox"
            name="privacy"
            checked={privacy}
            onChange={(e) => {
              setPrivacy(e.target.checked);
              if (e.target.checked) setErrors((x) => ({ ...x, privacy: "" }));
            }}
            aria-invalid={!!errors.privacy || undefined}
            aria-describedby={errors.privacy ? "iq-privacy-err" : undefined}
          />
          <span>
            Acconsento al trattamento dei miei dati, comprese le risposte alla valutazione, da parte dello {STUDIO.name}{" "}
            per essere ricontattato in merito alla richiesta.
          </span>
        </label>
        {errors.privacy && (
          <p className="iq__error" id="iq-privacy-err">
            {errors.privacy}
          </p>
        )}
        <details className="iq__info">
          <summary>Informativa breve</summary>
          <p>
            Titolare del trattamento: {STUDIO.name}, {STUDIO.address}. I dati servono solo a gestire la tua richiesta e non
            vengono usati per altri scopi né ceduti a terzi. Puoi chiederne in qualsiasi momento la modifica o la
            cancellazione chiamando il {STUDIO.phoneDisplay}.
          </p>
        </details>
      </div>

      {status.kind === "error" && (
        <p className="iq__alert" role="alert">
          {status.message}
        </p>
      )}

      <Nav
        onBack={onBack}
        nextLabel={status.kind === "sending" ? "Invio in corso…" : "Invia la richiesta"}
        busy={status.kind === "sending"}
      />
    </form>
  );
}

function Done({ headingRef, nome, answers }: { headingRef: HeadingRef; nome: string; answers: ImplantAnswers }) {
  const notes = notesFor(answers);
  return (
    <div className="iq iq--done" role="status" aria-live="polite">
      <div className="iq__screen">
        <p className="iq__eyebrow">Richiesta inviata</p>
        <h2 ref={headingRef} tabIndex={-1} className="iq__title">
          Grazie{nome.trim() ? `, ${nome.trim()}` : ""}. Ti ricontattiamo noi.
        </h2>
        <p className="iq__hint">
          Lo studio ti chiama per fissare la prima visita. Intanto, ecco da dove partiremo insieme.
        </p>
        <ol className="iq__notes">
          {notes.map((n) => (
            <li key={n.title}>
              <strong>{n.title}</strong>
              <span>{n.text}</span>
            </li>
          ))}
        </ol>
        <p className="iq__small">
          Hai fretta? Chiamaci al <a href={STUDIO.phoneHref}>{STUDIO.phoneDisplay}</a> · {STUDIO.hours}
        </p>
      </div>
    </div>
  );
}
