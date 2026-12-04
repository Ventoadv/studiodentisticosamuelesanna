# Test salute orale – Studio Dentistico Dott. Samuele Sanna

Pagina Next.js separata dal sito WordPress (studiodentisticosamuelesanna.it):
un test a più passaggi in quattro domande, con riepilogo finale e modulo di
richiesta appuntamento (nome, cognome, telefono, email, giorno dal calendario e
fascia oraria). Il quiz si usa prima del lancio del sito, quindi non ci sono
link verso studiodentisticosamuelesanna.it.

- Pagina: `/test-salute-orale/` (la radice reindirizza lì)
- Contenuti delle domande: `lib/quiz.ts` (dal PDF del quiz, alla lettera)
- Dati dello studio: `lib/site.ts`
- Calendario e fasce orarie (Lun–Ven 9:30–13:00, 14:00–19:00, slot da 30 min, festivi esclusi, prossimi 60 giorni): `lib/booking.ts`
- Modulo: `components/BookingForm.tsx` · invio: `app/api/richiesta-appuntamento/route.ts`
- Stili e design system (blu notte #0A1C3E, oro #D7B46A, oro testo #8A6A2B, Jost): `app/globals.css`
- Loghi: `public/brand/`

## Sviluppo

```bash
npm install
npm run dev        # http://localhost:3000/test-salute-orale/
npm run build
```

## Pubblicazione

Hosting su **Vercel**, collegato a questo repo: ogni push su `main` va in
produzione, ogni branch/PR ha la sua anteprima.

### Invio delle richieste

La route `/api/richiesta-appuntamento/` manda ogni richiesta via email allo
studio con l'API transazionale di [Brevo](https://www.brevo.com) (dominio
già verificato su Brevo). Su Vercel → Settings → Environment Variables:

| Variabile | Valore |
| --- | --- |
| `BREVO_API_KEY` | chiave API di Brevo (SMTP & API → API keys) |
| `BOOKING_TO_EMAIL` | email dello studio che riceve le richieste (anche più indirizzi separati da virgola) |
| `BOOKING_FROM_EMAIL` | mittente sul dominio verificato, es. `prenotazioni@studiodentisticosamuelesanna.it` |
| `BOOKING_FROM_NAME` | nome del mittente (facoltativo, predefinito "Test salute orale") |

Partono due email, con template HTML in `lib/email.ts` (colori del design
system, loghi PNG in `public/brand/email/` caricati dal dominio di produzione
Vercel):

- allo studio: dati del paziente, preferenza, risposte al test, pulsanti
  "Chiama" e "Rispondi" (il "Rispondi" va al paziente);
- al richiedente: conferma di ricezione, senza le risposte al test, firmata
  con il nome dello studio (il "Rispondi" va al primo indirizzo di
  `BOOKING_TO_EMAIL`). Se questa non parte, la richiesta resta valida.

In sviluppo le due email si vedono nel browser:
`/api/anteprima-email/?tipo=studio` e `/api/anteprima-email/?tipo=paziente`
(dati segnaposto; in produzione la route risponde 404).

Senza queste variabili, in sviluppo la richiesta viene stampata nel terminale;
in produzione il modulo mostra un errore e invita a chiamare lo studio.

La pagina ha `noindex` finché resta un'anteprima (`app/layout.tsx`).
