'use client';
import { useEffect, useState, type FormEvent } from 'react';
import { Countdown } from '@/components/Countdown';
import { Logo } from '@/components/Logo';

export function GateClient({ target }: { target: number }) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  useEffect(() => {
    const ms = target - Date.now();
    if (ms <= 0 || ms > 2 ** 31) return;
    const t = setTimeout(() => location.reload(), ms + 1500);
    return () => clearTimeout(t);
  }, [target]);
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault(); setBusy(true); setErr('');
    const password = String(new FormData(e.currentTarget).get('password') || '');
    try {
      const r = await fetch('/api/gate', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ password }) });
      if (r.ok) return location.assign('/');
      setErr(r.status === 429 ? 'Za dużo prób. Spróbuj za kilka minut.' : 'Nieprawidłowe hasło.');
    } catch { setErr('Brak połączenia. Spróbuj ponownie.'); }
    setBusy(false);
  };
  return (
    <main className="gate">
      <div className="beam" aria-hidden="true" />
      <div className="gate-in">
        <div className="gate-logo"><Logo name="am-mark" className="mlogo-img" label="ARMIA MATRIXA™" /></div>
        <div className="eyebrow">ARMIA MATRIXA™ · #TEAMMATRIX</div>
        <h1 className="display">Start strony <span className="glowtext">już wkrótce</span></h1>
        <p className="lead" style={{ margin: '14px auto 30px', textAlign: 'center' }}>Oficjalna strona i sklep Michała „MATRIX” Królika. Więcej niż sport. To Armia.</p>
        <Countdown target={target} big doneText="Startujemy!" />
        <form className="gate-form" onSubmit={submit}>
          <label htmlFor="gate-pw" className="lbl">Masz dostęp przedpremierowy?</label>
          <div className="gate-row">
            <input id="gate-pw" name="password" type="password" required autoComplete="current-password" placeholder="Hasło" aria-label="Hasło dostępu" />
            <button className="btn btn-primary" disabled={busy}>{busy ? '…' : 'Wejdź'}</button>
          </div>
          <div className="msg err" role="alert">{err}</div>
        </form>
      </div>
    </main>
  );
}
