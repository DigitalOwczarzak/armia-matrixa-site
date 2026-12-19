import Link from 'next/link';
import { Logo } from '@/components/Logo';
import { NAV, SOCIALS, SITE } from '@/content/site';

export function Footer() {
  return (
    <footer className="ftr">
      <div className="wrap">
        <div className="ftr-grid">
          <div>
            <Link href="/" className="mlogo" aria-label="ARMIA MATRIXA™"><Logo name="armia-matrixa" /></Link>
            <p className="muted" style={{ marginTop: 18, maxWidth: 340 }}>Oficjalna strona i sklep Michała „MATRIX” Królika. 22-krotny Mistrz Polski w Kickboxingu, zawodnik FAME MMA.</p>
            <p style={{ fontWeight: 800, letterSpacing: '.18em', color: 'var(--blue-2)', fontSize: 13 }}>{SITE.hashtag}</p>
          </div>
          <div><h4>Nawigacja</h4><ul>{NAV.map((n) => <li key={n.href}><Link href={n.href}>{n.label}</Link></li>)}</ul></div>
          <div><h4>Social media</h4><ul>{SOCIALS.map((s) => <li key={s.key}><a href={s.href} target="_blank" rel="noopener noreferrer">{s.label}</a></li>)}</ul></div>
          <div><h4>Informacje</h4><ul>
            <li><Link href="/faq">Najczęstsze pytania</Link></li>
            <li><Link href="/regulamin">Regulamin sklepu</Link></li>
            <li><Link href="/polityka-prywatnosci">Polityka prywatności</Link></li>
            <li><Link href="/konto">Moje konto</Link></li>
          </ul></div>
        </div>
        <div className="ftr-bot">
          <span>© {new Date().getFullYear()} ARMIA MATRIXA™. Wszelkie prawa zastrzeżone.</span>
          <span>Strona i sklep: <a href="https://digitalowczarzak.pl" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--blue-2)', fontWeight: 700 }}>Digital Owczarzak</a></span>
        </div>
      </div>
    </footer>
  );
}
