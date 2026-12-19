import Link from 'next/link';
import { Rv } from '@/components/Sections';
import { Logo } from '@/components/Logo';

/** Lewitujący BOX z najazdami tekstów i logotypów przy przewijaniu. */
export function LevitatingBox({ href = '/sklep', cta = 'Zobacz sklep' }: { href?: string; cta?: string }) {
  const items = ['T-shirt', 'Czapka zimowa', 'Smyczka z karabińczykiem', '2 × plakat A3 z autografem', '5 × naklejka 10×10 cm'];
  return (
    <section className="sec box-sec">
      <div className="box-bg" aria-hidden="true"><span className="box-word box-word-a">ARMIA</span><span className="box-word box-word-b">MATRIXA™</span></div>
      <div className="wrap box-grid">
        <div className="box-copy">
          <Rv className="rv-l"><div className="eyebrow">Limitowany BOX · #TEAMMATRIX</div></Rv>
          <Rv className="rv-l" d={0.08}><h2 className="h2">Wszystko, co <span className="glowtext">musi mieć Armia</span></h2></Rv>
          <Rv className="rv-l" d={0.16}><p className="lead" style={{ margin: '20px 0 26px' }}>Limitowany BOX ARMIA MATRIXA™ to pakiet dla ludzi, którzy są częścią #TEAMMATRIX. Każdy element ma swoje miejsce w historii, którą tworzymy razem.</p></Rv>
          <ul className="box-list">{items.map((t, i) => <Rv key={t} className="rv-l" d={0.2 + i * 0.07}><li><i />{t}</li></Rv>)}</ul>
          <Rv className="rv-z" d={0.5}><div className="btn-row"><Link href={href} className="btn btn-primary">{cta}</Link></div></Rv>
        </div>
        <Rv className="rv-r box-stage-wrap">
          <div className="box-stage">
            <div className="box-glow" aria-hidden="true" />
            <img className="box-img" src="/img/box.webp" alt="Limitowany BOX ARMIA MATRIXA™" width={1447} height={1087} loading="lazy" />
            <div className="box-shadow" aria-hidden="true" />
            <div className="box-chip box-chip-a"><Logo name="am-mark" className="plogo-img" /></div>
            <div className="box-chip box-chip-b">50 szt.</div>
          </div>
        </Rv>
      </div>
    </section>
  );
}
