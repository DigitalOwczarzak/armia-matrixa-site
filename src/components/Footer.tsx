import Link from 'next/link';
import { Logo } from '@/components/Logo';
import { Icon } from '@/components/Icons';
import { NAV, NAV_EXTRA, SOCIALS, SITE } from '@/content/site';

export function Footer() {
  return (
    <footer className="ftr">
      <div className="wrap">
        <div className="ftr-cta">
          <div><div className="eyebrow">#TEAMMATRIX</div><h2 className="h2" style={{ fontSize: 'clamp(26px,3.6vw,44px)' }}>Dołącz do <span className="glowtext">Armii Matrixa™</span></h2></div>
          <div className="btn-row"><Link href="/sklep" className="btn btn-primary">Odwiedź sklep</Link><Link href="/kontakt" className="btn">Skontaktuj się z nami</Link></div>
        </div>
        <div className="ftr-grid">
          <div>
            <Link href="/" className="ftr-logo" aria-label="ARMIA MATRIXA™ – strona główna"><img src="/logos/am-color.webp" alt="ARMIA MATRIXA™" width={220} height={156} loading="lazy" /></Link>
            <p className="muted" style={{ marginTop: 16, maxWidth: 360 }}>Oficjalna strona i sklep Michała „MATRIX” Królika. 22-krotny Mistrz Polski w Kickboxingu, zawodnik FAME MMA. Więcej niż sport. To Armia.</p>
            <p className="ftr-tag">{SITE.hashtag}</p>
            <div className="ftr-soc">{SOCIALS.map((s) => <a key={s.key} href={s.href} target="_blank" rel="noopener noreferrer" aria-label={s.label} title={s.label}><Icon n={s.key === 'youtube' ? 'play' : s.key === 'tiktok' ? 'bolt' : s.key === 'facebook' ? 'users' : 'star'} size={18} /><span>{s.label}</span></a>)}</div>
          </div>
          <div><h4>Nawigacja</h4><ul>{[...NAV, ...NAV_EXTRA].map((n) => <li key={n.href}><Link href={n.href}>{n.label}</Link></li>)}</ul></div>
          <div><h4>Sklep</h4><ul>
            <li><Link href="/sklep">Wszystkie produkty</Link></li>
            <li><Link href="/sklep#powiadom">Powiadom o starcie dropu</Link></li>
            <li><Link href="/koszyk">Koszyk</Link></li>
            <li><Link href="/konto">Moje konto i zamówienia</Link></li>
            <li><Link href="/kontakt">Pytania o zamówienie</Link></li>
          </ul></div>
          <div><h4>Informacje</h4><ul>
            <li><Link href="/faq">Najczęstsze pytania</Link></li>
            <li><Link href="/regulamin">Regulamin sklepu</Link></li>
            <li><Link href="/polityka-prywatnosci">Polityka prywatności</Link></li>
            <li><Link href="/wspolpraca">Współpraca i sponsoring</Link></li>
            <li><Link href="/trening">Treningi personalne</Link></li>
          </ul></div>
          <div><h4>Dostawa i płatności</h4>
            <ul className="ftr-pay">
              <li><Icon n="truck" size={16} /> InPost Paczkomaty</li>
              <li><Icon n="box" size={16} /> Odbiór osobisty: Spartan Chorzów</li>
              <li><Icon n="card" size={16} /> Płatności online (Stripe)</li>
              <li><Icon n="shield" size={16} /> Szyfrowane połączenie</li>
            </ul>
          </div>
        </div>
        <div className="ftr-bot">
          <span>© {new Date().getFullYear()} ARMIA MATRIXA™. Wszelkie prawa zastrzeżone.</span>
          <span>Strona i sklep: <a href="https://digitalowczarzak.pl" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--blue-2)', fontWeight: 700 }}>Digital Owczarzak</a></span>
        </div>
      </div>
      <div className="ftr-ghost" aria-hidden="true">ARMIA MATRIXA</div>
    </footer>
  );
}
