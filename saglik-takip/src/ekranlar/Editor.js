import React, { useState } from 'react';
import { ScrollView, View, Text, Pressable, TextInput, Switch, Alert, KeyboardAvoidingView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useVeri } from '../store';
import { useTema, RENKLER, IKONLAR } from '../theme';
import { Kart, Yazi, Dugme, Chip, Bolum } from '../ui';
import { GUN_KISA, saatYaz } from '../dates';
import { useNav } from '../nav';
import { KAYNAKLAR } from '../otomatik';

function Adimci({ deger, onDeger, min, max, adim = 1, goster }) {
  const t = useTema();
  const btn = (s, f) => (
    <Pressable onPress={f} hitSlop={6} style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: t.bos, alignItems: 'center', justifyContent: 'center' }}>
      <Text style={{ color: t.yazi, fontSize: 20, fontWeight: '700' }}>{s}</Text>
    </Pressable>
  );
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
      {btn('−', () => onDeger(deger - adim < min ? max : deger - adim))}
      <Yazi kalin boy={18} stil={{ minWidth: 48, textAlign: 'center' }}>{goster ? goster(deger) : deger}</Yazi>
      {btn('+', () => onDeger(deger + adim > max ? min : deger + adim))}
    </View>
  );
}

export default function Editor({ id }) {
  const t = useTema();
  const insets = useSafeAreaInsets();
  const { data, habitEkle, habitGuncelle, habitSil } = useVeri();
  const { kapatEditor, kapatDetay } = useNav();
  const mevcut = id ? data.habits.find((h) => h.id === id) : null;

  const [ad, setAd] = useState(mevcut ? mevcut.ad : '');
  const [ikon, setIkon] = useState(mevcut ? mevcut.ikon : IKONLAR[0]);
  const [renk, setRenk] = useState(mevcut ? mevcut.renk : RENKLER[0]);
  const [tur, setTur] = useState(mevcut ? mevcut.tur : 'gunluk');
  const [n, setN] = useState(mevcut ? mevcut.n || 3 : 3);
  const [gunler, setGunler] = useState(mevcut && mevcut.gunler ? mevcut.gunler : [0, 1, 2, 3, 4]);
  const [miktar, setMiktar] = useState(mevcut ? !!mevcut.hedef : false);
  const [hedef, setHedef] = useState(mevcut && mevcut.hedef ? String(mevcut.hedef) : '8');
  const [birim, setBirim] = useState(mevcut ? mevcut.birim || '' : 'bardak');
  const [bildirim, setBildirim] = useState(mevcut ? !!mevcut.hatirlatici : false);
  const [otoAcik, setOtoAcik] = useState(mevcut ? !!mevcut.otomatik : false);
  const [otoKaynak, setOtoKaynak] = useState(mevcut && mevcut.otomatik ? mevcut.otomatik.kaynak : 'adim');
  const [otoEsik, setOtoEsik] = useState(mevcut && mevcut.otomatik && mevcut.otomatik.esik ? String(mevcut.otomatik.esik) : '');
  const ilkSaat = mevcut && mevcut.hatirlatici ? mevcut.hatirlatici.split(':').map(Number) : [9, 0];
  const [saat, setSaat] = useState(ilkSaat[0]);
  const [dakika, setDakika] = useState(ilkSaat[1]);

  const hedefSayi = parseInt(hedef, 10);
  const esikSayi = parseFloat(String(otoEsik).replace(',', '.')) || KAYNAKLAR[otoKaynak].varsayilan;
  const gecerli =
    ad.trim().length > 0 && (tur !== 'gunler' || gunler.length > 0) && (!miktar || (isFinite(hedefSayi) && hedefSayi > 0)) && (!otoAcik || esikSayi > 0);

  const kaydet = () => {
    if (!gecerli) return;
    const alanlar = {
      ad: ad.trim(),
      ikon,
      renk,
      tur,
      n,
      gunler: gunler.slice().sort(),
      hedef: miktar ? hedefSayi : null,
      birim: miktar ? birim.trim() : '',
      hatirlatici: bildirim ? saatYaz(saat, dakika) : null,
      otomatik: otoAcik ? { kaynak: otoKaynak, esik: esikSayi } : null,
    };
    if (mevcut) habitGuncelle(mevcut.id, alanlar);
    else habitEkle(alanlar);
    kapatEditor();
  };

  const sil = () =>
    Alert.alert('Alışkanlık silinsin mi?', 'Tüm geçmişi de silinir. Bu geri alınamaz.', [
      { text: 'Vazgeç', style: 'cancel' },
      {
        text: 'Sil',
        style: 'destructive',
        onPress: () => {
          habitSil(mevcut.id);
          kapatEditor();
          kapatDetay();
        },
      },
    ]);

  const girdi = {
    minWidth: 0,
    backgroundColor: t.bos,
    color: t.yazi,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 16,
  };

  return (
    <KeyboardAvoidingView behavior="padding" style={{ flex: 1, backgroundColor: t.bg }}>
      <View style={{ paddingTop: insets.top + 8, paddingHorizontal: 16, paddingBottom: 8, flexDirection: 'row', alignItems: 'center' }}>
        <Pressable onPress={kapatEditor} hitSlop={10}>
          <Text style={{ color: t.soluk, fontSize: 15, fontWeight: '600' }}>Vazgeç</Text>
        </Pressable>
        <Yazi kalin boy={18} stil={{ flex: 1, textAlign: 'center' }}>{mevcut ? 'Alışkanlığı düzenle' : 'Yeni alışkanlık'}</Yazi>
        <Pressable onPress={kaydet} disabled={!gecerli} hitSlop={10}>
          <Text style={{ color: t.ana, fontSize: 15, fontWeight: '800', opacity: gecerli ? 1 : 0.35 }}>Kaydet</Text>
        </Pressable>
      </View>

      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: insets.bottom + 40 }}>
        <Kart>
          <Bolum>Ad</Bolum>
          <TextInput value={ad} onChangeText={setAd} placeholder="örn. Su iç" placeholderTextColor={t.soluk} style={girdi} maxLength={40} />
          <Bolum>İkon</Bolum>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
            {IKONLAR.map((i) => (
              <Pressable
                key={i}
                onPress={() => setIkon(i)}
                style={{ width: 46, height: 46, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginRight: 6, marginBottom: 6, backgroundColor: ikon === i ? renk + '33' : t.bos, borderWidth: ikon === i ? 2 : 0, borderColor: renk }}
              >
                <Text style={{ fontSize: 22 }}>{i}</Text>
              </Pressable>
            ))}
          </View>
          <Bolum>Renk</Bolum>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
            {RENKLER.map((r) => (
              <Pressable
                key={r}
                onPress={() => setRenk(r)}
                style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: r, marginRight: 10, marginBottom: 8, borderWidth: renk === r ? 3 : 0, borderColor: t.yazi }}
              />
            ))}
          </View>
        </Kart>

        <Kart>
          <Bolum>Sıklık</Bolum>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
            <Chip secili={tur === 'gunluk'} onPress={() => setTur('gunluk')}>Her gün</Chip>
            <Chip secili={tur === 'haftada'} onPress={() => setTur('haftada')}>Haftada N gün</Chip>
            <Chip secili={tur === 'gunler'} onPress={() => setTur('gunler')}>Belirli günler</Chip>
          </View>
          {tur === 'haftada' ? (
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 4 }}>
              <Yazi soluk boy={14} stil={{ flex: 1 }}>Haftada kaç gün? Bir gün kaçırınca seri bozulmaz, hafta sonunda hedefe bakılır.</Yazi>
              <Adimci deger={n} onDeger={setN} min={1} max={7} goster={(v) => `${v} gün`} />
            </View>
          ) : null}
          {tur === 'gunler' ? (
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 4 }}>
              {GUN_KISA.map((g, i) => (
                <Chip key={g} secili={gunler.includes(i)} onPress={() => setGunler(gunler.includes(i) ? gunler.filter((x) => x !== i) : [...gunler, i])}>
                  {g}
                </Chip>
              ))}
            </View>
          ) : null}
        </Kart>

        <Kart>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <View style={{ flex: 1 }}>
              <Yazi kalin boy={16}>Miktar takibi</Yazi>
              <Yazi soluk boy={13}>Yaptım/yapmadım yerine sayı (örn. 8 bardak)</Yazi>
            </View>
            <Switch value={miktar} onValueChange={setMiktar} trackColor={{ true: t.ana }} />
          </View>
          {miktar ? (
            <View style={{ flexDirection: 'row', marginTop: 12 }}>
              <TextInput value={hedef} onChangeText={setHedef} keyboardType="number-pad" placeholder="Hedef" placeholderTextColor={t.soluk} style={[girdi, { width: 100, marginRight: 10 }]} />
              <TextInput value={birim} onChangeText={setBirim} placeholder="Birim (bardak, sayfa…)" placeholderTextColor={t.soluk} style={[girdi, { flex: 1 }]} maxLength={14} />
            </View>
          ) : null}
        </Kart>

        <Kart>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <View style={{ flex: 1 }}>
              <Yazi kalin boy={16}>Saatten otomatik doldur</Yazi>
              <Yazi soluk boy={13}>Redmi Watch verisi hedefi tutturunca kendiliğinden işaretlenir</Yazi>
            </View>
            <Switch value={otoAcik} onValueChange={setOtoAcik} trackColor={{ true: t.ana }} />
          </View>
          {otoAcik ? (
            <View style={{ marginTop: 12 }}>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
                {Object.keys(KAYNAKLAR).map((k) => (
                  <Chip key={k} secili={otoKaynak === k} onPress={() => setOtoKaynak(k)}>{KAYNAKLAR[k].ad}</Chip>
                ))}
              </View>
              {miktar ? (
                <Yazi soluk boy={13}>{`Miktar hedefin (${hedef || '?'}) eşik olarak kullanılır; ölçülen değer günlük kayda yazılır.`}</Yazi>
              ) : (
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <TextInput value={otoEsik} onChangeText={setOtoEsik} keyboardType="decimal-pad" placeholder={String(KAYNAKLAR[otoKaynak].varsayilan)} placeholderTextColor={t.soluk} style={[girdi, { width: 110, marginRight: 10 }]} />
                  <Yazi soluk boy={14}>{`${KAYNAKLAR[otoKaynak].birim} ve üstü yapıldı sayılır`}</Yazi>
                </View>
              )}
              <Yazi soluk boy={12} stil={{ marginTop: 8 }}>Otomatik işaretlenen günü elle değiştirirsen senin değerin korunur. Önce Vücut → Saat bölümünden Health Connect'e bağlan.</Yazi>
            </View>
          ) : null}
        </Kart>

        <Kart>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <View style={{ flex: 1 }}>
              <Yazi kalin boy={16}>Hatırlatıcı</Yazi>
              <Yazi soluk boy={13}>{tur === 'gunler' ? 'Seçili günlerde bildirim' : 'Her gün bildirim'}</Yazi>
            </View>
            <Switch value={bildirim} onValueChange={setBildirim} trackColor={{ true: t.ana }} />
          </View>
          {bildirim ? (
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginTop: 14 }}>
              <Adimci deger={saat} onDeger={setSaat} min={0} max={23} goster={(v) => String(v).padStart(2, '0')} />
              <Yazi kalin boy={20} stil={{ marginHorizontal: 8 }}>:</Yazi>
              <Adimci deger={dakika} onDeger={setDakika} min={0} max={55} adim={5} goster={(v) => String(v).padStart(2, '0')} />
            </View>
          ) : null}
        </Kart>

        <Dugme baslik={mevcut ? 'Kaydet' : 'Alışkanlığı ekle'} onPress={kaydet} devre={!gecerli} />
        {mevcut ? <Dugme baslik="Alışkanlığı sil" dolu={false} renk={t.tehlike} onPress={sil} stil={{ marginTop: 12 }} /> : null}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
