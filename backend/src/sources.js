// Legitimate sources only: official search APIs you hold keys for. No scraping behind logins,
// no CAPTCHA bypass. Instagram is NOT fetched automatically (requires authentication / violates its terms);
// owners add Instagram-seen prices through POST /observations with the post URL.
const { extractPrices } = require('./parser');

async function serper(q) {
  if (!process.env.SERPER_API_KEY) return null;
  const r = await fetch('https://google.serper.dev/search', { method: 'POST', headers: { 'X-API-KEY': process.env.SERPER_API_KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ q, gl: 'ir', hl: 'fa', num: 20 }) });
  if (!r.ok) throw new Error(`serper HTTP ${r.status}`);
  const j = await r.json();
  return (j.organic || []).map(x => ({ title: x.title, url: x.link, snippet: x.snippet || '' }));
}
async function googleCse(q) {
  if (!process.env.GOOGLE_CSE_KEY || !process.env.GOOGLE_CSE_CX) return null;
  const u = new URL('https://www.googleapis.com/customsearch/v1');
  u.search = new URLSearchParams({ key: process.env.GOOGLE_CSE_KEY, cx: process.env.GOOGLE_CSE_CX, q, num: '10', lr: 'lang_fa', gl: 'ir' });
  const r = await fetch(u);
  if (!r.ok) throw new Error(`google cse HTTP ${r.status}`);
  const j = await r.json();
  return (j.items || []).map(x => ({ title: x.title, url: x.link, snippet: x.snippet || '' }));
}
async function searchItem(item) {
  const queries = [`قیمت ${item} امروز کیلویی`, `قیمت روز ${item} قصابی`];
  const providers = [serper, googleCse];
  let configured = false; const results = []; const errors = [];
  for (const p of providers) for (const q of queries) {
    try { const r = await p(q); if (r) { configured = true; results.push(...r); } } catch (e) { errors.push(e.message); }
  }
  if (!configured && !errors.length) throw new Error('هیچ سرویس جستجو تنظیم نشده است (SERPER_API_KEY یا GOOGLE_CSE_KEY)');
  if (!results.length && errors.length) throw new Error(errors.join('; '));
  const seen = new Set(); const obs = [];
  for (const r of results) {
    for (const p of extractPrices(`${r.title}. ${r.snippet}`)) {
      const key = `${r.url}|${p.priceToman}`; if (seen.has(key)) continue; seen.add(key);
      let host = ''; try { host = new URL(r.url).hostname.replace(/^www\./, ''); } catch {}
      obs.push({ item, sourceName: host || r.title, sourceUrl: r.url, priceToman: p.priceToman, unit: p.unit, city: p.city, method: 'search-extracted', snippet: p.context });
    }
  }
  return obs;
}
module.exports = { searchItem };
