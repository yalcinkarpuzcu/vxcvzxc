import { planOlustur, ogunAlternatifi, alisverisListesi, gunToplam, YEMEKLER } from '../src/yemeklib.js';
import { haftalikOzet } from '../src/ozet.js';
import { korelasyonlar } from '../src/korelasyon.js';
import { gunAntrenmanDk, haftalikDakika, HAREKETLER } from '../src/antrenmanlib.js';
import { HAREKET_BILGI } from '../src/hareketBilgi.js';
import { gunOlcum } from '../src/otomatik.js';
import { gunEkle } from '../src/dates.js';
let hata = 0;
const ok = (c, ad, ek = '') => { if (!c) { hata++; console.log('FAIL', ad, ek); } else console.log('ok  ', ad, ek); };
const bugun = '2026-11-29';
const g = (n) => gunEkle(bugun, -n);

// --- hareket bilgisi her hareket için var
ok(HAREKETLER.filter((h) => !h.id.startsWith('o')).every((h) => HAREKET_BILGI[h.id] && HAREKET_BILGI[h.id].adimlar.length >= 2), 'tüm hareketlerin tarifi var');

// --- çift sayım
const seanslar = [{ gun: bugun, sureDk: 50 }, { gun: bugun, sureDk: 10 }];
ok(gunAntrenmanDk(seanslar, { [bugun]: { antrenman: [{ dk: 55 }] } }, bugun) === 60, 'elle 60 dk, saat 55 dk → 60 (toplanmaz)');
ok(gunAntrenmanDk([], { [bugun]: { antrenman: [{ dk: 30 }, { dk: 15 }] } }, bugun) === 45, 'yalnızca saat: toplanır (45)');
ok(gunOlcum({ saat: { gunler: { [bugun]: { antrenman: [{ dk: 40 }] } } }, antrenman: { seanslar: [{ gun: bugun, sureDk: 40 }] } }, 'antrenman', bugun) === 40, 'otomatik alışkanlık ölçümü de toplamıyor');

// --- yemek: tercih, tohum, alternatif
const gunler = Array.from({ length: 7 }, (_, i) => gunEkle('2026-11-30', i));
const haric = ['kofte', 'somon'];
const pl = planOlustur({ kcal: 2200, diyet: 'her', gunler, haric });
ok(!gunler.some((x) => pl[x].some((k) => haric.includes(k.yemekId))), 'sevilmeyen yemekler plana girmiyor');
const pl2 = planOlustur({ kcal: 2200, diyet: 'her', gunler, haric, tohum: 1 });
const imza = (p) => gunler.map((x) => p[x].map((k) => k.yemekId).join('+')).join('|');
ok(imza(pl) !== imza(pl2), 'tohum farklı plan üretiyor');
const mevcut = pl[gunler[0]].filter((k) => k.ogun === 'ogle');
const alt = ogunAlternatifi({ ogun: 'ogle', mevcut, diyet: 'her', haric });
ok(alt.length > 0 && alt.every((k) => k.ogun === 'ogle'), 'alternatif öğün üretildi');
ok(alt.map((k) => k.yemekId).join() !== mevcut.map((k) => k.yemekId).join(), 'alternatif farklı yemeklerden oluşuyor');
const kc = (l) => l.reduce((a, k) => a + k.kcal, 0);
ok(Math.abs(kc(alt) - kc(mevcut)) / kc(mevcut) < 0.25, 'alternatif kaloriye yakın', `${kc(mevcut)} → ${kc(alt)}`);
const alt2 = ogunAlternatifi({ ogun: 'ogle', mevcut: alt, diyet: 'veg', haric: [] });
ok(!alt2.some((k) => ['tavuk', 'tavuksote', 'kofte', 'tonsalata'].includes(k.yemekId)), 'vejetaryen alternatifte et yok');

// --- alışveriş (malzeme bazlı)
const al = alisverisListesi({ [gunler[0]]: [
  { yemekId: 'yumurta', ad: 'Haşlanmış yumurta', carpan: 1 },
  { yemekId: 'yumurta', ad: 'Haşlanmış yumurta', carpan: 1.5 },
  { yemekId: 'peynir', ad: 'Beyaz peynir', carpan: 1 },
  { ad: 'Annemin böreği', carpan: 1 },
  { yemekId: 'tavuk', ad: 'x', carpan: 1, yenildi: true },
] }, [gunler[0]]);
const yum = al.find((x) => x.ad === 'Yumurta');
ok(yum && yum.miktar === 5 && yum.birim === 'adet', 'yumurta: 2 + 3 = 5 adet', JSON.stringify(yum));
ok(al.find((x) => x.ad === 'Beyaz peynir').miktar === 40, 'peynir 40 g');
ok(!al.some((x) => x.ad.includes('Tavuk')), 'yenmiş öğün listede yok');
ok(al.find((x) => x.kategori === 'elle').ad === 'Annemin böreği', 'elle eklenen ayrı kategoride');
const hafta = alisverisListesi(pl, gunler);
ok(hafta.length > 10 && hafta.every((x) => x.miktar > 0 && x.kategori), `haftalık liste ${hafta.length} kalem`);
const et = hafta.find((x) => x.ad.includes('Tavuk'));
console.log('   örnek:', hafta.slice(0, 4).map((x) => `${x.ad} ${x.miktar} ${x.birim}`).join(' | '), et ? `| ${et.ad} ${et.miktar} ${et.birim}` : '');

// --- haftalık özet ve korelasyon (sentetik veri)
const mk = (o) => ({ id: 'h', ad: 'Su', ikon: 'x', renk: '#000', tur: 'gunluk', gunler: [0,1,2,3,4,5,6], hedef: null, olusturma: g(70), ...o });
const logs = { h: {} }; const saatG = {};
for (let i = 1; i <= 60; i++) {
  const kisaUyku = i % 3 === 0;
  saatG[g(i)] = { uykuDk: kisaUyku ? 340 : 460, dinlenikNabiz: kisaUyku ? 64 : 57, adim: i % 2 ? 10000 : 5000 };
  if (!kisaUyku || i % 6 === 0) logs.h[g(i)] = { d: 'y' }; // kısa uykuda yarı yarıya
}
const data = { habits: [mk(), mk({ id: 'k', ad: 'Kitap', tur: 'haftada', n: 3 })], logs, weights: { [g(8)]: 80, [g(0)]: 79 }, saat: { gunler: saatG }, antrenman: { seanslar: [{ gun: g(1), sureDk: 45 }], plan: {} }, yemek: { ogunler: { [g(1)]: [{ kcal: 500 }, { kcal: 700 }] }, su: { [g(1)]: 8 } } };
const oz = haftalikOzet(data, bugun);
ok(oz.uyum.bu != null && oz.antrenman.dk === 45 && oz.beslenme.ortKcal === 1200 && oz.beslenme.ortSu === 8, 'haftalık özet alanları', JSON.stringify({ uyum: oz.uyum, ant: oz.antrenman.dk, kcal: oz.beslenme.ortKcal }));
ok(oz.kilo.degisim != null, 'kilo değişimi hesaplandı', String(oz.kilo.degisim));
const kor = korelasyonlar(data, bugun);
console.log('   korelasyonlar:', kor.liste.map((x) => x.id + ': ' + x.metin).join('\n      '));
ok(kor.yeterli && kor.liste.some((x) => x.id === 'uyku-uyum'), 'uyku-uyum ilişkisi bulundu');
ok(kor.liste.some((x) => x.id === 'uyku-nabiz'), 'uyku-nabız ilişkisi bulundu');
const bos = korelasyonlar({ habits: [mk()], logs: { h: { [g(1)]: { d: 'y' } } }, saat: { gunler: {} } }, bugun);
ok(!bos.yeterli && bos.liste.length === 0, 'az veride sahte ilişki üretmiyor');

console.log(hata ? `${hata} HATA` : 'TÜMÜ GEÇTİ'); process.exit(hata ? 1 : 0);
