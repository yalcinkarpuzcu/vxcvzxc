import React from 'react';
import { View, Text, Pressable, Modal, TextInput, KeyboardAvoidingView } from 'react-native';
import { useTema } from './theme';
import { useNav } from './nav';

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

export function Segment({ secenekler, secili, onSec }) {
  const t = useTema();
  return (
    <View style={{ flexDirection: 'row', backgroundColor: t.bos, borderRadius: 12, padding: 3, marginBottom: 14 }}>
      {secenekler.map((s) => (
        <Pressable key={s.id} onPress={() => onSec(s.id)} style={{ flex: 1, paddingVertical: 8, borderRadius: 10, alignItems: 'center', backgroundColor: secili === s.id ? t.kart : 'transparent' }}>
          <Text style={{ fontWeight: secili === s.id ? '800' : '500', color: secili === s.id ? t.yazi : t.soluk, fontSize: 14 }}>{s.ad}</Text>
        </Pressable>
      ))}
    </View>
  );
}

export function useGiris() {
  const t = useTema();
  return { minWidth: 0, backgroundColor: t.bos, color: t.yazi, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 10, fontSize: 16 };
}

// Tek sayı girmek için küçük pencere
export function SayiModal({ gorunur, baslik, deger, birim, ondalik, onKaydet, onKapat }) {
  const t = useTema();
  const [metin, setMetin] = React.useState('');
  React.useEffect(() => {
    if (gorunur) setMetin(deger != null ? String(deger) : '');
  }, [gorunur]);
  const v = parseFloat(String(metin).replace(',', '.'));
  const gecerli = isFinite(v) && v >= 0;
  return (
    <Modal visible={gorunur} transparent animationType="fade" onRequestClose={onKapat}>
      <KeyboardAvoidingView behavior="padding" style={{ flex: 1, backgroundColor: '#0008', justifyContent: 'center', padding: 24 }}>
        <View style={{ backgroundColor: t.kart, borderRadius: 18, padding: 18 }}>
          <Text style={{ color: t.yazi, fontSize: 17, fontWeight: '800', marginBottom: 12 }}>{baslik}</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <TextInput
              value={metin}
              onChangeText={setMetin}
              autoFocus
              selectTextOnFocus
              keyboardType={ondalik ? 'decimal-pad' : 'number-pad'}
              style={{ flex: 1, minWidth: 0, backgroundColor: t.bos, color: t.yazi, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12, fontSize: 22, fontWeight: '700' }}
            />
            {birim ? <Text style={{ color: t.soluk, fontSize: 16, marginLeft: 10 }}>{birim}</Text> : null}
          </View>
          <View style={{ flexDirection: 'row', marginTop: 16 }}>
            <Dugme baslik="Vazgeç" dolu={false} renk={t.soluk} onPress={onKapat} stil={{ flex: 1, marginRight: 8 }} />
            <Dugme baslik="Kaydet" onPress={() => gecerli && onKaydet(ondalik ? v : Math.round(v))} devre={!gecerli} stil={{ flex: 1 }} />
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

// Yatay çubuk listesi için küçük dikey çubuk grafik
export function Cubuklar({ veri, hedef, renk, yukseklik = 90, taban = 0 }) {
  const t = useTema();
  const maks = Math.max(taban + 1, hedef || 0, ...veri.map((v) => v.deger || 0));
  return (
    <View style={{ flexDirection: 'row', alignItems: 'flex-end', height: yukseklik + 34 }}>
      {veri.map((v, i) => {
        const h = v.deger != null ? Math.max(3, ((v.deger - taban) / (maks - taban)) * yukseklik) : 3;
        const tamam = hedef && v.deger != null && v.deger >= hedef;
        return (
          <View key={i} style={{ flex: 1, alignItems: 'center' }}>
            <Text style={{ fontSize: 10, color: t.soluk, marginBottom: 2 }}>{v.metin != null ? v.metin : ''}</Text>
            <View style={{ width: '60%', height: h, borderRadius: 4, backgroundColor: v.deger == null ? t.bos : tamam ? t.ana : renk || t.ana + '99' }} />
            <Text style={{ fontSize: 10, color: t.soluk, marginTop: 4 }}>{v.etiket}</Text>
          </View>
        );
      })}
    </View>
  );
}

// Ana ekran başlığı + sağda ayarlar dişlisi
export function BaslikSatiri({ baslik, stil }) {
  const t = useTema();
  const { ayarlarAc } = useNav();
  return (
    <View style={[{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }, stil]}>
      <Text style={{ fontSize: 28, fontWeight: '700', color: t.yazi }}>{baslik}</Text>
      <Pressable onPress={ayarlarAc} hitSlop={10} accessibilityLabel="Ayarlar" style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: t.kart, alignItems: 'center', justifyContent: 'center' }}>
        <Text style={{ fontSize: 19 }}>⚙️</Text>
      </Pressable>
    </View>
  );
}
