import React from 'react';
import { ActivityIndicator, Pressable, Text, TextInput, View, ViewStyle, TextInputProps } from 'react-native';
import { useTheme } from '../theme/useTheme';

export const F = { regular: 'Vazirmatn_400Regular', bold: 'Vazirmatn_700Bold' };

export function Card({ children, style }: { children: React.ReactNode; style?: ViewStyle }) {
  const t = useTheme();
  return <View style={[{ backgroundColor: t.card, borderRadius: 20, padding: 16, marginBottom: 12, shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 10, shadowOffset: { width: 0, height: 4 }, elevation: 2 }, style]}>{children}</View>;
}
export function Title({ children }: { children: React.ReactNode }) {
  const t = useTheme();
  return <Text style={{ fontFamily: F.bold, fontSize: 20, color: t.text, textAlign: 'right', marginBottom: 8 }}>{children}</Text>;
}
export function Body({ children, muted, bold }: { children: React.ReactNode; muted?: boolean; bold?: boolean }) {
  const t = useTheme();
  return <Text style={{ fontFamily: bold ? F.bold : F.regular, fontSize: 14, color: muted ? t.muted : t.text, textAlign: 'right' }}>{children}</Text>;
}
export function Button({ label, onPress, kind = 'primary', disabled }: { label: string; onPress: () => void; kind?: 'primary' | 'danger' | 'soft'; disabled?: boolean }) {
  const t = useTheme();
  const bg = kind === 'danger' ? t.danger : kind === 'soft' ? t.lavender : t.deep;
  return (
    <Pressable onPress={onPress} disabled={disabled} style={{ backgroundColor: bg, opacity: disabled ? 0.5 : 1, borderRadius: 16, paddingVertical: 12, paddingHorizontal: 18, alignItems: 'center' }}>
      <Text style={{ fontFamily: F.bold, color: kind === 'soft' ? t.text : '#fff' }}>{label}</Text>
    </Pressable>
  );
}
export function Field(props: TextInputProps & { label: string; error?: string }) {
  const t = useTheme();
  const { label, error, ...rest } = props;
  return (
    <View style={{ marginBottom: 10 }}>
      <Body muted>{label}</Body>
      <TextInput {...rest} placeholderTextColor={t.muted} style={{ fontFamily: F.regular, textAlign: 'right', color: t.text, backgroundColor: t.bg, borderRadius: 14, padding: 12, marginTop: 4 }} />
      {error ? <Text style={{ fontFamily: F.regular, color: t.danger, textAlign: 'right', fontSize: 12 }}>{error}</Text> : null}
    </View>
  );
}
export function Loading() { const t = useTheme(); return <ActivityIndicator color={t.deep} style={{ margin: 24 }} />; }
export function Empty({ text }: { text: string }) { return <View style={{ padding: 24 }}><Body muted>{text}</Body></View>; }
export function ErrorBox({ text, onRetry }: { text: string; onRetry?: () => void }) {
  const t = useTheme();
  return <Card style={{ backgroundColor: t.pink }}><Body>{text}</Body>{onRetry ? <View style={{ marginTop: 8 }}><Button label="تلاش دوباره" onPress={onRetry} kind="soft" /></View> : null}</Card>;
}
