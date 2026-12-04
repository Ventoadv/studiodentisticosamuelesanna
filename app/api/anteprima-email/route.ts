// Anteprima delle due email nel browser, SOLO in sviluppo:
//   /api/anteprima-email/?tipo=studio   email che arriva allo studio
//   /api/anteprima-email/?tipo=paziente conferma per il richiedente
// I dati sono segnaposto tra parentesi quadre, non dati di persone.
// In produzione risponde 404.
import { patientEmail, studioEmail } from "@/lib/email";
import { QUESTIONS } from "@/lib/quiz";

export async function GET(req: Request) {
  if (process.env.NODE_ENV === "production") return new Response("Not found", { status: 404 });
  const url = new URL(req.url);
  const r = {
    nome: "[Nome]",
    cognome: "[Cognome]",
    telefono: "[telefono]",
    email: "[email]",
    quando: "[giorno] alle [orario]",
  };
  const quiz = QUESTIONS.map((q) => ({ question: q.title, answer: q.options[0].label }));
  const html = url.searchParams.get("tipo") === "paziente" ? patientEmail(r, url.origin) : studioEmail(r, quiz, url.origin);
  return new Response(html, { headers: { "Content-Type": "text/html; charset=utf-8" } });
}
