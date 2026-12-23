import Link from 'next/link';
import type { CSSProperties, ReactNode } from 'react';
import { ARMY_INSTAGRAM, BTS_YOUTUBE_ID, PHILOSOPHY, REACH, SOCIALS, STORY, TIMELINE, TRAINING_LEVELS } from '@/content/site';
import type { SiteSettings } from '@/content/shop';
import { Countdown } from '@/components/Countdown';
import { PreorderSignup } from '@/components/PreorderSignup';
import { Icon } from '@/components/Icons';
import { BrandIcon } from '@/components/BrandIcon';
import { getSettings } from '@/lib/content';
import { SocialDashboard } from '@/components/Stats';

/** Element wjeżdżający przy przewijaniu: l = z lewej, r = z prawej, t = z góry, z = powiększenie, domyślnie z dołu. */
export const Rv = ({ children, d = 0, from, className = '' }: { children: ReactNode; d?: number; from?: 'l' | 'r' | 't' | 'z'; className?: string }) => (
  <div className={`rv ${from ? 'rv-' + from : ''} ${className}`} style={{ '--d': `${d}s` } as CSSProperties}>{children}</div>
);

export function Head({ eyebrow, title, text, center = false }: { eyebrow?: string; title: ReactNode; text?: ReactNode; center?: boolean }) {
  return (
    <div className={center ? 'center' : ''} style={{ marginBottom: 'clamp(26px, 3.4vw, 46px)' }}>
      {eyebrow && <Rv from="t"><div className="eyebrow">{eyebrow}</div></Rv>}
      <Rv from={center ? 't' : 'l'} d={0.06}><h2 className="h2">{title}</h2></Rv>
      {text && <Rv from={center ? undefined : 'r'} d={0.14}><p className="lead" style={{ marginTop: 14, marginBottom: 0 }}>{text}</p></Rv>}
    </div>
  );
}

/** Nagłówek podstrony. Ze zdjęciem: tekst po lewej, kadr wtapia się w tło po prawej. */
export function PageHero({ eyebrow, title, text, img, pos, cut, center = false, children }: { eyebrow?: string; title: ReactNode; text?: ReactNode; img?: string; pos?: string; cut?: string; center?: boolean; children?: ReactNode }) {
  return (
    <section className={'ph' + (img || cut ? ' has-img' : '') + (cut ? ' has-cut' : '') + (center ? ' center-h' : '')}>
      {cut && <div className="ph-cut" aria-hidden="true"><img src={cut} alt="" fetchPriority="high" /></div>}
      {img && <div className="ph-img" aria-hidden="true" style={{ '--pos': pos } as CSSProperties}><img src={img} alt="" fetchPriority="high" /></div>}
      <div className="wrap">
        <Rv from={center ? 't' : 'l'}>
          {eyebrow && <div className="eyebrow">{eyebrow}</div>}
          <h1 className="display">{title}</h1>
          {text && <p className="lead">{text}</p>}
          {children}
        </Rv>
      </div>
    </section>
  );
}

export function formatDrop(iso: string) {
  const d = new Date(iso);
  if (isNaN(+d)) return '';
  return d.toLocaleString('pl-PL', { timeZone: 'Europe/Warsaw', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

/* ───── Hero strony głównej ───── */
export function Hero({ settings, nextDropAt }: { settings: SiteSettings; nextDropAt: number | null }) {
  return (
    <section className="hero">
      <div className="hero-media" aria-hidden="true">
        {settings.hero_video ? <video poster={settings.hero_image || undefined} autoPlay muted loop playsInline preload="metadata" disablePictureInPicture>{settings.hero_video === '/video/hero.mp4' && <source src="/video/hero.webm" type="video/webm" />}<source src={settings.hero_video} type="video/mp4" /></video> : settings.hero_image ? <img src={settings.hero_image} alt="" /> : null}
      </div>
      <div className="hero-ray" aria-hidden="true" />
      <div className="wrap">
        <Rv from="t"><div className="eyebrow">Oficjalna strona Michała „MATRIX” Królika</div></Rv>
        <Rv from="l" d={0.08}><h1>Witaj w <span className="glowtext">Armii Matrixa™</span></h1></Rv>
        <Rv from="r" d={0.16}><p className="lead">22-krotny Mistrz Polski w kickboxingu i zawodnik FAME MMA. Poznaj moją drogę, trenuj ze mną i dołącz do #TEAMMATRIX.</p></Rv>
        <Rv d={0.24}><div className="btn-row">
          <Link href="/sklep" className="btn btn-primary">Odkryj sklep</Link>
          <Link href="/matrix" className="btn">Poznaj Matrixa</Link>
        </div></Rv>
        {nextDropAt && (
          <Rv d={0.34}><div className="glass hero-drop">
            <div><h2>{settings.next_drop_title}</h2><p className="muted">{formatDrop(settings.next_drop_at)}</p></div>
            <Countdown target={nextDropAt} doneText="Sprzedaż ruszyła!" />
          </div></Rv>
        )}
      </div>
    </section>
  );
}

const WORLD = [
  { i: 'glove', t: 'Trenuj ze mną', x: 'Treningi personalne dla każdego poziomu: od pierwszych kroków po przygotowanie zawodnicze.', h: '/trening', c: 'Zapisz się na trening' },
  { i: 'box', t: 'Noś barwy Armii', x: 'Limitowane dropy i oficjalne produkty, które powstają razem z #TEAMMATRIX.', h: '/sklep', c: 'Przejdź do sklepu' },
  { i: 'users', t: 'Działajmy razem', x: 'Sponsoring, content i projekty specjalne dla marek, które chcą być częścią tej historii.', h: '/wspolpraca', c: 'Porozmawiajmy' },
];
export function WorldCards() {
  return (
    <section className="sec-tight"><div className="wrap">
      <div className="grid g3">{WORLD.map((w, i) => (
        <Rv key={w.t} from={(['l', 't', 'r'] as const)[i]} d={i * 0.08}><Link href={w.h} className="card card-hover icard"><span className="sq"><Icon n={w.i} size={24} /></span><h3 className="h3">{w.t}</h3><p>{w.x}</p><span className="link-arrow">{w.c} →</span></Link></Rv>
      ))}</div>
    </div></section>
  );
}

/* ───── Odliczanie do dropu i zapis ───── */
export function ShopCountdown({ settings, nextDropAt }: { settings: SiteSettings; nextDropAt: number | null }) {
  if (!nextDropAt) return null;
  return (
    <section className="sec" id="powiadom">
      <div className="wrap">
        <Head center eyebrow="Kolejny drop" title={<>Odliczamy do <span className="glowtext">startu sprzedaży</span></>} text={<>{settings.next_drop_text} Start: {formatDrop(settings.next_drop_at)}.</>} />
        <Rv from="z"><Countdown target={nextDropAt} big doneText="Sprzedaż ruszyła!" /></Rv>
        <Rv d={0.1}><div style={{ marginTop: 22 }}><PreorderSignup /></div></Rv>
      </div>
    </section>
  );
}

/* ───── Historia ───── */
export function StorySection({ full = false }: { full?: boolean }) {
  const icons = ['flame', 'trophy', 'star'];
  return (
    <section className="sec">
      <div className="halo r" aria-hidden="true" />
      <div className="wrap split">
        <Rv from="l"><div className="photo" style={{ aspectRatio: '4 / 4.6' }}><img src="/img/hero/matrix.webp" alt="Michał „MATRIX” Królik wychodzi do walki na gali FAME" loading="lazy" style={{ objectPosition: '46% 50%' }} /><div className="photo-cap"><b>22×</b><span>Mistrz Polski w kickboxingu</span></div></div></Rv>
        <div>
          <Head eyebrow="Sportowiec i człowiek" title={<>Nie zaczęło się <span className="glowtext">od FAME MMA</span></>} text="Zanim pojawiły się wielkie gale i światła kamer, była codzienna praca, setki treningów i lata budowania własnej drogi w sportach walki." />
          <div className="flist">{(full ? STORY : TIMELINE).map((s, i) => <Rv key={s.title} from="r" d={i * 0.08}><div className="frow"><span className="sq"><Icon n={icons[i]} size={22} /></span><div><h3>{s.title}</h3><p>{s.text}</p></div></div></Rv>)}</div>
          {!full && <div style={{ marginTop: 24 }}><Link href="/matrix" className="btn">Cała historia</Link></div>}
        </div>
      </div>
    </section>
  );
}

export function PhilosophySection() {
  const icons = ['target', 'bolt', 'shield', 'flame'];
  return (
    <section className="sec">
      <div className="halo l" aria-hidden="true" />
      <div className="wrap">
        <Head center eyebrow="Filozofia walki" title={<>Nie szukam <span className="glowtext">łatwych walk</span></>} text="Wybieram drogę, na której wyzwanie jest ważniejsze niż wygoda. Mocny przeciwnik, wysoka intensywność i walka, która naprawdę coś znaczy." />
        <div className="grid g2">
          {PHILOSOPHY.map((p, i) => (
            <Rv key={p.no} from={i % 2 ? 'r' : 'l'} d={(i % 2) * 0.08}><div className="card card-hover icard"><span className="sq"><Icon n={icons[i]} size={23} /></span><h3 className="h3">{p.title}</h3><p>{p.text}</p>{p.tags && <div className="tagrow">{p.tags.map((t) => <span className="tag" key={t}>{t}</span>)}</div>}</div></Rv>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ───── Trening ───── */
export function TrainingTeaser() {
  const icons = ['star', 'bolt', 'trophy'];
  return (
    <section className="sec">
      <div className="halo l" aria-hidden="true" />
      <div className="wrap split">
        <div>
          <Head eyebrow="Treningi personalne" title={<>Trenuj <span className="glowtext">ze mną</span></>} text="Nie musisz być zawodnikiem ani mieć doświadczenia. Dopasujemy trening do Twojego poziomu i celu." />
          <div className="flist">{TRAINING_LEVELS.map((l, i) => <Rv key={l.no} from="l" d={i * 0.08}><div className="frow"><span className="sq"><Icon n={icons[i]} size={22} /></span><div><h3>{l.title}</h3><p>{l.text}</p></div></div></Rv>)}</div>
          <Rv from="l" d={0.2}><div style={{ marginTop: 24 }}><Link href="/trening" className="btn btn-primary">Zapisz się na trening</Link></div></Rv>
        </div>
        <Rv from="r"><div className="photo" style={{ aspectRatio: '4 / 4.4' }}><img src="/img/hero/trening.webp" alt="MATRIX podczas treningu bokserskiego na tarczach" loading="lazy" style={{ objectPosition: '66% 50%' }} /></div></Rv>
      </div>
    </section>
  );
}

/* ───── Social media ───── */
export function SocialSection() {
  return (
    <section className="sec">
      <div className="wrap">
        <Head center eyebrow="Social media" title={<>Bądź blisko <span className="glowtext">codziennie</span></>} text="Treningi, przygotowania, walki i kulisy. Każdy kanał pokazuje trochę inną część tej drogi." />
        <div className="soc">
          {SOCIALS.map((s, i) => (
            <Rv key={s.key} from={i % 2 ? 'r' : 'l'}>
              <a className="soc-a" href={s.href} target="_blank" rel="noopener noreferrer">
                <span className={'bi ' + s.key}><BrandIcon n={s.key} size={25} /></span>
                <span><b>{s.label}</b><small>{s.handle}</small></span>
                <p>{s.text}</p>
                <span className="arr" aria-hidden="true"><Icon n="up" size={18} /></span>
              </a>
            </Rv>
          ))}
        </div>
      </div>
    </section>
  );
}

export function BtsSection() {
  return (
    <section className="sec">
      <div className="wrap">
        <Head center eyebrow="MATRIX™ × MUSCLEPUMP" title={<>Za kulisami <span className="glowtext">przygotowań</span></>} text="Każda walka zaczyna się długo przed wejściem do klatki. Zobacz, jak wygląda praca, której zwykle nie widać." />
        <Rv from="z"><div className="photo video"><iframe src={`https://www.youtube-nocookie.com/embed/${BTS_YOUTUBE_ID}?rel=0&modestbranding=1`} title="MATRIX × MUSCLEPUMP: za kulisami" loading="lazy" allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen" referrerPolicy="strict-origin-when-cross-origin" /></div></Rv>
      </div>
    </section>
  );
}

export function JoinSection() {
  return (
    <section className="sec-tight">
      <div className="wrap">
        <Rv from="z"><div className="cta">
          <div className="eyebrow">#TEAMMATRIX</div>
          <h2 className="h2">Dołącz do <span className="glowtext">Armii Matrixa™</span></h2>
          <p className="lead">Społeczność ludzi, którzy kibicują, śledzą kolejne walki i razem tworzą tę historię.</p>
          <div className="btn-row"><a className="btn btn-primary" href={ARMY_INSTAGRAM} target="_blank" rel="noopener noreferrer"><BrandIcon n="instagram" size={17} />Dołącz na Instagramie</a><Link href="/wspolpraca" className="btn">Współpraca</Link></div>
        </div></Rv>
      </div>
    </section>
  );
}

/* ───── Zasięg ───── */
export async function ReachStats() {
  const st = await getSettings();
  const val = (k: string, d: number) => { const n = Number((st as Record<string, unknown>)['stat_' + k]); return Number.isFinite(n) && n >= 0 ? n : d; };
  return <Rv from="z"><SocialDashboard likes={val('likes', REACH.likes)} channels={REACH.channels.map((c) => ({ ...c, value: val(c.key, c.value) }))} /></Rv>;
}
