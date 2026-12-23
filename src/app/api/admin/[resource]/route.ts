import { adminOrFail, json, readJson, str } from '@/lib/api';
import { checkPassword, hashPassword, passwordProblem } from '@/lib/auth';
import { one, q, type Row } from '@/lib/db';
import { esc, mailLayout, sendMail } from '@/lib/mail';
import { SITE } from '@/content/site';
import { notifySignups, personalize, sendPush } from '@/lib/push';
import { inpostConfigured, createShipment } from '@/lib/inpost';

type Ctx = { params: Promise<{ resource: string }> };
const bad = (message: string, status = 400) => json({ ok: false, message }, status);
const intOrNull = (v: unknown) => (v === '' || v == null || Number.isNaN(Number(v)) ? null : Math.round(Number(v)));
const dateOrNull = (v: unknown) => { const t = v ? Date.parse(String(v)) : NaN; return Number.isFinite(t) ? new Date(t).toISOString() : null; };
const list = (v: unknown, max = 40) => (Array.isArray(v) ? v : String(v ?? '').split(/\n|,/)).map((x) => String(x).trim()).filter(Boolean).slice(0, max);

const ORDER_STATUS = ['pending', 'paid', 'packed', 'shipped', 'delivered', 'cancelled', 'refunded'];
const SETTING_KEYS = ['next_drop_at', 'next_drop_title', 'next_drop_text', 'announcement', 'box_progress', 'hero_video', 'hero_image', 'ticker', 'pwa_enabled', 'push_enabled', 'push_title', 'push_body', 'stat_instagram', 'stat_tiktok', 'stat_facebook', 'stat_youtube', 'stat_likes'];

export async function GET(req: Request, { params }: Ctx) {
  const { admin, res } = await adminOrFail(req);
  if (!admin) return res!;
  const { resource } = await params;
  const url = new URL(req.url);
  try {
    switch (resource) {
      case 'stats': {
        const days = [7, 30, 90].includes(Number(url.searchParams.get('dni'))) ? Number(url.searchParams.get('dni')) : 30;
        const PAID = "('paid','packed','shipped','delivered')", TZ = "'Europe/Warsaw'";
        const from = `((now() AT TIME ZONE ${TZ})::date - ${days - 1})::timestamp AT TIME ZONE ${TZ}`;
        q("DELETE FROM visits WHERE created_at < now()-interval '13 months'").catch(() => {});
        // Dwa okresy naraz: bieżący i poprzedni tej samej długości, dzień po dniu (czas polski).
        const [series, now, sources, pages, top, recent, signups, todo] = await Promise.all([
          q<Row>(`SELECT to_char(d,'YYYY-MM-DD') AS d, coalesce(o.cents,0)::float8 AS cents, coalesce(o.n,0)::int AS n, coalesce(v.n,0)::int AS visits
            FROM generate_series((now() AT TIME ZONE ${TZ})::date - ${days * 2 - 1}, (now() AT TIME ZONE ${TZ})::date, interval '1 day') d
            LEFT JOIN (SELECT (coalesce(paid_at,created_at) AT TIME ZONE ${TZ})::date AS k, sum(total_cents) AS cents, count(*) AS n FROM orders WHERE status IN ${PAID} GROUP BY 1) o ON o.k=d::date
            LEFT JOIN (SELECT (created_at AT TIME ZONE ${TZ})::date AS k, count(DISTINCT sid) AS n FROM visits WHERE created_at > now()-interval '${days * 2 + 1} days' GROUP BY 1) v ON v.k=d::date
            ORDER BY d`),
          one<Row>(`SELECT count(DISTINCT sid)::int AS n FROM visits WHERE seen_at > now()-interval '100 seconds'`),
          q<Row>(`SELECT src, count(DISTINCT sid)::int AS n FROM visits WHERE src IS NOT NULL AND created_at >= ${from} GROUP BY 1 ORDER BY 2 DESC`),
          q<Row>(`SELECT path, count(DISTINCT sid)::int AS n FROM visits WHERE created_at >= ${from} GROUP BY 1 ORDER BY 2 DESC LIMIT 6`),
          q<Row>(`SELECT i->>'name' AS name, sum((i->>'qty')::int)::int AS qty, sum((i->>'qty')::int * (i->>'price_cents')::int)::float8 AS cents FROM orders, jsonb_array_elements(items) i WHERE status IN ${PAID} AND coalesce(paid_at,created_at) >= ${from} GROUP BY 1 ORDER BY 3 DESC LIMIT 6`).catch(() => []),
          q<Row>('SELECT number,name,status,total_cents,created_at,items FROM orders ORDER BY created_at DESC LIMIT 6'),
          one<Row>(`SELECT (SELECT count(*)::int FROM subscribers WHERE status='active') AS newsletter, (SELECT count(*)::int FROM preorder_signups) AS preorder, (SELECT count(*)::int FROM users WHERE role='customer') AS konta,
            (SELECT count(*)::int FROM submissions WHERE kind='kontakt') AS kontakt, (SELECT count(*)::int FROM submissions WHERE kind='wspolpraca') AS wspolpraca, (SELECT count(*)::int FROM submissions WHERE kind='trening') AS trening`),
          one<Row>(`SELECT (SELECT count(*)::int FROM orders WHERE status='paid') AS to_pack, (SELECT count(*)::int FROM submissions WHERE status='nowe') AS new_msgs,
            (SELECT count(*)::int FROM orders WHERE status='pending' AND created_at > now()-interval '2 hours') AS pending`),
        ]);
        return json({ ok: true, days, series, live: now?.n ?? 0, sources, pages, top, recent, signups, todo });
      }
      case 'orders': return json({ ok: true, rows: await q('SELECT * FROM orders ORDER BY created_at DESC LIMIT 300') });
      case 'products': return json({ ok: true, rows: await q('SELECT * FROM products ORDER BY sort, id') });
      case 'partners': return json({ ok: true, rows: await q('SELECT * FROM partners ORDER BY sort, id') });
      case 'submissions': return json({ ok: true, rows: await q('SELECT * FROM submissions ORDER BY created_at DESC LIMIT 300') });
      case 'customers': return json({ ok: true, rows: await q(`SELECT u.id,u.email,u.name,u.phone,u.marketing,u.email_verified_at,u.created_at,
          (SELECT count(*)::int FROM orders o WHERE o.user_id=u.id OR lower(o.email)=lower(u.email)) AS orders FROM users u WHERE u.role='customer' ORDER BY u.created_at DESC LIMIT 500`) });
      case 'subscribers': {
        const rows = await q('SELECT * FROM subscribers ORDER BY created_at DESC LIMIT 2000');
        if (url.searchParams.get('format') === 'csv') {
          const csv = 'email,zrodlo,status,data\n' + rows.map((r) => [r.email, r.source, r.status, new Date(r.created_at).toISOString()].map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
          return new Response(csv, { headers: { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': 'attachment; filename="subskrybenci.csv"', 'Cache-Control': 'no-store' } });
        }
        return json({ ok: true, rows });
      }
      case 'settings': {
        const rows = await q<{ key: string; value: unknown }>('SELECT key, value FROM settings');
        return json({ ok: true, values: Object.fromEntries(rows.map((r) => [r.key, r.value])) });
      }
      case 'push': {
        const [subs, devices, signups, list] = await Promise.all([
          one<Row>(`SELECT count(DISTINCT user_id)::int AS n FROM push_subscriptions WHERE user_id IS NOT NULL`),
          one<Row>(`SELECT count(*)::int AS n FROM push_subscriptions`),
          one<Row>(`SELECT count(*)::int AS n, count(*) FILTER (WHERE notified_at IS NOT NULL)::int AS notified FROM preorder_signups WHERE drop_key='next'`),
          q(`SELECT s.id, row_number() OVER (ORDER BY s.id)::int AS position, u.name, u.email, s.created_at, s.notified_at,
                    (SELECT count(*)::int FROM push_subscriptions p WHERE p.user_id=s.user_id) AS devices
               FROM preorder_signups s JOIN users u ON u.id=s.user_id WHERE s.drop_key='next' ORDER BY s.id LIMIT 500`),
        ]);
        return json({ ok: true, users: subs?.n ?? 0, devices: devices?.n ?? 0, signups: signups?.n ?? 0, notified: signups?.notified ?? 0, rows: list, inpost: inpostConfigured() });
      }
      case 'audit': return json({ ok: true, rows: await q('SELECT a.*, u.email FROM audit_log a LEFT JOIN users u ON u.id=a.user_id ORDER BY at DESC LIMIT 100') });
      default: return bad('Nieznany zasób.', 404);
    }
  } catch (e) {
    console.error('admin GET', resource, e);
    return bad('Błąd bazy danych. Czy uruchomiono npm run db:migrate?', 500);
  }
}

export async function POST(req: Request, { params }: Ctx) {
  const { admin, res } = await adminOrFail(req);
  if (!admin) return res!;
  const { resource } = await params;
  const b = await readJson<Record<string, unknown>>(req);
  if (!b) return bad('Błędne dane.');
  try {
    switch (resource) {
      case 'products': {
        const slug = str(b.slug, 60).toLowerCase();
        if (!/^[a-z0-9][a-z0-9-]{1,58}$/.test(slug)) return bad('Slug: małe litery, cyfry i myślniki (min. 2 znaki).');
        const name = str(b.name, 160);
        if (!name) return bad('Podaj nazwę.');
        const status = ['draft', 'upcoming', 'open', 'closed'].includes(String(b.status)) ? String(b.status) : 'draft';
        await q(
          `INSERT INTO products (slug,name,tagline,description,includes,price_cents,compare_cents,status,drop_name,starts_at,ends_at,ships_text,images,sizes,limit_qty,free_shipping,sort,updated_at)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17, now())
           ON CONFLICT (slug) DO UPDATE SET name=EXCLUDED.name, tagline=EXCLUDED.tagline, description=EXCLUDED.description, includes=EXCLUDED.includes,
             price_cents=EXCLUDED.price_cents, compare_cents=EXCLUDED.compare_cents, status=EXCLUDED.status, drop_name=EXCLUDED.drop_name,
             starts_at=EXCLUDED.starts_at, ends_at=EXCLUDED.ends_at, ships_text=EXCLUDED.ships_text, images=EXCLUDED.images, sizes=EXCLUDED.sizes,
             limit_qty=EXCLUDED.limit_qty, free_shipping=EXCLUDED.free_shipping, sort=EXCLUDED.sort, updated_at=now()`,
          [slug, name, str(b.tagline, 200), str(b.description, 4000), JSON.stringify(list(b.includes)), intOrNull(b.price_cents), intOrNull(b.compare_cents), status, str(b.drop_name, 120),
            dateOrNull(b.starts_at), dateOrNull(b.ends_at), str(b.ships_text, 200), JSON.stringify(list(b.images, 12)), JSON.stringify(list(b.sizes, 12)), intOrNull(b.limit_qty), Boolean(b.free_shipping), intOrNull(b.sort) ?? 0]);
        await q("INSERT INTO audit_log (user_id, action, detail) VALUES ($1,'product_save',$2)", [admin.id, JSON.stringify({ slug, status })]).catch(() => {});
        return json({ ok: true });
      }
      case 'partners': {
        const slug = str(b.slug, 60).toLowerCase();
        if (!/^[a-z0-9][a-z0-9-]{1,58}$/.test(slug) || !str(b.name)) return bad('Podaj nazwę i poprawny slug.');
        const grp = ['partner', 'sponsor', 'klub', 'inni'].includes(String(b.grp)) ? String(b.grp) : 'partner';
        const url = str(b.url, 300);
        if (url && !/^https?:\/\//i.test(url)) return bad('Adres strony musi zaczynać się od http:// lub https://');
        await q(
          `INSERT INTO partners (slug,name,grp,logo,url,text,cta,role,is_new,active,sort) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
           ON CONFLICT (slug) DO UPDATE SET name=EXCLUDED.name, grp=EXCLUDED.grp, logo=EXCLUDED.logo, url=EXCLUDED.url, text=EXCLUDED.text, cta=EXCLUDED.cta, role=EXCLUDED.role, is_new=EXCLUDED.is_new, active=EXCLUDED.active, sort=EXCLUDED.sort`,
          [slug, str(b.name, 120), grp, str(b.logo, 80), url, str(b.text, 800), str(b.cta, 60) || null, str(b.role, 80) || null, Boolean(b.is_new), b.active !== false, intOrNull(b.sort) ?? 0]);
        return json({ ok: true });
      }
      case 'settings': {
        for (const [key, raw] of Object.entries(b)) {
          if (!SETTING_KEYS.includes(key)) continue;
          let value: unknown = raw;
          if (key === 'next_drop_at') { const d = dateOrNull(raw); if (!d) return bad('Nieprawidłowa data startu.'); value = d; }
          else if (key === 'box_progress') value = Math.min(100, Math.max(0, intOrNull(raw) ?? 0));
          else if (key.startsWith('stat_')) value = Math.min(1e9, Math.max(0, intOrNull(raw) ?? 0));
          else if (key === 'ticker') value = list(raw, 20);
          else if (key === 'pwa_enabled' || key === 'push_enabled') value = raw === true || raw === 'true';
          else value = str(raw, 600);
          await q('INSERT INTO settings (key,value,updated_at) VALUES ($1,$2,now()) ON CONFLICT (key) DO UPDATE SET value=EXCLUDED.value, updated_at=now()', [key, JSON.stringify(value)]);
        }
        return json({ ok: true });
      }
      case 'push-send': {
        const title = str(b.title, 120), body = str(b.body, 300), url = str(b.url, 300) || '/sklep';
        if (!title || !body) return bad('Podaj tytuł i treść powiadomienia.');
        if (b.mode === 'test') {
          const subs = await q<{ id: number; endpoint: string; p256dh: string; auth: string }>('SELECT id,endpoint,p256dh,auth FROM push_subscriptions WHERE user_id=$1', [admin.id]);
          if (!subs.length) return bad('To konto nie ma włączonych powiadomień. Włącz je w zakładce Powiadomienia na tym urządzeniu.');
          const first = (admin.name || '').split(/\s+/)[0] || 'Admin';
          let ok = 0; for (const sub of subs) if (await sendPush(sub, { title: personalize(title, { imie: first, kolejka: 1 }), body: personalize(body, { imie: first, kolejka: 1 }), url, tag: 'test' })) ok++;
          return json({ ok: true, sent: ok });
        }
        const r = await notifySignups({ title, body, url, onlyNew: b.mode === 'new' });
        await q('INSERT INTO audit_log (user_id, action, detail) VALUES ($1,$2,$3)', [admin.id, 'push_send', JSON.stringify({ mode: b.mode, ...r })]).catch(() => {});
        return json({ ok: true, ...r });
      }
      case 'reply': {
        const id = Number(b.id), body = str(b.body, 5000);
        if (!Number.isInteger(id) || body.length < 3) return bad('Napisz treść odpowiedzi.');
        const sub = await one<Row>('SELECT * FROM submissions WHERE id=$1', [id]);
        if (!sub) return bad('Brak zgłoszenia.', 404);
        const subject = str(b.subject, 150) || 'Odpowiedź na Twoją wiadomość · ARMIA MATRIXA™';
        const sent = await sendMail({ to: sub.email, replyTo: process.env.MAIL_TO || 'kontakt@armiamatrixa.pl', subject, html: mailLayout('Odpowiedź na Twoją wiadomość', `<p>Cześć ${esc(String(sub.name).split(/\s+/)[0])},</p><p>${esc(body).replace(/\n/g, '<br>')}</p><p style="color:#7e97c8">Możesz odpisać na tę wiadomość.</p>`) });
        const reply = { at: new Date().toISOString(), by: admin.name || admin.email, body, sent };
        await q(`UPDATE submissions SET replies = replies || $1::jsonb, status = CASE WHEN status='nowe' THEN 'w toku' ELSE status END WHERE id=$2`, [JSON.stringify([reply]), id]);
        await q('INSERT INTO audit_log (user_id, action, detail) VALUES ($1,$2,$3)', [admin.id, 'submission_reply', JSON.stringify({ id, sent })]).catch(() => {});
        return json({ ok: true, sent });
      }
      case 'mailing': {
        const subject = str(b.subject, 150), body = str(b.body, 8000);
        if (subject.length < 3 || body.length < 10) return bad('Podaj temat i treść wiadomości.');
        const aud = String(b.audience);
        let rows: Row[] = [];
        if (aud === 'subscribers') rows = await q(`SELECT DISTINCT lower(email) AS email FROM subscribers WHERE status='active'`);
        else if (aud === 'customers') rows = await q(`SELECT DISTINCT lower(email) AS email FROM users WHERE role='customer' AND marketing AND email_verified_at IS NOT NULL`);
        else return bad('Wybierz odbiorców.');
        if (b.test) rows = [{ email: admin.email }];
        if (rows.length > 500) return bad('Maksymalnie 500 odbiorców jednorazowo.');
        const html = mailLayout(subject, `<p>${esc(body).replace(/\n/g, '<br>')}</p><p style="color:#7e97c8;font-size:12px">Dostajesz tę wiadomość, bo zapisałeś(-aś) się na informacje od ARMIA MATRIXA™. Aby się wypisać, odpowiedz na tę wiadomość.</p>`, b.cta ? { href: SITE.url + '/sklep', label: 'Odwiedź sklep' } : undefined);
        let ok = 0;
        for (let i = 0; i < rows.length; i += 8) ok += (await Promise.all(rows.slice(i, i + 8).map((r) => sendMail({ to: r.email, subject, html })))).filter(Boolean).length;
        await q('INSERT INTO audit_log (user_id, action, detail) VALUES ($1,$2,$3)', [admin.id, 'mailing', JSON.stringify({ aud, total: rows.length, ok, test: Boolean(b.test) })]).catch(() => {});
        return json({ ok: true, total: rows.length, sent: ok });
      }
      case 'inpost': {
        if (!inpostConfigured()) return bad('InPost nie jest skonfigurowany (INPOST_API_TOKEN, INPOST_ORG_ID).');
        const o = await one<Row>('SELECT * FROM orders WHERE id=$1', [Number(b.id)]);
        if (!o) return bad('Brak zamówienia.', 404);
        if (o.shipping_method !== 'inpost' || !o.locker) return bad('To zamówienie nie ma paczkomatu.');
        if (o.inpost_shipment_id) return bad('Przesyłka już utworzona.');
        const r = await createShipment({ number: o.number, email: o.email, phone: o.phone, name: o.name, locker: o.locker });
        if (!r.ok) return bad(r.message);
        await q(`UPDATE orders SET inpost_shipment_id=$1, tracking=coalesce($2,tracking), status=CASE WHEN status IN ('paid','packed') THEN 'packed' ELSE status END WHERE id=$3`, [r.id, r.tracking ?? null, o.id]);
        return json({ ok: true, id: r.id, tracking: r.tracking });
      }
      case 'password': {
        const row = await one<{ password_hash: string }>('SELECT password_hash FROM users WHERE id=$1', [admin.id]);
        if (!row || !(await checkPassword(String(b.current || ''), row.password_hash))) return bad('Obecne hasło jest nieprawidłowe.');
        const err = passwordProblem(b.next);
        if (err || String(b.next).length < 12) return bad(err || 'Hasło administratora: minimum 12 znaków.');
        await q('UPDATE users SET password_hash=$1, session_version=session_version+1 WHERE id=$2', [await hashPassword(String(b.next)), admin.id]);
        return json({ ok: true, relogin: true });
      }
      default: return bad('Nieznany zasób.', 404);
    }
  } catch (e) {
    console.error('admin POST', resource, e);
    return bad('Nie udało się zapisać.', 500);
  }
}

export async function PATCH(req: Request, { params }: Ctx) {
  const { admin, res } = await adminOrFail(req);
  if (!admin) return res!;
  const { resource } = await params;
  const b = await readJson<Record<string, unknown>>(req);
  if (!b) return bad('Błędne dane.');
  const id = Number(b.id);
  if (!Number.isInteger(id)) return bad('Brak id.');
  try {
    if (resource === 'orders') {
      const status = String(b.status);
      if (!ORDER_STATUS.includes(status)) return bad('Nieprawidłowy status.');
      const o = await one<Row>('UPDATE orders SET status=$1, tracking=$2, note=$3, paid_at=CASE WHEN $1=\'paid\' AND paid_at IS NULL THEN now() ELSE paid_at END WHERE id=$4 RETURNING *', [status, str(b.tracking, 60) || null, str(b.note, 500) || null, id]);
      const MSG: Record<string, [string, string, string]> = {
        packed: ['spakowane', 'Zamówienie spakowane', 'Twoje zamówienie jest spakowane i czeka na nadanie.'],
        shipped: ['wysłane', 'Paczka jest w drodze!', 'Twoje zamówienie zostało nadane.'],
        delivered: ['dostarczone', 'Zamówienie dostarczone', 'Twoje zamówienie zostało dostarczone. Dziękujemy za wsparcie i do zobaczenia w #TEAMMATRIX!'],
        cancelled: ['anulowane', 'Zamówienie anulowane', 'Twoje zamówienie zostało anulowane. W razie pytań odpowiedz na tę wiadomość.'],
        refunded: ['zwrócone', 'Zwrot środków', 'Zwrot środków za zamówienie został zainicjowany. Księgowanie zależy od banku.'],
      };
      if (o && b.notify && MSG[status]) {
        const [w, title, text] = MSG[status];
        await sendMail({ to: o.email, subject: `Zamówienie ${o.number} ${w} · ARMIA MATRIXA™`, html: mailLayout(title, `<p>${text}</p><p>Numer zamówienia: <b>${esc(o.number)}</b>${o.tracking ? `<br>Numer przesyłki: <b>${esc(o.tracking)}</b>` : ''}</p>`, { href: `${SITE.url}/konto`, label: 'Moje zamówienia' }) });
      }
      await q("INSERT INTO audit_log (user_id, action, detail) VALUES ($1,'order_update',$2)", [admin.id, JSON.stringify({ id, status })]).catch(() => {});
      return json({ ok: true });
    }
    if (resource === 'submissions') {
      if (!['nowe', 'w toku', 'zrobione'].includes(String(b.status))) return bad('Nieprawidłowy status.');
      await q('UPDATE submissions SET status=$1 WHERE id=$2', [b.status, id]);
      return json({ ok: true });
    }
    return bad('Nieznany zasób.', 404);
  } catch (e) {
    console.error('admin PATCH', resource, e);
    return bad('Nie udało się zapisać.', 500);
  }
}

export async function DELETE(req: Request, { params }: Ctx) {
  const { admin, res } = await adminOrFail(req);
  if (!admin) return res!;
  const { resource } = await params;
  const url = new URL(req.url);
  try {
    if (resource === 'products') { await q('DELETE FROM products WHERE slug=$1', [url.searchParams.get('slug')]); return json({ ok: true }); }
    if (resource === 'partners') { await q('DELETE FROM partners WHERE slug=$1', [url.searchParams.get('slug')]); return json({ ok: true }); }
    if (resource === 'subscribers') { await q('DELETE FROM subscribers WHERE id=$1', [Number(url.searchParams.get('id'))]); return json({ ok: true }); }
    if (resource === 'submissions') { await q('DELETE FROM submissions WHERE id=$1', [Number(url.searchParams.get('id'))]); return json({ ok: true }); }
    return bad('Nieznany zasób.', 404);
  } catch (e) {
    console.error('admin DELETE', resource, e);
    return bad('Nie udało się usunąć.', 500);
  }
}
