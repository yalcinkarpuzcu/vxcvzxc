import React, { useState } from 'react';
import { ScrollView, View, Text, Pressable, TextInput, Keyboard, Modal, Vibration } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useVeri } from '../store';
import { useTema, RENKLER } from '../theme';
import { Kart, Yazi, Dugme, Chip, Bar, SayiModal, BaslikSatiri } from '../ui';
import { hazirlik } from '../hazirlik';
import { gunAnahtar, uzunTarih, haftaGunu } from '../dates';
import { hareketAdi } from '../antrenmanlib';
import { OGUN_ADLARI } from '../yemeklib';
import { analiz } from '../profil';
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
  const { openDetay, openEditor, toast } = useNav();
  const [sayiModal, setSayiModal] = useState(false);
  const [menu, setMenu] = useState(false);
  const e = S.girdi(logs, h, bugun);
  const yapildi = S.yapildiMi(h, e);
  const izinli = S.izinliMi(e);
  const sr = S.seri(h, logs, bugun);
  const deger = (e && e.v) || 0;
  const adim = h.hedef ? S.miktarAdimi(h.hedef) : 1;

  // Yazma + titreşim + "Geri al" bildirimi
  const yaz = (yeni, mesaj) => {
    const onceki = e || null;
    girdiYaz(h.id, bugun, yeni);
    Vibration.vibrate(12);
    toast(mesaj, () => girdiYaz(h.id, bugun, onceki));
  };
  const tiklaDegis = () => {
    const yeni = S.tikla(h, e);
    yaz(yeni, yeni ? `${h.ad}: yapıldı ✓` : `${h.ad}: geri alındı`);
  };

  let alt;
  if (h.tur === 'haftada') {
    alt = `Bu hafta ${S.buHaftaSayisi(h, logs, bugun)}/${h.n}` + (sr.mevcut ? `  ·  🔥 ${sr.mevcut} hafta` : '');
  } else {
    alt = sr.mevcut ? (h.hedef ? `🔥 ${sr.mevcut} gün` : `🔥 ${sr.mevcut} gündür üst üste`) : S.sikliYazi(h);
  }
  if (izinli) alt = 'İzinli gün: seri bozulmaz';

  const daire = (
    <Pressable
      onPress={tiklaDegis}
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
    <Pressable onPress={onPress} hitSlop={6} style={{ width: 34, height: 34, borderRadius: 17, backgroundColor: t.bos, alignItems: 'center', justifyContent: 'center' }}>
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
        <Pressable onPress={() => setSayiModal(true)} style={{ flex: 1, alignItems: 'center', paddingVertical: 2 }}>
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

  const menuSatiri = (ik, ad, onPress, renk) => (
    <Pressable onPress={() => { setMenu(false); onPress(); }} style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 14 }}>
      <Text style={{ fontSize: 18, width: 34 }}>{ik}</Text>
      <Yazi boy={16} renk={renk}>{ad}</Yazi>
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
        {h.hedef ? (yapildi ? <Text style={{ color: h.renk, fontSize: 22, fontWeight: '800', marginLeft: 8 }}>✓</Text> : null) : daire}
        <Pressable onPress={() => setMenu(true)} hitSlop={10} style={{ paddingLeft: 12, paddingVertical: 6 }}>
          <Text style={{ color: t.soluk, fontSize: 20, fontWeight: '800' }}>⋯</Text>
        </Pressable>
      </View>
      {sayisalSatir}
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
      <Modal visible={menu} transparent animationType="fade" onRequestClose={() => setMenu(false)}>
        <Pressable onPress={() => setMenu(false)} style={{ flex: 1, backgroundColor: '#0008', justifyContent: 'flex-end' }}>
          <View style={{ backgroundColor: t.kart, borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 18, paddingBottom: 28 }}>
            <Yazi kalin boy={17} stil={{ marginBottom: 4 }}>{`${h.ikon} ${h.ad}`}</Yazi>
            {h.hedef && !yapildi ? menuSatiri('🎯', `Hedefi tamamla (${h.hedef} ${h.birim || ''})`, tiklaDegis) : null}
            {yapildi ? menuSatiri('↩️', 'Yapılmadı olarak geri al', tiklaDegis) : null}
            {menuSatiri('🏖️', izinli ? 'İzni kaldır' : 'Bugün izinli say (seri bozulmaz)', () => yaz(izinli ? null : { d: 'i' }, izinli ? `${h.ad}: izin kaldırıldı` : `${h.ad}: bugün izinli`))}
            {menuSatiri('📈', 'Geçmiş ve istatistik', () => openDetay(h.id))}
            {menuSatiri('✏️', 'Düzenle', () => openEditor(h.id))}
          </View>
        </Pressable>
      </Modal>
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

const SEVIYE = {
  iyi: { ad: 'İyi', ik: '🟢' },
  orta: { ad: 'Orta', ik: '🟡' },
  dusuk: { ad: 'Düşük', ik: '🟠' },
  cokdusuk: { ad: 'Dinlen', ik: '🔴' },
};

function HazirlikModal({ hz, onKapat }) {
  const t = useTema();
  return (
    <Modal visible transparent animationType="fade" onRequestClose={onKapat}>
      <Pressable onPress={onKapat} style={{ flex: 1, backgroundColor: '#0008', justifyContent: 'center', padding: 20 }}>
        <Pressable style={{ backgroundColor: t.kart, borderRadius: 18, padding: 18 }}>
          <Yazi kalin boy={18}>{`${SEVIYE[hz.seviye].ik} Bugünkü hazırlık: ${SEVIYE[hz.seviye].ad}`}</Yazi>
          <Yazi boy={14} stil={{ marginTop: 6 }}>{hz.oneri}</Yazi>
          <View style={{ marginTop: 12 }}>
            {hz.parcalar.map((p) => (
              <View key={p.ad} style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 3 }}>
                <Yazi soluk boy={13}>{p.ad}</Yazi>
                <Yazi soluk boy={13}>{p.metin}</Yazi>
              </View>
            ))}
          </View>
          <Yazi soluk boy={12} stil={{ marginTop: 12 }}>{`Skor: ${hz.skor}/100. Bu deneysel, genel bir tahmindir: uykun, dinlenik nabzın, gece SpO2'n ve dünkü antrenmanından hesaplanır; tıbbi bir ölçüm değildir.`}</Yazi>
          <Dugme baslik="Tamam" onPress={onKapat} stil={{ marginTop: 14 }} />
        </Pressable>
      </Pressable>
    </Modal>
  );
}

// Tek satırlık kompakt durum çubuğu: hazırlık seviyesi, adım, su, kalori
function DurumSatiri({ bugun }) {
  const t = useTema();
  const { data } = useVeri();
  const { sekmeAc } = useNav();
  const [modal, setModal] = useState(false);
  const hz = hazirlik(data.saat.gunler, bugun, data.profil.yas);
  const s = data.saat.gunler[bugun] || {};
  const noktalar = siraliNoktalar(data.weights);
  const trend = trendHesapla(noktalar);
  const kg = trend.length ? trend[trend.length - 1].kg : null;
  const a = analiz(data.profil, kg, data.settings.hedefKilo);
  const bardakMl = data.settings.bardakMl || 250;
  const hedefSu = a.su ? Math.max(1, Math.round((a.su.litre * 1000) / bardakMl)) : null;
  const su = data.yemek.su[bugun] || 0;
  const kcal = Math.round((data.yemek.ogunler[bugun] || []).reduce((x, k) => x + (k.kcal || 0), 0));
  const hedefKcal = a.makro ? a.makro.kcal : data.settings.kcalHedef;

  const pill = (anahtar, ik, metin, onPress) => (
    <Pressable key={anahtar} onPress={onPress} style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: t.kart, borderRadius: 16, paddingHorizontal: 9, paddingVertical: 6, marginRight: 5, marginBottom: 6 }}>
      <Text style={{ fontSize: 12, marginRight: 4 }}>{ik}</Text>
      <Yazi boy={12.5} kalin>{metin}</Yazi>
    </Pressable>
  );
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginBottom: 6 }}>
      {hz ? pill('hz', SEVIYE[hz.seviye].ik, SEVIYE[hz.seviye].ad, () => setModal(true)) : null}
      {s.adim != null ? pill('adim', '👣', s.adim.toLocaleString('tr-TR'), () => sekmeAc('vucut')) : null}
      {pill('su', '💧', hedefSu ? `${su}/${hedefSu}` : String(su), () => sekmeAc('beslenme'))}
      {pill('kcal', '🍽️', hedefKcal ? `${kcal}/${hedefKcal}` : `${kcal} kcal`, () => sekmeAc('beslenme'))}
      {modal && hz ? <HazirlikModal hz={hz} onKapat={() => setModal(false)} /> : null}
    </View>
  );
}

const OGUN_SIRASI = (saat) => (saat < 11 ? ['kahvalti', 'ogle', 'aksam', 'ara'] : saat < 16 ? ['ogle', 'aksam', 'ara', 'kahvalti'] : saat < 21 ? ['aksam', 'ara', 'ogle', 'kahvalti'] : ['ara', 'aksam', 'ogle', 'kahvalti']);

// Günün tek "sıradaki" önerisi: sıradaki öğün ve bugünkü antrenman
function SiradakiKart({ bugun }) {
  const t = useTema();
  const { data, planYenildiDegis } = useVeri();
  const { openSeans, sekmeAc, toast } = useNav();
  const planli = data.yemek.plan[bugun] || [];
  const ogun = OGUN_SIRASI(new Date().getHours()).find((o) => planli.some((k) => k.ogun === o && !k.yenildi));
  const kalemler = ogun ? planli.filter((k) => k.ogun === ogun && !k.yenildi) : [];
  const antPlan = data.antrenman.plan[haftaGunu(bugun)];
  const antTamam = data.antrenman.seanslar.some((x) => x.gun === bugun && x.tur === 'agirlik');
  if (!kalemler.length && !(antPlan && !antTamam)) return null;
  const ozel = data.antrenman.ozelHareketler;

  const yedim = () => {
    for (const k of kalemler) planYenildiDegis(bugun, k.id);
    Vibration.vibrate(12);
    toast(`${OGUN_ADLARI[ogun]} yendi olarak işlendi`, () => { for (const k of kalemler) planYenildiDegis(bugun, k.id); });
  };

  return (
    <Kart>
      <Yazi kalin boy={13} soluk stil={{ marginBottom: 8 }}>SIRADAKİ</Yazi>
      {kalemler.length ? (
        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: antPlan && !antTamam ? 14 : 0 }}>
          <Text style={{ fontSize: 22, marginRight: 10 }}>🍽️</Text>
          <Pressable onPress={() => sekmeAc('beslenme')} style={{ flex: 1 }}>
            <Yazi kalin boy={15}>{`${OGUN_ADLARI[ogun]} · ${Math.round(kalemler.reduce((x, k) => x + k.kcal, 0))} kcal`}</Yazi>
            <Yazi soluk boy={13} numberOfLines={2}>{kalemler.map((k) => k.ad).join(', ')}</Yazi>
          </Pressable>
          <Dugme baslik="Yedim" onPress={yedim} stil={{ paddingVertical: 9, paddingHorizontal: 14, marginLeft: 8 }} />
        </View>
      ) : null}
      {antPlan && !antTamam ? (
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <Text style={{ fontSize: 22, marginRight: 10 }}>🏋️</Text>
          <Pressable onPress={() => sekmeAc('antrenman')} style={{ flex: 1 }}>
            <Yazi kalin boy={15}>{`${antPlan.ad} · ${antPlan.hareketler.length} hareket`}</Yazi>
            <Yazi soluk boy={13} numberOfLines={1}>{antPlan.hareketler.map((x) => hareketAdi(x.hid, ozel)).join(', ')}</Yazi>
          </Pressable>
          <Dugme baslik="Başlat" onPress={() => openSeans(antPlan)} stil={{ paddingVertical: 9, paddingHorizontal: 14, marginLeft: 8 }} />
        </View>
      ) : null}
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
      <BaslikSatiri baslik="Bugün" stil={{ marginBottom: 10 }} />

      <DurumSatiri bugun={bugun} />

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
        </>
      )}

      <SiradakiKart bugun={bugun} />
      <KiloKart key={bugun + String(data.weights[bugun])} bugun={bugun} />
    </ScrollView>
  );
}
