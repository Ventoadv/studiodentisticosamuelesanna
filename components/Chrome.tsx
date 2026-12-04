import { SITE_URL, STUDIO, asset } from "@/lib/site";

export function SiteHeader() {
  return (
    <header className="site-header">
      <div className="container site-header__inner">
        <a href={SITE_URL} className="site-header__logo" aria-label={`${STUDIO.name}, vai al sito`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={asset("/brand/logo-sanna-oro.svg")} alt="" width={746} height={194} />
        </a>
        <nav aria-label="Collegamenti rapidi" className="site-header__nav">
          <a href={SITE_URL}>Torna al sito</a>
          <a href={STUDIO.phoneHref} className="site-header__phone">
            <span className="visually-hidden">Chiama lo studio al </span>
            {STUDIO.phoneDisplay}
          </a>
        </nav>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="container site-footer__inner">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={asset("/brand/simbolo-sanna-oro.svg")} alt="" width={48} height={48} className="site-footer__mark" />
        <address>
          <strong>{STUDIO.name}</strong>
          <br />
          {STUDIO.address} · <a href={STUDIO.phoneHref}>{STUDIO.phoneDisplay}</a>
          <br />
          {STUDIO.director}
        </address>
        <p className="site-footer__legal">
          Il test ha solo scopo informativo, non sostituisce una visita odontoiatrica e non invia né salva le tue risposte.
        </p>
      </div>
    </footer>
  );
}
