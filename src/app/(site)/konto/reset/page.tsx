import type { Metadata } from 'next';
import { ResetForm } from '@/components/AuthPanel';

export const metadata: Metadata = { title: 'Reset hasła', robots: { index: false } };

export default async function Reset({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  return <ResetForm token={(await searchParams).token || ''} />;
}
