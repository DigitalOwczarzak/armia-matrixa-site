import { Icon } from '@/components/Icons';

export type TopItem = { i: string; t: string };

/** Przewijany w lewo pasek z ważnymi informacjami, nad menu. */
export function TopBar({ items }: { items: TopItem[] }) {
  const row = items.map((x, k) => <span className="tb-i" key={k}><Icon n={x.i} size={15} />{x.t}</span>);
  return (
    <div className="topbar" role="region" aria-label="Informacje">
      <div className="tb-track">{row}{row}</div>
    </div>
  );
}
