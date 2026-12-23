'use client';
import { usePathname } from 'next/navigation';
import { Accordion } from '@/components/Accordion';
import { Icon } from '@/components/Icons';
import { faqFor } from '@/content/faq';

/** FAQ na każdej podstronie, dobrane do jej tematu: opis po lewej, rozwijane pytania po prawej. */
export function GlobalFaq() {
  const path = usePathname();
  const f = faqFor(path);
  if (!f || path === '/faq') return null;
  return (
    <section className="sec" id="faq">
      <div className="wrap fq">
        <div className="fq-l rv rv-l">
          <div className="eyebrow">Pytania i odpowiedzi</div>
          <h2 className="h2 glowtext">{f.title}</h2>
          <p className="lead" style={{ marginTop: 16 }}>Zebraliśmy to, o co pytacie najczęściej. Kliknij pytanie, żeby rozwinąć odpowiedź.</p>
          <button type="button" className="glass fq-help" onClick={() => window.dispatchEvent(new Event('am-ai'))} style={{ textAlign: 'left' }}>
            <span className="sq"><Icon n="chat" size={22} /></span>
            <p><b>Nie ma tu Twojego pytania?</b>Zapytaj Asystenta AI, odpowie od razu.</p>
          </button>
        </div>
        <Accordion key={path} items={f.items} />
      </div>
    </section>
  );
}
