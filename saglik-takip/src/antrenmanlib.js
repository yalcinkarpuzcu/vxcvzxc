import { gunEkle } from './dates';

export const HAREKETLER = [
  { id: 'bench', ad: 'Bench press', grup: 'Göğüs' },
  { id: 'incline', ad: 'Eğimli dumbbell press', grup: 'Göğüs' },
  { id: 'pushup', ad: 'Şınav', grup: 'Göğüs' },
  { id: 'dips', ad: 'Paralel bar (dips)', grup: 'Göğüs' },
  { id: 'ohp', ad: 'Omuz press', grup: 'Omuz' },
  { id: 'lateral', ad: 'Yan omuz kaldırma', grup: 'Omuz' },
  { id: 'facepull', ad: 'Face pull', grup: 'Omuz' },
  { id: 'pullup', ad: 'Barfiks', grup: 'Sırt' },
  { id: 'latpull', ad: 'Lat pulldown', grup: 'Sırt' },
  { id: 'row', ad: 'Barbell row', grup: 'Sırt' },
  { id: 'cablerow', ad: 'Oturarak kablo row', grup: 'Sırt' },
  { id: 'deadlift', ad: 'Deadlift', grup: 'Sırt' },
  { id: 'biceps', ad: 'Biceps curl', grup: 'Kol' },
  { id: 'triceps', ad: 'Triceps pushdown', grup: 'Kol' },
  { id: 'squat', ad: 'Squat', grup: 'Bacak' },
  { id: 'legpress', ad: 'Leg press', grup: 'Bacak' },
  { id: 'rdl', ad: 'Romanian deadlift', grup: 'Bacak' },
  { id: 'lunge', ad: 'Lunge', grup: 'Bacak' },
  { id: 'legcurl', ad: 'Leg curl', grup: 'Bacak' },
  { id: 'legext', ad: 'Leg extension', grup: 'Bacak' },
  { id: 'hipthrust', ad: 'Hip thrust', grup: 'Bacak' },
  { id: 'calf', ad: 'Baldır kaldırma', grup: 'Bacak' },
  { id: 'plank', ad: 'Plank (saniye)', grup: 'Karın' },
  { id: 'crunch', ad: 'Mekik', grup: 'Karın' },
  { id: 'bsquat', ad: 'Squat (vücut ağırlığı)', grup: 'Bacak' },
  { id: 'glutebridge', ad: 'Kalça köprüsü', grup: 'Bacak' },
  { id: 'calfbw', ad: 'Baldır kaldırma (vücut ağırlığı)', grup: 'Bacak' },
  { id: 'denge', ad: 'Tek ayak denge (saniye)', grup: 'Bacak' },
  { id: 'pike', ad: 'Pike şınav', grup: 'Omuz' },
  { id: 'superman', ad: 'Superman (sırt)', grup: 'Sırt' },
  { id: 'chairdips', ad: 'Sandalye dips', grup: 'Kol' },
  { id: 'birddog', ad: 'Bird-dog', grup: 'Karın' },
  { id: 'mclimber', ad: 'Dağ tırmanışı (saniye)', grup: 'Karın' },
];

const h = (hid, set, tekrar) => ({ hid, set, tekrar });

export const SABLONLAR = [
  {
    id: 'ppl',
    ad: 'İtiş / Çekiş / Bacak',
    aciklama: 'Haftada 3 gün (Pzt, Çar, Cum)',
    plan: {
      0: { ad: 'İtiş', hareketler: [h('bench', 3, 8), h('ohp', 3, 10), h('incline', 3, 10), h('lateral', 3, 12), h('triceps', 3, 12)] },
      2: { ad: 'Çekiş', hareketler: [h('latpull', 3, 10), h('row', 3, 8), h('cablerow', 3, 12), h('facepull', 3, 15), h('biceps', 3, 12)] },
      4: { ad: 'Bacak', hareketler: [h('squat', 3, 8), h('rdl', 3, 10), h('legpress', 3, 12), h('legcurl', 3, 12), h('calf', 4, 15)] },
    },
  },
  {
    id: 'full',
    ad: 'Tüm vücut',
    aciklama: 'Haftada 3 gün (Pzt, Çar, Cum)',
    plan: [0, 2, 4].reduce((o, g) => {
      o[g] = { ad: 'Tüm vücut', hareketler: [h('squat', 3, 8), h('bench', 3, 8), h('row', 3, 8), h('ohp', 3, 10), h('plank', 3, 30)] };
      return o;
    }, {}),
  },
  {
    id: 'ustalt',
    ad: 'Üst / Alt',
    aciklama: 'Haftada 4 gün (Pzt, Sal, Per, Cum)',
    plan: {
      0: { ad: 'Üst vücut', hareketler: [h('bench', 3, 8), h('row', 3, 8), h('ohp', 3, 10), h('latpull', 3, 10), h('biceps', 2, 12), h('triceps', 2, 12)] },
      1: { ad: 'Alt vücut', hareketler: [h('squat', 3, 8), h('rdl', 3, 10), h('legpress', 3, 12), h('legcurl', 3, 12), h('calf', 4, 15)] },
      3: { ad: 'Üst vücut', hareketler: [h('incline', 3, 10), h('pullup', 3, 8), h('lateral', 3, 12), h('cablerow', 3, 12), h('facepull', 3, 15)] },
      4: { ad: 'Alt vücut', hareketler: [h('deadlift', 3, 5), h('lunge', 3, 10), h('hipthrust', 3, 10), h('legext', 3, 12), h('plank', 3, 30)] },
    },
  },
];

export const tumHareketler = (ozel) => [...HAREKETLER, ...(ozel || [])];
export const hareketAdi = (hid, ozel) => {
  const x = tumHareketler(ozel).find((k) => k.id === hid);
  return x ? x.ad : 'Hareket';
};

const tek1RM = (kg, tekrar) => kg * (1 + tekrar / 30); // Epley

// Bir hareketin bu güne kadarki en iyi seti (tahmini 1RM'e göre)
export function rekor(seanslar, hid) {
  let en = null;
  for (const s of seanslar) {
    for (const k of s.kalemler || []) {
      if (k.hid !== hid) continue;
      for (const set of k.setler || []) {
        if (!(set.kg > 0) || !(set.tekrar > 0)) continue;
        const e = tek1RM(set.kg, set.tekrar);
        if (!en || e > en.e1rm) en = { kg: set.kg, tekrar: set.tekrar, e1rm: Math.round(e * 10) / 10, gun: s.gun };
      }
    }
  }
  return en;
}

// Bu günden önceki son seans değerleri
export function onceki(seanslar, hid, gun) {
  const liste = seanslar.filter((s) => s.gun < gun && (s.kalemler || []).some((k) => k.hid === hid)).sort((a, b) => (a.gun < b.gun ? 1 : -1));
  if (!liste.length) return null;
  const k = liste[0].kalemler.find((x) => x.hid === hid);
  return { gun: liste[0].gun, setler: k.setler };
}

export function hacim(seans) {
  let t = 0;
  for (const k of seans.kalemler || []) for (const s of k.setler || []) t += (s.kg || 0) * (s.tekrar || 0);
  return Math.round(t);
}

// Geçen sefer tüm setler hedef tekrara ulaştıysa ağırlık artışı öner
export function ilerlemeOnerisi(onc, hedefTekrar) {
  if (!onc || !onc.setler || !onc.setler.length || !hedefTekrar) return null;
  const hepsi = onc.setler.every((s) => s.tekrar >= hedefTekrar && s.kg > 0);
  if (!hepsi) return null;
  const kg = Math.max(...onc.setler.map((s) => s.kg));
  return { kg: kg + 2.5, metin: `Geçen sefer tüm setleri tamamladın → ${kg + 2.5} kg dene` };
}

// Aynı antrenmanı hem saat hem elle kaydettiysen iki kez sayılmasın: günün büyük olanı alınır.
export function gunAntrenmanDk(seanslar, saatGunler, gun) {
  let elle = 0;
  let saat = 0;
  for (const s of seanslar) if (s.gun === gun) elle += s.sureDk || 0;
  for (const a of ((saatGunler || {})[gun] || {}).antrenman || []) saat += a.dk || 0;
  return Math.max(elle, saat);
}

export function haftalikDakika(seanslar, saatGunler, haftaBas) {
  let dk = 0;
  for (let i = 0; i < 7; i++) dk += gunAntrenmanDk(seanslar, saatGunler, gunEkle(haftaBas, i));
  return dk;
}

export function haftalikHacim(seanslar, haftaBas) {
  let t = 0;
  for (const s of seanslar) if (s.gun >= haftaBas && s.gun <= gunEkle(haftaBas, 6)) t += hacim(s);
  return t;
}
