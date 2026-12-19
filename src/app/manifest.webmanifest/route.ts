import { getSettings } from '@/lib/content';

// Manifest aplikacji webowej (PWA). Włączany w panelu administratora.
export async function GET() {
  const s = await getSettings();
  if (!s.pwa_enabled) return new Response('Not found', { status: 404 });
  const body = {
    name: 'ARMIA MATRIXA™', short_name: 'ARMIA MATRIXA', description: 'Oficjalna strona i sklep Michała „MATRIX” Królika. #TEAMMATRIX',
    start_url: '/?utm_source=pwa', scope: '/', display: 'standalone', orientation: 'portrait',
    background_color: '#02050c', theme_color: '#02050c', lang: 'pl',
    icons: [
      { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
    shortcuts: [{ name: 'Sklep', url: '/sklep' }, { name: 'Moje konto', url: '/konto' }],
  };
  return new Response(JSON.stringify(body), { headers: { 'Content-Type': 'application/manifest+json', 'Cache-Control': 'public, max-age=300' } });
}
