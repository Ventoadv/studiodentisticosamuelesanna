// Dati dello studio e link al sito WordPress principale.
export const SITE_URL = "https://studiodentisticosamuelesanna.it";

export const STUDIO = {
  name: "Studio Dentistico Dott. Samuele Sanna",
  phoneDisplay: "351 510 1266",
  phoneHref: "tel:+393515101266",
  address: "Via Cagliari 259, Oristano",
  director: "Direttore Sanitario Dott. Samuele Sanna, iscritto all'Albo degli Odontoiatri n. 1020",
  hours: "Lun–Ven 9:30–13:00 · 14:00–19:00",
  contactsUrl: `${SITE_URL}/contatti/`,
};

export const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
export const asset = (path: string) => `${basePath}${path}`;
