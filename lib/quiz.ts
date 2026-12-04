// Contenuti del test: domande e risposte riprese alla lettera dal PDF
// "quiz Studio Dentistico Samuele Sanna" (dicembre 2026).
// I testi della schermata finale (campo "note") sono una bozza da far
// validare allo studio: niente promesse di risultato né superlativi
// (pubblicità sanitaria, L. 145/2018 art. 1 c. 525).
import { SITE_URL } from "./site";

export type Option = {
  id: string;
  label: string;
  /** Frase mostrata nel riepilogo finale. */
  note?: string;
  /** Pagina del sito collegata (solo domanda 1). */
  link?: { href: string; label: string };
};

export type Question = {
  id: string;
  title: string;
  hint: string;
  options: Option[];
};

export const QUESTIONS: Question[] = [
  {
    id: "obiettivo",
    title: "Come possiamo aiutarti a prenderti cura del tuo sorriso?",
    hint: "Scegli la risposta più vicina a quello che cerchi.",
    options: [
      {
        id: "denti-mancanti",
        label: "Vorrei sostituire uno o più denti mancanti.",
        note: "Durante la prima visita valutiamo insieme le soluzioni possibili per sostituire i denti mancanti.",
        link: { href: `${SITE_URL}/implantologia/`, label: "Implantologia e chirurgia avanzata" },
      },
      {
        id: "gengive",
        label: "Vorrei fare un controllo o prendermi cura delle mie gengive.",
        note: "Un controllo è il primo passo per conoscere lo stato di salute di denti e gengive.",
        link: { href: `${SITE_URL}/parodontologia-igiene/`, label: "Parodontologia e igiene" },
      },
      {
        id: "allineare",
        label: "Vorrei allineare i denti.",
        note: "Alla prima visita valutiamo il tuo caso e ti illustriamo i percorsi ortodontici adatti a te.",
        link: { href: `${SITE_URL}/ortodonzia/`, label: "Ortodonzia" },
      },
      {
        id: "curare-estetica",
        label: "Vorrei curare un dente o migliorare l’aspetto del mio sorriso.",
        note: "Partiamo da una visita per capire di cosa ha bisogno il dente e quali trattamenti sono indicati.",
        link: { href: `${SITE_URL}/trattamenti/`, label: "Trattamenti" },
      },
    ],
  },
  {
    id: "per-chi",
    title: "Per chi vorresti prenderti cura del sorriso?",
    hint: "Ci aiuta a preparare al meglio il primo incontro.",
    options: [
      { id: "me", label: "Per me." },
      { id: "partner", label: "Per il mio partner." },
      { id: "figli", label: "Per mio figlio o mia figlia." },
      { id: "genitore", label: "Per un genitore o un nonno." },
      { id: "famiglia", label: "Per tutta la famiglia." },
    ],
  },
  {
    id: "serenita",
    title: "Cosa ti aiuterebbe ad affrontare la prima visita con più serenità?",
    hint: "Non c’è una risposta giusta: dicci cosa conta per te.",
    options: [
      {
        id: "come-si-svolge",
        label: "Sapere fin da subito come si svolgerà la visita.",
        note: "Prima di iniziare ti spieghiamo come si svolge la visita, passo dopo passo.",
      },
      {
        id: "preventivo",
        label: "Avere un preventivo chiaro e trasparente.",
        note: "Al termine della visita ti illustriamo il preventivo voce per voce, senza impegno.",
      },
      {
        id: "ascolto",
        label: "Sentirmi ascoltato senza fretta.",
        note: "La prima visita inizia ascoltando le tue domande e le tue esigenze.",
      },
      {
        id: "rate",
        label: "Poter pagare il trattamento a rate.",
        note: "Puoi chiederci quali modalità di pagamento sono disponibili per il tuo percorso.",
      },
      {
        id: "orari",
        label: "Trovare orari compatibili con i miei impegni.",
        note: "Lo studio è aperto dal lunedì al venerdì, 9:30–13:00 e 14:00–19:00: scegliamo insieme l’orario.",
      },
    ],
  },
  {
    id: "freno",
    title: "Cosa ti ha frenato finora dal prenderti cura del tuo sorriso?",
    hint: "Saperlo ci permette di accoglierti nel modo giusto.",
    options: [
      {
        id: "paura",
        label: "La paura del dentista o del dolore.",
        note: "Puoi dircelo già al telefono: ne parliamo con calma e ti spieghiamo ogni passaggio prima di iniziare.",
      },
      {
        id: "costi",
        label: "Il timore dei costi.",
        note: "Conoscere i costi prima di decidere è un tuo diritto: ne parliamo apertamente durante la visita.",
      },
      {
        id: "tempo",
        label: "La mancanza di tempo.",
        note: "Organizziamo gli appuntamenti tenendo conto dei tuoi impegni.",
      },
      {
        id: "a-chi-rivolgermi",
        label: "Non sapere a chi rivolgermi.",
        note: "Per qualsiasi dubbio puoi chiamarci: ti indichiamo il primo passo da fare.",
      },
      {
        id: "pronto",
        label: "Niente, sono pronto a iniziare.",
        note: "Ottimo: il passo successivo è prenotare la prima visita.",
      },
    ],
  },
];
