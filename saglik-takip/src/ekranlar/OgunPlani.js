import React, { useState } from 'react';
import { View, Text, Pressable, Modal, TextInput, ScrollView, Share, KeyboardAvoidingView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useVeri } from '../store';
import { useTema } from '../theme';
import { Kart, Yazi, Dugme, Chip, Bar, useGiris } from '../ui';
import { gunAnahtar, gunEkle, haftaBasi, haftaGunu, GUN_KISA, uzunTarih, kisaTarih, tarihe } from '../dates';
import { analiz } from '../profil';
import { siraliNoktalar, trendHesapla } from '../kilo';
import { YEMEKLER, OGUN_ADLARI, kalemYap, planOlustur, gunToplam, alisverisListesi } from '../yemeklib';

const OGUNLER = [
  { id: 'kahvalti', ik: '🌅' },
  { id: 'ogle', ik: '☀️' },
  { id: 'aksam', ik: '🌙' },
  { id: 'ara', ik: '🍎' },
];
const sayi = (m) => {
  const v = parseFloat(String(m).replace(',', '.'));
  return isFinite(v) && v >= 0 ? v : 0;
};

function EkleModal({ ogun, kayitli, onEkle, onKapat }) {
  const t = useTema();
  const girdi = useGiris();
  const insets = useSafeAreaInsets();
  const [ara, setAra] = useState('');
  const [elle, setElle] = useState(false);
  const [ad, setAd] = useState('');
  const [kcal, setKcal] = useState('');
  const q = ara.trim().toLowerCase();
  const liste = YEMEKLER.filter((y) => !q || y.ad.toLowerCase().includes(q));
  const kay = kayitli.filter((k) => !q || k.ad.toLowerCase().includes(q));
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
                  <Pressable key={k.id} onPress={() => onEkle({ ogun, ad: k.ad, porsiyon: '', carpan: 1, kcal: k.kcal, protein: k.protein || 0, karb: k.karb || 0, yag: k.yag || 0 })} style={{ padding: 13, borderBottomWidth: i === kay.length - 1 ? 0 : 0.5, borderBottomColor: t.cizgi }}>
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
              <Pressable key={y.id} onPress={() => onEkle({ ogun, ...kalemYap(ogun, y, 1) })} style={{ padding: 13, borderBottomWidth: i === liste.length - 1 ? 0 : 0.5, borderBottomColor: t.cizgi }}>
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
              <Dugme baslik="Plana ekle" devre={!ad.trim() || sayi(kcal) <= 0} onPress={() => onEkle({ ogun, ad: ad.trim(), porsiyon: '', carpan: 1, kcal: Math.round(sayi(kcal)), protein: 0, karb: 0, yag: 0 })} stil={{ marginTop: 10 }} />
            </Kart>
          ) : null}
        </ScrollView>
      </KeyboardAvoidingView>
    </Modal>
  );
}

function OtomatikModal({ varsayilanKcal, gunler, bugun, onUygula, onKapat }) {
  const t = useTema();
  const girdi = useGiris();
  const [kapsam, setKapsam] = useState('hafta');
  const [diyet, setDiyet] = useState('her');
  const [kcal, setKcal] = useState(String(varsayilanKcal));
  const kcalSayi = Math.round(sayi(kcal));
  const kalanGunler = gunler.filter((g) => g >= bugun);
  return (
    <Modal visible transparent animationType="fade" onRequestClose={onKapat}>
      <KeyboardAvoidingView behavior="padding" style={{ flex: 1, backgroundColor: '#0008', justifyContent: 'center', padding: 20 }}>
        <View style={{ backgroundColor: t.kart, borderRadius: 18, padding: 18 }}>
          <Yazi kalin boy={17} stil={{ marginBottom: 10 }}>Otomatik öğün planı</Yazi>
          <Yazi soluk boy={13} stil={{ marginBottom: 6 }}>Hangi günler?</Yazi>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
            <Chip secili={kapsam === 'hafta'} onPress={() => setKapsam('hafta')}>{`Bu hafta (${kalanGunler.length} gün)`}</Chip>
            <Chip secili={kapsam === 'sonraki'} onPress={() => setKapsam('sonraki')}>Gelecek hafta</Chip>
            <Chip secili={kapsam === 'iki'} onPress={() => setKapsam('iki')}>İki hafta</Chip>
          </View>
          <Yazi soluk boy={13} stil={{ marginBottom: 6 }}>Beslenme tarzı</Yazi>
          <View style={{ flexDirection: 'row' }}>
            <Chip secili={diyet === 'her'} onPress={() => setDiyet('her')}>Her şey</Chip>
            <Chip secili={diyet === 'veg'} onPress={() => setDiyet('veg')}>Vejetaryen</Chip>
          </View>
          <Yazi soluk boy={13} stil={{ marginBottom: 6 }}>Günlük kalori hedefi</Yazi>
          <TextInput value={kcal} onChangeText={setKcal} keyboardType="number-pad" style={girdi} />
          <Yazi soluk boy={12} stil={{ marginTop: 8 }}>Daha önce "yedim" işaretlediğin öğünler korunur, diğer planlar değişir. Değerler yaklaşıktır; bir diyetisyenin planının yerini tutmaz.</Yazi>
          <View style={{ flexDirection: 'row', marginTop: 14 }}>
            <Dugme baslik="Vazgeç" dolu={false} renk={t.soluk} onPress={onKapat} stil={{ flex: 1, marginRight: 8 }} />
            <Dugme baslik="Planla" devre={kcalSayi < 1000 || kcalSayi > 4500} onPress={() => onUygula({ kapsam, diyet, kcal: kcalSayi })} stil={{ flex: 1 }} />
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

function AlisverisModal({ liste, onKapat }) {
  const t = useTema();
  const insets = useSafeAreaInsets();
  const metin = liste.map((x) => `• ${x.ad} — ${String(Math.round(x.adet * 100) / 100).replace('.', ',')} porsiyon${x.porsiyon ? ` (${x.porsiyon})` : ''}`).join('\n');
  return (
    <Modal visible animationType="slide" onRequestClose={onKapat}>
      <View style={{ flex: 1, backgroundColor: t.bg, paddingTop: insets.top + 8 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingBottom: 10 }}>
          <Yazi kalin boy={20} stil={{ flex: 1 }}>Alışveriş listesi</Yazi>
          <Pressable onPress={onKapat} hitSlop={10}>
            <Text style={{ color: t.ana, fontWeight: '800', fontSize: 15 }}>Kapat</Text>
          </Pressable>
        </View>
        <ScrollView contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: insets.bottom + 20 }}>
          <Yazi soluk boy={13} stil={{ marginBottom: 8 }}>Seçili haftanın henüz yenmemiş planlı öğünlerinden. Porsiyon sayısı, her yemeğin ölçüsüne göre alınacak miktarı gösterir.</Yazi>
          {liste.length ? (
            <View style={{ backgroundColor: t.kart, borderRadius: 14 }}>
              {liste.map((x, i) => (
                <View key={x.ad} style={{ flexDirection: 'row', padding: 13, borderBottomWidth: i === liste.length - 1 ? 0 : 0.5, borderBottomColor: t.cizgi }}>
                  <Yazi boy={15} stil={{ flex: 1 }}>{x.ad}</Yazi>
                  <Yazi soluk boy={14}>{`${String(Math.round(x.adet * 100) / 100).replace('.', ',')} porsiyon`}</Yazi>
                </View>
              ))}
            </View>
          ) : (
            <Kart><Yazi soluk>Bu hafta için planlı öğün yok.</Yazi></Kart>
          )}
          {liste.length ? <Dugme baslik="Listeyi paylaş / kopyala" onPress={() => Share.share({ message: `Alışveriş listesi\n${metin}` }).catch(() => {})} stil={{ marginTop: 14 }} /> : null}
        </ScrollView>
      </View>
    </Modal>
  );
}

export default function OgunPlani() {
  const t = useTema();
  const { data, planEkle, planSil, planGunleriYaz, planTemizle, planYenildiDegis } = useVeri();
  const bugun = gunAnahtar();
  const [ofset, setOfset] = useState(0);
  const hb = gunEkle(haftaBasi(bugun), ofset * 7);
  const gunler = Array.from({ length: 7 }, (_, i) => gunEkle(hb, i));
  const [sec, setSec] = useState(bugun);
  const secili = gunler.includes(sec) ? sec : gunler[0];
  const [ekle, setEkle] = useState(null);
  const [otomatik, setOtomatik] = useState(false);
  const [alisveris, setAlisveris] = useState(false);

  const noktalar = siraliNoktalar(data.weights);
  const trend = trendHesapla(noktalar);
  const kg = trend.length ? trend[trend.length - 1].kg : null;
  const a = analiz(data.profil, kg, data.settings.hedefKilo);
  const hedefKcal = a.makro ? a.makro.kcal : data.settings.kcalHedef || 2000;

  const plan = data.yemek.plan;
  const liste = plan[secili] || [];
  const top = gunToplam(liste);
  const gecmisMi = secili <= bugun;

  const uygula = ({ kapsam, diyet, kcal }) => {
    const haftalar = kapsam === 'hafta' ? [0] : kapsam === 'sonraki' ? [1] : [0, 1];
    const hedefGunler = [];
    for (const h of haftalar) for (let i = 0; i < 7; i++) {
      const g = gunEkle(haftaBasi(bugun), h * 7 + i);
      if (g >= bugun) hedefGunler.push(g);
    }
    planGunleriYaz(planOlustur({ kcal, diyet, gunler: hedefGunler }));
    setOtomatik(false);
    if (hedefGunler.length) {
      setOfset(kapsam === 'sonraki' ? 1 : 0);
      setSec(hedefGunler[0]);
    }
  };

  const hedefAlisveris = gunler.filter((g) => g >= bugun);
  const dolu = (g) => (plan[g] || []).length > 0;

  return (
    <View>
      <View style={{ flexDirection: 'row', marginBottom: 10 }}>
        <Chip secili={ofset === 0} onPress={() => setOfset(0)}>Bu hafta</Chip>
        <Chip secili={ofset === 1} onPress={() => setOfset(1)}>Gelecek hafta</Chip>
      </View>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 }}>
        {gunler.map((g) => {
          const s = g === secili;
          return (
            <Pressable key={g} onPress={() => setSec(g)} style={{ flex: 1, alignItems: 'center', paddingVertical: 8, marginHorizontal: 2, borderRadius: 12, backgroundColor: s ? t.ana : t.kart }}>
              <Text style={{ fontSize: 11, color: s ? t.anaYazi : t.soluk, fontWeight: '700' }}>{GUN_KISA[haftaGunu(g)]}</Text>
              <Text style={{ fontSize: 16, color: s ? t.anaYazi : t.yazi, fontWeight: '800' }}>{tarihe(g).getDate()}</Text>
              <View style={{ width: 5, height: 5, borderRadius: 3, marginTop: 3, backgroundColor: dolu(g) ? (s ? t.anaYazi : t.ana) : 'transparent' }} />
            </Pressable>
          );
        })}
      </View>

      <Kart>
        <Yazi soluk boy={13}>{uzunTarih(secili)}</Yazi>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', marginVertical: 6 }}>
          <Yazi kalin boy={24}>{`${Math.round(top.kcal)}`}<Text style={{ fontSize: 14, color: t.soluk, fontWeight: '400' }}>{` / ${hedefKcal} kcal planlandı`}</Text></Yazi>
        </View>
        <Bar oran={top.kcal / hedefKcal} renk={top.kcal > hedefKcal * 1.1 ? t.tehlike : t.ana} />
        {top.kcal ? <Yazi soluk boy={12} stil={{ marginTop: 8 }}>{`Protein ${Math.round(top.p)} g · Karbonhidrat ${Math.round(top.k)} g · Yağ ${Math.round(top.y)} g`}</Yazi> : <Yazi soluk boy={12} stil={{ marginTop: 8 }}>Bu gün için plan yok. Aşağıdan öğün ekle ya da otomatik planla.</Yazi>}
      </Kart>

      {OGUNLER.map((o) => {
        const l = liste.filter((k) => k.ogun === o.id);
        const kc = l.reduce((x, k) => x + (k.kcal || 0), 0);
        return (
          <Kart key={o.id} stil={{ paddingVertical: 12 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Text style={{ fontSize: 20, marginRight: 8 }}>{o.ik}</Text>
              <Yazi kalin boy={16} stil={{ flex: 1 }}>{OGUN_ADLARI[o.id]}</Yazi>
              <Yazi soluk boy={13} stil={{ marginRight: 12 }}>{kc ? `${Math.round(kc)} kcal` : ''}</Yazi>
              <Pressable onPress={() => setEkle(o.id)} hitSlop={8} style={{ paddingHorizontal: 14, paddingVertical: 6, borderRadius: 16, backgroundColor: t.ana + '22' }}>
                <Text style={{ color: t.ana, fontWeight: '800' }}>+ Ekle</Text>
              </Pressable>
            </View>
            {l.map((k) => (
              <View key={k.id} style={{ flexDirection: 'row', alignItems: 'center', paddingTop: 10 }}>
                <Pressable
                  onPress={() => gecmisMi && planYenildiDegis(secili, k.id)}
                  disabled={!gecmisMi}
                  hitSlop={6}
                  style={{ width: 28, height: 28, borderRadius: 14, borderWidth: 2, borderColor: k.yenildi ? t.ana : t.cizgi, backgroundColor: k.yenildi ? t.ana : 'transparent', alignItems: 'center', justifyContent: 'center', marginRight: 10, opacity: gecmisMi ? 1 : 0.4 }}
                >
                  <Text style={{ color: '#fff', fontWeight: '800', fontSize: 14 }}>{k.yenildi ? '✓' : ''}</Text>
                </Pressable>
                <View style={{ flex: 1 }}>
                  <Yazi boy={14} soluk={k.yenildi}>{k.ad}</Yazi>
                  <Yazi soluk boy={12}>{`${k.porsiyon ? k.porsiyon + ' · ' : ''}${k.kcal} kcal · P ${Math.round(k.protein || 0)}`}</Yazi>
                </View>
                <Pressable onPress={() => planSil(secili, k.id)} hitSlop={8} style={{ paddingHorizontal: 6 }}>
                  <Text style={{ color: t.tehlike, fontSize: 16 }}>✕</Text>
                </Pressable>
              </View>
            ))}
          </Kart>
        );
      })}
      {!gecmisMi && liste.length ? <Yazi soluk boy={12} stil={{ textAlign: 'center', marginBottom: 8 }}>Yediğinde ✓'e dokun: öğün günlük kaydına işlenir (ileri günler için o gün açılır).</Yazi> : null}

      <Dugme baslik="✨  Otomatik planla" onPress={() => setOtomatik(true)} />
      <View style={{ flexDirection: 'row', marginTop: 8 }}>
        <Dugme baslik="🛒  Alışveriş listesi" dolu={false} onPress={() => setAlisveris(true)} stil={{ flex: 1, marginRight: 8 }} />
        <Dugme baslik="Günü temizle" dolu={false} renk={t.tehlike} onPress={() => planTemizle([secili])} />
      </View>
      <Yazi soluk boy={11} stil={{ textAlign: 'center', marginTop: 12 }}>Hazır yemek değerleri yaklaşıktır; porsiyon ve pişirme yöntemine göre değişir.</Yazi>

      {ekle ? (
        <EkleModal
          ogun={ekle}
          kayitli={data.yemek.kayitli}
          onKapat={() => setEkle(null)}
          onEkle={(k) => {
            planEkle(secili, k);
            setEkle(null);
          }}
        />
      ) : null}
      {otomatik ? <OtomatikModal varsayilanKcal={hedefKcal} gunler={gunler} bugun={bugun} onUygula={uygula} onKapat={() => setOtomatik(false)} /> : null}
      {alisveris ? <AlisverisModal liste={alisverisListesi(plan, hedefAlisveris)} onKapat={() => setAlisveris(false)} /> : null}
    </View>
  );
}
