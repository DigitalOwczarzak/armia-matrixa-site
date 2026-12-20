// Każda nowa podstrona wjeżdża delikatnie z dołu (przejście między stronami).
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="page-in">{children}</div>;
}
