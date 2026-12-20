import * as SQLite from 'expo-sqlite';

let dbPromise: Promise<SQLite.SQLiteDatabase> | null = null;
export function getDb() {
  if (!dbPromise) dbPromise = open();
  return dbPromise;
}
async function open() {
  const db = await SQLite.openDatabaseAsync('savora.db');
  await db.execAsync(`
    PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;
    CREATE TABLE IF NOT EXISTS ingredient_categories (id TEXT PRIMARY KEY, name TEXT NOT NULL UNIQUE, created_at TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS suppliers (id TEXT PRIMARY KEY, name TEXT NOT NULL, phone TEXT, city TEXT, created_at TEXT NOT NULL, sync_state TEXT NOT NULL DEFAULT 'local');
    CREATE TABLE IF NOT EXISTS ingredients (
      id TEXT PRIMARY KEY, name TEXT NOT NULL, category_id TEXT REFERENCES ingredient_categories(id),
      unit TEXT NOT NULL CHECK (unit IN ('g','kg','ml','l','piece')),
      price_toman TEXT NOT NULL, stock_qty TEXT NOT NULL DEFAULT '0', min_stock TEXT NOT NULL DEFAULT '0',
      expires_on TEXT, supplier_id TEXT REFERENCES suppliers(id),
      created_at TEXT NOT NULL, updated_at TEXT NOT NULL, sync_state TEXT NOT NULL DEFAULT 'local');
    CREATE INDEX IF NOT EXISTS idx_ingredients_name ON ingredients(name);
    CREATE TABLE IF NOT EXISTS price_history (id TEXT PRIMARY KEY, ingredient_id TEXT NOT NULL REFERENCES ingredients(id), price_toman TEXT NOT NULL, recorded_at TEXT NOT NULL);
    CREATE INDEX IF NOT EXISTS idx_price_history_ing ON price_history(ingredient_id, recorded_at);
  `);
  return db;
}
export const uid = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
