// Template HTML delle due email inviate con Brevo:
//  - studioEmail: la richiesta che arriva allo studio
//  - patientEmail: la conferma di ricezione per chi ha compilato il modulo
// HTML "da email": tabelle, stili inline, larghezza 600 px, loghi in PNG
// (Gmail e Outlook non mostrano gli SVG). Colori del design system.
import { STUDIO } from "./site";

export type Request = {
  nome: string;
  cognome: string;
  telefono: string;
  email: string;
  quando: string;
};
export type QuizAnswer = { question: string; answer: string };

const C = {
  bluNotte: "#0A1C3E",
  bluMedio: "#14305F",
  oro: "#D7B46A",
  oroTesto: "#8A6A2B",
  sabbia: "#EFE3C6",
  avorio: "#F8F5EE",
  bianco: "#FFFFFF",
  antracite: "#1F2937",
  ardesia: "#5B6578",
  linea: "#E4DCCB",
};
const FONT = "'Jost','Futura','Century Gothic','Trebuchet MS',Arial,sans-serif";
const FONT_INFO = "'Open Sans','Segoe UI',Arial,sans-serif";

export const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const telHref = (t: string) => `tel:${t.replace(/[^\d+]/g, "")}`;

/** Prima lettera maiuscola ("venerdì 11 dicembre…" → "Venerdì 11 dicembre…"). */
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

function layout({
  assets,
  preheader,
  eyebrow,
  title,
  body,
}: {
  assets: string;
  preheader: string;
  eyebrow: string;
  title: string;
  body: string;
}) {
  return `<!DOCTYPE html>
<html lang="it" xmlns="http://www.w3.org/1999/xhtml">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="x-apple-disable-message-reformatting">
<meta name="color-scheme" content="light only">
<meta name="supported-color-schemes" content="light">
<title>${esc(title)}</title>
<link href="https://fonts.googleapis.com/css2?family=Jost:wght@300;400;500&family=Open+Sans:wght@300;400&display=swap" rel="stylesheet">
<style>
  body { margin:0; padding:0; }
  a { color:${C.oroTesto}; }
  @media (max-width:620px) {
    .container { width:100% !important; }
    .px { padding-left:24px !important; padding-right:24px !important; }
    .title { font-size:26px !important; }
    .stack, .stack td { display:block !important; width:100% !important; }
    .btn a { display:block !important; }
  }
</style>
</head>
<body style="margin:0;padding:0;background:${C.avorio};">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;mso-hide:all;">${esc(preheader)}&#8199;&#847;&#8199;&#847;&#8199;&#847;&#8199;&#847;&#8199;&#847;</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${C.avorio};">
<tr><td align="center" style="padding:32px 12px;">
  <table role="presentation" class="container" width="600" cellpadding="0" cellspacing="0" border="0" style="width:600px;max-width:600px;background:${C.bianco};border-radius:18px;overflow:hidden;">
    <tr><td align="center" bgcolor="${C.bluNotte}" style="background:${C.bluNotte};padding:36px 40px 30px;">
      <img src="${assets}/brand/email/logo-sanna-oro.png" width="220" height="57" alt="${esc(STUDIO.name)}" style="display:block;width:220px;height:auto;border:0;outline:none;">
    </td></tr>
    <tr><td bgcolor="${C.bluNotte}" style="background:${C.bluNotte};padding:0 40px;"><div style="height:1px;line-height:1px;background:${C.oro};opacity:.45;">&nbsp;</div></td></tr>
    <tr><td class="px" bgcolor="${C.bluNotte}" style="background:${C.bluNotte};padding:28px 48px 40px;">
      <p style="margin:0 0 10px;font-family:${FONT};font-size:12px;letter-spacing:3px;text-transform:uppercase;color:${C.oro};font-weight:500;">${esc(eyebrow)}</p>
      <h1 class="title" style="margin:0;font-family:${FONT};font-size:30px;line-height:1.2;font-weight:400;color:${C.bianco};">${esc(title)}</h1>
    </td></tr>
    <tr><td class="px" style="padding:40px 48px 8px;font-family:${FONT};font-size:16px;line-height:1.6;color:${C.antracite};">
      ${body}
    </td></tr>
    <tr><td style="padding:32px 0 0;"></td></tr>
    <tr><td class="px" bgcolor="${C.bluNotte}" style="background:${C.bluNotte};padding:28px 48px;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
        <td width="56" valign="top" style="padding-right:16px;"><img src="${assets}/brand/email/simbolo-sanna-oro.png" width="40" height="43" alt="" style="display:block;border:0;"></td>
        <td valign="top" style="font-family:${FONT_INFO};font-size:13px;line-height:1.7;font-weight:300;color:${C.sabbia};">
          <strong style="font-family:${FONT};font-weight:500;letter-spacing:.5px;color:${C.bianco};">${esc(STUDIO.name)}</strong><br>
          ${esc(STUDIO.address)} &middot; <a href="${STUDIO.phoneHref}" style="color:${C.oro};text-decoration:none;">${esc(STUDIO.phoneDisplay)}</a><br>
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

/** Riquadro sabbia con giorno e orario richiesti. */
function whenBox(quando: string, label: string) {
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 28px;">
  <tr><td bgcolor="${C.avorio}" style="background:${C.avorio};border-left:4px solid ${C.oro};border-radius:10px;padding:20px 24px;">
    <p style="margin:0 0 4px;font-family:${FONT};font-size:12px;letter-spacing:2px;text-transform:uppercase;color:${C.oroTesto};font-weight:500;">${esc(label)}</p>
    <p style="margin:0;font-family:${FONT};font-size:20px;line-height:1.35;color:${C.bluNotte};font-weight:500;">${esc(cap(quando))}</p>
  </td></tr>
</table>`;
}

function sectionTitle(t: string) {
  return `<p style="margin:0 0 12px;font-family:${FONT};font-size:12px;letter-spacing:2px;text-transform:uppercase;color:${C.oroTesto};font-weight:500;">${esc(t)}</p>`;
}

function row(label: string, value: string, last = false) {
  return `<tr>
  <td class="stack" valign="top" width="130" style="padding:12px 0;${last ? "" : `border-bottom:1px solid ${C.linea};`}font-family:${FONT};font-size:14px;color:${C.ardesia};">${esc(label)}</td>
  <td class="stack" valign="top" style="padding:12px 0;${last ? "" : `border-bottom:1px solid ${C.linea};`}font-family:${FONT};font-size:16px;color:${C.bluNotte};font-weight:500;">${value}</td>
</tr>`;
}

function button(href: string, label: string, primary = true) {
  const bg = primary ? C.bluNotte : C.bianco;
  const fg = primary ? C.bianco : C.bluNotte;
  return `<td class="btn" style="padding:0 10px 10px 0;">
  <a href="${href}" style="display:inline-block;padding:14px 26px;border-radius:4px;border:1px solid ${C.bluNotte};background:${bg};color:${fg};font-family:${FONT};font-size:14px;font-weight:500;letter-spacing:1.5px;text-transform:uppercase;text-decoration:none;">${esc(label)}</a>
</td>`;
}

/** Email allo studio con i dati della richiesta e le risposte al test. */
export function studioEmail(r: Request, quiz: QuizAnswer[], assets: string) {
  const fullName = `${r.nome} ${r.cognome}`;
  const body = `
    <p style="margin:0 0 24px;">È arrivata una nuova richiesta dal test salute orale. Il paziente attende una chiamata per la conferma.</p>
    ${whenBox(r.quando, "Preferenza indicata")}
    ${sectionTitle("Dati del paziente")}
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 28px;">
      ${row("Nome", esc(fullName))}
      ${row("Telefono", `<a href="${telHref(r.telefono)}" style="color:${C.bluNotte};">${esc(r.telefono)}</a>`)}
      ${row("Email", `<a href="mailto:${esc(r.email)}" style="color:${C.bluNotte};">${esc(r.email)}</a>`, true)}
    </table>
    <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 30px;"><tr>
      ${button(telHref(r.telefono), "Chiama il paziente")}
      ${button(`mailto:${esc(r.email)}`, "Rispondi via email", false)}
    </tr></table>
    ${
      quiz.length
        ? `${sectionTitle("Risposte al test")}
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 24px;">
      ${quiz
        .map(
          (q, i) => `<tr><td style="padding:0 0 14px;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
          <td width="34" valign="top"><div style="width:26px;height:26px;line-height:26px;border-radius:6px;background:${C.bluNotte};color:${C.oro};text-align:center;font-family:${FONT};font-size:13px;font-weight:500;">${i + 1}</div></td>
          <td valign="top" style="font-family:${FONT};">
            <div style="font-size:13px;line-height:1.5;color:${C.ardesia};">${esc(q.question)}</div>
            <div style="font-size:15px;line-height:1.5;color:${C.antracite};font-weight:500;">${esc(q.answer)}</div>
          </td>
        </tr></table>
      </td></tr>`,
        )
        .join("")}
    </table>`
        : ""
    }
    <p style="margin:0;padding-top:16px;border-top:1px solid ${C.linea};font-family:${FONT_INFO};font-size:12px;line-height:1.6;color:${C.ardesia};">
      Consenso al trattamento dei dati (anche relativi alla salute) espresso dal paziente nel modulo. Le risposte al test sono dati sanitari: non inoltrare questa email fuori dallo studio.
    </p>`;
  return layout({
    assets,
    preheader: `${fullName} · ${cap(r.quando)}`,
    eyebrow: "Test salute orale",
    title: "Nuova richiesta di appuntamento",
    body,
  });
}

/** Email di conferma di ricezione per chi ha inviato la richiesta. */
export function patientEmail(r: Request, assets: string) {
  const body = `
    <p style="margin:0 0 16px;">Gentile ${esc(r.nome)},</p>
    <p style="margin:0 0 24px;">grazie per aver completato il test salute orale. Abbiamo ricevuto la tua richiesta di appuntamento con questa preferenza:</p>
    ${whenBox(r.quando, "La tua preferenza")}
    ${sectionTitle("Cosa succede ora")}
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 28px;">
      ${[
        `Ti chiameremo al numero <strong style="color:${C.bluNotte};">${esc(r.telefono)}</strong> per confermare giorno e orario.`,
        "Se quell’orario non fosse disponibile, ti proporremo l’alternativa più vicina.",
        "L’appuntamento è confermato solo dopo la nostra chiamata.",
      ]
        .map(
          (t, i) => `<tr><td style="padding:0 0 12px;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
          <td width="34" valign="top"><div style="width:26px;height:26px;line-height:26px;border-radius:50%;background:${C.bluNotte};color:${C.oro};text-align:center;font-family:${FONT};font-size:13px;font-weight:500;">${i + 1}</div></td>
          <td valign="top" style="font-family:${FONT};font-size:15px;line-height:1.6;color:${C.antracite};padding-top:2px;">${t}</td>
        </tr></table>
      </td></tr>`,
        )
        .join("")}
    </table>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 28px;">
      <tr><td bgcolor="${C.bluMedio}" style="background:${C.bluMedio};border-radius:12px;padding:22px 24px;">
        <p style="margin:0 0 6px;font-family:${FONT};font-size:17px;color:${C.bianco};">Hai bisogno di modificare la richiesta o hai un’urgenza?</p>
        <p style="margin:0 0 16px;font-family:${FONT_INFO};font-size:14px;font-weight:300;color:${C.sabbia};">Chiamaci, siamo a disposizione negli orari dello studio: ${esc(STUDIO.hours)}.</p>
        <a href="${STUDIO.phoneHref}" style="display:inline-block;padding:13px 24px;border-radius:4px;background:${C.oro};color:${C.bluNotte};font-family:${FONT};font-size:14px;font-weight:500;letter-spacing:1.5px;text-transform:uppercase;text-decoration:none;">Chiama ${esc(STUDIO.phoneDisplay)}</a>
      </td></tr>
    </table>
    <p style="margin:0 0 6px;">A presto,</p>
    <p style="margin:0 0 24px;color:${C.bluNotte};font-weight:500;">lo staff dello ${esc(STUDIO.name)}</p>
    <p style="margin:0;padding-top:16px;border-top:1px solid ${C.linea};font-family:${FONT_INFO};font-size:12px;line-height:1.6;color:${C.ardesia};">
      Ricevi questa email perché hai inviato una richiesta di appuntamento dal test salute orale. Il test ha solo scopo informativo e non sostituisce una visita odontoiatrica. Se non hai fatto tu la richiesta, ignora questo messaggio o avvisaci rispondendo.
    </p>`;
  return layout({
    assets,
    preheader: `Abbiamo ricevuto la tua richiesta per ${r.quando}. Ti chiameremo per confermare.`,
    eyebrow: "Richiesta ricevuta",
    title: "Grazie, ti contatteremo a breve",
    body,
  });
}

export function patientText(r: Request) {
  return [
    `Gentile ${r.nome},`,
    "",
    "grazie per aver completato il test salute orale. Abbiamo ricevuto la tua richiesta di appuntamento con questa preferenza:",
    cap(r.quando),
    "",
    `Ti chiameremo al numero ${r.telefono} per confermare giorno e orario. Se quell'orario non fosse disponibile, ti proporremo l'alternativa più vicina. L'appuntamento è confermato solo dopo la nostra chiamata.`,
    "",
    `Per modifiche o urgenze chiama lo studio al ${STUDIO.phoneDisplay} (${STUDIO.hours}).`,
    "",
    "A presto,",
    `lo staff dello ${STUDIO.name}`,
    `${STUDIO.address}`,
  ].join("\n");
}
