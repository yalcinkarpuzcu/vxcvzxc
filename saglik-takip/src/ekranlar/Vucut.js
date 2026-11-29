import React, { useState } from 'react';
import { ScrollView, View, Text, Pressable, TextInput, Keyboard, Alert } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useVeri } from '../store';
import { useTema } from '../theme';
import { Kart, Yazi, Dugme, Chip, Bolum, Segment, BaslikSatiri } from '../ui';
import Saat from './Saat';
import Ozet from './Ozet';
import Analiz from './Analiz';
import KiloGrafik from '../KiloGrafik';
import { gunAnahtar, gunEkle, uzunTarih, kisaTarih } from '../dates';
import { siraliNoktalar, trendHesapla, parseKg, tahmin } from '../kilo';

const ARALIKLAR = [
  { ad: '30 gün', gun: 30 },
  { ad: '90 gün', gun: 90 },
  { ad: 'Tümü', gun: null },
];

function Kilo() {
  const t = useTema();
  const { data, kiloYaz, ayarYaz } = useVeri();
  const bugun = gunAnahtar();
  const [gun, setGun] = useState(bugun);
  const [metin, setMetin] = useState(data.weights[bugun] != null ? String(data.weights[bugun]) : '');
  const [aralik, setAralik] = useState(0);
  const [hedefMetin, setHedefMetin] = useState(data.settings.hedefKilo ? String(data.settings.hedefKilo) : '');

  const hepsi = siraliNoktalar(data.weights);
  const hepsiTrend = trendHesapla(hepsi);
  const sinir = ARALIKLAR[aralik].gun ? gunEkle(bugun, -ARALIKLAR[aralik].gun) : null;
  const noktalar = sinir ? hepsi.filter((n) => n.gun >= sinir) : hepsi;
  const trend = sinir ? hepsiTrend.filter((n) => n.gun >= sinir) : hepsiTrend;
  const hedef = data.settings.hedefKilo;
  const tah = tahmin(hepsiTrend, hedef);
  const guncel = hepsiTrend.length ? hepsiTrend[hepsiTrend.length - 1].kg : null;
  const ilk = hepsi.length ? hepsi[0] : null;

  const gunDegis = (yeni) => {
    if (yeni > bugun) return;
    setGun(yeni);
    setMetin(data.weights[yeni] != null ? String(data.weights[yeni]) : '');
  };

  const kaydet = () => {
    const kg = parseKg(metin);
    if (kg == null) return;
    kiloYaz(gun, kg);
    Keyboard.dismiss();
  };

  const hedefKaydet = () => {
    const kg = parseKg(hedefMetin);
    ayarYaz({ hedefKilo: kg });
    if (kg == null) setHedefMetin('');
    Keyboard.dismiss();
  };

  let tahYazi = null;
  if (tah) {
    const hafta = Math.abs(tah.haftalik || 0).toFixed(2).replace('.', ',');
    const yon = (tah.haftalik || 0) < 0 ? 'veriyorsun' : 'alıyorsun';
    if (tah.tur === 'tarih') tahYazi = `Bu hızla (haftada ${hafta} kg) yaklaşık ${kisaTarih(tah.tarih)} tarihinde ${hedef} kg.`;
    else if (tah.tur === 'ulasildi') tahYazi = 'Hedef kiloya ulaştın 🎉';
    else if (tah.tur === 'ters') tahYazi = `Son haftalarda trend hedefe doğru gitmiyor (haftada ${hafta} kg ${yon}).`;
    else if (tah.tur === 'uzak') tahYazi = 'Mevcut hızla hedef 2 yıldan uzak.';
    else tahYazi = 'Tahmin için en az 10 günlük, 4 ölçümlük veri gerekli.';
  }

  const girdi = { minWidth: 0, backgroundColor: t.bos, color: t.yazi, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 10, fontSize: 18 };
  const ok = (s, f, devre) => (
    <Pressable onPress={f} disabled={devre} hitSlop={10} style={{ paddingHorizontal: 14, opacity: devre ? 0.25 : 1 }}>
      <Text style={{ color: t.yazi, fontSize: 24 }}>{s}</Text>
    </Pressable>
  );

  return (
    <View>
      <Kart>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginBottom: 10 }}>
          {ok('‹', () => gunDegis(gunEkle(gun, -1)))}
          <Yazi kalin boy={15} stil={{ minWidth: 170, textAlign: 'center' }}>{gun === bugun ? 'Bugün' : uzunTarih(gun)}</Yazi>
          {ok('›', () => gunDegis(gunEkle(gun, 1)), gun >= bugun)}
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <TextInput value={metin} onChangeText={setMetin} keyboardType="decimal-pad" placeholder="Kilo (kg)" placeholderTextColor={t.soluk} style={[girdi, { flex: 1, marginRight: 10 }]} />
          <Dugme baslik={data.weights[gun] != null ? 'Güncelle' : 'Kaydet'} onPress={kaydet} devre={parseKg(metin) == null} />
        </View>
        {data.weights[gun] != null ? (
          <Pressable
            onPress={() =>
              Alert.alert('Ölçüm silinsin mi?', `${uzunTarih(gun)}: ${data.weights[gun]} kg`, [
                { text: 'Vazgeç', style: 'cancel' },
                { text: 'Sil', style: 'destructive', onPress: () => { kiloYaz(gun, null); setMetin(''); } },
              ])
            }
            style={{ marginTop: 10, alignSelf: 'flex-start' }}
          >
            <Text style={{ color: t.tehlike, fontSize: 13, fontWeight: '600' }}>Bu günün ölçümünü sil</Text>
          </Pressable>
        ) : null}
      </Kart>

      <Kart>
        <View style={{ flexDirection: 'row', justifyContent: 'space-around', marginBottom: 14 }}>
          <View style={{ alignItems: 'center' }}>
            <Yazi kalin boy={24}>{guncel != null ? guncel.toFixed(1) : '–'}</Yazi>
            <Yazi soluk boy={12}>Trend (kg)</Yazi>
          </View>
          <View style={{ alignItems: 'center' }}>
            <Yazi kalin boy={24}>{ilk && guncel != null ? `${guncel - ilk.kg > 0 ? '+' : ''}${(guncel - ilk.kg).toFixed(1)}` : '–'}</Yazi>
            <Yazi soluk boy={12}>{ilk ? `${kisaTarih(ilk.gun)}'den beri` : 'Değişim'}</Yazi>
          </View>
          <View style={{ alignItems: 'center' }}>
            <Yazi kalin boy={24}>{hedef ? hedef : '–'}</Yazi>
            <Yazi soluk boy={12}>Hedef (kg)</Yazi>
          </View>
        </View>

        <View style={{ flexDirection: 'row', marginBottom: 6 }}>
          {ARALIKLAR.map((a, i) => (
            <Chip key={a.ad} secili={aralik === i} onPress={() => setAralik(i)}>{a.ad}</Chip>
          ))}
        </View>

        {noktalar.length ? (
          <>
            <KiloGrafik noktalar={noktalar} trend={trend} hedef={hedef} />
            <Yazi soluk boy={12} stil={{ marginTop: 6 }}>Noktalar günlük ölçüm, kalın çizgi 7 günlük ortalama{hedef ? ', kesikli çizgi hedef' : ''}.</Yazi>
          </>
        ) : (
          <Yazi soluk stil={{ paddingVertical: 24, textAlign: 'center' }}>Henüz ölçüm yok.</Yazi>
        )}
        {tahYazi ? <Yazi boy={14} stil={{ marginTop: 10 }}>{tahYazi}</Yazi> : null}
      </Kart>

      <Kart>
        <Bolum>Hedef kilo</Bolum>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <TextInput value={hedefMetin} onChangeText={setHedefMetin} keyboardType="decimal-pad" placeholder="örn. 75" placeholderTextColor={t.soluk} style={[girdi, { flex: 1, marginRight: 10 }]} />
          <Dugme baslik="Kaydet" dolu={false} onPress={hedefKaydet} />
        </View>
      </Kart>

      {hepsi.length ? (
        <Kart>
          <Bolum>Son ölçümler</Bolum>
          {hepsi
            .slice(-10)
            .reverse()
            .map((n) => (
              <Pressable key={n.gun} onPress={() => gunDegis(n.gun)} style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8, borderBottomWidth: 0.5, borderBottomColor: t.cizgi }}>
                <Yazi soluk>{uzunTarih(n.gun)}</Yazi>
                <Yazi kalin>{`${n.kg.toFixed(1)} kg`}</Yazi>
              </Pressable>
            ))}
        </Kart>
      ) : null}
    </View>
  );
}

export default function Vucut() {
  const t = useTema();
  const insets = useSafeAreaInsets();
  const [bolum, setBolum] = useState('ozet');
  return (
    <ScrollView style={{ flex: 1, backgroundColor: t.bg }} contentContainerStyle={{ paddingTop: insets.top + 16, paddingHorizontal: 16, paddingBottom: 24 }} keyboardShouldPersistTaps="handled">
      <BaslikSatiri baslik="Sağlık" stil={{ marginBottom: 14 }} />
      <Segment secenekler={[{ id: 'ozet', ad: 'Özet' }, { id: 'kilo', ad: 'Kilo' }, { id: 'saat', ad: 'Saat' }, { id: 'analiz', ad: 'Analiz' }]} secili={bolum} onSec={setBolum} />
      {bolum === 'ozet' ? <Ozet /> : bolum === 'kilo' ? <Kilo /> : bolum === 'saat' ? <Saat /> : <Analiz />}
    </ScrollView>
  );
}
