'use client';
import { useEffect, useState, type ReactNode } from 'react';
import { BrandIcon } from '@/components/BrandIcon';
import { Icon } from '@/components/Icons';
import { NavIcon, Roll, Skel } from '@/components/Panel';
import { money } from '@/content/shop';

type Day = { d: string; cents: number; n: number; visits: number };
export type Stats = {
  days: number; series: Day[]; live: number; sources: { src: string; n: number }[]; pages: { path: string; n: number }[];
  top: { name: string; qty: number; cents: number }[]; recent: { number: string; name: string; status: string; total_cents: number; created_at: string; items: { name: string; qty: number }[] }[];
  signups: Record<string, number>; todo: { to_pack: number; new_msgs: number; pending: number };
};
const SRC: Record<string, string> = { instagram: 'Instagram', www: 'Wejścia bezpośrednie', facebook: 'Facebook', google: 'Google', tiktok: 'TikTok', youtube: 'YouTube', inne: 'Inne strony' };
const sum = (a: Day[], k: 'cents' | 'n' | 'visits') => a.reduce((s, x) => s + x[k], 0);
const pct = (n: number) => n.toLocaleString('pl-PL', { maximumFractionDigits: 1 }) + '%';
const day = (d: string) => `${d.slice(8)}.${d.slice(5, 7)}`;

function Spark({ v }: { v: number[] }) {
  const max = Math.max(1, ...v), n = Math.max(1, v.length - 1);
  const p = v.map((y, i) => `${((i / n) * 120).toFixed(1)} ${(31 - (y / max) * 27).toFixed(1)}`);
  return <svg className="kpi-sp" viewBox="0 0 120 34" preserveAspectRatio="none" aria-hidden="true"><path d={`M${p.join('L')}L120 34L0 34Z`} className="a" /><path d={`M${p.join('L')}`} className="l" vectorEffect="non-scaling-stroke" /></svg>;
}
function Delta({ a, b }: { a: number; b: number }) {
  if (!b) return <em className="dlt">{a ? 'nowe' : 'bez zmian'}</em>;
  const p = ((a - b) / b) * 100;
  return <em className={'dlt ' + (p > 0 ? 'up' : p < 0 ? 'dn' : '')}>{p > 0 ? '+' : ''}{pct(p)}</em>;
}
function Kpi({ i, l, v, f, a, b, sp }: { i: string; l: string; v: number; f?: (n: number) => string; a: number; b: number; sp: number[] }) {
  return <div className="glass kpi"><div className="kpi-h"><span className="sq"><NavIcon k={i} /></span><small>{l}</small><Delta a={a} b={b} /></div><b><Roll to={v} f={f} /></b><Spark v={sp} /></div>;
}
const Head = ({ t, children }: { t: string; children?: ReactNode }) => <div className="pn-ch"><h2>{t}</h2>{children}</div>;

function Chart({ cur, prev }: { cur: Day[]; prev: Day[] }) {
  const [h, setH] = useState<number | null>(null);
  // Przy 90 dniach słupek to tydzień: wykres zostaje czytelny.
  const w = cur.length > 31 ? 7 : 1;
  const pack = (a: Day[]) => Array.from({ length: Math.ceil(a.length / w) }, (_, i) => { const s = a.slice(i * w, i * w + w); return { d: s[0].d, e: s[s.length - 1].d, cents: sum(s, 'cents'), n: sum(s, 'n') }; });
  const c = pack(cur), p = pack(prev), top = Math.max(...c.map((x) => x.cents), ...p.map((x) => x.cents));
  const max = top ? top * 1.08 : 100_000;
  const every = Math.ceil(c.length / 8);
  return (
    <div className="ch" onPointerLeave={() => setH(null)}>
      <div className="ch-y" aria-hidden="true">{[1, 0.5, 0].map((k) => <span key={k}>{money(Math.round((max * k) / 100) * 100)}</span>)}</div>
      <div className="ch-b" role="img" aria-label={`Przychód w okresie: ${money(sum(cur, 'cents'))}`}>
        {c.map((x, i) => (
          <div key={x.d} className={'ch-c' + (h === i ? ' is-on' : '')} onPointerEnter={() => setH(i)}>
            <i className="p" style={{ height: `${((p[i]?.cents ?? 0) / max) * 100}%` }} /><i className="c" style={{ height: `${(x.cents / max) * 100}%`, animationDelay: `${i * 14}ms` }} />
            {i % every === 0 && <span>{day(x.d)}</span>}
            {h === i && <div className={'ch-t' + (i > c.length / 2 ? ' l' : '')}><b>{money(x.cents)}</b><small>{day(x.d)}{w > 1 ? `–${day(x.e)}` : ''}, zamówień: {x.n}</small><small>Poprzednio: {money(p[i]?.cents ?? 0)}</small></div>}
          </div>))}
      </div>
    </div>
  );
}

export function AdminDashboard({ s, err, days, setDays, go, status }: { s: Stats | null; err: string; days: number; setDays: (n: number) => void; go: (t: string) => void; status: Record<string, [string, string]> }) {
  const [clock, setClock] = useState('');
  useEffect(() => { setClock(new Date().toLocaleTimeString('pl-PL', { hour: '2-digit', minute: '2-digit' })); }, [s]);
  const cur = s?.series.slice(-s.days) ?? [], prev = s?.series.slice(0, s.days) ?? [];
  const R = sum(cur, 'cents'), Rp = sum(prev, 'cents'), N = sum(cur, 'n'), Np = sum(prev, 'n'), V = sum(cur, 'visits'), Vp = sum(prev, 'visits');
  const cv = V ? (N / V) * 100 : 0, cvp = Vp ? (Np / Vp) * 100 : 0;
  const best = cur.reduce<Day | null>((a, x) => (x.cents > (a?.cents ?? 0) ? x : a), null);
  const st = s?.sources.reduce((a, x) => a + x.n, 0) ?? 0, tt = s?.top.reduce((a, x) => a + x.cents, 0) ?? 0;
  const su: [string, string, string][] = [['newsletter', 'Newsletter', 'subscribers'], ['preorder', 'Zapisy na preorder', 'push'], ['konta', 'Konta klientów', 'customers'], ['wspolpraca', 'Zgłoszenia: współpraca', 'submissions'], ['trening', 'Zgłoszenia: treningi', 'submissions'], ['kontakt', 'Wiadomości z kontaktu', 'submissions']];
  const sm = Math.max(1, ...su.map(([k]) => s?.signups[k] ?? 0));
  return (
    <>
      <div className="pn-bar">
        <span className="pill"><i className="dot" />Dane na żywo{clock && <small>{clock}</small>}</span>
        <span className="pill"><Icon n="users" size={15} />Teraz na stronie: <b>{s?.live ?? 0}</b></span>
        <div className="seg" role="group" aria-label="Zakres dat">{[7, 30, 90].map((d) => <button key={d} type="button" className={days === d ? 'is-on' : ''} aria-pressed={days === d} onClick={() => setDays(d)}>{d} dni</button>)}</div>
      </div>
      {err && <div className="notice err">{err}</div>}
      {!s && !err && <><Skel /><div className="glass skel" style={{ height: 340 }} /></>}
      {s && <>
        <div className="kpis">
          <Kpi i="money" l="Przychód" v={R} f={(n) => money(Math.round(n))} a={R} b={Rp} sp={cur.map((x) => x.cents)} />
          <Kpi i="orders" l="Zamówienia" v={N} a={N} b={Np} sp={cur.map((x) => x.n)} />
          <Kpi i="conv" l="Konwersja" v={cv} f={pct} a={cv} b={cvp} sp={cur.map((x) => (x.visits ? x.n / x.visits : 0))} />
          <Kpi i="basket" l="Średni koszyk" v={N ? R / N : 0} f={(n) => money(Math.round(n))} a={N ? R / N : 0} b={Np ? Rp / Np : 0} sp={cur.map((x) => (x.n ? x.cents / x.n : 0))} />
        </div>
        <div className="pn-2">
          <section className="glass pn-c">
            <Head t="Przychód"><div className="lgd"><span><i />Ten okres</span><span><i className="p" />Poprzedni</span></div></Head>
            <div className="mini3"><div><small>Najlepszy dzień</small><b>{best ? `${money(best.cents)}, ${day(best.d)}` : 'Brak sprzedaży'}</b></div><div><small>Średnio dziennie</small><b>{money(Math.round(R / s.days))}</b></div><div><small>Poprzedni okres</small><b>{money(Rp)}</b></div></div>
            <Chart cur={cur} prev={prev} />
          </section>
          <section className="glass pn-c">
            <Head t="Źródła ruchu"><small className="muted">Wizyt: {V}</small></Head>
            {st === 0 ? <p className="muted">Pierwsze wizyty pojawią się tu same.</p> : <>
              <div className="stk" aria-hidden="true">{s.sources.map((x) => <i key={x.src} className={'s-' + x.src} style={{ flex: x.n }} />)}</div>
              <ul className="srcs">{s.sources.map((x) => <li key={x.src}><span className={'src-i s-' + x.src}>{x.src === 'www' || x.src === 'inne' ? <Icon n={x.src === 'www' ? 'home' : 'grid'} size={16} /> : x.src === 'google' ? <b>G</b> : <BrandIcon n={x.src} size={16} />}</span><span>{SRC[x.src] ?? x.src}</span><small>{x.n}</small><b>{pct((x.n / st) * 100)}</b></li>)}</ul>
            </>}
            {s.pages.length > 0 && <><h3 className="pn-h3">Najczęściej oglądane</h3><ul className="pgs">{s.pages.map((x) => <li key={x.path}><span>{x.path === '/' ? 'Strona główna' : x.path}</span><b>{x.n}</b></li>)}</ul></>}
          </section>
        </div>
        <div className="pn-2">
          <section className="glass pn-c">
            <Head t="Najlepsze produkty"><button type="button" className="link-arrow" onClick={() => go('products')}>Produkty</button></Head>
            {s.top.length === 0 ? <p className="muted">W tym okresie nie było sprzedaży.</p> : <div className="tbl-wrap"><table className="tbl"><thead><tr><th>Produkt</th><th>Szt.</th><th>Przychód</th><th>Udział</th></tr></thead><tbody>{s.top.map((x) => <tr key={x.name}><td><b>{x.name}</b></td><td>{x.qty}</td><td>{money(x.cents)}</td><td><div className="shr"><i style={{ width: `${tt ? (x.cents / tt) * 100 : 0}%` }} /></div>{pct(tt ? (x.cents / tt) * 100 : 0)}</td></tr>)}</tbody></table></div>}
          </section>
          <section className="glass pn-c">
            <Head t="Sprzedaż na żywo"><button type="button" className="link-arrow" onClick={() => go('orders')}>Wszystkie zamówienia</button></Head>
            {s.recent.length === 0 ? <p className="muted">Nowe zamówienia pojawią się tu od razu.</p> : <ul className="lives">{s.recent.map((o) => <li key={o.number}><span className="sq"><NavIcon k="orders" /></span><div><b>{o.name}</b><small>{o.items.map((i) => `${i.name} × ${i.qty}`).join(', ')}</small></div><div className="r"><b>{money(o.total_cents)}</b><span className={'badge ' + status[o.status]?.[1]}>{status[o.status]?.[0]}</span></div></li>)}</ul>}
          </section>
        </div>
        <section className="glass pn-c">
          <Head t="Zapisy i zgłoszenia"><small className="muted">Łącznie od startu</small></Head>
          <div className="sups">{su.map(([k, l, t]) => <button key={k} type="button" onClick={() => go(t)}><span>{l}</span><b><Roll to={s.signups[k] ?? 0} /></b><div className="shr"><i style={{ width: `${((s.signups[k] ?? 0) / sm) * 100}%` }} /></div></button>)}</div>
        </section>
      </>}
    </>
  );
}
