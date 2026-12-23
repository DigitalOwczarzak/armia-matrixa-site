import type { Metadata } from 'next';
import { AccountDashboard, type MsgRow, type OrderRow } from '@/components/AccountDashboard';
import { GlassPortalLogin } from '@/components/glass-portal/GlassPortalLogin';
import { demoAllowed } from '@/lib/demo';
import { googleConfigured } from '@/lib/google';
import { currentUser } from '@/lib/auth';
import { isDbConfigured, q } from '@/lib/db';

export const metadata: Metadata = { title: 'Moje konto', robots: { index: false } };

export default async function Konto({ searchParams }: { searchParams: Promise<{ potwierdzono?: string; blad?: string; tryb?: string }> }) {
  const sp = await searchParams;
  const user = await currentUser().catch(() => null);
  if (!user) {
    const notice = sp.potwierdzono ? { kind: 'ok' as const, text: 'Adres e-mail potwierdzony. Możesz się zalogować.' } : sp.blad ? { kind: 'err' as const, text: sp.blad === 'google' ? 'Logowanie przez Google nie powiodło się. Spróbuj ponownie albo użyj e-maila.' : 'Link jest nieprawidłowy albo wygasł.' } : null;
    return <GlassPortalLogin kind="customer" notice={notice} demo={await demoAllowed()} google={googleConfigured()} start={sp.tryb === 'rejestracja' ? 'register' : 'login'} />;
  }
  let orders: OrderRow[] = [];
  if (isDbConfigured()) {
    orders = (await q('SELECT number,status,total_cents,created_at,tracking,shipping_method,locker,items FROM orders WHERE user_id=$1 OR lower(email)=lower($2) ORDER BY created_at DESC LIMIT 50', [user.id, user.email]).catch(() => []))
      .map((o) => ({ ...o, created_at: new Date(o.created_at).toISOString() })) as OrderRow[];
  }
  let msgs: MsgRow[] = [];
  if (isDbConfigured()) {
    msgs = (await q('SELECT id,kind,status,payload,replies,created_at FROM submissions WHERE lower(email)=lower($1) ORDER BY created_at DESC LIMIT 30', [user.email]).catch(() => []))
      .map((m) => ({ ...m, created_at: new Date(m.created_at).toISOString() })) as MsgRow[];
  }
  return <AccountDashboard user={{ name: user.name, email: user.email, phone: user.phone ?? '', marketing: user.marketing }} orders={orders} msgs={msgs} />;
}
