import type { Metadata } from 'next';
import { LegalPage, type LegalSec } from '@/components/LegalPage';

export const metadata: Metadata = { title: 'Polityka prywatności', description: 'Jakie dane zbieramy na armiamatrixa.pl, po co i jakie masz prawa.' };

const ROWS = [
  ['Zamówienie', 'e-mail, telefon, imię, paczkomat lub odbiór', 'wykonanie umowy, obowiązki podatkowe', '5 lat od końca roku podatkowego'],
  ['Konto', 'imię, e-mail, skrót hasła', 'prowadzenie konta', 'do usunięcia konta'],
  ['Formularze', 'dane z formularza i treść wiadomości', 'odpowiedź na zgłoszenie', 'do 12 miesięcy od zakończenia sprawy'],
  ['Trening', 'cel, poziom i informacje o kontuzjach, jeśli je podasz', 'bezpieczne dopasowanie treningu, na podstawie Twojej zgody', 'do zakończenia współpracy lub cofnięcia zgody'],
  ['Newsletter i push', 'e-mail lub identyfikator subskrypcji przeglądarki', 'informacja o premierze i dropach, na podstawie zgody', 'do wypisania się'],
  ['Statystyki', 'anonimowy numer wizyty, podstrona i źródło wejścia', 'rozwój strony, uzasadniony interes', '13 miesięcy'],
];
const S: LegalSec[] = [
  { id: 'administrator', t: 'Kto odpowiada za dane', c: <p>Administratorem danych jest <mark>[nazwa firmy, adres, NIP – do uzupełnienia]</mark>. W sprawach danych pisz na <a href="mailto:kontakt@armiamatrixa.pl">kontakt@armiamatrixa.pl</a>.</p> },
  { id: 'jakie', t: 'Jakie dane i po co', c: <div className="ltbl"><table><thead><tr><th>Sytuacja</th><th>Dane</th><th>Cel i podstawa</th><th>Jak długo</th></tr></thead><tbody>{ROWS.map((r) => <tr key={r[0]}>{r.map((c, i) => i ? <td key={i}>{c}</td> : <th key={i} scope="row">{c}</th>)}</tr>)}</tbody></table></div> },
  { id: 'odbiorcy', t: 'Komu przekazujemy dane', c: <><p>Tylko dostawcom, bez których strona i sklep nie działają:</p><ul><li><b>Stripe</b>: płatności,</li><li><b>InPost</b>: dostawa paczek,</li><li><b>Resend</b>: wysyłka e-maili,</li><li><b>Vercel i Neon</b>: hosting i baza danych,</li><li><b>Google</b>: logowanie kontem Google, jeśli z niego skorzystasz.</li></ul><p>Część z nich może przetwarzać dane poza EOG na podstawie standardowych klauzul umownych lub decyzji o adekwatności. Nie sprzedajemy danych.</p></> },
  { id: 'cookies', t: 'Pliki cookie i pamięć przeglądarki', c: <><p>Używamy tylko tego, co potrzebne do działania strony: sesja logowania, dostęp przedpremierowy, koszyk, motyw i ustawienie śniegu.</p><p>Nie stosujemy cookies reklamowych. Filmy z YouTube ładujemy w trybie rozszerzonej prywatności. Google może zapisać własne pliki dopiero po uruchomieniu filmu.</p></> },
  { id: 'statystyki', t: 'Statystyki odwiedzin', c: <p>Liczymy odwiedziny własnym, prostym licznikiem. Zapisujemy losowy numer wizyty (znika po zamknięciu karty), adres podstrony i serwis, z którego ktoś przyszedł. Numer istnieje tylko w pamięci karty, na urządzeniu nic nie zostaje. Nie zapisujemy adresu IP i nie łączymy tych danych z kontem ani zamówieniem.</p> },
  { id: 'push', t: 'Powiadomienia push', c: <p>Po Twojej zgodzie zapisujemy techniczny identyfikator subskrypcji i miejsce w kolejce. Powiadomienia dostarcza producent przeglądarki (Google, Apple, Mozilla, Microsoft). Zgodę cofniesz w ustawieniach przeglądarki albo wypisując się w sklepie.</p> },
  { id: 'prawa', t: 'Twoje prawa', c: <><ul><li>dostęp do danych i ich kopia,</li><li>sprostowanie, usunięcie lub ograniczenie przetwarzania,</li><li>przeniesienie danych,</li><li>sprzeciw wobec przetwarzania opartego na uzasadnionym interesie,</li><li>cofnięcie zgody w dowolnej chwili, bez wpływu na to, co działo się wcześniej,</li><li>skarga do Prezesa Urzędu Ochrony Danych Osobowych.</li></ul><p>Podanie danych jest dobrowolne, ale bez nich nie zrealizujemy zamówienia ani nie odpiszemy na wiadomość. Nie podejmujemy decyzji w sposób zautomatyzowany.</p></> },
  { id: 'ochrona', t: 'Jak chronimy dane', c: <p>Połączenie jest szyfrowane, hasła zapisujemy jako skrót, a dostęp do panelu mają tylko upoważnione osoby. Zbieramy możliwie mało danych.</p> },
];

export default function Polityka() {
  return <LegalPage title={<span className="glowtext">Polityka prywatności</span>} lead="Jakie dane zbieramy, po co i co możesz z nimi zrobić." updated="23 grudnia 2026" secs={S} />;
}
