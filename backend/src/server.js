const express = require('express');
const { Pool } = require('pg');
const { searchItem } = require('./sources');

const app = express();
app.use(express.json({ limit: '50kb' }));
const pool = new Pool({ connectionString: process.env.DATABASE_URL });

app.get('/health', (_q, r) => r.json({ ok: true }));
app.use((req, res, next) => {
  const t = process.env.APP_API_TOKEN;
  if (!t) return res.status(500).json({ error: 'server token not configured' });
  if (req.headers.authorization !== `Bearer ${t}`) return res.status(401).json({ error: 'unauthorized' });
  next();
});

const toRec = r => ({ id: String(r.id), item: r.item, sourceName: r.source_name, sourceUrl: r.source_url, priceToman: Number(r.price_toman), unit: r.unit, city: r.city, grade: r.grade, retrievedAt: r.retrieved_at.toISOString(), method: r.method });
function summarize(recs) {
  if (!recs.length) return { count: 0, reference: null, average: null, lowest: null, highest: null, latest: null };
  const s = [...recs].sort((a, b) => a.priceToman - b.priceToman), n = s.length, m = Math.floor(n / 2);
  return { count: n, reference: n % 2 ? s[m].priceToman : Math.round((s[m - 1].priceToman + s[m].priceToman) / 2), average: Math.round(s.reduce((a, r) => a + r.priceToman, 0) / n), lowest: s[0], highest: s[n - 1], latest: [...recs].sort((a, b) => Date.parse(b.retrievedAt) - Date.parse(a.retrievedAt))[0] };
}
async function respond(item, extraNotes = []) {
  // comparable window: last 7 days
  const { rows } = await pool.query("SELECT * FROM price_observations WHERE item=$1 AND retrieved_at > now() - interval '7 days' ORDER BY retrieved_at DESC LIMIT 200", [item]);
  const log = await pool.query('SELECT at FROM refresh_log WHERE item=$1 AND ok ORDER BY at DESC LIMIT 1', [item]);
  const last = log.rows[0]?.at?.toISOString() ?? null;
  const recs = rows.map(toRec);
  const fresh = last && Date.now() - Date.parse(last) <= 48 * 3600_000 ? 'fresh' : last ? 'stale' : 'unknown';
  const notes = [...extraNotes];
  if (recs.some(r => r.method === 'search-extracted')) notes.push('قیمت‌های استخراج‌شده از نتایج جستجو ممکن است دقیق نباشند؛ پیش از استفاده منبع را بررسی کنید.');
  return { item, summary: summarize(recs), records: recs, lastSuccessfulRefresh: last, freshness: fresh, notes };
}
const cleanItem = v => (typeof v === 'string' && v.trim().length > 0 && v.length <= 60 ? v.trim() : null);

app.get('/prices', async (req, res) => {
  const item = cleanItem(req.query.item); if (!item) return res.status(400).json({ error: 'item required' });
  try { res.json(await respond(item)); } catch (e) { res.status(500).json({ error: 'database error' }); }
});
async function refresh(item) {
  try {
    const obs = await searchItem(item);
    for (const o of obs) await pool.query('INSERT INTO price_observations (item,source_name,source_url,price_toman,unit,city,method,snippet) VALUES ($1,$2,$3,$4,$5,$6,$7,$8) ON CONFLICT DO NOTHING', [o.item, o.sourceName, o.sourceUrl, o.priceToman, o.unit, o.city, o.method, o.snippet]);
    await pool.query('INSERT INTO refresh_log (item,ok,found) VALUES ($1,true,$2)', [item, obs.length]);
    return [];
  } catch (e) {
    await pool.query('INSERT INTO refresh_log (item,ok,error) VALUES ($1,false,$2)', [item, e.message]);
    return [`به‌روزرسانی ناموفق بود: ${e.message}. داده‌های قبلی نمایش داده می‌شود.`];
  }
}
app.post('/refresh', async (req, res) => {
  const item = cleanItem(req.body?.item); if (!item) return res.status(400).json({ error: 'item required' });
  try { const notes = await refresh(item); res.json(await respond(item, notes)); } catch { res.status(500).json({ error: 'server error' }); }
});
app.post('/observations', async (req, res) => {
  const b = req.body || {}; const item = cleanItem(b.item);
  const price = Number(b.priceToman);
  if (!item || !b.sourceName || !/^https?:\/\//.test(b.sourceUrl || '') || !Number.isInteger(price) || price <= 0) return res.status(400).json({ error: 'invalid observation' });
  try {
    await pool.query("INSERT INTO price_observations (item,source_name,source_url,price_toman,unit,city,method) VALUES ($1,$2,$3,$4,$5,$6,'manual') ON CONFLICT DO NOTHING", [item, String(b.sourceName).slice(0, 80), b.sourceUrl, price, b.unit || 'kg', b.city ? String(b.city).slice(0, 40) : null]);
    await pool.query('INSERT INTO refresh_log (item,ok,found) VALUES ($1,true,1)', [item]);
    res.json({ ok: true });
  } catch { res.status(500).json({ error: 'database error' }); }
});
// Daily automatic refresh for tracked items
const TRACKED = ['گوشت گوسفندی', 'گوشت گوساله', 'گوشت چرخ‌کرده', 'مرغ'];
if (require.main === module) {
  setInterval(() => TRACKED.forEach(i => refresh(i).catch(() => {})), 24 * 3600_000);
  app.listen(process.env.PORT || 3000, () => console.log('SAVORA backend up'));
}
module.exports = { app };
