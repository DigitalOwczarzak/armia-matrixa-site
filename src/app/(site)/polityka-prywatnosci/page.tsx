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
        <p>Używamy wyłącznie technicznych plików: sesja logowania, koszyk, wybrany motyw (jasny/ciemny), ustawienie śniegu, informacja o odtworzonym intro oraz service worker aplikacji webowej. Nie stosujemy śledzenia reklamowego.</p>
        <h2>Powiadomienia push i zapis na pre-order</h2>
        <p>Zapis na pre-order wymaga konta i zgody na powiadomienia push. Zapisujemy wtedy techniczny identyfikator subskrypcji Twojej przeglądarki (adres usługi push i klucze szyfrujące), numer w kolejce zapisów oraz datę zapisu, wyłącznie po to, by wysłać Ci powiadomienie o starcie pre-orderu. Zgodę możesz cofnąć w każdej chwili w ustawieniach przeglądarki lub wypisując się ze sklepu. Powiadomienia są dostarczane przez usługę push producenta Twojej przeglądarki (Google, Apple, Mozilla, Microsoft).</p>
        <h2>Twoje prawa</h2>
        <p>Masz prawo dostępu do danych, ich sprostowania, usunięcia, ograniczenia przetwarzania, przenoszenia oraz wniesienia skargi do Prezesa UODO.</p>
      </div></section>
    </>
  );
}
