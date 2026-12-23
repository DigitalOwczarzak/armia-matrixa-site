import Link from 'next/link';
import { FIGHTS } from '@/content/site';
import { Head, Rv } from '@/components/Sections';
import { FightSlides } from '@/components/FightSlides';

/** Bilans walk liczony z listy FIGHTS. */
export function RecordCard() {
  const n = FIGHTS.length, w = FIGHTS.filter((f) => f.win).length, ko = FIGHTS.filter((f) => f.win && f.method === 'TKO').length;
  const pct = Math.round((w / n) * 100), C = 2 * Math.PI * 46;
  return (
    <div className="glass rec">
      <div className="rec-ring">
        <svg viewBox="0 0 100 100" aria-hidden="true">
          <defs><linearGradient id="rg" x1="0" x2="1"><stop offset="0" stopColor="#7db8ff" /><stop offset="1" stopColor="#1f6bff" /></linearGradient></defs>
          <circle cx="50" cy="50" r="46" fill="none" stroke="var(--line)" strokeWidth="6" />
          <circle cx="50" cy="50" r="46" fill="none" stroke="url(#rg)" strokeWidth="6" strokeLinecap="round" strokeDasharray={`${(C * w) / n} ${C}`} />
        </svg>
        <div><b>{w}–{n - w}</b><small>{pct}% wygranych</small></div>
      </div>
      <div className="rec-r">
        <h3 className="h3">Bilans w FAME MMA</h3>
        <div className="rec-k"><div><b>{n}</b><span>walki</span></div><div><b>{w}</b><span>zwycięstwa</span></div><div><b>{ko}</b><span>przed czasem</span></div><div><b>{n - w}</b><span>porażka</span></div></div>
        <div className="rec-f">{FIGHTS.map((f) => <span key={f.no}><i className={f.win ? '' : 'l'} aria-label={f.win ? 'zwycięstwo' : 'porażka'}>{f.win ? 'W' : 'P'}</i>{f.event}</span>)}</div>
      </div>
    </div>
  );
}

export function FightsSection({ teaser = false }: { teaser?: boolean }) {
  return (
    <section className="sec">
      <div className="wrap">
        <Head center eyebrow="FAME MMA" title={<>Moja <span className="glowtext">droga</span></>} text="Cztery walki, trzy zwycięstwa i jedna porażka. Każde starcie to kolejny rozdział tej historii." />
        <Rv from="z"><FightSlides /></Rv>
        <Rv d={0.1}><div style={{ marginTop: 'clamp(34px, 4vw, 56px)' }}><RecordCard /></div></Rv>
        {teaser && <div style={{ textAlign: 'center', marginTop: 28 }}><Link href="/walki" className="btn">Wszystko o walkach</Link></div>}
      </div>
    </section>
  );
}
