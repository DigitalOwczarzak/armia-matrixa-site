'use client';
import { useState, type FormEvent, type ReactNode } from 'react';
import { COLLAB_TYPES, CONTACT_TOPICS, TRAINING_FORMS } from '@/content/site';

type Kind = 'kontakt' | 'wspolpraca' | 'trening';

function useSubmit(kind: Kind) {
  const [state, setState] = useState<{ busy: boolean; ok: boolean; err: string }>({ busy: false, ok: false, err: '' });
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    setState({ busy: true, ok: false, err: '' });
    const data = Object.fromEntries(new FormData(form).entries());
    try {
      const r = await fetch('/api/formularz', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ kind, ...data }) });
      const j = await r.json();
      if (!r.ok || !j.ok) throw new Error(j.error === 'rate' ? 'Za dużo prób. Spróbuj za kilka minut.' : j.message || 'Nie udało się wysłać. Sprawdź pola i spróbuj ponownie.');
      form.reset();
      setState({ busy: false, ok: true, err: '' });
    } catch (er) {
      setState({ busy: false, ok: false, err: er instanceof Error ? er.message : 'Błąd wysyłki.' });
    }
  };
  return { ...state, submit };
}

const F = ({ id, label, children }: { id: string; label: string; children: ReactNode }) => (
  <div className="field"><label htmlFor={id}>{label}</label>{children}</div>
);

function Done({ title, text }: { title: string; text: string }) {
  return (
    <div className="notice ok" role="status">
      <div className="eyebrow" style={{ marginBottom: 8 }}>#TEAMMATRIX</div>
      <h3 className="h3" style={{ marginBottom: 8 }}>{title}</h3>
      <p style={{ margin: 0 }} className="muted">{text}</p>
    </div>
  );
}

const Consent = () => (
  <label className="check"><input type="checkbox" name="consent" required />
    <span>Wyrażam zgodę na przetwarzanie danych w celu odpowiedzi na wiadomość. Szczegóły w <a href="/polityka-prywatnosci" style={{ textDecoration: 'underline' }}>polityce prywatności</a>.</span></label>
);

export function ContactForm({ defaultTopic = '' }: { defaultTopic?: string }) {
  const { busy, ok, err, submit } = useSubmit('kontakt');
  if (ok) return <Done title="Dziękuję za kontakt!" text="Twoja wiadomość została wysłana. Wrócę do Ciebie tak szybko, jak będzie to możliwe." />;
  return (
    <form className="form" onSubmit={submit}>
      <input className="hp" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      <div className="row2">
        <F id="c-name" label="Imię / nazwa"><input id="c-name" name="name" required maxLength={120} autoComplete="name" /></F>
        <F id="c-mail" label="E-mail"><input id="c-mail" name="email" type="email" required maxLength={160} autoComplete="email" /></F>
      </div>
      <div className="row2">
        <F id="c-topic" label="Temat wiadomości"><select id="c-topic" name="topic" defaultValue={defaultTopic} required><option value="" disabled>Wybierz temat</option>{CONTACT_TOPICS.map((t) => <option key={t}>{t}</option>)}</select></F>
        <F id="c-order" label="Numer zamówienia (opcjonalnie)"><input id="c-order" name="order" maxLength={40} placeholder="AM-1001" /></F>
      </div>
      <F id="c-msg" label="Wiadomość"><textarea id="c-msg" name="message" required minLength={10} maxLength={4000} /></F>
      <Consent />
      <button className="btn btn-primary" disabled={busy}>{busy ? 'Wysyłam…' : 'Wyślij wiadomość'}</button>
      <div className="msg err" role="alert">{err}</div>
    </form>
  );
}

export function CollabForm() {
  const { busy, ok, err, submit } = useSubmit('wspolpraca');
  if (ok) return <Done title="Wiadomość wysłana" text="Dziękuję za kontakt. Zapoznam się z Twoją wiadomością i wrócę do Ciebie w sprawie dalszych kroków." />;
  return (
    <form className="form" onSubmit={submit}>
      <input className="hp" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      <div className="row2">
        <F id="w-name" label="Imię i nazwisko / osoba kontaktowa"><input id="w-name" name="name" required maxLength={120} /></F>
        <F id="w-company" label="Firma / marka"><input id="w-company" name="company" required maxLength={160} /></F>
      </div>
      <div className="row2">
        <F id="w-mail" label="Adres e-mail"><input id="w-mail" name="email" type="email" required maxLength={160} /></F>
        <F id="w-phone" label="Telefon"><input id="w-phone" name="phone" type="tel" maxLength={40} /></F>
      </div>
      <div className="row2">
        <F id="w-www" label="Strona / Instagram / TikTok"><input id="w-www" name="link" maxLength={200} /></F>
        <F id="w-type" label="Rodzaj współpracy"><select id="w-type" name="type" required defaultValue=""><option value="" disabled>Wybierz opcję</option>{COLLAB_TYPES.map((t) => <option key={t}>{t}</option>)}</select></F>
      </div>
      <F id="w-budget" label="Zakres / budżet / oferta"><input id="w-budget" name="budget" maxLength={200} /></F>
      <F id="w-msg" label="Opis projektu"><textarea id="w-msg" name="message" required minLength={10} maxLength={4000} placeholder="Im więcej konkretów na początku, tym łatwiej przejść do kolejnego etapu rozmowy." /></F>
      <Consent />
      <button className="btn btn-primary" disabled={busy}>{busy ? 'Wysyłam…' : 'Wyślij zgłoszenie'}</button>
      <div className="msg err" role="alert">{err}</div>
    </form>
  );
}

export function TrainingForm() {
  const { busy, ok, err, submit } = useSubmit('trening');
  if (ok) return <Done title="Dziękuję za zgłoszenie!" text="Twoja wiadomość dotarła. Skontaktuję się z Tobą w sprawie kolejnych kroków." />;
  return (
    <form className="form" onSubmit={submit}>
      <input className="hp" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      <div className="row2">
        <F id="t-name" label="Imię i nazwisko"><input id="t-name" name="name" required maxLength={120} /></F>
        <F id="t-mail" label="E-mail"><input id="t-mail" name="email" type="email" required maxLength={160} /></F>
      </div>
      <div className="row2">
        <F id="t-phone" label="Telefon"><input id="t-phone" name="phone" type="tel" required maxLength={40} /></F>
        <F id="t-city" label="Miasto"><input id="t-city" name="city" required maxLength={80} /></F>
      </div>
      <div className="row2">
        <F id="t-level" label="Poziom zaawansowania"><select id="t-level" name="level" required defaultValue=""><option value="" disabled>Wybierz poziom</option><option>Początkujący</option><option>Średnio-zaawansowany</option><option>Zaawansowany</option></select></F>
        <F id="t-form" label="Forma treningu"><select id="t-form" name="form" required defaultValue=""><option value="" disabled>Wybierz formę</option>{TRAINING_FORMS.map((t) => <option key={t}>{t}</option>)}</select></F>
      </div>
      <F id="t-msg" label="Kilka słów o sobie i celu"><textarea id="t-msg" name="message" required minLength={10} maxLength={4000} /></F>
      <Consent />
      <button className="btn btn-primary" disabled={busy}>{busy ? 'Wysyłam…' : 'Wyślij zgłoszenie'}</button>
      <div className="msg err" role="alert">{err}</div>
    </form>
  );
}

// „Powiadom mnie o starcie pre-orderu”.
export function NotifyForm({ source = 'sklep' }: { source?: string }) {
  const [st, setSt] = useState<{ busy: boolean; ok: boolean; err: string }>({ busy: false, ok: false, err: '' });
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSt({ busy: true, ok: false, err: '' });
    const data = Object.fromEntries(new FormData(e.currentTarget).entries());
    try {
      const r = await fetch('/api/powiadom', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...data, source }) });
      const j = await r.json();
      if (!r.ok || !j.ok) throw new Error(j.message || 'Nie udało się zapisać. Spróbuj ponownie.');
      setSt({ busy: false, ok: true, err: '' });
    } catch (er) {
      setSt({ busy: false, ok: false, err: er instanceof Error ? er.message : 'Błąd.' });
    }
  };
  if (st.ok) return <div className="notice ok" role="status"><b>Jesteś na liście.</b> <span className="muted">Napiszemy, gdy tylko ruszy pre-order.</span></div>;
  return (
    <form className="form" onSubmit={submit}>
      <input className="hp" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
        <input className="inp" name="email" type="email" required placeholder="Twój adres e-mail" aria-label="Adres e-mail" style={{ flex: '1 1 220px', borderRadius: 999 }} />
        <button className="btn btn-primary" disabled={st.busy}>{st.busy ? '…' : 'Powiadom mnie'}</button>
      </div>
      <label className="check"><input type="checkbox" name="consent" required /><span>Zgadzam się na otrzymanie jednej wiadomości o starcie sprzedaży. <a href="/polityka-prywatnosci" style={{ textDecoration: 'underline' }}>Polityka prywatności</a>.</span></label>
      <div className="msg err" role="alert">{st.err}</div>
    </form>
  );
}
