import React, { useState } from 'react';
import { ScrollView, View, Text, TextInput, KeyboardAvoidingView, Pressable } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useVeri } from '../store';
import { useTema, RENKLER } from '../theme';
import { Kart, Yazi, Dugme, Chip, useGiris } from '../ui';
import { AKTIVITE, analiz, uykuAraligi, adimAraligi } from '../profil';
import { parseKg } from '../kilo';
import { gunAnahtar } from '../dates';
import { useSaat } from '../saatHook';

const ADIMLAR = ['Sen', 'Hedef', 'Alışkanlıklar', 'Saat', 'Hazır'];

// İlk açılış: 1–2 dakikada profil, hedef, alışkanlıklar ve saat bağlantısı
export default function Kurulum() {
  const t = useTema();
  const girdi = useGiris();
  const insets = useSafeAreaInsets();
  const { data, profilYaz, kiloYaz, ayarYaz, habitEkle } = useVeri();
  const saat = useSaat();
  const [adim, setAdim] = useState(0);
  const [yas, setYas] = useState('');
  const [boy, setBoy] = useState('');
  const [cinsiyet, setCinsiyet] = useState(null);
  const [aktivite, setAktivite] = useState('hafif');
  const [kilo, setKilo] = useState('');
  const [hedefKilo, setHedefKilo] = useState('');
  const [secili, setSecili] = useState({ su: true, spor: true, adim: true, uyku: false, kitap: false });

  const yasSayi = parseInt(yas, 10);
  const boySayi = parseInt(boy, 10);
  const yasGecerli = isFinite(yasSayi) && yasSayi >= 5 && yasSayi <= 110;
  const boyGecerli = isFinite(boySayi) && boySayi >= 90 && boySayi <= 230;
  const kg = parseKg(kilo);
  const hedef = parseKg(hedefKilo);

  // Önerilen alışkanlık hedefleri profilden gelir
  const a = analiz({ yas: yasGecerli ? yasSayi : null, boy: boyGecerli ? boySayi : null, cinsiyet, aktivite }, kg, hedef);
  const suBardak = a.su ? Math.max(1, Math.round((a.su.litre * 1000) / 250)) : 8;
  const adimHedef = a.adim ? a.adim[0] : 8000;
  const uykuSaat = yasGecerli ? uykuAraligi(yasSayi)[0] : 7;

  const ONERILER = [
    { id: 'su', ad: 'Su iç', ikon: '💧', renk: '#2563EB', hedef: suBardak, birim: 'bardak', aciklama: `${suBardak} bardak (kilona göre)` },
    { id: 'spor', ad: 'Spor yap', ikon: '🏃', renk: '#EA580C', tur: 'haftada', n: 3, otomatik: { kaynak: 'antrenman', esik: 20 }, aciklama: 'Haftada 3 gün, saatten otomatik' },
    { id: 'adim', ad: `${adimHedef.toLocaleString('tr-TR')} adım`, ikon: '🚶', renk: RENKLER[0], hedef: adimHedef, birim: 'adım', otomatik: { kaynak: 'adim', esik: adimHedef }, aciklama: 'Saatten otomatik' },
    { id: 'uyku', ad: `${uykuSaat} saat uyu`, ikon: '😴', renk: '#9333EA', otomatik: { kaynak: 'uyku', esik: uykuSaat }, aciklama: 'Saatten otomatik' },
    { id: 'kitap', ad: 'Kitap oku', ikon: '📚', renk: '#CA8A04', hedef: 20, birim: 'sayfa', aciklama: '20 sayfa' },
  ];

  const bitir = () => {
    profilYaz({ yas: yasGecerli ? yasSayi : null, boy: boyGecerli ? boySayi : null, cinsiyet, aktivite });
    if (kg) kiloYaz(gunAnahtar(), kg);
    if (hedef) ayarYaz({ hedefKilo: hedef });
    for (const o of ONERILER) {
      if (!secili[o.id]) continue;
      habitEkle({
        ad: o.ad, ikon: o.ikon, renk: o.renk, tur: o.tur || 'gunluk', n: o.n || 3, gunler: [0, 1, 2, 3, 4, 5, 6],
        hedef: o.hedef || null, birim: o.birim || '', hatirlatici: null, otomatik: o.otomatik || null,
      });
    }
    ayarYaz({ kurulumTamam: true });
  };

  const ileri = () => setAdim((x) => Math.min(ADIMLAR.length - 1, x + 1));
  const geri = () => setAdim((x) => Math.max(0, x - 1));
  const etiket = (b) => <Yazi soluk boy={13} stil={{ marginTop: 14, marginBottom: 6 }}>{b}</Yazi>;

  return (
    <KeyboardAvoidingView behavior="padding" style={{ flex: 1, backgroundColor: t.bg }}>
      <View style={{ paddingTop: insets.top + 16, paddingHorizontal: 20 }}>
        <View style={{ flexDirection: 'row', marginBottom: 6 }}>
          {ADIMLAR.map((x, i) => (
            <View key={x} style={{ flex: 1, height: 5, borderRadius: 3, marginRight: i === ADIMLAR.length - 1 ? 0 : 6, backgroundColor: i <= adim ? t.ana : t.bos }} />
          ))}
        </View>
        <Yazi soluk boy={12}>{`${adim + 1}/${ADIMLAR.length} · ${ADIMLAR[adim]}`}</Yazi>
      </View>

      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 20, paddingTop: 10 }}>
        {adim === 0 ? (
          <>
            <Yazi kalin boy={28}>Hoş geldin 👋</Yazi>
            <Yazi soluk boy={15} stil={{ marginTop: 6 }}>Birkaç bilgiyle uygulamayı sana göre ayarlayalım. Hepsi isteğe bağlı; sonra Sağlık → Analiz'den değiştirebilirsin.</Yazi>
            <View style={{ flexDirection: 'row', marginTop: 8 }}>
              <View style={{ flex: 1, marginRight: 8 }}>
                {etiket('Yaş')}
                <TextInput value={yas} onChangeText={setYas} keyboardType="number-pad" placeholder="örn. 30" placeholderTextColor={t.soluk} maxLength={3} style={girdi} />
              </View>
              <View style={{ flex: 1 }}>
                {etiket('Boy (cm)')}
                <TextInput value={boy} onChangeText={setBoy} keyboardType="number-pad" placeholder="örn. 175" placeholderTextColor={t.soluk} maxLength={3} style={girdi} />
              </View>
            </View>
            {etiket('Cinsiyet (kalori hesabı için)')}
            <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
              <Chip secili={cinsiyet === 'e'} onPress={() => setCinsiyet('e')}>Erkek</Chip>
              <Chip secili={cinsiyet === 'k'} onPress={() => setCinsiyet('k')}>Kadın</Chip>
              <Chip secili={!cinsiyet} onPress={() => setCinsiyet(null)}>Belirtmek istemiyorum</Chip>
            </View>
            {etiket('Aktivite düzeyin')}
            <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
              {Object.keys(AKTIVITE).map((k) => <Chip key={k} secili={aktivite === k} onPress={() => setAktivite(k)}>{AKTIVITE[k].ad}</Chip>)}
            </View>
            <Yazi soluk boy={12}>{AKTIVITE[aktivite].not}</Yazi>
          </>
        ) : null}

        {adim === 1 ? (
          <>
            <Yazi kalin boy={26}>Kilon ve hedefin</Yazi>
            <Yazi soluk boy={15} stil={{ marginTop: 6 }}>Güncel kilonu girersen trend çizgisi ve kalori hedefin hemen hesaplanır.</Yazi>
            <View style={{ flexDirection: 'row', marginTop: 8 }}>
              <View style={{ flex: 1, marginRight: 8 }}>
                {etiket('Şu anki kilo (kg)')}
                <TextInput value={kilo} onChangeText={setKilo} keyboardType="decimal-pad" placeholder="örn. 78,4" placeholderTextColor={t.soluk} style={girdi} />
              </View>
              <View style={{ flex: 1 }}>
                {etiket('Hedef kilo (kg)')}
                <TextInput value={hedefKilo} onChangeText={setHedefKilo} keyboardType="decimal-pad" placeholder="örn. 72" placeholderTextColor={t.soluk} style={girdi} />
              </View>
            </View>
            {a.hedef ? (
              <Kart stil={{ marginTop: 18, backgroundColor: t.ana + '18' }}>
                <Yazi kalin boy={15}>Senin için hesaplandı</Yazi>
                <Yazi boy={14} stil={{ marginTop: 6 }}>{`Günlük kalori hedefi: ${a.hedef.kcal} kcal`}</Yazi>
                {a.makro ? <Yazi boy={14}>{`Protein ${a.makro.p} g · Karbonhidrat ${a.makro.k} g · Yağ ${a.makro.y} g`}</Yazi> : null}
                {a.su ? <Yazi boy={14}>{`Su: yaklaşık ${String(a.su.litre).replace('.', ',')} L`}</Yazi> : null}
                <Yazi soluk boy={12} stil={{ marginTop: 6 }}>Genel formüllerle tahmindir; tıbbi tavsiye değildir.</Yazi>
              </Kart>
            ) : (
              <Yazi soluk boy={13} stil={{ marginTop: 16 }}>Önceki adımda yaş ve boyunu girdiysen burada günlük kalori ve makro hedefin görünür.</Yazi>
            )}
          </>
        ) : null}

        {adim === 2 ? (
          <>
            <Yazi kalin boy={26}>İlk alışkanlıkların</Yazi>
            <Yazi soluk boy={15} stil={{ marginTop: 6, marginBottom: 12 }}>İstediklerini seç; hedefler sana göre ayarlandı. Sonra istediğini değiştirebilir, yenisini ekleyebilirsin.</Yazi>
            {ONERILER.map((o) => {
              const s = !!secili[o.id];
              return (
                <Pressable key={o.id} onPress={() => setSecili({ ...secili, [o.id]: !s })}>
                  <Kart stil={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 12, borderWidth: 2, borderColor: s ? o.renk : 'transparent' }}>
                    <View style={{ width: 44, height: 44, borderRadius: 14, backgroundColor: o.renk + '26', alignItems: 'center', justifyContent: 'center', marginRight: 12 }}>
                      <Text style={{ fontSize: 22 }}>{o.ikon}</Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Yazi kalin boy={16}>{o.ad}</Yazi>
                      <Yazi soluk boy={13}>{o.aciklama}</Yazi>
                    </View>
                    <Text style={{ fontSize: 22, color: s ? o.renk : t.cizgi }}>{s ? '✔' : '○'}</Text>
                  </Kart>
                </Pressable>
              );
            })}
          </>
        ) : null}

        {adim === 3 ? (
          <>
            <Yazi kalin boy={26}>Akıllı saatin ⌚</Yazi>
            <Yazi soluk boy={15} stil={{ marginTop: 6 }}>Redmi Watch'ın verilerini (adım, uyku, nabız, SpO2, antrenman) Mi Fitness → Health Connect üzerinden alabilirim. Bu adım isteğe bağlı; sonra Sağlık → Saat'ten de yapabilirsin.</Yazi>
            <Kart stil={{ marginTop: 14 }}>
              <Yazi kalin boy={14} stil={{ marginBottom: 6 }}>Önce bir kez:</Yazi>
              <Yazi soluk boy={13}>{'1. Mi Fitness uygulamasında saatinin bağlı olduğundan emin ol.\n2. Mi Fitness → Profil → Bağlı hizmetler bölümünden Health Connect\'i aç ve veri yazmaya izin ver.\n3. Aşağıdaki düğmeyle burada bağlan.'}</Yazi>
            </Kart>
            {data.saat.bagli ? (
              <Kart stil={{ backgroundColor: t.ana + '18' }}><Yazi boy={14}>✓ Health Connect bağlı.</Yazi></Kart>
            ) : (
              <Dugme baslik={saat.calisiyor ? 'Bağlanılıyor…' : "Health Connect'e bağlan"} onPress={saat.bagla} devre={saat.calisiyor} />
            )}
            {saat.mesaj ? <Yazi boy={13} stil={{ marginTop: 10 }}>{saat.mesaj}</Yazi> : null}
          </>
        ) : null}

        {adim === 4 ? (
          <>
            <Yazi kalin boy={28}>Hazırsın 🎉</Yazi>
            <Yazi soluk boy={15} stil={{ marginTop: 6 }}>Bugün ekranında alışkanlıklarını işaretleyebilirsin. Aşağıdakileri sonra da yapabilirsin:</Yazi>
            <Kart stil={{ marginTop: 14 }}>
              <Yazi boy={14} stil={{ marginBottom: 4 }}>🏋️  Antrenman → "Bana program oluştur"</Yazi>
              <Yazi boy={14} stil={{ marginBottom: 4 }}>🍽️  Beslenme → Öğün planı → "Otomatik planla"</Yazi>
              <Yazi boy={14} stil={{ marginBottom: 4 }}>📷  Fotoğrafla kalori için Ayarlar'dan API anahtarı</Yazi>
              <Yazi boy={14}>⚙️  Ayarlar sağ üstteki dişlide</Yazi>
            </Kart>
          </>
        ) : null}
      </ScrollView>

      <View style={{ flexDirection: 'row', paddingHorizontal: 20, paddingTop: 10, paddingBottom: insets.bottom + 14, borderTopWidth: 0.5, borderTopColor: t.cizgi }}>
        {adim > 0 ? <Dugme baslik="Geri" dolu={false} renk={t.soluk} onPress={geri} stil={{ marginRight: 8 }} /> : <Dugme baslik="Atla" dolu={false} renk={t.soluk} onPress={() => ayarYaz({ kurulumTamam: true })} stil={{ marginRight: 8 }} />}
        {adim < ADIMLAR.length - 1 ? <Dugme baslik="İleri" onPress={ileri} stil={{ flex: 1 }} /> : <Dugme baslik="Başla" onPress={bitir} stil={{ flex: 1 }} />}
      </View>
    </KeyboardAvoidingView>
  );
}
