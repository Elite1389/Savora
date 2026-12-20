import { convert, ingredientCost, priceFromMargin, priceFromMarkup } from '../src/domain/money';
import { summarize, freshness } from '../src/domain/priceStats';
test('unit conversion', () => { expect(convert(1, 'kg', 'g').toString()).toBe('1000'); expect(convert(250, 'g', 'kg').toString()).toBe('0.25'); });
test('ingredient cost is exact', () => { expect(ingredientCost('500000', 'kg', 250, 'g').toString()).toBe('125000'); expect(ingredientCost('0.1', 'g', 3, 'g').toString()).toBe('0.3'); });
test('margin vs markup differ', () => { expect(priceFromMargin(100, '0.2').toString()).toBe('125'); expect(priceFromMarkup(100, '0.2').toString()).toBe('120'); });
test('summary', () => {
  const mk = (p: number, s: string) => ({ item: 'x', sourceName: s, sourceUrl: 'u', priceToman: p, unit: 'kg', retrievedAt: new Date().toISOString(), method: 'manual' as const });
  const s = summarize([mk(100, 'a'), mk(300, 'b'), mk(200, 'c')]);
  expect(s.reference).toBe(200); expect(s.lowest?.sourceName).toBe('a'); expect(s.highest?.sourceName).toBe('b');
  expect(freshness('2000-01-01T00:00:00Z')).toBe('stale');
});
