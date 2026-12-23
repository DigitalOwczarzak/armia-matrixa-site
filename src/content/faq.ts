import { FAQ_MAIN, FAQ_SHOP } from '@/content/site';

type QA = { q: string; a: string; link?: { href: string; label: string } };

const SKLEP_EXTRA: QA[] = [
  { q: 'Jak zapłacić za zamówienie?', a: 'Płatności obsługuje Stripe: kartą płatniczą, BLIK-iem i innymi metodami dostępnymi w kasie. Dane karty trafiają bezpośrednio do operatora płatności, nasz sklep ich nie widzi ani nie zapisuje.' },
  { q: 'Czy muszę mieć konto, żeby kupić?', a: 'Do złożenia zamówienia wystarczy adres e-mail. Konto daje historię zamówień, szybszy zakup i możliwość zapisu na powiadomienie o starcie kolejnego pre-orderu.', link: { href: '/konto', label: 'Załóż konto' } },
  { q: 'Ile kosztuje dostawa i ile trwa?', a: 'Koszt i termin zobaczysz w koszyku, przed płatnością. Wysyłamy InPost Paczkomatami, a przy wybranych produktach wysyłka jest darmowa. Terminy produkcji i nadania ogłaszamy przy każdym dropie.' },
  { q: 'Mogę odebrać zamówienie osobiście?', a: 'Tak, jest możliwy odbiór osobisty w klubie Spartan Chorzów. Wybierasz go na etapie zamówienia.' },
  { q: 'Mogę zwrócić lub wymienić produkt?', a: 'Konsumentowi przysługuje ustawowe prawo odstąpienia od umowy zawartej na odległość w ciągu 14 dni, z wyjątkiem produktów personalizowanych. Szczegóły są w regulaminie sklepu.', link: { href: '/regulamin', label: 'Regulamin sklepu' } },
  { q: 'Jak dobrać rozmiar?', a: 'Wymiary produktów podajemy na stronie każdego z nich. W razie wątpliwości napisz do nas przez formularz, a podpowiemy rozmiar.', link: { href: '/kontakt', label: 'Napisz do nas' } },
  { q: 'Co z reklamacją?', a: 'Jeśli produkt ma wadę, napisz do nas przez formularz z numerem zamówienia i zdjęciem. Reklamacje rozpatrujemy zgodnie z regulaminem sklepu i przepisami prawa.' },
  { q: 'Czy moje dane są bezpieczne?', a: 'Tak. Połączenie jest szyfrowane, płatności przechodzą przez Stripe, a dane zamówień trzymamy tylko po to, by je zrealizować. Więcej w polityce prywatności.', link: { href: '/polityka-prywatnosci', label: 'Polityka prywatności' } },
];

const SET: Record<string, { title: string; items: QA[] }> = {
  about: { title: 'Wszystko o MATRIXIE i Armii', items: [
    ...FAQ_MAIN,
    { q: 'Gdzie obejrzę materiały video z treningów i walk?', a: 'Na kanale YouTube, Instagramie i TikToku. Linki do wszystkich profili znajdziesz w stopce strony i w zakładce Statystyki.', link: { href: '/statystyki', label: 'Zobacz statystyki i social media' } },
    { q: 'Jak mogę wesprzeć projekt ARMIA MATRIXA™?', a: 'Najprościej: obserwuj, kibicuj i udostępniaj, a jeśli chcesz mieć coś namacalnego, kup oficjalny produkt w sklepie. Marki i firmy zapraszamy do współpracy.', link: { href: '/sklep', label: 'Przejdź do sklepu' } },
  ] },
  fights: { title: 'Walki, gale i bilans', items: [
    { q: 'Jaki jest bilans walk w FAME MMA?', a: 'W FAME MMA stoczyłem cztery walki: trzy zwycięstwa (FAME 27, 30 i 31) i jedną porażkę (FAME 32). Szczegóły każdej walki, plakaty i rywali znajdziesz na tej stronie.' },
    { q: 'Kiedy kolejna walka?', a: 'Termin kolejnej walki ogłosimy, gdy tylko będzie potwierdzony. Aktualne informacje o kolejnych startach publikujemy w social mediach i na tej stronie.' },
    { q: 'Jakie zasady obowiązywały w poszczególnych walkach?', a: 'To zależy od gali: K-1 w małych rękawicach, boks w małych rękawicach i K-1 w formule open. Zasady widzisz przy każdej walce na liście.' },
    { q: 'Dlaczego Michał wychodzi do większych rywali?', a: 'Taka jest jego filozofia: wyzwanie jest ważniejsze od wygody. Szybkość, mobilność, technika i doświadczenie mają równoważyć różnicę warunków fizycznych.' },
    { q: 'Gdzie kupić bilety na wydarzenia?', a: 'Bilety sprzedaje organizator danej gali. Linki i informacje o dostępności publikujemy w social mediach przed wydarzeniem.' },
    { q: 'Czy mogę spotkać Michała po walce lub na evencie?', a: 'Jeśli pojawią się spotkania z kibicami, ogłosimy je w social mediach. Zapisz się na powiadomienia, żeby niczego nie przegapić.', link: { href: '/sklep#powiadom', label: 'Włącz powiadomienia' } },
  ] },
  training: { title: 'Treningi personalne: pytania i odpowiedzi', items: [
    { q: 'Czy muszę mieć doświadczenie w sportach walki?', a: 'Nie. Treningi są dla osób na każdym poziomie, od zupełnie początkujących po zawodników. Plan dobieramy do Twojego poziomu, celu i możliwości.' },
    { q: 'Jakie formy treningu są dostępne?', a: 'Indywidualnie (1 na 1), w parze (2 osoby) lub w małej grupie. Formę wybierasz w formularzu zgłoszeniowym.' },
    { q: 'Ile kosztuje trening?', a: 'Cena zależy od formy, liczby treningów i lokalizacji, dlatego ustalamy ją indywidualnie po zgłoszeniu. Odpowiadamy na każde zgłoszenie.' },
    { q: 'Gdzie odbywają się treningi?', a: 'Miejsce i termin ustalamy po zgłoszeniu, z uwzględnieniem Twojego miasta i dostępności. Dlatego w formularzu pytamy o miasto i preferowane dni.' },
    { q: 'Co mam ze sobą zabrać?', a: 'Wygodny strój sportowy, buty halowe, ręcznik i wodę. Rękawice i ochraniacze omówimy po pierwszej rozmowie, w zależności od celu treningu.' },
    { q: 'Mam kontuzję. Czy mogę trenować?', a: 'Napisz o tym w formularzu. Informacja o kontuzjach i ograniczeniach jest ważna dla bezpieczeństwa treningu; w razie wątpliwości warto skonsultować się z lekarzem.' },
    { q: 'Czy mogę przygotować się do własnego startu lub gali?', a: 'Tak, wybierz cel „Start w zawodach / na gali” w formularzu. Dopasujemy plan do terminu i poziomu.' },
    { q: 'Jak szybko dostanę odpowiedź?', a: 'Na każde zgłoszenie odpowiadamy tak szybko, jak to możliwe. Potwierdzenie wysłania dostajesz od razu na e-mail.' },
  ] },
  support: { title: 'Wsparcie, sponsorzy i partnerzy', items: [
    { q: 'Kim są partnerzy i sponsorzy ARMII MATRIXA™?', a: 'To firmy, marki i kluby wspierające sportową i medialną drogę MATRIXA: biznesowo, sprzętowo, treningowo i wizerunkowo. Wszyscy są przedstawieni na tej stronie wraz z opisem i linkami.' },
    { q: 'Jak zostać partnerem?', a: 'Wypełnij formularz w zakładce Współpraca. Opisz markę, cel i pomysł, a wrócimy z konkretną propozycją.', link: { href: '/wspolpraca', label: 'Formularz współpracy' } },
    { q: 'Czym różni się sponsor od partnera?', a: 'Sponsor wspiera zawodnika sprzętem, produktem lub finansowo i jest widoczny przy walkach i w komunikacji. Partner biznesowy współtworzy projekt ARMIA MATRIXA™. Zakres ustalamy indywidualnie.' },
    { q: 'Co zyskuje marka na współpracy?', a: 'Widoczność w social mediach (łącznie ponad 110 tys. obserwujących), obecność przy walkach i wydarzeniach, materiały video oraz wspólne projekty z zaangażowaną społecznością.' },
    { q: 'Gdzie mogę skorzystać z oferty partnerów?', a: 'Przy każdym partnerze znajdziesz link do jego strony lub profilu. Warto zajrzeć, wspierając ich wspieramy też siebie nawzajem.' },
    { q: 'Jak wesprzeć projekt jako kibic?', a: 'Obserwuj nas w social mediach, udostępniaj materiały i kupuj oficjalne produkty. To wszystko pomaga rozwijać Armię.', link: { href: '/sklep', label: 'Sklep' } },
  ] },
  collab: { title: 'Współpraca: jak to działa', items: [
    { q: 'W jakich obszarach można współpracować?', a: 'Sponsoring zawodnika, partnerstwo biznesowe i sportowe, współpraca produktowa, content i media, projekty specjalne oraz eventy.' },
    { q: 'Jak wygląda proces współpracy?', a: 'Wysyłasz zgłoszenie, my odpowiadamy i umawiamy rozmowę, potem przygotowujemy konkretną propozycję i ustalamy zakres. Im więcej konkretów w zgłoszeniu, tym szybciej to idzie.' },
    { q: 'Jakie informacje warto podać w zgłoszeniu?', a: 'Kim jesteście, jaki macie cel, orientacyjny budżet lub formę rozliczenia (np. barter) i kiedy chcecie ruszyć. Formularz poprowadzi Cię przez te pytania.' },
    { q: 'Czy możliwy jest barter produktowy?', a: 'Tak, rozważamy zarówno współpracę finansową, jak i produktową, jeśli ma sens dla obu stron.' },
    { q: 'Czy odpowiadacie na każde zgłoszenie?', a: 'Tak. Zgłoszenia trafiają do jednego miejsca, gdzie są segregowane i obsługiwane. Potwierdzenie dostajesz od razu na e-mail.' },
    { q: 'Kto prowadzi sprawy sponsoringowe?', a: 'Sprawy sportowe i sponsorskie prowadzi także menadżer MATRIXA z grupy ARTNOX FIGHT SPORT. Wszystkie zgłoszenia najpierw trafiają przez ten formularz.' },
  ] },
  contact: { title: 'Zanim napiszesz: szybkie odpowiedzi', items: [
    { q: 'Jak szybko odpowiadacie?', a: 'Staramy się odpowiadać możliwie szybko. W przypadku zamówień podaj numer, a sprawa pójdzie sprawniej.' },
    { q: 'Gdzie sprawdzę status zamówienia?', a: 'Po zalogowaniu w zakładce Moje konto widzisz wszystkie zamówienia i ich statusy. Dostajesz też wiadomości e-mail.', link: { href: '/konto', label: 'Moje konto' } },
    { q: 'Piszę w sprawie współpracy. Którą opcję wybrać?', a: 'Wybierz temat „Współpraca” albo użyj dedykowanego formularza w zakładce Współpraca, który zbiera wszystkie potrzebne informacje.', link: { href: '/wspolpraca', label: 'Formularz współpracy' } },
    { q: 'Jestem z mediów. Jak się skontaktować?', a: 'Wybierz temat „Media”, podaj redakcję i termin. Odpowiemy możliwie szybko.' },
    { q: 'Nie dostałem potwierdzenia e-mail.', a: 'Sprawdź folder spam. Jeśli wiadomości nie ma, napisz ponownie lub skontaktuj się przez social media.' },
    { q: 'Czy moje dane są bezpieczne?', a: 'Dane z formularza służą wyłącznie do odpowiedzi. Szczegóły znajdziesz w polityce prywatności.', link: { href: '/polityka-prywatnosci', label: 'Polityka prywatności' } },
  ] },
  stats: { title: 'Statystyki: pytania', items: [
    { q: 'Skąd pochodzą liczby obserwujących?', a: 'Z oficjalnych profili: TikTok, Instagram, Facebook i YouTube. Wartości aktualizujemy ręcznie, więc mogą nieznacznie różnić się od stanu w danej chwili.' },
    { q: 'Co oznacza 22 tytuły Mistrza Polski?', a: '22-krotne mistrzostwo Polski w kickboxingu. To dorobek wielu lat startów w mistrzostwach krajowych.' },
    { q: 'Jak liczony jest bilans w FAME MMA?', a: 'Liczymy walki stoczone w ramach FAME MMA: cztery walki, trzy zwycięstwa i jedna porażka.' },
    { q: 'Mam ofertę współpracy opartą o zasięgi. Gdzie ją przesłać?', a: 'Użyj formularza w zakładce Współpraca. Chętnie przygotujemy szczegółowe dane o zasięgach pod konkretny projekt.', link: { href: '/wspolpraca', label: 'Współpraca' } },
  ] },
  panel: { title: 'Panel i konto: pytania', items: [
    { q: 'Czy konto jest płatne?', a: 'Nie. Konto w Armii Matrixa™ jest darmowe i nie zobowiązuje do zakupów.' },
    { q: 'Czy mogę kupować bez konta?', a: 'Tak. Do zamówienia wystarczy adres e-mail. Konto daje historię zamówień, zapisane dane i miejsce w kolejce do dropu.' },
    { q: 'Jak się zalogować?', a: 'Adresem e-mail i hasłem albo kontem Google. Po zalogowaniu zapamiętujemy Cię na tym urządzeniu, jeśli zaznaczysz tę opcję.', link: { href: '/konto', label: 'Przejdź do logowania' } },
    { q: 'Nie pamiętam hasła. Co zrobić?', a: 'Na ekranie logowania wybierz „Nie pamiętasz hasła?”. Wyślemy link do ustawienia nowego.' },
    { q: 'Jak usunąć konto?', a: 'Napisz do nas z adresu e-mail przypisanego do konta. Usuniemy konto i dane, których nie musimy przechowywać z mocy prawa.', link: { href: '/kontakt', label: 'Napisz do nas' } },
  ] },
  shop: { title: 'Wszystko, co warto wiedzieć przed zamówieniem', items: [...FAQ_SHOP, ...SKLEP_EXTRA] },
};

export function faqFor(path: string): { title: string; items: QA[] } | null {
  if (path === '/') return SET.about;
  if (path === '/panel') return SET.panel;
  if (path === '/sklep') return SET.shop;
  if (path.startsWith('/matrix')) return SET.about;
  if (path.startsWith('/walki')) return SET.fights;
  if (path.startsWith('/trening')) return SET.training;
  if (path.startsWith('/partnerzy')) return SET.support;
  if (path.startsWith('/wspolpraca')) return SET.collab;
  if (path.startsWith('/kontakt')) return SET.contact;
  if (path.startsWith('/statystyki')) return SET.stats;
  if (path.startsWith('/sklep/')) return SET.shop;
  return null;
}
export const SHOP_FAQ_FULL = SET.shop.items;
export const ABOUT_FAQ_FULL = SET.about.items;
