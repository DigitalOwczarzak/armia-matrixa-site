'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { Logo } from '@/components/Logo';

type Mode = 'login' | 'register' | 'forgot';

const post = async (url: string, data: unknown) => {
  const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
  const j = await r.json().catch(() => ({}));
  return { ok: r.ok && j.ok !== false, j };
};

function PwField({ id, name, label, autoComplete }: { id: string; name: string; label: string; autoComplete: string }) {
  const [show, setShow] = useState(false);
  return (
    <div className="field"><label htmlFor={id}>{label}</label>
      <div className="pw"><input id={id} name={name} type={show ? 'text' : 'password'} required minLength={name === 'password' && autoComplete === 'new-password' ? 10 : undefined} autoComplete={autoComplete} maxLength={200} style={{ paddingRight: 84 }} />
        <button type="button" onClick={() => setShow(!show)} aria-label={show ? 'Ukryj hasło' : 'Pokaż hasło'}>{show ? 'Ukryj' : 'Pokaż'}</button></div></div>
  );
}

export function AuthPanel({ notice }: { notice?: { kind: 'ok' | 'err'; text: string } | null }) {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>('login');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ kind: 'ok' | 'err'; text: string } | null>(notice ?? null);

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setBusy(true); setMsg(null);
    const f = Object.fromEntries(new FormData(e.currentTarget).entries());
    const body = { ...f, remember: f.remember === 'on', marketing: f.marketing === 'on', terms: f.terms === 'on' };
    const { ok, j } = await post(mode === 'login' ? '/api/auth/login' : mode === 'register' ? '/api/auth/register' : '/api/auth/reset', body);
    setBusy(false);
    if (!ok) return setMsg({ kind: 'err', text: j.message || 'Coś poszło nie tak. Spróbuj ponownie.' });
    if (mode === 'login') {
      const nx = new URLSearchParams(window.location.search).get('next');
      if (nx && /^\/[a-z0-9\-\/]*$/i.test(nx)) router.push(nx); else router.refresh();
      return;
    }
    if (mode === 'register') return setMsg({ kind: 'ok', text: j.verified ? 'Konto utworzone. Możesz się zalogować.' : 'Konto utworzone. Wysłaliśmy link potwierdzający na Twój e-mail.' });
    setMsg({ kind: 'ok', text: 'Jeśli konto istnieje, wysłaliśmy link do ustawienia nowego hasła.' });
  };

  return (
    <div className="auth-wrap">
      <div className="beam" aria-hidden="true" />
      <div className="auth-card rv in">
        <div style={{ display: 'grid', placeItems: 'center', marginBottom: 20 }}><Link href="/" aria-label="Strona główna"><Logo name="am-mark" /></Link></div>
        <div className="eyebrow" style={{ justifyContent: 'center', width: '100%' }}>Strefa klienta · #TEAMMATRIX</div>
        {mode !== 'forgot' && (
          <div className="auth-tabs" role="tablist">
            <button role="tab" aria-selected={mode === 'login'} className={mode === 'login' ? 'on' : ''} onClick={() => { setMode('login'); setMsg(null); }}>Logowanie</button>
            <button role="tab" aria-selected={mode === 'register'} className={mode === 'register' ? 'on' : ''} onClick={() => { setMode('register'); setMsg(null); }}>Rejestracja</button>
          </div>
        )}
        {mode === 'forgot' && <><h1 className="h3" style={{ margin: '8px 0 6px' }}>Reset hasła</h1><p className="muted" style={{ fontSize: 14 }}>Podaj e-mail konta. Wyślemy link do ustawienia nowego hasła.</p></>}
        <form className="form" onSubmit={submit} key={mode}>
          {mode === 'register' && <div className="field"><label htmlFor="a-name">Imię i nazwisko</label><input id="a-name" name="name" required autoComplete="name" maxLength={120} /></div>}
          <div className="field"><label htmlFor="a-mail">E-mail</label><input id="a-mail" name="email" type="email" required autoComplete="email" maxLength={160} /></div>
          {mode === 'register' && <div className="field"><label htmlFor="a-phone">Telefon (opcjonalnie)</label><input id="a-phone" name="phone" type="tel" autoComplete="tel" maxLength={30} /></div>}
          {mode !== 'forgot' && <PwField id="a-pw" name="password" label="Hasło" autoComplete={mode === 'login' ? 'current-password' : 'new-password'} />}
          {mode === 'register' && <small className="muted" style={{ marginTop: -8 }}>Minimum 10 znaków.</small>}
          {mode === 'login' && (
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
              <label className="check" style={{ alignItems: 'center' }}><input type="checkbox" name="remember" defaultChecked /><span>Zapamiętaj mnie</span></label>
              <button type="button" className="rm" onClick={() => { setMode('forgot'); setMsg(null); }}>Nie pamiętam hasła</button>
            </div>
          )}
          {mode === 'register' && (
            <>
              <label className="check"><input type="checkbox" name="terms" required /><span>Akceptuję <Link href="/regulamin" target="_blank" style={{ textDecoration: 'underline' }}>regulamin</Link> i <Link href="/polityka-prywatnosci" target="_blank" style={{ textDecoration: 'underline' }}>politykę prywatności</Link>.</span></label>
              <label className="check"><input type="checkbox" name="marketing" /><span>Chcę dostawać informacje o dropach (opcjonalnie).</span></label>
            </>
          )}
          <button className="btn btn-primary" disabled={busy}>{busy ? 'Chwileczkę…' : mode === 'login' ? 'Zaloguj się' : mode === 'register' ? 'Załóż konto' : 'Wyślij link'}</button>
          {mode === 'forgot' && <button type="button" className="rm" onClick={() => { setMode('login'); setMsg(null); }}>← Wróć do logowania</button>}
          <div className={'msg ' + (msg?.kind ?? '')} role="alert">{msg?.text}</div>
        </form>
      </div>
    </div>
  );
}

export function ResetForm({ token }: { token: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault(); setBusy(true); setMsg(null);
    const f = Object.fromEntries(new FormData(e.currentTarget).entries());
    if (f.password !== f.password2) { setBusy(false); return setMsg({ kind: 'err', text: 'Hasła nie są takie same.' }); }
    const { ok, j } = await post('/api/auth/reset-confirm', { token, password: f.password });
    setBusy(false);
    if (!ok) return setMsg({ kind: 'err', text: j.message || 'Nie udało się ustawić hasła.' });
    setMsg({ kind: 'ok', text: 'Hasło zmienione. Przekierowuję do logowania…' });
    setTimeout(() => router.push('/konto'), 1400);
  };
  return (
    <div className="auth-wrap"><div className="beam" aria-hidden="true" />
      <div className="auth-card">
        <div className="eyebrow">Nowe hasło</div><h1 className="h3" style={{ marginBottom: 18 }}>Ustaw nowe hasło</h1>
        <form className="form" onSubmit={submit}>
          <PwField id="r-pw" name="password" label="Nowe hasło" autoComplete="new-password" />
          <PwField id="r-pw2" name="password2" label="Powtórz hasło" autoComplete="new-password" />
          <button className="btn btn-primary" disabled={busy}>{busy ? 'Zapisuję…' : 'Zapisz hasło'}</button>
          <div className={'msg ' + (msg?.kind ?? '')} role="alert">{msg?.text}</div>
        </form>
      </div>
    </div>
  );
}
