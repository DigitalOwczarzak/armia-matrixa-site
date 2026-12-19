import Link from 'next/link';

export default function NotFound() {
  return (
    <section className="page-hero" style={{ minHeight: '80svh', display: 'grid', alignItems: 'center' }}>
      <div className="beam" aria-hidden="true" />
      <div className="wrap">
        <div className="eyebrow">404</div>
        <h1 className="display">Nie ma <span className="glowtext">takiej strony</span></h1>
        <p className="lead" style={{ margin: '22px 0 30px' }}>Ten adres nie istnieje albo został przeniesiony. Wróć do Armii.</p>
        <div className="btn-row"><Link href="/" className="btn btn-primary">Strona główna</Link><Link href="/sklep" className="btn">Sklep</Link></div>
      </div>
    </section>
  );
}
