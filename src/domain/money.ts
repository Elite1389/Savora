import Decimal from 'decimal.js';
Decimal.set({ precision: 40, rounding: Decimal.ROUND_HALF_UP });
export type Money = Decimal;
export const money = (v: Decimal.Value) => new Decimal(v);
export const roundToman = (v: Decimal.Value) => new Decimal(v).toDecimalPlaces(0);

const TO_GRAM: Record<string, string> = { g: '1', kg: '1000' };
const TO_ML: Record<string, string> = { ml: '1', l: '1000' };
export type Unit = 'g' | 'kg' | 'ml' | 'l' | 'piece';
export function convert(qty: Decimal.Value, from: Unit, to: Unit): Decimal {
  const q = new Decimal(qty);
  if (from === to) return q;
  if (from in TO_GRAM && to in TO_GRAM) return q.mul(TO_GRAM[from]).div(TO_GRAM[to]);
  if (from in TO_ML && to in TO_ML) return q.mul(TO_ML[from]).div(TO_ML[to]);
  throw new Error(`Cannot convert ${from} to ${to}`);
}
/** price per `priceUnit` -> cost of `qty` `qtyUnit` */
export function ingredientCost(pricePerUnit: Decimal.Value, priceUnit: Unit, qty: Decimal.Value, qtyUnit: Unit): Decimal {
  return new Decimal(pricePerUnit).mul(convert(qty, qtyUnit, priceUnit));
}
/** margin m in [0,1): price = cost / (1 - m) */
export function priceFromMargin(cost: Decimal.Value, margin: Decimal.Value): Decimal {
  const m = new Decimal(margin);
  if (m.gte(1) || m.lt(0)) throw new Error('margin must be in [0,1)');
  return new Decimal(cost).div(new Decimal(1).minus(m));
}
/** markup k >= 0: price = cost * (1 + k) */
export function priceFromMarkup(cost: Decimal.Value, markup: Decimal.Value): Decimal {
  const k = new Decimal(markup);
  if (k.lt(0)) throw new Error('markup must be >= 0');
  return new Decimal(cost).mul(k.plus(1));
}
