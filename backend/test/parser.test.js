const test = require('node:test'); const assert = require('node:assert');
const { extractPrices } = require('../src/parser');
test('extracts per-kg toman price with persian digits', () => {
  const r = extractPrices('قیمت گوشت گوسفندی در تهران کیلویی ۷۸۰٬۰۰۰ تومان');
  assert.strictEqual(r.length, 1); assert.strictEqual(r[0].priceToman, 780000); assert.strictEqual(r[0].city, 'تهران');
});
test('handles هزار and ریال', () => {
  assert.strictEqual(extractPrices('هر کیلو مرغ ۱۹۵ هزار تومان')[0].priceToman, 195000);
  assert.strictEqual(extractPrices('هر کیلو گوشت 7800000 ریال')[0].priceToman, 780000);
});
test('ignores numbers without per-kg context and never invents', () => {
  assert.strictEqual(extractPrices('تماس ۰۹۱۲۳۴۵۶۷۸۹ تومان').length, 0);
  assert.strictEqual(extractPrices('بدون قیمت').length, 0);
});
