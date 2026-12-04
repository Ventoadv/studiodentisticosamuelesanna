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

Hosting su **Vercel**, collegato a questo repo: ogni push su `main` va in
produzione, ogni branch/PR ha la sua anteprima. Vercel riconosce Next.js da
solo, nessuna impostazione da cambiare. Il progetto è un export statico
(`output: "export"`), quindi `out/` si può caricare anche su qualsiasi altro
hosting; `NEXT_PUBLIC_BASE_PATH` serve solo se la pagina vive in una
sottocartella. La pagina ha `noindex` finché resta un'anteprima
(`app/layout.tsx`).
