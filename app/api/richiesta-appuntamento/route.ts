// Riceve la richiesta di appuntamento e la inoltra allo studio via email
// con Brevo (API transazionale; il dominio studiodentisticosamuelesanna.it
// è già verificato su Brevo). Variabili d'ambiente su Vercel:
//   BREVO_API_KEY       chiave API di Brevo (SMTP & API → API keys)
//   BOOKING_TO_EMAIL    indirizzo dello studio che riceve le richieste
//                       (più indirizzi separati da virgola)
//   BOOKING_FROM_EMAIL  mittente sul dominio verificato,
//                       es. prenotazioni@studiodentisticosamuelesanna.it
//   BOOKING_FROM_NAME   nome del mittente (facoltativo)
// Senza BREVO_API_KEY, in sviluppo la richiesta viene solo stampata nel
// terminale; in produzione risponde con un errore così il form propone di chiamare.
import { NextResponse } from "next/server";
import { ALL_SLOTS, isBookable, parseIso, formatLongDate } from "@/lib/booking";

type Body = {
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
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

export async function POST(req: Request) {
  let body: Body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Richiesta non valida" }, { status: 400 });
  }

  // Bot che compilano il campo nascosto: risposta positiva, nessun invio.
  if (clean(body.sito)) return NextResponse.json({ ok: true });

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
    /^\d{4}-\d{2}-\d{2}$/.test(r.data) &&
    isBookable(parseIso(r.data), yesterday) &&
    ALL_SLOTS.includes(r.orario) &&
    body.privacy === true;
  if (!valid) return NextResponse.json({ error: "Dati mancanti o non validi" }, { status: 422 });

  const quiz = Array.isArray(body.quiz)
    ? body.quiz.slice(0, 10).map((q) => ({ question: clean(q?.question, 200), answer: clean(q?.answer, 200) }))
    : [];
  const quando = `${formatLongDate(parseIso(r.data))} alle ${r.orario}`;

  const text = [
    "Nuova richiesta di appuntamento dal test salute orale",
    "",
    `Nome: ${r.nome} ${r.cognome}`,
    `Telefono: ${r.telefono}`,
    `Email: ${r.email}`,
    `Preferenza: ${quando}`,
    "",
    "Risposte al test:",
    ...quiz.map((q) => `- ${q.question}\n  ${q.answer}`),
    "",
    "Consenso al trattamento dei dati: sì",
  ].join("\n");

  const html = `
    <h2 style="font-family:sans-serif;color:#0A1C3E">Nuova richiesta di appuntamento</h2>
    <table style="font-family:sans-serif;font-size:15px;border-collapse:collapse">
      <tr><td style="padding:4px 12px 4px 0;color:#5B6578">Nome</td><td><strong>${esc(r.nome)} ${esc(r.cognome)}</strong></td></tr>
      <tr><td style="padding:4px 12px 4px 0;color:#5B6578">Telefono</td><td><a href="tel:${esc(r.telefono.replace(/[^\d+]/g, ""))}">${esc(r.telefono)}</a></td></tr>
      <tr><td style="padding:4px 12px 4px 0;color:#5B6578">Email</td><td><a href="mailto:${esc(r.email)}">${esc(r.email)}</a></td></tr>
      <tr><td style="padding:4px 12px 4px 0;color:#5B6578">Preferenza</td><td><strong>${esc(quando)}</strong></td></tr>
    </table>
    <h3 style="font-family:sans-serif;color:#0A1C3E;margin-top:24px">Risposte al test</h3>
    <ul style="font-family:sans-serif;font-size:15px">
      ${quiz.map((q) => `<li><span style="color:#5B6578">${esc(q.question)}</span><br><strong>${esc(q.answer)}</strong></li>`).join("")}
    </ul>
    <p style="font-family:sans-serif;font-size:13px;color:#5B6578">Consenso al trattamento dei dati: sì. Da confermare telefonicamente con il paziente.</p>`;

  const key = process.env.BREVO_API_KEY;
  const to = process.env.BOOKING_TO_EMAIL;
  const fromEmail = process.env.BOOKING_FROM_EMAIL;
  const fromName = process.env.BOOKING_FROM_NAME ?? "Test salute orale";

  if (!key || !to || !fromEmail) {
    if (process.env.NODE_ENV !== "production") {
      console.log("[richiesta-appuntamento] (sviluppo, email non configurata)\n" + text);
      return NextResponse.json({ ok: true, dev: true });
    }
    console.error("[richiesta-appuntamento] BREVO_API_KEY, BOOKING_TO_EMAIL o BOOKING_FROM_EMAIL mancanti");
    return NextResponse.json({ error: "Invio non configurato" }, { status: 503 });
  }

  const res = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: { "api-key": key, "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({
      sender: { email: fromEmail, name: fromName },
      to: to.split(",").map((email) => ({ email: email.trim() })),
      replyTo: { email: r.email, name: `${r.nome} ${r.cognome}` },
      subject: `Richiesta appuntamento: ${r.nome} ${r.cognome}, ${quando}`,
      textContent: text,
      htmlContent: html,
      tags: ["test-salute-orale"],
    }),
  });
  if (!res.ok) {
    console.error("[richiesta-appuntamento] Brevo", res.status, await res.text());
    return NextResponse.json({ error: "Invio non riuscito" }, { status: 502 });
  }
  return NextResponse.json({ ok: true });
}
