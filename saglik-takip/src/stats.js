import { gunEkle, gunAnahtar, haftaBasi, haftaGunu, tarihe, AYLAR, GUN_KISA, kisaTarih } from './dates';
import { durumGun, planliMi } from './streak';

function ilkGunBul(h, logs, aralikBas) {
  let b = h.olusturma || aralikBas;
  for (const g of Object.keys(logs[h.id] || {})) if (g < b) b = g;
  return b;
}

// [bas, son] aralığında bir alışkanlığın yapılan / hedeflenen sayısı.
// Günlük ve belirli günler: gün başına 1 hedef. Haftada N: hafta başına N hedef.
// İzinli günler hedeften düşer. Bugün yapılmadıysa henüz "kaçırılmış" sayılmaz.
export function say(h, logs, bas, son, bugun) {
  let yap = 0;
  let plan = 0;
  const ilk = ilkGunBul(h, logs, bas);

  if (h.tur === 'haftada') {
    if (bas === son) return { yap, plan }; // gün görünümünde haftalık hedef gösterilmez
    const hb = haftaBasi(bas);
    let w = hb < bas ? gunEkle(hb, 7) : hb; // aralıktaki ilk Pazartesi
    for (; w <= son && w <= bugun; w = gunEkle(w, 7)) {
      const hs = gunEkle(w, 6);
      if (hs < ilk) continue;
      let d = 0;
      let iz = 0;
      for (let i = 0; i < 7; i++) {
        const g = gunEkle(w, i);
        if (g > bugun) break;
        const st = durumGun(h, logs, g);
        if (st === 'y') d++;
        else if (st === 'i') iz++;
      }
      const hedef = Math.max(1, Math.max(1, h.n || 1) - iz);
      if (hs < bugun) {
        yap += Math.min(d, hedef);
        plan += hedef;
      } else {
        const kalan = 7 - haftaGunu(bugun); // bugün dahil kalan gün
        const eksik = hedef - d;
        if (eksik <= 0) {
          yap += hedef;
          plan += hedef;
        } else {
          yap += d;
          plan += d + Math.max(0, eksik - kalan);
        }
      }
    }
    return { yap, plan };
  }

  const bas2 = bas > ilk ? bas : ilk;
  const bitis = son < bugun ? son : bugun;
  for (let g = bas2; g <= bitis; g = gunEkle(g, 1)) {
    const st = durumGun(h, logs, g);
    if (st === 'i') continue;
    if (st === 'y') {
      yap++;
      plan++;
    } else if (planliMi(h, g) && g !== bugun) plan++;
  }
  return { yap, plan };
}

// tur: 'gun' | 'hafta' | 'ay'; en yeniden eskiye adet dönem
export function donemler(habits, logs, bugun, tur, adet) {
  const rows = [];
  for (let i = 0; i < adet; i++) {
    let bas;
    let son;
    let etiket;
    if (tur === 'gun') {
      bas = son = gunEkle(bugun, -i);
      etiket = i === 0 ? 'Bugün' : i === 1 ? 'Dün' : `${GUN_KISA[haftaGunu(bas)]}, ${kisaTarih(bas)}`;
    } else if (tur === 'hafta') {
      bas = gunEkle(haftaBasi(bugun), -7 * i);
      son = gunEkle(bas, 6);
      etiket = i === 0 ? 'Bu hafta' : `${kisaTarih(bas)} – ${kisaTarih(son)}`;
    } else {
      const t = tarihe(bugun);
      const d0 = new Date(t.getFullYear(), t.getMonth() - i, 1);
      const d1 = new Date(d0.getFullYear(), d0.getMonth() + 1, 0);
      bas = gunAnahtar(d0);
      son = gunAnahtar(d1);
      etiket = `${AYLAR[d0.getMonth()]} ${d0.getFullYear()}`;
    }
    let yap = 0;
    let plan = 0;
    for (const h of habits) {
      const r = say(h, logs, bas, son, bugun);
      yap += r.yap;
      plan += r.plan;
    }
    rows.push({ etiket, bas, son, yap, plan, kacirilan: plan - yap, oran: plan ? Math.round((yap / plan) * 100) : null });
  }
  return rows;
}

export function toplam(rows) {
  let yap = 0;
  let plan = 0;
  for (const r of rows) {
    yap += r.yap;
    plan += r.plan;
  }
  return { yap, plan, kacirilan: plan - yap, oran: plan ? Math.round((yap / plan) * 100) : null };
}
