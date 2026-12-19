import type { Metadata } from 'next';
import Link from 'next/link';
import { Rv } from '@/components/Sections';
import { ClearCart } from '@/components/ClearCart';

export const metadata: Metadata = { title: 'Dziękujemy za zamówienie', robots: { index: false } };

export default async function Thanks({ searchParams }: { searchParams: Promise<{ o?: string }> }) {
  const { o } = await searchParams;
  const num = /^AM-\d{3,8}$/.test(o || '') ? o : '';
  return (
    <section className="page-hero" style={{ minHeight: '80svh', display: 'grid', alignItems: 'center' }}>
      <div className="beam" aria-hidden="true" />
      <div className="wrap"><Rv>
        <ClearCart />
        <div className="eyebrow">#TEAMMATRIX · Zamówienie przyjęte</div>
        <h1 className="display">Dziękuję <span className="glowtext">za wsparcie!</span></h1>
        <p className="lead" style={{ margin: '22px 0 30px' }}>{num ? <>Twoje zamówienie <b style={{ color: 'var(--text)' }}>{num}</b> zostało przyjęte.</> : 'Twoje zamówienie zostało przyjęte.'} Potwierdzenie wysyłamy e-mailem. To pre-order: produkcję i wysyłkę ogłaszamy na stronie i w social mediach.</p>
        <div className="btn-row"><Link href="/konto" className="btn btn-primary">Moje zamówienia</Link><Link href="/" className="btn">Wróć na stronę główną</Link></div>
      </Rv></div>
    </section>
  );
}
