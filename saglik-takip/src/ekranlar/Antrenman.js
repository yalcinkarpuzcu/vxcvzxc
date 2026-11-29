import React, { useState } from 'react';
import { ScrollView, View, Text, Pressable, Modal, TextInput, Alert, KeyboardAvoidingView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useVeri } from '../store';
import { useTema } from '../theme';
import { Kart, Yazi, Dugme, Chip, Bar, Bolum, BaslikSatiri, useGiris } from '../ui';
import { gunAnahtar, gunEkle, haftaBasi, haftaGunu, GUN_UZUN, kisaTarih } from '../dates';
import { SABLONLAR, hareketAdi, rekor, hacim, haftalikDakika, haftalikHacim, tumHareketler, gunAntrenmanDk } from '../antrenmanlib';
import { programOlustur } from '../programlib';
import HareketSecici from '../HareketSecici';
import { useNav } from '../nav';

const KARDIYO = ['Koşu', 'Yürüyüş', 'Bisiklet', 'Yüzme', 'Eliptik', 'Diğer'];

function Adimci({ deger, onDeger, min, max, goster }) {
  const t = useTema();
  const btn = (s, f) => (
    <Pressable onPress={f} hitSlop={6} style={{ width: 32, height: 32, borderRadius: 16, backgroundColor: t.bos, alignItems: 'center', justifyContent: 'center' }}>
      <Text style={{ color: t.yazi, fontSize: 18, fontWeight: '700' }}>{s}</Text>
    </Pressable>
  );
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
      {btn('−', () => onDeger(Math.max(min, deger - 1)))}
      <Yazi kalin boy={15} stil={{ minWidth: 40, textAlign: 'center' }}>{goster ? goster(deger) : deger}</Yazi>
      {btn('+', () => onDeger(Math.min(max, deger + 1)))}
    </View>
  );
}

// Haftanın bir günü için plan düzenleme
function PlanDuzenle({ gunIdx, baslangic, onKaydet, onSil, onKapat }) {
  const t = useTema();
  const girdi = useGiris();
  const insets = useSafeAreaInsets();
  const { data } = useVeri();
  const [ad, setAd] = useState(baslangic ? baslangic.ad : '');
  const [liste, setListe] = useState(baslangic ? baslangic.hareketler : []);
  const [secici, setSecici] = useState(false);
  const guncelle = (i, p) => setListe((l) => l.map((x, j) => (j === i ? { ...x, ...p } : x)));
  return (
    <Modal visible animationType="slide" onRequestClose={onKapat}>
      <KeyboardAvoidingView behavior="padding" style={{ flex: 1, backgroundColor: t.bg, paddingTop: insets.top + 8 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingBottom: 10 }}>
          <Pressable onPress={onKapat} hitSlop={10}>
            <Text style={{ color: t.soluk, fontWeight: '600', fontSize: 15 }}>Vazgeç</Text>
          </Pressable>
          <Yazi kalin boy={18} stil={{ flex: 1, textAlign: 'center' }}>{GUN_UZUN[gunIdx]}</Yazi>
          <Pressable onPress={() => liste.length && onKaydet({ ad: ad.trim() || 'Antrenman', hareketler: liste })} hitSlop={10}>
            <Text style={{ color: t.ana, fontWeight: '800', fontSize: 15, opacity: liste.length ? 1 : 0.35 }}>Kaydet</Text>
          </Pressable>
        </View>
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: insets.bottom + 30 }}>
          <Kart>
            <Bolum>Günün adı</Bolum>
            <TextInput value={ad} onChangeText={setAd} placeholder="örn. İtiş, Bacak, Tüm vücut" placeholderTextColor={t.soluk} style={girdi} maxLength={30} />
          </Kart>
          {liste.map((x, i) => (
            <Kart key={i + x.hid} stil={{ paddingVertical: 12 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
                <Yazi kalin boy={15} stil={{ flex: 1 }}>{hareketAdi(x.hid, data.antrenman.ozelHareketler)}</Yazi>
                <Pressable onPress={() => setListe((l) => l.filter((_, j) => j !== i))} hitSlop={10}>
                  <Text style={{ color: t.tehlike, fontSize: 18 }}>✕</Text>
                </Pressable>
              </View>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <Adimci deger={x.set} onDeger={(v) => guncelle(i, { set: v })} min={1} max={10} goster={(v) => `${v} set`} />
                <Adimci deger={x.tekrar} onDeger={(v) => guncelle(i, { tekrar: v })} min={1} max={100} goster={(v) => `${v} tekrar`} />
              </View>
            </Kart>
          ))}
          <Dugme baslik="+ Hareket ekle" dolu={false} onPress={() => setSecici(true)} />
          {baslangic ? <Dugme baslik="Bu günü dinlenme günü yap" dolu={false} renk={t.tehlike} onPress={onSil} stil={{ marginTop: 10 }} /> : null}
        </ScrollView>
        <HareketSecici
          gorunur={secici}
          onKapat={() => setSecici(false)}
          onSec={(hid) => {
            setSecici(false);
            setListe((l) => [...l, { hid, set: 3, tekrar: 10 }]);
          }}
        />
      </KeyboardAvoidingView>
    </Modal>
  );
}

const HEDEFLER = [
  { id: 'kas', ad: 'Kas kazanımı' },
  { id: 'kilo', ad: 'Kilo verme' },
  { id: 'genel', ad: 'Genel sağlık' },
];

function ProgramSihirbazi({ yas, ozel, onUygula, onKapat }) {
  const t = useTema();
  const insets = useSafeAreaInsets();
  const [hedef, setHedef] = useState('genel');
  const [gun, setGun] = useState(3);
  const [seviye, setSeviye] = useState('baslangic');
  const [yer, setYer] = useState('salon');
  const [sonuc, setSonuc] = useState(null);

  const olustur = () => setSonuc(programOlustur({ hedef, gun, seviye, yer, yas: yas || 30 }));
  const etiket = (b) => <Yazi kalin boy={14} stil={{ marginTop: 14, marginBottom: 8 }}>{b}</Yazi>;

  return (
    <Modal visible animationType="slide" onRequestClose={onKapat}>
      <View style={{ flex: 1, backgroundColor: t.bg, paddingTop: insets.top + 8 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingBottom: 6 }}>
          <Pressable onPress={sonuc ? () => setSonuc(null) : onKapat} hitSlop={10}>
            <Text style={{ color: t.soluk, fontWeight: '600', fontSize: 15 }}>{sonuc ? '‹ Geri' : 'Vazgeç'}</Text>
          </Pressable>
          <Yazi kalin boy={18} stil={{ flex: 1, textAlign: 'center' }}>Program oluştur</Yazi>
          <View style={{ width: 52 }} />
        </View>
        <ScrollView contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: insets.bottom + 30 }}>
          {!sonuc ? (
            <>
              <Yazi soluk boy={13} stil={{ marginTop: 4 }}>Birkaç soruya göre sana uygun haftalık bir program kurarım. Sonra istediğin günü ve hareketi değiştirebilirsin.</Yazi>
              {etiket('Hedefin ne?')}
              <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
                {HEDEFLER.map((h) => <Chip key={h.id} secili={hedef === h.id} onPress={() => setHedef(h.id)}>{h.ad}</Chip>)}
              </View>
              {etiket('Haftada kaç gün antrenman yapabilirsin?')}
              <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
                {[2, 3, 4, 5, 6].map((g) => <Chip key={g} secili={gun === g} onPress={() => setGun(g)}>{`${g} gün`}</Chip>)}
              </View>
              {etiket('Seviyen?')}
              <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
                <Chip secili={seviye === 'baslangic'} onPress={() => setSeviye('baslangic')}>Yeni başlıyorum</Chip>
                <Chip secili={seviye === 'orta'} onPress={() => setSeviye('orta')}>Düzenli antrenman yapıyorum</Chip>
              </View>
              {etiket('Nerede çalışacaksın?')}
              <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
                <Chip secili={yer === 'salon'} onPress={() => setYer('salon')}>Spor salonu</Chip>
                <Chip secili={yer === 'ev'} onPress={() => setYer('ev')}>Evde (ekipmansız)</Chip>
              </View>
              <Yazi soluk boy={12} stil={{ marginTop: 10 }}>{yas ? `Yaşın (${yas}) programa göre ayarlanır.` : 'Yaşını Vücut → Analiz bölümüne girersen program yaşına göre ayarlanır.'}</Yazi>
              <Dugme baslik="Programı oluştur" onPress={olustur} stil={{ marginTop: 20 }} />
            </>
          ) : (
            <>
              <Yazi kalin boy={20} stil={{ marginTop: 6, marginBottom: 2 }}>{sonuc.baslik}</Yazi>
              <Yazi soluk boy={13} stil={{ marginBottom: 10 }}>{`${HEDEFLER.find((h) => h.id === hedef).ad} · ${yer === 'ev' ? 'evde' : 'salonda'} · ${seviye === 'baslangic' ? 'başlangıç' : 'orta seviye'}`}</Yazi>
              {Object.keys(sonuc.plan).map((i) => (
                <Kart key={i} stil={{ paddingVertical: 12 }}>
                  <Yazi kalin boy={15}>{`${GUN_UZUN[i]} · ${sonuc.plan[i].ad}`}</Yazi>
                  {sonuc.plan[i].hareketler.map((x, j) => (
                    <Yazi key={j} soluk boy={13}>{`${hareketAdi(x.hid, ozel)} · ${x.set}×${x.tekrar}`}</Yazi>
                  ))}
                </Kart>
              ))}
              <Kart stil={{ backgroundColor: t.ana + '18' }}>
                {sonuc.notlar.map((n, i) => <Yazi key={i} boy={13} stil={{ marginBottom: 4 }}>{`• ${n}`}</Yazi>)}
              </Kart>
              <Yazi soluk boy={12} stil={{ marginBottom: 10 }}>Uygularsan mevcut haftalık planın bununla değişir; geçmiş kayıtların silinmez.</Yazi>
              <Dugme baslik="Planıma uygula" onPress={() => onUygula(sonuc.plan)} />
            </>
          )}
        </ScrollView>
      </View>
    </Modal>
  );
}

function KardiyoModal({ onKaydet, onKapat }) {
  const t = useTema();
  const girdi = useGiris();
  const [ad, setAd] = useState('Koşu');
  const [dk, setDk] = useState('');
  const [km, setKm] = useState('');
  const dkSayi = parseInt(dk, 10);
  return (
    <Modal visible transparent animationType="fade" onRequestClose={onKapat}>
      <KeyboardAvoidingView behavior="padding" style={{ flex: 1, backgroundColor: '#0008', justifyContent: 'center', padding: 20 }}>
        <View style={{ backgroundColor: t.kart, borderRadius: 18, padding: 18 }}>
          <Yazi kalin boy={17} stil={{ marginBottom: 10 }}>Kardiyo kaydı</Yazi>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
            {KARDIYO.map((k) => (
              <Chip key={k} secili={ad === k} onPress={() => setAd(k)}>{k}</Chip>
            ))}
          </View>
          <View style={{ flexDirection: 'row' }}>
            <TextInput value={dk} onChangeText={setDk} keyboardType="number-pad" placeholder="Süre (dk)" placeholderTextColor={t.soluk} style={[girdi, { flex: 1, marginRight: 8 }]} />
            <TextInput value={km} onChangeText={setKm} keyboardType="decimal-pad" placeholder="Mesafe (km)" placeholderTextColor={t.soluk} style={[girdi, { flex: 1 }]} />
          </View>
          <View style={{ flexDirection: 'row', marginTop: 14 }}>
            <Dugme baslik="Vazgeç" dolu={false} renk={t.soluk} onPress={onKapat} stil={{ flex: 1, marginRight: 8 }} />
            <Dugme baslik="Kaydet" devre={!(dkSayi > 0)} onPress={() => onKaydet({ ad, sureDk: dkSayi, km: parseFloat(String(km).replace(',', '.')) || null })} stil={{ flex: 1 }} />
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

export default function Antrenman() {
  const t = useTema();
  const insets = useSafeAreaInsets();
  const { data, planYaz, planTamamen, seansEkle, seansSil } = useVeri();
  const { openSeans } = useNav();
  const [duzenle, setDuzenle] = useState(null); // gün indeksi
  const [kardiyo, setKardiyo] = useState(false);
  const [sihirbaz, setSihirbaz] = useState(false);
  const bugun = gunAnahtar();
  const gunIdx = haftaGunu(bugun);
  const plan = data.antrenman.plan;
  const bugunPlan = plan[gunIdx];
  const seanslar = data.antrenman.seanslar;
  const ozel = data.antrenman.ozelHareketler;
  const hb = haftaBasi(bugun);
  const dk = haftalikDakika(seanslar, data.saat.gunler, hb);
  const hacimHafta = haftalikHacim(seanslar, hb);
  const saatBugun = (data.saat.gunler[bugun] || {}).antrenman || [];
  const bugunTamam = seanslar.filter((s) => s.gun === bugun);
  // Bu hafta planlı olup yapılmayan antrenmanlar
  const kacirilan = [];
  for (let i = 0; i < gunIdx; i++) {
    const g = gunEkle(hb, i);
    if (plan[i] && gunAntrenmanDk(seanslar, data.saat.gunler, g) === 0) kacirilan.push({ gun: g, idx: i, plan: plan[i] });
  }

  const sablonUygula = (s) =>
    Alert.alert(`"${s.ad}" programı uygulansın mı?`, 'Mevcut haftalık planın bununla değişir. Geçmiş kayıtların silinmez.', [
      { text: 'Vazgeç', style: 'cancel' },
      { text: 'Uygula', onPress: () => planTamamen(JSON.parse(JSON.stringify(s.plan))) },
    ]);

  const hareketler = new Set();
  for (const s of seanslar) for (const k of s.kalemler || []) hareketler.add(k.hid);
  const rekorlar = [...hareketler]
    .map((hid) => ({ hid, r: rekor(seanslar, hid) }))
    .filter((x) => x.r)
    .sort((a, b) => (a.r.gun < b.r.gun ? 1 : -1))
    .slice(0, 8);
  const gecmis = seanslar.slice().sort((a, b) => (a.gun < b.gun ? 1 : a.gun > b.gun ? -1 : 0)).slice(0, 10);

  return (
    <ScrollView style={{ flex: 1, backgroundColor: t.bg }} contentContainerStyle={{ paddingTop: insets.top + 16, paddingHorizontal: 16, paddingBottom: 24 }}>
      <BaslikSatiri baslik="Antrenman" stil={{ marginBottom: 14 }} />

      <Kart>
        <Yazi soluk boy={13}>{`Bugün · ${GUN_UZUN[gunIdx]}`}</Yazi>
        {bugunPlan ? (
          <>
            <Yazi kalin boy={20} stil={{ marginVertical: 4 }}>{bugunPlan.ad}</Yazi>
            {bugunPlan.hareketler.map((x, i) => (
              <Yazi key={i} soluk boy={14}>{`${hareketAdi(x.hid, ozel)} · ${x.set}×${x.tekrar}`}</Yazi>
            ))}
            <Dugme baslik={bugunTamam.length ? 'Tekrar antrenman başlat' : 'Antrenmanı başlat'} onPress={() => openSeans(bugunPlan)} stil={{ marginTop: 12 }} />
          </>
        ) : (
          <>
            <Yazi kalin boy={18} stil={{ marginVertical: 4 }}>Bugün planlı antrenman yok</Yazi>
            <Yazi soluk boy={13}>Aşağıdan haftalık planını kurabilir ya da serbest antrenman başlatabilirsin.</Yazi>
            <Dugme baslik="Serbest antrenman başlat" onPress={() => openSeans({ ad: 'Serbest antrenman', hareketler: [] })} stil={{ marginTop: 12 }} />
          </>
        )}
        <Dugme baslik="+ Kardiyo ekle" dolu={false} onPress={() => setKardiyo(true)} stil={{ marginTop: 8 }} />
        {bugunTamam.length || saatBugun.length ? (
          <View style={{ marginTop: 12 }}>
            {bugunTamam.map((s) => (
              <Yazi key={s.id} boy={13} renk={t.ana}>{`✓ ${s.ad} · ${s.sureDk} dk${s.tur === 'agirlik' ? ` · ${hacim(s)} kg hacim` : s.km ? ` · ${s.km} km` : ''}`}</Yazi>
            ))}
            {saatBugun.map((a, i) => (
              <Yazi key={i} boy={13} renk={t.ana}>{`⌚ ${a.tur} · ${a.dk} dk${a.kcal ? ` · ${a.kcal} kcal` : ''}`}</Yazi>
            ))}
          </View>
        ) : null}
      </Kart>

      {kacirilan.length && !bugunTamam.length ? (
        <Kart stil={{ backgroundColor: '#CA8A0422' }}>
          <Yazi kalin boy={15}>Kaçırdığın antrenman</Yazi>
          {kacirilan.map((k) => (
            <View key={k.gun} style={{ flexDirection: 'row', alignItems: 'center', marginTop: 8 }}>
              <Yazi boy={14} stil={{ flex: 1 }}>{`${GUN_UZUN[k.idx]} · ${k.plan.ad}`}</Yazi>
              <Dugme baslik="Bugün yap" onPress={() => openSeans(k.plan)} stil={{ paddingVertical: 8, paddingHorizontal: 14 }} />
            </View>
          ))}
        </Kart>
      ) : null}

      <Kart>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 }}>
          <Yazi kalin boy={16}>Bu hafta</Yazi>
          <Yazi boy={14}>{`${dk} / 150 dk`}</Yazi>
        </View>
        <Bar oran={dk / 150} />
        <Yazi soluk boy={12} stil={{ marginTop: 6 }}>{dk >= 150 ? 'Haftalık hareket hedefine ulaştın (WHO: 150 dk).' : 'WHO önerisi: haftada en az 150 dk orta yoğunlukta hareket. Saat ve elle girdiğin antrenmanlar dahil.'}</Yazi>
        {hacimHafta ? <Yazi soluk boy={13} stil={{ marginTop: 6 }}>{`Toplam kaldırılan: ${hacimHafta.toLocaleString('tr-TR')} kg`}</Yazi> : null}
      </Kart>

      <Kart>
        <Yazi kalin boy={16} stil={{ marginBottom: 8 }}>Haftalık plan</Yazi>
        {GUN_UZUN.map((g, i) => (
          <Pressable key={g} onPress={() => setDuzenle(i)} style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 10, borderBottomWidth: i === 6 ? 0 : 0.5, borderBottomColor: t.cizgi }}>
            <Yazi boy={14} kalin={i === gunIdx} stil={{ width: 100 }}>{g}</Yazi>
            <Yazi boy={14} soluk={!plan[i]} stil={{ flex: 1 }}>{plan[i] ? `${plan[i].ad} · ${plan[i].hareketler.length} hareket` : 'Dinlenme'}</Yazi>
            <Text style={{ color: t.soluk, fontSize: 18 }}>›</Text>
          </Pressable>
        ))}
        <Dugme baslik="✨  Bana program oluştur" onPress={() => setSihirbaz(true)} stil={{ marginTop: 14 }} />
        <Yazi soluk boy={13} stil={{ marginTop: 14, marginBottom: 6 }}>Ya da hazır bir program seç</Yazi>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
          {SABLONLAR.map((s) => (
            <Chip key={s.id} onPress={() => sablonUygula(s)}>{`${s.ad} (${s.aciklama.replace('Haftada ', '').split(' ')[0]} gün)`}</Chip>
          ))}
        </View>
      </Kart>

      {rekorlar.length ? (
        <Kart>
          <Yazi kalin boy={16} stil={{ marginBottom: 6 }}>Kişisel rekorlar</Yazi>
          {rekorlar.map(({ hid, r }) => (
            <View key={hid} style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 6 }}>
              <Yazi boy={14} stil={{ flex: 1 }}>{hareketAdi(hid, ozel)}</Yazi>
              <Yazi kalin boy={14}>{`${r.kg} kg × ${r.tekrar}`}</Yazi>
            </View>
          ))}
          <Yazi soluk boy={11} stil={{ marginTop: 4 }}>En iyi set, tahmini tek tekrar maksimumuna göre seçilir.</Yazi>
        </Kart>
      ) : null}

      {gecmis.length ? (
        <Kart>
          <Yazi kalin boy={16} stil={{ marginBottom: 6 }}>Geçmiş</Yazi>
          {gecmis.map((s) => (
            <Pressable
              key={s.id}
              onLongPress={() => Alert.alert('Kayıt silinsin mi?', `${kisaTarih(s.gun)} · ${s.ad}`, [{ text: 'Vazgeç', style: 'cancel' }, { text: 'Sil', style: 'destructive', onPress: () => seansSil(s.id) }])}
              style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 7 }}
            >
              <Yazi boy={14} stil={{ flex: 1 }}>{`${kisaTarih(s.gun)} · ${s.ad}`}</Yazi>
              <Yazi soluk boy={13}>{s.tur === 'agirlik' ? `${s.sureDk} dk · ${hacim(s).toLocaleString('tr-TR')} kg` : `${s.sureDk} dk${s.km ? ` · ${s.km} km` : ''}`}</Yazi>
            </Pressable>
          ))}
          <Yazi soluk boy={11} stil={{ marginTop: 4 }}>Silmek için kayda uzun bas.</Yazi>
        </Kart>
      ) : null}

      {duzenle != null ? (
        <PlanDuzenle
          gunIdx={duzenle}
          baslangic={plan[duzenle]}
          onKapat={() => setDuzenle(null)}
          onKaydet={(p) => {
            planYaz(duzenle, p);
            setDuzenle(null);
          }}
          onSil={() => {
            planYaz(duzenle, null);
            setDuzenle(null);
          }}
        />
      ) : null}
      {sihirbaz ? (
        <ProgramSihirbazi
          yas={data.profil.yas}
          ozel={ozel}
          onKapat={() => setSihirbaz(false)}
          onUygula={(p) => {
            planTamamen(p);
            setSihirbaz(false);
          }}
        />
      ) : null}
      {kardiyo ? (
        <KardiyoModal
          onKapat={() => setKardiyo(false)}
          onKaydet={(k) => {
            seansEkle({ tur: 'kardiyo', gun: bugun, ad: k.ad, sureDk: k.sureDk, km: k.km });
            setKardiyo(false);
          }}
        />
      ) : null}
    </ScrollView>
  );
}
