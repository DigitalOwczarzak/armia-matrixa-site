'use client';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Icon } from '@/components/Icons';
import { COLLAB_TYPES, CONTACT_TOPICS, TRAINING_FORMS } from '@/content/site';

type Kind = 'kontakt' | 'wspolpraca' | 'trening';

function Done({ title, text }: { title: string; text: string }) {
  return (
    <div className="glass fdone" role="status">
      <span className="sq"><Icon n="check" size={26} /></span>
      <h3 className="h3">{title}</h3>
      <p className="muted">{text}</p>
    </div>
  );
}

type Opt = string;
type Field =
  | { t: 'chips'; name: string; label: string; options: Opt[]; multi?: boolean; required?: boolean; when?: (v: V) => boolean; hint?: string }
  | { t: 'text' | 'email' | 'tel'; name: string; label: string; required?: boolean; max?: number; placeholder?: string; when?: (v: V) => boolean; auto?: string }
  | { t: 'area'; name: string; label: string; required?: boolean; min?: number; placeholder?: string; when?: (v: V) => boolean };
type V = Record<string, string>;
type Step = { short: string; title: string; sub: string; fields: Field[] };

const has = (v: V, k: string, x: string) => (v[k] || '').split(', ').includes(x);

function Wizard({ kind, steps, doneTitle, doneText, submitLabel, initial }: { initial?: V; kind: Kind; steps: Step[]; doneTitle: string; doneText: string; submitLabel: string }) {
  const [v, setV] = useState<V>(initial ?? {});
  const [step, setStep] = useState(0);
  const [consent, setConsent] = useState(false);
  const [hp, setHp] = useState('');
  const [st, setSt] = useState({ busy: false, ok: false, err: '' });
  const last = step === steps.length - 1;
  const set = (k: string, val: string) => setV((o) => ({ ...o, [k]: val }));
  const toggle = (f: Extract<Field, { t: 'chips' }>, o: string) => {
    if (!f.multi) return set(f.name, v[f.name] === o ? '' : o);
    const cur = (v[f.name] || '').split(', ').filter(Boolean);
    set(f.name, (cur.includes(o) ? cur.filter((x) => x !== o) : [...cur, o]).join(', '));
  };
  const visible = (f: Field) => !f.when || f.when(v);
  const missing = () => {
    for (const f of steps[step].fields) {
      if (!visible(f) || !('required' in f) || !f.required) continue;
      const val = (v[f.name] || '').trim();
      if (!val) return `Uzupełnij: ${f.label.toLowerCase()}.`;
      if (f.t === 'area' && val.length < (f.min ?? 10)) return `Napisz kilka słów więcej (min. ${f.min ?? 10} znaków).`;
      if (f.t === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(val)) return 'Podaj poprawny adres e-mail.';
    }
    return '';
  };
  // Po każdej zmianie kroku wracamy na górę formularza (pod przyklejone menu).
  const root = useRef<HTMLFormElement>(null);
  const first = useRef(true);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    const el = root.current; if (!el) return;
    const top = el.getBoundingClientRect().top + scrollY - 112;
    scrollTo({ top, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    el.querySelector<HTMLElement>('.fw-h h3')?.focus({ preventScroll: true });
  }, [step]);
  const next = () => { const m = missing(); if (m) return setSt({ ...st, err: m }); setSt({ ...st, err: '' }); setStep(step + 1); };
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!last) return next();
    const m = missing(); if (m) return setSt({ ...st, err: m });
    if (!consent) return setSt({ ...st, err: 'Zaznacz zgodę na przetwarzanie danych.' });
    setSt({ busy: true, ok: false, err: '' });
    const body: V = {}; for (const s of steps) for (const f of s.fields) if (visible(f) && v[f.name]) body[f.name] = v[f.name];
    try {
      const r = await fetch('/api/formularz', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ kind, ...body, consent: true, website: hp }) });
      const j = await r.json();
      if (!r.ok || !j.ok) throw new Error(j.error === 'rate' ? 'Za dużo prób. Spróbuj za kilka minut.' : j.message || 'Nie udało się wysłać. Sprawdź pola i spróbuj ponownie.');
      setSt({ busy: false, ok: true, err: '' });
    } catch (er) { setSt({ busy: false, ok: false, err: er instanceof Error ? er.message : 'Błąd wysyłki.' }); }
  };
  if (st.ok) return <Done title={doneTitle} text={doneText} />;
  const cur = steps[step];
  const chosen = steps.slice(0, -1).flatMap((s) => s.fields).filter((f) => f.t === 'chips' && visible(f) && v[f.name]);
  return (
    <form className="glass fw" ref={root} id={'wiz-' + kind} onSubmit={submit} noValidate>
      <input className="hp" tabIndex={-1} autoComplete="off" aria-hidden="true" value={hp} onChange={(e) => setHp(e.target.value)} />
      <ol className="fw-steps" aria-label="Kroki formularza">
        {steps.map((s, i) => (
          <li key={s.title} className={i === step ? 'cur' : i < step ? 'done' : ''} aria-current={i === step ? 'step' : undefined}>
            <button type="button" disabled={i >= step} onClick={() => { setSt({ ...st, err: '' }); setStep(i); }}><i>{i < step ? <Icon n="check" size={16} /> : i + 1}</i><span>{s.short}</span></button>
          </li>
        ))}
      </ol>
      <div className="fw-main" key={step}>
        <div className="fw-h"><h3 className="h3" tabIndex={-1}>{cur.title}</h3><p>{cur.sub}</p></div>
        <div className="fw-fields">
          {cur.fields.filter(visible).map((f) => {
            const id = `${kind}-${f.name}`;
            const opt = !('required' in f && f.required);
            const lab = <>{f.label}{opt && <em>opcjonalnie</em>}</>;
            if (f.t === 'chips') return (
              <fieldset className="fset" key={f.name}><legend>{lab}</legend>{f.multi && <p className="fhint">Możesz wybrać kilka odpowiedzi.</p>}
                <div className={'opts' + (f.options.some((o) => o.length > 22) ? ' wide' : '')}>{f.options.map((o) => { const on = has(v, f.name, o); return <button type="button" key={o} className={'opt' + (on ? ' on' : '') + (f.multi ? ' multi' : '')} role={f.multi ? 'checkbox' : 'radio'} aria-checked={on} onClick={() => toggle(f, o)}><i>{on && <Icon n="check" size={13} />}</i>{o}</button>; })}</div></fieldset>
            );
            if (f.t === 'area') return <div className="field full" key={f.name}><label htmlFor={id}>{lab}</label><textarea id={id} rows={5} value={v[f.name] || ''} onChange={(e) => set(f.name, e.target.value)} maxLength={4000} placeholder={f.placeholder} /></div>;
            return <div className="field" key={f.name}><label htmlFor={id}>{lab}</label><input id={id} type={f.t} value={v[f.name] || ''} onChange={(e) => set(f.name, e.target.value)} maxLength={f.max ?? 200} placeholder={f.placeholder} autoComplete={f.auto} /></div>;
          })}
          {last && chosen.length > 0 && <div className="fsum"><b>Podsumowanie</b><dl>{chosen.map((f) => <div key={f.name}><dt>{f.label}</dt><dd>{v[f.name]}</dd></div>)}</dl></div>}
          {last && <label className="check full"><input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} /><span>Zgadzam się na przetwarzanie moich danych w celu odpowiedzi na zgłoszenie. Szczegóły: <a href="/polityka-prywatnosci" target="_blank">polityka prywatności</a>.</span></label>}
        </div>
        {st.err && <div className="notice err" role="alert">{st.err}</div>}
        <div className="fw-nav">
          {step > 0 && <button type="button" className="btn" onClick={() => { setSt({ ...st, err: '' }); setStep(step - 1); }}><Icon n="left" size={15} />Wstecz</button>}
          {last ? <button className="btn btn-primary" disabled={st.busy}>{st.busy ? 'Wysyłam…' : submitLabel}</button> : <button type="button" className="btn btn-primary" onClick={next}>Dalej<Icon n="right" size={15} /></button>}
          <small>Krok {step + 1} z {steps.length}</small>
        </div>
      </div>
    </form>
  );
}

const PREF = ['E-mail', 'Telefon', 'Instagram (DM)'];

export function ContactForm({ defaultTopic = '' }: { defaultTopic?: string }) {
  const steps: Step[] = [
    { short: 'Temat', title: 'Czego dotyczy wiadomość?', sub: 'Wybierz temat, dzięki temu trafi do właściwej osoby i dostaniesz konkretną odpowiedź.', fields: [
      { t: 'chips', name: 'topic', label: 'Temat', options: CONTACT_TOPICS, required: true },
      { t: 'text', name: 'order', label: 'Numer zamówienia', placeholder: 'AM-1001', max: 40, required: true, when: (v) => v.topic === 'Zamówienia' },
      { t: 'text', name: 'media', label: 'Redakcja / medium', placeholder: 'np. nazwa portalu, kanału, programu', required: true, when: (v) => v.topic === 'Media' },
      { t: 'text', name: 'deadline', label: 'Termin / deadline', placeholder: 'np. do piątku', when: (v) => v.topic === 'Media' },
    ] },
    { short: 'Wiadomość', title: 'Twoja wiadomość', sub: 'Napisz, w czym mogę pomóc. Im więcej szczegółów, tym szybciej wrócę z konkretną odpowiedzią.', fields: [
      { t: 'area', name: 'message', label: 'Wiadomość', required: true, min: 10 },
      { t: 'chips', name: 'pref', label: 'Jak mam się z Tobą skontaktować?', options: PREF },
    ] },
    { short: 'Kontakt', title: 'Twoje dane', sub: 'Tylko tyle, ile potrzeba, żeby odpisać.', fields: [
      { t: 'text', name: 'name', label: 'Imię / nazwa', required: true, max: 120, auto: 'name' },
      { t: 'email', name: 'email', label: 'Adres e-mail', required: true, max: 160, auto: 'email' },
      { t: 'tel', name: 'phone', label: 'Telefon', max: 40, auto: 'tel', required: false, when: (v) => has(v, 'pref', 'Telefon') },
      { t: 'text', name: 'instagram', label: 'Twój profil na Instagramie', max: 80, placeholder: '@twojprofil', when: (v) => has(v, 'pref', 'Instagram (DM)') },
    ] },
  ];
  return <Wizard kind="kontakt" initial={defaultTopic ? { topic: defaultTopic } : undefined} steps={steps} submitLabel="Wyślij wiadomość" doneTitle="Dziękuję za kontakt!" doneText="Twoja wiadomość została wysłana, a na Twój adres wysłaliśmy potwierdzenie. Wrócę do Ciebie tak szybko, jak będzie to możliwe." />;
}

export function CollabForm() {
  const steps: Step[] = [
    { short: 'Współpraca', title: 'Jaką współpracę widzisz?', sub: 'Zaznacz wszystko, co Cię interesuje. Szczegóły dopracujemy w rozmowie.', fields: [
      { t: 'chips', name: 'type', label: 'Rodzaj współpracy', options: COLLAB_TYPES, multi: true, required: true },
      { t: 'chips', name: 'goal', label: 'Jaki jest Twój cel?', options: ['Zasięg i widoczność marki', 'Sprzedaż', 'Wizerunek i zaufanie', 'Content i materiały video', 'Wydarzenie / gala', 'Długofalowe partnerstwo'], multi: true },
    ] },
    { short: 'Firma', title: 'Kim jesteście?', sub: 'Kilka informacji o marce, żebym mógł się przygotować do rozmowy.', fields: [
      { t: 'text', name: 'company', label: 'Firma / marka', required: true, max: 160 },
      { t: 'text', name: 'link', label: 'Strona / Instagram / TikTok', max: 200, placeholder: 'https://' },
      { t: 'chips', name: 'budget', label: 'Orientacyjny budżet', options: ['Do 5 tys. zł', '5–20 tys. zł', '20–50 tys. zł', 'Powyżej 50 tys. zł', 'Barter / produkty', 'Do ustalenia'] },
      { t: 'chips', name: 'when', label: 'Kiedy chcecie ruszyć?', options: ['Od zaraz', 'W ciągu miesiąca', 'W ciągu kwartału', 'Jeszcze nie wiem'] },
    ] },
    { short: 'Opis i kontakt', title: 'Opis i kontakt', sub: 'Opowiedz o pomyśle. Konkrety na początku skracają drogę do decyzji.', fields: [
      { t: 'area', name: 'message', label: 'Opis projektu / oferty', required: true, min: 20, placeholder: 'Co proponujecie, czego oczekujecie i co możemy zrobić razem?' },
      { t: 'text', name: 'name', label: 'Imię i nazwisko (osoba kontaktowa)', required: true, max: 120, auto: 'name' },
      { t: 'email', name: 'email', label: 'Adres e-mail', required: true, max: 160, auto: 'email' },
      { t: 'tel', name: 'phone', label: 'Telefon', max: 40, auto: 'tel' },
    ] },
  ];
  return <Wizard kind="wspolpraca" steps={steps} submitLabel="Wyślij zgłoszenie" doneTitle="Zgłoszenie wysłane" doneText="Dziękuję za kontakt. Zapoznam się z propozycją i wrócę do Ciebie w sprawie dalszych kroków. Potwierdzenie znajdziesz w skrzynce e-mail." />;
}

export function TrainingForm() {
  const steps: Step[] = [
    { short: 'Trening', title: 'Jak chcesz trenować?', sub: 'Wybierz formę, poziom i cel. Na tej podstawie dobiorę plan.', fields: [
      { t: 'chips', name: 'form', label: 'Forma treningu', options: TRAINING_FORMS, required: true },
      { t: 'chips', name: 'level', label: 'Poziom zaawansowania', options: ['Początkujący', 'Średnio-zaawansowany', 'Zaawansowany'], required: true },
      { t: 'chips', name: 'goal', label: 'Cel', options: ['Kondycja i zdrowie', 'Redukcja wagi', 'Technika boksu / kickboxingu', 'Sparingi', 'Start w zawodach / na gali', 'Samoobrona', 'Przygotowanie mentalne'], multi: true, required: true },
    ] },
    { short: 'Termin i miejsce', title: 'Kiedy i gdzie?', sub: 'Dopasujemy trening do Twojego grafiku.', fields: [
      { t: 'text', name: 'city', label: 'Miasto', required: true, max: 80, auto: 'address-level2' },
      { t: 'chips', name: 'freq', label: 'Ile razy w tygodniu?', options: ['1×', '2×', '3×', '4× i więcej'] },
      { t: 'chips', name: 'avail', label: 'Kiedy możesz trenować?', options: ['Dni powszednie, rano', 'Dni powszednie, popołudnie', 'Dni powszednie, wieczór', 'Weekend'], multi: true },
      { t: 'chips', name: 'exp', label: 'Doświadczenie w sportach walki', options: ['Brak', 'Do 1 roku', '1–3 lata', 'Powyżej 3 lat'] },
    ] },
    { short: 'O Tobie', title: 'Opowiedz o sobie', sub: 'Kontuzje i ograniczenia są ważne dla bezpieczeństwa treningu.', fields: [
      { t: 'area', name: 'message', label: 'Kilka słów o sobie i celu', required: true, min: 10 },
      { t: 'area', name: 'health', label: 'Kontuzje / ograniczenia zdrowotne' },
      { t: 'text', name: 'name', label: 'Imię i nazwisko', required: true, max: 120, auto: 'name' },
      { t: 'email', name: 'email', label: 'Adres e-mail', required: true, max: 160, auto: 'email' },
      { t: 'tel', name: 'phone', label: 'Telefon', required: true, max: 40, auto: 'tel' },
    ] },
  ];
  return <Wizard kind="trening" steps={steps} submitLabel="Wyślij zgłoszenie" doneTitle="Dziękuję za zgłoszenie!" doneText="Twoje zgłoszenie dotarło. Skontaktuję się z Tobą w sprawie terminu i kolejnych kroków. Potwierdzenie wysłaliśmy na Twój e-mail." />;
}

// Zapis e-mail: start pre-orderu albo premiera strony.
export function NotifyForm({ source = 'sklep', button = 'Powiadom mnie', consentText = 'Zgadzam się na e-mail o starcie sprzedaży.', okText = 'Napiszemy, gdy tylko ruszy sprzedaż.' }: { source?: string; button?: string; consentText?: string; okText?: string }) {
  const [st, setSt] = useState<{ busy: boolean; ok: boolean; err: string }>({ busy: false, ok: false, err: '' });
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget).entries());
    setSt({ busy: true, ok: false, err: '' });
    try {
      const r = await fetch('/api/powiadom', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...data, source }) });
      const j = await r.json();
      if (!r.ok || !j.ok) throw new Error(j.message || 'Nie udało się zapisać. Spróbuj ponownie.');
      setSt({ busy: false, ok: true, err: '' });
    } catch (er) {
      setSt({ busy: false, ok: false, err: er instanceof Error ? er.message : 'Błąd.' });
    }
  };
  if (st.ok) return <div className="notice ok nl-ok" role="status"><Icon n="check" size={20} /><span><b>Jesteś na liście.</b> {okText}</span></div>;
  return (
    <form className="nl" onSubmit={submit}>
      <input className="hp" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      <div className="nl-row">
        <input className="inp" name="email" type="email" required placeholder="Twój adres e-mail" aria-label="Adres e-mail" autoComplete="email" />
        <button className="btn btn-primary" disabled={st.busy}>{st.busy ? 'Zapisuję…' : button}</button>
      </div>
      <label className="check"><input type="checkbox" name="consent" required /><span>{consentText} <a href="/polityka-prywatnosci" target="_blank">Polityka prywatności</a>.</span></label>
      {st.err && <div className="notice err" role="alert">{st.err}</div>}
    </form>
  );
}
