'use client';
import { useEffect, useRef, useState } from 'react';
import { BrandIcon } from '@/components/BrandIcon';
import { Icon } from '@/components/Icons';

const nf = new Intl.NumberFormat('pl-PL');

/** Licznik, który nalicza się od zera po wejściu w kadr. */
export function CountUp({ to, duration = 1800, suffix = '', prefix = '', compact = false }: { to: number; duration?: number; suffix?: string; prefix?: string; compact?: boolean }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [n, setN] = useState(0);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { setN(to); return; }
    let raf = 0;
    const run = () => {
      const t0 = performance.now();
      const tick = (t: number) => {
        const p = Math.min(1, (t - t0) / duration);
        setN(Math.round(to * (1 - Math.pow(1 - p, 4))));
        if (p < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    };
    const io = new IntersectionObserver((e) => { if (e[0].isIntersecting) { io.disconnect(); run(); } }, { threshold: 0.3 });
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, [to, duration]);
  const text = compact && n >= 10000 ? (n / 1000).toLocaleString('pl-PL', { maximumFractionDigits: 1 }) + ' tys.' : nf.format(n);
  return <span ref={ref} className="countup">{prefix}{text}{suffix}</span>;
}

type Ch = { key: string; label: string; value: number; handle: string; href: string };

/** Pierścień udziałów platform – rysuje się po wejściu w kadr. */
function Donut({ channels, total }: { channels: Ch[]; total: number }) {
  const ref = useRef<SVGSVGElement>(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const io = new IntersectionObserver((e) => { if (e[0].isIntersecting) { setOn(true); io.disconnect(); } }, { threshold: 0.3 });
    io.observe(el); return () => io.disconnect();
  }, []);
  const R = 84, C = 2 * Math.PI * R;
  let acc = 0;
  return (
    <div className="donut">
      <svg ref={ref} viewBox="0 0 220 220" role="img" aria-label="Udział platform w łącznej społeczności">
        <circle cx="110" cy="110" r={R} fill="none" stroke="var(--line)" strokeWidth="22" />
        {channels.filter((c) => c.value > 0).map((c, i) => {
          const frac = c.value / total, len = C * frac, off = C * acc; acc += frac;
          return <circle key={c.key} cx="110" cy="110" r={R} fill="none" stroke="var(--blue)" strokeOpacity={1 - i * 0.22} strokeWidth="22" strokeDasharray={`${on ? Math.max(len - 3, 0) : 0} ${C}`} strokeDashoffset={-off} transform="rotate(-90 110 110)" style={{ transition: `stroke-dasharray 1.4s cubic-bezier(.2,.7,.2,1) ${i * 0.18}s` }} />;
        })}
      </svg>
      <div className="donut-mid"><b><CountUp to={total} compact /></b><span>społeczność</span></div>
    </div>
  );
}

export function SocialDashboard({ channels, likes }: { channels: Ch[]; likes: number }) {
  const live = channels.filter((c) => c.value > 0);
  const total = live.reduce((a, c) => a + c.value, 0);
  const max = Math.max(...live.map((c) => c.value), 1);
  return (
    <div className="sdash">
      <div className="card sdash-main">
        <div className="sdash-total glowtext"><CountUp to={total} suffix="+" /></div>
        <p className="muted" style={{ margin: '4px 0 0' }}>obserwujących w mediach społecznościowych</p>
        <div className="sdash-likes"><b><CountUp to={likes} suffix="+" compact /></b><span>polubień treści</span></div>
        <Donut channels={live} total={total} />
      </div>
      <div className="sdash-bars">
        {channels.map((c) => (
          <a key={c.key} className="card card-hover sdash-ch" href={c.href} target="_blank" rel="noopener noreferrer">
            <div className="sdash-ch-top"><span className={'bi ' + c.key}><BrandIcon n={c.key} size={21} /></span><Icon n="up" size={18} /></div>
            {c.value > 0 ? <b className="sdash-n"><CountUp to={c.value} suffix="+" /></b> : <b className="sdash-n sdash-n-soon">Dołącz</b>}
            <div className="sdash-handle">{c.label}, {c.handle}</div>
            <div className="bar"><i className="bar-fill" style={{ ['--w' as string]: c.value > 0 ? `${Math.max(8, (c.value / max) * 100)}%` : '0%' }} /></div>
          </a>
        ))}
      </div>
    </div>
  );
}

export function CareerStats({ items }: { items: { label: string; to: number; suffix?: string; note?: string }[] }) {
  return (
    <div className="career">
      {items.map((s) => (
        <div className="card career-i" key={s.label}>
          <b className="glowtext"><CountUp to={s.to} suffix={s.suffix} /></b>
          <span>{s.label}</span>
          {s.note && <small>{s.note}</small>}
        </div>
      ))}
    </div>
  );
}
