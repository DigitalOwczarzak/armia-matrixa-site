'use client';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { Logo } from '@/components/Logo';
import { ThemeToggle } from '@/components/ThemeToggle';
import { NavIcon, PanelShell, Roll, Skel } from '@/components/Panel';
import { DEFAULT_SETTINGS, money } from '@/content/shop';

type Row = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
const TABS = [['dash', 'Przegląd'], ['orders', 'Zamówienia'], ['products', 'Produkty'], ['settings', 'Odliczanie i strona'], ['submissions', 'Zgłoszenia'], ['partners', 'Partnerzy'], ['push', 'Push i aplikacja'], ['subscribers', 'Lista e-mail'], ['mailing', 'Mailing'], ['customers', 'Klienci'], ['security', 'Bezpieczeństwo']] as const;
type Tab = (typeof TABS)[number][0];
const ORDER_STATUS: Record<string, [string, string]> = { pending: ['Oczekuje', 'warn'], paid: ['Opłacone', 'ok'], packed: ['Spakowane', 'blue'], shipped: ['Wysłane', 'blue'], delivered: ['Dostarczone', 'ok'], cancelled: ['Anulowane', 'bad'], refunded: ['Zwrócone', 'bad'] };

async function api(resource: string, method = 'GET', body?: unknown, qs = '') {
  const r = await fetch(`/api/admin/${resource}${qs}`, { method, headers: body ? { 'Content-Type': 'application/json' } : undefined, body: body ? JSON.stringify(body) : undefined });
  const j = await r.json().catch(() => ({ ok: false, message: 'Błąd odpowiedzi.' }));
  return { ok: r.ok && j.ok !== false, j };
}
const fmt = (d: string | null) => (d ? new Date(d).toLocaleString('pl-PL', { timeZone: 'Europe/Warsaw', dateStyle: 'short', timeStyle: 'short' }) : '—');
const toLocalInput = (iso: string | null) => { if (!iso) return ''; const d = new Date(iso); const p = (n: number) => String(n).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`; };

export function AdminApp({ admin }: { admin: { email: string; name: string } }) {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>('dash');
  const [toast, setToast] = useState('');
  const say = useCallback((t: string) => { setToast(t); setTimeout(() => setToast(''), 2400); }, []);
  const logout = async () => { await api('logout', 'POST', {}); router.refresh(); };

  return (
    <PanelShell className="dash is-admin" title="Panel administratora">
      <aside className="side">
        <div className="mlogo"><img className="mlogo-c" src="/logos/am-color.webp" alt="ARMIA MATRIXA™" width="64" height="45" /></div>
        {TABS.map(([k, l]) => <button key={k} className={'sl' + (tab === k ? ' on' : '')} onClick={() => setTab(k)}><NavIcon k={k} /><span>{l}</span></button>)}
        <div className="sp" />
        <div style={{ padding: '4px 12px' }}><ThemeToggle /></div>
        <button className="sl" onClick={logout}><NavIcon k="out" /><span>Wyloguj ({admin.email.split('@')[0]})</span></button>
      </aside>
      <div className="dash-main">
        <div className="atop">
          <div><small className="live"><i />Dane na żywo</small><div className="hello">Cześć, <b>{admin.name.split(' ')[0] || 'Admin'}</b></div></div>
          <a className="btn btn-sm" href="/" target="_blank" rel="noreferrer">Podgląd strony ↗</a>
        </div>
        <div key={tab} className="tabin">
        {tab === 'dash' && <Dashboard />}
        {tab === 'orders' && <Orders say={say} />}
        {tab === 'products' && <Products say={say} />}
        {tab === 'settings' && <Settings say={say} />}
        {tab === 'submissions' && <Submissions say={say} />}
        {tab === 'partners' && <Partners say={say} />}
        {tab === 'push' && <PushPanel say={say} />}
        {tab === 'subscribers' && <Subscribers say={say} />}
        {tab === 'mailing' && <Mailing say={say} />}
        {tab === 'customers' && <Customers />}
        {tab === 'security' && <Security say={say} />}
        </div>
      </div>
      <div className={'toast' + (toast ? ' on' : '')} role="status">{toast}</div>
    </PanelShell>
  );
}

function useRows(resource: string) {
  const [rows, setRows] = useState<Row[] | null>(null);
  const [err, setErr] = useState('');
  const load = useCallback(async () => { const { ok, j } = await api(resource); if (ok) { setRows(j.rows); setErr(''); } else setErr(j.message || 'Błąd.'); }, [resource]);
  useEffect(() => { load(); }, [load]);
  return { rows, err, load };
}
const Title = ({ children, sub }: { children: ReactNode; sub?: string }) => <div className="dash-top"><div><h1>{children}</h1>{sub && <p className="muted" style={{ margin: 0 }}>{sub}</p>}</div></div>;
const Err = ({ e }: { e: string }) => (e ? <div className="notice err">{e}</div> : null);

function Dashboard() {
  const [s, setS] = useState<Row | null>(null);
  const [err, setErr] = useState('');
  useEffect(() => { api('stats').then(({ ok, j }) => (ok ? setS(j) : setErr(j.message))); }, []);
  return (
    <>
      <Title sub="Podsumowanie sklepu i strony">Przegląd</Title>
      <Err e={err} />
      {!s && !err && <><Skel /><div className="card skel" style={{ height: 220, marginBottom: 26 }} /></>}
      {s && (<>
        <div className="kpis">
          <div className="card kpi"><small>Przychód (opłacone)</small><b><Roll to={Number(s.orders.revenue)} f={money} /></b></div>
          <div className="card kpi"><small>Zamówienia opłacone</small><b><Roll to={Number(s.orders.paid)} /></b></div>
          <div className="card kpi"><small>Do spakowania</small><b><Roll to={Number(s.orders.to_pack)} /></b></div>
          <div className="card kpi"><small>Nowe zgłoszenia</small><b><Roll to={Number(s.submissions.new_msgs)} /></b></div>
          <div className="card kpi"><small>Zapisani na start</small><b><Roll to={Number(s.subscribers)} /></b></div>
          <div className="card kpi"><small>Klienci z kontem</small><b><Roll to={Number(s.customers)} /></b></div>
        </div>
        <div className="card" style={{ marginBottom: 26 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', flexWrap: 'wrap', gap: 8 }}><h2 className="h3">Przychód · 30 dni</h2><span className="muted">{money(s.daily.reduce((a: number, d: Row) => a + Number(d.cents), 0))}</span></div>
          <Bars data={s.daily} />
        </div>
        <div className="kpis">
          <div className="card kpi"><small>Średnia wartość zamówienia</small><b><Roll to={Number(s.growth?.aov ?? 0)} f={money} /></b></div>
          <div className="card kpi"><small>Nowi klienci · 30 dni</small><b><Roll to={Number(s.growth?.customers30 ?? 0)} /></b></div>
          <div className="card kpi"><small>Nowi zapisani · 30 dni</small><b><Roll to={Number(s.growth?.subs30 ?? 0)} /></b></div>
          <div className="card kpi"><small>Oczekują na płatność</small><b><Roll to={Number(s.orders.pending)} /></b></div>
        </div>
        <div className="grid g3" style={{ marginBottom: 26 }}>
          <div className="card"><h2 className="h3" style={{ marginBottom: 12 }}>Zamówienia wg statusu</h2><Hbars rows={(s.byStatus ?? []).map((r: Row) => [ORDER_STATUS[r.status]?.[0] ?? r.status, r.n])} /></div>
          <div className="card"><h2 className="h3" style={{ marginBottom: 12 }}>Najlepsze produkty</h2><Hbars rows={(s.top ?? []).map((r: Row) => [r.name, Number(r.cents), money(Number(r.cents)) + ' · ' + r.qty + ' szt.'])} /></div>
          <div className="card"><h2 className="h3" style={{ marginBottom: 12 }}>Zgłoszenia wg typu</h2><Hbars rows={(s.byKind ?? []).map((r: Row) => [({ kontakt: 'Kontakt', wspolpraca: 'Współpraca', trening: 'Treningi' } as Row)[r.kind] ?? r.kind, r.n, r.n + ' (nowe: ' + r.new_n + ')'])} /></div>
        </div>
        <h2 className="h3" style={{ margin: '10px 0 14px' }}>Ostatnie zamówienia</h2>
        <div className="tbl-wrap"><table className="tbl"><thead><tr><th>Numer</th><th>Klient</th><th>Status</th><th>Kwota</th><th>Data</th></tr></thead><tbody>
          {s.recent.length === 0 && <tr><td colSpan={5} className="muted">Brak zamówień.</td></tr>}
          {s.recent.map((o: Row) => <tr key={o.number}><td><b>{o.number}</b></td><td>{o.name}</td><td><span className={'badge ' + ORDER_STATUS[o.status]?.[1]}>{ORDER_STATUS[o.status]?.[0]}</span></td><td>{money(o.total_cents)}</td><td>{fmt(o.created_at)}</td></tr>)}
        </tbody></table></div>
      </>)}
    </>
  );
}

function Hbars({ rows }: { rows: [string, number, string?][] }) {
  const max = Math.max(1, ...rows.map((r) => r[1]));
  if (!rows.length) return <p className="muted" style={{ margin: 0 }}>Brak danych.</p>;
  return <div style={{ display: 'grid', gap: 10 }}>{rows.map(([l, v, t]) => <div key={l}><div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, gap: 8 }}><span>{l}</span><b>{t ?? v}</b></div><div className="bar"><i className="bar-fill on" style={{ ['--w' as string]: `${Math.max(4, (v / max) * 100)}%` }} /></div></div>)}</div>;
}

function Bars({ data }: { data: Row[] }) {
  const days = Array.from({ length: 30 }, (_, i) => { const d = new Date(Date.now() - (29 - i) * 864e5); return d.toISOString().slice(0, 10); });
  const m = Object.fromEntries(data.map((d) => [String(d.d).slice(0, 10), Number(d.cents)]));
  const vals = days.map((d) => m[d] ?? 0);
  const max = Math.max(1, ...vals);
  return (
    <svg viewBox="0 0 300 90" preserveAspectRatio="none" style={{ width: '100%', height: 140, marginTop: 14 }} role="img" aria-label="Wykres przychodu z 30 dni">
      {[0, 1, 2, 3].map((i) => <line key={i} x1="0" x2="300" y1={8 + i * 24} y2={8 + i * 24} stroke="var(--line)" strokeWidth=".5" vectorEffect="non-scaling-stroke" />)}
      {vals.map((v, i) => { const h = (v / max) * 72; return <rect key={i} x={i * 10 + 1.5} y={80 - h} width="7" height={Math.max(h, v ? 1 : 0.6)} fill="var(--blue)" opacity={v ? 0.95 : 0.25}><title>{days[i]}: {money(v)}</title></rect>; })}
    </svg>
  );
}

function Orders({ say }: { say: (t: string) => void }) {
  const { rows, err, load } = useRows('orders');
  const [open, setOpen] = useState<Row | null>(null);
  const [filter, setFilter] = useState('');
  const save = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget).entries());
    const { ok, j } = await api('orders', 'PATCH', { id: open!.id, status: f.status, tracking: f.tracking, note: f.note, notify: f.notify === 'on' });
    if (ok) { say('Zapisano'); setOpen(null); load(); } else say(j.message || 'Błąd');
  };
  const shown = (rows ?? []).filter((o) => !filter || o.status === filter);
  return (
    <>
      <Title sub="Zmieniaj statusy, dodawaj numery przesyłek i powiadamiaj klientów">Zamówienia</Title>
      <Err e={err} />
      <div className="toolbar"><select className="inp" style={{ width: 220 }} value={filter} onChange={(e) => setFilter(e.target.value)} aria-label="Filtr statusu"><option value="">Wszystkie statusy</option>{Object.entries(ORDER_STATUS).map(([k, [l]]) => <option key={k} value={k}>{l}</option>)}</select><button className="btn btn-sm" onClick={load}>Odśwież</button></div>
      <div className="tbl-wrap"><table className="tbl"><thead><tr><th>Numer</th><th>Klient</th><th>Produkty</th><th>Dostawa</th><th>Status</th><th>Kwota</th><th>Data</th><th /></tr></thead><tbody>
        {rows && shown.length === 0 && <tr><td colSpan={8} className="muted">Brak zamówień.</td></tr>}
        {shown.map((o) => (
          <tr key={o.id}>
            <td><b>{o.number}</b></td>
            <td>{o.name}<br /><small className="muted">{o.email} · {o.phone}</small></td>
            <td>{(o.items as Row[]).map((i, k) => <div key={k}>{i.name}{i.size ? ` (${i.size})` : ''} × {i.qty}</div>)}</td>
            <td>{o.shipping_method === 'inpost' ? `InPost ${o.locker}` : 'Odbiór: Spartan'}{o.tracking && <><br /><small className="muted">{o.tracking}</small></>}</td>
            <td><span className={'badge ' + ORDER_STATUS[o.status]?.[1]}>{ORDER_STATUS[o.status]?.[0]}</span></td>
            <td>{money(o.total_cents)}</td><td>{fmt(o.created_at)}</td>
            <td style={{ whiteSpace: 'nowrap' }}><button className="btn btn-sm" onClick={() => setOpen(o)}>Edytuj</button> <a className="btn btn-sm" href={`/api/dokument/${o.number}`} target="_blank" rel="noopener noreferrer">Dokument</a></td>
          </tr>))}
      </tbody></table></div>
      {open && (
        <Modal title={`Zamówienie ${open.number}`} onClose={() => setOpen(null)}>
          <form className="form" onSubmit={save}>
            <div className="field"><label>Status</label><select name="status" defaultValue={open.status}>{Object.entries(ORDER_STATUS).map(([k, [l]]) => <option key={k} value={k}>{l}</option>)}</select></div>
            <div className="field"><label>Numer przesyłki</label><input name="tracking" defaultValue={open.tracking ?? ''} maxLength={60} /></div>
            <div className="field"><label>Notatka (wewnętrzna)</label><textarea name="note" defaultValue={open.note ?? ''} style={{ minHeight: 90 }} maxLength={500} /></div>
            <label className="check"><input type="checkbox" name="notify" /><span>Wyślij klientowi e-mail o zmianie statusu (spakowane, wysłane, dostarczone, anulowane, zwrot).</span></label>
            <button className="btn btn-primary">Zapisz</button>
          </form>
          {open.shipping_method === 'inpost' && (
            <div style={{ marginTop: 18, paddingTop: 18, borderTop: '1px solid var(--line)', display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
              {open.inpost_shipment_id ? <a className="btn btn-sm" href={`/api/inpost/label?id=${open.id}`} target="_blank" rel="noreferrer">Etykieta InPost (PDF)</a>
                : <button className="btn btn-sm" onClick={async () => { const { ok, j } = await api('inpost', 'POST', { id: open.id }); say(ok ? 'Przesyłka InPost utworzona' : j.message || 'Błąd'); if (ok) { setOpen(null); load(); } }}>Utwórz przesyłkę InPost</button>}
              <small className="muted">Paczkomat: {open.locker}</small>
            </div>
          )}
        </Modal>
      )}
    </>
  );
}

function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  return (
    <div className="search-veil on" style={{ alignItems: 'center', padding: 16, overflow: 'auto' }} onMouseDown={(e) => e.target === e.currentTarget && onClose()} role="dialog" aria-modal="true" aria-label={title}>
      <div className="search-box" style={{ width: 'min(720px,100%)', maxHeight: '92vh', overflow: 'auto', padding: 28 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}><h2 className="h3">{title}</h2><button className="ibtn" onClick={onClose} aria-label="Zamknij"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18" /></svg></button></div>
        {children}
      </div>
    </div>
  );
}

function Products({ say }: { say: (t: string) => void }) {
  const { rows, err, load } = useRows('products');
  const [edit, setEdit] = useState<Row | null>(null);
  const blank: Row = { slug: '', name: '', tagline: '', description: '', includes: [], price_cents: null, compare_cents: null, status: 'draft', drop_name: '', starts_at: null, ends_at: null, ships_text: '', images: [], sizes: [], limit_qty: null, free_shipping: false, sort: (rows?.length ?? 0) + 1 };
  const save = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget).entries());
    const price = (v: FormDataEntryValue) => (String(v).trim() === '' ? null : Math.round(parseFloat(String(v).replace(',', '.')) * 100));
    const { ok, j } = await api('products', 'POST', { ...f, price_cents: price(f.price), compare_cents: price(f.compare), free_shipping: f.free_shipping === 'on', starts_at: f.starts_at || null, ends_at: f.ends_at || null });
    if (ok) { say('Zapisano produkt'); setEdit(null); load(); } else say(j.message || 'Błąd');
  };
  const del = async (slug: string) => { if (!confirm(`Usunąć produkt ${slug}?`)) return; const { ok } = await api('products', 'DELETE', undefined, `?slug=${encodeURIComponent(slug)}`); if (ok) { say('Usunięto'); load(); } };
  return (
    <>
      <Title sub="Status „Zaplanowany” otwiera się sam o wyznaczonej godzinie; „Otwarty” sprzedaje od razu do końca pre-orderu">Produkty</Title>
      <Err e={err} />
      <div className="toolbar"><button className="btn btn-primary btn-sm" onClick={() => setEdit(blank)}>+ Nowy produkt</button></div>
      <div className="tbl-wrap"><table className="tbl"><thead><tr><th>Produkt</th><th>Status</th><th>Cena</th><th>Start</th><th>Koniec</th><th /></tr></thead><tbody>
        {(rows ?? []).map((p) => (
          <tr key={p.slug}><td><b>{p.name}</b><br /><small className="muted">{p.slug} · {p.drop_name}</small></td>
            <td><span className={'badge ' + (p.status === 'open' ? 'ok' : p.status === 'upcoming' ? 'warn' : p.status === 'closed' ? 'bad' : '')}>{{ draft: 'Szkic', upcoming: 'Zaplanowany', open: 'Otwarty', closed: 'Zamknięty' }[p.status as string]}</span></td>
            <td>{money(p.price_cents)}</td><td>{fmt(p.starts_at)}</td><td>{fmt(p.ends_at)}</td>
            <td style={{ whiteSpace: 'nowrap' }}><button className="btn btn-sm" onClick={() => setEdit(p)}>Edytuj</button> <button className="rm" onClick={() => del(p.slug)}>Usuń</button></td></tr>))}
      </tbody></table></div>
      {edit && (
        <Modal title={edit.slug ? `Edycja: ${edit.name}` : 'Nowy produkt'} onClose={() => setEdit(null)}>
          <form className="form" onSubmit={save}>
            <div className="row2">
              <div className="field"><label>Nazwa</label><input name="name" defaultValue={edit.name} required maxLength={160} /></div>
              <div className="field"><label>Slug (adres)</label><input name="slug" defaultValue={edit.slug} required readOnly={Boolean(edit.slug)} pattern="[a-z0-9][a-z0-9\-]{1,58}" /></div>
            </div>
            <div className="row2">
              <div className="field"><label>Cena (zł)</label><input name="price" defaultValue={edit.price_cents != null ? (edit.price_cents / 100).toFixed(2) : ''} inputMode="decimal" /></div>
              <div className="field"><label>Cena „przed” (zł, opcjonalnie)</label><input name="compare" defaultValue={edit.compare_cents != null ? (edit.compare_cents / 100).toFixed(2) : ''} inputMode="decimal" /></div>
            </div>
            <div className="row2">
              <div className="field"><label>Status</label><select name="status" defaultValue={edit.status}><option value="draft">Szkic (ukryty)</option><option value="upcoming">Zaplanowany (otwiera się sam)</option><option value="open">Otwarty</option><option value="closed">Zamknięty</option></select></div>
              <div className="field"><label>Nazwa dropu</label><input name="drop_name" defaultValue={edit.drop_name} maxLength={120} /></div>
            </div>
            <div className="row2">
              <div className="field"><label>Start pre-orderu</label><input name="starts_at" type="datetime-local" defaultValue={toLocalInput(edit.starts_at)} /></div>
              <div className="field"><label>Koniec pre-orderu</label><input name="ends_at" type="datetime-local" defaultValue={toLocalInput(edit.ends_at)} /></div>
            </div>
            <div className="field"><label>Podtytuł</label><input name="tagline" defaultValue={edit.tagline} maxLength={200} /></div>
            <div className="field"><label>Opis</label><textarea name="description" defaultValue={edit.description} maxLength={4000} /></div>
            <div className="field"><label>Co zawiera (jedna pozycja w linii)</label><textarea name="includes" defaultValue={(edit.includes as string[]).join('\n')} style={{ minHeight: 90 }} /></div>
            <div className="row2">
              <div className="field"><label>Rozmiary (po przecinku, puste = bez rozmiaru)</label><input name="sizes" defaultValue={(edit.sizes as string[]).join(', ')} /></div>
              <div className="field"><label>Limit sztuk (puste = bez limitu)</label><input name="limit_qty" defaultValue={edit.limit_qty ?? ''} inputMode="numeric" /></div>
            </div>
            <div className="field"><label>Zdjęcia (adresy, jedno w linii, np. /products/koszulka.png)</label><textarea name="images" defaultValue={(edit.images as string[]).join('\n')} style={{ minHeight: 80 }} /></div>
            <div className="row2">
              <div className="field"><label>Informacja o wysyłce</label><input name="ships_text" defaultValue={edit.ships_text} maxLength={200} /></div>
              <div className="field"><label>Kolejność</label><input name="sort" defaultValue={edit.sort} inputMode="numeric" /></div>
            </div>
            <label className="check"><input type="checkbox" name="free_shipping" defaultChecked={edit.free_shipping} /><span>Darmowa wysyłka InPost przy tym produkcie</span></label>
            <button className="btn btn-primary">Zapisz produkt</button>
          </form>
        </Modal>
      )}
    </>
  );
}

function Settings({ say }: { say: (t: string) => void }) {
  const [v, setV] = useState<Row | null>(null);
  useEffect(() => { api('settings').then(({ j }) => setV(j.values ?? {})); }, []);
  const save = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget).entries());
    const { ok, j } = await api('settings', 'POST', f);
    say(ok ? 'Zapisano ustawienia' : j.message || 'Błąd');
  };
  if (!v) return <Title>Ładowanie…</Title>;
  return (
    <>
      <Title sub="Odliczanie w menu przy SKLEP, na stronie głównej i w sklepie">Odliczanie i strona</Title>
      <form className="card form" style={{ maxWidth: 760 }} onSubmit={save}>
        <div className="field"><label>Start kolejnego pre-orderu</label><input name="next_drop_at" type="datetime-local" defaultValue={toLocalInput(v.next_drop_at ?? '2027-01-02T19:20:00+01:00')} required /></div>
        <div className="field"><label>Tytuł odliczania</label><input name="next_drop_title" defaultValue={v.next_drop_title ?? 'Kolejny pre-order'} maxLength={120} /></div>
        <div className="field"><label>Opis odliczania</label><textarea name="next_drop_text" defaultValue={v.next_drop_text ?? ''} style={{ minHeight: 90 }} maxLength={600} /></div>
        <div className="field"><label>Postęp produkcji BOXa (0–100%, 0 = ukryj pasek)</label><input name="box_progress" defaultValue={v.box_progress ?? 0} inputMode="numeric" /></div>
        <div className="notice" style={{ margin: '4px 0 14px' }}>Statystyki zasięgów (animowane liczniki na stronie głównej i w zakładce Statystyki). Wpisz aktualną liczbę obserwujących, np. 46200.</div>
        {([['stat_instagram', 'Instagram: obserwujący'], ['stat_tiktok', 'TikTok: obserwujący'], ['stat_facebook', 'Facebook: obserwujący'], ['stat_youtube', 'YouTube: subskrybenci (0 = ukryj liczbę)'], ['stat_likes', 'Łączna liczba polubień']] as const).map(([k, l]) => (
          <div className="field" key={k}><label>{l}</label><input name={k} inputMode="numeric" defaultValue={v[k] ?? DEFAULT_SETTINGS[k]} /></div>
        ))}
        <div className="field"><label>Wideo w hero (adres MP4)</label><input name="hero_video" defaultValue={v.hero_video ?? ''} placeholder="/video/hero.mp4" /></div>
        <div className="field"><label>Zdjęcie w hero (adres)</label><input name="hero_image" defaultValue={v.hero_image ?? ''} placeholder="/img/hero.webp" /></div>
        <div className="field"><label>Taśma informacyjna (jedna linia = jeden komunikat, puste = domyślna)</label><textarea name="ticker" defaultValue={(v.ticker as string[] | undefined)?.join('\n') ?? ''} style={{ minHeight: 140 }} /></div>
        <button className="btn btn-primary">Zapisz</button>
      </form>
    </>
  );
}

function Submissions({ say }: { say: (t: string) => void }) {
  const { rows, err, load } = useRows('submissions');
  const [kind, setKind] = useState(''); const [st, setSt] = useState('');
  const [reply, setReply] = useState<Row | null>(null);
  const setStatus = async (id: number, status: string) => { const { ok } = await api('submissions', 'PATCH', { id, status }); if (ok) load(); };
  const del = async (id: number) => { if (!confirm('Usunąć zgłoszenie?')) return; const { ok } = await api('submissions', 'DELETE', undefined, `?id=${id}`); if (ok) { say('Usunięto'); load(); } };
  const send = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget).entries());
    const { ok, j } = await api('reply', 'POST', { id: reply!.id, subject: f.subject, body: f.body });
    if (ok) { say(j.sent ? 'Odpowiedź wysłana e-mailem' : 'Zapisano (e-mail nie został wysłany: brak konfiguracji Resend)'); setReply(null); load(); } else say(j.message || 'Błąd');
  };
  const KIND: Row = { kontakt: 'Kontakt', wspolpraca: 'Współpraca', trening: 'Trening' };
  const shown = (rows ?? []).filter((s) => (!kind || s.kind === kind) && (!st || s.status === st));
  const cnt = (v: string) => (rows ?? []).filter((s) => s.status === v).length;
  return (
    <>
      <Title sub="Wszystkie formularze w jednym miejscu: filtruj, odpowiadaj z panelu i zmieniaj statusy">Zgłoszenia</Title><Err e={err} />
      <div className="kpis"><div className="card kpi"><small>Nowe</small><b>{cnt('nowe')}</b></div><div className="card kpi"><small>W toku</small><b>{cnt('w toku')}</b></div><div className="card kpi"><small>Zrobione</small><b>{cnt('zrobione')}</b></div><div className="card kpi"><small>Wszystkie</small><b>{(rows ?? []).length}</b></div></div>
      <div className="toolbar">
        <select className="inp" style={{ width: 200 }} value={kind} onChange={(e) => setKind(e.target.value)} aria-label="Typ"><option value="">Wszystkie typy</option>{Object.entries(KIND).map(([k, l]) => <option key={k} value={k}>{l as string}</option>)}</select>
        <select className="inp" style={{ width: 200 }} value={st} onChange={(e) => setSt(e.target.value)} aria-label="Status"><option value="">Wszystkie statusy</option><option>nowe</option><option>w toku</option><option>zrobione</option></select>
      </div>
      <div className="grid">
        {rows && shown.length === 0 && <div className="notice">Brak zgłoszeń.</div>}
        {shown.map((s) => (
          <div className="card" key={s.id}>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
              <div><span className="tag blue">{KIND[s.kind] ?? s.kind}</span> <b style={{ marginLeft: 8 }}>{s.name}</b> <a href={`mailto:${s.email}`} className="muted" style={{ marginLeft: 8 }}>{s.email}</a>{s.phone && <span className="muted"> · {s.phone}</span>}</div>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}><small className="muted">{fmt(s.created_at)}</small>
                <select className="inp" style={{ minHeight: 38, width: 130, padding: '6px 12px' }} value={s.status} onChange={(e) => setStatus(s.id, e.target.value)}><option>nowe</option><option>w toku</option><option>zrobione</option></select>
                <button className="btn btn-sm btn-primary" onClick={() => setReply(s)}>Odpowiedz</button>
                <button className="rm" onClick={() => del(s.id)}>Usuń</button></div>
            </div>
            <dl style={{ margin: '14px 0 0', display: 'grid', gridTemplateColumns: 'minmax(120px,auto) 1fr', gap: '6px 16px', fontSize: 14 }}>
              {Object.entries(s.payload as Record<string, string>).map(([k, val]) => <><dt className="muted" key={k + 'k'}>{k}</dt><dd key={k + 'v'} style={{ margin: 0, whiteSpace: 'pre-wrap' }}>{val}</dd></>)}
            </dl>
            {(s.replies as Row[] | undefined)?.length ? <div style={{ marginTop: 16, borderTop: '1px solid var(--line)', paddingTop: 12, display: 'grid', gap: 8 }}>{(s.replies as Row[]).map((r, i) => <div key={i} className="notice ok" style={{ margin: 0 }}><small className="muted">{fmt(r.at)} · {r.by} · {r.sent ? 'wysłano e-mailem' : 'tylko zapis'}</small><div style={{ whiteSpace: 'pre-wrap' }}>{r.body}</div></div>)}</div> : null}
          </div>))}
      </div>
      {reply && (
        <Modal title={`Odpowiedź dla: ${reply.name}`} onClose={() => setReply(null)}>
          <form className="form" onSubmit={send}>
            <div className="field"><label>Do</label><input value={reply.email} disabled /></div>
            <div className="field"><label>Temat</label><input name="subject" defaultValue="Odpowiedź na Twoją wiadomość · ARMIA MATRIXA™" maxLength={150} /></div>
            <div className="field"><label>Treść</label><textarea name="body" required minLength={3} maxLength={5000} style={{ minHeight: 180 }} /></div>
            <button className="btn btn-primary">Wyślij odpowiedź</button>
          </form>
        </Modal>
      )}
    </>
  );
}

function Mailing({ say }: { say: (t: string) => void }) {
  const [busy, setBusy] = useState(false);
  const go = async (e: React.FormEvent<HTMLFormElement>, test: boolean) => {
    e.preventDefault();
    const form = e.currentTarget.form ?? e.currentTarget;
    const f = Object.fromEntries(new FormData(form as HTMLFormElement).entries());
    if (!test && !confirm('Wysłać wiadomość do wybranej grupy odbiorców?')) return;
    setBusy(true);
    const { ok, j } = await api('mailing', 'POST', { ...f, cta: f.cta === 'on', test });
    setBusy(false);
    say(ok ? `Wysłano ${j.sent} z ${j.total} wiadomości` : j.message || 'Błąd');
  };
  return (
    <>
      <Title sub="Wiadomości do zapisanych na start dropu lub klientów ze zgodą marketingową">Mailing</Title>
      <form className="card form" style={{ maxWidth: 760 }} onSubmit={(e) => go(e, false)}>
        <div className="field"><label>Odbiorcy</label><select name="audience" defaultValue="subscribers"><option value="subscribers">Zapisani na powiadomienie o starcie (aktywni)</option><option value="customers">Klienci ze zgodą marketingową</option></select></div>
        <div className="field"><label>Temat</label><input name="subject" required minLength={3} maxLength={150} /></div>
        <div className="field"><label>Treść</label><textarea name="body" required minLength={10} maxLength={8000} style={{ minHeight: 200 }} /></div>
        <label className="check"><input type="checkbox" name="cta" defaultChecked /><span>Dodaj przycisk „Odwiedź sklep”.</span></label>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}><button type="button" className="btn" disabled={busy} onClick={(e) => go(e as unknown as React.FormEvent<HTMLFormElement>, true)}>Wyślij test do siebie</button><button className="btn btn-primary" disabled={busy}>{busy ? 'Wysyłam…' : 'Wyślij do odbiorców'}</button></div>
        <p className="muted" style={{ fontSize: 13, margin: 0 }}>Wymaga skonfigurowanego Resend. Do jednej wysyłki maksymalnie 500 odbiorców.</p>
      </form>
    </>
  );
}

function Partners({ say }: { say: (t: string) => void }) {
  const { rows, err, load } = useRows('partners');
  const [edit, setEdit] = useState<Row | null>(null);
  const save = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget).entries());
    const { ok, j } = await api('partners', 'POST', { ...f, is_new: f.is_new === 'on', active: f.active === 'on' });
    if (ok) { say('Zapisano'); setEdit(null); load(); } else say(j.message || 'Błąd');
  };
  const del = async (slug: string) => { if (!confirm(`Usunąć ${slug}?`)) return; const { ok } = await api('partners', 'DELETE', undefined, `?slug=${encodeURIComponent(slug)}`); if (ok) { say('Usunięto'); load(); } };
  const blank: Row = { slug: '', name: '', grp: 'partner', logo: '', url: '', text: '', cta: '', role: '', is_new: false, active: true, sort: (rows?.length ?? 0) + 1 };
  return (
    <>
      <Title sub="Logotyp: nazwa pliku z /public/logos bez .png (biały PNG z przezroczystością; na stronie sam zmienia się na niebieski)">Partnerzy, sponsorzy i kluby</Title><Err e={err} />
      <div className="toolbar"><button className="btn btn-primary btn-sm" onClick={() => setEdit(blank)}>+ Nowy partner</button></div>
      <div className="tbl-wrap"><table className="tbl"><thead><tr><th>Nazwa</th><th>Grupa</th><th>Logo</th><th>Link</th><th>Aktywny</th><th /></tr></thead><tbody>
        {(rows ?? []).map((p) => <tr key={p.slug}><td><b>{p.name}</b></td><td>{p.grp}</td><td>{p.logo}</td><td>{p.url ? <a href={p.url} target="_blank" rel="noopener noreferrer" className="muted">{p.url.replace(/^https?:\/\//, '').slice(0, 34)}</a> : <span className="badge warn">brak linku</span>}</td><td>{p.active ? 'tak' : 'nie'}</td><td style={{ whiteSpace: 'nowrap' }}><button className="btn btn-sm" onClick={() => setEdit(p)}>Edytuj</button> <button className="rm" onClick={() => del(p.slug)}>Usuń</button></td></tr>)}
      </tbody></table></div>
      {edit && (
        <Modal title={edit.slug ? `Edycja: ${edit.name}` : 'Nowy partner'} onClose={() => setEdit(null)}>
          <form className="form" onSubmit={save}>
            <div className="row2"><div className="field"><label>Nazwa</label><input name="name" defaultValue={edit.name} required /></div><div className="field"><label>Slug</label><input name="slug" defaultValue={edit.slug} required readOnly={Boolean(edit.slug)} pattern="[a-z0-9][a-z0-9\-]{1,58}" /></div></div>
            <div className="row2"><div className="field"><label>Grupa</label><select name="grp" defaultValue={edit.grp}><option value="partner">Partner</option><option value="sponsor">Sponsor</option><option value="klub">Klub</option><option value="inni">Pozostali</option></select></div><div className="field"><label>Logo (plik w /public/logos)</label><input name="logo" defaultValue={edit.logo} /></div></div>
            <div className="field"><label>Adres strony (https://…)</label><input name="url" defaultValue={edit.url} /></div>
            <div className="field"><label>Opis</label><textarea name="text" defaultValue={edit.text} style={{ minHeight: 100 }} /></div>
            <div className="row2"><div className="field"><label>Tekst przycisku (opcjonalnie)</label><input name="cta" defaultValue={edit.cta ?? ''} /></div><div className="field"><label>Rola (np. Menadżer MATRIXA)</label><input name="role" defaultValue={edit.role ?? ''} /></div></div>
            <div className="row2"><div className="field"><label>Kolejność</label><input name="sort" defaultValue={edit.sort} inputMode="numeric" /></div><div />
            </div>
            <label className="check"><input type="checkbox" name="is_new" defaultChecked={edit.is_new} /><span>Oznacz jako nowego</span></label>
            <label className="check"><input type="checkbox" name="active" defaultChecked={edit.active} /><span>Widoczny na stronie</span></label>
            <button className="btn btn-primary">Zapisz</button>
          </form>
        </Modal>
      )}
    </>
  );
}

function PushPanel({ say }: { say: (t: string) => void }) {
  const [v, setV] = useState<Row | null>(null);
  const [st, setSt] = useState<Row | null>(null);
  const [busy, setBusy] = useState(false);
  const load = useCallback(() => { api('settings').then(({ j }) => setV(j.values ?? {})); api('push').then(({ ok, j }) => ok && setSt(j)); }, []);
  useEffect(() => { load(); }, [load]);
  const on = (k: string, d = true) => (v ? (v[k] ?? d) === true || v[k] === 'true' : d);
  const toggle = async (k: string) => { const next = !on(k); const { ok } = await api('settings', 'POST', { [k]: next }); if (ok) { setV({ ...v, [k]: next }); say(next ? 'Włączono' : 'Wyłączono'); } };
  const saveTpl = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget).entries());
    const { ok, j } = await api('settings', 'POST', { push_title: f.push_title, push_body: f.push_body });
    say(ok ? 'Zapisano szablon' : j.message || 'Błąd');
  };
  const send = async (mode: 'test' | 'new' | 'all') => {
    const form = document.getElementById('push-form') as HTMLFormElement;
    const f = Object.fromEntries(new FormData(form).entries());
    if (mode !== 'test' && !confirm(mode === 'all' ? 'Wysłać powiadomienie do WSZYSTKICH zapisanych (w kolejności zapisu)?' : 'Wysłać do zapisanych, którzy jeszcze go nie dostali?')) return;
    setBusy(true);
    const { ok, j } = await api('push-send', 'POST', { mode, title: f.push_title, body: f.push_body, url: f.url });
    setBusy(false);
    say(ok ? (mode === 'test' ? `Test wysłany (${j.sent})` : `Wysłano: ${j.sent}, błędy: ${j.failed}`) : j.message || 'Błąd');
    load();
  };
  const testOnThisDevice = async () => {
    const { enablePush } = await import('@/lib/push-client');
    const r = await enablePush(); say(r.ok ? 'Powiadomienia włączone na tym urządzeniu' : r.message);
  };
  if (!v) return <Title>Ładowanie…</Title>;
  return (
    <>
      <Title sub="Aplikacja webowa (PWA), powiadomienia push na telefon i kolejka zapisów na pre-order">Push i aplikacja</Title>
      <div className="kpis">
        <div className="card kpi"><small>Zapisani na pre-order</small><b>{st?.signups ?? '–'}</b></div>
        <div className="card kpi"><small>Powiadomieni</small><b>{st?.notified ?? '–'}</b></div>
        <div className="card kpi"><small>Konta z push</small><b>{st?.users ?? '–'}</b></div>
        <div className="card kpi"><small>Urządzenia</small><b>{st?.devices ?? '–'}</b></div>
      </div>
      <div className="grid g2" style={{ alignItems: 'start' }}>
        <div className="card form">
          <h2 className="h3">Ustawienia</h2>
          <label className="switch"><input type="checkbox" checked={on('pwa_enabled')} onChange={() => toggle('pwa_enabled')} /><i /><span><b>Aplikacja webowa (PWA)</b><small>Klienci mogą dodać stronę do ekranu głównego jak aplikację (manifest + ikona AM).</small></span></label>
          <label className="switch"><input type="checkbox" checked={on('push_enabled')} onChange={() => toggle('push_enabled')} /><i /><span><b>Powiadomienia push</b><small>Zapisy na pre-order i wysyłka powiadomień na telefon. Wyłączenie blokuje nowe zapisy.</small></span></label>
          <button className="btn btn-sm" onClick={testOnThisDevice}>Włącz push na tym urządzeniu</button>
          <p className="muted" style={{ fontSize: 13, margin: 0 }}>Ikona i znaczek powiadomień: logo AM (niebieskie). iPhone wymaga dodania strony do ekranu głównego (iOS 16.4+).</p>
          {st && <p className="muted" style={{ fontSize: 13, margin: 0 }}>InPost API: {st.inpost ? 'skonfigurowane ✓' : 'nieskonfigurowane (INPOST_API_TOKEN, INPOST_ORG_ID)'}</p>}
        </div>
        <form id="push-form" className="card form" onSubmit={saveTpl}>
          <h2 className="h3">Powiadomienie o starcie (personalizowane)</h2>
          <div className="field"><label>Tytuł · {'{imie}'}, {'{kolejka}'}</label><input name="push_title" defaultValue={v.push_title ?? 'ARMIA MATRIXA™: {imie}, start!'} maxLength={120} /></div>
          <div className="field"><label>Treść</label><textarea name="push_body" defaultValue={v.push_body ?? 'Pre-order właśnie ruszył. Jesteś #{kolejka} w kolejce. Wchodzisz pierwszy.'} style={{ minHeight: 90 }} maxLength={300} /></div>
          <div className="field"><label>Adres po kliknięciu</label><input name="url" defaultValue="/sklep" maxLength={200} /></div>
          <div className="btn-row">
            <button className="btn btn-sm" type="submit">Zapisz szablon</button>
            <button className="btn btn-sm" type="button" disabled={busy} onClick={() => send('test')}>Wyślij test do mnie</button>
          </div>
          <div className="btn-row">
            <button className="btn btn-primary btn-sm" type="button" disabled={busy} onClick={() => send('new')}>Powiadom nowych w kolejności</button>
            <button className="btn btn-sm" type="button" disabled={busy} onClick={() => send('all')}>Powiadom wszystkich</button>
          </div>
        </form>
      </div>
      <h2 className="h3" style={{ margin: '28px 0 14px' }}>Kolejka zapisanych</h2>
      <div className="tbl-wrap"><table className="tbl"><thead><tr><th>#</th><th>Imię</th><th>E-mail</th><th>Urządzenia</th><th>Zapisany</th><th>Powiadomiony</th></tr></thead><tbody>
        {st && st.rows.length === 0 && <tr><td colSpan={6} className="muted">Nikt się jeszcze nie zapisał.</td></tr>}
        {(st?.rows ?? []).map((r: Row) => <tr key={r.id}><td><b>{r.position}</b></td><td>{r.name}</td><td>{r.email}</td><td>{r.devices}</td><td>{fmt(r.created_at)}</td><td>{r.notified_at ? <span className="badge ok">{fmt(r.notified_at)}</span> : <span className="badge">czeka</span>}</td></tr>)}
      </tbody></table></div>
    </>
  );
}

function Subscribers({ say }: { say: (t: string) => void }) {
  const { rows, err, load } = useRows('subscribers');
  const del = async (id: number) => { const { ok } = await api('subscribers', 'DELETE', undefined, `?id=${id}`); if (ok) { say('Usunięto'); load(); } };
  return (
    <>
      <Title sub="Adresy zapisane na powiadomienie o starcie pre-orderu">Powiadomienia o starcie</Title><Err e={err} />
      <div className="toolbar"><a className="btn btn-sm" href="/api/admin/subscribers?format=csv">Pobierz CSV</a><span className="muted">{rows?.length ?? 0} adresów</span></div>
      <div className="tbl-wrap"><table className="tbl"><thead><tr><th>E-mail</th><th>Źródło</th><th>Status</th><th>Data</th><th /></tr></thead><tbody>
        {(rows ?? []).map((s) => <tr key={s.id}><td>{s.email}</td><td>{s.source}</td><td>{s.status}</td><td>{fmt(s.created_at)}</td><td><button className="rm" onClick={() => del(s.id)}>Usuń</button></td></tr>)}
      </tbody></table></div>
    </>
  );
}

function Customers() {
  const { rows, err } = useRows('customers');
  return (
    <>
      <Title sub="Konta założone w sklepie">Klienci</Title><Err e={err} />
      <div className="tbl-wrap"><table className="tbl"><thead><tr><th>Imię</th><th>E-mail</th><th>Telefon</th><th>Zamówienia</th><th>Marketing</th><th>Od</th></tr></thead><tbody>
        {(rows ?? []).map((u) => <tr key={u.id}><td>{u.name}</td><td>{u.email}{!u.email_verified_at && <span className="badge warn" style={{ marginLeft: 8 }}>niepotwierdzony</span>}</td><td>{u.phone ?? '—'}</td><td>{u.orders}</td><td>{u.marketing ? 'tak' : 'nie'}</td><td>{fmt(u.created_at)}</td></tr>)}
      </tbody></table></div>
    </>
  );
}

function Security({ say }: { say: (t: string) => void }) {
  const router = useRouter();
  const { rows } = useRows('audit');
  const save = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget).entries());
    const { ok, j } = await api('password', 'POST', f);
    if (!ok) return say(j.message || 'Błąd');
    say('Hasło zmienione'); router.refresh();
  };
  return (
    <>
      <Title sub="Logowanie dwuskładnikowe (2FA) jest włączone dla konta administratora">Bezpieczeństwo</Title>
      <form className="card form" style={{ maxWidth: 520, marginBottom: 28 }} onSubmit={save}>
        <div className="field"><label>Obecne hasło</label><input name="current" type="password" required autoComplete="current-password" /></div>
        <div className="field"><label>Nowe hasło (min. 12 znaków)</label><input name="next" type="password" required minLength={12} autoComplete="new-password" /></div>
        <button className="btn btn-primary">Zmień hasło</button>
      </form>
      <h2 className="h3" style={{ marginBottom: 14 }}>Dziennik zdarzeń</h2>
      <div className="tbl-wrap"><table className="tbl"><thead><tr><th>Czas</th><th>Konto</th><th>Zdarzenie</th><th>Szczegóły</th></tr></thead><tbody>
        {(rows ?? []).map((a) => <tr key={a.id}><td>{fmt(a.at)}</td><td>{a.email ?? '—'}</td><td>{a.action}</td><td><small className="muted">{JSON.stringify(a.detail)}</small></td></tr>)}
      </tbody></table></div>
    </>
  );
}
