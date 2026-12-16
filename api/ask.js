// Vercel serverless function. The key stays here, never in the browser.
// Set GEMINI_API_KEY in Vercel > Project > Settings > Environment Variables.
const hits = new Map(); // best-effort limit per server instance

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'method' });
  const key = process.env.GEMINI_API_KEY;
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

  const model = process.env.GEMINI_MODEL || 'gemini-flash-latest';
  try {
    const r = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
        body: JSON.stringify({ contents: [{ role: 'user', parts: [{ text: prompt }] }] }),
      }
    );
    if (!r.ok) {
      console.error('gemini', r.status);
      return res.status(502).json({ error: 'upstream' });
    }
    const j = await r.json();
    const text = (j.candidates?.[0]?.content?.parts || []).map(p => p.text || '').join('');
    return res.status(200).json({ text });
  } catch (e) {
    console.error('gemini', e.message);
    return res.status(502).json({ error: 'upstream' });
  }
}
