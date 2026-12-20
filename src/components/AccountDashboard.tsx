'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { Logo } from '@/components/Logo';
import { money } from '@/content/shop';
import { NavIcon, PanelShell } from '@/components/Panel';

export type OrderRow = { number: string; status: string; total_cents: number; created_at: string; tracking: string | null; shipping_method: string; locker: string | null; items: { name: string; size: string; qty: number }[] };
const STATUS: Record<string, [string, string]> = { pending: ['Oczekuje na płatność', 'warn'], paid: ['Opłacone', 'ok'], packed: ['Spakowane', 'blue'], shipped: ['Wysłane', 'blue'], delivered: ['Dostarczone', 'ok'], cancelled: ['Anulowane', 'bad'], refunded: ['Zwrócone', 'bad'] };

export type MsgRow = { id: number; kind: string; status: string; payload: Record<string, string>; replies: { at: string; by: string; body: string }[]; created_at: string };
const STEPS = [['paid', 'Opłacone'], ['packed', 'Spakowane'], ['shipped', 'Wysłane'], ['delivered', 'Dostarczone']];
const KIND: Record<string, string> = { kontakt: 'Kontakt', wspolpraca: 'Współpraca', trening: 'Trening' };

function Timeline({ status }: { status: string }) {
  if (['cancelled', 'refunded', 'pending'].includes(status)) return null;
  const idx = STEPS.findIndex(([k]) => k === status);
  return <div className="winloss" style={{ margin: '14px 0 4px' }} aria-label="Postęp zamówienia">{STEPS.map(([k, l], i) => <i key={k} className={i <= idx ? 'w' : ''} style={i > idx ? { color: 'var(--muted)' } : undefined}>{l}</i>)}</div>;
}

export function AccountDashboard({ user, orders, msgs = [] }: { user: { name: string; email: string; phone: string; marketing: boolean }; orders: OrderRow[]; msgs?: MsgRow[] }) {
  const router = useRouter();
  const [tab, setTab] = useState<'orders' | 'msgs' | 'data' | 'pw'>('orders');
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
    <PanelShell className="dash" title="Strefa klienta">
      <aside className="side">
        <Link href="/" className="mlogo" aria-label="Strona główna"><Logo name="am-mark" /></Link>
        <button className={'sl' + (tab === 'orders' ? ' on' : '')} onClick={() => { setTab('orders'); setMsg(null); }}><NavIcon k="orders" />Moje zamówienia</button>
        <button className={'sl' + (tab === 'msgs' ? ' on' : '')} onClick={() => { setTab('msgs'); setMsg(null); }}><NavIcon k="msgs" />Moje wiadomości{msgs.length ? ` (${msgs.length})` : ''}</button>
        <button className={'sl' + (tab === 'data' ? ' on' : '')} onClick={() => { setTab('data'); setMsg(null); }}><NavIcon k="data" />Dane konta</button>
        <button className={'sl' + (tab === 'pw' ? ' on' : '')} onClick={() => { setTab('pw'); setMsg(null); }}><NavIcon k="pw" />Zmiana hasła</button>
        <div className="sp" />
        <Link href="/sklep"><NavIcon k="shop" /><span>Sklep</span></Link>
        <button className="sl" onClick={logout}><NavIcon k="out" /><span>Wyloguj</span></button>
      </aside>
      <div className="dash-main">
        <div className="dash-top"><div><div className="eyebrow" style={{ marginBottom: 8 }}>Strefa klienta · #TEAMMATRIX</div><h1>Cześć, {user.name.split(' ')[0]}!</h1><p className="muted" style={{ margin: 0 }}>{user.email}</p></div></div>
        <div key={tab} className="tabin">
        {tab === 'orders' && (orders.length === 0 ? (
          <div className="notice">Nie masz jeszcze zamówień. <Link href="/sklep" className="link-arrow" style={{ marginLeft: 8 }}>Przejdź do sklepu →</Link></div>
        ) : (
          <div className="grid">{orders.map((o) => (
            <div className="card" key={o.number}>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
                <div><b style={{ fontSize: 18 }}>{o.number}</b><div className="muted" style={{ fontSize: 13 }}>{new Date(o.created_at).toLocaleString('pl-PL', { timeZone: 'Europe/Warsaw' })}</div></div>
                <span className={'badge ' + STATUS[o.status]?.[1]}>{STATUS[o.status]?.[0] ?? o.status}</span>
              </div>
              <Timeline status={o.status} />
              <ul className="list-check" style={{ margin: '16px 0' }}>{o.items.map((i, k) => <li key={k}>{i.name}{i.size ? ` (${i.size})` : ''} × {i.qty}</li>)}</ul>
              <div className="muted" style={{ fontSize: 14 }}>{o.shipping_method === 'inpost' ? `Paczkomat InPost: ${o.locker}` : 'Odbiór osobisty: klub Spartan Chorzów'}{o.tracking ? ` · numer przesyłki: ${o.tracking}` : ''}</div>
              <div className="sumrow total"><span>Razem</span><span>{money(o.total_cents)}</span></div>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 14 }}><a className="btn btn-sm" href={`/api/dokument/${o.number}`} target="_blank" rel="noopener noreferrer">Potwierdzenie / drukuj</a><Link className="btn btn-sm" href="/kontakt">Zapytaj o zamówienie</Link></div>
            </div>))}
          </div>
        ))}
        {tab === 'msgs' && (msgs.length === 0 ? (
          <div className="notice">Nie wysyłałeś jeszcze wiadomości. <Link href="/kontakt" className="link-arrow" style={{ marginLeft: 8 }}>Napisz do nas →</Link></div>
        ) : (
          <div className="grid">{msgs.map((m) => (
            <div className="card" key={m.id}>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}><span className="tag blue">{KIND[m.kind] ?? m.kind}</span><small className="muted">{new Date(m.created_at).toLocaleString('pl-PL', { timeZone: 'Europe/Warsaw' })} · status: {m.status}</small></div>
              <p style={{ whiteSpace: 'pre-wrap', margin: '12px 0 0' }}>{m.payload['Wiadomość'] ?? ''}</p>
              {m.replies?.map((r, i) => <div className="notice ok" key={i} style={{ marginTop: 12 }}><small className="muted">Odpowiedź · {new Date(r.at).toLocaleString('pl-PL', { timeZone: 'Europe/Warsaw' })}</small><div style={{ whiteSpace: 'pre-wrap' }}>{r.body}</div></div>)}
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
    </PanelShell>
  );
}
