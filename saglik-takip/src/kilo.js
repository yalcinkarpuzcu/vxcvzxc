import { gunEkle, gunFarki } from './dates';

export const siraliNoktalar = (weights) =>
  Object.keys(weights)
    .sort()
    .map((g) => ({ gun: g, kg: weights[g] }));

// Her ölçüm için son 7 günün ortalaması (günlük su/tuz dalgalanmasını yumuşatır)
export function trendHesapla(noktalar) {
  return noktalar.map((n, i) => {
    const bas = gunEkle(n.gun, -6);
    let top = 0;
    let say = 0;
    for (let j = i; j >= 0 && noktalar[j].gun >= bas; j--) {
      top += noktalar[j].kg;
      say++;
    }
    return { gun: n.gun, kg: top / say };
  });
}

export function parseKg(s) {
  const v = parseFloat(String(s).replace(',', '.'));
  return isFinite(v) && v >= 20 && v <= 400 ? Math.round(v * 10) / 10 : null;
}

const ort = (a) => a.reduce((x, y) => x + y, 0) / a.length;

// Son 4 haftanın trendinden hedefe tahmini varış
export function tahmin(trend, hedef) {
  if (!hedef || trend.length < 2) return null;
  const son = trend[trend.length - 1];
  const bas = gunEkle(son.gun, -28);
  const p = trend.filter((n) => n.gun >= bas);
  if (p.length < 4 || gunFarki(p[0].gun, son.gun) < 10) return { tur: 'yetersiz' };
  const x = p.map((n) => gunFarki(p[0].gun, n.gun));
  const y = p.map((n) => n.kg);
  const mx = ort(x);
  const my = ort(y);
  let num = 0;
  let den = 0;
  for (let i = 0; i < x.length; i++) {
    num += (x[i] - mx) * (y[i] - my);
    den += (x[i] - mx) ** 2;
  }
  const egim = den ? num / den : 0; // kg/gün
  const fark = hedef - son.kg;
  if (Math.abs(fark) < 0.3) return { tur: 'ulasildi' };
  const haftalik = egim * 7;
  if (Math.abs(egim) < 0.005 || Math.sign(egim) !== Math.sign(fark)) return { tur: 'ters', haftalik };
  const gun = Math.ceil(fark / egim);
  if (gun > 730) return { tur: 'uzak', haftalik };
  return { tur: 'tarih', tarih: gunEkle(son.gun, gun), haftalik };
}
