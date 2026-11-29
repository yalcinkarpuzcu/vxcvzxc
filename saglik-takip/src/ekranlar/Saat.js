import React from 'react';
import { View, Text, Pressable, ActivityIndicator } from 'react-native';
import { useVeri } from '../store';
import { useTema } from '../theme';
import { Kart, Yazi, Dugme, Cubuklar } from '../ui';
import { gunAnahtar, gunEkle, GUN_KISA, haftaGunu, kisaTarih, tarihe } from '../dates';
import { useSaat } from '../saatHook';
import { ayarlariAc } from '../saat';
import { hazirlik } from '../hazirlik';
import { uykuAraligi, adimAraligi } from '../profil';

const ortalama = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : null);

export default function Saat() {
  const t = useTema();
  const { data } = useVeri();
  const { bagli, sonSenk, calisiyor, mesaj, senk, bagla } = useSaat();
  const bugun = gunAnahtar();
  const gunler = data.saat.gunler;
  const s = gunler[bugun] || {};
  const son7 = [6, 5, 4, 3, 2, 1, 0].map((i) => gunEkle(bugun, -i));
  const yas = data.profil.yas;
  const hz = hazirlik(gunler, bugun, yas);
  const adimHedef = (yas && adimAraligi(yas) ? adimAraligi(yas)[0] : 8000);
  const uykuHedef = (yas ? uykuAraligi(yas)[0] : 7) * 60;

  const al = (anahtar) => son7.map((g) => (gunler[g] || {})[anahtar]).filter((v) => v != null);
  const ortAdim = ortalama(al('adim'));
  const ortUyku = ortalama(al('uykuDk'));
  const ortRhr = ortalama(al('dinlenikNabiz'));
  const antrenmanlar = [];
  for (const g of son7.slice().reverse()) for (const a of (gunler[g] || {}).antrenman || []) antrenmanlar.push({ g, ...a });

  const saatYaz = (iso) => {
    if (!iso) return 'henüz yok';
    const d = new Date(iso);
    return `${kisaTarih(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`)} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  };

  const kutu = (ik, deger, ad, alt) => (
    <View style={{ width: '48%', backgroundColor: t.bos, borderRadius: 14, padding: 12, marginBottom: 8 }}>
      <Text style={{ fontSize: 18 }}>{ik}</Text>
      <Yazi kalin boy={22}>{deger}</Yazi>
      <Yazi soluk boy={12}>{ad}</Yazi>
      {alt ? <Yazi soluk boy={11}>{alt}</Yazi> : null}
    </View>
  );
  const uykuYazi = (dk) => (dk != null ? `${Math.floor(dk / 60)} sa ${Math.round(dk % 60)} dk` : '–');

  return (
    <View>
      <Kart>
        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 6 }}>
          <Text style={{ fontSize: 22, marginRight: 10 }}>⌚</Text>
          <View style={{ flex: 1 }}>
            <Yazi kalin boy={17}>Redmi Watch 5 Active</Yazi>
            <Yazi soluk boy={13}>{bagli ? `Health Connect bağlı · Son senkron: ${saatYaz(sonSenk)}` : 'Henüz bağlı değil'}</Yazi>
          </View>
        </View>
        {calisiyor ? (
          <View style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 10 }}>
            <ActivityIndicator color={t.ana} />
            <Yazi soluk boy={14} stil={{ marginLeft: 10 }}>Veriler okunuyor…</Yazi>
          </View>
        ) : bagli ? (
          <View style={{ flexDirection: 'row', marginTop: 8 }}>
            <Dugme baslik="Şimdi senkronla" onPress={() => senk(false)} stil={{ flex: 1, marginRight: 8 }} />
            <Dugme baslik="İzinler" dolu={false} onPress={ayarlariAc} />
          </View>
        ) : (
          <Dugme baslik="Health Connect'e bağlan" onPress={bagla} stil={{ marginTop: 8 }} />
        )}
        {mesaj ? <Yazi boy={13} stil={{ marginTop: 10 }}>{mesaj}</Yazi> : null}
      </Kart>

      {!bagli ? (
        <Kart>
          <Yazi kalin boy={15} stil={{ marginBottom: 6 }}>Kurulum (bir kez)</Yazi>
          <Yazi soluk boy={13}>{'1. Telefonda Mi Fitness uygulamasını aç, saatin bağlı olsun.\n2. Mi Fitness → Profil → Bağlı hizmetler / Üçüncü taraf uygulamalar bölümünden Health Connect\'i aç ve verilerin yazılmasına izin ver.\n3. Burada "Health Connect\'e bağlan" düğmesine bas ve istenen izinleri ver.\n\nSaat verisi anlık gelmez: Mi Fitness veriyi birkaç dakika ile birkaç saat arayla aktarır. Android 14 ve üstünde Health Connect telefonda hazır gelir, eski sürümlerde Play Store\'dan kurulur.'}</Yazi>
        </Kart>
      ) : null}

      {bagli ? (
        <>
          <Kart>
            <Yazi kalin boy={16} stil={{ marginBottom: 10 }}>Bugün</Yazi>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' }}>
              {kutu('👣', s.adim != null ? s.adim.toLocaleString('tr-TR') : '–', 'adım', s.aktifKcal != null ? `${s.aktifKcal} kcal aktif` : null)}
              {kutu('😴', uykuYazi(s.uykuDk), 'uyku')}
              {kutu('❤️', s.dinlenikNabiz != null ? `${s.dinlenikNabiz}` : '–', 'dinlenik nabız', s.rhrTahmin ? 'tahmini' : s.ortNabiz != null ? `ort. ${s.ortNabiz}` : null)}
              {kutu('🫁', s.spo2 != null ? `%${s.spo2}` : '–', 'gece SpO2', s.spo2 != null && s.spo2 < 92 ? 'düşük, tekrarlarsa doktora danış' : null)}
            </View>
            {s.spo2 != null || s.dinlenikNabiz != null ? <Yazi soluk boy={11}>Saat ölçümleri tıbbi cihaz hassasiyetinde değildir; tek bir sapma önemli değildir, süren düşüklük/yükseklik için hekime danış.</Yazi> : null}
          </Kart>

          {hz ? (
            <Kart>
              <Yazi kalin boy={16} stil={{ marginBottom: 4 }}>{`Hazırlık skoru: ${hz.skor}/100`}</Yazi>
              <Yazi soluk boy={13} stil={{ marginBottom: 8 }}>{hz.oneri}</Yazi>
              {hz.parcalar.map((p) => (
                <View key={p.ad} style={{ marginBottom: 8 }}>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 3 }}>
                    <Yazi boy={13}>{p.ad}</Yazi>
                    <Yazi soluk boy={12}>{p.metin}</Yazi>
                  </View>
                  <View style={{ height: 6, borderRadius: 3, backgroundColor: t.bos, overflow: 'hidden' }}>
                    <View style={{ height: 6, width: `${p.puan}%`, backgroundColor: p.puan >= 75 ? t.ana : p.puan >= 50 ? '#CA8A04' : t.tehlike, borderRadius: 3 }} />
                  </View>
                </View>
              ))}
            </Kart>
          ) : null}

          <Kart>
            <Yazi kalin boy={16}>Adım, son 7 gün</Yazi>
            <Yazi soluk boy={12} stil={{ marginBottom: 6 }}>{ortAdim != null ? `Ortalama ${Math.round(ortAdim).toLocaleString('tr-TR')} · hedef ${adimHedef.toLocaleString('tr-TR')}` : 'Veri yok'}</Yazi>
            <Cubuklar hedef={adimHedef} veri={son7.map((g) => ({ etiket: GUN_KISA[haftaGunu(g)], deger: (gunler[g] || {}).adim, metin: (gunler[g] || {}).adim != null ? `${Math.round(gunler[g].adim / 1000)}k` : '' }))} />
          </Kart>

          <Kart>
            <Yazi kalin boy={16}>Uyku, son 7 gün</Yazi>
            <Yazi soluk boy={12} stil={{ marginBottom: 6 }}>{ortUyku != null ? `Ortalama ${uykuYazi(ortUyku)} · öneri en az ${uykuHedef / 60} sa` : 'Veri yok'}</Yazi>
            <Cubuklar hedef={uykuHedef} veri={son7.map((g) => ({ etiket: GUN_KISA[haftaGunu(g)], deger: (gunler[g] || {}).uykuDk, metin: (gunler[g] || {}).uykuDk != null ? `${Math.round((gunler[g].uykuDk / 60) * 10) / 10}` : '' }))} />
          </Kart>

          <Kart>
            <Yazi kalin boy={16}>Dinlenik nabız, son 7 gün</Yazi>
            <Yazi soluk boy={12} stil={{ marginBottom: 6 }}>{ortRhr != null ? `Ortalama ${Math.round(ortRhr)} atım/dk · düşmesi kondisyonun arttığını gösterir` : 'Veri yok'}</Yazi>
            <Cubuklar taban={Math.max(0, Math.min(...son7.map((g) => (gunler[g] || {}).dinlenikNabiz).filter((v) => v != null), 200) - 8)} veri={son7.map((g) => ({ etiket: GUN_KISA[haftaGunu(g)], deger: (gunler[g] || {}).dinlenikNabiz, metin: (gunler[g] || {}).dinlenikNabiz != null ? `${gunler[g].dinlenikNabiz}` : '' }))} />
          </Kart>

          <Kart>
            <Yazi kalin boy={16} stil={{ marginBottom: 8 }}>Saatteki antrenmanlar (7 gün)</Yazi>
            {antrenmanlar.length ? (
              antrenmanlar.map((a, i) => (
                <View key={i} style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 6 }}>
                  <Yazi boy={14}>{`${a.tur}`}</Yazi>
                  <Yazi soluk boy={13}>{`${kisaTarih(a.g)} · ${a.dk} dk${a.kcal ? ` · ${a.kcal} kcal` : ''}`}</Yazi>
                </View>
              ))
            ) : (
              <Yazi soluk boy={13}>Kayıtlı antrenman yok. Saatte bir spor modu başlatırsan burada görünür.</Yazi>
            )}
          </Kart>
        </>
      ) : null}
    </View>
  );
}
