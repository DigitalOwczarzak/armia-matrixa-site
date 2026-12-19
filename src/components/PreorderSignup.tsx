'use client';
import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { enablePush, hasSubscription, pushSupport } from '@/lib/push-client';

type St = { signedUp: boolean; position: number | null; devices: number; total: number };

// Zapis na pre-order: wymaga konta i włączonych powiadomień. Kolejność zapisu = kolejność powiadomienia.
export function PreorderSignup({ dropLabel }: { dropLabel: string }) {
  const [loggedIn, setLoggedIn] = useState(false);
  const [st, setSt] = useState<St | null>(null);
  const [perm, setPerm] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const [consent, setConsent] = useState(false);

  const load = useCallback(async () => {
    const r = await fetch('/api/preorder').then((x) => x.json()).catch(() => null);
    setLoggedIn(Boolean(r?.ok));
    if (r?.ok) { setSt(r); setPerm(await hasSubscription()); }
  }, []);
  useEffect(() => { load(); }, [load]);

  const turnOn = async () => {
    setBusy(true); setMsg('');
    const r = await enablePush();
    if (!r.ok) setMsg(r.message); else { setPerm(true); await load(); }
    setBusy(false);
  };
  const join = async () => {
    setBusy(true); setMsg('');
    const r = await fetch('/api/preorder', { method: 'POST' }).then((x) => x.json()).catch(() => null);
    if (!r?.ok) setMsg(r?.message || 'Nie udało się zapisać. Spróbuj ponownie.'); else setSt(r);
    setBusy(false);
  };
  const leave = async () => {
    setBusy(true);
    const r = await fetch('/api/preorder', { method: 'DELETE' }).then((x) => x.json()).catch(() => null);
    if (r?.ok) setSt(r);
    setBusy(false);
  };

  const step = !loggedIn ? 1 : !perm ? 2 : 3;
  const sup = typeof window === 'undefined' ? 'ok' : pushSupport();

  return (
    <div className="orbit">
      <div className="orbit-in">
        <div className="eyebrow">Zapis na pre-order</div>
        <h2 className="h2" style={{ marginBottom: 10 }}>Bądź pierwszy w kolejce</h2>
        <p className="lead" style={{ marginBottom: 22 }}>{dropLabel} Zapisani dostają powiadomienie push <b>w kolejności zapisu</b>, zanim ruszy sprzedaż dla wszystkich.</p>

        <ol className="steps3">
          <li className={step > 1 ? 'done' : 'cur'}><i>1</i><span>Załóż konto</span></li>
          <li className={step > 2 ? 'done' : step === 2 ? 'cur' : ''}><i>2</i><span>Włącz powiadomienia</span></li>
          <li className={st?.signedUp ? 'done' : step === 3 ? 'cur' : ''}><i>3</i><span>Zapisz się</span></li>
        </ol>

        {st?.signedUp ? (
          <div className="notice ok-note">
            <b>Jesteś zapisany/a. Twoje miejsce w kolejce: #{st.position}</b>
            <p className="muted" style={{ marginTop: 6 }}>Dostaniesz powiadomienie push na telefon lub komputer w chwili startu. Nie wyłączaj powiadomień dla tej strony.</p>
            <button className="btn btn-sm" style={{ marginTop: 14 }} onClick={leave} disabled={busy}>Wypisz mnie</button>
          </div>
        ) : !loggedIn ? (
          <div className="btn-row"><Link href="/konto?next=/sklep" className="btn btn-primary">Załóż konto / zaloguj się</Link></div>
        ) : !perm ? (
          <>
            <button className="btn btn-primary" onClick={turnOn} disabled={busy}>{busy ? 'Włączam…' : 'Włącz powiadomienia'}</button>
            {sup === 'ios-install' && <p className="muted" style={{ marginTop: 12, fontSize: 13 }}>iPhone: najpierw dodaj stronę do ekranu głównego (Udostępnij → Do ekranu początkowego) i otwórz ją stamtąd.</p>}
          </>
        ) : (
          <>
            <label className="check" style={{ marginBottom: 16 }}><input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} /><span>Chcę otrzymać powiadomienie push o starcie pre-orderu ARMIA MATRIXA™ (możesz je wyłączyć w każdej chwili).</span></label>
            <button className="btn btn-primary" onClick={join} disabled={busy || !consent}>{busy ? 'Zapisuję…' : 'Zapisz mnie na pre-order'}</button>
          </>
        )}
        {st && !st.signedUp && st.total > 0 && <p className="muted" style={{ marginTop: 12, fontSize: 13 }}>Zapisanych już: {st.total}</p>}
        <div className="msg err" role="alert">{msg}</div>
      </div>
    </div>
  );
}
