'use client';
import { useEffect, useState, type FormEvent } from 'react';
import { Countdown } from '@/components/Countdown';
import { NotifyForm } from '@/components/Forms';
import { Icon } from '@/components/Icons';
import { BrandIcon } from '@/components/BrandIcon';
import { Snow } from '@/components/Snow';
import { SOCIALS } from '@/content/site';

export function GateClient({ target }: { target: number }) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [show, setShow] = useState(false);
  useEffect(() => {
    const ms = target - Date.now();
    if (ms <= 0 || ms > 2 ** 31) return;
    const t = setTimeout(() => location.reload(), ms + 1500);
    return () => clearTimeout(t);
  }, [target]);
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const password = String(new FormData(e.currentTarget).get('password') || '');
    setBusy(true); setErr('');
    try {
      const r = await fetch('/api/gate', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ password }) });
      if (r.ok) return location.assign('/');
      setErr(r.status === 429 ? 'Za dużo prób. Spróbuj za kilka minut.' : 'Nieprawidłowe hasło.');
    } catch { setErr('Brak połączenia. Spróbuj ponownie.'); }
    setBusy(false);
  };
  return (
    <main className="gate">
      <div className="hero-media" aria-hidden="true"><video poster="/img/hero-poster.webp" autoPlay muted loop playsInline preload="metadata" disablePictureInPicture><source src="/video/hero.webm" type="video/webm" /><source src="/video/hero.mp4" type="video/mp4" /></video></div>
      <div className="hero-ray" aria-hidden="true" />
      <Snow heavy />
      <div className="gate-in">
        <img className="gate-logo" src="/logos/am-full.webp" alt="ARMIA MATRIXA™" width={705} height={499} />
        <h1 className="display">Ruszamy <span className="glowtext">po Nowym Roku</span></h1>
        <p className="lead">Na stronie trwają modernizacje. Szykujemy nową odsłonę Armii Matrixa™: sklep, treningi i wszystko o walkach w jednym miejscu.</p>
        <Countdown target={target} big doneText="Startujemy!" />
        <div className="gate-two">
          <section className="glass gate-box">
            <h2><Icon n="mail" size={20} />Dowiedz się pierwszy</h2>
            <p className="muted">Osoby z listy dostaną informację o premierze jako pierwsze.</p>
            <NotifyForm source="premiera" button="Zapisz mnie" consentText="Zgadzam się na e-mail o premierze strony." okText="Napiszemy w dniu premiery, zanim ogłosimy ją w social mediach." />
          </section>
          <section className="glass gate-box">
            <h2><Icon n="lock" size={20} />Mam hasło dostępu</h2>
            <p className="muted">Wejście dla ekipy. Zapamiętamy je na tym urządzeniu.</p>
            <form className="nl" onSubmit={submit}>
              <div className="nl-row">
                <span className="pwf"><input className="inp" name="password" type={show ? 'text' : 'password'} required autoComplete="current-password" placeholder="Hasło" aria-label="Hasło dostępu" /><button type="button" onClick={() => setShow(!show)} aria-label={show ? 'Ukryj hasło' : 'Pokaż hasło'}><Icon n="eye" size={18} /></button></span>
                <button className="btn btn-primary" disabled={busy}>{busy ? 'Sprawdzam…' : 'Wejdź'}</button>
              </div>
              {err && <div className="notice err" role="alert">{err}</div>}
            </form>
          </section>
        </div>
        <div className="ftr-soc gate-soc">{SOCIALS.map((s) => <a key={s.key} href={s.href} target="_blank" rel="noopener noreferrer" aria-label={s.label} title={s.label}><BrandIcon n={s.key} size={18} /></a>)}</div>
      </div>
    </main>
  );
}
