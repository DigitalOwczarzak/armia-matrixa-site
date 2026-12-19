'use client';
import { useRouter } from 'next/navigation';
import { useEffect, useState, type FormEvent } from 'react';
import { Logo } from '@/components/Logo';
import { ThemeToggle } from '@/components/ThemeToggle';

const post = async (url: string, data: unknown) => {
  const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
  return { ok: r.ok, j: await r.json().catch(() => ({})) };
};

export function AdminLogin({ gate }: { gate: string }) {
  const router = useRouter();
  const [step, setStep] = useState<'creds' | 'totp' | 'enroll'>('creds');
  const [enroll, setEnroll] = useState<{ qr: string; secret: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  useEffect(() => {
    if (step !== 'enroll') return;
    fetch('/api/admin/enroll').then((r) => r.json()).then((j) => (j.ok ? setEnroll(j) : setErr(j.message || 'Błąd.')));
  }, [step]);

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault(); setBusy(true); setErr('');
    const f = Object.fromEntries(new FormData(e.currentTarget).entries());
    const { ok, j } = step === 'creds' ? await post('/api/admin/login', { ...f, gate }) : await post(step === 'totp' ? '/api/admin/totp' : '/api/admin/enroll', { code: f.code });
    setBusy(false);
    if (!ok || !j.ok) return setErr(j.message || 'Błąd logowania.');
    if (step === 'creds' && j.step !== 'done') return setStep(j.step);
    router.refresh();
  };

  return (
    <div className="auth-wrap">
      <div className="beam" aria-hidden="true" />
      <div style={{ position: 'fixed', top: 18, right: 18 }}><ThemeToggle /></div>
      <div className="auth-card">
        <div style={{ display: 'grid', placeItems: 'center', marginBottom: 18 }}><Logo name="am-mark" /></div>
        <div className="eyebrow" style={{ justifyContent: 'center', width: '100%' }}>Panel administratora</div>
        <form className="form" onSubmit={submit} key={step}>
          {step === 'creds' && (<>
            <div className="field"><label htmlFor="ad-mail">E-mail</label><input id="ad-mail" name="email" type="email" required autoComplete="username" /></div>
            <div className="field"><label htmlFor="ad-pw">Hasło</label><input id="ad-pw" name="password" type="password" required autoComplete="current-password" /></div>
          </>)}
          {step === 'enroll' && (<>
            <p className="muted" style={{ fontSize: 14 }}>Pierwsze logowanie: włącz uwierzytelnianie dwuskładnikowe. Zeskanuj kod w aplikacji (Google Authenticator, Authy, 1Password) i wpisz 6 cyfr.</p>
            {enroll ? <div style={{ display: 'grid', placeItems: 'center', gap: 10 }}><img className="qr" src={enroll.qr} alt="Kod QR do aplikacji uwierzytelniającej" /><code style={{ fontSize: 12, wordBreak: 'break-all', textAlign: 'center' }}>{enroll.secret}</code></div> : <div className="muted">Ładowanie…</div>}
          </>)}
          {step !== 'creds' && <div className="field"><label htmlFor="ad-code">Kod z aplikacji</label><input id="ad-code" name="code" inputMode="numeric" pattern="[0-9 ]{6,7}" maxLength={7} required autoComplete="one-time-code" autoFocus style={{ letterSpacing: '.4em', textAlign: 'center', fontSize: 22, fontWeight: 800 }} /></div>}
          <button className="btn btn-primary" disabled={busy}>{busy ? 'Sprawdzam…' : step === 'creds' ? 'Dalej' : 'Zaloguj'}</button>
          <div className="msg err" role="alert">{err}</div>
        </form>
      </div>
    </div>
  );
}
