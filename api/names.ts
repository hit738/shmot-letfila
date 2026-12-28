// Shared family prayer names. Env (server only): SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY
// State is one JSON row in public.prayer_state (id=1), created by supabase/setup.sql.
type Req = { method?: string; body?: unknown };
type Res = { status: (c: number) => Res; json: (b: unknown) => void; setHeader: (n: string, v: string) => void };
const env = (n: string) => process.env[n] ?? '';
async function sb(path: string, init: RequestInit = {}): Promise<Response> {
  return fetch(`${env('SUPABASE_URL')}/rest/v1/${path}`, {
    ...init,
    headers: {
      apikey: env('SUPABASE_SERVICE_ROLE_KEY'),
      Authorization: `Bearer ${env('SUPABASE_SERVICE_ROLE_KEY')}`,
      'Content-Type': 'application/json',
      Prefer: 'return=representation,resolution=merge-duplicates',
      ...(init.headers ?? {}),
    },
  });
}
function cleanGroups(v: unknown): unknown[] | null {
  if (!Array.isArray(v) || v.length > 100) return null;
  const out = [];
  for (const g of v as Record<string, unknown>[]) {
    const title = String(g?.title ?? '').trim().slice(0, 80);
    if (!title || !Array.isArray(g.names) || g.names.length > 500) return null;
    const names = [];
    for (const n of g.names as Record<string, unknown>[]) {
      const text = String(n?.text ?? '').trim().slice(0, 120);
      if (text) names.push({ text, note: String(n?.note ?? '').trim().slice(0, 200), indent: Math.min(3, Math.max(0, Number(n?.indent) | 0)) });
    }
    out.push({ title, names });
  }
  return out;
}
export default async function handler(req: Req, res: Res): Promise<void> {
  res.setHeader('Cache-Control', 'no-store');
  if (!env('SUPABASE_URL') || !env('SUPABASE_SERVICE_ROLE_KEY')) {
    res.status(200).json({ ok: false, setup: true });
    return;
  }
  try {
    if (req.method === 'GET') {
      const r = await sb('prayer_state?id=eq.1&select=data');
      const rows = (await r.json()) as { data?: { groups?: unknown } }[];
      const groups = Array.isArray(rows) ? rows[0]?.data?.groups : null;
      res.status(200).json({ ok: Array.isArray(groups), groups: groups ?? [] });
      return;
    }
    if (req.method === 'POST') {
      const body = (typeof req.body === 'string' ? JSON.parse(req.body) : req.body) as Record<string, unknown>;
      const groups = cleanGroups(body?.groups);
      if (!groups) { res.status(400).json({ ok: false }); return; }
      const r = await sb('prayer_state', {
        method: 'POST',
        body: JSON.stringify({ id: 1, data: { groups }, updated_at: new Date().toISOString() }),
      });
      res.status(r.ok ? 200 : 500).json({ ok: r.ok });
      return;
    }
    res.status(405).json({ ok: false });
  } catch {
    res.status(500).json({ ok: false });
  }
}
