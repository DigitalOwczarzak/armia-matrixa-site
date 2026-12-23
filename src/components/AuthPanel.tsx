'use client';
import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';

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
    <div className="auth-wrap">
      <div className="glass auth-card">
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
