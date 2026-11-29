// Tüm tarihler yerel saatle "YYYY-MM-DD" anahtarı olarak tutulur.
export const AYLAR = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
export const GUN_KISA = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];
export const GUN_UZUN = ['Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi', 'Pazar'];

const pad = (n) => String(n).padStart(2, '0');

export const gunAnahtar = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

export const tarihe = (k) => {
  const [y, m, d] = k.split('-').map(Number);
  return new Date(y, m - 1, d);
};

export const gunEkle = (k, n) => {
  const d = tarihe(k);
  d.setDate(d.getDate() + n);
  return gunAnahtar(d);
};

// 0 = Pazartesi ... 6 = Pazar
export const haftaGunu = (k) => (tarihe(k).getDay() + 6) % 7;
export const haftaBasi = (k) => gunEkle(k, -haftaGunu(k));
export const gunFarki = (a, b) => Math.round((tarihe(b) - tarihe(a)) / 864e5);

export const kisaTarih = (k) => {
  const d = tarihe(k);
  return `${d.getDate()} ${AYLAR[d.getMonth()]}`;
};
export const uzunTarih = (k) => `${GUN_UZUN[haftaGunu(k)]}, ${kisaTarih(k)}`;
export const saatYaz = (h, m) => `${pad(h)}:${pad(m)}`;
