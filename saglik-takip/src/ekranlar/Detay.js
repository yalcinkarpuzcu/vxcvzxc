import React, { useEffect } from 'react';
import { ScrollView, View, Text, Pressable } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useVeri } from '../store';
import { useTema } from '../theme';
import { Kart, Yazi, Dugme, Bolum } from '../ui';
import Isi from '../Isi';
import Istatistik from '../Istatistik';
import { gunAnahtar, uzunTarih, kisaTarih } from '../dates';
import * as S from '../streak';
import { useNav } from '../nav';

export default function Detay({ id }) {
  const t = useTema();
  const insets = useSafeAreaInsets();
  const { data, girdiYaz } = useVeri();
  const { kapatDetay, openEditor } = useNav();
  const h = data.habits.find((x) => x.id === id);

  useEffect(() => {
    if (!h) kapatDetay();
  }, [h]);
  if (!h) return null;

  const bugun = gunAnahtar();
  const sr = S.seri(h, data.logs, bugun);
  const oran = S.oran30(h, data.logs, bugun);
  const e = S.girdi(data.logs, h, bugun);
  const yapildi = S.yapildiMi(h, e);
  const izinli = S.izinliMi(e);
  const loglar = data.logs[h.id] || {};
  const toplam = Object.keys(loglar).filter((g) => S.durumGun(h, data.logs, g) === 'y').length;

  const kutu = (baslik, deger, alt) => (
    <View style={{ flex: 1, alignItems: 'center' }}>
      <Yazi kalin boy={26} renk={h.renk}>{deger}</Yazi>
      <Yazi soluk boy={12}>{baslik}</Yazi>
      {alt ? <Yazi soluk boy={11}>{alt}</Yazi> : null}
    </View>
  );

  return (
    <View style={{ flex: 1, backgroundColor: t.bg }}>
      <View style={{ paddingTop: insets.top + 8, paddingHorizontal: 16, paddingBottom: 8, flexDirection: 'row', alignItems: 'center' }}>
        <Pressable onPress={kapatDetay} hitSlop={10} style={{ paddingRight: 14 }}>
          <Text style={{ color: t.yazi, fontSize: 26 }}>‹</Text>
        </Pressable>
        <Text style={{ fontSize: 24, marginRight: 8 }}>{h.ikon}</Text>
        <Yazi kalin boy={20} stil={{ flex: 1 }} numberOfLines={1}>{h.ad}</Yazi>
        <Pressable onPress={() => openEditor(h.id)} hitSlop={10}>
          <Text style={{ color: t.ana, fontWeight: '700', fontSize: 15 }}>Düzenle</Text>
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: insets.bottom + 24 }}>
        <Kart>
          <Yazi soluk boy={13} stil={{ marginBottom: 12, textAlign: 'center' }}>
            {S.sikliYazi(h)}
            {h.hedef ? `  ·  hedef ${h.hedef} ${h.birim || ''}` : ''}
          </Yazi>
          <View style={{ flexDirection: 'row' }}>
            {kutu('Şu anki seri', sr.mevcut, sr.birim)}
            {kutu('En uzun seri', sr.enUzun, sr.birim)}
            {oran != null ? kutu('Son 30 gün', `%${oran}`) : kutu('Toplam', toplam, 'gün')}
          </View>
        </Kart>

        <Kart>
          <Yazi kalin boy={16} stil={{ marginBottom: 4 }}>Bugün</Yazi>
          <Yazi soluk boy={13} stil={{ marginBottom: 12 }}>{uzunTarih(bugun)}</Yazi>
          <View style={{ flexDirection: 'row' }}>
            <Dugme
              baslik={yapildi ? '✓ Yapıldı (geri al)' : h.hedef ? `Hedefi tamamla (${h.hedef})` : 'Yapıldı olarak işaretle'}
              onPress={() => girdiYaz(h.id, bugun, S.tikla(h, e))}
              renk={h.renk}
              stil={{ flex: 1, marginRight: 8 }}
            />
            <Dugme baslik={izinli ? 'İzni kaldır' : 'Bugün izinli'} dolu={false} renk={t.izin} onPress={() => girdiYaz(h.id, bugun, izinli ? null : { d: 'i' })} />
          </View>
        </Kart>

        <Kart>
          <Yazi kalin boy={16} stil={{ marginBottom: 4 }}>Geçmiş</Yazi>
          <Yazi soluk boy={13} stil={{ marginBottom: 12 }}>
            Bir güne dokun: boş → yapıldı → izinli → boş. İzinli günler (hastalık, seyahat) seriyi bozmaz.
          </Yazi>
          <Isi h={h} logs={data.logs} bugun={bugun} onGun={(g) => girdiYaz(h.id, g, S.dongu(h, S.girdi(data.logs, h, g)))} />
          <View style={{ flexDirection: 'row', marginTop: 14, flexWrap: 'wrap' }}>
            {[[h.renk, 'Yapıldı'], [t.izin, 'İzinli'], [t.bos, 'Boş']].map(([renk, ad]) => (
              <View key={ad} style={{ flexDirection: 'row', alignItems: 'center', marginRight: 16 }}>
                <View style={{ width: 12, height: 12, borderRadius: 3, backgroundColor: renk, marginRight: 6 }} />
                <Yazi soluk boy={12}>{ad}</Yazi>
              </View>
            ))}
          </View>
        </Kart>

        <Yazi kalin boy={18} stil={{ marginBottom: 10, marginTop: 4 }}>Hedefe uyum</Yazi>
        <Istatistik habits={[h]} logs={data.logs} bugun={bugun} tekil />

        <Yazi soluk boy={12} stil={{ textAlign: 'center' }}>{`Oluşturuldu: ${h.olusturma ? kisaTarih(h.olusturma) : '-'}`}</Yazi>
      </ScrollView>
    </View>
  );
}
