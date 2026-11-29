import { gunEkle, gunAnahtar } from './dates';

// Saat verisinden / antrenman kayıtlarından günlük ölçüm: adım, uyku (saat), antrenman (dk)
export function gunOlcum(d, kaynak, gun) {
  const s = (d.saat.gunler || {})[gun] || {};
  if (kaynak === 'adim') return s.adim != null ? s.adim : null;
  if (kaynak === 'uyku') return s.uykuDk != null ? Math.round((s.uykuDk / 60) * 10) / 10 : null;
  if (kaynak === 'antrenman') {
    let dk = 0;
    let var_ = false;
    for (const a of s.antrenman || []) {
      dk += a.dk || 0;
      var_ = true;
    }
    for (const x of d.antrenman.seanslar) {
      if (x.gun === gun) {
        dk += x.sureDk || 0;
        var_ = true;
      }
    }
    return var_ ? dk : null;
  }
  return null;
}

export const KAYNAKLAR = {
  adim: { ad: 'Adım sayısı', birim: 'adım', varsayilan: 8000 },
  uyku: { ad: 'Uyku süresi', birim: 'saat', varsayilan: 7 },
  antrenman: { ad: 'Antrenman süresi', birim: 'dk', varsayilan: 20 },
};

// Otomatik alışkanlıkların son 30 günlük kayıtlarını günceller.
// Elle girilmiş kayıtlara (izinli dahil) dokunmaz. Otomatik kayıtlar { a: 1 } işaretlidir.
export function otomatikLogs(d, bugun = gunAnahtar()) {
  let degisti = false;
  const logs = { ...d.logs };
  for (const h of d.habits) {
    if (!h.otomatik) continue;
    const esik = h.hedef || h.otomatik.esik || KAYNAKLAR[h.otomatik.kaynak].varsayilan;
    const hl = { ...(logs[h.id] || {}) };
    let hd = false;
    for (let i = 0; i < 30; i++) {
      const g = gunEkle(bugun, -i);
      const m = gunOlcum(d, h.otomatik.kaynak, g);
      if (m == null) continue;
      const var_ = hl[g];
      if (var_ && !var_.a) continue;
      let yeni = null;
      if (h.hedef) yeni = m > 0 ? { d: 'y', v: m, a: 1 } : null;
      else if (m >= esik) yeni = { d: 'y', a: 1 };
      if (JSON.stringify(yeni) !== JSON.stringify(var_ || null)) {
        if (yeni) hl[g] = yeni;
        else delete hl[g];
        hd = true;
      }
    }
    if (hd) {
      logs[h.id] = hl;
      degisti = true;
    }
  }
  return degisti ? logs : d.logs;
}
