'use client';
// LOGOWANIE V1 · GLASS PORTAL: szklany panel ze ściętymi rogami (prawy górny i lewy dolny) i dwoma
// szklanymi łącznikami w tych rogach. Po kliknięciu „Załóż konto” / „Zaloguj się” treść się rozmywa,
// łączniki zjeżdżają do środka i składają w znak, pierścień pulsuje, a potem wszystko wraca z nowym
// formularzem. Wokół ramki krąży niebieskie światło. Czysty CSS + React, bez bibliotek animacji.
import React, { type ReactNode } from 'react';
import Link from 'next/link';
import { Icon } from '@/components/Icons';
import { useRouter } from 'next/navigation';
import './glass-portal.css';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const post = async (url: string, data: unknown) => {
  const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) }).catch(() => null);
  if (!r) throw new Error('Brak połączenia. Spróbuj ponownie.');
  const j = await r.json().catch(() => ({}));
  if (!r.ok || j.ok === false) throw new Error(j.message || (r.status === 429 ? 'Zbyt wiele prób. Spróbuj za kilkanaście minut.' : 'Nie udało się. Spróbuj ponownie.'));
  return j;
};
type Mode = 'login' | 'register' | 'forgot' | 'code' | 'done';
type Geo = { C: number; card: string; mLine: string; mGlow: string; tr: string; bl: string; trC: number[]; blC: number[]; k: number };
type Vars = React.CSSProperties;
const S2 = Math.SQRT2;

// Geometria panelu (px).
const R = 22;   // zaokrąglenie zwykłych rogów
const RJ = 12;  // zaokrąglenie załamań przy ścięciu
const GAP = 7;  // odstęp łącznika od ścięcia

// Wielokąt z zaokrąglonymi narożnikami: punkty [x, y, promień], kolejność zgodna z ruchem wskazówek zegara.
function roundPoly(pts: number[][]) {
  let d = '';
  for (let i = 0; i < pts.length; i++) {
    const [px, py, r] = pts[i];
    const [ax, ay] = pts[(i - 1 + pts.length) % pts.length];
    const [bx, by] = pts[(i + 1) % pts.length];
    let v1x = ax - px, v1y = ay - py, v2x = bx - px, v2y = by - py;
    const l1 = Math.hypot(v1x, v1y), l2 = Math.hypot(v2x, v2y);
    v1x /= l1; v1y /= l1; v2x /= l2; v2y /= l2;
    const th = Math.acos(Math.max(-1, Math.min(1, v1x * v2x + v1y * v2y)));
    const t = Math.min(r / Math.tan(th / 2), l1 / 2, l2 / 2);
    const rr = t * Math.tan(th / 2);
    const f = (n: number) => Math.round(n * 100) / 100;
    d += (i ? 'L' : 'M') + f(px + v1x * t) + ' ' + f(py + v1y * t);
    d += 'A' + f(rr) + ' ' + f(rr) + ' 0 0 1 ' + f(px + v2x * t) + ' ' + f(py + v2y * t);
  }
  return d + 'Z';
}

const I: Record<string, ReactNode> = {
  mail: <><rect x="3" y="5" width="18" height="14" rx="2.5" /><path d="M3.5 7l8.5 6 8.5-6" /></>,
  lock: <><rect x="4.5" y="10.5" width="15" height="10" rx="2.5" /><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" /></>,
  user: <><circle cx="12" cy="8" r="4" /><path d="M4 20.5c1.4-3.8 4.4-5.5 8-5.5s6.6 1.7 8 5.5" /></>,
  eye: <><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" /></>,
  eyeOff: <><path d="M3 3l18 18M10.6 5.2A10.6 10.6 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3.2 4M6.4 6.5A17 17 0 0 0 2 12s3.6 7 10 7a10 10 0 0 0 4-.8" /><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" /></>,
  arrow: <path d="M5 12h14M13 6l6 6-6 6" />,
  check: <path d="M5 12.5l4.5 4.5L19 7.5" />,
};
const Ico = ({ d, size = 18, w = 1.8 }: { d: string; size?: number; w?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{I[d]}</svg>
);
const Google = () => (
  <svg width="16" height="16" viewBox="0 0 48 48" aria-hidden="true">
    <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.5 17.7 9.5 24 9.5z" />
    <path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.5 5.8c4.4-4.1 7.1-10.1 7.1-17.5z" />
    <path fill="#FBBC05" d="M10.5 28.7a14.5 14.5 0 0 1 0-9.4l-7.9-6.1a24 24 0 0 0 0 21.6l7.9-6.1z" />
    <path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.5-5.8c-2.1 1.4-4.8 2.3-8.4 2.3-6.3 0-11.6-4-13.5-9.8l-7.9 6.1C6.5 42.6 14.6 48 24 48z" />
  </svg>
);
// Dźwięk portalu: miękki „szum” przy rozmyciu i krótki, szklany akord przy złożeniu znaku.
let actx: AudioContext | null = null;
function sfx(kind: string) {
  try {
    const ac = actx ??= new AudioContext();
    if (ac.state === 'suspended') ac.resume();
    if (ac.state !== 'running') return;
    const t = ac.currentTime + 0.01;
    const out = ac.createGain(); out.gain.value = 0.8; out.connect(ac.destination);
    if (kind === 'whoosh' || kind === 'back') {
      const dur = kind === 'whoosh' ? 0.55 : 0.45;
      const b = ac.createBuffer(1, Math.ceil(ac.sampleRate * dur), ac.sampleRate);
      const d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      const n = ac.createBufferSource(); n.buffer = b;
      const bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 1.1;
      const [f0, f1] = kind === 'whoosh' ? [380, 2600] : [2200, 500];
      bp.frequency.setValueAtTime(f0, t); bp.frequency.exponentialRampToValueAtTime(f1, t + dur);
      const g = ac.createGain();
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(kind === 'whoosh' ? 0.22 : 0.14, t + dur * 0.4); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      n.connect(bp); bp.connect(g); g.connect(out); n.start(t);
    } else if (kind === 'swirl') {
      const dur = 0.62;
      const b = ac.createBuffer(1, Math.ceil(ac.sampleRate * dur), ac.sampleRate);
      const d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      const n = ac.createBufferSource(); n.buffer = b;
      const bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 4;
      bp.frequency.setValueAtTime(500, t); bp.frequency.exponentialRampToValueAtTime(3200, t + dur);
      const g = ac.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.2, t + dur * 0.8); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      n.connect(bp); bp.connect(g); g.connect(out); n.start(t);
      const o = ac.createOscillator(), og = ac.createGain();
      o.type = 'triangle'; o.frequency.setValueAtTime(220, t); o.frequency.exponentialRampToValueAtTime(880, t + dur);
      og.gain.setValueAtTime(0.0001, t); og.gain.linearRampToValueAtTime(0.05, t + dur * 0.85); og.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(og); og.connect(out); o.start(t); o.stop(t + dur + 0.05);
    } else {
      [[660, 0.1], [990, 0.07], [1320, 0.05]].forEach(([f, v], i) => {
        const o = ac.createOscillator(), g = ac.createGain();
        o.type = 'sine'; o.frequency.value = f;
        g.gain.setValueAtTime(0.0001, t + i * 0.025); g.gain.linearRampToValueAtTime(v, t + i * 0.025 + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.9);
        o.connect(g); g.connect(out); o.start(t + i * 0.025); o.stop(t + 1);
      });
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = 'sine'; o.frequency.setValueAtTime(120, t); o.frequency.exponentialRampToValueAtTime(48, t + 0.25);
      g.gain.setValueAtTime(0.32, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
      o.connect(g); g.connect(out); o.start(t); o.stop(t + 0.32);
    }
  } catch { /* dźwięk jest dodatkiem */ }
}

// Choreografia przejścia (ms od kliknięcia).
const T = { center: 110, join: 600, spin: 760, sep: 1400, end: 2050 };

type Props = { kind: 'customer' | 'admin'; gate?: string; demo?: boolean; google?: boolean; start?: Mode; notice?: { kind: 'ok' | 'err'; text: string } | null };

export function GlassPortalLogin({ kind, gate, demo = false, google = false, start = 'login', notice }: Props) {
  const admin = kind === 'admin';
  const router = useRouter();
  const [info, setInfo] = React.useState(notice?.kind === 'ok' ? notice.text : '');
  const [step, setStep] = React.useState<'totp' | 'enroll'>('totp');
  const [enroll, setEnroll] = React.useState<{ qr: string; secret: string } | null>(null);
  const [code, setCode] = React.useState('');
  const [fEmail, setFEmail] = React.useState('');
  const [mode, setMode] = React.useState<Mode>(start);      // login | register | done
  const [stage, setStage] = React.useState('idle');     // idle | out | center | join | back
  const [ring, setRing] = React.useState(0);
  const [size, setSize] = React.useState<{ w: number; h: number } | null>(null);
  const [busy, setBusy] = React.useState(false);
  const [err, setErr] = React.useState(notice?.kind === 'err' ? notice.text : '');
  const [shake, setShake] = React.useState(0);
  const [doneMsg, setDoneMsg] = React.useState(['', '']);
  const [f, setF] = React.useState({ email: '', pwd: '', remember: true, name: '', rEmail: '', rPwd: '', rPwd2: '', terms: false, marketing: false });
  const [show, setShow] = React.useState({ a: false, b: false, c: false });
  const card = React.useRef<HTMLElement>(null);
  const timers = React.useRef<ReturnType<typeof setTimeout>[]>([]);
  const moving = React.useRef(false);
  const reduce = React.useRef(false);

  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement>) => { const v = e.target.type === 'checkbox' ? e.target.checked : e.target.value; setF((s) => ({ ...s, [k]: v })); };

  React.useEffect(() => {
    const el = card.current; if (!el) return undefined;
    const ro = new ResizeObserver(() => setSize({ w: el.offsetWidth, h: el.offsetHeight }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  React.useEffect(() => () => { timers.current.forEach(clearTimeout); }, []);

  // Przejście portalu: rozmycie treści → łączniki do środka → znak + pierścień → powrót z nową treścią.
  const portal = React.useCallback((to: Mode) => {
    if (moving.current) return;
    setErr(''); setInfo('');
    if (reduce.current) { setMode(to); return; }
    moving.current = true;
    timers.current.forEach(clearTimeout);
    const at = (ms: number, fn: () => void) => timers.current.push(setTimeout(fn, ms));
    setStage('out'); sfx('whoosh');
    at(T.center, () => setStage('center'));
    at(T.join, () => setStage('join'));
    at(T.spin, () => { setStage('spin'); sfx('swirl'); });
    at(T.sep, () => { setMode(to); setStage('back'); setRing((r) => r + 1); sfx('chime'); });
    at(T.end, () => { setStage('idle'); moving.current = false; });
  }, []);

  React.useEffect(() => {
    reduce.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }, []);

  const fail = (m: string) => { setErr(m); setShake((s) => s + 1); };

  const enter = () => {
    setDoneMsg(['Zalogowano', 'Za chwilę przeniesiemy Cię do panelu.']);
    portal('done');
    const nx = new URLSearchParams(location.search).get('next');
    setTimeout(() => { if (!admin && nx && /^\/[a-z0-9\-/]*$/i.test(nx)) router.push(nx); else router.refresh(); }, reduce.current ? 200 : 1500);
  };
  const run = async (fn: () => Promise<void>) => {
    if (busy || moving.current) return;
    setErr(''); setInfo(''); setBusy(true);
    try { await fn(); } catch (x) { fail(x instanceof Error ? x.message : 'Coś poszło nie tak.'); }
    setBusy(false);
  };

  // W trybie demo puste pola wystarczą: serwer sam sprawdza, czy demo jest włączone.
  function login(e: React.FormEvent) {
    e.preventDefault();
    const email = f.email.trim();
    if (demo && !email && !f.pwd) return run(async () => { await post('/api/auth/demo', { kind, gate }); enter(); });
    if (!EMAIL.test(email)) return fail('Wpisz poprawny adres e-mail.');
    if (!f.pwd) return fail('Wpisz hasło.');
    return run(async () => {
      if (!admin) { await post('/api/auth/login', { email, password: f.pwd, remember: f.remember }); return enter(); }
      const j = await post('/api/admin/login', { email, password: f.pwd, gate });
      if (j.step === 'done') return enter();
      if (j.step === 'enroll') setEnroll(await fetch('/api/admin/enroll').then((r) => r.json()));
      setStep(j.step); portal('code');
    });
  }
  function verify(e: React.FormEvent) {
    e.preventDefault();
    return run(async () => { await post(step === 'totp' ? '/api/admin/totp' : '/api/admin/enroll', { code }); enter(); });
  }
  function forgot(e: React.FormEvent) {
    e.preventDefault();
    if (!EMAIL.test(fEmail.trim())) return fail('Wpisz poprawny adres e-mail.');
    return run(async () => {
      await post('/api/auth/reset', { email: fEmail.trim() });
      setDoneMsg(['Sprawdź skrzynkę', 'Jeśli konto istnieje, wysłaliśmy link do ustawienia nowego hasła.']); portal('done');
    });
  }
  function register(e: React.FormEvent) {
    e.preventDefault();
    if (f.name.trim().length < 2) return fail('Wpisz imię i nazwisko.');
    if (!EMAIL.test(f.rEmail.trim())) return fail('Wpisz poprawny adres e-mail.');
    if (f.rPwd.length < 10) return fail('Hasło musi mieć co najmniej 10 znaków.');
    if (f.rPwd !== f.rPwd2) return fail('Hasła nie są takie same.');
    if (!f.terms) return fail('Zaakceptuj regulamin i politykę prywatności.');
    return run(async () => {
      const j = await post('/api/auth/register', { name: f.name.trim(), email: f.rEmail.trim(), password: f.rPwd, terms: f.terms, marketing: f.marketing });
      setDoneMsg(['Konto utworzone', j.verified ? 'Możesz się teraz zalogować.' : 'Sprawdź skrzynkę i potwierdź adres e-mail.']); portal('done');
    });
  }

  // Ścieżki ramki i łączników liczone z rzeczywistego rozmiaru panelu.
  const geo = React.useMemo<Geo | null>(() => {
    if (!size) return null;
    const { w: W, h: H } = size;
    const C = W < 400 ? 74 : 92;
    const s = GAP * S2;
    const k = (2 * GAP * 0.7 - 4) / (2 * S2); // złączone łączniki zostawiają ok. 4 px szczeliny
    const card = roundPoly([[0, 0, R], [W - C, 0, RJ], [W, C, RJ], [W, H, R], [C, H, RJ], [0, H - C, RJ]]);
    // Maska obwódki (pasek wzdłuż krawędzi) dla krążącego światła; P to zapas na poświatę.
    const P = 14;
    // Poświata bez filtra blur (blur na ruchomym elemencie mocno obciąża GPU): kilka obrysów o malejącej przezroczystości.
    const mask = (strokes: number[][]) => 'url("data:image/svg+xml,' + encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='${W + 2 * P}' height='${H + 2 * P}' viewBox='${-P} ${-P} ${W + 2 * P} ${H + 2 * P}'>${strokes.map(([w, o]) => `<path d='${card}' fill='none' stroke='#fff' stroke-opacity='${o}' stroke-width='${w}' stroke-linejoin='round'/>`).join('')}</svg>`) + '")';
    return {
      C, card, mLine: mask([[2.4, 1]]), mGlow: mask([[18, 0.07], [13, 0.1], [9, 0.16], [5, 0.26]]),
      tr: roundPoly([[s, 0, 5], [C, 0, 15], [C, C - s, 5]]),
      bl: roundPoly([[0, s, 5], [C - s, C, 5], [0, C, 15]]),
      trC: [C / 2 - W / 2, H / 2 - C / 2], blC: [W / 2 - C / 2, C / 2 - H / 2], k,
    };
  }, [size]);

  const tabT = (which: string) => {
    // Ta sama lista funkcji w każdym etapie, żeby przeglądarka płynnie ją interpolowała.
    // Obrót wokół środka panelu: przesunięcie do środka → obrót → domknięcie szczeliny → skala.
    const tf = (x: number, y: number, a: number, j: number, sc: number) => `translate(${x}px, ${y}px) rotate(${a}deg) translate(${which === 'tr' ? -j : j}px, ${which === 'tr' ? j : -j}px) scale(${sc})`;
    if (!geo || stage === 'idle' || stage === 'out') return tf(0, 0, 0, 0, 1);
    if (stage === 'back') return tf(0, 0, 360, 0, 1);
    const [x, y] = which === 'tr' ? geo.trC : geo.blC;
    if (stage === 'center') return tf(x, y, 0, 0, 0.7);
    if (stage === 'join') return tf(x, y, 0, geo.k, 0.7);
    return tf(x, y, 360, geo.k, 0.7);
  };

  const mailA = (n: string) => ({ type: 'email', autoComplete: 'email', name: n });
  const pwdA = (n: string, vis: boolean, ac: string) => ({ type: vis ? 'text' : 'password', autoComplete: ac, name: n });
  const textA = (n: string, ac: string) => ({ type: 'text', autoComplete: ac, name: n });
  const eye = (key: 'a' | 'b' | 'c') => (
    <button type="button" className="gp-eye" onClick={() => setShow((s) => ({ ...s, [key]: !s[key] }))} aria-label={show[key] ? 'Ukryj hasło' : 'Pokaż hasło'}><Ico d={show[key] ? 'eyeOff' : 'eye'} size={16} /></button>
  );
  const pane = (m: Mode) => ({ className: 'gp-pane' + (mode === m ? ' on' : ''), 'aria-hidden': mode !== m, inert: mode !== m });
  const lit = stage === 'out' || stage === 'center' || stage === 'join' || stage === 'spin';
  const socials = (label: string) => (
    <>
      <div className="gp-or"><span>{label}</span></div>
      <button type="button" className="gp-sbtn gp-sbtn-1" onClick={() => {
        if (google) location.assign('/api/auth/google');
        else fail('Logowanie przez Google włączymy po podpięciu kluczy Google. Użyj na razie e-maila.');
      }}><Google />Kontynuuj z Google</button>
    </>
  );
  // Szkło reaguje na kursor: panel płynnie podąża za myszką o kilka pikseli (rAF, bez przeliczania stylów
  // całego drzewa), a odblask jest przesuwany bezpośrednio. Przesunięcie jest całkowite, więc tekst zostaje ostry.
  const tilt = React.useRef<HTMLDivElement>(null);
  const spec = React.useRef<HTMLElement>(null);
  const aim = React.useRef({ x: 0, y: 0 });
  const pos = React.useRef({ x: 0, y: 0 });
  const raf = React.useRef(0);
  const glide = React.useCallback(() => {
    const el = tilt.current; if (!el) { raf.current = 0; return; }
    const a = aim.current, c = pos.current;
    c.x += (a.x - c.x) * 0.16; c.y += (a.y - c.y) * 0.16;
    const moving = Math.abs(c.x) > 0.002 || Math.abs(c.y) > 0.002;
    el.style.transform = moving ? `rotateX(${(-c.y * 14).toFixed(2)}deg) rotateY(${(c.x * 16).toFixed(2)}deg) translate3d(${(c.x * 10).toFixed(1)}px, ${(c.y * 10).toFixed(1)}px, 0)` : '';
    raf.current = Math.abs(a.x - c.x) > 0.004 || Math.abs(a.y - c.y) > 0.004 ? requestAnimationFrame(glide) : 0;
  }, []);
  React.useEffect(() => () => cancelAnimationFrame(raf.current), []);
  const tiltMove = (e: React.PointerEvent) => {
    const el = tilt.current;
    if (!el || e.pointerType === 'touch' || reduce.current) return;
    const r = el.getBoundingClientRect();
    const x = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)), y = Math.max(0, Math.min(1, (e.clientY - r.top) / r.height));
    aim.current = { x: x - 0.5, y: y - 0.5 };
    if (spec.current) { spec.current.style.setProperty('--mx', (x * 100).toFixed(1) + '%'); spec.current.style.setProperty('--my', (y * 100).toFixed(1) + '%'); }
    el.classList.add('hover');
    if (!raf.current) raf.current = requestAnimationFrame(glide);
  };
  const tiltLeave = () => {
    const el = tilt.current; if (!el) return;
    aim.current = { x: 0, y: 0 }; el.classList.remove('hover');
    if (!raf.current) raf.current = requestAnimationFrame(glide);
  };
  const errBox = err ? <div className="gp-err" role="alert">{err}</div> : info ? <div className="gp-err gp-info" role="status">{info}</div> : null;

  return (
    <div className={'gp gp-' + kind} data-stage={stage}>
      <div className="gp-bg" aria-hidden="true"><video poster="/img/hero-poster.webp" autoPlay muted loop playsInline preload="metadata" disablePictureInPicture><source src="/video/hero.webm" type="video/webm" /><source src="/video/hero.mp4" type="video/mp4" /></video></div>
      <div className="gp-stage">
        <div className="gp-intro">
          <Link href="/" aria-label="ARMIA MATRIXA™ – strona główna"><img className="gp-logo" src="/logos/am-full.webp" alt="ARMIA MATRIXA™" width={705} height={499} /></Link>
          <h2>{admin ? <>Centrum <span>dowodzenia</span></> : <>Twoje miejsce <span>w Armii</span></>}</h2>
          <p>{admin
            ? 'Panel ekipy ARMII MATRIXA™: sprzedaż, zamówienia, klienci, wiadomości i wszystkie treści strony w jednym miejscu. Zmiany widać na stronie od razu.'
            : 'Konto w ARMII MATRIXA™ to Twoje centrum dowodzenia: zamówienia i ich status, wiadomości od ekipy, zapisy na treningi i pierwszeństwo przy każdym dropie.'}</p>
          <ul className="gp-list">
            {(admin
              ? [['chart', 'Statystyki sprzedaży i ruchu na żywo'], ['box', 'Zamówienia, wysyłki i przedsprzedaż'], ['chat', 'Wiadomości, zapisy i klienci'], ['gear', 'Produkty, walki i ustawienia strony']] as const
              : [['box', 'Historia i status zamówień'], ['bolt', 'Pierwszeństwo przy dropach i przedsprzedaży'], ['chat', 'Wiadomości i odpowiedzi od ekipy'], ['glove', 'Zapisy na treningi i wydarzenia']] as const
            ).map(([e, t2]) => <li key={t2}><i aria-hidden="true"><Icon n={e} size={16} /></i>{t2}</li>)}
          </ul>
        </div>
        <div className="gp-tilt" ref={tilt} onPointerMove={tiltMove} onPointerLeave={tiltLeave}>
        <section className="gp-card" ref={card} aria-labelledby="gp-h" style={geo ? ({ '--gp-clip': `path('${geo.card}')` } as Vars) : undefined}>
          <div className="gp-glass" aria-hidden="true"><i className="gp-sheen" /><i className="gp-spec" ref={spec} /></div>

          {geo && size ? (
            <>
              <svg className="gp-frame" width={size.w} height={size.h} viewBox={`0 0 ${size.w} ${size.h}`} aria-hidden="true">
                <defs>
                  <linearGradient id="gpRim" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff" stopOpacity=".6" /><stop offset=".35" stopColor="#fff" stopOpacity=".12" /><stop offset=".7" stopColor="#fff" stopOpacity=".08" /><stop offset="1" stopColor="#9EC9FF" stopOpacity=".5" /></linearGradient>
                </defs>
                <path d={geo.card} className="gp-edge" />
              </svg>
              <div className="gp-orbg" aria-hidden="true"><i className="gp-orb" style={{ '--m': geo.mGlow } as Vars} /></div>
              <i className="gp-orb" style={{ '--m': geo.mLine } as Vars} aria-hidden="true" />
            </>
          ) : null}

          {geo ? (
            <>
              <div className="gp-ring" key={ring} aria-hidden="true">{ring ? <><b /><i /><i /></> : null}</div>
              {(['tr', 'bl'] as const).map((w) => (
                <svg key={w} className={'gp-tab gp-tab-' + w + (lit ? ' lit' : '')} width={geo.C} height={geo.C} viewBox={`0 0 ${geo.C} ${geo.C}`} style={{ transform: tabT(w) }} aria-hidden="true">
                  <defs>
                    <linearGradient id={'gpTab' + w} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#6AB4FF" /><stop offset="1" stopColor="#1245C0" /></linearGradient>
                  </defs>
                  <path d={geo[w]} className="gp-tg" />
                  <path d={geo[w]} className="gp-tl" fill={`url(#gpTab${w})`} />
                  <path d={geo[w]} className="gp-te" />
                </svg>
              ))}
            </>
          ) : null}

          <div className={'gp-content' + (shake ? ' gp-shake' : '')} key={'s' + shake}>
            <form {...pane('login')} onSubmit={login} noValidate>
              <header className="gp-head">
                <h1 id={mode === 'login' ? 'gp-h' : undefined}>{admin ? <>Panel <span>administratora</span></> : <>Witaj <span>ponownie</span></>}</h1>
                <p>{demo ? 'Wersja demo: kliknij „Zaloguj się”, pola możesz zostawić puste' : admin ? 'Dostęp tylko dla ekipy' : 'Wpisz dane, aby wejść na swoje konto'}</p>
              </header>
              <div className="gp-grow" />
              <label className="gp-f"><span>{'Adres e-mail'}</span>
                <div className="gp-in"><Ico d="mail" size={16} /><input {...mailA('email')} placeholder="twoj@email.pl" value={f.email} onChange={set('email')} /></div>
              </label>
              <label className="gp-f"><span>{'Hasło'}</span>
                <div className="gp-in"><Ico d="lock" size={16} /><input {...pwdA('password', show.a, 'current-password')} placeholder="••••••••••" value={f.pwd} onChange={set('pwd')} />{eye('a')}</div>
              </label>
              <div className="gp-row">
                {!admin && <label className="gp-chk"><input type="checkbox" checked={f.remember} onChange={set('remember')} /><i><Ico d="check" size={11} w={3} /></i>{'Zapamiętaj mnie'}</label>}
                {!admin && <button type="button" className="gp-a" onClick={() => portal('forgot')}>Nie pamiętasz hasła?</button>}
              </div>
              {mode === 'login' ? errBox : null}
              <button type="submit" className="gp-btn" disabled={busy}>
                {busy && mode === 'login' ? <><span className="gp-spin" aria-hidden="true" />{'Loguję…'}</> : 'Zaloguj się'}
              </button>
              {!admin && socials('lub')}
              <div className="gp-grow" />
              <p className="gp-foot">{admin ? <Link href="/">Wróć na stronę</Link> : <>Nie masz konta? <button type="button" onClick={() => portal('register')}>Załóż konto</button></>}</p>
            </form>

            {!admin && <form {...pane('register')} onSubmit={register} noValidate>
              <header className="gp-head">
                <h1 id={mode === 'register' ? 'gp-h' : undefined}>{'Załóż '}<span>{'konto'}</span></h1>
                <p>{'Dołącz do #TEAMMATRIX. Hasło: minimum 10 znaków'}</p>
              </header>
              <label className="gp-f"><span>{'Imię i nazwisko'}</span>
                <div className="gp-in"><Ico d="user" size={16} /><input {...textA('name', 'name')} placeholder="Jan Kowalski" value={f.name} onChange={set('name')} /></div>
              </label>
              <label className="gp-f"><span>{'Adres e-mail'}</span>
                <div className="gp-in"><Ico d="mail" size={16} /><input {...mailA('reg-email')} placeholder="twoj@email.pl" value={f.rEmail} onChange={set('rEmail')} /></div>
              </label>
              <div className="gp-two">
                <label className="gp-f"><span>{'Hasło'}</span>
                  <div className="gp-in"><Ico d="lock" size={16} /><input {...pwdA('new-password', show.b, 'new-password')} placeholder="••••••••" value={f.rPwd} onChange={set('rPwd')} />{eye('b')}</div>
                </label>
                <label className="gp-f"><span>{'Powtórz hasło'}</span>
                  <div className="gp-in"><Ico d="lock" size={16} /><input {...pwdA('confirm-password', show.c, 'new-password')} placeholder="••••••••" value={f.rPwd2} onChange={set('rPwd2')} />{eye('c')}</div>
                </label>
              </div>
              <div className="gp-row">
                <label className="gp-chk"><input type="checkbox" checked={f.terms} onChange={set('terms')} /><i><Ico d="check" size={11} w={3} /></i>{'Akceptuję '}<a href="/regulamin" target="_blank">regulamin</a>{' i '}<a href="/polityka-prywatnosci" target="_blank">politykę prywatności</a></label>
              </div>
              <div className="gp-row"><label className="gp-chk"><input type="checkbox" checked={f.marketing} onChange={set('marketing')} /><i><Ico d="check" size={11} w={3} /></i>Chcę dostawać informacje o dropach (opcjonalnie)</label></div>
              {mode === 'register' ? errBox : null}
              <button type="submit" className="gp-btn" disabled={busy}>
                {busy && mode === 'register' ? <><span className="gp-spin" aria-hidden="true" />{'Zakładam…'}</> : 'Załóż konto'}
              </button>
              {socials('lub')}
              <p className="gp-foot">{'Masz już konto? '}<button type="button" onClick={() => portal('login')}>{'Zaloguj się'}</button></p>
            </form>}

            {!admin && <form {...pane('forgot')} onSubmit={forgot} noValidate>
              <header className="gp-head"><h1 id={mode === 'forgot' ? 'gp-h' : undefined}>Nowe <span>hasło</span></h1><p>Podaj e-mail konta. Wyślemy link do ustawienia hasła</p></header>
              <div className="gp-grow" />
              <label className="gp-f"><span>Adres e-mail</span><div className="gp-in"><Ico d="mail" size={16} /><input {...mailA('forgot-email')} placeholder="twoj@email.pl" value={fEmail} onChange={(e) => setFEmail(e.target.value)} /></div></label>
              {mode === 'forgot' ? errBox : null}
              <button type="submit" className="gp-btn" disabled={busy}>{busy ? 'Wysyłam…' : 'Wyślij link'}</button>
              <div className="gp-grow" />
              <p className="gp-foot"><button type="button" onClick={() => portal('login')}>Wróć do logowania</button></p>
            </form>}

            {admin && <form {...pane('code')} onSubmit={verify} noValidate>
              <header className="gp-head"><h1 id={mode === 'code' ? 'gp-h' : undefined}>Kod <span>z aplikacji</span></h1><p>{step === 'enroll' ? 'Zeskanuj kod w Google Authenticator i wpisz 6 cyfr' : 'Wpisz 6 cyfr z aplikacji uwierzytelniającej'}</p></header>
              <div className="gp-grow" />
              {step === 'enroll' && enroll && <div className="gp-qr"><img src={enroll.qr} alt="Kod QR do aplikacji uwierzytelniającej" /><code>{enroll.secret}</code></div>}
              <label className="gp-f"><span>Kod</span><div className="gp-in"><Ico d="lock" size={16} /><input name="code" inputMode="numeric" autoComplete="one-time-code" maxLength={7} value={code} onChange={(e) => setCode(e.target.value)} /></div></label>
              {mode === 'code' ? errBox : null}
              <button type="submit" className="gp-btn" disabled={busy}>{busy ? 'Sprawdzam…' : 'Potwierdź'}</button>
              <div className="gp-grow" />
            </form>}

            <div {...pane('done')} role="status">
              <div className="gp-done">
                <svg viewBox="0 0 52 52" width="72" height="72" aria-hidden="true"><circle className="gp-dr" cx="26" cy="26" r="23" fill="none" strokeWidth="2.5" /><path className="gp-dt" d="M15 27l7 7 15-16" fill="none" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /></svg>
                <h2 id={mode === 'done' ? 'gp-h' : undefined}>{doneMsg[0]}</h2>
                <p>{doneMsg[1]}</p>
                {doneMsg[0] !== 'Zalogowano' && <button type="button" className="gp-btn gp-btn-o" onClick={() => portal('login')}>{'Wróć do logowania'}</button>}
              </div>
            </div>
          </div>
        </section>
        </div>
      </div>
    </div>
  );
}