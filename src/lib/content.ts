import { isDbConfigured, q, type Row } from '@/lib/db';
import { DEFAULT_SETTINGS, SEED_PRODUCTS, effectiveStatus, type Product, type SiteSettings } from '@/content/shop';
import { PARTNERS, type Partner } from '@/content/site';

// Dane sklepu i strony: z bazy, a gdy jej nie ma albo zapytanie zawiedzie, z treści startowych w kodzie.
const iso = (v: unknown) => (v ? new Date(v as string).toISOString() : null);

function rowToProduct(r: Row): Product {
  return {
    slug: r.slug, name: r.name, tagline: r.tagline, description: r.description,
    includes: r.includes ?? [], price_cents: r.price_cents, compare_cents: r.compare_cents,
    status: r.status, drop_name: r.drop_name, starts_at: iso(r.starts_at), ends_at: iso(r.ends_at),
    ships_text: r.ships_text, images: r.images ?? [], sizes: r.sizes ?? [], limit_qty: r.limit_qty,
    free_shipping: r.free_shipping, sort: r.sort,
  };
}

// Zdjęcia, których jeszcze nie wgrano, nie mogą wyświetlać się jako zepsute obrazki.
const NOT_UPLOADED = new Set(['jesienny-zestaw', 'jesienna-koszulka', 'jesienna-czapka', 'jesienny-komin', 'jesienny-plakat', 'jesienne-naklejki'].map((n) => `/products/${n}.png`));
const withImages = (p: Product): Product => ({ ...p, images: p.images.filter((i) => !NOT_UPLOADED.has(i)) });

export async function getProducts(opts: { includeDraft?: boolean } = {}): Promise<Product[]> {
  let list = SEED_PRODUCTS;
  if (isDbConfigured()) {
    try {
      const rows = await q('SELECT * FROM products ORDER BY sort, id');
      if (rows.length) list = rows.map(rowToProduct);
    } catch { /* fallback na treści startowe */ }
  }
  list = list.map(withImages);
  return opts.includeDraft ? list : list.filter((p) => p.status !== 'draft');
}

export async function getProduct(slug: string): Promise<Product | null> {
  return (await getProducts()).find((p) => p.slug === slug) ?? null;
}

export async function getSettings(): Promise<SiteSettings> {
  const out: SiteSettings = { ...DEFAULT_SETTINGS };
  if (isDbConfigured()) {
    try {
      const rows = await q<{ key: string; value: unknown }>('SELECT key, value FROM settings');
      for (const r of rows) if (r.key in out) (out as Record<string, unknown>)[r.key] = r.value;
    } catch { /* wartości domyślne */ }
  }
  return out;
}

export async function getPartners(): Promise<Partner[]> {
  if (isDbConfigured()) {
    try {
      const rows = await q('SELECT * FROM partners WHERE active ORDER BY sort, id');
      if (rows.length) return rows.map((r) => ({ slug: r.slug, name: r.name, group: r.grp, logo: r.logo, url: r.url, text: r.text, cta: r.cta ?? undefined, role: r.role ?? undefined, isNew: r.is_new }));
    } catch { /* fallback */ }
  }
  return PARTNERS;
}

// Sklep jest „otwarty”, gdy jakikolwiek produkt jest w sprzedaży albo właściciel ręcznie włączył sklep.
export function shopState(products: Product[], settings: SiteSettings, now = Date.now()) {
  const open = products.filter((p) => effectiveStatus(p, now) === 'open');
  const nextDropAt = Date.parse(settings.next_drop_at);
  return { open, isOpen: open.length > 0, nextDropAt: Number.isFinite(nextDropAt) && nextDropAt > now ? nextDropAt : null };
}
