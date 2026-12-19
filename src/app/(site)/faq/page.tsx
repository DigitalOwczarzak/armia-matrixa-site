import type { Metadata } from 'next';
import { FaqSection, PageHero } from '@/components/Sections';
import { FAQ_MAIN, FAQ_SHOP } from '@/content/site';

export const metadata: Metadata = { title: 'Najczęściej zadawane pytania' };

export default function Faq() {
  return (
    <>
      <PageHero eyebrow="#TEAMMATRIX · FAQ" title={<>Masz <span className="glowtext">pytania?</span></>} text="Zanim napiszesz, sprawdź najczęściej pojawiające się pytania. Jeśli nie znajdziesz tutaj odpowiedzi, po prostu skontaktuj się ze mną." />
      <FaqSection items={FAQ_MAIN} title={<>O <span className="glowtext">Matrixie™</span></>} />
      <FaqSection items={FAQ_SHOP} title={<>Sklep i <span className="glowtext">pre-ordery</span></>} />
    </>
  );
}
