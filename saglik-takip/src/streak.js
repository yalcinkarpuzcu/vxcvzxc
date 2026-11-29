import { gunEkle, haftaGunu, haftaBasi, gunFarki } from './dates';

// Kayıt biçimi: logs[habitId][gun] = { d: 'y' | 'i', v?: sayı }   (y = yapıldı, i = izinli gün)

export const girdi = (logs, h, gun) => (logs[h.id] || {})[gun];

export function yapildiMi(h, e) {
  if (!e) return false;
  if (h.hedef) return (e.v || 0) >= h.hedef;
  return e.d === 'y';
}
export const izinliMi = (e) => !!e && e.d === 'i';

export function planliMi(h, gun) {
  if (h.tur === 'gunler') return (h.gunler || []).includes(haftaGunu(gun));
  return true;
}

// 'y' yapıldı, 'i' izinli, null boş
export function durumGun(h, logs, gun) {
  const e = girdi(logs, h, gun);
  if (yapildiMi(h, e)) return 'y';
  if (izinliMi(e)) return 'i';
  return null;
}

// Dokunuşla aç/kapat
export function tikla(h, e) {
  if (yapildiMi(h, e)) return null;
  return h.hedef ? { d: 'y', v: h.hedef } : { d: 'y' };
}
// Geçmiş takviminde döngü: boş → yapıldı → izinli → boş
export function dongu(h, e) {
  if (yapildiMi(h, e)) return { d: 'i' };
  if (izinliMi(e)) return null;
  return h.hedef ? { d: 'y', v: h.hedef } : { d: 'y' };
}
export function miktarAdimi(hedef) {
  if (hedef >= 5000) return 1000;
  if (hedef >= 500) return 100;
  if (hedef >= 50) return 10;
  return 1;
}

function baslangic(h, logs, bugun) {
  let b = h.olusturma || bugun;
  for (const g of Object.keys(logs[h.id] || {})) if (g < b) b = g;
  const sinir = gunEkle(bugun, -1500);
  return b < sinir ? sinir : b;
}

// Seri: günlük / belirli günler için gün, haftada N için hafta cinsinden.
// İzinli gün seriyi bozmaz ve saymaz. Bugün henüz yapılmadıysa seri bozulmaz.
export function seri(h, logs, bugun) {
  const bas = baslangic(h, logs, bugun);
  let run = 0;
  let best = 0;

  if (h.tur === 'haftada') {
    const n = Math.max(1, h.n || 1);
    const son = haftaBasi(bugun);
    for (let w = haftaBasi(bas); w <= son; w = gunEkle(w, 7)) {
      let yap = 0;
      let izin = 0;
      for (let i = 0; i < 7; i++) {
        const d = durumGun(h, logs, gunEkle(w, i));
        if (d === 'y') yap++;
        else if (d === 'i') izin++;
      }
      const gerek = Math.max(1, n - izin);
      const tamam = yap >= gerek;
      if (tamam) run++;
      else if (w !== son) run = 0;
      best = Math.max(best, run);
    }
    return { mevcut: run, enUzun: best, birim: 'hafta' };
  }

  for (let g = bas; g <= bugun; g = gunEkle(g, 1)) {
    const d = durumGun(h, logs, g);
    if (d === 'y') run++;
    else if (d === 'i') continue;
    else if (planliMi(h, g) && g !== bugun) run = 0;
    best = Math.max(best, run);
  }
  return { mevcut: run, enUzun: best, birim: 'gün' };
}

export function seriYazi(s) {
  return s.mevcut > 0 ? `${s.mevcut} ${s.birim}` : '';
}

// Son 30 günde yapılan / planlanan (izinli günler hariç)
export function oran30(h, logs, bugun) {
  if (h.tur === 'haftada') return null;
  let yap = 0;
  let plan = 0;
  for (let i = 0; i < 30; i++) {
    const g = gunEkle(bugun, -i);
    if (h.olusturma && g < h.olusturma && !girdi(logs, h, g)) continue;
    const d = durumGun(h, logs, g);
    if (d === 'i') continue;
    if (d === 'y') {
      yap++;
      plan++;
    } else if (planliMi(h, g) && !(i === 0)) plan++;
  }
  return plan ? Math.round((yap / plan) * 100) : null;
}

export function buHaftaSayisi(h, logs, bugun) {
  const w = haftaBasi(bugun);
  let yap = 0;
  for (let i = 0; i < 7; i++) if (durumGun(h, logs, gunEkle(w, i)) === 'y') yap++;
  return yap;
}

export function sikliYazi(h) {
  if (h.tur === 'haftada') return `Haftada ${h.n} gün`;
  if (h.tur === 'gunler') {
    const k = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];
    return (h.gunler || []).slice().sort().map((i) => k[i]).join(', ') || 'Gün seçilmedi';
  }
  return 'Her gün';
}

export { gunFarki };
