// Vercel serverless function. The key stays here, never in the browser.
// Set GEMINI_API_KEY in Vercel > Project > Settings > Environment Variables.
export const config = { maxDuration: 60 };
const hits = new Map(); // best-effort limit per server instance

async function call(model, key, prompt, ms) {
  const r = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
      body: JSON.stringify({ contents: [{ role: 'user', parts: [{ text: prompt }] }] }),
      signal: AbortSignal.timeout(ms),
    }
  );
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw { status: r.status, why: j.error?.status, reason: j.error?.details?.find(d => d.reason)?.reason };
  const text = (j.candidates?.[0]?.content?.parts || []).map(p => p.text || '').join('');
  if (!text) throw { status: 0, why: 'EMPTY' };
  return text;
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'method' });
  const key = (process.env.GEMINI_API_KEY || '').trim();
  if (!key) return res.status(503).json({ error: 'no_key' });

  const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0];
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter(t => now - t < 60000);
  if (recent.length >= 25) return res.status(429).json({ error: 'rate' });
  hits.set(ip, [...recent, now]);
  if (hits.size > 5000) hits.clear();

  const { prompt } = req.body || {};
  if (typeof prompt !== 'string' || !prompt || prompt.length > 12000)
    return res.status(400).json({ error: 'prompt' });

  const models = [...new Set([process.env.GEMINI_MODEL, 'gemini-3.5-flash-lite', 'gemini-flash-latest'].filter(Boolean))].slice(0, 2);
  let last = {};
  for (const model of models) {
    const t = Date.now();
    try {
      const text = await call(model, key, prompt, 25000);
      console.log('gemini ok', model, Date.now() - t, 'ms');
      return res.status(200).json({ text });
    } catch (e) {
      last = e;
      console.error('gemini fail', model, e.status ?? e.name, e.why || '', e.reason || '', Date.now() - t, 'ms');
      if (e.status === 401 || e.status === 403 || e.reason === 'API_KEY_INVALID') break;
    }
  }
  if (last.status === 429) return res.status(429).json({ error: 'quota' });
  const bad = last.status === 401 || last.status === 403 || last.reason === 'API_KEY_INVALID';
  return res.status(502).json({ error: bad ? 'owner_key' : last.name === 'TimeoutError' ? 'slow' : 'upstream' });
}
