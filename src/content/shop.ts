// Katalog startowy sklepu. Po podłączeniu bazy (npm run db:migrate) trafia do tabeli `products`
// i od tego momentu edytuje się go w panelu administratora. Ceny pojedynczych produktów jesiennego dropu
// nie były w eksporcie motywu, więc są puste (pokazujemy „cena w kolejnym dropie”).

export type ProductStatus = 'draft' | 'upcoming' | 'open' | 'closed';

export type Product = {
  slug: string;
  name: string;
  tagline: string;
  description: string;
  includes: string[];
  price_cents: number | null;
  compare_cents: number | null;
  status: ProductStatus;
  drop_name: string;
  starts_at: string | null; // ISO
  ends_at: string | null;
  ships_text: string;
  images: string[];
  sizes: string[];
  limit_qty: number | null;
  free_shipping: boolean;
  sort: number;
};

const SIZES = ['S', 'M', 'L', 'XL', '2XL', '3XL'];

export const SEED_PRODUCTS: Product[] = [
  {
    slug: 'smycz-team-matrix',
    name: 'Smycz TEAM MATRIX™',
    tagline: 'Niebieska smycz · #TEAMMATRIX',
    description: 'Niebieska smycz z napisem TEAM MATRIX. Praktyczny dodatek na klucze, karnet i identyfikator, a przy okazji sposób, by pokazać, że jesteś częścią Armii. Wysyłka InPost.',
    includes: ['Smycz TEAM MATRIX', 'Karabińczyk'],
    price_cents: 1499, compare_cents: null, status: 'open', drop_name: 'Akcesoria #TEAMMATRIX',
    starts_at: null, ends_at: null,
    ships_text: 'Wysyłka InPost w 2–3 dni robocze', images: ['/products/smycz-team-matrix.webp'], sizes: [], limit_qty: null, free_shipping: false, sort: 0,
  },
  {
    slug: 'limitowany-box',
    name: 'Limitowany BOX ARMIA MATRIXA™',
    tagline: 'Pre-order · limitowana edycja · 50 sztuk',
    description: 'T-shirt, czapka zimowa, smyczka z karabińczykiem, dwa plakaty A3 z autografem i pakiet pięciu naklejek 10×10 cm. Stań się częścią #TEAMMATRIX.',
    includes: ['T-shirt', 'Czapka zimowa', 'Smyczka z karabińczykiem', '2 × plakat A3 z autografem', '5 × naklejka 10×10 cm'],
    price_cents: 17999, compare_cents: null, status: 'closed', drop_name: 'Limitowany BOX',
    starts_at: '2026-11-13T18:00:00+01:00', ends_at: '2026-11-29T20:00:00+01:00',
    ships_text: 'Wysyłka InPost 15–17.12.2026', images: ['/products/limitowany-box.webp'], sizes: SIZES, limit_qty: 50, free_shipping: false, sort: 1,
  },
  {
    slug: 'jesienny-zestaw',
    name: 'Jesienny zestaw ARMIA MATRIXA™',
    tagline: 'Jesienny Drop 2026 · pre-order',
    description: 'Kompletny zestaw ARMIA MATRIXA™ na sezon jesienno-zimowy: koszulka, komin i czapka oraz dwa gratisy, plakat A3 i 5 naklejek. Darmowa wysyłka. Wartość produktów osobno: 299,95 zł.',
    includes: ['Koszulka ARMIA MATRIXA™', 'Komin jesienno-zimowy', 'Czapka jesienno-zimowa', 'Gratis: plakat A3', 'Gratis: 5 × naklejka 10×10 cm'],
    price_cents: 24999, compare_cents: 29995, status: 'closed', drop_name: 'Jesienny Drop 2026',
    starts_at: '2026-09-26T17:00:00+02:00', ends_at: '2026-10-13T21:00:00+02:00',
    ships_text: 'Wysyłka InPost 24.10.2026', images: ['/products/jesienny-zestaw.png'], sizes: SIZES, limit_qty: null, free_shipping: true, sort: 2,
  },
  {
    slug: 'jesienna-koszulka', name: 'Koszulka ARMIA MATRIXA™', tagline: 'Jesienny Drop 2026', description: 'Koszulka z kolekcji jesiennej ARMIA MATRIXA™. Sprawdź dokładne wymiary przed złożeniem zamówienia.',
    includes: [], price_cents: null, compare_cents: null, status: 'closed', drop_name: 'Jesienny Drop 2026',
    starts_at: '2026-09-26T17:00:00+02:00', ends_at: '2026-10-13T21:00:00+02:00', ships_text: 'Wysyłka InPost 24.10.2026', images: ['/products/jesienna-koszulka.png'], sizes: SIZES, limit_qty: null, free_shipping: false, sort: 3,
  },
  {
    slug: 'jesienna-czapka', name: 'Czapka jesienno-zimowa ARMIA MATRIXA™', tagline: 'Jesienny Drop 2026', description: 'Czapka jesienno-zimowa ARMIA MATRIXA™ z kolekcji limitowanej.',
    includes: [], price_cents: null, compare_cents: null, status: 'closed', drop_name: 'Jesienny Drop 2026',
    starts_at: '2026-09-26T17:00:00+02:00', ends_at: '2026-10-13T21:00:00+02:00', ships_text: 'Wysyłka InPost 24.10.2026', images: ['/products/jesienna-czapka.png'], sizes: [], limit_qty: null, free_shipping: false, sort: 4,
  },
  {
    slug: 'jesienny-komin', name: 'Komin ARMIA MATRIXA™', tagline: 'Jesienny Drop 2026', description: 'Komin jesienno-zimowy ARMIA MATRIXA™. Rozmiar uniwersalny.',
    includes: [], price_cents: null, compare_cents: null, status: 'closed', drop_name: 'Jesienny Drop 2026',
    starts_at: '2026-09-26T17:00:00+02:00', ends_at: '2026-10-13T21:00:00+02:00', ships_text: 'Wysyłka InPost 24.10.2026', images: ['/products/jesienny-komin.png'], sizes: [], limit_qty: null, free_shipping: false, sort: 5,
  },
  {
    slug: 'jesienny-plakat', name: 'Plakat A3 z autografem', tagline: 'Limitowana edycja', description: 'Plakat A3 z autografem Michała „MATRIX” Królika. Limitowana edycja.',
    includes: [], price_cents: null, compare_cents: null, status: 'closed', drop_name: 'Jesienny Drop 2026',
    starts_at: '2026-09-26T17:00:00+02:00', ends_at: '2026-10-13T21:00:00+02:00', ships_text: 'Wysyłka InPost 24.10.2026', images: ['/products/jesienny-plakat.png'], sizes: [], limit_qty: null, free_shipping: false, sort: 6,
  },
  {
    slug: 'jesienne-naklejki', name: 'Naklejki ARMIA MATRIXA™ (5 szt.)', tagline: 'Jesienny Drop 2026', description: 'Pakiet 5 naklejek ARMIA MATRIXA™. Format pojedynczej naklejki: 10 × 10 cm.',
    includes: [], price_cents: null, compare_cents: null, status: 'closed', drop_name: 'Jesienny Drop 2026',
    starts_at: '2026-09-26T17:00:00+02:00', ends_at: '2026-10-13T21:00:00+02:00', ships_text: 'Wysyłka InPost 24.10.2026', images: ['/products/jesienne-naklejki.png'], sizes: [], limit_qty: null, free_shipping: false, sort: 7,
  },
];

export const SHIPPING = [
  { id: 'inpost', label: 'InPost Paczkomat®', price_cents: 1499, needsLocker: true },
  { id: 'pickup', label: 'Odbiór osobisty · klub Spartan Chorzów', price_cents: 0, needsLocker: false },
] as const;
export type ShippingId = (typeof SHIPPING)[number]['id'];

// Domyślne ustawienia strony (nadpisywane z tabeli `settings`).
export const DEFAULT_SETTINGS = {
  next_drop_at: '2027-01-02T19:20:00+01:00',
  next_drop_title: 'Kolejny pre-order',
  next_drop_text: 'Nowa kolekcja ARMIA MATRIXA™. Zapisz się na powiadomienie i bądź pierwszy w kolejce.',
  shop_open: false,
  announcement: '',
  box_progress: 0,
  hero_video: '/video/hero.mp4',
  hero_image: '/img/hero-poster.webp',
  ticker: [] as string[],
  stat_instagram: 29500,
  stat_tiktok: 46200,
  stat_facebook: 35000,
  stat_youtube: 0,
  stat_likes: 240000,
  pwa_enabled: true,
  push_enabled: true,
  push_title: 'ARMIA MATRIXA™: {imie}, start!',
  push_body: 'Pre-order właśnie ruszył. Jesteś #{kolejka} w kolejce. Wchodzisz pierwszy.',
};
export type SiteSettings = typeof DEFAULT_SETTINGS;

export const money = (cents: number | null | undefined) =>
  cents == null ? '—' : (cents / 100).toLocaleString('pl-PL', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' zł';

// Efektywny status: zaplanowane produkty otwierają się same o wyznaczonej godzinie i zamykają o końcu pre-orderu.
export function effectiveStatus(p: Pick<Product, 'status' | 'starts_at' | 'ends_at'>, now = Date.now()): ProductStatus {
  if (p.status === 'draft' || p.status === 'closed') return p.status;
  const s = p.starts_at ? Date.parse(p.starts_at) : null;
  const e = p.ends_at ? Date.parse(p.ends_at) : null;
  if (p.status === 'open') return e !== null && now >= e ? 'closed' : 'open';
  // 'upcoming': bez daty startu zostaje „wkrótce”, z datą otwiera się sam.
  if (s === null || now < s) return 'upcoming';
  return e !== null && now >= e ? 'closed' : 'open';
}
