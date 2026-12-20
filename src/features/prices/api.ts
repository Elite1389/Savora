import Constants from 'expo-constants';
import * as SecureStore from 'expo-secure-store';
import type { PriceRecord, Summary, Freshness } from '../../domain/priceStats';

const base = () => String((Constants.expoConfig?.extra as any)?.apiBaseUrl ?? '').replace(/\/$/, '');
export const TOKEN_KEY = 'savora_api_token';

async function call<T>(path: string, init?: RequestInit): Promise<T> {
  const token = await SecureStore.getItemAsync(TOKEN_KEY);
  const res = await fetch(base() + path, { ...init, headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}), ...(init?.headers || {}) } });
  if (!res.ok) throw new Error((await res.text().catch(() => '')) || `HTTP ${res.status}`);
  return res.json() as Promise<T>;
}
export interface PriceResponse { item: string; summary: Summary; records: PriceRecord[]; lastSuccessfulRefresh: string | null; freshness: Freshness; notes: string[] }
export const getPrices = (item: string) => call<PriceResponse>(`/prices?item=${encodeURIComponent(item)}`);
export const refreshPrices = (item: string) => call<PriceResponse>('/refresh', { method: 'POST', body: JSON.stringify({ item }) });
export const submitObservation = (o: { item: string; sourceName: string; sourceUrl: string; priceToman: number; unit: string; city?: string }) => call<{ ok: true }>('/observations', { method: 'POST', body: JSON.stringify(o) });
