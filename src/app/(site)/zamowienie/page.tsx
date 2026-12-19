import type { Metadata } from 'next';
import { Checkout } from '@/components/Checkout';
import { PageHero } from '@/components/Sections';
import { currentUser } from '@/lib/auth';

export const metadata: Metadata = { title: 'Zamówienie' };

export default async function Zamowienie() {
  const user = await currentUser().catch(() => null);
  return (
    <>
      <PageHero eyebrow="ARMIA MATRIXA™ · Sklep" title={<>Złóż <span className="glowtext">zamówienie</span></>} />
      <section className="sec-tight"><div className="wrap"><Checkout user={user ? { name: user.name, email: user.email, phone: user.phone ?? '' } : null} /></div></section>
    </>
  );
}
