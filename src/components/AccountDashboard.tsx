'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { Logo } from '@/components/Logo';
import { money } from '@/content/shop';

export type OrderRow = { number: string; status: string; total_cents: number; created_at: string; tracking: string | null; shipping_method: string; locker: string | null; items: { name: string; size: string; qty: number }[] };
const STATUS: Record<string, [string, string]> = { pending: ['Oczekuje na płatność', 'warn'], paid: ['Opłacone', 'ok'], packed: ['Spakowane', 'blue'], shipped: ['Wysłane', 'blue'], delivered: ['Dostarczone', 'ok'], cancelled: ['Anulowane', 'bad'], refunded: ['Zwrócone', 'bad'] };

export function AccountDashboard({ user, orders }: { user: { name: string; email: string; phone: string; marketing: boolean }; orders: OrderRow[] }) {
  const router = useRouter();
  const [tab, setTab] = useState<'orders' | 'data' | 'pw'>('orders');
  const [msg, setMsg] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  const save = async (e: FormEvent<HTMLFormElement>, kind: 'data' | 'pw') => {
    e.preventDefault(); setBusy(true); setMsg(null);
    const f = Object.fromEntries(new FormData(e.currentTarget).entries());
    const body = kind === 'data' ? { name: f.name, phone: f.phone, marketing: f.marketing === 'on' } : { password: f.password, newPassword: f.newPassword };
    const r = await fetch('/api/auth/update', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    const j = await r.json().catch(() => ({}));
    setBusy(false);
    if (!r.ok || !j.ok) return setMsg({ kind: 'err', text: j.message || 'Nie udało się zapisać.' });
    if (j.relogin) { router.refresh(); return; }
    setMsg({ kind: 'ok', text: 'Zapisano.' }); router.refresh();
  };
  const logout = async () => { await fetch('/api/auth/logout', { method: 'POST' }); router.refresh(); };

  return (
    <div className="dash">
      <aside className="side">
        <Link href="/" className="mlogo" aria-label="Strona główna"><Logo name="am-mark" /></Link>
        <button className={'sl' + (tab === 'orders' ? ' on' : '')} style={tab === 'orders' ? { background: 'var(--blue)', color: '#fff' } : undefined} onClick={() => { setTab('orders'); setMsg(null); }}>Moje zamówienia</button>
        <button className="sl" style={tab === 'data' ? { background: 'var(--blue)', color: '#fff' } : undefined} onClick={() => { setTab('data'); setMsg(null); }}>Dane konta</button>
        <button className="sl" style={tab === 'pw' ? { background: 'var(--blue)', color: '#fff' } : undefined} onClick={() => { setTab('pw'); setMsg(null); }}>Zmiana hasła</button>
        <div className="sp" />
        <Link href="/sklep">Sklep</Link>
        <button className="sl" onClick={logout}>Wyloguj</button>
      </aside>
      <div className="dash-main">
        <div className="dash-top"><div><div className="eyebrow" style={{ marginBottom: 8 }}>Strefa klienta · #TEAMMATRIX</div><h1>Cześć, {user.name.split(' ')[0]}!</h1><p className="muted" style={{ margin: 0 }}>{user.email}</p></div></div>
        {tab === 'orders' && (orders.length === 0 ? (
          <div className="notice">Nie masz jeszcze zamówień. <Link href="/sklep" className="link-arrow" style={{ marginLeft: 8 }}>Przejdź do sklepu →</Link></div>
        ) : (
          <div className="grid">{orders.map((o) => (
            <div className="card" key={o.number}>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
                <div><b style={{ fontSize: 18 }}>{o.number}</b><div className="muted" style={{ fontSize: 13 }}>{new Date(o.created_at).toLocaleString('pl-PL', { timeZone: 'Europe/Warsaw' })}</div></div>
                <span className={'badge ' + STATUS[o.status]?.[1]}>{STATUS[o.status]?.[0] ?? o.status}</span>
              </div>
              <ul className="list-check" style={{ margin: '16px 0' }}>{o.items.map((i, k) => <li key={k}>{i.name}{i.size ? ` (${i.size})` : ''} × {i.qty}</li>)}</ul>
              <div className="muted" style={{ fontSize: 14 }}>{o.shipping_method === 'inpost' ? `Paczkomat InPost: ${o.locker}` : 'Odbiór osobisty: klub Spartan Chorzów'}{o.tracking ? ` · numer przesyłki: ${o.tracking}` : ''}</div>
              <div className="sumrow total"><span>Razem</span><span>{money(o.total_cents)}</span></div>
            </div>))}
          </div>
        ))}
        {tab === 'data' && (
          <form className="card form" style={{ maxWidth: 560 }} onSubmit={(e) => save(e, 'data')}>
            <div className="field"><label htmlFor="d-name">Imię i nazwisko</label><input id="d-name" name="name" defaultValue={user.name} required maxLength={120} /></div>
            <div className="field"><label htmlFor="d-phone">Telefon</label><input id="d-phone" name="phone" defaultValue={user.phone} maxLength={30} /></div>
            <div className="field"><label>E-mail</label><input value={user.email} disabled /></div>
            <label className="check"><input type="checkbox" name="marketing" defaultChecked={user.marketing} /><span>Chcę dostawać informacje o dropach.</span></label>
            <button className="btn btn-primary" disabled={busy}>Zapisz</button><div className={'msg ' + (msg?.kind ?? '')}>{msg?.text}</div>
          </form>
        )}
        {tab === 'pw' && (
          <form className="card form" style={{ maxWidth: 560 }} onSubmit={(e) => save(e, 'pw')}>
            <div className="field"><label htmlFor="p-old">Obecne hasło</label><input id="p-old" name="password" type="password" required autoComplete="current-password" /></div>
            <div className="field"><label htmlFor="p-new">Nowe hasło (min. 10 znaków)</label><input id="p-new" name="newPassword" type="password" required minLength={10} autoComplete="new-password" /></div>
            <button className="btn btn-primary" disabled={busy}>Zmień hasło</button><div className={'msg ' + (msg?.kind ?? '')}>{msg?.text}</div>
          </form>
        )}
      </div>
    </div>
  );
}
