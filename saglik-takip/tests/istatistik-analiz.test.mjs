import { donemler, toplam, say } from '../src/stats.js';
import { analiz, bmr, maksNabiz, kaloriHedefi, uykuAraligi } from '../src/profil.js';
import { hazirlik } from '../src/hazirlik.js';
import { otomatikLogs, gunOlcum } from '../src/otomatik.js';
import { rekor, onceki, hacim, ilerlemeOnerisi } from '../src/antrenmanlib.js';
import { temizle } from '../src/yemekAI.js';
import { gunEkle } from '../src/dates.js';
let hata = 0;
const eq = (a, b, ad) => { if (JSON.stringify(a) !== JSON.stringify(b)) { hata++; console.log('FAIL', ad, JSON.stringify(a), '!=', JSON.stringify(b)); } else console.log('ok  ', ad); };
const yak = (a, b, tol, ad) => { if (Math.abs(a - b) > tol) { hata++; console.log('FAIL', ad, a, '~', b); } else console.log('ok  ', ad, a); };

const bugun = '2026-11-29'; // Pazar
const g = (n) => gunEkle(bugun, -n);
const mk = (o) => ({ id: 'h', ad: 'x', ikon: 'x', renk: '#000', tur: 'gunluk', n: 3, gunler: [0,1,2,3,4,5,6], hedef: null, olusturma: g(40), ...o });
const y = { d: 'y' }, i = { d: 'i' };

// --- İstatistik: günlük alışkanlık, son 7 gün 5 yapıldı 1 izinli 1 kaçtı
let h = mk(); let logs = { h: { [g(1)]: y, [g(2)]: y, [g(3)]: i, [g(4)]: y, [g(5)]: y, [g(6)]: y } };
const hf = donemler([h], logs, bugun, 'hafta', 2);
eq([hf[0].yap, hf[0].plan], [5, 5], 'bu hafta (Pzt 23 → Paz 29): 23..28 içinde yapılanlar, bugün hariç plan');
// Bu hafta Pzt=23 Kas = g(6): yap g(6),g(5),g(4)=3 ; g(3) izinli ; g(2),g(1) yap → 5; plan 5 (izinli düşer, bugün sayılmaz)
const gun = donemler([h], logs, bugun, 'gun', 3);
eq(gun.map((r) => [r.etiket, r.yap, r.plan]), [['Bugün', 0, 0], ['Dün', 1, 1], ['Cum, 27 Kasım', 1, 1]], 'gün görünümü');
// kaçırılan: g(7) boş → bir önceki hafta
const onc = donemler([h], logs, bugun, 'hafta', 2)[1];
eq(onc.plan, 7, 'geçen hafta plan 7');
eq(onc.yap, 0, 'geçen hafta yapılan 0'); // g(7..13) boş
eq(onc.kacirilan, 7, 'geçen hafta kaçırılan 7');
// Haftada 3 alışkanlık: geçen hafta 3 gün yapıldı → 3/3; gün görünümünde yok
const hw = mk({ tur: 'haftada', n: 3 });
const lw = { h: { [g(7)]: y, [g(9)]: y, [g(11)]: y } }; // geçen hafta (16–22 Kas): g(7)=22 Pzr? 29-7=22 → Pazar
eq(say(hw, lw, g(13), g(7), bugun), { yap: 3, plan: 3 }, 'haftada 3: tamam'); // 16..22
eq(donemler([hw], lw, bugun, 'gun', 1)[0].plan, 0, 'haftada gün görünümünde hedef yok');
// devam eden hafta: pazar, 0 yapıldı, n=3, kalan=1 → eksik 3, kalan 1 → 2 kesin kaçırıldı
eq(say(hw, { h: {} }, g(6), g(0), bugun), { yap: 0, plan: 2 }, 'haftada 3: devam eden hafta kesin kaçırılanlar');
// ay görünümü
const ay = donemler([h], logs, bugun, 'ay', 2);
eq(ay[0].etiket, 'Kasım 2026', 'ay etiketi');
eq(toplam(hf).plan, hf[0].plan + hf[1].plan, 'toplam');

// --- Profil analizi
yak(bmr(80, 180, 30, 'e'), 1780, 1, 'BMR erkek 80kg 180cm 30y');
yak(bmr(60, 165, 30, 'k'), 1320.25, 1, 'BMR kadın');
eq(maksNabiz(30), 187, 'Tanaka 30 yaş');
eq(uykuAraligi(30), [7, 9], 'uyku 30'); eq(uykuAraligi(70), [7, 8], 'uyku 70'); eq(uykuAraligi(15), [8, 10], 'uyku 15');
const a = analiz({ yas: 30, cinsiyet: 'e', boy: 180, aktivite: 'hafif' }, 90, 80);
eq(a.bmi.sinif, 'Fazla kilolu', 'BMI sınıf 90kg/180cm');
yak(a.bmi.deger, 27.8, 0.1, 'BMI değeri');
eq(a.hedef.mod, 'ver', 'hedef kilo ver');
eq(a.hedef.kcal < a.tdee && a.hedef.kcal >= 1500, true, 'hedef kalori taban üstünde');
eq(a.saglikliKilo, [59.9, 80.7], 'sağlıklı aralık 180cm');
eq(a.adim, [8000, 10000], 'adım <60'); eq(analiz({ yas: 65, boy: 170 }, 70, null).adim, [6000, 8000], 'adım 65+');
eq(analiz({ yas: null }, null, null).eksik.includes('yaş'), true, 'eksik yaş');
const taban = kaloriHedefi(60, 50, 1500, 'k'); eq(taban.kcal, 1200, 'taban 1200 kadın');
const m = a.makro; yak(m.p * 4 + m.k * 4 + m.y * 9, m.kcal, 15, 'makrolar kaloriye toplanır');
eq(analiz({ yas: 16, boy: 170, cinsiyet: 'e' }, 60, 55).hedef, undefined, '18 yaş altı kalori hedefi yok');

// --- Hazırlık
const sg = {}; for (let k = 1; k <= 10; k++) sg[g(k)] = { dinlenikNabiz: 58, uykuDk: 450 };
sg[bugun] = { uykuDk: 450, dinlenikNabiz: 58, spo2: 96 };
const hz = hazirlik(sg, bugun, 30); eq(hz.skor >= 90, true, 'hazırlık iyi: ' + hz.skor);
sg[bugun] = { uykuDk: 300, dinlenikNabiz: 66, spo2: 93 };
const hz2 = hazirlik(sg, bugun, 30); eq(hz2.skor < 60, true, 'hazırlık düşük: ' + hz2.skor);
eq(hazirlik({}, bugun, 30), null, 'veri yok → null');

// --- Otomatik alışkanlık
const saat = { gunler: { [bugun]: { adim: 11000, uykuDk: 420, antrenman: [{ dk: 35 }] }, [g(1)]: { adim: 4000 } }, bagli: true };
const d = { habits: [mk({ id: 'a', otomatik: { kaynak: 'adim', esik: 8000 } }), mk({ id: 'b', hedef: 10000, otomatik: { kaynak: 'adim' } }), mk({ id: 'c', otomatik: { kaynak: 'antrenman', esik: 20 } }), mk({ id: 'u', otomatik: { kaynak: 'uyku', esik: 7 } })], logs: { a: { [g(1)]: i } }, saat, antrenman: { seanslar: [] } };
const nl = otomatikLogs(d, bugun);
eq(nl.a[bugun], { d: 'y', a: 1 }, 'adım ≥ eşik → yapıldı');
eq(nl.a[g(1)], { d: 'i' }, 'elle izinli korunur');
eq(nl.b[bugun], { d: 'y', v: 11000, a: 1 }, 'sayısal adım değeri');
eq(nl.b[g(1)], { d: 'y', v: 4000, a: 1 }, 'sayısal düşük değer yazılır');
eq(nl.c[bugun], { d: 'y', a: 1 }, 'antrenman ≥ 20 dk');
eq(nl.u[bugun], { d: 'y', a: 1 }, 'uyku 7 sa');
eq(otomatikLogs({ ...d, logs: nl }, bugun) === nl, true, 'ikinci çalıştırma değişiklik yapmaz');
const d3 = { ...d, logs: { ...nl, a: { ...nl.a, [bugun]: { d: 'y' } } } }; // elle işaretlendi (a yok)
eq(otomatikLogs(d3, bugun)[ 'a' ][bugun], { d: 'y' }, 'elle kayıt otomatiğe ezilmez');
eq(gunOlcum({ saat: { gunler: {} }, antrenman: { seanslar: [{ gun: bugun, sureDk: 50 }] } }, 'antrenman', bugun), 50, 'antrenman seansı da sayılır');

// --- Antrenman
const ss = [
  { gun: g(14), kalemler: [{ hid: 'bench', setler: [{ kg: 60, tekrar: 8 }, { kg: 60, tekrar: 8 }, { kg: 60, tekrar: 8 }] }] },
  { gun: g(7), kalemler: [{ hid: 'bench', setler: [{ kg: 65, tekrar: 5 }, { kg: 62.5, tekrar: 8 }] }] },
];
eq(rekor(ss, 'bench').kg, 62.5, 'rekor tahmini 1RM ile'); // 62.5*(1+8/30)=79.2 vs 65*(1+5/30)=75.8
eq(onceki(ss, 'bench', g(0)).gun, g(7), 'önceki seans');
eq(hacim(ss[0]), 1440, 'hacim');
eq(ilerlemeOnerisi({ setler: ss[0].kalemler[0].setler }, 8).kg, 62.5, 'ilerleme önerisi');
eq(ilerlemeOnerisi({ setler: ss[1].kalemler[0].setler }, 8), null, 'tamamlanmadıysa öneri yok');

// --- Yemek AI temizleme
const t = temizle({ kalemler: [{ ad: 'Pilav', gram: '180', kcal: 235.4, protein: 4.2, karb: 50, yag: 0.5 }, { ad: null, kcal: -5 }], guven: 'harika' });
eq(t.kalemler[0], { ad: 'Pilav', gram: 180, kcal: 235, protein: 4.2, karb: 50, yag: 0.5 }, 'AI çıktısı temizlenir');
eq(t.kalemler[1].kcal, 0, 'negatif → 0'); eq(t.guven, 'orta', 'geçersiz güven → orta');

console.log(hata ? `${hata} HATA` : 'TÜMÜ GEÇTİ'); process.exit(hata ? 1 : 0);
