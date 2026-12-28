type Res = { status: (c: number) => Res; setHeader: (n: string, v: string) => void; end: (b?: unknown) => void };
export default function handler(_req: unknown, res: Res) {
  res.setHeader('Content-Type', 'application/manifest+json; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=86400');
  res.status(200).end(JSON.stringify({
    name: 'שמות לתפילה',
    short_name: 'שמות לתפילה',
    description: 'שמות המשפחה לתפילה בקברי צדיקים',
    lang: 'he',
    dir: 'rtl',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    background_color: '#faf6ee',
    theme_color: '#7c5c2e',
    icons: [
      { src: '/api/icon', sizes: '180x180', type: 'image/png', purpose: 'any' },
      { src: '/api/icon', sizes: '512x512', type: 'image/png', purpose: 'any maskable' },
    ],
  }));
}
