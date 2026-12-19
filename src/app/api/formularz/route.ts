import { clientIp, rateLimitShared } from '@/lib/rate-limit';
import { fail, json, readJson, sameOrigin, str } from '@/lib/api';
import { EMAIL_RE, normEmail } from '@/lib/auth';
import { isDbConfigured, q } from '@/lib/db';
import { MAIL_TO, esc, mailLayout, sendMail } from '@/lib/mail';

const KINDS = { kontakt: 'Kontakt', wspolpraca: 'Współpraca', trening: 'Trening personalny' } as const;
const LABELS: Record<string, string> = { media: 'Redakcja / medium', deadline: 'Termin', pref: 'Preferowany kontakt', instagram: 'Instagram', goal: 'Cel', when: 'Start', freq: 'Treningi w tygodniu', avail: 'Dostępność', exp: 'Doświadczenie', health: 'Kontuzje / ograniczenia', topic: 'Temat', order: 'Numer zamówienia', company: 'Firma / marka', link: 'Strona / social', type: 'Rodzaj współpracy', budget: 'Zakres / budżet', city: 'Miasto', level: 'Poziom', form: 'Forma treningu', message: 'Wiadomość', phone: 'Telefon' };

export async function POST(req: Request) {
  if (!sameOrigin(req)) return fail('forbidden', 403);
  const body = await readJson<Record<string, unknown>>(req);
  if (!body) return fail('bad_request');
  if (body.website) return json({ ok: true }); // pułapka na boty
  if (!(await rateLimitShared('form:' + clientIp(req), { limit: 5, windowMs: 3600_000 }))) return fail('rate', 429);

  const kind = str(body.kind, 20) as keyof typeof KINDS;
  if (!(kind in KINDS)) return fail('bad_request');
  const name = str(body.name, 120), email = normEmail(body.email), message = str(body.message, 4000);
  if (!name || !EMAIL_RE.test(email) || message.length < 10 || !body.consent) return json({ ok: false, error: 'invalid', message: 'Uzupełnij wymagane pola i zaznacz zgodę.' }, 400);

  const payload: Record<string, string> = {};
  for (const k of Object.keys(LABELS)) if (body[k] != null && str(body[k])) payload[LABELS[k]] = str(body[k], k === 'message' || k === 'health' ? 4000 : 300);
  const phone = str(body.phone, 40);

  if (isDbConfigured()) {
    try { await q('INSERT INTO submissions (kind,name,email,phone,payload) VALUES ($1,$2,$3,$4,$5)', [kind, name, email, phone || null, JSON.stringify(payload)]); } catch (e) { console.error('submission save failed', e); }
  }
  const rows = Object.entries(payload).map(([k, v]) => `<tr><td style="padding:6px 14px 6px 0;color:#7e97c8;vertical-align:top">${esc(k)}</td><td style="padding:6px 0;color:#fff">${esc(v).replace(/\n/g, '<br>')}</td></tr>`).join('');
  const sent = await sendMail({
    to: MAIL_TO(), replyTo: email, subject: `[${KINDS[kind]}] ${name}`,
    html: mailLayout(`Nowe zgłoszenie: ${KINDS[kind]}`, `<p><b>${esc(name)}</b> · ${esc(email)}</p><table>${rows}</table>`),
  });
  // Potwierdzenie dla zgłaszającego (bez wpływu na wynik, gdy poczta nie jest skonfigurowana).
  sendMail({ to: email, subject: `Dziękujemy za zgłoszenie · ARMIA MATRIXA™`, html: mailLayout('Dziękuję za wiadomość!', `<p>Cześć ${esc(name.split(/\s+/)[0])},</p><p>Twoje zgłoszenie (${esc(KINDS[kind])}) dotarło. Wrócę do Ciebie najszybciej, jak się da.</p><table>${rows}</table><p style="color:#7e97c8">To automatyczne potwierdzenie. Możesz na nie odpisać.</p>`) }).catch(() => {});
  // Bez bazy i bez poczty zgłoszenie by przepadło, więc mówimy to wprost zamiast udawać sukces.
  if (!sent && !isDbConfigured()) return json({ ok: false, error: 'unavailable', message: 'Formularz chwilowo nie działa. Napisz na kontakt@armiamatrixa.pl.' }, 503);
  return json({ ok: true });
}
