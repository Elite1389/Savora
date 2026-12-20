import React, { useState } from 'react';
import { Linking, Pressable, View } from 'react-native';
import { router } from 'expo-router';
import { ScreenWrap } from '../src/components/ScreenWrap';
import { Body, Button, Card, Empty, ErrorBox, Field, Loading, Title } from '../src/components/ui';
import { getPrices, PriceResponse, refreshPrices, submitObservation } from '../src/features/prices/api';
import type { PriceRecord } from '../src/domain/priceStats';

const PRESETS = ['گوشت گوسفندی', 'گوشت گوساله', 'گوشت چرخ‌کرده', 'مرغ', 'سینه مرغ'];
const fmt = (n: number | null | undefined) => (n == null ? '—' : `${n.toLocaleString('fa-IR')} تومان`);
const FRESH_FA = { fresh: 'تازه (کمتر از ۴۸ ساعت)', stale: 'قدیمی — زنده نیست', unknown: 'نامشخص' } as const;

function Rec({ r, label }: { r: PriceRecord | null; label: string }) {
  if (!r) return null;
  return (
    <Card>
      <Body bold>{label}: {fmt(r.priceToman)} / {r.unit}</Body>
      <Body>منبع: {r.sourceName}{r.city ? ` — ${r.city}` : ''}</Body>
      <Body muted>روش: {r.method === 'manual' ? 'ثبت دستی' : r.method === 'feed' ? 'فید مجاز' : 'استخراج خودکار از نتایج جستجو (نیاز به تأیید)'}</Body>
      <Body muted>زمان دریافت: {new Date(r.retrievedAt).toLocaleString('fa-IR')}</Body>
      <Pressable onPress={() => Linking.openURL(r.sourceUrl)}><Body bold>باز کردن منبع</Body></Pressable>
    </Card>
  );
}

export default function Prices() {
  const [item, setItem] = useState('گوشت گوسفندی');
  const [data, setData] = useState<PriceResponse | null>(null);
  const [busy, setBusy] = useState(false); const [err, setErr] = useState<string | null>(null);
  const [mName, setMName] = useState(''); const [mUrl, setMUrl] = useState(''); const [mPrice, setMPrice] = useState(''); const [mCity, setMCity] = useState('');

  const run = async (fn: () => Promise<PriceResponse>) => { setBusy(true); setErr(null); try { setData(await fn()); } catch (e: any) { setErr(`اتصال به سرور ناموفق بود: ${e.message}`); } finally { setBusy(false); } };

  const submit = async () => {
    const price = Number(mPrice.replace(/[,٬]/g, ''));
    if (!mName.trim() || !/^https?:\/\//.test(mUrl) || !(price > 0)) { setErr('نام منبع، لینک معتبر و قیمت را وارد کنید'); return; }
    try { await submitObservation({ item, sourceName: mName.trim(), sourceUrl: mUrl.trim(), priceToman: price, unit: 'kg', city: mCity.trim() || undefined }); setMName(''); setMUrl(''); setMPrice(''); setMCity(''); run(() => getPrices(item)); } catch (e: any) { setErr(e.message); }
  };

  return (
    <ScreenWrap>
      <Button kind="soft" label="بازگشت" onPress={() => router.back()} />
      <Title>قیمت بازار گوشت و مرغ</Title>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 8 }}>
        {PRESETS.map(p => <Button key={p} kind={p === item ? 'primary' : 'soft'} label={p} onPress={() => setItem(p)} />)}
      </View>
      <Field label="کالا" value={item} onChangeText={setItem} />
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <View style={{ flex: 1 }}><Button label="نمایش ذخیره‌شده" onPress={() => run(() => getPrices(item))} disabled={busy} /></View>
        <View style={{ flex: 1 }}><Button label="به‌روزرسانی از اینترنت" onPress={() => run(() => refreshPrices(item))} disabled={busy} /></View>
      </View>
      {busy ? <Loading /> : null}
      {err ? <ErrorBox text={err} /> : null}
      {data && !busy ? (
        <View style={{ marginTop: 12 }}>
          <Card>
            <Body bold>قیمت مرجع (میانه): {fmt(data.summary.reference)}</Body>
            <Body>میانگین: {fmt(data.summary.average)} — تعداد منابع: {data.summary.count}</Body>
            <Body muted>وضعیت داده: {FRESH_FA[data.freshness]}</Body>
            <Body muted>آخرین دریافت موفق: {data.lastSuccessfulRefresh ? new Date(data.lastSuccessfulRefresh).toLocaleString('fa-IR') : 'هرگز'}</Body>
            {data.notes.map((n, i) => <Body key={i} muted>{n}</Body>)}
          </Card>
          {data.summary.count === 0 ? <Empty text="قیمتی پیدا نشد. هیچ قیمتی ساخته نمی‌شود؛ می‌توانید قیمت مشاهده‌شده را دستی ثبت کنید." /> : null}
          <Rec r={data.summary.lowest} label="کمترین قیمت" />
          <Rec r={data.summary.highest} label="بیشترین قیمت" />
          <Rec r={data.summary.latest} label="آخرین قیمت مشاهده‌شده" />
        </View>
      ) : null}
      <Card>
        <Body bold>ثبت قیمتِ دیده‌شده (مثلاً از صفحه اینستاگرام قصابی)</Body>
        <Body muted>اینستاگرام اجازه خواندن خودکار نمی‌دهد؛ قیمت را خودتان با لینک پست ثبت کنید.</Body>
        <Field label="نام قصابی/منبع" value={mName} onChangeText={setMName} />
        <Field label="لینک پست یا صفحه" value={mUrl} onChangeText={setMUrl} autoCapitalize="none" keyboardType="url" />
        <Field label="قیمت هر کیلو (تومان)" value={mPrice} onChangeText={setMPrice} keyboardType="numeric" />
        <Field label="شهر" value={mCity} onChangeText={setMCity} />
        <Button label="ثبت" onPress={submit} />
      </Card>
    </ScreenWrap>
  );
}
