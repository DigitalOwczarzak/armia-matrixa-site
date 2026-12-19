// Uruchamia db/schema.sql, wgrywa katalog startowy (produkty, partnerzy) i zakłada konto administratora,
// jeśli ustawiono ADMIN_EMAIL i ADMIN_INITIAL_PASSWORD. Bezpieczne do ponownego uruchomienia.
import fs from 'node:fs';
import crypto from 'node:crypto';
import { promisify } from 'node:util';
import pg from 'pg';
import { SEED_PRODUCTS } from '../src/content/shop.ts';
import { PARTNERS } from '../src/content/site.ts';

const scrypt = promisify(crypto.scrypt);
if (!process.env.DATABASE_URL) { console.error('Ustaw DATABASE_URL.'); process.exit(1); }
const db = new pg.Client({ connectionString: process.env.DATABASE_URL });
await db.connect();
await db.query(fs.readFileSync(new URL('../db/schema.sql', import.meta.url), 'utf8'));
console.log('Schemat OK');

const { rows: [{ n: np }] } = await db.query('SELECT count(*)::int AS n FROM products');
if (np === 0) {
  for (const p of SEED_PRODUCTS) {
    await db.query(
      `INSERT INTO products (slug,name,tagline,description,includes,price_cents,compare_cents,status,drop_name,starts_at,ends_at,ships_text,images,sizes,limit_qty,free_shipping,sort)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17) ON CONFLICT (slug) DO NOTHING`,
      [p.slug, p.name, p.tagline, p.description, JSON.stringify(p.includes), p.price_cents, p.compare_cents, p.status, p.drop_name, p.starts_at, p.ends_at, p.ships_text, JSON.stringify(p.images), JSON.stringify(p.sizes), p.limit_qty, p.free_shipping, p.sort]
    );
  }
  console.log(`Produkty: ${SEED_PRODUCTS.length}`);
}
const { rows: [{ n: npa }] } = await db.query('SELECT count(*)::int AS n FROM partners');
if (npa === 0) {
  let i = 0;
  for (const p of PARTNERS) {
    await db.query('INSERT INTO partners (slug,name,grp,logo,url,text,cta,role,is_new,sort) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) ON CONFLICT (slug) DO NOTHING',
      [p.slug, p.name, p.group, p.logo, p.url, p.text, p.cta ?? null, p.role ?? null, Boolean(p.isNew), ++i]);
  }
  console.log(`Partnerzy: ${PARTNERS.length}`);
}

const email = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
const pw = process.env.ADMIN_INITIAL_PASSWORD || '';
if (email && pw) {
  if (pw.length < 12) { console.error('ADMIN_INITIAL_PASSWORD: minimum 12 znaków.'); process.exit(1); }
  const salt = crypto.randomBytes(16);
  const hash = await scrypt(pw, salt, 64, { N: 16384, r: 8, p: 5 });
  const stored = `scrypt-v2$${salt.toString('base64url')}$${hash.toString('base64url')}`;
  const r = await db.query(
    `INSERT INTO users (email,name,password_hash,role,email_verified_at) VALUES ($1,'Administrator',$2,'admin',now())
     ON CONFLICT (lower(email)) DO NOTHING RETURNING id`, [email, stored]);
  console.log(r.rowCount ? `Administrator utworzony: ${email} (2FA ustawisz przy pierwszym logowaniu).` : 'Administrator już istnieje, bez zmian.');
} else {
  console.log('Pominięto konto administratora (brak ADMIN_EMAIL / ADMIN_INITIAL_PASSWORD).');
}
await db.end();
