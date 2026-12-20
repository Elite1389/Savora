import { getDb, uid } from './database';
import type { Unit } from '../domain/money';
export interface Ingredient { id: string; name: string; unit: Unit; price_toman: string; stock_qty: string; min_stock: string; sync_state: string }

export async function listIngredients(): Promise<Ingredient[]> {
  const db = await getDb();
  return db.getAllAsync<Ingredient>('SELECT id,name,unit,price_toman,stock_qty,min_stock,sync_state FROM ingredients ORDER BY name');
}
export async function addIngredient(i: { name: string; unit: Unit; price: string; stock: string; minStock: string }) {
  const db = await getDb(); const now = new Date().toISOString(); const id = uid();
  await db.withTransactionAsync(async () => {
    await db.runAsync('INSERT INTO ingredients (id,name,unit,price_toman,stock_qty,min_stock,created_at,updated_at) VALUES (?,?,?,?,?,?,?,?)', id, i.name, i.unit, i.price, i.stock, i.minStock, now, now);
    await db.runAsync('INSERT INTO price_history (id,ingredient_id,price_toman,recorded_at) VALUES (?,?,?,?)', uid(), id, i.price, now);
  });
}
export async function deleteIngredient(id: string) {
  const db = await getDb();
  await db.withTransactionAsync(async () => {
    await db.runAsync('DELETE FROM price_history WHERE ingredient_id=?', id);
    await db.runAsync('DELETE FROM ingredients WHERE id=?', id);
  });
}
