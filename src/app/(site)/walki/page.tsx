import type { Metadata } from 'next';
import { Head, PageHero, Rv } from '@/components/Sections';
import { FightsSection } from '@/components/FightsSection';
import { BrandIcon } from '@/components/BrandIcon';
import { GALA, LAST_FIGHT, SOCIALS } from '@/content/site';

export const metadata: Metadata = { title: 'Walki', description: 'Bilans FAME MMA 3–1, plakaty i historia walk Michała „MATRIX” Królika.' };

const TALE = [['Wzrost', '169 cm', '193 cm'], ['Waga', 'ok. 76 kg', 'ok. 123 kg'], ['Dystans', '3 rundy', '3 rundy']];

export default function Walki() {
  return (
    <>
      <PageHero cut="/img/matrix-gard.webp" img="/img/hero/walki.webp" pos="60% 30%" eyebrow="FAME MMA" title={<>Każda walka <span className="glowtext">ma znaczenie</span></>} text="Bilans, rywale i historia kolejnych starć. Zwycięstwa dają doświadczenie, a porażki pokazują, nad czym trzeba dalej pracować." />
      <FightsSection />
      <section className="sec"><div className="halo r" aria-hidden="true" /><div className="wrap split">
        <div>
          <Head eyebrow={`${LAST_FIGHT.event}, ${LAST_FIGHT.date.replace(' · ', ', ')}`} title={<>Moja ostatnia walka <span className="glowtext">w FAME MMA</span></>} text={LAST_FIGHT.intro} />
          <Rv from="l" d={0.1}><p className="muted">{LAST_FIGHT.body}</p></Rv>
        </div>
        <Rv from="r"><div className="glass tale">
          <div className="tale-h"><b>MATRIX™</b><span>vs</span><b>Marcin „Thanos” Sianos</b></div>
          {TALE.map(([l, a, b]) => <div className="tale-r" key={l}><b>{a}</b><span>{l}</span><b>{b}</b></div>)}
          <p>{LAST_FIGHT.quote}</p>
        </div></Rv>
      </div></section>
      <section className="sec"><div className="halo l" aria-hidden="true" /><div className="wrap split split-wide">
        <Rv from="l"><div className="photo" style={{ aspectRatio: '4 / 5' }}><img src={GALA.image} alt="Plakat gali 20 grudnia 2026, MOSIR Mysłowice" loading="lazy" /></div></Rv>
        <div>
          <Head eyebrow={`Gala ${GALA.date}`} title={<>Team Matrix <span className="glowtext">w Mysłowicach</span></>} text={`${GALA.place.replace(' · ', ', ')}. Relację, zdjęcia i kulisy wieczoru znajdziesz na naszych profilach.`} />
          <Rv from="r" d={0.1}><div className="btn-row"><a className="btn btn-primary" href={SOCIALS[0].href} target="_blank" rel="noopener noreferrer"><BrandIcon n="instagram" size={17} />Relacja na Instagramie</a><a className="btn" href={SOCIALS[3].href} target="_blank" rel="noopener noreferrer"><BrandIcon n="youtube" size={18} />YouTube</a></div></Rv>
        </div>
      </div></section>
    </>
  );
}
