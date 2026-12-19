import type { Metadata, Viewport } from 'next';
import './globals.css';
import { RevealInit } from '@/components/Reveal';
import { SITE } from '@/content/site';

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: 'ARMIA MATRIXA™ | Oficjalna strona Michała „MATRIX” Królika', template: 'ARMIA MATRIXA™ | %s' },
  description: '22-krotny Mistrz Polski w Kickboxingu, zawodnik FAME MMA. Oficjalny sklep ARMIA MATRIXA™, walki, treningi personalne i #TEAMMATRIX.',
  openGraph: { type: 'website', locale: 'pl_PL', siteName: 'ARMIA MATRIXA™', images: [{ url: '/img/og.jpg', width: 1200, height: 630, alt: 'ARMIA MATRIXA™ – więcej niż sport. #TEAMMATRIX' }] },
  twitter: { card: 'summary_large_image', images: ['/img/og.jpg'] },
  icons: { icon: '/logos/am-mark.png' },
};
export const viewport: Viewport = { themeColor: [{ media: '(prefers-color-scheme: dark)', color: '#02050c' }, { media: '(prefers-color-scheme: light)', color: '#ffffff' }] };

// Motyw ustawiany przed pierwszym malowaniem, żeby nie było błysku.
const THEME_INIT = `(function(){try{var t=localStorage.getItem('am-theme');if(t!=='light'&&t!=='dark')t='dark';document.documentElement.dataset.theme=t}catch(e){document.documentElement.dataset.theme='dark'}})()`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pl" data-theme="dark" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: THEME_INIT }} /></head>
      <body>
        {children}
        <RevealInit />
      </body>
    </html>
  );
}
