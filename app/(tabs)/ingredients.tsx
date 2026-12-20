import React, { useCallback, useEffect, useState } from 'react';
import { View } from 'react-native';
import Decimal from 'decimal.js';
import { ScreenWrap } from '../../src/components/ScreenWrap';
import { Body, Button, Card, Empty, ErrorBox, Field, Loading, Title } from '../../src/components/ui';
import { addIngredient, deleteIngredient, Ingredient, listIngredients } from '../../src/db/ingredients';
import type { Unit } from '../../src/domain/money';

const UNITS: Unit[] = ['kg', 'g', 'l', 'ml', 'piece'];
const UNIT_FA: Record<Unit, string> = { kg: 'کیلوگرم', g: 'گرم', l: 'لیتر', ml: 'میلی‌لیتر', piece: 'عدد' };
const fa2en = (s: string) => s.replace(/[۰-۹]/g, d => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d))).replace(/[٠-٩]/g, d => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d))).replace(/[,٬،]/g, '').trim();
const parse = (s: string) => { try { const d = new Decimal(fa2en(s)); return d.isFinite() && d.gte(0) ? d : null; } catch { return null; } };

export default function Ingredients() {
  const [items, setItems] = useState<Ingredient[] | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [name, setName] = useState(''); const [price, setPrice] = useState(''); const [stock, setStock] = useState(''); const [min, setMin] = useState('');
  const [unit, setUnit] = useState<Unit>('kg');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const load = useCallback(async () => { try { setErr(null); setItems(await listIngredients()); } catch (e: any) { setErr(e.message); } }, []);
  useEffect(() => { load(); }, [load]);

  const save = async () => {
    const e: Record<string, string> = {};
    if (!name.trim()) e.name = 'نام را وارد کنید';
    const p = parse(price); if (!p || p.lte(0)) e.price = 'قیمت معتبر (بزرگتر از صفر) وارد کنید';
    const s = stock ? parse(stock) : new Decimal(0); if (!s) e.stock = 'موجودی نامعتبر است';
    const m = min ? parse(min) : new Decimal(0); if (!m) e.min = 'حداقل موجودی نامعتبر است';
    setErrors(e); if (Object.keys(e).length) return;
    try { await addIngredient({ name: name.trim(), unit, price: p!.toString(), stock: s!.toString(), minStock: m!.toString() }); setName(''); setPrice(''); setStock(''); setMin(''); load(); } catch (x: any) { setErr(x.message); }
  };

  return (
    <ScreenWrap>
      <Title>مواد اولیه</Title>
      <Card>
        <Field label="نام ماده" value={name} onChangeText={setName} error={errors.name} />
        <Field label={`قیمت خرید (تومان به ازای ${UNIT_FA[unit]})`} value={price} onChangeText={setPrice} keyboardType="numeric" error={errors.price} />
        <View style={{ flexDirection: 'row', gap: 6, flexWrap: 'wrap', marginBottom: 10 }}>
          {UNITS.map(u => <Button key={u} label={UNIT_FA[u]} kind={u === unit ? 'primary' : 'soft'} onPress={() => setUnit(u)} />)}
        </View>
        <Field label="موجودی" value={stock} onChangeText={setStock} keyboardType="numeric" error={errors.stock} />
        <Field label="حداقل موجودی (هشدار)" value={min} onChangeText={setMin} keyboardType="numeric" error={errors.min} />
        <Button label="ذخیره" onPress={save} />
      </Card>
      {err ? <ErrorBox text={err} onRetry={load} /> : null}
      {items === null && !err ? <Loading /> : null}
      {items && items.length === 0 ? <Empty text="هنوز ماده‌ای ثبت نشده است." /> : null}
      {items?.map(i => (
        <Card key={i.id}>
          <Body bold>{i.name}</Body>
          <Body muted>{`${new Decimal(i.price_toman).toFixed(0)} تومان / ${UNIT_FA[i.unit]} — موجودی: ${i.stock_qty}`}</Body>
          {new Decimal(i.stock_qty).lte(i.min_stock) && new Decimal(i.min_stock).gt(0) ? <Body bold>⚠ موجودی کم است</Body> : null}
          <Body muted>{i.sync_state === 'local' ? 'ذخیره محلی' : i.sync_state}</Body>
          <View style={{ marginTop: 8 }}><Button kind="danger" label="حذف" onPress={async () => { await deleteIngredient(i.id); load(); }} /></View>
        </Card>
      ))}
    </ScreenWrap>
  );
}
