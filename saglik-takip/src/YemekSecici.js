import React, { useState } from 'react';
import { Modal, View, Text, Pressable, ScrollView, TextInput, KeyboardAvoidingView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTema } from './theme';
import { Yazi, Dugme, Chip, Kart, useGiris } from './ui';
import { YEMEKLER, OGUN_ADLARI, kalemYap } from './yemeklib';

const CARPANLAR = [0.5, 0.75, 1, 1.25, 1.5, 2];
const sayi = (m) => {
  const v = parseFloat(String(m).replace(',', '.'));
  return isFinite(v) && v >= 0 ? v : 0;
};

// Hazır yemekler + kayıtlı yemekler + elle ekleme; seçince porsiyon belirlenir.
// onEkle(kalem): { ogun, ad, porsiyon, carpan, kcal, protein, karb, yag, yemekId? }
export default function YemekSecici({ ogun, kayitli, onEkle, onKapat }) {
  const t = useTema();
  const girdi = useGiris();
  const insets = useSafeAreaInsets();
  const [ara, setAra] = useState('');
  const [elle, setElle] = useState(false);
  const [ad, setAd] = useState('');
  const [kcal, setKcal] = useState('');
  const [secilen, setSecilen] = useState(null); // yemek nesnesi
  const [carpan, setCarpan] = useState(1);
  const q = ara.trim().toLowerCase();
  const liste = YEMEKLER.filter((y) => !q || y.ad.toLowerCase().includes(q));
  const kay = kayitli.filter((k) => !q || k.ad.toLowerCase().includes(q));

  const sec = (y) => {
    setSecilen(y);
    setCarpan(1);
  };

  if (secilen) {
    const k = kalemYap(ogun, secilen, carpan);
    return (
      <Modal visible animationType="slide" onRequestClose={() => setSecilen(null)}>
        <View style={{ flex: 1, backgroundColor: t.bg, paddingTop: insets.top + 8 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingBottom: 10 }}>
            <Pressable onPress={() => setSecilen(null)} hitSlop={10}>
              <Text style={{ color: t.soluk, fontWeight: '600', fontSize: 15 }}>‹ Geri</Text>
            </Pressable>
            <Yazi kalin boy={18} stil={{ flex: 1, textAlign: 'center' }}>Porsiyon</Yazi>
            <View style={{ width: 50 }} />
          </View>
          <View style={{ paddingHorizontal: 16 }}>
            <Kart>
              <Yazi kalin boy={20}>{secilen.ad}</Yazi>
              <Yazi soluk boy={13}>{secilen.porsiyon ? `Bir porsiyon: ${secilen.porsiyon.replace(/^1 porsiyon /, '')}` : 'Kayıtlı yemek'}</Yazi>
              <Yazi kalin boy={30} stil={{ marginTop: 12 }}>{`${k.kcal} kcal`}</Yazi>
              <Yazi soluk boy={13}>{`Protein ${k.protein} g · Karbonhidrat ${k.karb} g · Yağ ${k.yag} g`}</Yazi>
            </Kart>
            <Yazi soluk boy={13} stil={{ marginBottom: 8 }}>Kaç porsiyon?</Yazi>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
              {CARPANLAR.map((c) => (
                <Chip key={c} secili={carpan === c} onPress={() => setCarpan(c)}>{String(c).replace('.', ',')}</Chip>
              ))}
            </View>
            <Dugme baslik={`${OGUN_ADLARI[ogun]} için ekle`} onPress={() => onEkle({ ogun, ...k })} stil={{ marginTop: 16 }} />
          </View>
        </View>
      </Modal>
    );
  }

  return (
    <Modal visible animationType="slide" onRequestClose={onKapat}>
      <KeyboardAvoidingView behavior="padding" style={{ flex: 1, backgroundColor: t.bg, paddingTop: insets.top + 8 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingBottom: 10 }}>
          <Yazi kalin boy={19} stil={{ flex: 1 }}>{`${OGUN_ADLARI[ogun]} için yemek seç`}</Yazi>
          <Pressable onPress={onKapat} hitSlop={10}>
            <Text style={{ color: t.ana, fontWeight: '800', fontSize: 15 }}>Kapat</Text>
          </Pressable>
        </View>
        <View style={{ paddingHorizontal: 16, paddingBottom: 8 }}>
          <TextInput value={ara} onChangeText={setAra} placeholder="Yemek ara" placeholderTextColor={t.soluk} style={girdi} />
        </View>
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: insets.bottom + 20 }}>
          {kay.length ? (
            <>
              <Text style={{ color: t.soluk, fontSize: 12, fontWeight: '800', marginVertical: 6 }}>⭐ KAYITLI YEMEKLERİM</Text>
              <View style={{ backgroundColor: t.kart, borderRadius: 14, marginBottom: 10 }}>
                {kay.map((k, i) => (
                  <Pressable key={k.id} onPress={() => sec({ ad: k.ad, porsiyon: '', kcal: k.kcal, protein: k.protein || 0, karb: k.karb || 0, yag: k.yag || 0 })} style={{ padding: 13, borderBottomWidth: i === kay.length - 1 ? 0 : 0.5, borderBottomColor: t.cizgi }}>
                    <Yazi boy={15}>{k.ad}</Yazi>
                    <Yazi soluk boy={12}>{`${k.kcal} kcal`}</Yazi>
                  </Pressable>
                ))}
              </View>
            </>
          ) : null}
          <Text style={{ color: t.soluk, fontSize: 12, fontWeight: '800', marginVertical: 6 }}>HAZIR YEMEKLER (YAKLAŞIK DEĞERLER)</Text>
          <View style={{ backgroundColor: t.kart, borderRadius: 14 }}>
            {liste.map((y, i) => (
              <Pressable key={y.id} onPress={() => sec(y)} style={{ padding: 13, borderBottomWidth: i === liste.length - 1 ? 0 : 0.5, borderBottomColor: t.cizgi }}>
                <Yazi boy={15}>{y.ad}</Yazi>
                <Yazi soluk boy={12}>{`${y.porsiyon} · ${y.kcal} kcal · P ${y.protein} K ${y.karb} Y ${y.yag}`}</Yazi>
              </Pressable>
            ))}
          </View>
          <Pressable onPress={() => setElle(!elle)} style={{ paddingVertical: 14 }}>
            <Text style={{ color: t.ana, fontWeight: '800' }}>{elle ? '▾ Kendi yemeğini ekle' : '▸ Listede yok mu? Kendi yemeğini ekle'}</Text>
          </Pressable>
          {elle ? (
            <Kart>
              <TextInput value={ad} onChangeText={setAd} placeholder="Yemek adı" placeholderTextColor={t.soluk} style={[girdi, { marginBottom: 8 }]} maxLength={60} />
              <TextInput value={kcal} onChangeText={setKcal} placeholder="Kalori (kcal)" placeholderTextColor={t.soluk} keyboardType="number-pad" style={girdi} />
              <Dugme baslik="Ekle" devre={!ad.trim() || sayi(kcal) <= 0} onPress={() => onEkle({ ogun, ad: ad.trim(), porsiyon: '', carpan: 1, kcal: Math.round(sayi(kcal)), protein: 0, karb: 0, yag: 0 })} stil={{ marginTop: 10 }} />
            </Kart>
          ) : null}
        </ScrollView>
      </KeyboardAvoidingView>
    </Modal>
  );
}
