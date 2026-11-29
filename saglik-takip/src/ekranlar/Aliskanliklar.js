import React, { useState } from 'react';
import { ScrollView, View, Text, Pressable } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useVeri } from '../store';
import { useTema } from '../theme';
import { Kart, Yazi, Dugme, Segment, BaslikSatiri } from '../ui';
import Istatistik from '../Istatistik';
import { gunAnahtar } from '../dates';
import * as S from '../streak';
import { useNav } from '../nav';

export default function Aliskanliklar() {
  const t = useTema();
  const insets = useSafeAreaInsets();
  const { data } = useVeri();
  const { openDetay, openEditor } = useNav();
  const bugun = gunAnahtar();
  const [bolum, setBolum] = useState('liste');

  return (
    <ScrollView style={{ flex: 1, backgroundColor: t.bg }} contentContainerStyle={{ paddingTop: insets.top + 16, paddingHorizontal: 16, paddingBottom: 24 }}>
      <BaslikSatiri baslik="Alışkanlıklar" stil={{ marginBottom: 14 }} />
      <Segment secenekler={[{ id: 'liste', ad: 'Liste' }, { id: 'istatistik', ad: 'İstatistik' }]} secili={bolum} onSec={setBolum} />

      {bolum === 'istatistik' ? (
        data.habits.length ? <Istatistik habits={data.habits} logs={data.logs} bugun={bugun} /> : <Kart><Yazi soluk>Önce bir alışkanlık ekle.</Yazi></Kart>
      ) : data.habits.length === 0 ? (
        <Kart>
          <Yazi soluk>Henüz alışkanlık yok.</Yazi>
        </Kart>
      ) : (
        data.habits.map((h) => {
          const sr = S.seri(h, data.logs, bugun);
          const oran = S.oran30(h, data.logs, bugun);
          return (
            <Pressable key={h.id} onPress={() => openDetay(h.id)}>
              <Kart stil={{ paddingVertical: 14 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <View style={{ width: 44, height: 44, borderRadius: 14, backgroundColor: h.renk + '26', alignItems: 'center', justifyContent: 'center', marginRight: 12 }}>
                    <Text style={{ fontSize: 22 }}>{h.ikon}</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Yazi kalin boy={16} numberOfLines={1}>{h.ad}</Yazi>
                    <Yazi soluk boy={13} numberOfLines={1}>
                      {S.sikliYazi(h)}
                      {h.hedef ? `  ·  ${h.hedef} ${h.birim || ''}` : ''}
                      {h.hatirlatici ? `  ·  🔔 ${h.hatirlatici}` : ''}
                    </Yazi>
                  </View>
                  <View style={{ alignItems: 'flex-end' }}>
                    <Yazi kalin boy={16}>{sr.mevcut ? `🔥 ${sr.mevcut}` : '–'}</Yazi>
                    <Yazi soluk boy={11}>{oran != null ? `%${oran} (30 gün)` : sr.birim}</Yazi>
                  </View>
                </View>
              </Kart>
            </Pressable>
          );
        })
      )}

      {bolum === 'liste' ? <Dugme baslik="+ Yeni alışkanlık" onPress={() => openEditor(null)} stil={{ marginTop: 4 }} /> : null}
    </ScrollView>
  );
}
