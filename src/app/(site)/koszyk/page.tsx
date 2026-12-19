import type { Metadata } from 'next';
import { CartPage } from '@/components/CartPage';
import { PageHero } from '@/components/Sections';

export const metadata: Metadata = { title: 'Koszyk' };

export default function Koszyk() {
  return (
    <>
      <PageHero eyebrow="ARMIA MATRIXA™ · Sklep" title={<>Twój <span className="glowtext">koszyk</span></>} />
      <section className="sec-tight"><div className="wrap"><CartPage /></div></section>
    </>
  );
}
