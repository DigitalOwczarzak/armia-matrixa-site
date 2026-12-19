'use client';
import { usePathname } from 'next/navigation';
import { Accordion } from '@/components/Accordion';
import { faqFor } from '@/content/faq';

/** FAQ na każdej podstronie, dobrane do jej tematu. */
export function GlobalFaq() {
  const path = usePathname();
  const f = faqFor(path);
  if (!f) return null;
  return (
    <section className="sec gfaq" id="faq">
      <div className="wrap" style={{ maxWidth: 1040 }}>
        <div className="eyebrow">#TEAMMATRIX · FAQ</div>
        <h2 className="h2">{f.title}</h2>
        <p className="lead" style={{ marginTop: 12 }}>Zebraliśmy najczęstsze pytania. Nie ma tu odpowiedzi? Zapytaj Asystenta AI w lewym dolnym rogu albo napisz do nas.</p>
        <div style={{ marginTop: 28 }}><Accordion items={f.items} /></div>
      </div>
    </section>
  );
}
