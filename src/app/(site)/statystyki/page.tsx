import type { Metadata } from 'next';
import Link from 'next/link';
import { CareerStats } from '@/components/Stats';
import { Head, PageHero, ReachStats, Rv } from '@/components/Sections';
import { FIGHTS, SOCIALS } from '@/content/site';

export const metadata: Metadata = { title: 'Statystyki', description: 'Zasięgi w social mediach, bilans FAME MMA i liczby, które budują drogę MATRIXA: TikTok, Instagram, Facebook i YouTube.' };

export default function Statystyki() {
  const wins = FIGHTS.filter((f) => f.win).length, total = FIGHTS.length;
  return (
    <>
      <PageHero eyebrow="MATRIX™ · Liczby" title={<>Liczby, za którymi <span className="glowtext">stoją ludzie</span></>} text="Zasięgi, polubienia, tytuły i bilans walk. Każda cyfra to kolejny krok drogi i ktoś, kto jest częścią #TEAMMATRIX." />
      <section className="sec-tight"><div className="wrap"><ReachStats />
        <Rv><div className="btn-row" style={{ marginTop: 26 }}>{SOCIALS.map((s) => <a key={s.key} className="btn btn-sm" href={s.href} target="_blank" rel="noopener noreferrer">{s.label} ↗</a>)}</div></Rv>
      </div></section>
      <section className="sec"><div className="wrap">
        <Rv><Head eyebrow="Sport · Kariera" title={<>Kariera <span className="glowtext">w liczbach</span></>} text="Lata treningów, kilkaset stoczonych walk i kolejne wyzwania w FAME MMA." /></Rv>
        <Rv><CareerStats items={[
          { label: 'Tytułów Mistrza Polski w kickboxingu', to: 22, suffix: '×' },
          { label: 'Walk w FAME MMA', to: total },
          { label: 'Zwycięstw w FAME MMA', to: wins },
          { label: 'Skuteczność w FAME MMA', to: Math.round((wins / total) * 100), suffix: '%' },
          { label: 'Partnerów, sponsorów i klubów', to: 16, suffix: '+' },
        ]} /></Rv>
        <Rv><div className="card" style={{ marginTop: 20 }}>
          <div className="lbl">Bilans FAME MMA · {wins}–{total - wins}</div>
          <div className="winloss">{FIGHTS.map((f) => <i key={f.no} className={f.win ? 'w' : 'l'} title={`${f.event}: ${f.result}`}>{f.event.replace('FAME ', '')} · {f.win ? 'W' : 'P'}</i>)}</div>
        </div></Rv>
        <Rv><div style={{ marginTop: 30 }}><Link href="/walki" className="link-arrow">Zobacz wszystkie walki →</Link></div></Rv>
      </div></section>
    </>
  );
}
