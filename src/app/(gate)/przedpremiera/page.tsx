import type { Metadata } from 'next';
import { GateClient } from '@/components/GateClient';
import { launchAt } from '@/lib/gate';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Start już wkrótce', description: 'Oficjalna strona i sklep ARMIA MATRIXA™ startują już wkrótce. Więcej niż sport. To Armia. #TEAMMATRIX', robots: { index: false, follow: false } };

export default function Przedpremiera() {
  return <GateClient target={launchAt()} />;
}
