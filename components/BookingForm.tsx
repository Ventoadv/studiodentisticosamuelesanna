"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  SLOT_GROUPS,
  bookableRange,
  formatLongDate,
  isBookable,
  isoDate,
  parseIso,
} from "@/lib/booking";
import { STUDIO } from "@/lib/site";

export type QuizSummary = { question: string; answer: string }[];

type Status = { kind: "idle" | "sending" | "sent" } | { kind: "error"; message: string };

const WEEKDAYS = ["Lun", "Mar", "Mer", "Gio", "Ven", "Sab", "Dom"];

export function BookingForm({ quiz }: { quiz: QuizSummary }) {
  const [date, setDate] = useState<string>("");
  const [time, setTime] = useState<string>("");
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const sentRef = useRef<HTMLHeadingElement>(null);

  // Dopo l'invio il focus va sulla conferma.
  useEffect(() => {
    if (status.kind === "sent") sentRef.current?.focus();
  }, [status.kind]);

  if (status.kind === "sent") {
    return (
      <div className="booking booking--sent" role="status" aria-live="polite">
        <h2 ref={sentRef} tabIndex={-1}>Richiesta inviata</h2>
        <p>
          Grazie. Abbiamo ricevuto la tua preferenza per <strong>{formatLongDate(parseIso(date))}</strong> alle{" "}
          <strong>{time}</strong>. Ti contatteremo per confermare l’appuntamento o proporti un orario alternativo. Ti abbiamo inviato un riepilogo via email.
        </p>
        <p className="booking__small">
          Per qualsiasi necessità puoi chiamarci al <a href={STUDIO.phoneHref}>{STUDIO.phoneDisplay}</a>.
        </p>
      </div>
    );
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const next: Record<string, string> = {};
    const get = (k: string) => String(data.get(k) ?? "").trim();

    if (!get("nome")) next.nome = "Inserisci il nome.";
    if (!get("cognome")) next.cognome = "Inserisci il cognome.";
    if (!/^\+?[\d\s.-]{8,16}$/.test(get("telefono"))) next.telefono = "Inserisci un numero di telefono valido.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(get("email"))) next.email = "Inserisci un indirizzo email valido.";
    if (!date) next.data = "Scegli un giorno dal calendario.";
    if (!time) next.orario = "Scegli un orario.";
    if (!data.get("privacy")) next.privacy = "Per inviare la richiesta serve il consenso.";
    setErrors(next);
    if (Object.keys(next).length) {
      const first = form.querySelector<HTMLElement>(`[data-field="${Object.keys(next)[0]}"]`);
      first?.focus();
      return;
    }

    setStatus({ kind: "sending" });
    try {
      const res = await fetch("/api/richiesta-appuntamento/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nome: get("nome"),
          cognome: get("cognome"),
          telefono: get("telefono"),
          email: get("email"),
          data: date,
          orario: time,
          privacy: true,
          sito: get("sito"), // honeypot
          quiz,
        }),
      });
      if (!res.ok) throw new Error((await res.json().catch(() => null))?.error ?? "Invio non riuscito");
      setStatus({ kind: "sent" });
    } catch {
      setStatus({
        kind: "error",
        message: `Non siamo riusciti a inviare la richiesta. Riprova tra poco o chiamaci al ${STUDIO.phoneDisplay}.`,
      });
    }
  }

  const err = (k: string) =>
    errors[k] ? (
      <p className="field__error" id={`err-${k}`}>
        {errors[k]}
      </p>
    ) : null;
  const aria = (k: string) => ({ "aria-invalid": !!errors[k] || undefined, "aria-describedby": errors[k] ? `err-${k}` : undefined });

  return (
    <form
      className="booking"
      onSubmit={onSubmit}
      onInput={(e) => {
        // L'errore di un campo sparisce appena la persona lo corregge.
        const name = (e.target as HTMLInputElement).name;
        if (errors[name]) setErrors((prev) => ({ ...prev, [name]: "" }));
      }}
      noValidate
      aria-labelledby="booking-title"
    >
      <div className="booking__intro">
        <h2 id="booking-title">Richiedi la tua prima visita</h2>
        <p>
          Scegli giorno e orario che preferisci: ti ricontattiamo per confermare. Orari dello studio: {STUDIO.hours}.
        </p>
      </div>

      <fieldset className="booking__group">
        <legend>I tuoi dati</legend>
        <div className="fields">
          <div className="field">
            <label htmlFor="nome">Nome</label>
            <input id="nome" name="nome" data-field="nome" autoComplete="given-name" required {...aria("nome")} />
            {err("nome")}
          </div>
          <div className="field">
            <label htmlFor="cognome">Cognome</label>
            <input id="cognome" name="cognome" data-field="cognome" autoComplete="family-name" required {...aria("cognome")} />
            {err("cognome")}
          </div>
          <div className="field">
            <label htmlFor="telefono">Telefono</label>
            <input id="telefono" name="telefono" data-field="telefono" type="tel" inputMode="tel" autoComplete="tel" required {...aria("telefono")} />
            {err("telefono")}
          </div>
          <div className="field">
            <label htmlFor="email">Email</label>
            <input id="email" name="email" data-field="email" type="email" autoComplete="email" required {...aria("email")} />
            {err("email")}
          </div>
        </div>
        {/* Campo esca per i bot: nascosto alle persone */}
        <div className="hp" aria-hidden="true">
          <label htmlFor="sito">Sito web</label>
          <input id="sito" name="sito" tabIndex={-1} autoComplete="off" />
        </div>
      </fieldset>

      <fieldset className="booking__group">
        <legend>Giorno e orario preferiti</legend>
        <div className="when">
          <Calendar
            value={date}
            onChange={(d) => {
              setDate(d);
              setErrors((e) => ({ ...e, data: "" }));
            }}
            invalid={!!errors.data}
          />
          <div className="slots" aria-live="polite">
            {date ? (
              <>
                <p className="slots__date">{formatLongDate(parseIso(date))}</p>
                {SLOT_GROUPS.map((g) => (
                  <div key={g.label} className="slots__group" role="radiogroup" aria-label={g.label}>
                    <p className="slots__label">{g.label}</p>
                    <div className="slots__grid">
                      {g.slots.map((s) => (
                        <label key={s} className="slot" data-checked={time === s || undefined}>
                          <input
                            type="radio"
                            name="orario"
                            value={s}
                            checked={time === s}
                            data-field={g.slots[0] === s && g === SLOT_GROUPS[0] ? "orario" : undefined}
                            onChange={() => {
                              setTime(s);
                              setErrors((e) => ({ ...e, orario: "" }));
                            }}
                          />
                          {s}
                        </label>
                      ))}
                    </div>
                  </div>
                ))}
                {err("orario")}
              </>
            ) : (
              <p className="slots__empty">Scegli un giorno dal calendario per vedere gli orari disponibili.</p>
            )}
          </div>
        </div>
        {err("data")}
      </fieldset>

      <div className="consent">
        <label className="check">
          <input type="checkbox" name="privacy" data-field="privacy" {...aria("privacy")} />
          <span>
            Acconsento al trattamento dei miei dati, comprese le risposte al test, da parte dello {STUDIO.name} per
            essere ricontattato in merito alla richiesta di appuntamento.
          </span>
        </label>
        {err("privacy")}
        <details className="consent__info">
          <summary>Informativa breve</summary>
          <p>
            Titolare del trattamento: {STUDIO.name}, {STUDIO.address}. I dati servono solo a gestire la tua richiesta
            di appuntamento e non vengono usati per altri scopi né ceduti a terzi. Puoi chiederne in qualsiasi
            momento la modifica o la cancellazione chiamando il {STUDIO.phoneDisplay}.
          </p>
        </details>
      </div>

      {status.kind === "error" && (
        <p className="booking__error" role="alert">
          {status.message}
        </p>
      )}

      <div className="booking__actions">
        <button type="submit" className="btn btn-gold btn-lg" disabled={status.kind === "sending"}>
          {status.kind === "sending" ? "Invio in corso…" : "Invia la richiesta"}
        </button>
        <a className="btn btn-ghost" href={STUDIO.phoneHref}>
          Oppure chiama {STUDIO.phoneDisplay}
        </a>
      </div>
    </form>
  );
}

function Calendar({ value, onChange, invalid }: { value: string; onChange: (iso: string) => void; invalid: boolean }) {
  const { first, last } = useMemo(() => bookableRange(), []);
  const [month, setMonth] = useState(() => new Date(first.getFullYear(), first.getMonth(), 1));

  const canPrev = month > new Date(first.getFullYear(), first.getMonth(), 1);
  const canNext = month < new Date(last.getFullYear(), last.getMonth(), 1);

  const cells = useMemo(() => {
    const offset = (month.getDay() + 6) % 7; // lunedì = 0
    const days = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
    const out: (Date | null)[] = Array(offset).fill(null);
    for (let d = 1; d <= days; d++) out.push(new Date(month.getFullYear(), month.getMonth(), d));
    while (out.length % 7) out.push(null);
    return out;
  }, [month]);

  const title = month.toLocaleDateString("it-IT", { month: "long", year: "numeric" });

  return (
    <div className="cal" data-invalid={invalid || undefined} data-field="data" tabIndex={-1}>
      <div className="cal__head">
        <button
          type="button"
          className="cal__nav"
          onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))}
          disabled={!canPrev}
          aria-label="Mese precedente"
        >
          ‹
        </button>
        <p className="cal__title" aria-live="polite">
          {title}
        </p>
        <button
          type="button"
          className="cal__nav"
          onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))}
          disabled={!canNext}
          aria-label="Mese successivo"
        >
          ›
        </button>
      </div>
      <div className="cal__grid" role="group" aria-label={`Giorni di ${title}`}>
        {WEEKDAYS.map((w) => (
          <span key={w} className="cal__dow" aria-hidden="true">
            {w}
          </span>
        ))}
        {cells.map((d, i) => {
          if (!d) return <span key={i} />;
          const iso = isoDate(d);
          const ok = isBookable(d);
          const selected = iso === value;
          return (
            <button
              key={iso}
              type="button"
              className="cal__day"
              disabled={!ok}
              aria-pressed={selected}
              aria-label={`${formatLongDate(d)}${ok ? "" : ", non disponibile"}`}
              onClick={() => onChange(iso)}
            >
              {d.getDate()}
            </button>
          );
        })}
      </div>
      <p className="cal__legend">Aperto dal lunedì al venerdì. Festivi esclusi.</p>
    </div>
  );
}
