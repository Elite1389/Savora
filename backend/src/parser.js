// Extracts Toman-per-kg prices from Persian text snippets. Never invents values:
// returns only numbers that literally appear in the text.
const FA = '۰۱۲۳۴۵۶۷۸۹', AR = '٠١٢٣٤٥٦٧٨٩';
const CITIES = ['تهران','مشهد','اصفهان','شیراز','تبریز','کرج','اهواز','قم','رشت','کرمان','ارومیه','یزد','ساری','همدان','زنجان','اراک','بندرعباس','قزوین','گرگان','سنندج','کرمانشاه','اردبیل'];

function normalizeDigits(s) {
  return s.replace(/[۰-۹]/g, d => FA.indexOf(d)).replace(/[٠-٩]/g, d => AR.indexOf(d)).replace(/[٬،,]/g, '');
}
function detectCity(text) { return CITIES.find(c => text.includes(c)) || null; }

// Plausible per-kg range (Toman) for meat/poultry, to drop unrelated numbers.
const MIN = 50_000, MAX = 5_000_000;

function extractPrices(text) {
  const t = normalizeDigits(text || '');
  const out = [];
  const re = /(\d+(?:\.\d+)?)\s*(هزار)?\s*(میلیون)?\s*(تومان|ریال)?/g;
  let m;
  while ((m = re.exec(t))) {
    if (!m[4] && !m[2]) continue; // require an explicit currency or "هزار"
    let v = parseFloat(m[1]);
    if (m[3]) v *= 1_000_000; else if (m[2]) v *= 1_000;
    if (m[4] === 'ریال') v /= 10;
    v = Math.round(v);
    const ctx = t.slice(Math.max(0, m.index - 40), m.index + m[0].length + 40);
    if (!/کیلو|کیلوگرم|kg/i.test(ctx)) continue; // must be a per-kg price
    if (v >= MIN && v <= MAX) out.push({ priceToman: v, unit: 'kg', city: detectCity(text), context: ctx.trim() });
  }
  return out;
}
module.exports = { extractPrices, normalizeDigits };
