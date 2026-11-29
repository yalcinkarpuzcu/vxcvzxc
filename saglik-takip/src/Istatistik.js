import React, { useMemo, useState } from 'react';
import { View, Text, Pressable } from 'react-native';
import { useTema } from './theme';
import { Kart, Yazi, Segment, Chip } from './ui';
import { donemler, toplam, say } from './stats';

const TURLER = [
  { id: 'gun', ad: 'Gün gün' },
  { id: 'hafta', ad: 'Hafta hafta' },
  { id: 'ay', ad: 'Ay ay' },
];
const ILK = { gun: 14, hafta: 8, ay: 6 };
const ARTIS = { gun: 14, hafta: 8, ay: 6 };
const BIRIM = { gun: 'gün', hafta: 'hafta', ay: 'ay' };

export default function Istatistik({ habits, logs, bugun, tekil }) {
  const t = useTema();
  const [tur, setTur] = useState('gun');
  const [adetler, setAdetler] = useState({ ...ILK });
  const adet = adetler[tur];

  const rows = useMemo(() => donemler(habits, logs, bugun, tur, adet), [habits, logs, bugun, tur, adet]);
  const tot = toplam(rows);
  const renk = (o) => (o == null ? t.bos : o >= 80 ? t.ana : o >= 50 ? '#CA8A04' : t.tehlike);
  const tamGun = tur === 'gun' ? rows.filter((r) => r.plan > 0 && r.yap === r.plan).length : null;

  // Alışkanlık bazında döküm (birden fazla alışkanlık varsa)
  const bas = rows.length ? rows[rows.length - 1].bas : bugun;
  const son = rows.length ? rows[0].son : bugun;
  const dokum = !tekil && habits.length > 1 ? habits.map((h) => ({ h, ...say(h, logs, bas, son, bugun) })) : [];

  return (
    <View>
      <Segment secenekler={TURLER} secili={tur} onSec={setTur} />

      <Kart>
        <Yazi soluk boy={13} stil={{ marginBottom: 6 }}>{`Son ${adet} ${BIRIM[tur]}`}</Yazi>
        {tot.plan ? (
          <>
            <View style={{ flexDirection: 'row', alignItems: 'baseline' }}>
              <Yazi kalin boy={34} renk={renk(tot.oran)}>{`%${tot.oran}`}</Yazi>
              <Yazi soluk boy={14} stil={{ marginLeft: 10 }}>hedefe uyum</Yazi>
            </View>
            <View style={{ flexDirection: 'row', marginTop: 10 }}>
              <View style={{ flex: 1 }}>
                <Yazi kalin boy={22} renk={t.ana}>{tot.yap}</Yazi>
                <Yazi soluk boy={12}>hedefe uydun</Yazi>
              </View>
              <View style={{ flex: 1 }}>
                <Yazi kalin boy={22} renk={tot.kacirilan ? t.tehlike : t.soluk}>{tot.kacirilan}</Yazi>
                <Yazi soluk boy={12}>hedefi kaçırdın</Yazi>
              </View>
              <View style={{ flex: 1 }}>
                <Yazi kalin boy={22}>{tot.plan}</Yazi>
                <Yazi soluk boy={12}>toplam hedef</Yazi>
              </View>
            </View>
            {tamGun != null ? <Yazi soluk boy={13} stil={{ marginTop: 10 }}>{`${tamGun} günde tüm hedeflerini tamamladın.`}</Yazi> : null}
          </>
        ) : (
          <Yazi soluk>Bu aralıkta henüz hedef yok.</Yazi>
        )}
      </Kart>

      <Kart stil={{ paddingVertical: 8 }}>
        {rows.map((r, i) => (
          <View key={r.bas} style={{ paddingVertical: 9, borderBottomWidth: i === rows.length - 1 ? 0 : 0.5, borderBottomColor: t.cizgi }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 }}>
              <Yazi kalin={i === 0} boy={14}>{r.etiket}</Yazi>
              {r.plan ? (
                <Yazi boy={14}>
                  <Text style={{ color: t.ana, fontWeight: '700' }}>{r.yap}</Text>
                  <Text style={{ color: t.soluk }}>{` / ${r.plan} hedef`}</Text>
                  {r.kacirilan ? <Text style={{ color: t.tehlike }}>{`  ·  ${r.kacirilan} kaçtı`}</Text> : null}
                </Yazi>
              ) : (
                <Yazi soluk boy={13}>Hedef yok</Yazi>
              )}
            </View>
            <View style={{ height: 8, borderRadius: 4, backgroundColor: t.bos, overflow: 'hidden' }}>
              {r.plan ? <View style={{ height: 8, width: `${r.oran}%`, backgroundColor: renk(r.oran), borderRadius: 4 }} /> : null}
            </View>
          </View>
        ))}
        <Pressable onPress={() => setAdetler({ ...adetler, [tur]: adet + ARTIS[tur] })} style={{ alignItems: 'center', paddingTop: 12, paddingBottom: 6 }}>
          <Text style={{ color: t.ana, fontWeight: '700' }}>{`Daha eski ${BIRIM[tur]}leri göster`}</Text>
        </Pressable>
      </Kart>

      {dokum.length ? (
        <Kart>
          <Yazi kalin boy={16} stil={{ marginBottom: 8 }}>Alışkanlık bazında</Yazi>
          {dokum.map(({ h, yap, plan }) => {
            const o = plan ? Math.round((yap / plan) * 100) : null;
            return (
              <View key={h.id} style={{ paddingVertical: 8 }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 5 }}>
                  <Yazi boy={14} numberOfLines={1} stil={{ flex: 1 }}>{`${h.ikon}  ${h.ad}`}</Yazi>
                  <Yazi soluk boy={13}>{plan ? `${yap}/${plan}  ·  %${o}` : 'Hedef yok'}</Yazi>
                </View>
                <View style={{ height: 6, borderRadius: 3, backgroundColor: t.bos, overflow: 'hidden' }}>
                  {plan ? <View style={{ height: 6, width: `${o}%`, backgroundColor: h.renk, borderRadius: 3 }} /> : null}
                </View>
              </View>
            );
          })}
        </Kart>
      ) : null}
    </View>
  );
}
