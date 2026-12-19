import Link from 'next/link';
import type { CSSProperties, ReactNode } from 'react';
import { BOX_TIMELINE, BTS_YOUTUBE_ID, FAQ_MAIN, FIGHTS, GALA, PHILOSOPHY, REACH, SOCIALS, STORY, TRAINING_LEVELS, ARMY_INSTAGRAM, type Partner } from '@/content/site';
import type { SiteSettings } from '@/content/shop';
import { Countdown } from '@/components/Countdown';
import { NotifyForm } from '@/components/Forms';
import { PreorderSignup } from '@/components/PreorderSignup';
import { Accordion } from '@/components/Accordion';
import { Logo } from '@/components/Logo';
import { getSettings } from '@/lib/content';
import { SocialDashboard } from '@/components/Stats';
import { PartnerSpotlight } from '@/components/Spotlight';

export const Rv = ({ children, d = 0, className = '' }: { children: ReactNode; d?: number; className?: string }) => (
  <div className={`rv ${className}`} style={{ '--d': `${d}s` } as CSSProperties}>{children}</div>
);

export function Head({ eyebrow, title, text, center = false, h1 = false }: { eyebrow: string; title: ReactNode; text?: ReactNode; center?: boolean; h1?: boolean }) {
  const T = h1 ? 'h1' : 'h2';
  return (
    <div className={center ? 'center' : ''} style={{ marginBottom: 'clamp(22px, 3vw, 38px)' }}>
      <div className="eyebrow">{eyebrow}</div>
      <T className={h1 ? 'display' : 'h2'}>{title}</T>
      {text && <p className="lead" style={{ marginTop: 12 }}>{text}</p>}
    </div>
  );
}

export function PageHero({ eyebrow, title, text, children }: { eyebrow: string; title: ReactNode; text?: ReactNode; children?: ReactNode }) {
  return (
    <section className="page-hero">
      <div className="beam" aria-hidden="true" />
      <div className="wrap">
        <Rv><Head h1 eyebrow={eyebrow} title={title} text={text} />{children}</Rv>
      </div>
    </section>
  );
}

/* ───── Hero strony głównej ───── */
export function Hero({ settings, nextDropAt, shopOpen }: { settings: SiteSettings; nextDropAt: number | null; shopOpen: boolean }) {
  return (
    <section className="hero">
      <div className="hero-media" aria-hidden="true">
        {settings.hero_video ? <video poster={settings.hero_image || undefined} autoPlay muted loop playsInline preload="metadata" disablePictureInPicture>{settings.hero_video === '/video/hero.mp4' && <source src="/video/hero.webm" type="video/webm" />}<source src={settings.hero_video} type="video/mp4" /></video> : settings.hero_image ? <img src={settings.hero_image} alt="" /> : null}
      </div>
      <div className="beam" aria-hidden="true" />
      <div className="wrap hero-in">
        <Rv>
          <div className="eyebrow">Oficjalna strona · #TEAMMATRIX</div>
          <h1>Witaj w <span className="glowtext">Armii Matrixa™</span></h1>
          <p className="lead" style={{ margin: '26px 0 34px' }}>To nie jest zwykła społeczność. To ludzie, którzy wspólnie tworzą tę drogę. Poznaj świat MATRIXA, dołącz do #TEAMMATRIX i odkryj oficjalny sklep ARMIA MATRIXA™.</p>
          <div className="btn-row">
            <Link href="/sklep" className="btn btn-primary">Odkryj sklep</Link>
            <Link href="/matrix" className="btn">Poznaj Matrixa</Link>
          </div>
        </Rv>
        <Rv d={0.15} className="hero-card">
          <div className="card" style={{ padding: 26 }}>
            <div className="eyebrow" style={{ marginBottom: 12 }}>{shopOpen ? 'Sprzedaż trwa' : settings.next_drop_title}</div>
            {shopOpen ? (
              <><h2 className="h3" style={{ marginBottom: 18 }}>Pre-order jest otwarty</h2><Link href="/sklep" className="btn btn-primary" style={{ width: '100%' }}>Przejdź do sklepu</Link></>
            ) : (
              <>
                <h2 className="h3" style={{ marginBottom: 6 }}>Start sprzedaży za</h2>
                <p className="muted" style={{ fontSize: 14, marginBottom: 18 }}>{formatDrop(settings.next_drop_at)}</p>
                <Countdown target={nextDropAt} doneText="Sprzedaż ruszyła!" />
                <Link href="/sklep#powiadom" className="btn" style={{ width: '100%', marginTop: 18 }}>Powiadom mnie o starcie</Link>
              </>
            )}
          </div>
        </Rv>
      </div>
    </section>
  );
}

export function formatDrop(iso: string) {
  const d = new Date(iso);
  if (isNaN(+d)) return '';
  return d.toLocaleString('pl-PL', { timeZone: 'Europe/Warsaw', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' }).replace(',', ' ·');
}

/* ───── Gala ───── */
export function GalaSection() {
  return (
    <section className="sec">
      <div className="wrap gala">
        <Rv><div className="gala-img"><img src={GALA.image} alt="Plakat gali 20 grudnia 2026, MOSIR Mysłowice: Team Matrix, tylko zwycięstwo!" width={1080} height={1350} loading="lazy" /></div></Rv>
        <Rv d={0.12}>
          <div className="eyebrow">Najbliższa walka</div>
          <h2 className="h2">Tylko <span className="glowtext">zwycięstwo!</span></h2>
          <p className="lead" style={{ margin: '22px 0 28px' }}>Team Matrix wchodzi do hali. {GALA.date}, {GALA.place}. Przyjdź, kibicuj i bądź częścią Armii.</p>
          <div className="tagrow" style={{ marginBottom: 30 }}><span className="tag blue">{GALA.date}</span><span className="tag">Mysłowice</span><span className="tag">#TEAMMATRIX</span></div>
          <div className="btn-row"><a className="btn btn-primary" href={SOCIALS[0].href} target="_blank" rel="noopener noreferrer">Relacja na Instagramie</a><Link className="btn" href="/walki">Moje walki</Link></div>
        </Rv>
      </div>
    </section>
  );
}

/* ───── Sklep: odliczanie + status BOXa ───── */
export function ShopCountdown({ settings, nextDropAt, shopOpen }: { settings: SiteSettings; nextDropAt: number | null; shopOpen: boolean }) {
  return (
    <section className="sec" id="powiadom">
      <div className="wrap">
        <Rv>
          <div className="card" style={{ padding: 'clamp(26px, 5vw, 64px)', textAlign: 'center', overflow: 'hidden' }}>
            <div className="beam" style={{ opacity: 0.25 }} aria-hidden="true" />
            <div className="eyebrow">ARMIA MATRIXA™ · Oficjalny sklep</div>
            {shopOpen ? (
              <><h2 className="h2" style={{ marginBottom: 20 }}>Pre-order <span className="glowtext">trwa</span></h2><Link href="/sklep" className="btn btn-primary">Wybierz produkty</Link></>
            ) : (
              <>
                <h2 className="h2">{settings.next_drop_title}: <span className="glowtext">odliczanie</span></h2>
                <p className="lead" style={{ margin: '18px auto 34px' }}>{settings.next_drop_text}<br /><b style={{ color: 'var(--text)' }}>{formatDrop(settings.next_drop_at)}</b></p>
                <Countdown target={nextDropAt} big doneText="Sprzedaż ruszyła!" />
              </>
            )}
          </div>
        </Rv>
        {!shopOpen && <Rv d={0.1}><div style={{ marginTop: 28 }}><PreorderSignup dropLabel={formatDrop(settings.next_drop_at) + '.'} /></div></Rv>}
      </div>
    </section>
  );
}

export function BoxStatus({ progress = 0 }: { progress?: number }) {
  return (
    <section className="sec-tight">
      <div className="wrap">
        <Rv>
          <Head eyebrow="ARMIA MATRIXA™ · Limitowany BOX" title={<>Aktualnie trwa <span className="glowtext">produkcja</span></>} text="Sprzedaż zamknięta. Dziękujemy za zamówienia i wsparcie. Wasze BOXy właśnie powstają. ARMIA MATRIXA™ to Wy! To dla Was to robimy." />
        </Rv>
        <div className="grid g3">
          {BOX_TIMELINE.map((s, i) => (
            <Rv key={s.no} d={i * 0.08}><div className="card card-hover"><span className="num">{s.no} · {s.when}</span><h3 className="h3" style={{ margin: '14px 0 10px' }}>{s.title}</h3><p className="muted" style={{ margin: 0 }}>{s.text}</p></div></Rv>
          ))}
        </div>
        {progress > 0 && <div style={{ marginTop: 26 }}><div className="lbl" style={{ marginBottom: 8 }}>Status produkcji · {progress}%</div><div className="progress"><i style={{ width: `${progress}%` }} /></div></div>}
      </div>
    </section>
  );
}

/* ───── Matrix: liczby i historia ───── */
export function StorySection({ full = false }: { full?: boolean }) {
  const items = full ? STORY : STORY.slice(0, 1);
  return (
    <section className="sec">
      <div className="wrap">
        <Rv><Head eyebrow="MATRIX™ · Sportowiec i człowiek" title={<>Nie zaczęło się <span className="glowtext">od FAME MMA</span></>} text="Zanim pojawiły się wielkie gale, światła kamer i FAME MMA, była codzienna praca, setki treningów, walk i lata budowania własnej drogi w sportach walki." /></Rv>
        <div className="grid g2" style={{ alignItems: 'start' }}>
          <Rv><div className="card" style={{ textAlign: 'center', padding: '54px 28px' }}><div className="record" style={{ justifyContent: 'center' }}>22<em>×</em></div><p className="h3" style={{ marginTop: 12 }}>Mistrz Polski w kickboxingu</p></div></Rv>
          <div className="steps">
            {items.map((s, i) => (
              <Rv key={s.no} d={i * 0.1}><div className="step"><div className="step-dot">{s.no}</div><div><div className="eyebrow" style={{ marginBottom: 8 }}>{s.kicker}</div><h3 className="h3" style={{ marginBottom: 10 }}>{s.title}</h3><p className="muted">{s.text}</p></div></div></Rv>
            ))}
          </div>
        </div>
        {!full && <div style={{ marginTop: 30 }}><Link href="/matrix" className="link-arrow">Cała historia →</Link></div>}
      </div>
    </section>
  );
}

/* ───── Walki ───── */
export function FightsSection({ limit }: { limit?: number }) {
  const list = limit ? FIGHTS.slice(-limit) : FIGHTS;
  return (
    <section className="sec">
      <div className="wrap">
        <Rv><div className="grid g2" style={{ alignItems: 'end', marginBottom: 'clamp(28px, 4vw, 52px)' }}>
          <Head eyebrow="Moja droga · FAME MMA" title={<>Moja droga <span className="glowtext">w FAME MMA</span></>} text="Cztery ostatnie walki. Trzy zwycięstwa. Jedna porażka. Każde starcie to kolejny rozdział mojej drogi i kolejne sportowe wyzwanie." />
          <div><div className="lbl">Bilans w FAME MMA</div><div className="record">3<em>–</em>1</div></div>
        </div></Rv>
        {list.map((f, i) => (
          <Rv key={f.no} d={i * 0.06}>
            <div className="card fight card-hover has-poster">
              <a className="fight-poster" href={f.poster} target="_blank" rel="noopener noreferrer" aria-label={`Plakat ${f.event}`}><img src={f.poster} alt={`Plakat gali ${f.event}: MATRIX™ vs ${f.opponent}`} width={1080} height={1350} loading="lazy" /></a>
              <div>
                <div className="tagrow" style={{ margin: 0 }}><span className="num" style={{ marginRight: 4 }}>{f.no}</span><span className="tag blue">{f.event}</span><span className={'tag ' + (f.win ? 'win' : 'loss')}>{f.result}</span></div>
                <h3 className="h3">MATRIX™ vs {f.opponent}</h3>
                <div className="fight-meta"><span>{f.date}</span><span>{f.rules}</span></div>
                <p className="muted" style={{ margin: 0 }}>{f.text}</p>
              </div>
              <div className="fight-method"><b>{f.method}</b><small>{f.detail}</small></div>
            </div>
          </Rv>
        ))}
        <Rv><p className="quote" style={{ marginTop: 36 }}>Nie każda walka kończy się zwycięstwem. Każda buduje historię.</p></Rv>
        {limit && <div style={{ marginTop: 30 }}><Link href="/walki" className="link-arrow">Wszystkie walki →</Link></div>}
      </div>
    </section>
  );
}

export function PhilosophySection() {
  return (
    <section className="sec">
      <div className="wrap">
        <Rv><Head eyebrow="MATRIX™ · Filozofia walki" title={<>Nie szukam <span className="glowtext">łatwych walk</span></>} text="Od lat wybieram drogę, na której wyzwanie jest ważniejsze niż wygoda. Mocny przeciwnik, wysoka intensywność i walka, która naprawdę coś znaczy." /></Rv>
        <div className="grid g2">
          {PHILOSOPHY.map((p, i) => (
            <Rv key={p.no} d={(i % 2) * 0.08}>
              <div className="card card-hover" style={{ height: '100%' }}>
                <span className="num">{p.no} · {p.kicker}</span>
                <h3 className="h3" style={{ margin: '14px 0 12px' }}>{p.title}</h3>
                <p className="muted">{p.text}</p>
                {p.tags && <div className="tagrow">{p.tags.map((t) => <span className="tag" key={t}>{t}</span>)}</div>}
              </div>
            </Rv>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ───── Trening ───── */
export function TrainingTeaser() {
  return (
    <section className="sec">
      <div className="wrap">
        <Rv><Head eyebrow="MATRIX™ · Trening personalny" title={<>Trenuj <span className="glowtext">ze mną</span></>} text="Nie musisz być zawodnikiem. Nie musisz mieć wieloletniego doświadczenia. Niezależnie od poziomu znajdziesz tutaj miejsce dla siebie i trening dopasowany do Twoich potrzeb." /></Rv>
        <div className="grid g3">
          {TRAINING_LEVELS.map((l, i) => (
            <Rv key={l.no} d={i * 0.08}><div className="card card-hover" style={{ height: '100%' }}><span className="num">{l.no}</span><h3 className="h3" style={{ margin: '14px 0 10px' }}>{l.title}</h3><p className="muted" style={{ margin: 0 }}>{l.text}</p></div></Rv>
          ))}
        </div>
        <div style={{ marginTop: 30 }}><Link href="/trening" className="btn btn-primary">Wybierz formę treningu</Link></div>
      </div>
    </section>
  );
}

/* ───── Social + zakulisowe wideo ───── */
export function SocialSection() {
  return (
    <section className="sec">
      <div className="wrap">
        <Rv><Head eyebrow="#TEAMMATRIX" title={<>Znajdź mnie <span className="glowtext">w social mediach</span></>} text="To właśnie tutaj pokazuję moją codzienną drogę: treningi, przygotowania, walki, backstage, projekty, materiały video i wszystko, co dzieje się wokół MATRIXA™." /></Rv>
        <div className="grid g4">
          {SOCIALS.map((s, i) => (
            <Rv key={s.key} d={i * 0.07}>
              <a className="card card-hover" href={s.href} target="_blank" rel="noopener noreferrer" style={{ display: 'block', height: '100%' }}>
                <span className="num">0{i + 1}</span>
                <h3 className="h3" style={{ margin: '14px 0 4px' }}>{s.label}</h3>
                <div style={{ fontWeight: 800, fontSize: 12, letterSpacing: '.1em', color: 'var(--blue-2)', marginBottom: 12 }}>{s.handle}</div>
                <p className="muted" style={{ fontSize: 14 }}>{s.text}</p>
                <span className="link-arrow">Odwiedź →</span>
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
        <Rv><Head eyebrow="MATRIX™ × MUSCLEPUMP" title={<>Za kulisami <span className="glowtext">Armii Matrixa™</span></>} text="Nie wszystko dzieje się przed kamerami podczas walki. Zobacz fragment drogi, która zaczyna się dużo wcześniej: na treningu, podczas przygotowań i w codziennej pracy." /></Rv>
        <Rv><div className="video-frame"><iframe src={`https://www.youtube-nocookie.com/embed/${BTS_YOUTUBE_ID}?rel=0&modestbranding=1`} title="MATRIX × MUSCLEPUMP: za kulisami" loading="lazy" allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen" referrerPolicy="strict-origin-when-cross-origin" /></div></Rv>
        <div className="grid g3" style={{ marginTop: 22 }}>
          {[['01', 'Trening', 'Praca, której nie widać na pierwszy rzut oka.'], ['02', 'Przygotowanie', 'Każda walka zaczyna się długo przed wejściem do klatki.'], ['03', 'Droga', 'To właśnie z takich momentów powstaje historia MATRIXA™.']].map(([n, t, x]) => (
            <Rv key={n}><div className="card"><span className="num">{n}</span><h3 className="h3" style={{ margin: '12px 0 8px' }}>{t}</h3><p className="muted" style={{ margin: 0 }}>{x}</p></div></Rv>
          ))}
        </div>
      </div>
    </section>
  );
}

export function JoinSection() {
  return (
    <section className="sec">
      <div className="wrap">
        <Rv><div className="card" style={{ textAlign: 'center', padding: 'clamp(32px, 6vw, 80px)' }}>
          <div className="eyebrow">#TEAMMATRIX</div>
          <h2 className="h2">Dołącz do <span className="glowtext">Armii Matrixa™</span></h2>
          <p className="lead" style={{ margin: '20px auto 30px' }}>ARMIA MATRIXA™ to coś więcej niż profil zawodnika. To społeczność ludzi, którzy kibicują, obserwują kolejne walki i wspólnie tworzą historię MATRIXA. Obserwuj, dołącz do #TEAMMATRIX i bądź częścią ARMII.</p>
          <a className="btn btn-primary" href={ARMY_INSTAGRAM} target="_blank" rel="noopener noreferrer">Dołącz do #TEAMMATRIX</a>
        </div></Rv>
      </div>
    </section>
  );
}

/* ───── Zasięg i współpraca ───── */
export async function ReachStats() {
  const st = await getSettings();
  const val = (k: string, d: number) => { const n = Number((st as Record<string, unknown>)['stat_' + k]); return Number.isFinite(n) && n >= 0 ? n : d; };
  return (
    <Rv><SocialDashboard likes={val('likes', REACH.likes)} channels={REACH.channels.map((c) => ({ ...c, value: val(c.key, c.value) }))} /></Rv>
  );
}

export function CollabTeaser() {
  return (
    <section className="sec">
      <div className="wrap">
        <Rv><div className="grid g2" style={{ alignItems: 'center' }}>
          <div>
            <div className="eyebrow">ARMIA MATRIXA™ · Współpraca</div>
            <h2 className="h2">Zróbmy coś <span className="glowtext">dużego razem</span></h2>
            <p className="lead" style={{ margin: '20px 0 28px' }}>ARMIA MATRIXA™ to nie tylko zawodnik i social media. To rozwijający się projekt, społeczność i marka, która łączy sport, media, biznes oraz ludzi chcących być częścią tej drogi.</p>
            <div className="btn-row"><Link href="/wspolpraca" className="btn btn-primary">Porozmawiajmy o współpracy</Link><Link href="/partnerzy" className="btn">Nasi partnerzy</Link></div>
          </div>
          <div className="grid g3">{['Sponsoring', 'Content', 'Projekty'].map((t, i) => <div className="card stat" key={t}><span className="num">0{i + 1}</span><b style={{ fontSize: 18, marginTop: 8 }}>{t}</b></div>)}</div>
        </div></Rv>
      </div>
    </section>
  );
}

/* ───── Partnerzy ───── */
export function PartnerLogo({ p, size = 'wall' }: { p: Partner; size?: 'wall' | 'card' }) {
  const body = <><Logo name={p.logo} className="plogo-img" label={p.name} /></>;
  const cls = 'plogo';
  return p.url ? <a className={cls} href={p.url} target="_blank" rel="noopener noreferrer" title={p.name} data-size={size}>{body}</a> : <div className={cls} title={p.name}>{body}</div>;
}

export function PartnersWall({ partners, limit }: { partners: Partner[]; limit?: number }) {
  const list = limit ? partners.slice(0, limit) : partners;
  return (
    <section className="sec">
      <div className="wrap">
        <Rv><Head center eyebrow="#TEAMMATRIX" title={<>Partnerzy <span className="glowtext">· Sponsorzy · Kluby</span></>} text="Za każdym mocnym projektem stoją konkretni ludzie, marki i partnerzy. Dziękujemy wszystkim, którzy wspierają rozwój projektu ARMIA MATRIXA™: biznesowo, medialnie i sportowo." /></Rv>
        <Rv><PartnerSpotlight partners={partners} /></Rv>
        <div className="pgrid-logos" style={{ marginTop: 28 }}>{list.map((p, i) => <Rv key={p.slug} d={(i % 6) * 0.04}><PartnerLogo p={p} /></Rv>)}</div>
        <div style={{ textAlign: 'center', marginTop: 34 }}><Link href="/partnerzy" className="btn">Poznaj wszystkich partnerów</Link></div>
      </div>
    </section>
  );
}

export function FaqSection({ items = FAQ_MAIN, title = <>Najczęściej zadawane <span className="glowtext">pytania</span></> }: { items?: typeof FAQ_MAIN; title?: ReactNode }) {
  return (
    <section className="sec">
      <div className="wrap" style={{ maxWidth: 980 }}>
        <Rv><Head eyebrow="#TEAMMATRIX · FAQ" title={title} /></Rv>
        <Rv><Accordion items={items} /></Rv>
      </div>
    </section>
  );
}
