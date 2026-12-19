export function Ticker({ items }: { items: string[] }) {
  const row = items.map((t, i) => <span key={i}>{t}</span>);
  return (
    <div className="ticker" aria-label="Informacje">
      <div className="ticker-track">{row}{row}</div>
    </div>
  );
}
