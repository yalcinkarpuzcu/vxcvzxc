import { gunEkle } from './dates';

// Yaklaşık değerler: porsiyon başına. Gerçek değer markaya ve pişirmeye göre değişir.
const f = (id, ad, porsiyon, kcal, p, k, y, et) => ({ id, ad, porsiyon, kcal, protein: p, karb: k, yag: y, et: !!et });

export const YEMEKLER = [
  f('yumurta', 'Haşlanmış yumurta', '2 adet', 155, 13, 1, 11),
  f('menemen', 'Menemen', '1 porsiyon (200 g)', 250, 11, 9, 19),
  f('omlet', 'Sebzeli omlet', '2 yumurta', 200, 13, 3, 15),
  f('peynir', 'Beyaz peynir', '40 g', 100, 6, 1, 8),
  f('ekmek', 'Tam buğday ekmeği', '2 dilim', 150, 6, 28, 2),
  f('zeytin', 'Zeytin', '8 adet', 45, 0.3, 1, 4.5),
  f('domates', 'Domates-salatalık', '1 tabak', 40, 2, 8, 0.3),
  f('yulaf', 'Yulaf ezmesi + süt', '40 g + 200 ml', 270, 11.5, 36.5, 9.5),
  f('tost', 'Kaşarlı tost', '1 adet', 300, 13, 30, 14),
  f('muz', 'Muz', '1 orta', 105, 1.3, 27, 0.4),
  f('elma', 'Elma', '1 orta', 95, 0.5, 25, 0.3),
  f('badem', 'Badem', '25 g', 145, 5, 5, 12.5),
  f('ceviz', 'Ceviz', '25 g', 165, 4, 3.5, 16),
  f('yogurt', 'Yoğurt', '200 g', 120, 7, 9, 6.5),
  f('kefir', 'Kefir', '200 ml', 100, 7, 8, 4),
  f('tavuk', 'Izgara tavuk göğsü', '150 g', 250, 46, 0, 5.5, true),
  f('tavuksote', 'Tavuk sote', '200 g', 300, 32, 8, 15, true),
  f('kofte', 'Izgara köfte', '4 adet (120 g)', 300, 26, 4, 20, true),
  f('somon', 'Izgara somon', '150 g', 310, 33, 0, 19, true),
  f('levrek', 'Izgara levrek', '150 g', 180, 33, 0, 4, true),
  f('tonsalata', 'Ton balıklı salata', '1 tabak', 230, 27, 8, 10, true),
  f('bulgur', 'Bulgur pilavı', '150 g', 170, 5, 30, 4),
  f('pilav', 'Pirinç pilavı', '150 g', 200, 4, 40, 3),
  f('makarna', 'Sebzeli makarna', '200 g', 320, 11, 55, 6),
  f('patates', 'Fırın patates', '200 g', 180, 4, 41, 0.3),
  f('mercimek', 'Mercimek çorbası', '1 kase', 180, 10, 27, 4),
  f('fasulye', 'Kuru fasulye', '200 g', 280, 14, 38, 8),
  f('nohut', 'Nohut yemeği', '200 g', 300, 15, 44, 8),
  f('sebze', 'Zeytinyağlı sebze yemeği', '200 g', 150, 4, 18, 7),
  f('salata', 'Mevsim salata + 1 tk zeytinyağı', '1 tabak', 100, 2, 9, 7),
];
const BY = Object.fromEntries(YEMEKLER.map((x) => [x.id, x]));
export const yemekBul = (id) => BY[id];

export const OGUN_ADLARI = { kahvalti: 'Kahvaltı', ogle: 'Öğle', aksam: 'Akşam', ara: 'Atıştırmalık' };
export const OGUN_PAY = { kahvalti: 0.25, ogle: 0.35, aksam: 0.3, ara: 0.1 };

const COMBOS = {
  kahvalti: [
    ['yumurta', 'peynir', 'ekmek', 'domates', 'zeytin'],
    ['menemen', 'ekmek', 'domates'],
    ['yulaf', 'muz'],
    ['omlet', 'ekmek', 'domates', 'zeytin'],
    ['yogurt', 'elma', 'ceviz'],
    ['tost', 'domates'],
  ],
  ogle: [
    ['tavuk', 'bulgur', 'salata'],
    ['mercimek', 'kofte', 'salata'],
    ['fasulye', 'pilav', 'yogurt', 'salata'],
    ['makarna', 'tonsalata'],
    ['nohut', 'bulgur', 'yogurt', 'salata'],
    ['mercimek', 'makarna', 'yogurt'],
    ['tavuksote', 'bulgur', 'salata'],
  ],
  aksam: [
    ['somon', 'sebze', 'salata'],
    ['levrek', 'patates', 'salata'],
    ['tavuk', 'sebze', 'yogurt'],
    ['omlet', 'mercimek', 'salata'],
    ['nohut', 'salata', 'yogurt'],
    ['kofte', 'patates', 'salata'],
  ],
  ara: [['elma', 'badem'], ['yogurt'], ['muz'], ['kefir'], ['elma'], ['ceviz']],
};

const comboKcal = (c) => c.reduce((a, id) => a + BY[id].kcal, 0);
const vegMi = (c) => c.every((id) => !BY[id].et);
const yuvarla = (x) => Math.round(x * 10) / 10;

// Seçilen yemeğin porsiyon çarpanı ile ölçeklenmiş plan kalemi
export function kalemYap(ogun, yemek, carpan = 1) {
  return {
    ogun,
    yemekId: yemek.id,
    ad: yemek.ad,
    porsiyon: carpan === 1 ? yemek.porsiyon : `${yemek.porsiyon} × ${String(carpan).replace('.', ',')}`,
    carpan,
    kcal: Math.round(yemek.kcal * carpan),
    protein: yuvarla(yemek.protein * carpan),
    karb: yuvarla(yemek.karb * carpan),
    yag: yuvarla(yemek.yag * carpan),
  };
}

// kcal: günlük hedef. diyet: 'her' | 'veg'. gunler: ['YYYY-MM-DD', ...]
// Dönüş: { [gun]: kalem[] } (id'siz; store ekler)
export function planOlustur({ kcal = 2000, diyet = 'her', gunler }) {
  const sonuc = {};
  const kullanilan = { kahvalti: [], ogle: [], aksam: [], ara: [] };
  gunler.forEach((gun, gi) => {
    const kalemler = [];
    for (const ogun of ['kahvalti', 'ogle', 'aksam', 'ara']) {
      const butce = kcal * OGUN_PAY[ogun];
      let adaylar = COMBOS[ogun].map((c, i) => ({ c, i })).filter(({ c }) => diyet !== 'veg' || vegMi(c));
      // son 3 günde kullanılanlardan kaçın (yeterli aday varsa)
      const taze = adaylar.filter(({ i }) => !kullanilan[ogun].slice(-3).includes(i));
      if (taze.length >= 2) adaylar = taze;
      // bütçeye en yakın üç adaydan sırayla birini seç
      adaylar.sort((a, b) => Math.abs(comboKcal(a.c) - butce) - Math.abs(comboKcal(b.c) - butce));
      const secim = adaylar[gi % Math.min(3, adaylar.length)];
      kullanilan[ogun].push(secim.i);
      const ham = butce / comboKcal(secim.c);
      const carpan = Math.max(0.6, Math.min(1.6, Math.round(ham * 4) / 4));
      for (const id of secim.c) kalemler.push(kalemYap(ogun, BY[id], carpan));
    }
    // Yüksek hedeflerde porsiyon sınırı yetmezse ek atıştırmalıkla boşluğu kapat
    for (let ek = 0; ek < 2; ek++) {
      const bos = kcal - kalemler.reduce((a, k) => a + k.kcal, 0);
      if (bos < kcal * 0.08) break;
      const aday = COMBOS.ara
        .map((c) => ({ c, d: Math.abs(comboKcal(c) - bos) }))
        .filter(({ c }) => diyet !== 'veg' || vegMi(c))
        .sort((a, b) => a.d - b.d)[(gi + ek) % 2];
      const carpan = Math.max(0.6, Math.min(1.6, Math.round((bos / comboKcal(aday.c)) * 4) / 4));
      for (const id of aday.c) kalemler.push(kalemYap('ara', BY[id], carpan));
    }
    sonuc[gun] = kalemler;
  });
  return sonuc;
}

export const gunToplam = (kalemler) =>
  kalemler.reduce((o, k) => ({ kcal: o.kcal + (k.kcal || 0), p: o.p + (k.protein || 0), k: o.k + (k.karb || 0), y: o.y + (k.yag || 0) }), { kcal: 0, p: 0, k: 0, y: 0 });

// Alışveriş listesi: aynı yemekler toplanır
export function alisverisListesi(plan, gunler) {
  const m = {};
  for (const g of gunler) {
    for (const k of plan[g] || []) {
      if (k.yenildi) continue;
      const anahtar = k.yemekId || k.ad;
      if (!m[anahtar]) m[anahtar] = { ad: k.ad, porsiyon: k.porsiyon && k.yemekId ? (BY[k.yemekId] || {}).porsiyon : '', adet: 0 };
      m[anahtar].adet += k.carpan || 1;
    }
  }
  return Object.values(m).sort((a, b) => a.ad.localeCompare(b.ad, 'tr'));
}

export { gunEkle };
