import { gunEkle, haftaGunu, gunFarki, GUN_UZUN } from './dates';
import { donemler } from './stats';

const ort = (a) => a.reduce((x, y) => x + y, 0) / a.length;
const yuz = (x) => `%${Math.round(x)}`;

// Verinden çıkan ilişkiler. Bunlar bağlantıdır, neden-sonuç kanıtı değildir.
export function korelasyonlar(data, bugun, gunSayisi = 60) {
  const saat = data.saat.gunler || {};
  const gunler = [];
  const uyumSatirlari = donemler(data.habits.filter((h) => h.tur !== 'haftada'), data.logs, bugun, 'gun', gunSayisi);
  const uyumBy = {};
  // İlk kayıttan önceki günler "kaçırılmış" sayılmaz
  let ilk = bugun;
  for (const hl of Object.values(data.logs || {})) for (const g of Object.keys(hl)) if (g < ilk) ilk = g;
  for (const g of Object.keys(saat)) if (g < ilk) ilk = g;
  for (const r of uyumSatirlari) if (r.plan >= 1 && r.bas !== bugun && r.bas >= ilk) uyumBy[r.bas] = r.oran;
  for (let i = 0; i < gunSayisi; i++) gunler.push(gunEkle(bugun, -i));

  const veriGunu = gunFarki(ilk, bugun);
  const sonuc = [];

  // 1) Uyku ↔ alışkanlık uyumu
  {
    const kisa = [];
    const uzun = [];
    for (const g of gunler) {
      const u = (saat[g] || {}).uykuDk;
      if (u == null || uyumBy[g] == null) continue;
      if (u < 390) kisa.push(uyumBy[g]);
      else if (u >= 420) uzun.push(uyumBy[g]);
    }
    if (kisa.length >= 4 && uzun.length >= 4) {
      const fark = ort(uzun) - ort(kisa);
      if (fark >= 8) sonuc.push({ id: 'uyku-uyum', ik: '😴', baslik: 'Uyku ve alışkanlıklar', metin: `6,5 saatten az uyuduğun günlerde alışkanlık uyumun ortalama ${yuz(ort(kisa))}, 7 saat ve üstünde ${yuz(ort(uzun))}.` });
    }
  }

  // 2) Uyku ↔ dinlenik nabız
  {
    const kisa = [];
    const uzun = [];
    for (const g of gunler) {
      const s = saat[g] || {};
      if (s.uykuDk == null || s.dinlenikNabiz == null) continue;
      if (s.uykuDk < 390) kisa.push(s.dinlenikNabiz);
      else if (s.uykuDk >= 420) uzun.push(s.dinlenikNabiz);
    }
    if (kisa.length >= 4 && uzun.length >= 4) {
      const fark = ort(kisa) - ort(uzun);
      if (fark >= 2) sonuc.push({ id: 'uyku-nabiz', ik: '❤️', baslik: 'Uyku ve dinlenik nabız', metin: `6,5 saatten az uyuduğun günlerde dinlenik nabzın ortalama ${Math.round(fark)} atım/dk daha yüksek (${Math.round(ort(kisa))} ve ${Math.round(ort(uzun))}).` });
    }
  }

  // 3) Hareketli gün ↔ o gece uyku
  {
    const aktif = [];
    const az = [];
    for (const g of gunler) {
      const s = saat[g] || {};
      const sonraki = (saat[gunEkle(g, 1)] || {}).uykuDk;
      if (s.adim == null || sonraki == null) continue;
      (s.adim >= 8000 ? aktif : az).push(sonraki);
    }
    if (aktif.length >= 4 && az.length >= 4) {
      const fark = ort(aktif) - ort(az);
      if (fark >= 20) sonuc.push({ id: 'adim-uyku', ik: '👣', baslik: 'Hareket ve uyku', metin: `8.000 adımdan çok yürüdüğün günün gecesinde ortalama ${Math.round(fark)} dakika daha fazla uyuyorsun.` });
    }
  }

  // 4) Haftanın günü
  {
    const gunOran = Array.from({ length: 7 }, () => []);
    for (const g of Object.keys(uyumBy)) gunOran[haftaGunu(g)].push(uyumBy[g]);
    const yeterli = gunOran.map((a, i) => ({ i, n: a.length, o: a.length >= 3 ? ort(a) : null })).filter((x) => x.o != null);
    if (yeterli.length >= 5) {
      const enKotu = yeterli.slice().sort((a, b) => a.o - b.o)[0];
      const enIyi = yeterli.slice().sort((a, b) => b.o - a.o)[0];
      if (enIyi.o - enKotu.o >= 15) sonuc.push({ id: 'gun', ik: '📅', baslik: 'Haftanın günleri', metin: `En zayıf günün ${GUN_UZUN[enKotu.i]} (${yuz(enKotu.o)}), en iyi günün ${GUN_UZUN[enIyi.i]} (${yuz(enIyi.o)}).` });
    }
  }

  return { liste: sonuc, veriGunu, yeterli: veriGunu >= 14 };
}
