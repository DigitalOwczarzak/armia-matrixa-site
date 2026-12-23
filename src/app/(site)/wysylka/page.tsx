import type { Metadata } from 'next';
import { LegalPage, type LegalSec } from '@/components/LegalPage';
import { SHIPPING, money } from '@/content/shop';

export const metadata: Metadata = { title: 'Wysyłka i zwroty', description: 'Koszty i terminy dostawy, odbiór osobisty, zwroty i reklamacje w sklepie ARMIA MATRIXA™.' };

const S: LegalSec[] = [
  { id: 'metody', t: 'Metody i koszty', c: <><div className="ltbl"><table><thead><tr><th>Sposób dostawy</th><th>Koszt</th><th>Czas od nadania</th></tr></thead><tbody><tr><th scope="row">InPost Paczkomat®</th><td>{money(SHIPPING[0].price_cents)}</td><td>zwykle 1–2 dni robocze</td></tr><tr><th scope="row">Odbiór osobisty, klub Spartan Chorzów</th><td>0,00 zł</td><td>po otrzymaniu wiadomości o gotowości</td></tr></tbody></table></div><p>Przy wybranych produktach wysyłka jest darmowa. Widzisz to na karcie produktu i w podsumowaniu.</p></> },
  { id: 'terminy', t: 'Kiedy wysyłamy', c: <ul><li><b>Produkty dostępne od ręki:</b> termin podajemy przy produkcie, zwykle 2–3 dni robocze.</li><li><b>Pre-order:</b> wysyłka po zakończeniu sprzedaży i produkcji, w terminie podanym przy dropie.</li><li><b>Zamówienie mieszane:</b> wysyłamy razem, gdy gotowy jest ostatni produkt.</li></ul> },
  { id: 'sledzenie', t: 'Status i śledzenie paczki', c: <p>Status sprawdzisz w <a href="/konto">swoim koncie</a>. Po nadaniu wyślemy numer przesyłki, a kod odbioru dostaniesz od InPost SMS-em, e-mailem lub w aplikacji.</p> },
  { id: 'obszar', t: 'Dokąd wysyłamy', c: <p>Obecnie wysyłamy na terenie Polski. Jesteś za granicą? <a href="/kontakt">Napisz do nas</a>, sprawdzimy możliwości.</p> },
  { id: 'odbior', t: 'Odbiór w terminie', c: <p>Paczka czeka w paczkomacie 48 godzin. Nieodebrana wraca do nas. Skontaktuj się wtedy z nami, ustalimy ponowną wysyłkę lub zwrot.</p> },
  { id: 'zwroty', t: 'Zwroty', c: <><p>Masz 14 dni od odbioru na zwrot bez podawania przyczyny.</p><ol><li>Napisz na kontakt@armiamatrixa.pl i podaj numer zamówienia.</li><li>Odeślij produkt w ciągu 14 dni, najlepiej w oryginalnym opakowaniu.</li><li>Pieniądze wracają tą samą metodą, którą zapłacono.</li></ol><p>Pełne zasady są w <a href="/regulamin#odstapienie">regulaminie</a>.</p></> },
  { id: 'uszkodzenia', t: 'Uszkodzona paczka lub wada', c: <p>Zrób zdjęcie paczki i produktu, a potem napisz do nas z numerem zamówienia. Uszkodzenie w transporcie zgłoś też w aplikacji InPost. Na reklamację odpowiadamy w ciągu 14 dni.</p> },
];

export default function Wysylka() {
  return <LegalPage title={<span className="glowtext">Wysyłka i zwroty</span>} lead="Ile kosztuje dostawa, kiedy wysyłamy i jak zwrócić produkt." updated="23 grudnia 2026" secs={S} />;
}
