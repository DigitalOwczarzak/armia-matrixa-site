import Link from 'next/link';
import { Icon } from '@/components/Icons';
import { BrandIcon } from '@/components/BrandIcon';
import { SOCIALS } from '@/content/site';

const COLS: [string, [string, string][]][] = [
  ['Matrix', [['/matrix', 'O nas'], ['/walki', 'Walki'], ['/trening', 'Treningi'], ['/statystyki', 'Statystyki'], ['/partnerzy', 'Wsparcie'], ['/wspolpraca', 'Współpraca']]],
  ['Sklep i konto', [['/sklep', 'Sklep'], ['/koszyk', 'Koszyk'], ['/konto', 'Moje konto'], ['/panel', 'Panel'], ['/faq', 'FAQ'], ['/kontakt', 'Skontaktuj się z nami']]],
];

export function Footer() {
  return (
    <footer className="ftr">
      <div className="wrap">
        <div className="ftr-grid">
          <div className="rv rv-l">
            <Link href="/" className="ftr-logo" aria-label="ARMIA MATRIXA™ – strona główna"><img src="/logos/am-full.webp" alt="ARMIA MATRIXA™" width={705} height={499} loading="lazy" /></Link>
            <p className="muted" style={{ marginTop: 16, maxWidth: 360, fontSize: 15 }}>Oficjalna strona i sklep Michała „MATRIX” Królika, 22-krotnego Mistrza Polski w kickboxingu i zawodnika FAME MMA.</p>
          </div>
          {COLS.map(([t, l]) => <div key={t}><h4>{t}</h4><ul>{l.map(([h, x]) => <li key={h}><Link href={h}>{x}</Link></li>)}</ul></div>)}
          <div><h4>Dostawa i informacje</h4><ul>
            <li><Icon n="truck" size={17} /> InPost Paczkomaty</li>
            <li><Icon n="pin" size={17} /> Odbiór: Spartan Chorzów</li>
            <li><Icon n="card" size={17} /> Płatności online Stripe</li>
            <li><Link href="/wysylka">Wysyłka i zwroty</Link></li>
            <li><Link href="/regulamin">Regulamin</Link></li>
            <li><Link href="/polityka-prywatnosci">Polityka prywatności</Link></li>
          </ul></div>
        </div>
        <div className="ftr-bot">
          <span>© {new Date().getFullYear()} ARMIA MATRIXA™. Realizacja: <a href="https://digitalowczarzak.pl" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--blue-2)', fontWeight: 700 }}>Digital Owczarzak</a></span>
          <div className="ftr-soc">{SOCIALS.map((s) => <a key={s.key} href={s.href} target="_blank" rel="noopener noreferrer" aria-label={s.label} title={s.label}><BrandIcon n={s.key} size={18} /></a>)}</div>
        </div>
      </div>
    </footer>
  );
}
