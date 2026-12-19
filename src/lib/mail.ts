// Wysyłka e-maili przez Resend (klucz tylko w zmiennych środowiskowych). Błąd poczty nie psuje akcji, która go wywołała.
export const MAIL_TO = () => process.env.MAIL_TO || 'kontakt@armiamatrixa.pl';
export const isMailConfigured = () => Boolean(process.env.RESEND_API_KEY);

export const esc = (s: unknown) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] as string);

export async function sendMail(opts: { to: string | string[]; subject: string; html: string; text?: string; replyTo?: string }) {
  if (!isMailConfigured()) return false;
  try {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      signal: AbortSignal.timeout(8000),
      headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: process.env.MAIL_FROM || 'ARMIA MATRIXA <sklep@armiamatrixa.pl>',
        to: Array.isArray(opts.to) ? opts.to : [opts.to],
        subject: opts.subject, html: opts.html, text: opts.text,
        ...(opts.replyTo ? { reply_to: opts.replyTo } : {}),
      }),
    });
    return r.ok;
  } catch {
    return false;
  }
}

// Wspólny szablon wiadomości: ciemne tło, niebieski akcent, jak strona.
export function mailLayout(title: string, body: string, cta?: { href: string; label: string }) {
  return `<!doctype html><html><body style="margin:0;background:#050b18;font-family:Montserrat,Arial,sans-serif;color:#eaf1ff">
<table width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:32px 16px">
<table width="560" style="max-width:560px;background:#0a1530;border:1px solid #1d3a7a;border-radius:16px"><tr><td style="padding:32px">
<div style="font-weight:800;letter-spacing:.18em;font-size:12px;color:#5ab0ff">ARMIA MATRIXA™ · #TEAMMATRIX</div>
<h1 style="margin:14px 0 12px;font-size:24px;line-height:1.2;color:#fff;text-transform:uppercase">${esc(title)}</h1>
<div style="font-size:15px;line-height:1.6;color:#c9d8f5">${body}</div>
${cta ? `<p style="margin:26px 0 0"><a href="${esc(cta.href)}" style="display:inline-block;background:#2f8bff;color:#fff;text-decoration:none;font-weight:800;letter-spacing:.08em;text-transform:uppercase;font-size:13px;padding:14px 26px;border-radius:999px">${esc(cta.label)}</a></p>` : ''}
</td></tr></table></td></tr></table></body></html>`;
}
