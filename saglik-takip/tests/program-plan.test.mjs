import { programOlustur } from '../src/programlib.js';
import { planOlustur, gunToplam, alisverisListesi, YEMEKLER } from '../src/yemeklib.js';
import { HAREKETLER } from '../src/antrenmanlib.js';
import { gunEkle } from '../src/dates.js';
let hata = 0;
const ok = (c, ad) => { if (!c) { hata++; console.log('FAIL', ad); } else console.log('ok  ', ad); };
const ids = new Set(HAREKETLER.map((h) => h.id));

// --- antrenman programı
for (const yer of ['salon', 'ev']) for (const gun of [2, 3, 4, 5, 6]) for (const hedef of ['kas', 'kilo', 'genel']) for (const seviye of ['baslangic', 'orta']) for (const yas of [25, 65]) {
  const r = programOlustur({ hedef, gun, seviye, yer, yas });
  const tum = Object.values(r.plan).flatMap((d) => d.hareketler);
  const gecerli = tum.every((x) => ids.has(x.hid) && x.set >= 1 && x.tekrar >= 1);
  const gunSay = Object.keys(r.plan).length;
  if (!gecerli || gunSay !== gun || Object.keys(r.plan).some((k) => k < 0 || k > 6) || tum.length === 0) { hata++; console.log('FAIL program', yer, gun, hedef, seviye, yas, gunSay); }
}
console.log('ok   tüm program kombinasyonları geçerli (2 yer × 5 gün × 3 hedef × 2 seviye × 2 yaş)');
const p3 = programOlustur({ hedef: 'kas', gun: 3, seviye: 'orta', yer: 'salon', yas: 30 });
ok(Object.keys(p3.plan).join() === '0,2,4', '3 gün → Pzt, Çar, Cum');
ok(p3.plan[0].hareketler[0].set === 4 && p3.plan[0].hareketler[0].tekrar === 8, 'kas hedefi: ana hareket 4×8');
const p5 = programOlustur({ hedef: 'kas', gun: 5, seviye: 'orta', yer: 'salon', yas: 30 });
ok(Object.values(p5.plan).map((d) => d.ad).join() === 'İtiş,Çekiş,Bacak,Üst vücut,Alt vücut', '5 gün: İtiş/Çekiş/Bacak/Üst/Alt');
const old = programOlustur({ hedef: 'genel', gun: 3, seviye: 'baslangic', yer: 'salon', yas: 68 });
const oldTum = Object.values(old.plan).flatMap((d) => d.hareketler.map((x) => x.hid));
ok(!oldTum.includes('squat') && !oldTum.includes('deadlift') && oldTum.includes('denge'), '60+: squat/deadlift yok, denge var');
const ev = programOlustur({ hedef: 'kilo', gun: 3, seviye: 'baslangic', yer: 'ev', yas: 30 });
ok(Object.values(ev.plan).flatMap((d) => d.hareketler.map((x) => x.hid)).every((h) => ['bsquat','pushup','superman','glutebridge','plank','lunge','pike','birddog','calfbw','crunch','chairdips','mclimber','denge'].includes(h)), 'ev: yalnızca ekipmansız hareketler');

// --- öğün planı
const gunler = Array.from({ length: 7 }, (_, i) => gunEkle('2026-11-30', i));
for (const hedef of [1500, 1800, 2200, 2600, 3000]) for (const diyet of ['her', 'veg']) {
  const pl = planOlustur({ kcal: hedef, diyet, gunler });
  const toplamlar = gunler.map((g) => gunToplam(pl[g]));
  const maxSapma = Math.max(...toplamlar.map((t) => Math.abs(t.kcal - hedef) / hedef));
  const pr = toplamlar.reduce((a, t) => a + t.p, 0) / 7;
  const et = diyet === 'veg' && gunler.some((g) => pl[g].some((k) => ['tavuk','tavuksote','kofte','somon','levrek','tonsalata'].includes(k.yemekId)));
  console.log(`   hedef ${hedef} ${diyet}: en büyük sapma %${Math.round(maxSapma * 100)}, ort. protein ${Math.round(pr)} g, farklı yemek ${new Set(gunler.flatMap((g) => pl[g].map((k) => k.yemekId))).size}`);
  if (maxSapma > 0.15) { hata++; console.log('FAIL sapma > %15', hedef, diyet); }
  if (et) { hata++; console.log('FAIL vejetaryen planda et var', hedef); }
  if (!gunler.every((g) => ['kahvalti', 'ogle', 'aksam', 'ara'].every((o) => pl[g].some((k) => k.ogun === o)))) { hata++; console.log('FAIL öğün eksik'); }
}
const pl = planOlustur({ kcal: 2200, diyet: 'her', gunler });
const farkliKahvalti = new Set(gunler.map((g) => pl[g].filter((k) => k.ogun === 'kahvalti').map((k) => k.yemekId).join('+')));
ok(farkliKahvalti.size >= 3, `kahvaltılar çeşitli (${farkliKahvalti.size} farklı)`);
const al = alisverisListesi(pl, gunler);
ok(al.length > 5 && al.every((x) => x.miktar > 0), `alışveriş listesi (${al.length} kalem)`);
ok(YEMEKLER.every((y) => y.kcal > 0 && y.protein >= 0), 'yemek veritabanı geçerli');
console.log(hata ? `${hata} HATA` : 'TÜMÜ GEÇTİ'); process.exit(hata ? 1 : 0);
