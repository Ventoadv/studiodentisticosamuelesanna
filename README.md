# Test salute orale – Studio Dentistico Dott. Samuele Sanna

Pagina Next.js separata dal sito WordPress (studiodentisticosamuelesanna.it):
un test a più passaggi in quattro domande, con riepilogo finale e invito a
prenotare la prima visita. Le risposte restano nel browser: nulla viene inviato
o salvato.

- Pagina: `/test-salute-orale/` (la radice reindirizza lì)
- Contenuti delle domande: `lib/quiz.ts` (dal PDF del quiz, alla lettera)
- Dati dello studio e link al sito: `lib/site.ts`
- Stili e design system (blu notte #0A1C3E, oro #D7B46A, oro testo #8A6A2B, Jost): `app/globals.css`
- Loghi: `public/brand/`

## Sviluppo

```bash
npm install
npm run dev        # http://localhost:3000/test-salute-orale/
npm run build      # export statico in out/
```

## Pubblicazione

Il progetto è un export statico (`output: "export"`), quindi `out/` si può
caricare su qualsiasi hosting. Di default il workflow
`.github/workflows/deploy.yml` lo pubblica su GitHub Pages a ogni push su
`main`, sotto `https://ventoadv.github.io/studiodentisticosamuelesanna/`.
Serve una volta sola: Settings → Pages → Source = **GitHub Actions**.

Per pubblicarlo altrove (es. Vercel o un sottodominio) basta non impostare
`NEXT_PUBLIC_BASE_PATH`. La pagina ha `noindex` finché resta un'anteprima
(`app/layout.tsx`).
