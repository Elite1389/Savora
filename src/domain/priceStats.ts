export type Freshness = 'fresh' | 'stale' | 'unknown';
export interface PriceRecord {
  id?: string; item: string; sourceName: string; sourceUrl: string; priceToman: number;
  unit: string; city?: string | null; grade?: string | null; retrievedAt: string; method: 'search-extracted' | 'manual' | 'feed';
}
export interface Summary {
  count: number; reference: number | null; average: number | null;
  lowest: PriceRecord | null; highest: PriceRecord | null; latest: PriceRecord | null;
}
export function freshness(retrievedAt: string, now = Date.now(), maxHours = 48): Freshness {
  const t = Date.parse(retrievedAt);
  if (Number.isNaN(t)) return 'unknown';
  return now - t <= maxHours * 3600_000 ? 'fresh' : 'stale';
}
/** reference = median (the "common value"); robust against single outliers */
export function summarize(records: PriceRecord[]): Summary {
  if (!records.length) return { count: 0, reference: null, average: null, lowest: null, highest: null, latest: null };
  const sorted = [...records].sort((a, b) => a.priceToman - b.priceToman);
  const n = sorted.length;
  const mid = Math.floor(n / 2);
  const reference = n % 2 ? sorted[mid].priceToman : Math.round((sorted[mid - 1].priceToman + sorted[mid].priceToman) / 2);
  const average = Math.round(sorted.reduce((s, r) => s + r.priceToman, 0) / n);
  const latest = [...records].sort((a, b) => Date.parse(b.retrievedAt) - Date.parse(a.retrievedAt))[0];
  return { count: n, reference, average, lowest: sorted[0], highest: sorted[n - 1], latest };
}
