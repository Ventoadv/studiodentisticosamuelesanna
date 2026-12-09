// Riceve le richieste di appuntamento (test salute orale e valutazione
// implantologia, campo "fonte") e le inoltra allo studio via email
// con Brevo (API transazionale; il dominio studiodentisticosamuelesanna.it
// è già verificato su Brevo). Variabili d'ambiente su Vercel:
//   BREVO_API_KEY       chiave API di Brevo (SMTP & API → API keys)
//   BOOKING_TO_EMAIL    indirizzo dello studio che riceve le richieste
//                       (più indirizzi separati da virgola)
//   BOOKING_FROM_EMAIL  mittente sul dominio verificato,
//                       es. prenotazioni@studiodentisticosamuelesanna.it
//   BOOKING_FROM_NAME   nome del mittente (facoltativo)
//   BOOKING_REPLY_TO    indirizzo a cui il paziente risponde (facoltativo,
//                       predefinito il primo di BOOKING_TO_EMAIL)
// Partono due email (modelli in lib/emails.ts): una allo studio con dati e
// risposte al test, una di conferma di ricezione al paziente.
// Senza BREVO_API_KEY, in sviluppo la richiesta viene solo stampata nel
// terminale; in produzione risponde con un errore così il form propone di chiamare.
import { NextResponse } from "next/server";
import { ALL_SLOTS, isBookable, parseIso, formatLongDate } from "@/lib/booking";
import { FONTI, patientEmail, studioEmail, type Fonte } from "@/lib/emails";

type Body = {
  fonte?: string;
  nome?: string;
  cognome?: string;
  telefono?: string;
  email?: string;
  data?: string;
  orario?: string;
  privacy?: boolean;
  sito?: string;
  quiz?: { question: string; answer: string }[];
};

const clean = (v: unknown, max = 120) => (typeof v === "string" ? v.trim().slice(0, max) : "");

export async function POST(req: Request) {
  let body: Body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Richiesta non valida" }, { status: 400 });
  }

  // Bot che compilano il campo nascosto: risposta positiva, nessun invio.
  if (clean(body.sito)) return NextResponse.json({ ok: true });

  // "implantologia" non chiede giorno e orario: lo studio ricontatta per fissarli.
  const fonte: Fonte = body.fonte === "implantologia" ? "implantologia" : "test-salute-orale";
  const needsDate = fonte === "test-salute-orale";

  const r = {
    nome: clean(body.nome),
    cognome: clean(body.cognome),
    telefono: clean(body.telefono, 20),
    email: clean(body.email, 160),
    data: clean(body.data, 10),
    orario: clean(body.orario, 5),
  };

  // Il server gira in UTC: si accetta anche il giorno prima per non
  // scartare richieste fatte a cavallo della mezzanotte italiana.
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const valid =
    r.nome &&
    r.cognome &&
    /^\+?[\d\s.-]{8,16}$/.test(r.telefono) &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(r.email) &&
    (!needsDate ||
      (/^\d{4}-\d{2}-\d{2}$/.test(r.data) && isBookable(parseIso(r.data), yesterday) && ALL_SLOTS.includes(r.orario))) &&
    body.privacy === true;
  if (!valid) return NextResponse.json({ error: "Dati mancanti o non validi" }, { status: 422 });

  const quiz = Array.isArray(body.quiz)
    ? body.quiz.slice(0, 10).map((q) => ({ question: clean(q?.question, 200), answer: clean(q?.answer, 200) }))
    : [];
  const data = {
    ...r,
    fonte,
    giorno: needsDate ? formatLongDate(parseIso(r.data)) : undefined,
    orario: needsDate ? r.orario : undefined,
    quiz,
  };

  // Le immagini delle email devono avere un URL pubblico assoluto.
  const assetBase = process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : new URL(req.url).origin;
  const toStudio = studioEmail(data, assetBase);
  const toPatient = patientEmail(data, assetBase);

  const key = process.env.BREVO_API_KEY;
  const to = (process.env.BOOKING_TO_EMAIL ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  const fromEmail = process.env.BOOKING_FROM_EMAIL;
  const fromName = process.env.BOOKING_FROM_NAME ?? "Studio Dentistico Dott. Samuele Sanna";
  const replyTo = process.env.BOOKING_REPLY_TO?.trim() || to[0];

  if (!key || !to.length || !fromEmail) {
    if (process.env.NODE_ENV !== "production") {
      console.log("[richiesta-appuntamento] (sviluppo, email non configurata)\n" + toStudio.text);
      return NextResponse.json({ ok: true, dev: true });
    }
    console.error("[richiesta-appuntamento] BREVO_API_KEY, BOOKING_TO_EMAIL o BOOKING_FROM_EMAIL mancanti");
    return NextResponse.json({ error: "Invio non configurato" }, { status: 503 });
  }

  const send = (payload: Record<string, unknown>) =>
    fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: { "api-key": key, "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ sender: { email: fromEmail, name: fromName }, ...payload }),
    });

  // 1. Allo studio: è l'invio che conta, se fallisce il modulo lo segnala.
  const res = await send({
    to: to.map((email) => ({ email })),
    replyTo: { email: r.email, name: `${r.nome} ${r.cognome}` },
    subject: toStudio.subject,
    textContent: toStudio.text,
    htmlContent: toStudio.html,
    tags: [FONTI[fonte].tag, "studio"],
  });
  if (!res.ok) {
    console.error("[richiesta-appuntamento] Brevo studio", res.status, await res.text());
    return NextResponse.json({ error: "Invio non riuscito" }, { status: 502 });
  }

  // 2. Conferma al paziente: se non parte, la richiesta resta valida.
  const conf = await send({
    to: [{ email: r.email, name: `${r.nome} ${r.cognome}` }],
    replyTo: { email: replyTo, name: fromName },
    subject: toPatient.subject,
    textContent: toPatient.text,
    htmlContent: toPatient.html,
    tags: [FONTI[fonte].tag, "conferma-paziente"],
  });
  if (!conf.ok) console.error("[richiesta-appuntamento] Brevo conferma", conf.status, await conf.text());

  return NextResponse.json({ ok: true });
}
