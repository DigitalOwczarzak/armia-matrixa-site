// Treści strony przeniesione 1:1 z motywu Shopify ARMIA MATRIXA. Teksty, które właściciel może zmieniać
// bez dotykania kodu (odliczanie, taśma, partnerzy, produkty), mają wartości domyślne tutaj,
// a w panelu administratora są nadpisywane danymi z bazy.

export const SITE = {
  name: 'ARMIA MATRIXA™',
  fighter: 'Michał „MATRIX” Królik',
  url: process.env.NEXT_PUBLIC_SITE_URL || 'https://armiamatrixa.pl',
  email: 'kontakt@armiamatrixa.pl',
  hashtag: '#TEAMMATRIX',
};

export const SOCIALS = [
  { key: 'instagram', label: 'Instagram', handle: '@MATRIXMICHAL', href: 'https://www.instagram.com/matrixmichal/', text: 'Treningi, przygotowania, walki, backstage i codzienna droga MATRIXA™. Tutaj jestem najbliżej mojej społeczności.' },
  { key: 'tiktok', label: 'TikTok', handle: '@MATRIXFIGHTER1', href: 'https://www.tiktok.com/@matrixfighter1', text: 'Krótkie materiały, momenty z treningów, walk i codziennego życia. Szybka dawka MATRIXA™ w krótkiej formie.' },
  { key: 'facebook', label: 'Facebook', handle: 'MICHAŁ MATRIX KRÓLIK', href: 'https://www.facebook.com/MichalMatrixKrolik/?locale=pl_PL', text: 'Aktualności, informacje o walkach, materiały i najważniejsze momenty mojej sportowej drogi.' },
  { key: 'youtube', label: 'YouTube', handle: 'MICHAŁ MATRIX KRÓLIK', href: 'https://www.youtube.com/@michalmatrixkrolik', text: 'Vlogi, materiały video, przygotowania, treningi, backstage i dłuższe materiały związane z moją drogą.' },
];

export const ARMY_INSTAGRAM = 'https://www.instagram.com/armiamatrixa_pl/';
export const BTS_YOUTUBE_ID = 'JG57p0nIDHo';

export const NAV = [
  { href: '/', label: 'Strona główna' },
  { href: '/matrix', label: 'O nas' },
  { href: '/walki', label: 'Walki' },
  { href: '/trening', label: 'Treningi' },
  { href: '/partnerzy', label: 'Wsparcie' },
  { href: '/wspolpraca', label: 'Współpraca' },
  { href: '/sklep', label: 'Sklep', shop: true },
  { href: '/kontakt', label: 'Skontaktuj się z nami' },
];
export const NAV_EXTRA = [{ href: '/statystyki', label: 'Statystyki' }, { href: '/faq', label: 'FAQ' }];

export const TOPBAR = [
  { i: 'trophy', t: '22-krotny Mistrz Polski w kickboxingu' },
  { i: 'glove', t: 'FAME MMA: bilans 3–1' },
  { i: 'flame', t: 'Najbliższa gala: 20.12.2026 · MOSIR Mysłowice' },
  { i: 'bolt', t: 'Styl walki: ciągła presja i wysokie tempo' },
  { i: 'box', t: 'Oficjalny sklep ARMIA MATRIXA™' },
  { i: 'truck', t: 'InPost Paczkomaty · odbiór osobisty w klubie Spartan Chorzów' },
  { i: 'card', t: 'Bezpieczne płatności online' },
  { i: 'users', t: 'Dołącz do #TEAMMATRIX' },
  { i: 'star', t: 'Ponad 110 tys. obserwujących w social mediach' },
];

export const GALA = {
  date: '20 grudnia 2026',
  place: 'MOSIR Mysłowice · Hala Widowiskowo-Sportowa',
  motto: 'Tylko zwycięstwo!',
  image: '/img/gala-20-12-2026.webp',
};

// Rekord FAME MMA
export const FIGHTS = [
  { no: '01', event: 'FAME 27', poster: '/img/fights/fame-27.webp', result: 'ZWYCIĘSTWO', win: true, date: '06.09.2025', opponent: 'Alan Kwiecinski', rules: 'K-1 · OPEN', method: 'TKO', detail: '0:48 · R1', text: 'W debiucie w FAME MMA zakończyłem walkę zwycięstwem w pierwszej rundzie. Pojedynek został przerwany przez lekarza po 48 sekundach.' },
  { no: '02', event: 'FAME 30', poster: '/img/fights/fame-30.webp', result: 'ZWYCIĘSTWO', win: true, date: '21.03.2026', opponent: 'Michał Pasternak', rules: 'BOKS · MAŁE RĘKAWICE', method: 'DEC', detail: '3 RUNDY', text: 'Trzyrundowe starcie z Michałem „Wampirem” Pasternakiem. Przewalczyliśmy pełny dystans, a ja wygrałem pojedynek jednogłośną decyzją sędziów.' },
  { no: '03', event: 'FAME 31', poster: '/img/fights/fame-31.webp', result: 'ZWYCIĘSTWO', win: true, date: '09.05.2026', opponent: 'Dawid Załęcki', rules: 'K-1 · MAŁE RĘKAWICE', method: 'DEC', detail: 'MAJORITY', text: 'Dynamiczne trzy rundy i większościowa decyzja sędziów. W trzeciej rundzie trafiłem mocnym lewym sierpowym, po którym Załęcki był liczony.' },
  { no: '04', event: 'FAME 32', poster: '/img/fights/fame-32.webp', result: 'PRZEGRANA', win: false, date: '29.08.2026', opponent: 'Marcin Sianos', rules: 'BOKS · MAŁE RĘKAWICE', method: 'DEC', detail: '3 RUNDY', text: 'Starcie z ogromną różnicą warunków fizycznych. Wykorzystywałem mobilność i pracę na nogach, jednak Sianos wygrał jednogłośną decyzją sędziów.' },
];

export const LAST_FIGHT = {
  event: 'FAME 32', result: 'PRZEGRANA', date: '29.08.2026 · Radom', title: 'MATRIX™ vs Marcin „Thanos” Sianos', rules: 'BOKS · MAŁE RĘKAWICE',
  intro: 'Ostatnia walka w FAME MMA była dla mnie kolejnym sportowym wyzwaniem. Zmierzyłem się z Marcinem „Thanosem” Sianosem i po raz kolejny wszedłem do walki z zawodnikiem o ogromnej przewadze warunków fizycznych.',
  body: 'Przy 169 cm wzrostu i około 76 kg stanąłem naprzeciw zawodnika, który mierzył 193 cm i ważył około 123 kg. Od początku starałem się wykorzystać swoją szybkość, mobilność oraz pracę na nogach. Przewalczyliśmy pełny dystans trzech rund, jednak Sianos wykorzystał swoją przewagę fizyczną i wygrał jednogłośną decyzją sędziów.',
  quote: 'Każda walka to kolejne doświadczenie. Każda buduje moją historię.',
};

export const STORY = [
  { no: '01', kicker: 'Początek drogi', title: 'Sporty walki od lat', text: 'Swoją przygodę ze sportami walki rozpocząłem jeszcze zanim pojawił się pseudonim MATRIX™ i zanim ktokolwiek kojarzył mnie z największymi medialnymi galami. Pierwsze treningi rozpocząłem jako młody chłopak. Z czasem pojawiły się kolejne starty, walki, zwycięstwa i doświadczenie, które przez lata budowałem na sali treningowej oraz w ringu.' },
  { no: '02', kicker: 'Doświadczenie', title: 'Ring przez lata', text: 'Przez lata startowałem w mistrzostwach Polski, Europy i świata. Każdy turniej, każda walka i każdy przeciwnik dawały mi kolejne doświadczenie, które do dziś wykorzystuję podczas przygotowań i kolejnych wyzwań.' },
  { no: '03', kicker: 'MATRIX™', title: 'Sportowa tożsamość', text: 'Z czasem MATRIX™ stał się nie tylko moim pseudonimem. Stał się częścią mojej sportowej tożsamości, a dzisiaj również marką i historią, którą razem z #TEAMMATRIX budujemy każdego dnia.' },
];

export const TIMELINE = [
  { when: 'Start', title: 'Kickboxing', text: 'Pierwsze treningi i budowanie podstaw.' },
  { when: 'Rozwój', title: 'Mistrzostwa', text: 'Kolejne starty, tytuły i doświadczenie zdobywane na arenie krajowej oraz międzynarodowej.' },
  { when: 'Dzisiaj', title: 'MATRIX™', text: 'Sportowiec, marka i historia, którą dalej tworzę razem z ARMIA MATRIXA™.' },
];

export const PHILOSOPHY = [
  { no: '01', kicker: 'Mały vs duży', title: 'Różnica warunków nie kończy walki', text: 'Wielokrotnie wychodziłem do przeciwników większych od siebie. Wysokich, cięższych i dysponujących dużą przewagą warunków fizycznych. Nigdy nie traktowałem tego jako powodu, żeby szukać łatwiejszej drogi. Kiedy mam przed sobą większego zawodnika, muszę wykorzystać to, co jest po mojej stronie: szybkość, mobilność, technikę, pracę nóg i doświadczenie zdobywane przez lata w sportach walki.', tags: ['Szybkość', 'Mobilność', 'Technika', 'Charakter'] },
  { no: '02', kicker: 'Wyzwanie', title: 'Mocny przeciwnik', text: 'Nie szukam łatwych zwycięstw. Chcę walk, które wymagają przygotowania, charakteru i wejścia na wyższy poziom. Właśnie takie wyzwania najbardziej mnie interesują.' },
  { no: '03', kicker: 'Sport', title: 'Szacunek do rywala', text: 'Mocna walka nie oznacza braku szacunku. Mogę dać z siebie wszystko w ringu, walczyć o zwycięstwo i jednocześnie darzyć przeciwnika szacunkiem.' },
  { no: '04', kicker: 'Droga', title: 'Każda walka ma znaczenie', text: 'Każda walka czegoś mnie uczy. Zwycięstwo daje doświadczenie, a porażka pokazuje, nad czym muszę dalej pracować. Najważniejsze jest to, co zrobię później.' },
];

export const TRAINING_LEVELS = [
  { no: '01', title: 'Początkujący', text: 'Zaczynasz od podstaw? Pokażę Ci fundamenty, technikę i sposób pracy na treningu.' },
  { no: '02', title: 'Średnio-zaawansowany', text: 'Masz już doświadczenie? Skupimy się na rozwoju techniki, szybkości, pracy i kolejnych elementach.' },
  { no: '03', title: 'Zaawansowany', text: 'Trenujesz na wysokim poziomie? Możemy pracować konkretnie nad elementami potrzebnymi do dalszego rozwoju.' },
];
export const TRAINING_FORMS = ['Indywidualnie (1 na 1)', 'W parze (2 osoby)', 'Mała grupa'];

export const COLLAB_OFFERS = [
  { no: '01', title: 'Sponsoring zawodnika', tag: 'Sport · Marka', text: 'Włącz swoją markę w sportową drogę MATRIXA. Widoczność partnera może być częścią komunikacji wokół przygotowań, walk, wydarzeń oraz kolejnych etapów kariery.' },
  { no: '02', title: 'Ekspozycja marki', tag: 'Branding · Visibility', text: 'Obecność marki w komunikacji ARMIA MATRIXA™ – od materiałów sportowych i social media po wydarzenia, projekty specjalne oraz działania promocyjne.' },
  { no: '03', title: 'Social media', tag: 'Social · Reach', text: 'Wspólne działania na Instagramie, Facebooku i TikToku. Możemy przygotować komunikację dopasowaną do marki i charakteru społeczności #TEAMMATRIX.' },
  { no: '04', title: 'Content video', tag: 'Video · Content', text: 'Materiały wideo związane z marką, sportem, przygotowaniami, produktami lub konkretną kampanią. Od krótkich form social media po większe projekty contentowe.' },
  { no: '05', title: 'Produkty / limitowane dropy', tag: 'Product · Drop', text: 'Wspólne produkty, limitowane kolekcje i specjalne dropy łączące markę partnera ze światem ARMIA MATRIXA™.' },
  { no: '06', title: 'Akcje specjalne', tag: 'Campaign · Activation', text: 'Niestandardowe kampanie, konkursy, aktywacje społeczności, premiery, akcje promocyjne i pomysły stworzone od podstaw pod konkretną markę.' },
  { no: '07', title: 'Eventy', tag: 'Event · Sport', text: 'Obecność marki przy wydarzeniach sportowych, galach, treningach i innych aktywnościach związanych z ARMIA MATRIXA™.' },
];
export const COLLAB_TYPES = ['Sponsor', 'Partner biznesowy', 'Partner sportowy', 'Produkt / marka', 'Media / content', 'Projekt specjalny', 'Event / sport', 'Inne'];

export const REACH = {
  likes: 240000,
  channels: [
    { key: 'facebook', label: 'Facebook', value: 35000, handle: 'MICHAŁ MATRIX KRÓLIK', href: SOCIALS[2].href },
    { key: 'instagram', label: 'Instagram', value: 29500, handle: '@MATRIXMICHAL', href: SOCIALS[0].href },
    { key: 'tiktok', label: 'TikTok', value: 46200, handle: '@MATRIXFIGHTER1', href: SOCIALS[1].href },
    { key: 'youtube', label: 'YouTube', value: 0, handle: 'MICHAŁ MATRIX KRÓLIK', href: SOCIALS[3].href },
  ],
};

export const FAQ_MAIN = [
  { q: 'Kim jest Michał „MATRIX” Królik?', a: 'Jestem zawodnikiem sportów walki, 22-krotnym Mistrzem Polski w Kickboxingu oraz zawodnikiem FAME MMA. MATRIX™ to moja sportowa tożsamość, marka i historia budowana przez kolejne walki, wyzwania oraz ludzi, którzy są częścią tej drogi.' },
  { q: 'Dlaczego „MATRIX”?', a: 'MATRIX™ to mój pseudonim, który z czasem stał się częścią mojej sportowej tożsamości. Dzisiaj oznacza znacznie więcej niż samo nazwisko na plakacie. To marka, projekty i społeczność #TEAMMATRIX.' },
  { q: 'Czym jest ARMIA MATRIXA™?', a: 'ARMIA MATRIXA™ to ludzie, którzy są częścią tej drogi. Kibice, osoby wspierające, partnerzy i wszyscy, którzy śledzą moje przygotowania, walki oraz kolejne wyzwania. To społeczność, którą tworzymy razem.' },
  { q: 'Jak wygląda moja droga w FAME MMA?', a: 'Każda walka to kolejny etap tej historii. Treningi, przygotowania, media, presja i przede wszystkim moment wejścia do klatki. Kolejne starcia budują moją drogę i pozwalają mi stawiać następne kroki w świecie FAME MMA.' },
  { q: 'Gdzie mogę kupić oficjalne produkty ARMIA MATRIXA™?', a: 'Oficjalne produkty ARMIA MATRIXA™ znajdziesz w sklepie dostępnym bezpośrednio na tej stronie. Pojawiają się tam aktualne produkty oraz limitowane dropy związane z moją sportową drogą i kolejnymi projektami.', link: { href: '/sklep', label: 'Odkryj oficjalny sklep' } },
  { q: 'Gdzie mogę śledzić moje przygotowania i kolejne walki?', a: 'Najnowsze informacje o moich walkach, treningach, przygotowaniach, materiałach, projektach i kolejnych wyzwaniach publikuję na moich social mediach. Tam znajdziesz wszystko na bieżąco.', link: { href: 'https://www.instagram.com/matrixmichal/', label: 'Obserwuj na Instagramie' } },
  { q: 'Czy mogę współpracować z MATRIXEM™?', a: 'Tak. Jestem otwarty na współpracę z firmami, markami, sponsorami i partnerami, którzy chcą stworzyć konkretny projekt związany ze sportem, contentem, social mediami lub ARMIA MATRIXA™.', link: { href: '/wspolpraca', label: 'Porozmawiajmy o współpracy' } },
];

export const FAQ_SHOP = [
  { q: 'Czym jest pre-order?', a: 'Pre-order to sprzedaż przed produkcją. Składasz zamówienie w czasie trwania dropu, a po jego zakończeniu ruszamy z produkcją i pakowaniem. Produkty nie są wysyłane od razu po złożeniu zamówienia.' },
  { q: 'Kiedy startuje kolejny pre-order?', a: 'Sprzedaż kolejnego pre-orderu ruszy 2 stycznia 2027 o godzinie 19:20. Odliczanie widzisz na stronie sklepu, a zapisując się na powiadomienie dostaniesz wiadomość w chwili startu.' },
  { q: 'Jak wysyłacie zamówienia?', a: 'Zamówienia wysyłamy przez InPost Paczkomaty. Możliwy jest też odbiór osobisty w klubie Spartan Chorzów.' },
  { q: 'Czy mogę zamówić kilka produktów?', a: 'Tak. Możesz zamówić zestaw lub dowolnie połączyć dostępne produkty w ramach jednego zamówienia.' },
  { q: 'Czy produkty będą dostępne ponownie?', a: 'Każdy drop ma określony czas trwania. Ewentualna dostępność po jego zakończeniu będzie zależała od kolejnych decyzji dotyczących kolekcji i następnych dropów.' },
  { q: 'Gdzie zapytać o moje zamówienie?', a: 'Napisz przez formularz kontaktowy i podaj numer zamówienia. Ułatwi to i przyspieszy obsługę.' },
];

export const CONTACT_TOPICS = ['Zamówienia', 'Współpraca', 'MATRIX™ / sport', 'Limitowane dropy', 'Media', 'Inne'];

export const BOX_TIMELINE = [
  { no: '01', when: '30.11 – 13.12', title: 'Produkcja i pakowanie', text: 'Produkujemy i kompletujemy wszystkie zamówione BOXy: koszulka, czapka, smyczka, 2 plakaty A3 z autografem i 5 naklejek.' },
  { no: '02', when: '14.12 (poniedziałek)', title: 'Nadanie i wysyłka produktów', text: 'Paczki ruszają do Was przez InPost Paczkomaty.' },
  { no: '03', when: '15–17.12', title: 'Produkty są u Was', text: 'BOXy docierają do paczkomatów. Odbiór osobisty w klubie Spartan Chorzów od 15.12.' },
];

export const BRAND_PILLARS = [
  { title: 'Limitowana kolekcja', text: 'Edycja dostępna w ramach określonego dropu i przedsprzedaży. Zamawiasz w wyznaczonym czasie.' },
  { title: 'Jakość i charakter', text: 'Każdy element kolekcji został przygotowany w spójnej identyfikacji ARMIA MATRIXA™ z dbałością o detale.' },
  { title: 'Wspierasz MATRIXA', text: 'Kupując produkt, wspierasz sportową drogę MATRIXA, jego przygotowania, kolejne walki i rozwój całego projektu.' },
  { title: 'Stajesz się częścią Armii', text: 'To coś więcej niż zakup. Wybierając produkt ARMIA MATRIXA™, stajesz się częścią #TEAMMATRIX i wspólnej drogi.' },
];

export type PartnerGroup = 'partner' | 'sponsor' | 'klub' | 'inni';
export type Partner = { slug: string; name: string; group: PartnerGroup; logo: string; url: string; text: string; cta?: string; role?: string; isNew?: boolean };

export const PARTNER_GROUPS: { key: PartnerGroup; no: string; title: string; text: string }[] = [
  { key: 'partner', no: '01', title: 'Partnerzy', text: 'Marki i firmy, które wspierają rozwój ARMII MATRIXA™ oraz są częścią kolejnych projektów i działań wokół sportowej drogi MATRIXA.' },
  { key: 'sponsor', no: '02', title: 'Sponsorzy', text: 'Firmy i marki, które realnie wspierają moją sportową drogę, przygotowania, rozwój oraz kolejne wyzwania.' },
  { key: 'klub', no: '03', title: 'Kluby', text: 'Sportowe zaplecze, trenerzy i zespoły, które są częścią codziennej pracy, treningów, przygotowań oraz rozwoju MATRIXA.' },
  { key: 'inni', no: '04', title: 'Pozostali', text: 'Ludzie i projekty, które mają szczególne znaczenie dla funkcjonowania oraz rozwoju ARMII MATRIXA™.' },
];

export const PARTNERS: Partner[] = [
  { slug: 'nowi', name: 'NOWI', group: 'partner', logo: 'nowi', url: 'https://www.nowi.com.pl/', isNew: true, text: 'Firma działająca w obszarze budownictwa, nadzoru, organizacji, wykonawstwa oraz inwestycji, realizująca kompleksowe projekty dla klientów indywidualnych i biznesowych.' },
  { slug: 'stofin', name: 'STOFIN FINANSE', group: 'partner', logo: 'stofin', url: 'https://stofin.pl/', text: 'Doradztwo finansowe dla klientów indywidualnych oraz firm, skoncentrowane na świadomych decyzjach, bezpieczeństwie finansowym i rozwiązaniach dopasowanych do potrzeb klienta.' },
  { slug: 'gentlemen', name: 'GENTLEMEN BARBER SHOP', group: 'partner', logo: 'gentlemen', url: 'https://www.gentlemenbarber.pl/nasze-salony/slaskie/barber-chorzow-opolska/', text: 'Sieć barber shopów łącząca klasyczne rzemiosło z nowoczesnym stylem. Salon w Chorzowie oferuje profesjonalne strzyżenie, stylizację brody i kompleksową męską pielęgnację.' },
  { slug: 'rodor', name: 'RODOR SYSTEM', group: 'partner', logo: 'rodor', url: 'http://rodorsystem.pl/', text: 'Firma specjalizująca się w kompleksowych instalacjach technicznych, obejmujących instalacje elektryczne i sanitarne, fotowoltaikę, pompy ciepła oraz klimatyzację.' },
  { slug: 'proinwest', name: 'PRO INVEST', group: 'partner', logo: 'proinwest', url: '', text: 'Partner biznesowy ARMII MATRIXA™ wspierający rozwój projektu i będący częścią grona marek oraz firm związanych z jego dalszą drogą.' },
  { slug: 'montage', name: 'MONTAGE PARTNERS', group: 'partner', logo: 'montage-partner', url: 'https://www.facebook.com/profile.php?id=100064108922002', cta: 'Odwiedź profil', text: 'Partner projektu ARMIA MATRIXA™ wspierający jego rozwój oraz działania realizowane wokół sportowej i medialnej drogi MATRIXA.' },
  { slug: 'piroshop', name: 'PIROSHOP.PL', group: 'partner', logo: 'piroshop', url: 'https://piroshop.pl', text: 'Sklep specjalizujący się w pirotechnice oraz produktach związanych z oprawą wydarzeń, efektami wizualnymi i asortymentem eventowym.' },
  { slug: 'charakterni', name: 'CHARAKTERNI', group: 'sponsor', logo: 'charakterni', url: 'https://charakterni.pl/', cta: 'Odwiedź sklep', text: 'Marka odzieży sportowej i ulicznej oferująca kolekcje dla zawodników, osób aktywnych oraz miłośników sportowego stylu.' },
  { slug: 'musclepump', name: 'MUSCLEPUMP', group: 'sponsor', logo: 'musclepump', url: 'https://musclepump.pl', cta: 'Odwiedź sklep', text: 'Sklep z suplementami diety, odżywkami oraz produktami wspierającymi aktywny tryb życia, trening, regenerację i codzienną kondycję.' },
  { slug: 'immortal', name: 'IMMORTAL NUTRITION', group: 'sponsor', logo: 'immortal', url: 'https://immortalnutrition.eu/', text: 'Marka oferująca suplementy i odżywki dla osób aktywnych, w tym produkty z kategorii białek, kreatyn, aminokwasów, witamin i wsparcia treningowego.' },
  { slug: 'sibiga', name: 'SIBIGA FIGHT GEAR', group: 'sponsor', logo: 'sibiga', url: 'https://www.sibiga.co.uk/', text: 'Marka specjalizująca się w sprzęcie i odzieży do sportów walki, oferująca m.in. rękawice, ochraniacze, sprzęt treningowy oraz fightwear.' },
  { slug: 'paco', name: 'PACO TEAM', group: 'klub', logo: 'paco-team', url: 'https://www.facebook.com/profile.php?id=100057197420750', cta: 'Odwiedź profil', text: 'Klub sportów walki z Mysłowic, związany z kickboxingiem i szkoleniem zawodników. To jedno z miejsc związanych ze sportową drogą MATRIXA.' },
  { slug: 'spartan', name: 'SPARTAN CHORZÓW', group: 'klub', logo: 'spartan-chorzow', url: 'https://www.facebook.com/GBSpartanChorzow/', cta: 'Odwiedź profil', text: 'Chorzowski klub sportów walki związany z przygotowaniem zawodników i szkoleniem w dyscyplinach sportów walki.' },
  { slug: 'forma', name: 'FORMA FITNESS & GYM', group: 'klub', logo: 'forma', url: 'https://www.formamikolow.pl/', text: 'Klub fitness i siłownia w Mikołowie oferująca strefy treningowe, zajęcia fitness, strefę cardio, wolne ciężary oraz profesjonalne wsparcie trenerów.' },
  { slug: 'artnox', name: 'ARTNOX FIGHT SPORT', group: 'inni', logo: 'artnox', role: 'Menadżer MATRIXA', url: 'https://artnoxfightsport.pl', text: 'Grupa menadżerska sportów walki odpowiedzialna za rozwój karier zawodników, negocjacje, współprace sponsorskie oraz strategiczne prowadzenie kariery sportowej. Artur Gwóźdź jest menadżerem MATRIXA od początku jego sportowej kariery.' },
  { slug: 'digital-owczarzak', name: 'DIGITAL OWCZARZAK', group: 'inni', logo: 'digital-owczarzak', role: 'Partner techniczny', url: 'https://digitalowczarzak.pl', text: 'Odpowiada za kompleksową realizację i rozwój ARMII MATRIXA™: stronę, sklep, branding, projekty graficzne, materiały wizualne oraz rozwój social mediów.' },
];

// Opisy zdjęć, których brakuje (używane na liście potrzebnych materiałów i jako alt).
export const PHOTOS_NEEDED = [
  'Zdjęcie hero (Michał, pionowe lub szerokie, wysoka rozdzielczość, najlepiej z niebieskim światłem jak na plakacie gali)',
  'Wideo hero (krótka pętla 10–20 s, MP4)',
  'Zdjęcia z walk FAME 27 / 30 / 31 / 32 (po jednym referencyjnym)',
  'Zdjęcie do sekcji „Dołącz do Armii” (social media)',
  'Zdjęcia produktów: koszulka, czapka, komin, smyczka, plakat A3, naklejki, BOX (1080×1350)',
  'Zdjęcie do strony „Trening”',
];
