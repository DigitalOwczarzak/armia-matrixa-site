// Katalog startowy sklepu. Po podłączeniu bazy (npm run db:migrate) trafia do tabeli `products`
// i od tego momentu edytuje się go w panelu administratora.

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
    tagline: 'Niebieska smycz dla #TEAMMATRIX',
    description: 'Niebieska smycz z napisem TEAM MATRIX. Praktyczny dodatek na klucze, karnet i identyfikator, a przy okazji sposób, by pokazać, że jesteś częścią Armii. Wysyłka InPost.',
    includes: ['Smycz TEAM MATRIX', 'Karabińczyk'],
    price_cents: 1499, compare_cents: null, status: 'open', drop_name: 'Akcesoria #TEAMMATRIX',
    starts_at: null, ends_at: null,
    ships_text: 'Wysyłka InPost w 2–3 dni robocze', images: ['/products/smycz-team-matrix.webp'], sizes: [], limit_qty: null, free_shipping: false, sort: 0,
  },
  {
    slug: 'limitowany-box',
    name: 'Limitowany BOX ARMIA MATRIXA™',
    tagline: 'Limitowana edycja dla #TEAMMATRIX',
    description: 'T-shirt, czapka zimowa, smyczka z karabińczykiem, dwa plakaty A3 z autografem i pakiet pięciu naklejek 10×10 cm. Stań się częścią #TEAMMATRIX.',
    includes: ['T-shirt', 'Czapka zimowa', 'Smyczka z karabińczykiem', '2 × plakat A3 z autografem', '5 × naklejka 10×10 cm'],
    price_cents: 17999, compare_cents: null, status: 'closed', drop_name: 'Limitowany BOX',
    starts_at: '2026-11-13T18:00:00+01:00', ends_at: '2026-11-29T20:00:00+01:00',
    ships_text: 'Wysyłka InPost 15–17.12.2026', images: ['/img/box.webp'], sizes: SIZES, limit_qty: 50, free_shipping: false, sort: 1,
  },
];

export const SHIPPING = [
  { id: 'inpost', label: 'InPost Paczkomat®', price_cents: 1499, needsLocker: true },
  { id: 'pickup', label: 'Odbiór osobisty: klub Spartan Chorzów', price_cents: 0, needsLocker: false },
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
