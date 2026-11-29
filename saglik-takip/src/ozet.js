import { gunEkle, haftaBasi, haftaGunu, GUN_UZUN } from './dates';
import { donemler, say } from './stats';
import { haftalikDakika, gunAntrenmanDk } from './antrenmanlib';
import { siraliNoktalar, trendHesapla } from './kilo';

const ort = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : null);
const yuvarla = (x, n = 0) => {
  const k = 10 ** n;
  return Math.round(x * k) / k;
};

function haftaOrt(gunler, hb, bugun, alan) {
  const v = [];
  for (let i = 0; i < 7; i++) {
    const g = gunEkle(hb, i);
    if (g > bugun) break;
    const x = (gunler[g] || {})[alan];
    if (x != null) v.push(x);
  }
  return ort(v);
}

// Bu haftanın (Pzt → bugün) özeti ve geçen hafta ile karşılaştırması
export function haftalikOzet(data, bugun) {
  const hb = haftaBasi(bugun);
  const gb = gunEkle(hb, -7);
  const saat = data.saat.gunler || {};
  const [bu, gecen] = donemler(data.habits, data.logs, bugun, 'hafta', 2);

  // alışkanlık bazında bu hafta
  const bazinda = data.habits
    .map((h) => ({ h, ...say(h, data.logs, hb, gunEkle(hb, 6), bugun) }))
    .filter((x) => x.plan > 0)
    .map((x) => ({ ...x, oran: Math.round((x.yap / x.plan) * 100) }));
  const enZayif = bazinda.length > 1 ? bazinda.slice().sort((a, b) => a.oran - b.oran)[0] : null;
  const enIyi = bazinda.length > 1 ? bazinda.slice().sort((a, b) => b.oran - a.oran)[0] : null;

  // en iyi gün (günlük hedef uyumu)
  let enIyiGun = null;
  for (let i = 0; i < 7; i++) {
    const g = gunEkle(hb, i);
    if (g > bugun) break;
    const r = donemler(data.habits.filter((h) => h.tur !== 'haftada'), data.logs, g, 'gun', 1)[0];
    if (r.plan >= 2 && (!enIyiGun || r.oran > enIyiGun.oran)) enIyiGun = { gun: GUN_UZUN[haftaGunu(g)], oran: r.oran };
  }

  // antrenman
  const sayiSeans = (bas) => {
    let n = 0;
    for (let i = 0; i < 7; i++) {
      const g = gunEkle(bas, i);
      if (g > bugun) break;
      if (gunAntrenmanDk(data.antrenman.seanslar, saat, g) > 0) n++;
    }
    return n;
  };

  // kilo (trend)
  const trend = trendHesapla(siraliNoktalar(data.weights));
  const son = trend.filter((n) => n.gun <= bugun).slice(-1)[0];
  const onceki = trend.filter((n) => n.gun < hb).slice(-1)[0];
  const kiloDegisim = son && onceki ? yuvarla(son.kg - onceki.kg, 1) : null;

  // beslenme
  const kcalGunleri = [];
  const suGunleri = [];
  for (let i = 0; i < 7; i++) {
    const g = gunEkle(hb, i);
    if (g > bugun) break;
    const l = data.yemek.ogunler[g] || [];
    if (l.length) kcalGunleri.push(l.reduce((a, k) => a + (k.kcal || 0), 0));
    const su = data.yemek.su[g];
    if (su) suGunleri.push(su);
  }

  return {
    hb,
    uyum: { bu: bu.oran, gecen: gecen.oran, yap: bu.yap, plan: bu.plan, kacirilan: bu.kacirilan },
    enZayif,
    enIyi,
    enIyiGun,
    antrenman: { dk: haftalikDakika(data.antrenman.seanslar, saat, hb), gecenDk: haftalikDakika(data.antrenman.seanslar, saat, gb), gun: sayiSeans(hb), gecenGun: sayiSeans(gb) },
    adim: { bu: haftaOrt(saat, hb, bugun, 'adim'), gecen: haftaOrt(saat, gb, bugun, 'adim') },
    uyku: { bu: haftaOrt(saat, hb, bugun, 'uykuDk'), gecen: haftaOrt(saat, gb, bugun, 'uykuDk') },
    rhr: { bu: haftaOrt(saat, hb, bugun, 'dinlenikNabiz'), gecen: haftaOrt(saat, gb, bugun, 'dinlenikNabiz') },
    kilo: { son: son ? yuvarla(son.kg, 1) : null, degisim: kiloDegisim },
    beslenme: { ortKcal: ort(kcalGunleri) != null ? Math.round(ort(kcalGunleri)) : null, gun: kcalGunleri.length, ortSu: ort(suGunleri) != null ? yuvarla(ort(suGunleri), 1) : null },
  };
}
