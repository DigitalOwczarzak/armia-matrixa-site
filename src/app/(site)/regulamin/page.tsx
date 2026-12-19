import type { Metadata } from 'next';
import { PageHero } from '@/components/Sections';

export const metadata: Metadata = { title: 'Regulamin sklepu' };

const TODO = '[DO UZUPEŁNIENIA]';

export default function Regulamin() {
  return (
    <>
      <PageHero eyebrow="Informacje prawne" title={<>Regulamin <span className="glowtext">sklepu</span></>} />
      <section className="sec-tight"><div className="wrap prose" style={{ maxWidth: 860 }}>
        <div className="notice warn" style={{ marginBottom: 28 }}>Wersja robocza. Pola oznaczone {TODO} (dane sprzedawcy, NIP, adres, formularz odstąpienia) wypełnia właściciel sklepu; całość powinien zatwierdzić prawnik przed uruchomieniem sprzedaży.</div>
        <h2>1. Sprzedawca</h2>
        <p>Sklepem ARMIA MATRIXA™ (armiamatrixa.pl) prowadzi: {TODO} (nazwa, adres, NIP, e-mail: kontakt@armiamatrixa.pl).</p>
        <h2>2. Pre-order</h2>
        <p>Produkty sprzedawane są w formule pre-order. Zamówienie składa się w czasie trwania sprzedaży, a produkcja i pakowanie rozpoczynają się po jej zakończeniu. Termin planowanej wysyłki podawany jest przy każdym dropie i produkcie. Produkt nie jest wysyłany od razu po złożeniu zamówienia.</p>
        <h2>3. Zamówienia i płatności</h2>
        <p>Ceny podane są w złotych (PLN) i zawierają podatek VAT, jeśli ma zastosowanie. Płatności obsługuje Stripe: karta, BLIK, Przelewy24. Zamówienie jest przyjęte po zaksięgowaniu płatności.</p>
        <h2>4. Dostawa</h2>
        <p>Dostawa realizowana jest przez InPost Paczkomaty lub jako odbiór osobisty w klubie Spartan Chorzów. Koszt dostawy wyświetlany jest przed złożeniem zamówienia. Niektóre zestawy zawierają darmową wysyłkę.</p>
        <h2>5. Odstąpienie od umowy i reklamacje</h2>
        <p>Konsument ma prawo odstąpić od umowy w terminie 14 dni od otrzymania towaru, z zastrzeżeniem wyjątków przewidzianych w przepisach. Reklamacje należy zgłaszać na adres kontakt@armiamatrixa.pl. Szczegóły i wzór formularza: {TODO}.</p>
        <h2>6. Konto klienta</h2>
        <p>Rejestracja jest dobrowolna. Konto pozwala śledzić zamówienia i zapisać dane do kolejnych zakupów. Hasła są przechowywane wyłącznie w postaci haszowanej.</p>
        <h2>7. Zapis na pre-order i powiadomienia</h2>
        <p>Zapis na powiadomienie o starcie pre-orderu jest bezpłatny, wymaga konta i włączonych powiadomień push. Zapisani otrzymują powiadomienie w kolejności zapisu. Zapis nie rezerwuje produktów ani nie gwarantuje zakupu, a liczba sztuk w dropie jest ograniczona.</p>
        <h2>8. Postanowienia końcowe</h2>
        <p>W sprawach nieuregulowanych stosuje się prawo polskie. Regulamin może być zmieniany; zmiany nie dotyczą zamówień złożonych wcześniej.</p>
      </div></section>
    </>
  );
}
