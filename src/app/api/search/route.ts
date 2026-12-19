import { json } from '@/lib/api';
import { getPartners, getProducts } from '@/lib/content';
import { FAQ_MAIN, FAQ_SHOP, FIGHTS, NAV } from '@/content/site';
import { effectiveStatus, money } from '@/content/shop';

const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ł/g, 'l');

export async function GET(req: Request) {
  const term = norm(new URL(req.url).searchParams.get('q') || '').trim().slice(0, 60);
  const [products, partners] = await Promise.all([getProducts(), getPartners()]);
  type Hit = { title: string; text: string; href: string; tag: string };
  const all: Hit[] = [
    ...NAV.map((n) => ({ title: n.label, text: 'Przejdź do strony', href: n.href, tag: 'Strona' })),
    ...products.map((p) => ({ title: p.name, text: `${p.drop_name} · ${p.price_cents != null ? money(p.price_cents) : 'cena w kolejnym dropie'} · ${effectiveStatus(p) === 'open' ? 'pre-order trwa' : 'niedostępny'}`, href: `/sklep/${p.slug}`, tag: 'Produkt' })),
    ...FIGHTS.map((f) => ({ title: `${f.event}: MATRIX vs ${f.opponent}`, text: `${f.result} · ${f.date}`, href: '/walki', tag: 'Walka' })),
    ...partners.map((p) => ({ title: p.name, text: p.text.slice(0, 80) + '…', href: '/partnerzy', tag: p.group === 'sponsor' ? 'Sponsor' : p.group === 'klub' ? 'Klub' : 'Partner' })),
    ...[...FAQ_MAIN, ...FAQ_SHOP].map((f) => ({ title: f.q, text: f.a.slice(0, 80) + '…', href: '/faq', tag: 'FAQ' })),
  ];
  const hits = term
    ? all.map((h) => ({ h, score: (norm(h.title).includes(term) ? 3 : 0) + (norm(h.text).includes(term) ? 1 : 0) })).filter((x) => x.score).sort((a, b) => b.score - a.score).slice(0, 8).map((x) => x.h)
    : all.filter((h) => h.tag === 'Produkt').slice(0, 5).concat(all.filter((h) => h.tag === 'Strona').slice(0, 3));
  return json({ hits });
}
