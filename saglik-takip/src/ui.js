import React from 'react';
import { View, Text, Pressable } from 'react-native';
import { useTema } from './theme';

export function Kart({ children, stil }) {
  const t = useTema();
  return <View style={[{ backgroundColor: t.kart, borderRadius: 16, padding: 16, marginBottom: 12 }, stil]}>{children}</View>;
}

export function Yazi({ children, boy = 15, soluk, kalin, renk, stil, ...p }) {
  const t = useTema();
  return (
    <Text style={[{ fontSize: boy, color: renk || (soluk ? t.soluk : t.yazi), fontWeight: kalin ? '700' : '400' }, stil]} {...p}>
      {children}
    </Text>
  );
}

export function Dugme({ baslik, onPress, dolu = true, renk, stil, devre }) {
  const t = useTema();
  const r = renk || t.ana;
  return (
    <Pressable
      onPress={onPress}
      disabled={devre}
      style={({ pressed }) => [
        {
          paddingVertical: 12,
          paddingHorizontal: 18,
          borderRadius: 12,
          alignItems: 'center',
          backgroundColor: dolu ? r : 'transparent',
          borderWidth: dolu ? 0 : 1.5,
          borderColor: r,
          opacity: devre ? 0.4 : pressed ? 0.8 : 1,
        },
        stil,
      ]}
    >
      <Text style={{ color: dolu ? (renk ? '#fff' : t.anaYazi) : r, fontWeight: '700', fontSize: 15 }}>{baslik}</Text>
    </Pressable>
  );
}

export function Chip({ secili, children, onPress, renk, stil }) {
  const t = useTema();
  const r = renk || t.ana;
  return (
    <Pressable
      onPress={onPress}
      style={[
        {
          paddingVertical: 8,
          paddingHorizontal: 14,
          borderRadius: 20,
          borderWidth: 1.5,
          borderColor: secili ? r : t.cizgi,
          backgroundColor: secili ? r + '22' : 'transparent',
          marginRight: 8,
          marginBottom: 8,
        },
        stil,
      ]}
    >
      <Text style={{ color: secili ? r : t.soluk, fontWeight: secili ? '700' : '500', fontSize: 14 }}>{children}</Text>
    </Pressable>
  );
}

export function Bolum({ children }) {
  const t = useTema();
  return <Text style={{ color: t.soluk, fontSize: 13, fontWeight: '700', marginBottom: 8, marginTop: 4, letterSpacing: 0.4 }}>{String(children).toUpperCase()}</Text>;
}

export function Bar({ oran, renk }) {
  const t = useTema();
  return (
    <View style={{ height: 8, borderRadius: 4, backgroundColor: t.bos, overflow: 'hidden' }}>
      <View style={{ height: 8, width: `${Math.max(0, Math.min(1, oran)) * 100}%`, backgroundColor: renk || t.ana, borderRadius: 4 }} />
    </View>
  );
}
