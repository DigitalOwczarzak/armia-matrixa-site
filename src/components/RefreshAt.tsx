'use client';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

// Odświeża dane strony w chwili, gdy zmienia się stan sprzedaży (start albo koniec pre-orderu).
export function RefreshAt({ at }: { at: number | null }) {
  const router = useRouter();
  useEffect(() => {
    if (!at) return;
    const ms = at - Date.now();
    if (ms <= 0 || ms > 2 ** 31 - 1) return;
    const id = setTimeout(() => router.refresh(), ms + 800);
    return () => clearTimeout(id);
  }, [at, router]);
  return null;
}
