import { STUDIO, asset } from "@/lib/site";

export function SiteHeader() {
  return (
    <header className="site-header">
      <div className="container site-header__inner">
        <div className="site-header__logo">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={asset("/brand/logo-sanna-oro.svg")} alt={STUDIO.name} width={746} height={194} />
        </div>
        <nav aria-label="Contatti" className="site-header__nav">
          <a href={STUDIO.phoneHref} className="site-header__phone">
            <span className="visually-hidden">Chiama lo studio al </span>
            {STUDIO.phoneDisplay}
          </a>
        </nav>
      </div>
    </header>
  );
}

export function SiteFooter({
  note = "Il test ha solo scopo informativo, non sostituisce una visita odontoiatrica e le risposte vengono inviate allo studio solo se invii la richiesta di appuntamento.",
}: { note?: string }) {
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
        <p className="site-footer__legal">{note}</p>
      </div>
    </footer>
  );
}
