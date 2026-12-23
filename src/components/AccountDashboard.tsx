'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { Icon } from '@/components/Icons';
import { money } from '@/content/shop';
import { NavIcon, PanelFrame, Roll } from '@/components/Panel';

export type OrderRow = { number: string; status: string; total_cents: number; created_at: string; tracking: string | null; shipping_method: string; locker: string | null; items: { name: string; size: string; qty: number }[] };
const STATUS: Record<string, [string, string]> = { pending: ['Oczekuje na płatność', 'warn'], paid: ['Opłacone', 'ok'], packed: ['Spakowane', 'blue'], shipped: ['Wysłane', 'blue'], delivered: ['Dostarczone', 'ok'], cancelled: ['Anulowane', 'bad'], refunded: ['Zwrócone', 'bad'] };

export type MsgRow = { id: number; kind: string; status: string; payload: Record<string, string>; replies: { at: string; by: string; body: string }[]; created_at: string };
const STEPS = [['paid', 'Opłacone'], ['packed', 'Spakowane'], ['shipped', 'Wysłane'], ['delivered', 'Dostarczone']];
const KIND: Record<string, string> = { kontakt: 'Kontakt', wspolpraca: 'Współpraca', trening: 'Trening' };

type Tab = 'dash' | 'orders' | 'msgs' | 'data' | 'pw';
const TABS: [Tab, string][] = [['dash', 'Przegląd'], ['orders', 'Zamówienia'], ['msgs', 'Wiadomości'], ['data', 'Dane konta'], ['pw', 'Zmiana hasła']];

function Timeline({ status }: { status: string }) {
  if (['cancelled', 'refunded', 'pending'].includes(status)) return null;
  const idx = STEPS.findIndex(([k]) => k === status);
  return <ol className="tln" aria-label="Postęp zamówienia">{STEPS.map(([k, l], i) => <li key={k} className={i <= idx ? 'is-on' : ''}><i>{i <= idx && <Icon n="check" size={13} />}</i>{l}</li>)}</ol>;
}

export function AccountDashboard({ user, orders, msgs = [] }: { user: { name: string; email: string; phone: string; marketing: boolean }; orders: OrderRow[]; msgs?: MsgRow[] }) {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>('dash');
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

  const go = (k: string) => { setTab(k as Tab); setMsg(null); };
  const sum = orders.filter((o) => ['paid', 'packed', 'shipped', 'delivered'].includes(o.status)).reduce((a, o) => a + o.total_cents, 0);
  const way = orders.filter((o) => ['paid', 'packed', 'shipped'].includes(o.status));
  const answers = msgs.filter((m) => m.replies?.length).length;
  const find = (q: string) => [
    ...TABS.filter(([, l]) => l.toLowerCase().includes(q)).map(([k, l]) => ({ k, t: l, s: 'Zakładka', go: () => go(k) })),
    ...orders.filter((o) => (o.number + o.items.map((i) => i.name).join(' ')).toLowerCase().includes(q)).map((o) => ({ k: o.number, t: o.number, s: STATUS[o.status]?.[0], go: () => go('orders') })),
  ];
  const alerts = [
    ...orders.filter((o) => o.status === 'shipped').map((o) => ({ t: `Zamówienie ${o.number} jest w drodze`, go: () => go('orders') })),
    ...(answers ? [{ t: `Odpowiedzi od zespołu: ${answers}`, go: () => go('msgs') }] : []),
  ];

  return (
    <PanelFrame title="Strefa klienta" name={user.name.split(' ')[0]} sub={user.email} nav={TABS.map(([k, l]) => ({ k, l, n: k === 'orders' ? way.length : 0 }))} tab={tab} onTab={go} onLogout={logout} find={find} alerts={alerts}>
        {tab === 'dash' && <>
          <div className="kpis">
            <div className="glass kpi"><div className="kpi-h"><span className="sq"><NavIcon k="orders" /></span><small>Zamówienia</small></div><b><Roll to={orders.length} /></b></div>
            <div className="glass kpi"><div className="kpi-h"><span className="sq"><Icon n="truck" size={19} /></span><small>W realizacji</small></div><b><Roll to={way.length} /></b></div>
            <div className="glass kpi"><div className="kpi-h"><span className="sq"><NavIcon k="money" /></span><small>Wartość zakupów</small></div><b><Roll to={sum} f={(n) => money(Math.round(n))} /></b></div>
            <div className="glass kpi"><div className="kpi-h"><span className="sq"><NavIcon k="msgs" /></span><small>Wiadomości</small></div><b><Roll to={msgs.length} /></b></div>
          </div>
          <div className="pn-2">
            <section className="glass pn-c">
              <div className="pn-ch"><h2>Ostatnie zamówienie</h2>{orders[0] && <button type="button" className="link-arrow" onClick={() => go('orders')}>Wszystkie</button>}</div>
              {orders[0] ? <><div className="ord-h"><div><b>{orders[0].number}</b><small>{orders[0].items.map((i) => `${i.name} × ${i.qty}`).join(', ')}</small></div><span className={'badge ' + STATUS[orders[0].status]?.[1]}>{STATUS[orders[0].status]?.[0]}</span></div><Timeline status={orders[0].status} /></>
                : <><p className="muted">Tu zobaczysz status zamówienia krok po kroku: od płatności do dostawy.</p><Link href="/sklep" className="btn btn-primary btn-sm">Przejdź do sklepu</Link></>}
            </section>
            <section className="glass pn-c">
              <div className="pn-ch"><h2>Na skróty</h2></div>
              <div className="qk">
                <Link href="/sklep"><span className="sq"><Icon n="cart" size={18} /></span>Sklep</Link>
                <Link href="/trening"><span className="sq"><Icon n="glove" size={18} /></span>Zapisz się na trening</Link>
                <Link href="/kontakt"><span className="sq"><Icon n="chat" size={18} /></span>Napisz do nas</Link>
                <button type="button" onClick={() => go('data')}><span className="sq"><Icon n="user" size={18} /></span>Dane konta</button>
              </div>
            </section>
          </div>
        </>}
        {tab === 'orders' && (orders.length === 0 ? (
          <div className="notice">Nie masz jeszcze zamówień. <Link href="/sklep" className="link-arrow" style={{ marginLeft: 8 }}>Przejdź do sklepu</Link></div>
        ) : (
          <div className="grid">{orders.map((o) => (
            <div className="glass pn-c" key={o.number}>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
                <div><b style={{ fontSize: 18 }}>{o.number}</b><div className="muted" style={{ fontSize: 13 }}>{new Date(o.created_at).toLocaleString('pl-PL', { timeZone: 'Europe/Warsaw' })}</div></div>
                <span className={'badge ' + STATUS[o.status]?.[1]}>{STATUS[o.status]?.[0] ?? o.status}</span>
              </div>
              <Timeline status={o.status} />
              <ul className="flist" style={{ margin: '16px 0' }}>{o.items.map((i, k) => <li key={k}>{i.name}{i.size ? ` (${i.size})` : ''} × {i.qty}</li>)}</ul>
              <div className="muted" style={{ fontSize: 14 }}>{o.shipping_method === 'inpost' ? `Paczkomat InPost: ${o.locker}` : 'Odbiór osobisty: klub Spartan Chorzów'}{o.tracking ? ` · numer przesyłki: ${o.tracking}` : ''}</div>
              <div className="sumrow total"><span>Razem</span><span>{money(o.total_cents)}</span></div>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 14 }}><a className="btn btn-sm" href={`/api/dokument/${o.number}`} target="_blank" rel="noopener noreferrer">Potwierdzenie / drukuj</a><Link className="btn btn-sm" href="/kontakt">Zapytaj o zamówienie</Link></div>
            </div>))}
          </div>
        ))}
        {tab === 'msgs' && (msgs.length === 0 ? (
          <div className="notice">Nie masz jeszcze wiadomości. <Link href="/kontakt" className="link-arrow" style={{ marginLeft: 8 }}>Napisz do nas</Link></div>
        ) : (
          <div className="grid">{msgs.map((m) => (
            <div className="glass pn-c" key={m.id}>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}><span className="tag blue">{KIND[m.kind] ?? m.kind}</span><small className="muted">{new Date(m.created_at).toLocaleString('pl-PL', { timeZone: 'Europe/Warsaw' })} · status: {m.status}</small></div>
              <p style={{ whiteSpace: 'pre-wrap', margin: '12px 0 0' }}>{m.payload['Wiadomość'] ?? ''}</p>
              {m.replies?.map((r, i) => <div className="notice ok" key={i} style={{ marginTop: 12 }}><small className="muted">Odpowiedź · {new Date(r.at).toLocaleString('pl-PL', { timeZone: 'Europe/Warsaw' })}</small><div style={{ whiteSpace: 'pre-wrap' }}>{r.body}</div></div>)}
            </div>))}
          </div>
        ))}
        {tab === 'data' && (
          <form className="glass form pn-form" onSubmit={(e) => save(e, 'data')}>
            <div className="field"><label htmlFor="d-name">Imię i nazwisko</label><input id="d-name" name="name" defaultValue={user.name} required maxLength={120} /></div>
            <div className="field"><label htmlFor="d-phone">Telefon</label><input id="d-phone" name="phone" defaultValue={user.phone} maxLength={30} /></div>
            <div className="field"><label>E-mail</label><input value={user.email} disabled /></div>
            <label className="check"><input type="checkbox" name="marketing" defaultChecked={user.marketing} /><span>Chcę dostawać informacje o dropach.</span></label>
            <button className="btn btn-primary" disabled={busy}>Zapisz</button><div className={'msg ' + (msg?.kind ?? '')}>{msg?.text}</div>
          </form>
        )}
        {tab === 'pw' && (
          <form className="glass form pn-form" onSubmit={(e) => save(e, 'pw')}>
            <div className="field"><label htmlFor="p-old">Obecne hasło</label><input id="p-old" name="password" type="password" required autoComplete="current-password" /></div>
            <div className="field"><label htmlFor="p-new">Nowe hasło (min. 10 znaków)</label><input id="p-new" name="newPassword" type="password" required minLength={10} autoComplete="new-password" /></div>
            <button className="btn btn-primary" disabled={busy}>Zmień hasło</button><div className={'msg ' + (msg?.kind ?? '')}>{msg?.text}</div>
          </form>
        )}
    </PanelFrame>
  );
}
