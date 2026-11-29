import React, { useState } from 'react';
import { View, Text, Pressable } from 'react-native';
import { useTema } from './theme';
import { gunEkle, haftaBasi, haftaGunu } from './dates';
import { durumGun, planliMi } from './streak';

const SATIR_ETIKET = { 0: 'Pzt', 2: 'Çar', 4: 'Cum', 6: 'Paz' };

// GitHub tarzı ısı haritası: sütun = hafta, satır = Pazartesi..Pazar
export default function Isi({ h, logs, bugun, onGun }) {
  const t = useTema();
  const [w, setW] = useState(0);
  const SOL = 28;
  const ARA = 3;
  const hafta = w ? Math.max(6, Math.min(26, Math.floor((w - SOL) / 19))) : 12;
  const hucre = w ? Math.floor((w - SOL - ARA * (hafta - 1)) / hafta) : 14;
  const ilk = gunEkle(haftaBasi(bugun), -7 * (hafta - 1));

  const sutunlar = [];
  for (let c = 0; c < hafta; c++) {
    const gunler = [];
    for (let r = 0; r < 7; r++) gunler.push(gunEkle(ilk, c * 7 + r));
    sutunlar.push(gunler);
  }

  return (
    <View onLayout={(e) => setW(e.nativeEvent.layout.width)} style={{ flexDirection: 'row' }}>
      <View style={{ width: SOL }}>
        {[0, 1, 2, 3, 4, 5, 6].map((r) => (
          <View key={r} style={{ height: hucre, marginBottom: ARA, justifyContent: 'center' }}>
            <Text style={{ fontSize: 9, color: t.soluk }}>{SATIR_ETIKET[r] || ''}</Text>
          </View>
        ))}
      </View>
      {sutunlar.map((gunler, c) => (
        <View key={c} style={{ marginRight: c === hafta - 1 ? 0 : ARA }}>
          {gunler.map((g) => {
            const gelecek = g > bugun;
            const d = gelecek ? null : durumGun(h, logs, g);
            const planli = planliMi(h, g);
            let bg = t.bos;
            if (gelecek) bg = 'transparent';
            else if (d === 'y') bg = h.renk;
            else if (d === 'i') bg = t.izin;
            else if (!planli) bg = t.bos + '88';
            return (
              <Pressable
                key={g}
                disabled={gelecek}
                onPress={() => onGun && onGun(g)}
                style={{
                  width: hucre,
                  height: hucre,
                  marginBottom: ARA,
                  borderRadius: 3,
                  backgroundColor: bg,
                  borderWidth: g === bugun ? 1.5 : 0,
                  borderColor: t.yazi,
                }}
              />
            );
          })}
        </View>
      ))}
    </View>
  );
}
