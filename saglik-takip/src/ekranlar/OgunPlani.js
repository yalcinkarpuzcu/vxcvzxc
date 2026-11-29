import React, { useState } from 'react';
import { View, Text, Pressable, Modal, TextInput, ScrollView, Share, KeyboardAvoidingView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useVeri } from '../store';
import { useTema } from '../theme';
import { Kart, Yazi, Dugme, Chip, Bar, useGiris } from '../ui';
import { gunAnahtar, gunEkle, haftaBasi, haftaGunu, GUN_KISA, uzunTarih, kisaTarih, tarihe } from '../dates';
import { analiz } from '../profil';
import { siraliNoktalar, trendHesapla } from '../kilo';
import { YEMEKLER, OGUN_ADLARI, KATEGORILER, planOlustur, ogunAlternatifi, gunToplam, alisverisListesi } from '../yemeklib';
import YemekSecici from '../YemekSecici';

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

function OtomatikModal({ varsayilanKcal, gunler, bugun, tercih, onUygula, onKapat }) {
  const t = useTema();
  const girdi = useGiris();
  const [kapsam, setKapsam] = useState('hafta');
  const [diyet, setDiyet] = useState(tercih.diyet || 'her');
  const [haric, setHaric] = useState(tercih.haric || []);
  const [haricAcik, setHaricAcik] = useState(false);
  const [kcal, setKcal] = useState(String(varsayilanKcal));
  const kcalSayi = Math.round(sayi(kcal));
  const kalanGunler = gunler.filter((g) => g >= bugun);
  const degis = (id) => setHaric(haric.includes(id) ? haric.filter((x) => x !== id) : [...haric, id]);
  return (
    <Modal visible transparent animationType="fade" onRequestClose={onKapat}>
      <KeyboardAvoidingView behavior="padding" style={{ flex: 1, backgroundColor: '#0008', justifyContent: 'center', padding: 20 }}>
        <View style={{ backgroundColor: t.kart, borderRadius: 18, padding: 18, maxHeight: '92%' }}>
          <ScrollView keyboardShouldPersistTaps="handled">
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
            <Pressable onPress={() => setHaricAcik(!haricAcik)} style={{ paddingVertical: 4, marginBottom: 6 }}>
              <Yazi soluk boy={13}>{`${haricAcik ? '▾' : '▸'} Sevmediğim yemekler${haric.length ? ` (${haric.length} seçili)` : ''}`}</Yazi>
            </Pressable>
            {haricAcik ? (
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginBottom: 6 }}>
                {YEMEKLER.map((y) => (
                  <Chip key={y.id} secili={haric.includes(y.id)} renk={t.tehlike} onPress={() => degis(y.id)}>{y.ad}</Chip>
                ))}
              </View>
            ) : null}
            <Yazi soluk boy={13} stil={{ marginBottom: 6 }}>Günlük kalori hedefi</Yazi>
            <TextInput value={kcal} onChangeText={setKcal} keyboardType="number-pad" style={girdi} />
            <Yazi soluk boy={12} stil={{ marginTop: 8 }}>Daha önce "yedim" işaretlediğin öğünler korunur, diğer planlar değişir. Her basışta farklı bir plan çıkar. Değerler yaklaşıktır; diyetisyen planının yerini tutmaz.</Yazi>
            <View style={{ flexDirection: 'row', marginTop: 14 }}>
              <Dugme baslik="Vazgeç" dolu={false} renk={t.soluk} onPress={onKapat} stil={{ flex: 1, marginRight: 8 }} />
              <Dugme baslik="Planla" devre={kcalSayi < 1000 || kcalSayi > 4500} onPress={() => onUygula({ kapsam, diyet, haric, kcal: kcalSayi })} stil={{ flex: 1 }} />
            </View>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

function PorsiyonModal({ kalem, onKaydet, onKapat }) {
  const t = useTema();
  const [c, setC] = useState(kalem.carpan || 1);
  const o = c / (kalem.carpan || 1);
  return (
    <Modal visible transparent animationType="fade" onRequestClose={onKapat}>
      <View style={{ flex: 1, backgroundColor: '#0008', justifyContent: 'center', padding: 24 }}>
        <View style={{ backgroundColor: t.kart, borderRadius: 18, padding: 18 }}>
          <Yazi kalin boy={17}>{kalem.ad}</Yazi>
          <Yazi soluk boy={13} stil={{ marginBottom: 12 }}>Porsiyonu değiştir</Yazi>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}>
            <Pressable onPress={() => setC(Math.max(0.25, Math.round((c - 0.25) * 100) / 100))} style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: t.bos, alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ color: t.yazi, fontSize: 24, fontWeight: '700' }}>−</Text>
            </Pressable>
            <Yazi kalin boy={22} stil={{ minWidth: 150, textAlign: 'center' }}>{`${String(c).replace('.', ',')} porsiyon`}</Yazi>
            <Pressable onPress={() => setC(Math.min(4, Math.round((c + 0.25) * 100) / 100))} style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: t.bos, alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ color: t.yazi, fontSize: 24, fontWeight: '700' }}>+</Text>
            </Pressable>
          </View>
          <Yazi soluk boy={13} stil={{ textAlign: 'center', marginTop: 10 }}>{`${Math.round(kalem.kcal * o)} kcal · P ${Math.round(kalem.protein * o)} · K ${Math.round(kalem.karb * o)} · Y ${Math.round(kalem.yag * o)}`}</Yazi>
          <View style={{ flexDirection: 'row', marginTop: 16 }}>
            <Dugme baslik="Vazgeç" dolu={false} renk={t.soluk} onPress={onKapat} stil={{ flex: 1, marginRight: 8 }} />
            <Dugme baslik="Kaydet" onPress={() => onKaydet(c)} stil={{ flex: 1 }} />
          </View>
        </View>
      </View>
    </Modal>
  );
}

const miktarYaz = (x) => `${String(Math.round(x.miktar * 100) / 100).replace('.', ',')} ${x.birim}`;

function AlisverisModal({ liste, onKapat }) {
  const t = useTema();
  const insets = useSafeAreaInsets();
  const metin = KATEGORILER.map((k) => {
    const l = liste.filter((x) => x.kategori === k.id);
    return l.length ? `${k.ad}\n${l.map((x) => `• ${x.ad} — ${miktarYaz(x)}`).join('\n')}` : null;
  }).filter(Boolean).join('\n\n');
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
          <Yazi soluk boy={13} stil={{ marginBottom: 8 }}>Seçili haftanın henüz yenmemiş planlı öğünlerinin çiğ malzemeleri. Miktarlar yaklaşıktır.</Yazi>
          {liste.length ? (
            KATEGORILER.map((k) => {
              const l = liste.filter((x) => x.kategori === k.id);
              if (!l.length) return null;
              return (
                <View key={k.id} style={{ marginBottom: 10 }}>
                  <Text style={{ color: t.soluk, fontSize: 12, fontWeight: '800', marginVertical: 6 }}>{k.ad.toUpperCase()}</Text>
                  <View style={{ backgroundColor: t.kart, borderRadius: 14 }}>
                    {l.map((x, i) => (
                      <View key={x.ad + x.birim} style={{ flexDirection: 'row', padding: 13, borderBottomWidth: i === l.length - 1 ? 0 : 0.5, borderBottomColor: t.cizgi }}>
                        <Yazi boy={15} stil={{ flex: 1 }}>{x.ad}</Yazi>
                        <Yazi soluk boy={14}>{miktarYaz(x)}</Yazi>
                      </View>
                    ))}
                  </View>
                </View>
              );
            })
          ) : (
            <Kart><Yazi soluk>Bu hafta için planlı öğün yok.</Yazi></Kart>
          )}
          {liste.length ? <Dugme baslik="Listeyi paylaş / kopyala" onPress={() => Share.share({ message: `Alışveriş listesi\n\n${metin}` }).catch(() => {})} stil={{ marginTop: 6 }} /> : null}
        </ScrollView>
      </View>
    </Modal>
  );
}

export default function OgunPlani() {
  const t = useTema();
  const { data, planEkle, planSil, planGunleriYaz, planTemizle, planYenildiDegis, planKalemGuncelle, planOgunDegistir, ayarYaz } = useVeri();
  const bugun = gunAnahtar();
  const [ofset, setOfset] = useState(0);
  const hb = gunEkle(haftaBasi(bugun), ofset * 7);
  const gunler = Array.from({ length: 7 }, (_, i) => gunEkle(hb, i));
  const [sec, setSec] = useState(bugun);
  const secili = gunler.includes(sec) ? sec : gunler[0];
  const [ekle, setEkle] = useState(null);
  const [otomatik, setOtomatik] = useState(false);
  const [alisveris, setAlisveris] = useState(false);
  const [porsiyon, setPorsiyon] = useState(null); // düzenlenen kalem
  const [sayac, setSayac] = useState(0);

  const noktalar = siraliNoktalar(data.weights);
  const trend = trendHesapla(noktalar);
  const kg = trend.length ? trend[trend.length - 1].kg : null;
  const a = analiz(data.profil, kg, data.settings.hedefKilo);
  const hedefKcal = a.makro ? a.makro.kcal : data.settings.kcalHedef || 2000;

  const plan = data.yemek.plan;
  const liste = plan[secili] || [];
  const top = gunToplam(liste);
  const gecmisMi = secili <= bugun;

  const tercih = data.settings.yemekTercih || { diyet: 'her', haric: [] };

  const uygula = ({ kapsam, diyet, haric, kcal }) => {
    const haftalar = kapsam === 'hafta' ? [0] : kapsam === 'sonraki' ? [1] : [0, 1];
    const hedefGunler = [];
    for (const h of haftalar) for (let i = 0; i < 7; i++) {
      const g = gunEkle(haftaBasi(bugun), h * 7 + i);
      if (g >= bugun) hedefGunler.push(g);
    }
    ayarYaz({ yemekTercih: { diyet, haric } });
    planGunleriYaz(planOlustur({ kcal, diyet, gunler: hedefGunler, haric, tohum: Math.floor(Math.random() * 6) }));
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
              {l.some((k) => !k.yenildi) ? (
                <Pressable
                  onPress={() => {
                    setSayac(sayac + 1);
                    planOgunDegistir(secili, o.id, ogunAlternatifi({ ogun: o.id, mevcut: l.filter((k) => !k.yenildi), diyet: tercih.diyet, haric: tercih.haric, tohum: sayac + 1 }));
                  }}
                  hitSlop={8}
                  accessibilityLabel="Başka öner"
                  style={{ paddingHorizontal: 10, paddingVertical: 6, marginRight: 6, borderRadius: 16, backgroundColor: t.bos }}
                >
                  <Text style={{ fontSize: 14 }}>🔄</Text>
                </Pressable>
              ) : null}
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
                <Pressable style={{ flex: 1 }} onPress={() => !k.yenildi && setPorsiyon(k)}>
                  <Yazi boy={14} soluk={k.yenildi}>{k.ad}</Yazi>
                  <Yazi soluk boy={12}>{`${k.porsiyon ? k.porsiyon + ' · ' : ''}${k.kcal} kcal · P ${Math.round(k.protein || 0)}`}</Yazi>
                </Pressable>
                <Pressable onPress={() => planSil(secili, k.id)} hitSlop={8} style={{ paddingHorizontal: 6 }}>
                  <Text style={{ color: t.tehlike, fontSize: 16 }}>✕</Text>
                </Pressable>
              </View>
            ))}
          </Kart>
        );
      })}
      {liste.length ? <Yazi soluk boy={12} stil={{ textAlign: 'center', marginBottom: 8 }}>{gecmisMi ? 'Yediğine ✓ ile işaretle, porsiyonu değiştirmek için yemeğe dokun, 🔄 ile başka bir öğün öner.' : 'Porsiyonu değiştirmek için yemeğe dokun, 🔄 ile başka bir öğün öner. ✓ o gün açılır.'}</Yazi> : null}

      <Dugme baslik="✨  Otomatik planla" onPress={() => setOtomatik(true)} />
      <View style={{ flexDirection: 'row', marginTop: 8 }}>
        <Dugme baslik="🛒  Alışveriş listesi" dolu={false} onPress={() => setAlisveris(true)} stil={{ flex: 1, marginRight: 8 }} />
        <Dugme baslik="Günü temizle" dolu={false} renk={t.tehlike} onPress={() => planTemizle([secili])} />
      </View>
      <Yazi soluk boy={11} stil={{ textAlign: 'center', marginTop: 12 }}>Hazır yemek değerleri yaklaşıktır; porsiyon ve pişirme yöntemine göre değişir.</Yazi>

      {ekle ? (
        <YemekSecici
          ogun={ekle}
          kayitli={data.yemek.kayitli}
          onKapat={() => setEkle(null)}
          onEkle={(k) => {
            planEkle(secili, k);
            setEkle(null);
          }}
        />
      ) : null}
      {porsiyon ? <PorsiyonModal kalem={porsiyon} onKapat={() => setPorsiyon(null)} onKaydet={(c) => { planKalemGuncelle(secili, porsiyon.id, c); setPorsiyon(null); }} /> : null}
      {otomatik ? <OtomatikModal varsayilanKcal={hedefKcal} gunler={gunler} bugun={bugun} tercih={tercih} onUygula={uygula} onKapat={() => setOtomatik(false)} /> : null}
      {alisveris ? <AlisverisModal liste={alisverisListesi(plan, hedefAlisveris)} onKapat={() => setAlisveris(false)} /> : null}
    </View>
  );
}
