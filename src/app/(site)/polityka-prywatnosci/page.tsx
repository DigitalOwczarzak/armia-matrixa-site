import type { Metadata } from 'next';
import { PageHero } from '@/components/Sections';

export const metadata: Metadata = { title: 'Polityka prywatności' };

export default function Polityka() {
  return (
    <>
      <PageHero eyebrow="Informacje prawne" title={<>Polityka <span className="glowtext">prywatności</span></>} />
      <section className="sec-tight"><div className="wrap prose" style={{ maxWidth: 860 }}>
        <div className="notice warn" style={{ marginBottom: 28 }}>Wersja robocza. Dane administratora [DO UZUPEŁNIENIA] wypełnia właściciel; całość powinien zatwierdzić prawnik.</div>
        <h2>Administrator danych</h2>
        <p>Administratorem danych jest [DO UZUPEŁNIENIA] (kontakt: kontakt@armiamatrixa.pl).</p>
        <h2>Jakie dane i po co</h2>
        <p>Dane z formularzy (imię, e-mail, telefon, treść wiadomości) przetwarzamy, aby odpowiedzieć na zgłoszenie. Dane zamówienia (adres e-mail, telefon, paczkomat) przetwarzamy, aby zrealizować zamówienie i spełnić obowiązki podatkowe. Adres e-mail z zapisu na powiadomienie służy do jednorazowej informacji o starcie sprzedaży; można go w każdej chwili usunąć, pisząc do nas.</p>
        <h2>Odbiorcy danych</h2>
        <p>Dane przekazujemy dostawcom niezbędnym do działania sklepu: Stripe (płatności), Resend (e-maile), Vercel i Neon (hosting i baza danych) oraz InPost (dostawa).</p>
        <h2>Pliki cookie i pamięć przeglądarki</h2>
        <p>Używamy wyłącznie technicznych plików: sesja logowania, koszyk i wybrany motyw (jasny/ciemny). Nie stosujemy śledzenia reklamowego.</p>
        <h2>Twoje prawa</h2>
        <p>Masz prawo dostępu do danych, ich sprostowania, usunięcia, ograniczenia przetwarzania, przenoszenia oraz wniesienia skargi do Prezesa UODO.</p>
      </div></section>
    </>
  );
}
