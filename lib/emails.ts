// Modelli delle email della richiesta di appuntamento.
// HTML per client di posta: tabelle, stili in linea, larghezza 600px,
// immagini PNG con URL assoluto (gli SVG non si vedono in Gmail e Outlook).
// Design system del sito: blu notte #0A1C3E, oro #D7B46A (solo su blu),
// oro testo #8A6A2B su fondi chiari, Jost con ripiego su Futura/Arial.
import { STUDIO } from "./site";

/** Da quale quiz arriva la richiesta. */
export type Fonte = "test-salute-orale" | "implantologia";

export const FONTI: Record<Fonte, { quiz: string; tag: string }> = {
  "test-salute-orale": { quiz: "test salute orale", tag: "test-salute-orale" },
  implantologia: { quiz: "valutazione implantologia", tag: "implantologia" },
};

export type BookingEmailData = {
  fonte: Fonte;
  nome: string;
  cognome: string;
  telefono: string;
  email: string;
  /** es. "lunedì 7 dicembre 2026". Vuoto se il quiz non chiede la data. */
  giorno?: string;
  orario?: string;
  quiz: { question: string; answer: string }[];
};

const C = {
  navy: "#0A1C3E",
  navyMid: "#14305F",
  gold: "#D7B46A",
  goldText: "#8A6A2B",
  sand: "#EFE3C6",
  ivory: "#F8F5EE",
  white: "#FFFFFF",
  ink: "#1F2937",
  slate: "#5B6578",
  line: "#E4DCCB",
};
const FONT = "'Jost', 'Futura', 'Century Gothic', 'Helvetica Neue', Arial, sans-serif";

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const telHref = (t: string) => `tel:${t.replace(/[^\d+]/g, "")}`;
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** Struttura comune: preheader, testata blu con logo, corpo, piè di pagina. */
function layout({ assetBase, preheader, eyebrow, title, body }: {
  assetBase: string;
  preheader: string;
  eyebrow: string;
  title: string;
  body: string;
}) {
  return `<!doctype html>
<html lang="it" xmlns="http://www.w3.org/1999/xhtml">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="x-apple-disable-message-reformatting">
<meta name="color-scheme" content="light only">
<meta name="supported-color-schemes" content="light">
<title>${esc(title)}</title>
<link href="https://fonts.googleapis.com/css2?family=Jost:wght@300;400;500;600&display=swap" rel="stylesheet">
<style>
  body { margin:0; padding:0; background:${C.ivory}; }
  a { color:${C.goldText}; }
  @media (max-width: 620px) {
    .container { width:100% !important; }
    .px { padding-left:24px !important; padding-right:24px !important; }
    .h1 { font-size:26px !important; line-height:32px !important; }
    .stack, .stack td { display:block !important; width:100% !important; }
    .btn-cell { padding:0 0 10px 0 !important; }
  }
</style>
</head>
<body style="margin:0;padding:0;background:${C.ivory};">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:${C.ivory};font-size:1px;line-height:1px;">${esc(preheader)}&#8199;&#65279;&#847;&#8199;&#65279;&#847;&#8199;&#65279;&#847;</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${C.ivory}" style="background:${C.ivory};">
<tr><td align="center" style="padding:32px 12px;">
  <table role="presentation" class="container" width="600" cellpadding="0" cellspacing="0" border="0" style="width:600px;max-width:600px;">
    <tr><td bgcolor="${C.navy}" class="px" style="background:${C.navy};border-radius:16px 16px 0 0;padding:32px 40px 30px 40px;">
      <img src="${assetBase}/email/logo-oro.png" width="220" height="57" alt="${esc(STUDIO.name)}" style="display:block;border:0;width:220px;height:auto;">
      <p style="margin:28px 0 8px 0;font-family:${FONT};font-size:12px;line-height:16px;letter-spacing:3px;text-transform:uppercase;color:${C.gold};font-weight:500;">${esc(eyebrow)}</p>
      <h1 class="h1" style="margin:0;font-family:${FONT};font-size:30px;line-height:38px;font-weight:400;color:${C.white};">${esc(title)}</h1>
    </td></tr>
    <tr><td height="4" bgcolor="${C.gold}" style="background:${C.gold};font-size:0;line-height:0;">&nbsp;</td></tr>
    <tr><td bgcolor="${C.white}" class="px" style="background:${C.white};padding:36px 40px 40px 40px;font-family:${FONT};font-size:16px;line-height:26px;color:${C.ink};">
      ${body}
    </td></tr>
    <tr><td bgcolor="${C.navy}" class="px" style="background:${C.navy};border-radius:0 0 16px 16px;padding:28px 40px;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
        <td width="44" valign="top" style="padding-right:16px;"><img src="${assetBase}/email/simbolo-oro.png" width="36" height="41" alt="" style="display:block;border:0;"></td>
        <td valign="top" style="font-family:${FONT};font-size:13px;line-height:21px;color:${C.sand};">
          <strong style="font-weight:500;color:${C.white};letter-spacing:.5px;">${esc(STUDIO.name)}</strong><br>
          ${esc(STUDIO.address)} · <a href="${STUDIO.phoneHref}" style="color:${C.gold};text-decoration:none;">${esc(STUDIO.phoneDisplay)}</a><br>
          ${esc(STUDIO.hours)}<br>
          <span style="color:#B9C0CC;">${esc(STUDIO.director)}</span>
        </td>
      </tr></table>
    </td></tr>
  </table>
</td></tr>
</table>
</body>
</html>`;
}

/** Riquadro in evidenza con giorno e orario richiesti. */
function whenBox(d: BookingEmailData, label: string) {
  if (!d.giorno || !d.orario) return "";
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 28px 0;">
  <tr><td bgcolor="${C.ivory}" style="background:${C.ivory};border:1px solid ${C.line};border-left:4px solid ${C.gold};border-radius:10px;padding:18px 22px;">
    <p style="margin:0 0 4px 0;font-family:${FONT};font-size:11px;line-height:16px;letter-spacing:2.5px;text-transform:uppercase;color:${C.goldText};font-weight:500;">${esc(label)}</p>
    <p style="margin:0;font-family:${FONT};font-size:20px;line-height:28px;color:${C.navy};font-weight:500;">${esc(cap(d.giorno))}</p>
    <p style="margin:2px 0 0 0;font-family:${FONT};font-size:20px;line-height:28px;color:${C.navy};">ore <strong style="font-weight:600;">${esc(d.orario)}</strong></p>
  </td></tr>
</table>`;
}

function rows(items: [string, string][]) {
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 28px 0;">
${items
  .map(
    ([k, v], i) => `  <tr>
    <td width="120" valign="top" style="padding:12px 12px 12px 0;${i ? `border-top:1px solid ${C.line};` : ""}font-family:${FONT};font-size:14px;line-height:22px;color:${C.slate};">${esc(k)}</td>
    <td valign="top" style="padding:12px 0;${i ? `border-top:1px solid ${C.line};` : ""}font-family:${FONT};font-size:16px;line-height:22px;color:${C.navy};font-weight:500;">${v}</td>
  </tr>`,
  )
  .join("\n")}
</table>`;
}

function sectionTitle(t: string) {
  return `<p style="margin:0 0 12px 0;font-family:${FONT};font-size:12px;line-height:16px;letter-spacing:2.5px;text-transform:uppercase;color:${C.goldText};font-weight:500;">${esc(t)}</p>`;
}

function button(href: string, label: string, kind: "navy" | "outline") {
  const navy = kind === "navy";
  return `<td class="btn-cell" style="padding-right:10px;">
  <a href="${href}" style="display:inline-block;padding:13px 22px;border-radius:6px;font-family:${FONT};font-size:14px;line-height:18px;font-weight:500;letter-spacing:1.5px;text-transform:uppercase;text-decoration:none;${
    navy ? `background:${C.navy};color:${C.white};border:1px solid ${C.navy};` : `background:${C.white};color:${C.navy};border:1px solid ${C.line};`
  }">${esc(label)}</a>
</td>`;
}

/** Email allo studio: nuova richiesta da ricontattare. */
export function studioEmail(d: BookingEmailData, assetBase: string) {
  const fullName = `${d.nome} ${d.cognome}`;
  const fonte = FONTI[d.fonte].quiz;
  const hasDate = !!(d.giorno && d.orario);
  const subject = hasDate
    ? `Nuova richiesta: ${fullName}, ${d.giorno} ore ${d.orario}`
    : `Nuova richiesta ${fonte}: ${fullName}`;

  const quiz = d.quiz.length
    ? `${sectionTitle(`Risposte al ${fonte}`)}
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 28px 0;">
${d.quiz
  .map(
    (q, i) => `  <tr><td style="padding:12px 0;${i ? `border-top:1px solid ${C.line};` : ""}">
    <p style="margin:0 0 2px 0;font-family:${FONT};font-size:13px;line-height:20px;color:${C.slate};">${i + 1}. ${esc(q.question)}</p>
    <p style="margin:0;font-family:${FONT};font-size:16px;line-height:23px;color:${C.navy};font-weight:500;">${esc(q.answer)}</p>
  </td></tr>`,
  )
  .join("\n")}
</table>`
    : "";

  const body = `
<p style="margin:0 0 24px 0;">${
    hasDate
      ? `È arrivata una nuova richiesta di prima visita dal ${fonte}. La data è una <strong>preferenza</strong> del paziente: va confermata ricontattandolo.`
      : `È arrivata una nuova richiesta di prima visita dalla ${fonte}. Il paziente chiede di essere <strong>ricontattato</strong> per fissare l'appuntamento.`
  }</p>
${whenBox(d, "Giorno e orario preferiti")}
${sectionTitle("Paziente")}
${rows([
  ["Nome", esc(fullName)],
  ["Telefono", `<a href="${telHref(d.telefono)}" style="color:${C.navy};text-decoration:none;">${esc(d.telefono)}</a>`],
  ["Email", `<a href="mailto:${esc(d.email)}" style="color:${C.navy};text-decoration:none;">${esc(d.email)}</a>`],
])}
<table role="presentation" cellpadding="0" cellspacing="0" border="0" class="stack" style="margin:0 0 32px 0;"><tr>
${button(telHref(d.telefono), "Chiama il paziente", "navy")}
${button(`mailto:${esc(d.email)}`, "Scrivi un'email", "outline")}
</tr></table>
${quiz}
<p style="margin:0;padding-top:20px;border-top:1px solid ${C.line};font-family:${FONT};font-size:13px;line-height:20px;color:${C.slate};">Il paziente ha dato il consenso al trattamento dei dati, comprese le risposte al ${fonte}, per essere ricontattato. Rispondendo a questa email scrivi direttamente al paziente.</p>`;

  const text = [
    `Nuova richiesta di prima visita (${fonte})`,
    "",
    hasDate ? `Preferenza: ${d.giorno} ore ${d.orario} (da confermare)` : "Da ricontattare per fissare la prima visita.",
    "",
    `Nome: ${fullName}`,
    `Telefono: ${d.telefono}`,
    `Email: ${d.email}`,
    "",
    `Risposte al ${fonte}:`,
    ...d.quiz.map((q, i) => `${i + 1}. ${q.question}\n   ${q.answer}`),
    "",
    "Consenso al trattamento dei dati: sì.",
  ].join("\n");

  return {
    subject,
    text,
    html: layout({
      assetBase,
      preheader: hasDate
        ? `${fullName} chiede una prima visita ${d.giorno} alle ${d.orario}.`
        : `${fullName} chiede di essere ricontattato per una prima visita.`,
      eyebrow: "Nuova richiesta di appuntamento",
      title: fullName,
      body,
    }),
  };
}

/** Email di conferma di ricezione al paziente. Niente dati sulla salute. */
export function patientEmail(d: BookingEmailData, assetBase: string) {
  const subject = "Abbiamo ricevuto la tua richiesta di appuntamento";
  const hasDate = !!(d.giorno && d.orario);

  const step = (n: number, t: string) => `<tr>
  <td width="40" valign="top" style="padding:0 0 14px 0;">
    <table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td width="28" height="28" align="center" bgcolor="${C.navy}" style="background:${C.navy};border-radius:14px;font-family:${FONT};font-size:13px;line-height:28px;color:${C.gold};font-weight:600;">${n}</td></tr></table>
  </td>
  <td valign="top" style="padding:3px 0 14px 0;font-family:${FONT};font-size:16px;line-height:24px;color:${C.ink};">${t}</td>
</tr>`;

  const body = `
<p style="margin:0 0 24px 0;">Ciao ${esc(d.nome)}, grazie per averci scritto. Abbiamo ricevuto la tua richiesta di prima visita${hasDate ? " con questa preferenza:" : "."}</p>
${whenBox(d, "La tua preferenza")}
${sectionTitle("Cosa succede ora")}
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 24px 0;">
${
  hasDate
    ? `${step(1, "Lo studio verifica la disponibilità per il giorno e l'orario che hai indicato.")}
${step(2, `Ti contattiamo al numero <strong style="font-weight:500;color:${C.navy};">${esc(d.telefono)}</strong> per confermare l'appuntamento o proporti un orario o un giorno alternativo.`)}`
    : `${step(1, "Lo studio legge le risposte che ci hai dato.")}
${step(2, `Ti contattiamo al numero <strong style="font-weight:500;color:${C.navy};">${esc(d.telefono)}</strong> per fissare insieme giorno e orario della prima visita.`)}`
}
${step(3, "Alla prima visita ti spieghiamo ogni passaggio e rispondiamo alle tue domande.")}
</table>
<p style="margin:0 0 28px 0;font-size:15px;line-height:24px;color:${C.slate};">Questa email conferma che abbiamo ricevuto la richiesta: l'appuntamento sarà fissato solo dopo il nostro contatto.</p>
${sectionTitle("I tuoi dati")}
${rows([
  ["Nome", esc(`${d.nome} ${d.cognome}`)],
  ["Telefono", esc(d.telefono)],
  ["Email", esc(d.email)],
])}
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
  <tr><td bgcolor="${C.ivory}" style="background:${C.ivory};border-radius:10px;padding:20px 22px;">
    <p style="margin:0 0 12px 0;font-family:${FONT};font-size:16px;line-height:24px;color:${C.navy};">Vuoi cambiare qualcosa o hai bisogno di parlarci prima?</p>
    <table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>${button(STUDIO.phoneHref, `Chiama ${STUDIO.phoneDisplay}`, "navy")}</tr></table>
  </td></tr>
</table>
<p style="margin:28px 0 0 0;font-family:${FONT};font-size:12px;line-height:18px;color:${C.slate};">Hai ricevuto questa email perché hai inviato una richiesta di appuntamento allo ${esc(STUDIO.name)}. I tuoi dati sono usati solo per gestire la richiesta. Se non sei stato tu, puoi ignorare questo messaggio.</p>`;

  const text = [
    `Ciao ${d.nome}, grazie per averci scritto.`,
    "",
    ...(hasDate
      ? [
          `Abbiamo ricevuto la tua richiesta di prima visita per ${d.giorno} alle ${d.orario}.`,
          `Ti contatteremo al numero ${d.telefono} per confermare l'appuntamento o proporti un orario o un giorno alternativo.`,
        ]
      : [
          "Abbiamo ricevuto la tua richiesta di prima visita.",
          `Ti contatteremo al numero ${d.telefono} per fissare insieme giorno e orario.`,
        ]),
    "L'appuntamento sarà fissato solo dopo il nostro contatto.",
    "",
    `Per qualsiasi necessità: ${STUDIO.phoneDisplay}`,
    "",
    STUDIO.name,
    STUDIO.address,
    STUDIO.hours,
  ].join("\n");

  return {
    subject,
    text,
    html: layout({
      assetBase,
      preheader: hasDate
        ? `Ti contatteremo per confermare la visita di ${d.giorno} alle ${d.orario}.`
        : "Ti contatteremo per fissare la prima visita.",
      eyebrow: "Richiesta ricevuta",
      title: "Grazie, abbiamo ricevuto la tua richiesta",
      body,
    }),
  };
}
