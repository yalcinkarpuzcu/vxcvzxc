import React, { useState } from 'react';
import { View, TextInput, Text } from 'react-native';
import { useVeri } from '../store';
import { useTema } from '../theme';
import { Kart, Yazi, Chip, Bolum, Dugme, useGiris } from '../ui';
import { AKTIVITE, analiz } from '../profil';
import { siraliNoktalar, trendHesapla } from '../kilo';
import { useNav } from '../nav';

function Satir({ ad, deger, alt, buton }) {
  const t = useTema();
  return (
    <View style={{ paddingVertical: 8, borderBottomWidth: 0.5, borderBottomColor: t.cizgi }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <Yazi soluk boy={14} stil={{ flex: 1 }}>{ad}</Yazi>
        <Yazi kalin boy={14} stil={{ marginLeft: 10, flexShrink: 1, textAlign: 'right' }}>{deger}</Yazi>
      </View>
      {alt ? <Yazi soluk boy={12} stil={{ marginTop: 2 }}>{alt}</Yazi> : null}
      {buton ? <Dugme baslik={buton.baslik} dolu={false} onPress={buton.onPress} stil={{ paddingVertical: 8, marginTop: 8, alignSelf: 'flex-start' }} /> : null}
    </View>
  );
}

export default function Analiz() {
  const t = useTema();
  const girdi = useGiris();
  const { data, profilYaz, habitEkle, habitGuncelle } = useVeri();
  const { toast, sekmeAc } = useNav();
  const p = data.profil;
  const [yas, setYas] = useState(p.yas ? String(p.yas) : '');
  const [boy, setBoy] = useState(p.boy ? String(p.boy) : '');

  const noktalar = siraliNoktalar(data.weights);
  const trend = trendHesapla(noktalar);
  const kg = trend.length ? Math.round(trend[trend.length - 1].kg * 10) / 10 : null;
  const hedefKilo = data.settings.hedefKilo;
  const a = analiz(p, kg, hedefKilo);

  const yasDegis = (m) => {
    setYas(m);
    const v = parseInt(m, 10);
    profilYaz({ yas: isFinite(v) && v >= 5 && v <= 110 ? v : null });
  };
  const boyDegis = (m) => {
    setBoy(m);
    const v = parseInt(m, 10);
    profilYaz({ boy: isFinite(v) && v >= 90 && v <= 230 ? v : null });
  };
  const aralik = (x, b) => `${x[0]}–${x[1]} ${b}`;

  // Analizdeki öneriyi tek dokunuşla alışkanlık hedefine çevir (aynı adlı alışkanlık varsa hedefi güncellenir)
  const hedefYap = (spec) => {
    const var_ = data.habits.find((h) => h.ad === spec.ad);
    if (var_) {
      habitGuncelle(var_.id, { hedef: spec.hedef || null, birim: spec.birim || '', otomatik: spec.otomatik || var_.otomatik || null, tur: spec.tur || var_.tur, n: spec.n || var_.n });
      toast(`${spec.ad}: hedef güncellendi`);
    } else {
      habitEkle({ ad: spec.ad, ikon: spec.ikon, renk: spec.renk, tur: spec.tur || 'gunluk', n: spec.n || 3, gunler: [0, 1, 2, 3, 4, 5, 6], hedef: spec.hedef || null, birim: spec.birim || '', hatirlatici: null, otomatik: spec.otomatik || null });
      toast(`${spec.ad} alışkanlığı eklendi`);
    }
  };
  const bardakMl = data.settings.bardakMl || 250;
  const suBardak = a.su ? Math.max(1, Math.round((a.su.litre * 1000) / bardakMl)) : null;

  return (
    <View>
      <Kart>
        <Bolum>Profilin</Bolum>
        <View style={{ flexDirection: 'row' }}>
          <View style={{ flex: 1, marginRight: 8 }}>
            <Yazi soluk boy={12} stil={{ marginBottom: 4 }}>Yaş</Yazi>
            <TextInput value={yas} onChangeText={yasDegis} keyboardType="number-pad" placeholder="örn. 30" placeholderTextColor={t.soluk} maxLength={3} style={girdi} />
          </View>
          <View style={{ flex: 1 }}>
            <Yazi soluk boy={12} stil={{ marginBottom: 4 }}>Boy (cm)</Yazi>
            <TextInput value={boy} onChangeText={boyDegis} keyboardType="number-pad" placeholder="örn. 175" placeholderTextColor={t.soluk} maxLength={3} style={girdi} />
          </View>
        </View>
        <Yazi soluk boy={12} stil={{ marginTop: 12, marginBottom: 6 }}>Cinsiyet (kalori hesabı için)</Yazi>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
          <Chip secili={p.cinsiyet === 'e'} onPress={() => profilYaz({ cinsiyet: 'e' })}>Erkek</Chip>
          <Chip secili={p.cinsiyet === 'k'} onPress={() => profilYaz({ cinsiyet: 'k' })}>Kadın</Chip>
          <Chip secili={!p.cinsiyet} onPress={() => profilYaz({ cinsiyet: null })}>Belirtmek istemiyorum</Chip>
        </View>
        <Yazi soluk boy={12} stil={{ marginTop: 6, marginBottom: 6 }}>Aktivite düzeyi</Yazi>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
          {Object.keys(AKTIVITE).map((k) => (
            <Chip key={k} secili={p.aktivite === k} onPress={() => profilYaz({ aktivite: k })}>{AKTIVITE[k].ad}</Chip>
          ))}
        </View>
        <Yazi soluk boy={12}>{AKTIVITE[p.aktivite] ? AKTIVITE[p.aktivite].not : ''}</Yazi>
        <Yazi soluk boy={12} stil={{ marginTop: 8 }}>{kg ? `Güncel kilo (7 günlük ortalama): ${kg} kg` : 'Kilon yok: Kilo bölümünden ilk ölçümünü gir.'}</Yazi>
      </Kart>

      {!p.yas ? (
        <Kart>
          <Yazi soluk>Yaşını girince uyku, adım, nabız bölgeleri ve haftalık aktivite önerilerin yaşına göre hesaplanır.</Yazi>
        </Kart>
      ) : null}
      {a.eksik.length && p.yas ? (
        <Kart stil={{ backgroundColor: '#CA8A0422' }}>
          <Yazi boy={13}>{`Daha fazla analiz için eksik: ${a.eksik.join(', ')}.`}</Yazi>
        </Kart>
      ) : null}

      {a.bmi ? (
        <Kart>
          <Bolum>Vücut kitle indeksi</Bolum>
          <Yazi kalin boy={30}>{a.bmi.deger}</Yazi>
          <Yazi boy={14}>{a.bmi.cocuk ? 'Yetişkin ölçütleriyle: ' : ''}{a.bmi.sinif}</Yazi>
          <Yazi soluk boy={13} stil={{ marginTop: 6 }}>{`Boyuna göre sağlıklı aralık: ${aralik(a.saglikliKilo, 'kg')} (BMI 18,5–24,9). BMI kas kütlesini ve yağ dağılımını ayırt etmez; sporcularda yanıltıcı olabilir.`}</Yazi>
          {a.bmi.cocuk ? <Yazi soluk boy={12} stil={{ marginTop: 4 }}>18 yaş altında BMI yaşa ve cinsiyete göre yüzdelik tablolarla değerlendirilir; hekimine danış.</Yazi> : null}
        </Kart>
      ) : null}

      {a.tdee ? (
        <Kart>
          <Bolum>Enerji ve beslenme</Bolum>
          <Satir ad="Bazal metabolizma (dinlenirken)" deger={`${a.bmr} kcal`} alt="Mifflin-St Jeor formülü" />
          <Satir ad="Günlük toplam harcama" deger={`${a.tdee} kcal`} alt={`${AKTIVITE[p.aktivite].ad} varsayımıyla`} />
          {a.hedef ? (
            <>
              <Satir
                ad={a.hedef.mod === 'ver' ? 'Kilo vermek için günlük hedef' : a.hedef.mod === 'al' ? 'Kilo almak için günlük hedef' : 'Kiloyu korumak için günlük hedef'}
                deger={`${a.hedef.kcal} kcal`}
                buton={{ baslik: '🍽️ Bu hedefle öğün planı yap', onPress: () => sekmeAc('beslenme') }}
                alt={
                  a.hedef.mod === 'koru'
                    ? hedefKilo
                      ? 'Hedef kilona çok yakınsın.'
                      : 'Vücut sekmesinden hedef kilo girersen hedef kalori ona göre ayarlanır.'
                    : `Haftada yaklaşık ${String(Math.abs(a.hedef.haftalikKg)).replace('.', ',')} kg, ${hedefKilo} kg'a ~${a.hedef.hafta} hafta`
                }
              />
              <Satir ad="Protein" deger={`${a.makro.p} g`} alt={`Önerilen aralık ${a.protein.aralik[0]}–${a.protein.aralik[1]} g (kilo başına ${a.protein.gkg[0]}–${a.protein.gkg[1]} g)`} />
              <Satir ad="Karbonhidrat" deger={`${a.makro.k} g`} />
              <Satir ad="Yağ" deger={`${a.makro.y} g`} alt="Kalorinin yaklaşık %27'si" />
            </>
          ) : (
            <Yazi soluk boy={12} stil={{ marginTop: 8 }}>18 yaş altında kalori hedefi hesaplanmaz; gelişim çağında beslenme planını bir hekim ya da diyetisyenle yap.</Yazi>
          )}
          {a.su ? <Satir ad="Su" deger={`~${String(a.su.litre).replace('.', ',')} L (${suBardak} bardak)`} alt="Kilo başına yaklaşık 33 ml; sıcakta ve egzersizde artar. İçecek ve yiyeceklerden gelen su dahildir." buton={{ baslik: '💧 Su alışkanlığı yap', onPress: () => hedefYap({ ad: 'Su iç', ikon: '💧', renk: '#2563EB', hedef: suBardak, birim: 'bardak' }) }} /> : null}
        </Kart>
      ) : null}

      {a.uyku ? (
        <Kart>
          <Bolum>Aktivite ve uyku</Bolum>
          <Satir ad="Uyku" deger={aralik(a.uyku, 'saat')} alt="Yaşına göre önerilen gece uykusu" buton={{ baslik: `😴 ${a.uyku[0]} saat uyku alışkanlığı yap`, onPress: () => hedefYap({ ad: `${a.uyku[0]} saat uyu`, ikon: '😴', renk: '#9333EA', otomatik: { kaynak: 'uyku', esik: a.uyku[0] } }) }} />
          {a.adim ? <Satir ad="Günlük adım" deger={`${a.adim[0].toLocaleString('tr-TR')}–${a.adim[1].toLocaleString('tr-TR')} adım`} alt={p.yas >= 60 ? '60 yaş üstünde 6.000–8.000 adım çoğu fayda için yeterli' : null} buton={{ baslik: `🚶 ${a.adim[0].toLocaleString('tr-TR')} adım alışkanlığı yap`, onPress: () => hedefYap({ ad: `${a.adim[0].toLocaleString('tr-TR')} adım`, ikon: '🚶', renk: '#16A34A', hedef: a.adim[0], birim: 'adım', otomatik: { kaynak: 'adim', esik: a.adim[0] } }) }} /> : null}
          <Satir ad="Haftalık hareket (WHO)" deger="" alt={a.haftalikAktivite} buton={{ baslik: '🏃 Haftada 3 gün spor alışkanlığı yap', onPress: () => hedefYap({ ad: 'Spor yap', ikon: '🏃', renk: '#EA580C', tur: 'haftada', n: 3, otomatik: { kaynak: 'antrenman', esik: 20 } }) }} />
        </Kart>
      ) : null}

      {a.bolgeler ? (
        <Kart>
          <Bolum>Nabız bölgeleri</Bolum>
          <Yazi soluk boy={13} stil={{ marginBottom: 6 }}>{`Tahmini maksimum nabzın ${a.maksNabiz} atım/dk (208 − 0,7 × yaş). Gerçek değer kişiden kişiye ±10 oynayabilir.`}</Yazi>
          {a.bolgeler.map((b) => (
            <Satir key={b.ad} ad={`${b.ad} · ${b.aciklama}`} deger={`${b.alt}–${b.ust}`} />
          ))}
          <Yazi soluk boy={12} stil={{ marginTop: 8 }}>Yetişkinlerde dinlenik nabız genelde 60–100 atım/dk arasındadır; düzenli egzersiz yapanlarda daha düşüktür.</Yazi>
        </Kart>
      ) : null}

      {a.yasNotu ? (
        <Kart>
          <Bolum>Yaşına göre not</Bolum>
          <Yazi boy={14}>{a.yasNotu}</Yazi>
        </Kart>
      ) : null}

      <Yazi soluk boy={11} stil={{ textAlign: 'center', marginBottom: 12 }}>Bunlar genel formüllere dayanan tahminlerdir; tıbbi tavsiye değildir. Sağlık durumun özelse (hastalık, hamilelik, ilaç) hedeflerini bir hekimle belirle.</Yazi>
    </View>
  );
}
