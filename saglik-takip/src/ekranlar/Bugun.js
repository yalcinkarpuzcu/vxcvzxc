import React, { useState } from 'react';
import { ScrollView, View, Text, Pressable, TextInput, Keyboard } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useVeri } from '../store';
import { useTema, RENKLER } from '../theme';
import { Kart, Yazi, Dugme, Chip, Bar } from '../ui';
import { gunAnahtar, uzunTarih } from '../dates';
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
        {h.hedef ? (
          <View style={{ alignItems: 'center', marginLeft: 8 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              {adimBtn('−', () => {
                const v = deger - adim;
                girdiYaz(h.id, bugun, v <= 0 ? null : { d: 'y', v });
              })}
              <Pressable onPress={() => girdiYaz(h.id, bugun, S.tikla(h, e))} style={{ minWidth: 64, alignItems: 'center' }}>
                <Yazi kalin boy={16} renk={yapildi ? h.renk : undefined}>{`${deger}/${h.hedef}`}</Yazi>
                <Yazi soluk boy={11}>{h.birim || ''}</Yazi>
              </Pressable>
              {adimBtn('+', () => girdiYaz(h.id, bugun, { d: 'y', v: deger + adim }))}
            </View>
          </View>
        ) : (
          daire
        )}
      </View>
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
