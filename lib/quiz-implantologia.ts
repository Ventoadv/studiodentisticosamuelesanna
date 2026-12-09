// Valutazione implantologia: domande e flusso ripresi dagli screenshot di
// riferimento forniti dall'agenzia (dicembre 2026). I testi informativi
// (note finali, sezioni della landing) sono presi dalla pagina
// https://studiodentisticosamuelesanna.it/implantologia/ senza aggiungere
// claim medici: niente promesse di risultato (L. 145/2018 art. 1 c. 525).

export type ChoiceOption = {
  id: string;
  label: string;
  /** Tasto rapido mostrato accanto alla risposta. */
  key: string;
};

export type ChoiceStep = {
  kind: "choice";
  id: string;
  title: string;
  hint?: string;
  options: ChoiceOption[];
};

const abc = (labels: [string, string][]): ChoiceOption[] =>
  labels.map(([id, label], i) => ({ id, label, key: String.fromCharCode(65 + i) }));
const yesNo: ChoiceOption[] = [
  { id: "si", label: "Sì", key: "S" },
  { id: "no", label: "No", key: "N" },
];

export const IMPLANT_QUESTIONS: ChoiceStep[] = [
  {
    kind: "choice",
    id: "denti",
    title: "Quanti denti ti mancano?",
    hint: "Scegli la risposta più vicina alla tua situazione.",
    options: abc([
      ["1-4", "Da 1 a 4 denti"],
      ["5-8", "Da 5 a 8 denti"],
      ["arcata", "Un’arcata dentale completa"],
      ["due-arcate", "Entrambe le arcate"],
      ["nessuno", "Ho tutti i denti"],
    ]),
  },
  {
    kind: "choice",
    id: "eta",
    title: "Qual è la tua fascia d’età?",
    options: abc([
      ["18-35", "18–35 anni"],
      ["36-45", "36–45 anni"],
      ["46-60", "46–60 anni"],
      ["60+", "Oltre 60 anni"],
    ]),
  },
  {
    kind: "choice",
    id: "sorriso",
    title: "Sei soddisfatto/a del tuo sorriso attuale?",
    options: yesNo,
  },
  {
    kind: "choice",
    id: "motivazione",
    title: "Qual è la motivazione principale per cui stai valutando l’implantologia dentale?",
    options: abc([
      ["estetica", "Estetica"],
      ["funzionalita", "Funzionalità: tornare a masticare con stabilità"],
      ["salute", "Migliorare la mia salute orale"],
      ["altro", "Altro"],
    ]),
  },
  {
    kind: "choice",
    id: "esperienze",
    title: "Hai già avuto esperienze negative con trattamenti dentali?",
    options: yesNo,
  },
  {
    kind: "choice",
    id: "urgenza",
    title: "Quanto presto vorresti risolvere?",
    options: abc([
      ["subito", "Vorrei risolvere al più presto"],
      ["mesi", "Entro un paio di mesi"],
      ["futuro", "Sto solo valutando le opzioni per il futuro"],
    ]),
  },
];

export type ImplantAnswers = Record<string, string>;

export const labelOf = (questionId: string, optionId?: string) =>
  IMPLANT_QUESTIONS.find((q) => q.id === questionId)?.options.find((o) => o.id === optionId)?.label;

/** Domande e risposte in chiaro, per l'email allo studio. */
export const summarize = (answers: ImplantAnswers) =>
  IMPLANT_QUESTIONS.map((q) => ({ question: q.title, answer: labelOf(q.id, answers[q.id]) ?? "" }));

export type Note = { title: string; text: string };

/**
 * Cosa mostrare nella schermata finale, in base alle risposte.
 * Frasi riprese dalla pagina Implantologia del sito.
 */
export function notesFor(answers: ImplantAnswers): Note[] {
  const notes: Note[] = [];

  switch (answers.denti) {
    case "1-4":
      notes.push({
        title: "Impianto singolo o ponte su impianti",
        text: "Se manca un solo dente, un impianto e una corona sostituiscono il dente perso. Se ne mancano di più, pochi impianti strategici possono sostenere un ponte. Alla visita ti diciamo quale soluzione è adatta a te e perché.",
      });
      break;
    case "5-8":
    case "arcata":
    case "due-arcate":
      notes.push({
        title: "Più denti o un’arcata intera",
        text: "Pochi impianti strategici possono sostenere un ponte o un’intera arcata fissa: una soluzione stabile, che non devi rimuovere la sera. In alcuni casi, se le condizioni dell’osso lo permettono, si valuta il carico immediato.",
      });
      break;
    case "nessuno":
      notes.push({
        title: "Una valutazione su misura",
        text: "Ogni bocca è diversa: alla prima visita il dottore valuta la tua situazione e gli esami che hai già, e ti spiega le possibilità più adatte.",
      });
      break;
  }

  if (answers.esperienze === "si") {
    notes.push({
      title: "Ne parliamo prima",
      text: "È normale avere qualche timore. Per questo il giorno dell’intervento non è una sorpresa: sai già quanto dura, cosa sentirai e cosa fare a casa. Tempi dedicati, senza fretta, con pause quando servono.",
    });
  }

  notes.push({
    title: "Il primo appuntamento",
    text: "Ci racconti cosa ti preoccupa e cosa desideri. Dopo la diagnosi 3D ricevi un piano di cura scritto con fasi, tempi, alternative e costi.",
  });

  return notes;
}

/** Contenuti della landing, dalla pagina Implantologia del sito. */
export const SOLUTIONS = [
  {
    n: "01",
    title: "Impianto singolo",
    when: "Se manca un solo dente",
    text: "Un impianto e una corona sostituiscono il dente perso. Il risultato si integra con il resto del sorriso per forma e colore.",
  },
  {
    n: "02",
    title: "Più denti o un’arcata intera",
    when: "Se mancano più denti o porti una dentiera",
    text: "Pochi impianti strategici possono sostenere un ponte o un’intera arcata fissa, che non devi rimuovere la sera e che rimane salda mentre mangi e parli.",
  },
  {
    n: "03",
    title: "Carico immediato",
    when: "Se le condizioni dell’osso lo permettono",
    text: "In alcuni casi, dopo una valutazione accurata, nello stesso giorno dell’intervento si fissano denti provvisori sugli impianti.",
  },
];

export const JOURNEY = [
  { when: "Primo appuntamento", title: "Visita e ascolto", text: "Ci racconti cosa ti preoccupa e cosa desideri. Il dottore visita la bocca e valuta gli esami che hai già." },
  { when: "Prima dell’intervento", title: "Diagnosi 3D e piano di cura", text: "Con le immagini tridimensionali progettiamo la posizione degli impianti. Ricevi un piano scritto con fasi, tempi, alternative e costi." },
  { when: "Il giorno dell’intervento", title: "Inserimento dell’impianto", text: "In anestesia locale, in un ambiente sterile. Ti spieghiamo cosa stiamo facendo e ci fermiamo se hai bisogno di una pausa." },
  { when: "Le settimane successive", title: "Guarigione", text: "L’osso si integra con l’impianto. Nel frattempo, dove serve, porti un dente provvisorio. Ti seguiamo con controlli programmati." },
  { when: "A guarigione completata", title: "Dente definitivo e controlli", text: "Fissiamo la corona definitiva e ti mostriamo come pulire bene l’impianto. I controlli periodici lo mantengono sano nel tempo." },
];

export const COMFORT = [
  "Anestesia locale e tecniche mininvasive senza bisturi, quando le condizioni cliniche lo consentono, per ridurre il fastidio",
  "Tempi dedicati, senza fretta, con pause quando servono",
  "Indicazioni scritte e assistenza post trattamento",
];
