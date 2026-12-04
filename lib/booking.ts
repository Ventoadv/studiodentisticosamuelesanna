// Regole del calendario per la richiesta di appuntamento.
// Orari dello studio (sito, confermati il 24/11/2026):
// lunedì–venerdì 9:30–13:00 e 14:00–19:00. Slot da 30 minuti.
// La richiesta indica una preferenza: lo studio ricontatta per confermare.

export const SLOT_MINUTES = 30;
export const OPENING = [
  { from: "09:30", to: "13:00", label: "Mattina" },
  { from: "14:00", to: "19:00", label: "Pomeriggio" },
] as const;
/** Giorni prenotabili da domani in avanti. */
export const BOOKING_WINDOW_DAYS = 60;

const toMin = (hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
};
const toHHMM = (min: number) =>
  `${String(Math.floor(min / 60)).padStart(2, "0")}:${String(min % 60).padStart(2, "0")}`;

/** Slot di inizio visita per fascia, es. 09:30, 10:00 … 12:30. */
export const SLOT_GROUPS = OPENING.map((o) => {
  const slots: string[] = [];
  for (let t = toMin(o.from); t + SLOT_MINUTES <= toMin(o.to); t += SLOT_MINUTES) slots.push(toHHMM(t));
  return { label: o.label, slots };
});
export const ALL_SLOTS = SLOT_GROUPS.flatMap((g) => g.slots);

/** Data locale in formato YYYY-MM-DD (senza conversioni UTC). */
export const isoDate = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

export const parseIso = (iso: string) => {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
};

// Domenica di Pasqua (algoritmo anonimo gregoriano).
function easter(year: number) {
  const a = year % 19, b = Math.floor(year / 100), c = year % 100;
  const d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(year, month - 1, day);
}

/** Festività nazionali italiane (chiusure di ferie dello studio da aggiungere qui). */
export function isHoliday(d: Date) {
  const md = `${d.getMonth() + 1}-${d.getDate()}`;
  const fixed = ["1-1", "1-6", "4-25", "5-1", "6-2", "8-15", "11-1", "12-8", "12-25", "12-26"];
  if (fixed.includes(md)) return true;
  const pasquetta = easter(d.getFullYear());
  pasquetta.setDate(pasquetta.getDate() + 1);
  return isoDate(pasquetta) === isoDate(d);
}

export function bookableRange(today = new Date()) {
  const first = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1);
  const last = new Date(today.getFullYear(), today.getMonth(), today.getDate() + BOOKING_WINDOW_DAYS);
  return { first, last };
}

export function isBookable(d: Date, today = new Date()) {
  const { first, last } = bookableRange(today);
  const day = d.getDay();
  return d >= first && d <= last && day !== 0 && day !== 6 && !isHoliday(d);
}

export const formatLongDate = (d: Date) =>
  d.toLocaleDateString("it-IT", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
