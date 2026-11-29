import React, { useState } from 'react';
import { ScrollView, View, Text, Pressable, TextInput, Keyboard } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useVeri } from '../store';
import { useTema, RENKLER } from '../theme';
import { Kart, Yazi, Dugme, Chip, Bar, SayiModal } from '../ui';
import { hazirlik } from '../hazirlik';
import { gunAnahtar, uzunTarih, haftaGunu } from '../dates';
import { hareketAdi } from '../antrenmanlib';
import { OGUN_ADLARI } from '../yemeklib';
import * as S from '../streak';
import { useNav } from '../nav';
import { siraliNoktalar, trendHesapla, parseKg } from '../kilo';

const ORNEKLER = [
  { ad: 'Su iç', ikon: '💧', hedef: 8, birim: 'bardak' },
  { ad: 'Spor yap', ikon: '🏃' },
  { ad: 'Kitap oku', ikon: '📚', hedef: 20, birim: 'sayfa' },
  { ad: '10.000 adım', ikon: '🚶', hedef: 10000, birim: 'adım' },
  { ad: 'Erken uyu', ikon: '😴' },
];

function Satir({ h, logs, bugun }) {
  const t = useTema();
  const { girdiYaz } = useVeri();
  const { openDetay } = useNav();
  const [sayiModal, setSayiModal] = useState(false);
  const e = S.girdi(logs, h, bugun);
  const yapildi = S.yapildiMi(h, e);
  const izinli = S.izinliMi(e);
  const sr = S.seri(h, logs, bugun);
  const deger = (e && e.v) || 0;
  const adim = h.hedef ? S.miktarAdimi(h.hedef) : 1;

  let alt;
  if (h.tur === 'haftada') {
    alt = `Bu hafta ${S.buHaftaSayisi(h, logs, bugun)}/${h.n}` + (sr.mevcut ? `  ·  🔥 ${sr.mevcut} hafta` : '');
  } else {
    alt = sr.mevcut ? (h.hedef ? `🔥 ${sr.mevcut} gün` : `🔥 ${sr.mevcut} gündür üst üste`) : S.sikliYazi(h);
  }
  if (izinli) alt = 'İzinli gün: seri bozulmaz';

  const daire = (
    <Pressable
      onPress={() => girdiYaz(h.id, bugun, S.tikla(h, e))}
      onLongPress={() => girdiYaz(h.id, bugun, izinli ? null : { d: 'i' })}
      hitSlop={8}
      style={{
        width: 40,
        height: 40,
        borderRadius: 20,
        borderWidth: 2.5,
        borderColor: yapildi ? h.renk : izinli ? t.izin : t.cizgi,
        backgroundColor: yapildi ? h.renk : izinli ? t.izin : 'transparent',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Text style={{ color: '#fff', fontSize: 20, fontWeight: '800' }}>{yapildi ? '✓' : izinli ? '–' : ''}</Text>
    </Pressable>
  );

  const adimBtn = (isaret, onPress) => (
    <Pressable
      onPress={onPress}
      hitSlop={6}
      style={{ width: 34, height: 34, borderRadius: 17, backgroundColor: t.bos, alignItems: 'center', justifyContent: 'center' }}
    >
      <Text style={{ color: t.yazi, fontSize: 20, fontWeight: '700' }}>{isaret}</Text>
    </Pressable>
  );

  const sayisalSatir = !h.hedef ? null : (
    <View style={{ marginTop: 12 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        {adimBtn('−', () => {
          const v = deger - adim;
          girdiYaz(h.id, bugun, v <= 0 ? null : { d: 'y', v });
        })}
        <Pressable onPress={() => setSayiModal(true)} onLongPress={() => girdiYaz(h.id, bugun, S.tikla(h, e))} style={{ flex: 1, alignItems: 'center', paddingVertical: 2 }}>
          <Yazi kalin boy={18} renk={yapildi ? h.renk : undefined}>{`${deger.toLocaleString('tr-TR')} / ${h.hedef.toLocaleString('tr-TR')} ${h.birim || ''}`}</Yazi>
          <Yazi soluk boy={11}>sayıyı yazmak için dokun</Yazi>
        </Pressable>
        {adimBtn('+', () => girdiYaz(h.id, bugun, { d: 'y', v: deger + adim }))}
      </View>
      <View style={{ marginTop: 8 }}>
        <Bar oran={deger / h.hedef} renk={h.renk} />
      </View>
    </View>
  );

  return (
    <Kart stil={{ paddingVertical: 12 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <Pressable onPress={() => openDetay(h.id)} style={{ flex: 1, flexDirection: 'row', alignItems: 'center' }}>
          <View style={{ width: 44, height: 44, borderRadius: 14, backgroundColor: h.renk + '26', alignItems: 'center', justifyContent: 'center', marginRight: 12 }}>
            <Text style={{ fontSize: 22 }}>{h.ikon}</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Yazi kalin boy={16} numberOfLines={1}>{h.ad}</Yazi>
            <Yazi soluk boy={13} numberOfLines={1}>{alt}</Yazi>
          </View>
        </Pressable>
        {h.hedef ? (yapildi ? <Text style={{ color: h.renk, fontSize: 22, fontWeight: '800', marginLeft: 8 }}>✓</Text> : null) : daire}
      </View>
      {h.hedef ? sayisalSatir : null}
      <SayiModal
        gorunur={sayiModal}
        baslik={`${h.ikon} ${h.ad}: bugün kaç ${h.birim || 'adet'}?`}
        deger={deger || ''}
        birim={h.birim}
        onKapat={() => setSayiModal(false)}
        onKaydet={(v) => {
          setSayiModal(false);
          girdiYaz(h.id, bugun, v <= 0 ? null : { d: 'y', v });
        }}
      />
    </Kart>
  );
}

function KiloKart({ bugun }) {
  const t = useTema();
  const { data, kiloYaz } = useVeri();
  const mevcut = data.weights[bugun];
  const [metin, setMetin] = useState(mevcut != null ? String(mevcut) : '');
  const noktalar = siraliNoktalar(data.weights);
  const trend = trendHesapla(noktalar);
  const son = trend.length ? trend[trend.length - 1].kg : null;

  const kaydet = () => {
    const kg = parseKg(metin);
    if (kg == null) return;
    kiloYaz(bugun, kg);
    Keyboard.dismiss();
  };

  return (
    <Kart>
      <Yazi kalin boy={16}>⚖️  Bugünkü kilo</Yazi>
      <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 10 }}>
        <TextInput
          value={metin}
          onChangeText={setMetin}
          keyboardType="decimal-pad"
          placeholder="örn. 78,4"
          placeholderTextColor={t.soluk}
          style={{ flex: 1, minWidth: 0, backgroundColor: t.bos, color: t.yazi, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 10, fontSize: 18, marginRight: 10 }}
        />
        <Dugme baslik={mevcut != null ? 'Güncelle' : 'Kaydet'} onPress={kaydet} devre={parseKg(metin) == null} />
      </View>
      {son != null ? (
        <Yazi soluk boy={13} stil={{ marginTop: 8 }}>{`7 günlük ortalama: ${son.toFixed(1)} kg`}</Yazi>
      ) : (
        <Yazi soluk boy={13} stil={{ marginTop: 8 }}>İlk ölçümünü gir; trend çizgisi birkaç gün içinde oluşur.</Yazi>
      )}
    </Kart>
  );
}

function HazirlikKart({ bugun }) {
  const t = useTema();
  const { data } = useVeri();
  const hz = hazirlik(data.saat.gunler, bugun, data.profil.yas);
  if (!hz) return null;
  const renk = { iyi: t.ana, orta: '#CA8A04', dusuk: '#EA580C', cokdusuk: t.tehlike }[hz.seviye];
  return (
    <Kart>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <View style={{ width: 74, height: 74, borderRadius: 37, borderWidth: 6, borderColor: renk, alignItems: 'center', justifyContent: 'center', marginRight: 14 }}>
          <Yazi kalin boy={24}>{hz.skor}</Yazi>
        </View>
        <View style={{ flex: 1 }}>
          <Yazi kalin boy={16}>Bugünkü hazırlık</Yazi>
          <Yazi soluk boy={13} stil={{ marginTop: 2 }}>{hz.oneri}</Yazi>
        </View>
      </View>
      <View style={{ marginTop: 10 }}>
        {hz.parcalar.map((p) => (
          <View key={p.ad} style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 2 }}>
            <Yazi soluk boy={12}>{p.ad}</Yazi>
            <Yazi soluk boy={12}>{p.metin}</Yazi>
          </View>
        ))}
      </View>
    </Kart>
  );
}

function Ozet({ bugun }) {
  const t = useTema();
  const { data } = useVeri();
  const { sekmeAc } = useNav();
  const s = data.saat.gunler[bugun] || {};
  const su = data.yemek.su[bugun] || 0;
  const kcal = Math.round((data.yemek.ogunler[bugun] || []).reduce((a, k) => a + (k.kcal || 0), 0));
  const kutular = [];
  if (s.adim != null) kutular.push({ ik: '👣', d: s.adim.toLocaleString('tr-TR'), a: 'adım', sekme: 'vucut' });
  kutular.push({ ik: '💧', d: String(su), a: 'bardak su', sekme: 'beslenme' });
  kutular.push({ ik: '🍽️', d: String(kcal), a: 'kcal yenen', sekme: 'beslenme' });
  return (
    <View style={{ flexDirection: 'row', marginBottom: 12 }}>
      {kutular.map((k, i) => (
        <Pressable key={k.a} onPress={() => sekmeAc(k.sekme)} style={{ flex: 1, backgroundColor: t.kart, borderRadius: 14, padding: 12, alignItems: 'center', marginRight: i === kutular.length - 1 ? 0 : 8 }}>
          <Text style={{ fontSize: 18 }}>{k.ik}</Text>
          <Yazi kalin boy={17}>{k.d}</Yazi>
          <Yazi soluk boy={11}>{k.a}</Yazi>
        </Pressable>
      ))}
    </View>
  );
}

function AntrenmanKarti({ bugun }) {
  const t = useTema();
  const { data } = useVeri();
  const { openSeans, sekmeAc } = useNav();
  const plan = data.antrenman.plan[haftaGunu(bugun)];
  if (!plan) return null;
  const tamam = data.antrenman.seanslar.some((s) => s.gun === bugun && s.tur === 'agirlik');
  const ozel = data.antrenman.ozelHareketler;
  return (
    <Kart>
      <Pressable onPress={() => sekmeAc('antrenman')}>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <Text style={{ fontSize: 22, marginRight: 10 }}>🏋️</Text>
          <View style={{ flex: 1 }}>
            <Yazi soluk boy={12}>Bugünkü antrenman</Yazi>
            <Yazi kalin boy={17}>{`${plan.ad} · ${plan.hareketler.length} hareket`}</Yazi>
          </View>
          {tamam ? <Text style={{ color: t.ana, fontWeight: '800' }}>✓ Yapıldı</Text> : null}
        </View>
        <Yazi soluk boy={13} stil={{ marginTop: 6 }} numberOfLines={2}>{plan.hareketler.map((x) => `${hareketAdi(x.hid, ozel)} ${x.set}×${x.tekrar}`).join(' · ')}</Yazi>
      </Pressable>
      {!tamam ? <Dugme baslik="Antrenmanı başlat" onPress={() => openSeans(plan)} stil={{ marginTop: 10 }} /> : null}
    </Kart>
  );
}

function OgunPlanKarti({ bugun }) {
  const t = useTema();
  const { data, planYenildiDegis } = useVeri();
  const { sekmeAc } = useNav();
  const liste = data.yemek.plan[bugun] || [];
  if (!liste.length) return null;
  const kcal = liste.reduce((a, k) => a + (k.kcal || 0), 0);
  const yenen = liste.filter((k) => k.yenildi).length;
  return (
    <Kart>
      <Pressable onPress={() => sekmeAc('beslenme')} style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 4 }}>
        <Text style={{ fontSize: 22, marginRight: 10 }}>🍽️</Text>
        <View style={{ flex: 1 }}>
          <Yazi soluk boy={12}>Bugünkü öğün planı</Yazi>
          <Yazi kalin boy={17}>{`${Math.round(kcal)} kcal · ${yenen}/${liste.length} yendi`}</Yazi>
        </View>
      </Pressable>
      {['kahvalti', 'ogle', 'aksam', 'ara'].map((o) => {
        const l = liste.filter((k) => k.ogun === o);
        if (!l.length) return null;
        return (
          <View key={o} style={{ marginTop: 8 }}>
            <Yazi soluk boy={12} kalin>{OGUN_ADLARI[o]}</Yazi>
            {l.map((k) => (
              <Pressable key={k.id} onPress={() => planYenildiDegis(bugun, k.id)} style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 5 }}>
                <View style={{ width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: k.yenildi ? t.ana : t.cizgi, backgroundColor: k.yenildi ? t.ana : 'transparent', alignItems: 'center', justifyContent: 'center', marginRight: 10 }}>
                  <Text style={{ color: '#fff', fontSize: 12, fontWeight: '800' }}>{k.yenildi ? '✓' : ''}</Text>
                </View>
                <Yazi boy={14} soluk={k.yenildi} stil={{ flex: 1 }} numberOfLines={1}>{k.ad}</Yazi>
                <Yazi soluk boy={12}>{`${k.kcal} kcal`}</Yazi>
              </Pressable>
            ))}
          </View>
        );
      })}
    </Kart>
  );
}

export default function Bugun() {
  const t = useTema();
  const insets = useSafeAreaInsets();
  const { data, habitEkle } = useVeri();
  const { openEditor } = useNav();
  const bugun = gunAnahtar();
  const liste = data.habits.filter((h) => h.tur === 'haftada' || S.planliMi(h, bugun));
  const yapilan = liste.filter((h) => S.yapildiMi(h, S.girdi(data.logs, h, bugun))).length;

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: t.bg }}
      contentContainerStyle={{ paddingTop: insets.top + 16, paddingHorizontal: 16, paddingBottom: 24 }}
      keyboardShouldPersistTaps="handled"
    >
      <Yazi soluk boy={14}>{uzunTarih(bugun)}</Yazi>
      <Yazi kalin boy={28} stil={{ marginBottom: 14 }}>Bugün</Yazi>

      <HazirlikKart bugun={bugun} />
      <Ozet bugun={bugun} />
      <AntrenmanKarti bugun={bugun} />
      <OgunPlanKarti bugun={bugun} />

      {data.habits.length === 0 ? (
        <Kart>
          <Yazi kalin boy={17}>İlk alışkanlığını ekle</Yazi>
          <Yazi soluk boy={14} stil={{ marginTop: 4, marginBottom: 12 }}>Bir örnekle başla, sonra düzenleyebilirsin.</Yazi>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
            {ORNEKLER.map((o) => (
              <Chip
                key={o.ad}
                onPress={() =>
                  habitEkle({ ad: o.ad, ikon: o.ikon, renk: RENKLER[0], tur: 'gunluk', n: 3, gunler: [0, 1, 2, 3, 4, 5, 6], hedef: o.hedef || null, birim: o.birim || '', hatirlatici: null })
                }
              >
                {`${o.ikon} ${o.ad}`}
              </Chip>
            ))}
          </View>
          <Dugme baslik="+ Kendi alışkanlığımı oluştur" dolu={false} onPress={() => openEditor(null)} stil={{ marginTop: 8 }} />
        </Kart>
      ) : (
        <>
          <Kart>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 }}>
              <Yazi kalin boy={16}>{liste.length ? (yapilan === liste.length ? 'Hepsi tamam 🎉' : 'Bugünkü ilerleme') : 'Bugün planlı alışkanlık yok'}</Yazi>
              <Yazi kalin boy={16}>{`${yapilan}/${liste.length}`}</Yazi>
            </View>
            <Bar oran={liste.length ? yapilan / liste.length : 0} />
          </Kart>
          {liste.map((h) => (
            <Satir key={h.id} h={h} logs={data.logs} bugun={bugun} />
          ))}
          <Yazi soluk boy={12} stil={{ marginBottom: 16, textAlign: 'center' }}>İpucu: izinli gün için onay dairesine uzun bas (seri bozulmaz).</Yazi>
        </>
      )}

      <KiloKart key={bugun + String(data.weights[bugun])} bugun={bugun} />
    </ScrollView>
  );
}
