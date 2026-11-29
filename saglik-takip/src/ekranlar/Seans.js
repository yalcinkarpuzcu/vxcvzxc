import React, { useEffect, useRef, useState } from 'react';
import { View, Text, Pressable, ScrollView, TextInput, Alert, Vibration, KeyboardAvoidingView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useVeri } from '../store';
import { useTema } from '../theme';
import { Kart, Yazi, Dugme, Chip, useGiris } from '../ui';
import { gunAnahtar } from '../dates';
import { hareketAdi, onceki, rekor, ilerlemeOnerisi } from '../antrenmanlib';
import HareketSecici from '../HareketSecici';

const DINLENME = [60, 90, 120, 180];
const mmss = (sn) => `${String(Math.floor(sn / 60)).padStart(2, '0')}:${String(sn % 60).padStart(2, '0')}`;

// Antrenman kaydı: plandaki hareketler hazır gelir, geçen seferin değerleri ipucu olarak görünür.
export default function Seans({ plan, onKapat }) {
  const t = useTema();
  const girdi = useGiris();
  const insets = useSafeAreaInsets();
  const { data, seansEkle } = useVeri();
  const seanslar = data.antrenman.seanslar;
  const ozel = data.antrenman.ozelHareketler;
  const bugun = gunAnahtar();

  const baslangic = useRef(Date.now()).current;
  const [gecen, setGecen] = useState(0);
  const [dinlenmeSure, setDinlenmeSure] = useState(90);
  const [kalan, setKalan] = useState(0);
  const [secici, setSecici] = useState(false);
  const [kalemler, setKalemler] = useState(() =>
    ((plan && plan.hareketler) || []).map((p) => {
      const onc = onceki(seanslar, p.hid, bugun);
      const oner = ilerlemeOnerisi(onc, p.tekrar);
      const kg = oner ? oner.kg : onc && onc.setler.length ? Math.max(...onc.setler.map((s) => s.kg || 0)) : 0;
      return {
        hid: p.hid,
        hedefTekrar: p.tekrar,
        setler: Array.from({ length: p.set || 3 }, () => ({ kg: kg ? String(kg) : '', tekrar: String(p.tekrar || ''), tamam: false })),
      };
    })
  );
  const [ad] = useState((plan && plan.ad) || 'Antrenman');

  useEffect(() => {
    const id = setInterval(() => {
      setGecen(Math.floor((Date.now() - baslangic) / 1000));
      setKalan((k) => {
        if (k <= 0) return 0;
        if (k === 1) Vibration.vibrate([0, 300, 150, 300]);
        return k - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, []);

  const setGuncelle = (ki, si, alan, deger) =>
    setKalemler((k) => k.map((x, i) => (i !== ki ? x : { ...x, setler: x.setler.map((s, j) => (j !== si ? s : { ...s, [alan]: deger })) })));

  const tamamla = (ki, si) => {
    const s = kalemler[ki].setler[si];
    const yeni = !s.tamam;
    setGuncelle(ki, si, 'tamam', yeni);
    if (yeni) setKalan(dinlenmeSure);
  };

  const setEkle = (ki) =>
    setKalemler((k) =>
      k.map((x, i) => {
        if (i !== ki) return x;
        const son = x.setler[x.setler.length - 1] || { kg: '', tekrar: '' };
        return { ...x, setler: [...x.setler, { kg: son.kg, tekrar: son.tekrar, tamam: false }] };
      })
    );

  const sayi = (m) => {
    const v = parseFloat(String(m).replace(',', '.'));
    return isFinite(v) && v >= 0 ? v : 0;
  };

  const bitir = () => {
    const kaydedilecek = kalemler
      .map((k) => ({ hid: k.hid, setler: k.setler.filter((s) => s.tamam).map((s) => ({ kg: sayi(s.kg), tekrar: Math.round(sayi(s.tekrar)) })) }))
      .filter((k) => k.setler.length);
    if (!kaydedilecek.length) {
      Alert.alert('Henüz set yok', 'Tamamladığın setlerin yanındaki ✓ işaretine dokun, sonra bitir.', [{ text: 'Tamam' }]);
      return;
    }
    seansEkle({ tur: 'agirlik', gun: bugun, ad, sureDk: Math.max(1, Math.round((Date.now() - baslangic) / 60000)), kalemler: kaydedilecek });
    onKapat();
  };

  const vazgec = () =>
    Alert.alert('Antrenmandan çık', 'Kaydedilmemiş setler silinir.', [
      { text: 'Devam et', style: 'cancel' },
      { text: 'Çık', style: 'destructive', onPress: onKapat },
    ]);

  return (
    <KeyboardAvoidingView behavior="padding" style={{ flex: 1, backgroundColor: t.bg }}>
      <View style={{ paddingTop: insets.top + 8, paddingHorizontal: 16, paddingBottom: 8, flexDirection: 'row', alignItems: 'center' }}>
        <Pressable onPress={vazgec} hitSlop={10} style={{ paddingRight: 14 }}>
          <Text style={{ color: t.yazi, fontSize: 26 }}>‹</Text>
        </Pressable>
        <View style={{ flex: 1 }}>
          <Yazi kalin boy={19} numberOfLines={1}>{ad}</Yazi>
          <Yazi soluk boy={12}>{`Süre ${mmss(gecen)}`}</Yazi>
        </View>
        <Pressable onPress={bitir} hitSlop={10}>
          <Text style={{ color: t.ana, fontWeight: '800', fontSize: 16 }}>Bitir</Text>
        </Pressable>
      </View>

      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: insets.bottom + 120 }}>
        {kalemler.map((k, ki) => {
          const onc = onceki(seanslar, k.hid, bugun);
          const rek = rekor(seanslar, k.hid);
          const oner = ilerlemeOnerisi(onc, k.hedefTekrar);
          return (
            <Kart key={ki + k.hid}>
              <Yazi kalin boy={16}>{hareketAdi(k.hid, ozel)}</Yazi>
              {onc ? <Yazi soluk boy={12} stil={{ marginTop: 2 }}>{`Geçen: ${onc.setler.map((s) => `${s.kg}×${s.tekrar}`).join(', ')}`}</Yazi> : <Yazi soluk boy={12} stil={{ marginTop: 2 }}>İlk kez: geçen sefer değeri yok</Yazi>}
              {rek ? <Yazi soluk boy={12}>{`Rekor: ${rek.kg} kg × ${rek.tekrar}`}</Yazi> : null}
              {oner ? <Yazi boy={12} renk={t.ana} kalin stil={{ marginTop: 2 }}>{oner.metin}</Yazi> : null}
              <View style={{ flexDirection: 'row', marginTop: 10, marginBottom: 4 }}>
                <Text style={{ width: 28, color: t.soluk, fontSize: 11 }}>SET</Text>
                <Text style={{ flex: 1, color: t.soluk, fontSize: 11, textAlign: 'center' }}>KG</Text>
                <Text style={{ flex: 1, color: t.soluk, fontSize: 11, textAlign: 'center' }}>TEKRAR</Text>
                <View style={{ width: 46 }} />
              </View>
              {k.setler.map((s, si) => (
                <View key={si} style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 6, opacity: s.tamam ? 0.65 : 1 }}>
                  <Text style={{ width: 28, color: t.soluk, fontWeight: '700' }}>{si + 1}</Text>
                  <TextInput value={s.kg} onChangeText={(m) => setGuncelle(ki, si, 'kg', m)} keyboardType="decimal-pad" style={[girdi, { flex: 1, marginRight: 6, textAlign: 'center', fontSize: 17, paddingVertical: 8 }]} />
                  <TextInput value={s.tekrar} onChangeText={(m) => setGuncelle(ki, si, 'tekrar', m)} keyboardType="number-pad" style={[girdi, { flex: 1, marginRight: 6, textAlign: 'center', fontSize: 17, paddingVertical: 8 }]} />
                  <Pressable onPress={() => tamamla(ki, si)} style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: s.tamam ? t.ana : t.bos, alignItems: 'center', justifyContent: 'center' }}>
                    <Text style={{ color: s.tamam ? '#fff' : t.soluk, fontSize: 18, fontWeight: '800' }}>✓</Text>
                  </Pressable>
                </View>
              ))}
              <Pressable onPress={() => setEkle(ki)} style={{ paddingVertical: 6 }}>
                <Text style={{ color: t.ana, fontWeight: '700' }}>+ Set ekle</Text>
              </Pressable>
            </Kart>
          );
        })}
        <Dugme baslik="+ Hareket ekle" dolu={false} onPress={() => setSecici(true)} />
      </ScrollView>

      <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, backgroundColor: t.kart, borderTopWidth: 0.5, borderTopColor: t.cizgi, paddingHorizontal: 16, paddingTop: 10, paddingBottom: insets.bottom + 10 }}>
        {kalan > 0 ? (
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <View style={{ flex: 1 }}>
              <Yazi soluk boy={12}>Dinlenme</Yazi>
              <Yazi kalin boy={26}>{mmss(kalan)}</Yazi>
            </View>
            <Chip onPress={() => setKalan((k) => Math.max(1, k - 15))}>−15 sn</Chip>
            <Chip onPress={() => setKalan((k) => k + 15)}>+15 sn</Chip>
            <Chip onPress={() => setKalan(0)}>Geç</Chip>
          </View>
        ) : (
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Yazi soluk boy={13} stil={{ marginRight: 10 }}>Set sonrası dinlenme:</Yazi>
            {DINLENME.map((d) => (
              <Chip key={d} secili={dinlenmeSure === d} onPress={() => setDinlenmeSure(d)} stil={{ marginRight: 6, marginBottom: 0, paddingHorizontal: 10 }}>{`${d} sn`}</Chip>
            ))}
          </View>
        )}
      </View>

      <HareketSecici
        gorunur={secici}
        onKapat={() => setSecici(false)}
        onSec={(hid) => {
          setSecici(false);
          setKalemler((k) => [...k, { hid, hedefTekrar: 10, setler: Array.from({ length: 3 }, () => ({ kg: '', tekrar: '10', tamam: false })) }]);
        }}
      />
    </KeyboardAvoidingView>
  );
}
