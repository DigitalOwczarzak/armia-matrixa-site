import { COLLAB_TYPES, FIGHTS, LAST_FIGHT, PARTNERS, SITE, SOCIALS, TRAINING_FORMS, TRAINING_LEVELS } from '@/content/site';
import { SHIPPING, effectiveStatus, money, type Product, type SiteSettings } from '@/content/shop';
import { ABOUT_FAQ_FULL, SHOP_FAQ_FULL } from '@/content/faq';

type Link = { href: string; label: string };
export type Answer = { a: string; links: Link[]; hits: number };
type Entry = { k: string; a: string; links?: Link[] };

const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ł/g, 'l').replace(/[^a-z0-9 ]+/g, ' ');
const STOP = new Set(['jak', 'jaki', 'jaka', 'jakie', 'czy', 'sie', 'mam', 'moge', 'mozna', 'ten', 'ta', 'to', 'na', 'w', 'z', 'do', 'o', 'i', 'a', 'po', 'za', 'od', 'dla', 'jest', 'są', 'sa', 'co', 'gdzie', 'kiedy', 'ile', 'mi', 'mnie', 'jesli', 'ale', 'bo', 'czym', 'kto', 'by', 'przez', 'ze', 'tak', 'nie', 'chce', 'chcialbym', 'chcialabym', 'prosze', 'hej', 'czesc', 'witam', 'dzien', 'dobry']);
const stem = (w: string) => (w.length > 5 ? w.slice(0, 5) : w);
const toks = (s: string) => norm(s).split(/\s+/).filter((w) => w.length > 1 && !STOP.has(w)).map(stem);

const L = {
  shop: { href: '/sklep', label: 'Sklep' }, contact: { href: '/kontakt', label: 'Skontaktuj się z nami' }, collab: { href: '/wspolpraca', label: 'Formularz współpracy' },
  training: { href: '/trening', label: 'Treningi' }, fights: { href: '/walki', label: 'Walki' }, stats: { href: '/statystyki', label: 'Statystyki' }, support: { href: '/partnerzy', label: 'Wsparcie i sponsorzy' },
  account: { href: '/konto', label: 'Moje konto' }, regs: { href: '/regulamin', label: 'Regulamin sklepu' }, priv: { href: '/polityka-prywatnosci', label: 'Polityka prywatności' }, about: { href: '/matrix', label: 'O nas' }, cart: { href: '/koszyk', label: 'Koszyk' },
};

function build(products: Product[], s: SiteSettings): Entry[] {
  const open = products.filter((p) => effectiveStatus(p) === 'open');
  const drop = new Date(s.next_drop_at).toLocaleString('pl-PL', { timeZone: 'Europe/Warsaw', day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  const ship = SHIPPING.map((x) => `${x.label}: ${x.price_cents ? money(x.price_cents) : 'bezpłatnie'}`).join('; ');
  const E: Entry[] = [
    { k: 'czesc hej witam dzien dobry', a: 'Cześć! Jestem Asystentem AI ARMII MATRIXA™. Mogę pomóc w sprawach sklepu, zamówień, walk, treningów, współpracy i sponsorów. O co chcesz zapytać?' },
    { k: 'kim jest michal matrix krolik zawodnik kickboxing mistrz', a: 'Michał „MATRIX” Królik to 22-krotny Mistrz Polski w kickboxingu i zawodnik FAME MMA. MATRIX™ to jego sportowa tożsamość, marka i historia budowana razem z #TEAMMATRIX.', links: [L.about, L.stats] },
    { k: 'armia matrixa czym jest team', a: 'ARMIA MATRIXA™ to społeczność kibiców, partnerów i osób wspierających drogę MATRIXA. Razem tworzymy tę historię, a #TEAMMATRIX to jej hasło.', links: [L.about] },
    { k: 'sklep produkty kupic zamowienie oferta asortyment', a: open.length ? `W sklepie aktualnie dostępne: ${open.map((p) => `${p.name} (${money(p.price_cents)})`).join(', ')}. Dodasz je do koszyka bezpośrednio z listy produktów.` : 'Aktualnie nie trwa żadna sprzedaż. Zapisz się na powiadomienie o starcie kolejnego pre-orderu.', links: [L.shop, L.cart] },
    { k: 'cena ile kosztuje koszt', a: open.length ? `Aktualne ceny: ${open.map((p) => `${p.name}: ${money(p.price_cents)}`).join('; ')}. Dostawa: ${ship}.` : `Ceny produktów pojawiają się przy starcie dropu. Dostawa: ${ship}.`, links: [L.shop] },
    { k: 'kolejny pre order drop start odliczanie kiedy otwarcie sprzedaz', a: `Kolejny pre-order startuje ${drop}. Zapisz się na powiadomienie w sklepie: osoby zapisane wcześniej dostają powiadomienie jako pierwsze.`, links: [{ href: '/sklep#powiadom', label: 'Zapisz się na start' }] },
    { k: 'dostawa wysylka paczkomat inpost kurier odbior osobisty', a: `Wysyłka: ${ship}. Terminy wysyłki ogłaszamy przy każdym dropie, a koszt widzisz w koszyku przed płatnością.`, links: [L.shop] },
    { k: 'platnosc zaplacic karta blik stripe przelew', a: 'Płatności obsługuje Stripe (karta, BLIK i inne metody dostępne w kasie). Dane karty trafiają bezpośrednio do operatora płatności.', links: [L.cart] },
    { k: 'zwrot odstapienie reklamacja wymiana', a: 'Konsument ma ustawowe prawo odstąpienia od umowy na odległość w ciągu 14 dni (z wyjątkami, np. produkty personalizowane). W sprawie reklamacji napisz z numerem zamówienia i zdjęciem. Szczegóły w regulaminie.', links: [L.regs, L.contact] },
    { k: 'status zamowienia sledzenie gdzie paczka numer', a: 'Status zamówienia sprawdzisz po zalogowaniu w zakładce Moje konto, dostajesz też wiadomości e-mail. W razie pytań napisz do nas z numerem zamówienia.', links: [L.account, L.contact] },
    { k: 'konto logowanie rejestracja haslo zalozyc reset', a: 'Konto zakładasz w zakładce Moje konto (e-mail i hasło, potem potwierdzenie e-mailem) albo logujesz się przez Google. Hasło możesz zresetować przez link „Nie pamiętasz hasła?”.', links: [L.account] },
    { k: 'powiadomienia push aplikacja pwa zainstalowac telefon', a: 'Stronę możesz zainstalować jako aplikację (menu przeglądarki → „Dodaj do ekranu głównego”) i włączyć powiadomienia, żeby dostać alert w chwili startu sprzedaży.', links: [{ href: '/sklep#powiadom', label: 'Włącz powiadomienia' }] },
    { k: 'rozmiar tabela wymiary', a: 'Wymiary produktów podajemy na stronie każdego z nich. Jeśli masz wątpliwości, napisz do nas, a podpowiemy rozmiar.', links: [L.contact] },
    { k: 'box limitowany zestaw pre order produkcja', a: 'Limitowany BOX ARMIA MATRIXA™ to T-shirt, czapka zimowa, smyczka z karabińczykiem, 2 plakaty A3 z autografem i 5 naklejek 10×10 cm. Sprzedaż tej edycji jest zakończona. Zapisz się, a damy znać o kolejnej.', links: [{ href: '/sklep/limitowany-box', label: 'Szczegóły BOXa' }] },
    { k: 'smycz smyczka lanyard cena koszt kosztuje', a: 'Smycz TEAM MATRIX™ to niebieska smycz z karabińczykiem w cenie 14,99 zł. Znajdziesz ją w sklepie.', links: [{ href: '/sklep/smycz-team-matrix', label: 'Smycz TEAM MATRIX™' }] },
    { k: 'walka gala najblizsza kiedy bilety', a: 'Termin kolejnej walki ogłosimy na stronie i w social mediach, gdy tylko będzie potwierdzony. Bilety sprzedaje organizator gali.', links: [L.fights] },
    { k: 'bilans walk fame mma wyniki rekord', a: `W FAME MMA bilans to 3–1. ${FIGHTS.map((f) => `${f.event} (${f.date}): ${f.result.toLowerCase()} z rywalem ${f.opponent}`).join('; ')}.`, links: [L.fights] },
    { k: 'ostatnia walka thanos sianos fame 32', a: `${LAST_FIGHT.title}, ${LAST_FIGHT.date}: ${LAST_FIGHT.result.toLowerCase()} jednogłośną decyzją sędziów po pełnym dystansie trzech rund. Wygrał zawodnik o ogromnej przewadze warunków fizycznych.`, links: [L.fights] },
    { k: 'zasiegi obserwujacy followers tiktok instagram facebook youtube social media', a: `Zasięgi łącznie to ponad 110 tys. obserwujących (m.in. TikTok 46,2K, Facebook 35K, Instagram 29,5K). Profile: ${SOCIALS.map((x) => `${x.label} ${x.handle}`).join(', ')}.`, links: [L.stats] },
    { k: 'trening personalny trenowac zajecia cena zapisac', a: `Treningi prowadzone są dla każdego poziomu (${TRAINING_LEVELS.map((x) => x.title.toLowerCase()).join(', ')}) w formach: ${TRAINING_FORMS.join(', ').toLowerCase()}. Cenę ustalamy indywidualnie po zgłoszeniu w formularzu.`, links: [L.training] },
    { k: 'wspolpraca sponsoring reklama partner barter oferta marka', a: `Współpraca obejmuje m.in.: ${COLLAB_TYPES.slice(0, 6).join(', ').toLowerCase()}. Wypełnij formularz współpracy, a wrócimy z konkretną propozycją.`, links: [L.collab] },
    { k: 'sponsorzy partnerzy kluby wsparcie kto', a: `Wspierają nas: ${PARTNERS.map((p) => p.name).join(', ')}. Każdy ma swój opis i link na stronie Wsparcie.`, links: [L.support] },
    { k: 'kontakt mail telefon napisac email adres', a: `Najszybciej przez formularz kontaktowy. Możesz też napisać na ${SITE.email}. W sprawie zamówienia podaj jego numer.`, links: [L.contact] },
    { k: 'media dziennikarz wywiad prasa', a: 'Zapytania mediów prosimy kierować przez formularz kontaktowy (temat „Media”): podaj redakcję i termin.', links: [L.contact] },
    { k: 'regulamin polityka prywatnosci dane rodo cookies ciasteczka', a: 'Regulamin sklepu i politykę prywatności znajdziesz na stronie. Używamy tylko niezbędnych plików cookie (motyw, koszyk, logowanie), bez śledzenia reklamowego.', links: [L.regs, L.priv] },
    { k: 'motyw ciemny jasny snieg wylaczyc', a: 'Motyw jasny/ciemny przełączysz przyciskiem w menu. Śnieg wyłączysz przyciskiem płatka w lewym dolnym rogu.' },
    { k: 'faktura vat dokument paragon', a: 'W sprawie faktury napisz do nas po złożeniu zamówienia, podając numer zamówienia i dane do faktury.', links: [L.contact] },
    { k: 'asystent ai bot kim jestes', a: 'Jestem Asystentem AI tej strony. Odpowiadam na pytania o sklep, zamówienia, walki, treningi, współpracę i sponsorów. Gdy nie znam odpowiedzi, wskażę, jak skontaktować się z zespołem.' },
  ];
  for (const f of [...ABOUT_FAQ_FULL, ...SHOP_FAQ_FULL]) E.push({ k: f.q, a: f.a, links: f.link ? [f.link] : undefined });
  for (const p of PARTNERS) E.push({ k: `${p.name} ${p.group} partner sponsor klub`, a: `${p.name}: ${p.text}${p.url ? ` Strona: ${p.url}` : ''}`, links: [L.support] });
  for (const p of products) E.push({ k: `${p.name} ${p.tagline} ${p.drop_name} cena koszt kosztuje`, a: `${p.name}: ${p.description} Cena: ${money(p.price_cents)}. ${effectiveStatus(p) === 'open' ? 'Dostępny w sprzedaży.' : effectiveStatus(p) === 'upcoming' ? 'Wkrótce w sprzedaży.' : 'Sprzedaż zakończona.'}`, links: [{ href: `/sklep/${p.slug}`, label: p.name }] });
  return E;
}

export function answer(q: string, products: Product[], settings: SiteSettings): Answer {
  const qt = toks(q);
  const fallback: Answer = { a: 'Nie mam pewnej odpowiedzi na to pytanie. Napisz do nas przez formularz kontaktowy (podaj numer zamówienia, jeśli sprawa go dotyczy), a zespół odpowie możliwie szybko.', links: [L.contact, { href: '/faq', label: 'FAQ' }], hits: 0 };
  if (!qt.length) return fallback;
  let best: Entry | null = null, bestScore = 0;
  for (const e of build(products, settings)) {
    const et = new Set(toks(e.k));
    let sc = 0;
    for (const t of qt) if (et.has(t)) sc += 1 + (t.length > 6 ? 0.3 : 0);
    sc = sc + sc / (1 + et.size / 12);
    if (sc > bestScore) { best = e; bestScore = sc; }
  }
  if (!best || bestScore < 1.2) return fallback;
  return { a: best.a, links: best.links ?? [], hits: bestScore };
}
