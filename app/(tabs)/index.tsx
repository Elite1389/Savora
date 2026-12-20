import React from 'react';
import { View } from 'react-native';
import { router } from 'expo-router';
import { ScreenWrap } from '../../src/components/ScreenWrap';
import { Body, Button, Card, Title } from '../../src/components/ui';

export default function Home() {
  return (
    <ScreenWrap>
      <Title>سلام! به ساوورا خوش آمدید</Title>
      <Card>
        <Body bold>قیمت بازار گوشت و مرغ</Body>
        <Body muted>قیمت مرجع، کمترین و بیشترین قیمت از منابع قابل بررسی در ایران</Body>
        <View style={{ marginTop: 10 }}><Button label="مشاهده قیمت‌های بازار" onPress={() => router.push('/prices')} /></View>
      </Card>
      <Card>
        <Body bold>افزودن ماده اولیه</Body>
        <View style={{ marginTop: 10 }}><Button kind="soft" label="رفتن به مواد اولیه" onPress={() => router.push('/ingredients')} /></View>
      </Card>
      <Card><Body muted>داشبورد کامل (فروش، سود، هشدارها) در مراحل بعد اضافه می‌شود.</Body></Card>
    </ScreenWrap>
  );
}
