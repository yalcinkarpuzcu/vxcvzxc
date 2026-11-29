import { gunEkle } from './dates';
import { uykuAraligi } from './profil';

const sinir = (x) => Math.max(0, Math.min(100, x));

// Günlük hazırlık skoru (0–100): uyku, dinlenik nabız, gece SpO2 ve dünkü antrenman yükü.
// Genel bir tahmindir; tıbbi bir ölçüm değildir.
export function hazirlik(saatGunler, bugun, yas) {
  const s = saatGunler[bugun] || {};
  const parcalar = [];

  if (s.uykuDk != null) {
    const [alt] = uykuAraligi(yas || 30);
    const puan = sinir(Math.pow(s.uykuDk / (alt * 60), 2) * 100); // kısa uyku daha sert cezalandırılır
    const sa = Math.floor(s.uykuDk / 60);
    const dk = Math.round(s.uykuDk % 60);
    parcalar.push({ ad: 'Uyku', puan, agirlik: 0.45, metin: `${sa} sa ${dk} dk (öneri en az ${alt} sa)` });
  }

  if (s.dinlenikNabiz != null) {
    const onceki = [];
    for (let i = 1; i <= 14; i++) {
      const v = (saatGunler[gunEkle(bugun, -i)] || {}).dinlenikNabiz;
      if (v != null) onceki.push(v);
    }
    if (onceki.length >= 3) {
      const ort = onceki.reduce((a, b) => a + b, 0) / onceki.length;
      const fark = s.dinlenikNabiz - ort;
      const puan = sinir(100 - Math.max(0, fark) * 10);
      parcalar.push({ ad: 'Dinlenik nabız', puan, agirlik: 0.3, metin: `${Math.round(s.dinlenikNabiz)} atım/dk (14 gün ort. ${Math.round(ort)}${Math.round(fark) > 0 ? `, +${Math.round(fark)}` : ''})` });
    }
  }

  if (s.spo2 != null) {
    const puan = s.spo2 >= 95 ? 100 : s.spo2 >= 92 ? 50 + ((s.spo2 - 92) / 3) * 50 : 30;
    parcalar.push({ ad: 'Gece SpO2', puan, agirlik: 0.1, metin: `%${s.spo2}` });
  }

  const dun = saatGunler[gunEkle(bugun, -1)];
  if (dun) {
    const dk = (dun.antrenman || []).reduce((a, x) => a + (x.dk || 0), 0);
    const puan = dk <= 0 ? 100 : dk <= 45 ? 90 : dk <= 90 ? 75 : 60;
    parcalar.push({ ad: 'Dünkü yük', puan, agirlik: 0.15, metin: dk > 0 ? `${dk} dk antrenman` : 'Antrenman yok' });
  }

  const anaVar = parcalar.some((p) => p.ad === 'Uyku' || p.ad === 'Dinlenik nabız');
  if (!anaVar) return null;
  const toplamA = parcalar.reduce((a, p) => a + p.agirlik, 0);
  const skor = Math.round(parcalar.reduce((a, p) => a + p.puan * p.agirlik, 0) / toplamA);
  let oneri;
  let seviye;
  if (skor >= 80) {
    oneri = 'Toparlanman iyi görünüyor. Planlı antrenmanı rahatça yapabilirsin.';
    seviye = 'iyi';
  } else if (skor >= 60) {
    oneri = 'Orta düzeyde hazırsın. Antrenman yap ama zorlanma, gerekirse yoğunluğu düşür.';
    seviye = 'orta';
  } else if (skor >= 40) {
    oneri = 'Vücudun tam toparlanmamış. Hafif yürüyüş ya da esneme daha uygun.';
    seviye = 'dusuk';
  } else {
    oneri = 'Bugün dinlenme günü olsun. Uyku ve su önceliğin olsun.';
    seviye = 'cokdusuk';
  }
  return { skor, parcalar, oneri, seviye };
}
