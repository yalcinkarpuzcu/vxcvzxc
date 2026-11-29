import { seri, oran30, yapildiMi, dongu } from '../src/streak.js';
import { trendHesapla, tahmin, parseKg } from '../src/kilo.js';
import { gunEkle, haftaGunu } from '../src/dates.js';
let hata = 0;
const eq = (a, b, ad) => { if (JSON.stringify(a) !== JSON.stringify(b)) { hata++; console.log('FAIL', ad, JSON.stringify(a), '!=', JSON.stringify(b)); } else console.log('ok  ', ad); };

const bugun = '2026-11-29'; // Pazar
const g = (n) => gunEkle(bugun, -n);
const mk = (o) => ({ id: 'h', ad: 'x', ikon: 'x', renk: '#000', tur: 'gunluk', n: 3, gunler: [0,1,2,3,4,5,6], hedef: null, olusturma: g(20), ...o });
const y = { d: 'y' }, i = { d: 'i' };

// günlük: son 5 gün yapıldı, bugün boş → seri 5 (bozulmaz)
let h = mk(); let logs = { h: { [g(1)]: y, [g(2)]: y, [g(3)]: y, [g(4)]: y, [g(5)]: y } };
eq(seri(h, logs, bugun), { mevcut: 5, enUzun: 5, birim: 'gün' }, 'günlük, bugün bekliyor');
// bugün de yapıldı → 6
logs.h[g(0)] = y; eq(seri(h, logs, bugun).mevcut, 6, 'günlük, bugün yapıldı');
// arada izinli gün seriyi bozmaz ve saymaz
logs = { h: { [g(1)]: y, [g(2)]: i, [g(3)]: y, [g(4)]: y } };
eq(seri(h, logs, bugun), { mevcut: 3, enUzun: 3, birim: 'gün' }, 'izinli bozmaz');
// arada boş gün seriyi sıfırlar
logs = { h: { [g(1)]: y, [g(2)]: y, [g(4)]: y, [g(5)]: y, [g(6)]: y } };
eq(seri(h, logs, bugun), { mevcut: 2, enUzun: 3, birim: 'gün' }, 'boş gün bozar, en uzun 3');
// belirli günler (Pzt, Çar, Cum = 0,2,4): dün Cumartesi, planlı değil
const hg = mk({ tur: 'gunler', gunler: [0, 2, 4] });
// bugün Pazar(6). Cum=g(2), Çar=g(4), Pzt=g(6)
logs = { h: { [g(2)]: y, [g(4)]: y, [g(6)]: y } };
eq(seri(hg, logs, bugun).mevcut, 3, 'belirli günler: planlı olmayan günler atlanır');
logs = { h: { [g(2)]: y, [g(6)]: y } }; // Çarşamba kaçtı
eq(seri(hg, logs, bugun), { mevcut: 1, enUzun: 1, birim: 'gün' }, 'belirli günler: kaçırılan planlı gün bozar');
// sayısal hedef
const hn = mk({ hedef: 8 });
eq(yapildiMi(hn, { d: 'y', v: 7 }), false, 'sayısal 7/8 yapılmadı');
eq(yapildiMi(hn, { d: 'y', v: 8 }), true, 'sayısal 8/8 yapıldı');
// haftada 3: bu hafta (Pzt..Paz) içinde bugün Pazar
const hw = mk({ tur: 'haftada', n: 3, olusturma: g(27) });
// geçen 3 hafta: her hafta 3 gün; bu hafta henüz 1 gün
const hafta = (k, say) => { const o = {}; const bas = gunEkle(bugun, -haftaGunu(bugun) - 7 * k); for (let j = 0; j < say; j++) o[gunEkle(bas, j)] = y; return o; };
logs = { h: { ...hafta(3, 3), ...hafta(2, 3), ...hafta(1, 3), ...hafta(0, 1) } };
eq(seri(hw, logs, bugun), { mevcut: 3, enUzun: 3, birim: 'hafta' }, 'haftada 3: bu hafta bekliyor, seri bozulmaz');
logs = { h: { ...hafta(3, 3), ...hafta(2, 1), ...hafta(1, 3), ...hafta(0, 3) } };
eq(seri(hw, logs, bugun), { mevcut: 2, enUzun: 2, birim: 'hafta' }, 'haftada 3: kaçan hafta sıfırlar, bu hafta tamam');
// döngü
eq(dongu(h, undefined), { d: 'y' }, 'döngü boş→yapıldı'); eq(dongu(h, y), { d: 'i' }, 'döngü yapıldı→izinli'); eq(dongu(h, i), null, 'döngü izinli→boş');

// kilo
eq(parseKg('78,46'), 78.5, 'parseKg virgül'); eq(parseKg('abc'), null, 'parseKg geçersiz'); eq(parseKg('5'), null, 'parseKg aralık dışı');
const w = []; for (let k = 20; k >= 0; k--) w.push({ gun: g(k), kg: 90 - (20 - k) * 0.1 }); // günde 0,1 kg düşüş
const tr = trendHesapla(w);
eq(tr.length, w.length, 'trend uzunluğu');
const tah = tahmin(tr, 85);
eq(tah.tur, 'tarih', 'tahmin türü');
console.log('tahmin tarihi', tah.tarih, 'haftalık', tah.haftalik.toFixed(2));
eq(tahmin(tr, 95).tur, 'ters', 'hedef ters yönde');
console.log(hata ? `${hata} HATA` : 'TÜMÜ GEÇTİ');
process.exit(hata ? 1 : 0);
