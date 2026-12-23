'use client';
import Link from 'next/link';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Icon } from '@/components/Icons';

type Msg = { from: 'me' | 'ai'; t: string; links?: { href: string; label: string }[] };
const SUGG = ['Kiedy kolejny pre-order?', 'Jak wygląda dostawa?', 'Ile kosztuje smycz?', 'Jak zapisać się na trening?', 'Jak nawiązać współpracę?', 'Jaki jest bilans walk?'];

export function Assistant() {
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([{ from: 'ai', t: 'Cześć! Jestem Asystentem AI ARMII MATRIXA™. Zapytaj mnie o sklep, zamówienia, walki, treningi, współpracę lub sponsorów.' }]);
  const [val, setVal] = useState('');
  const [busy, setBusy] = useState(false);
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => { const b = end.current?.parentElement; if (b) b.scrollTop = b.scrollHeight; }, [msgs, open, busy]);
  useEffect(() => { const k = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false); const o = () => setOpen(true); addEventListener('keydown', k); addEventListener('am-ai', o); return () => { removeEventListener('keydown', k); removeEventListener('am-ai', o); }; }, []);

  const ask = async (q: string) => {
    q = q.trim(); if (!q || busy) return;
    setMsgs((m) => [...m, { from: 'me', t: q }]); setVal(''); setBusy(true);
    try {
      const r = await fetch('/api/asystent', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ q }) });
      const j = await r.json();
      setMsgs((m) => [...m, r.ok && j.ok ? { from: 'ai', t: j.a, links: j.links } : { from: 'ai', t: j.error === 'rate' ? 'Za dużo pytań naraz. Spróbuj za chwilę.' : 'Coś poszło nie tak. Spróbuj ponownie lub napisz do nas przez formularz.', links: [{ href: '/kontakt', label: 'Skontaktuj się z nami' }] }]);
    } catch { setMsgs((m) => [...m, { from: 'ai', t: 'Brak połączenia. Spróbuj ponownie.' }]); }
    setBusy(false);
  };
  const submit = (e: FormEvent) => { e.preventDefault(); ask(val); };

  return (
    <>
      <button className={'ai-fab' + (open ? ' is-open' : '')} onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="ai-panel">
        <span className="ai-fab-ico"><Icon n={open ? 'close' : 'chat'} size={20} /></span><span className="ai-fab-t">Asystent AI</span>
      </button>
      <div id="ai-panel" className={'ai-panel' + (open ? ' on' : '')} role="dialog" aria-label="Asystent AI" aria-hidden={!open}>
        <div className="ai-head"><div><b>Asystent AI</b><small>ARMIA MATRIXA™ · odpowiada od ręki</small></div><button className="ibtn" onClick={() => setOpen(false)} aria-label="Zamknij"><Icon n="close" size={18} /></button></div>
        <div className="ai-body">
          {msgs.map((m, i) => (
            <div key={i} className={'ai-m ' + m.from}>
              <p>{m.t}</p>
              {m.links && m.links.length > 0 && <div className="ai-links">{m.links.map((l) => <Link key={l.href + l.label} href={l.href} onClick={() => setOpen(false)}>{l.label} →</Link>)}</div>}
            </div>
          ))}
          {busy && <div className="ai-m ai"><p className="ai-dots"><i /><i /><i /></p></div>}
          {msgs.length < 3 && <div className="ai-sugg">{SUGG.map((s) => <button key={s} onClick={() => ask(s)}>{s}</button>)}</div>}
          <div ref={end} />
        </div>
        <form className="ai-form" onSubmit={submit}>
          <input value={val} onChange={(e) => setVal(e.target.value)} placeholder="Zadaj pytanie…" maxLength={300} aria-label="Twoje pytanie" />
          <button className="btn btn-primary btn-sm" disabled={busy || !val.trim()} aria-label="Wyślij"><Icon n="send" size={16} /></button>
        </form>
      </div>
    </>
  );
}
