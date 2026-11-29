import React, { useState } from 'react';
import { ScrollView, View, Text, Pressable, Modal, TextInput, Alert, Image, ActivityIndicator, KeyboardAvoidingView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useVeri } from '../store';
import { useTema } from '../theme';
import { Kart, Yazi, Dugme, Chip, Bar, Bolum, SayiModal, Segment, BaslikSatiri, useGiris } from '../ui';
import OgunPlani from './OgunPlani';
import YemekSecici from '../YemekSecici';
import { gunAnahtar, gunEkle, uzunTarih } from '../dates';
import { analiz } from '../profil';
import { siraliNoktalar, trendHesapla } from '../kilo';
import { fotoAnaliz } from '../yemekAI';
import { useNav } from '../nav';

const OGUNLER = [
  { id: 'kahvalti', ad: 'Kahvaltı', ik: '🌅' },
  { id: 'ogle', ad: 'Öğle', ik: '☀️' },
  { id: 'aksam', ad: 'Akşam', ik: '🌙' },
  { id: 'ara', ad: 'Atıştırmalık', ik: '🍎' },
];
const sayi = (m) => {
  const v = parseFloat(String(m).replace(',', '.'));
  return isFinite(v) && v >= 0 ? v : 0;
};
const yuvarla = (x) => Math.round(x * 10) / 10;

function ElleModal({ onKaydet, onKapat }) {
  const t = useTema();
  const girdi = useGiris();
  const [ad, setAd] = useState('');
  const [kcal, setKcal] = useState('');
  const [p, setP] = useState('');
  const [k, setK] = useState('');
  const [y, setY] = useState('');
  const [fav, setFav] = useState(false);
  const alan = (ph, v, f, flex = 1) => <TextInput value={v} onChangeText={f} placeholder={ph} placeholderTextColor={t.soluk} keyboardType="decimal-pad" style={[girdi, { flex, marginRight: 6, textAlign: 'center' }]} />;
  return (
    <Modal visible transparent animationType="fade" onRequestClose={onKapat}>
      <KeyboardAvoidingView behavior="padding" style={{ flex: 1, backgroundColor: '#0008', justifyContent: 'center', padding: 20 }}>
        <View style={{ backgroundColor: t.kart, borderRadius: 18, padding: 18 }}>
          <Yazi kalin boy={17} stil={{ marginBottom: 10 }}>Yemeği elle ekle</Yazi>
          <TextInput value={ad} onChangeText={setAd} placeholder="Yemek adı" placeholderTextColor={t.soluk} style={[girdi, { marginBottom: 8 }]} maxLength={60} />
          <View style={{ flexDirection: 'row' }}>
            {alan('kcal', kcal, setKcal, 1.3)}
            {alan('Prot g', p, setP)}
            {alan('Karb g', k, setK)}
            {alan('Yağ g', y, setY)}
          </View>
          <View style={{ flexDirection: 'row', marginTop: 10 }}>
            <Chip secili={fav} onPress={() => setFav(!fav)}>⭐ Kayıtlı yemeklere de ekle</Chip>
          </View>
          <View style={{ flexDirection: 'row', marginTop: 8 }}>
            <Dugme baslik="Vazgeç" dolu={false} renk={t.soluk} onPress={onKapat} stil={{ flex: 1, marginRight: 8 }} />
            <Dugme baslik="Ekle" devre={!ad.trim() || sayi(kcal) <= 0} onPress={() => onKaydet({ ad: ad.trim(), kcal: Math.round(sayi(kcal)), protein: sayi(p), karb: sayi(k), yag: sayi(y) }, fav)} stil={{ flex: 1 }} />
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

function KayitliModal({ liste, onSec, onSil, onKapat }) {
  const t = useTema();
  const insets = useSafeAreaInsets();
  return (
    <Modal visible animationType="slide" onRequestClose={onKapat}>
      <View style={{ flex: 1, backgroundColor: t.bg, paddingTop: insets.top + 8 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingBottom: 10 }}>
          <Yazi kalin boy={20} stil={{ flex: 1 }}>Kayıtlı yemekler</Yazi>
          <Pressable onPress={onKapat} hitSlop={10}>
            <Text style={{ color: t.ana, fontWeight: '800', fontSize: 15 }}>Kapat</Text>
          </Pressable>
        </View>
        <ScrollView contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: insets.bottom + 20 }}>
          {liste.length ? (
            <View style={{ backgroundColor: t.kart, borderRadius: 14 }}>
              {liste.map((k, i) => (
                <Pressable
                  key={k.id}
                  onPress={() => onSec(k)}
                  onLongPress={() => Alert.alert('Silinsin mi?', k.ad, [{ text: 'Vazgeç', style: 'cancel' }, { text: 'Sil', style: 'destructive', onPress: () => onSil(k.id) }])}
                  style={{ paddingHorizontal: 14, paddingVertical: 12, borderBottomWidth: i === liste.length - 1 ? 0 : 0.5, borderBottomColor: t.cizgi }}
                >
                  <Yazi boy={15}>{k.ad}</Yazi>
                  <Yazi soluk boy={12}>{`${k.kcal} kcal · P ${k.protein || 0} K ${k.karb || 0} Y ${k.yag || 0}`}</Yazi>
                </Pressable>
              ))}
            </View>
          ) : (
            <Kart><Yazi soluk>Henüz kayıtlı yemek yok. Eklediğin bir yemeğin yanındaki ⭐ işaretine dokununca buraya girer.</Yazi></Kart>
          )}
          <Yazi soluk boy={11} stil={{ marginTop: 8 }}>Eklemek için dokun, silmek için uzun bas.</Yazi>
        </ScrollView>
      </View>
    </Modal>
  );
}

async function fotoAl(kaynak) {
  const IP = require('expo-image-picker');
  if (kaynak === 'kamera') {
    const izin = await IP.requestCameraPermissionsAsync();
    if (!izin.granted) throw new Error('Kamera izni verilmedi. Telefon ayarlarından izin verebilir ya da galeriden seçebilirsin.');
  }
  const ayar = { mediaTypes: ['images'], quality: 0.4, base64: true, allowsEditing: false };
  const r = kaynak === 'kamera' ? await IP.launchCameraAsync(ayar) : await IP.launchImageLibraryAsync(ayar);
  if (r.canceled || !r.assets || !r.assets.length) return null;
  const a = r.assets[0];
  if (!a.base64) throw new Error('Fotoğraf okunamadı.');
  return { uri: a.uri, base64: a.base64, mime: a.mimeType || 'image/jpeg' };
}

function FotoAkis({ ogun, apiAnahtar, onKaydet, onKapat }) {
  const t = useTema();
  const girdi = useGiris();
  const insets = useSafeAreaInsets();
  const { sekmeAc } = useNav();
  const [adim, setAdim] = useState('sec'); // sec | analiz | sonuc
  const [foto, setFoto] = useState(null);
  const [not, setNot] = useState('');
  const [hata, setHata] = useState('');
  const [sonuc, setSonuc] = useState(null);
  const [kalemler, setKalemler] = useState([]);

  const sec = async (kaynak) => {
    setHata('');
    try {
      const f = await fotoAl(kaynak);
      if (!f) return;
      setFoto(f);
      setAdim('analiz');
      const r = await fotoAnaliz(f.base64, f.mime, apiAnahtar, not.trim());
      setSonuc(r);
      setKalemler(r.kalemler.map((k) => ({ ad: k.ad, gram: String(k.gram || ''), kcal: String(k.kcal), p: String(k.protein), k: String(k.karb), y: String(k.yag) })));
      setAdim('sonuc');
    } catch (e) {
      setHata(e && e.message ? e.message : 'Bir hata oluştu.');
      setAdim('sec');
    }
  };

  const guncelle = (i, p) => setKalemler((l) => l.map((x, j) => (j === i ? { ...x, ...p } : x)));
  const toplam = kalemler.reduce((a, k) => a + sayi(k.kcal), 0);
  const guvenRenk = sonuc ? { dusuk: t.tehlike, orta: '#CA8A04', yuksek: t.ana }[sonuc.guven] : t.soluk;
  const guvenAd = sonuc ? { dusuk: 'Düşük güven', orta: 'Orta güven', yuksek: 'Yüksek güven' }[sonuc.guven] : '';

  const kaydet = () => {
    const liste = kalemler
      .filter((k) => k.ad.trim() && sayi(k.kcal) > 0)
      .map((k) => ({ ad: k.ad.trim() + (sayi(k.gram) ? ` (${Math.round(sayi(k.gram))} g)` : ''), kcal: Math.round(sayi(k.kcal)), protein: yuvarla(sayi(k.p)), karb: yuvarla(sayi(k.k)), yag: yuvarla(sayi(k.y)), tahmin: true }));
    if (liste.length) onKaydet(liste);
    else onKapat();
  };

  const kcalAlan = (etiket, v, f) => (
    <View style={{ flex: 1, marginRight: 6 }}>
      <Text style={{ color: t.soluk, fontSize: 10, textAlign: 'center', marginBottom: 2 }}>{etiket}</Text>
      <TextInput value={v} onChangeText={f} keyboardType="decimal-pad" style={[girdi, { textAlign: 'center', paddingVertical: 7, fontSize: 15 }]} />
    </View>
  );

  return (
    <Modal visible animationType="slide" onRequestClose={onKapat}>
      <KeyboardAvoidingView behavior="padding" style={{ flex: 1, backgroundColor: t.bg, paddingTop: insets.top + 8 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingBottom: 10 }}>
          <Pressable onPress={onKapat} hitSlop={10}>
            <Text style={{ color: t.soluk, fontWeight: '600', fontSize: 15 }}>Vazgeç</Text>
          </Pressable>
          <Yazi kalin boy={18} stil={{ flex: 1, textAlign: 'center' }}>Fotoğraftan kalori</Yazi>
          {adim === 'sonuc' ? (
            <Pressable onPress={kaydet} hitSlop={10}>
              <Text style={{ color: t.ana, fontWeight: '800', fontSize: 15 }}>Ekle</Text>
            </Pressable>
          ) : (
            <View style={{ width: 44 }} />
          )}
        </View>

        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: insets.bottom + 30 }}>
          {adim === 'sec' ? (
            <>
              {!apiAnahtar ? (
                <Kart stil={{ backgroundColor: '#CA8A0422' }}>
                  <Yazi kalin boy={15}>Önce API anahtarı gerekli</Yazi>
                  <Yazi soluk boy={13} stil={{ marginTop: 4, marginBottom: 10 }}>Fotoğraf analizi Claude ile yapılır. Ayarlar → Fotoğraf analizi bölümüne kendi Anthropic API anahtarını gir.</Yazi>
                  <Dugme baslik="Ayarlar'a git" onPress={() => { onKapat(); sekmeAc('ayarlar'); }} />
                </Kart>
              ) : null}
              <Kart>
                <Bolum>İstersen not ekle</Bolum>
                <TextInput value={not} onChangeText={setNot} placeholder="örn. yarım porsiyon, yağsız, 2 dilim ekmek" placeholderTextColor={t.soluk} style={girdi} maxLength={120} />
                <Yazi soluk boy={12} stil={{ marginTop: 6 }}>Tabağın tamamı görünsün; yanına bir kaşık ya da çatal koymak porsiyon tahminini iyileştirir.</Yazi>
              </Kart>
              {hata ? (
                <Kart stil={{ backgroundColor: t.tehlike + '22' }}>
                  <Yazi boy={14}>{hata}</Yazi>
                </Kart>
              ) : null}
              <Dugme baslik="📷  Fotoğraf çek" onPress={() => sec('kamera')} devre={!apiAnahtar} />
              <Dugme baslik="🖼️  Galeriden seç" dolu={false} onPress={() => sec('galeri')} devre={!apiAnahtar} stil={{ marginTop: 10 }} />
              <Yazi soluk boy={11} stil={{ marginTop: 14, textAlign: 'center' }}>Fotoğraf analiz için Anthropic'e gönderilir ve cihazında saklanmaz. Sonuç bir tahmindir; kalemleri düzeltebilirsin.</Yazi>
            </>
          ) : null}

          {adim === 'analiz' ? (
            <View style={{ alignItems: 'center', paddingTop: 20 }}>
              {foto ? <Image source={{ uri: foto.uri }} style={{ width: '100%', height: 240, borderRadius: 16, marginBottom: 20 }} resizeMode="cover" /> : null}
              <ActivityIndicator size="large" color={t.ana} />
              <Yazi soluk boy={14} stil={{ marginTop: 12 }}>Yemek inceleniyor…</Yazi>
            </View>
          ) : null}

          {adim === 'sonuc' ? (
            <>
              {foto ? <Image source={{ uri: foto.uri }} style={{ width: '100%', height: 180, borderRadius: 16, marginBottom: 12 }} resizeMode="cover" /> : null}
              <Kart>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' }}>
                  <Yazi kalin boy={26}>{`${Math.round(toplam)} kcal`}</Yazi>
                  <Yazi kalin boy={13} renk={guvenRenk}>{guvenAd}</Yazi>
                </View>
                {sonuc && sonuc.aciklama ? <Yazi soluk boy={13} stil={{ marginTop: 6 }}>{sonuc.aciklama}</Yazi> : null}
              </Kart>
              {kalemler.length === 0 ? (
                <Kart><Yazi soluk>Fotoğrafta yemek bulunamadı. Başka bir fotoğraf dene ya da elle ekle.</Yazi></Kart>
              ) : null}
              {kalemler.map((k, i) => (
                <Kart key={i} stil={{ paddingVertical: 12 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
                    <TextInput value={k.ad} onChangeText={(m) => guncelle(i, { ad: m })} style={[girdi, { flex: 1, marginRight: 8, paddingVertical: 8 }]} maxLength={60} />
                    <Pressable onPress={() => setKalemler((l) => l.filter((_, j) => j !== i))} hitSlop={10}>
                      <Text style={{ color: t.tehlike, fontSize: 18 }}>✕</Text>
                    </Pressable>
                  </View>
                  <View style={{ flexDirection: 'row' }}>
                    {kcalAlan('gram', k.gram, (m) => guncelle(i, { gram: m }))}
                    {kcalAlan('kcal', k.kcal, (m) => guncelle(i, { kcal: m }))}
                    {kcalAlan('prot', k.p, (m) => guncelle(i, { p: m }))}
                    {kcalAlan('karb', k.k, (m) => guncelle(i, { k: m }))}
                    {kcalAlan('yağ', k.y, (m) => guncelle(i, { y: m }))}
                  </View>
                </Kart>
              ))}
              <Dugme baslik="+ Kalem ekle" dolu={false} onPress={() => setKalemler((l) => [...l, { ad: '', gram: '', kcal: '', p: '', k: '', y: '' }])} />
              <Dugme baslik={`${OGUNLER.find((o) => o.id === ogun).ad} öğününe ekle`} onPress={kaydet} stil={{ marginTop: 10 }} />
            </>
          ) : null}
        </ScrollView>
      </KeyboardAvoidingView>
    </Modal>
  );
}

function HedefBar({ ad, deger, hedef, renk }) {
  const t = useTema();
  return (
    <View style={{ flex: 1, marginRight: 8 }}>
      <Yazi soluk boy={11}>{ad}</Yazi>
      <Yazi kalin boy={14}>{`${Math.round(deger)}${hedef ? ` / ${hedef}` : ''} g`}</Yazi>
      <View style={{ height: 5, borderRadius: 3, backgroundColor: t.bos, overflow: 'hidden', marginTop: 3 }}>
        <View style={{ height: 5, width: `${hedef ? Math.min(100, (deger / hedef) * 100) : 0}%`, backgroundColor: renk }} />
      </View>
    </View>
  );
}

export default function Beslenme() {
  const t = useTema();
  const insets = useSafeAreaInsets();
  const { data, ogunEkle, ogunSil, suYaz, kayitliEkle, kayitliSil, ayarYaz } = useVeri();
  const bugun = gunAnahtar();
  const [gun, setGun] = useState(bugun);
  const [menu, setMenu] = useState(null); // eklenecek öğün id'si
  const [mod, setMod] = useState(null); // elle | kayitli | foto
  const [kcalModal, setKcalModal] = useState(false);
  const [bolum, setBolum] = useState('gunluk');
  const [bardakModal, setBardakModal] = useState(false);

  const noktalar = siraliNoktalar(data.weights);
  const trend = trendHesapla(noktalar);
  const kg = trend.length ? trend[trend.length - 1].kg : null;
  const a = analiz(data.profil, kg, data.settings.hedefKilo);
  const hedefKcal = a.makro ? a.makro.kcal : data.settings.kcalHedef;
  const bardakMl = data.settings.bardakMl || 250;
  const hedefSu = Math.max(1, Math.round(((a.su ? a.su.litre : 2) * 1000) / bardakMl));

  const kalemler = data.yemek.ogunler[gun] || [];
  const top = kalemler.reduce((o, k) => ({ kcal: o.kcal + (k.kcal || 0), p: o.p + (k.protein || 0), k: o.k + (k.karb || 0), y: o.y + (k.yag || 0) }), { kcal: 0, p: 0, k: 0, y: 0 });
  const su = data.yemek.su[gun] || 0;
  const aktif = (data.saat.gunler[gun] || {}).aktifKcal;
  const gunDegis = (n) => {
    const y = gunEkle(gun, n);
    if (y <= bugun) setGun(y);
  };

  const ekle = (k) => {
    ogunEkle(gun, { ogun: menu, ...k });
    setMod(null);
    setMenu(null);
  };

  const ok = (s, f, devre) => (
    <Pressable onPress={f} disabled={devre} hitSlop={10} style={{ paddingHorizontal: 14, opacity: devre ? 0.25 : 1 }}>
      <Text style={{ color: t.yazi, fontSize: 24 }}>{s}</Text>
    </Pressable>
  );

  return (
    <ScrollView style={{ flex: 1, backgroundColor: t.bg }} contentContainerStyle={{ paddingTop: insets.top + 16, paddingHorizontal: 16, paddingBottom: 24 }}>
      <BaslikSatiri baslik="Beslenme" stil={{ marginBottom: 12 }} />
      <Segment secenekler={[{ id: 'gunluk', ad: 'Günlük kayıt' }, { id: 'plan', ad: 'Öğün planı' }]} secili={bolum} onSec={setBolum} />
      {bolum === 'plan' ? <OgunPlani /> : null}
      {bolum === 'plan' ? null : (
      <>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginBottom: 10 }}>
        {ok('‹', () => gunDegis(-1))}
        <Yazi kalin boy={15} stil={{ minWidth: 170, textAlign: 'center' }}>{gun === bugun ? 'Bugün' : uzunTarih(gun)}</Yazi>
        {ok('›', () => gunDegis(1), gun >= bugun)}
      </View>

      <Kart>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 8 }}>
          <Yazi kalin boy={26}>{`${Math.round(top.kcal)}`}<Text style={{ fontSize: 14, color: t.soluk, fontWeight: '400' }}>{hedefKcal ? ` / ${hedefKcal} kcal` : ' kcal'}</Text></Yazi>
          {hedefKcal ? <Yazi boy={13} renk={top.kcal > hedefKcal ? t.tehlike : t.soluk}>{top.kcal > hedefKcal ? `${Math.round(top.kcal - hedefKcal)} fazla` : `${Math.round(hedefKcal - top.kcal)} kaldı`}</Yazi> : null}
        </View>
        <Bar oran={hedefKcal ? top.kcal / hedefKcal : 0} renk={hedefKcal && top.kcal > hedefKcal ? t.tehlike : t.ana} />
        <View style={{ flexDirection: 'row', marginTop: 12 }}>
          <HedefBar ad="Protein" deger={top.p} hedef={a.makro ? a.makro.p : null} renk="#2563EB" />
          <HedefBar ad="Karbonhidrat" deger={top.k} hedef={a.makro ? a.makro.k : null} renk="#CA8A04" />
          <HedefBar ad="Yağ" deger={top.y} hedef={a.makro ? a.makro.y : null} renk="#DB2777" />
        </View>
        {aktif != null ? <Yazi soluk boy={12} stil={{ marginTop: 10 }}>{`Saatin aktif kalorisi: ${aktif} kcal · yenen − aktif = ${Math.round(top.kcal - aktif)} kcal (bazal harcama hariç)`}</Yazi> : null}
        {!a.makro ? (
          <Pressable onPress={() => setKcalModal(true)}>
            <Yazi soluk boy={12} stil={{ marginTop: 10 }}>{hedefKcal ? 'Hedefi değiştirmek için dokun. ' : 'Hedef kalori yok. '}Yaş ve boyunu Vücut → Analiz'e girersen otomatik hesaplanır; ya da buraya dokunup elle gir.</Yazi>
          </Pressable>
        ) : null}
      </Kart>

      <Kart>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <Text style={{ fontSize: 24, marginRight: 10 }}>💧</Text>
          <View style={{ flex: 1 }}>
            <Yazi kalin boy={16}>{`${su} / ${hedefSu} bardak`}</Yazi>
            <Pressable onPress={() => setBardakModal(true)} hitSlop={6}>
              <Yazi soluk boy={12}>{`${String(Math.round(su * bardakMl / 100) / 10).replace('.', ',')} L · bardak ${bardakMl} ml (değiştir)`}</Yazi>
            </Pressable>
          </View>
          <Pressable onPress={() => suYaz(gun, su - 1)} style={{ width: 38, height: 38, borderRadius: 19, backgroundColor: t.bos, alignItems: 'center', justifyContent: 'center', marginRight: 8 }}>
            <Text style={{ color: t.yazi, fontSize: 22, fontWeight: '700' }}>−</Text>
          </Pressable>
          <Pressable onPress={() => suYaz(gun, su + 1)} style={{ width: 38, height: 38, borderRadius: 19, backgroundColor: '#2563EB', alignItems: 'center', justifyContent: 'center' }}>
            <Text style={{ color: '#fff', fontSize: 22, fontWeight: '700' }}>+</Text>
          </Pressable>
        </View>
        <View style={{ marginTop: 10 }}>
          <Bar oran={su / hedefSu} renk="#2563EB" />
        </View>
      </Kart>

      {OGUNLER.map((o) => {
        const liste = kalemler.filter((k) => k.ogun === o.id);
        const kc = liste.reduce((a2, k) => a2 + (k.kcal || 0), 0);
        return (
          <Kart key={o.id} stil={{ paddingVertical: 12 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Text style={{ fontSize: 20, marginRight: 8 }}>{o.ik}</Text>
              <Yazi kalin boy={16} stil={{ flex: 1 }}>{o.ad}</Yazi>
              <Yazi soluk boy={13} stil={{ marginRight: 12 }}>{kc ? `${Math.round(kc)} kcal` : ''}</Yazi>
              <Pressable onPress={() => setMenu(o.id)} hitSlop={8} style={{ paddingHorizontal: 14, paddingVertical: 6, borderRadius: 16, backgroundColor: t.ana + '22' }}>
                <Text style={{ color: t.ana, fontWeight: '800' }}>+ Ekle</Text>
              </Pressable>
            </View>
            {liste.map((k) => (
              <View key={k.id} style={{ flexDirection: 'row', alignItems: 'center', paddingTop: 10 }}>
                <View style={{ flex: 1 }}>
                  <Yazi boy={14}>{k.tahmin ? '📷 ' : ''}{k.ad}</Yazi>
                  <Yazi soluk boy={12}>{`${k.kcal} kcal · P ${k.protein || 0} · K ${k.karb || 0} · Y ${k.yag || 0}${k.tahmin ? ' · tahmin' : ''}`}</Yazi>
                </View>
                <Pressable
                  onPress={() => {
                    kayitliEkle({ ad: k.ad, kcal: k.kcal, protein: k.protein, karb: k.karb, yag: k.yag });
                    Alert.alert('Kaydedildi', `"${k.ad}" kayıtlı yemeklere eklendi.`);
                  }}
                  hitSlop={8}
                  style={{ paddingHorizontal: 8 }}
                >
                  <Text style={{ fontSize: 16 }}>⭐</Text>
                </Pressable>
                <Pressable onPress={() => ogunSil(gun, k.id)} hitSlop={8} style={{ paddingHorizontal: 6 }}>
                  <Text style={{ color: t.tehlike, fontSize: 16 }}>✕</Text>
                </Pressable>
              </View>
            ))}
          </Kart>
        );
      })}

      <Yazi soluk boy={11} stil={{ textAlign: 'center' }}>Fotoğraf ve kalori değerleri tahmindir; kesin ölçüm değildir.</Yazi>
      </>
      )}

      <Modal visible={!!menu && !mod} transparent animationType="fade" onRequestClose={() => setMenu(null)}>
        <Pressable onPress={() => setMenu(null)} style={{ flex: 1, backgroundColor: '#0008', justifyContent: 'flex-end' }}>
          <View style={{ backgroundColor: t.kart, borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 18, paddingBottom: insets.bottom + 18 }}>
            <Yazi kalin boy={17} stil={{ marginBottom: 12 }}>{`${(OGUNLER.find((x) => x.id === menu) || {}).ad || ''} için ekle`}</Yazi>
            <Dugme baslik="📷  Fotoğrafla kalori hesapla" onPress={() => setMod('foto')} />
            <Dugme baslik="🍲  Hazır yemek listesi" dolu={false} onPress={() => setMod('hazir')} stil={{ marginTop: 8 }} />
            <Dugme baslik="✍️  Elle ekle" dolu={false} onPress={() => setMod('elle')} stil={{ marginTop: 8 }} />
            <Dugme baslik={`⭐  Kayıtlı yemeklerden (${data.yemek.kayitli.length})`} dolu={false} onPress={() => setMod('kayitli')} stil={{ marginTop: 8 }} />
          </View>
        </Pressable>
      </Modal>

      {mod === 'hazir' ? <YemekSecici ogun={menu} kayitli={data.yemek.kayitli} onKapat={() => setMod(null)} onEkle={(k) => ekle(k)} /> : null}
      {mod === 'elle' ? (
        <ElleModal
          onKapat={() => setMod(null)}
          onKaydet={(k, fav) => {
            if (fav) kayitliEkle(k);
            ekle(k);
          }}
        />
      ) : null}
      {mod === 'kayitli' ? (
        <KayitliModal liste={data.yemek.kayitli} onKapat={() => setMod(null)} onSil={kayitliSil} onSec={(k) => ekle({ ad: k.ad, kcal: k.kcal, protein: k.protein, karb: k.karb, yag: k.yag })} />
      ) : null}
      {mod === 'foto' ? (
        <FotoAkis
          ogun={menu}
          apiAnahtar={data.settings.apiAnahtar}
          onKapat={() => setMod(null)}
          onKaydet={(liste) => {
            for (const k of liste) ogunEkle(gun, { ogun: menu, ...k });
            setMod(null);
            setMenu(null);
          }}
        />
      ) : null}
      <SayiModal gorunur={bardakModal} baslik="Bardak boyutu" deger={bardakMl} birim="ml" onKapat={() => setBardakModal(false)} onKaydet={(v) => { ayarYaz({ bardakMl: Math.max(100, Math.min(1000, v)) }); setBardakModal(false); }} />
      <SayiModal gorunur={kcalModal} baslik="Günlük kalori hedefi" deger={data.settings.kcalHedef || ''} birim="kcal" onKapat={() => setKcalModal(false)} onKaydet={(v) => { ayarYaz({ kcalHedef: v > 0 ? v : null }); setKcalModal(false); }} />
    </ScrollView>
  );
}
