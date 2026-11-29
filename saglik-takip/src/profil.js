// Yaşa, boya, kiloya ve hedefe göre genel tahminler. Tıbbi tavsiye değildir.

export const AKTIVITE = {
  az: { ad: 'Hareketsiz', k: 1.2, not: 'Masa başı, az hareket' },
  hafif: { ad: 'Hafif aktif', k: 1.375, not: 'Haftada 1–3 gün egzersiz' },
  orta: { ad: 'Orta aktif', k: 1.55, not: 'Haftada 3–5 gün egzersiz' },
  yuksek: { ad: 'Çok aktif', k: 1.725, not: 'Haftada 6–7 gün ya da fiziksel iş' },
};

export const yuvarla = (x, n = 0) => {
  const k = 10 ** n;
  return Math.round(x * k) / k;
};

export function bmi(kg, boyCm) {
  const m = boyCm / 100;
  return kg / (m * m);
}

export function bmiSinif(b) {
  if (b < 18.5) return 'Zayıf';
  if (b < 25) return 'Normal';
  if (b < 30) return 'Fazla kilolu';
  return 'Obezite aralığı';
}

// Mifflin-St Jeor. Cinsiyet bilinmiyorsa iki formülün ortası.
export function bmr(kg, boyCm, yas, cinsiyet) {
  const temel = 10 * kg + 6.25 * boyCm - 5 * yas;
  const ek = cinsiyet === 'e' ? 5 : cinsiyet === 'k' ? -161 : -78;
  return temel + ek;
}

export function uykuAraligi(yas) {
  if (yas < 6) return [10, 13];
  if (yas < 14) return [9, 11];
  if (yas < 18) return [8, 10];
  if (yas < 65) return [7, 9];
  return [7, 8];
}

// Tanaka: 208 − 0,7 × yaş (220 − yaş formülünden yetişkinlerde daha isabetli)
export const maksNabiz = (yas) => Math.round(208 - 0.7 * yas);

export function nabizBolgeleri(maks) {
  const b = [
    ['Bölge 1', 'Çok hafif, ısınma', 0.5, 0.6],
    ['Bölge 2', 'Hafif, yağ yakımı ve temel dayanıklılık', 0.6, 0.7],
    ['Bölge 3', 'Orta, kondisyon', 0.7, 0.8],
    ['Bölge 4', 'Yoğun, tempo', 0.8, 0.9],
    ['Bölge 5', 'Maksimum çaba', 0.9, 1.0],
  ];
  return b.map(([ad, aciklama, a, z]) => ({ ad, aciklama, alt: Math.round(maks * a), ust: Math.round(maks * z) }));
}

export function adimAraligi(yas) {
  if (yas < 18) return null;
  return yas < 60 ? [8000, 10000] : [6000, 8000];
}

export function yasNotu(yas) {
  if (yas < 18) return 'Gelişim çağındasın: günde en az 60 dk orta-yoğun hareket önerilir. Kalori ve kilo hedeflerini bir hekimle belirle.';
  if (yas < 30) return 'Kemik kütlesi doruğa yakın: yük bindiren egzersiz ve direnç antrenmanı bu yıllarda en çok işe yarar.';
  if (yas < 40) return 'Kas kütlesi yavaş yavaş azalmaya başlar: haftada 2 gün direnç antrenmanı ve yeterli protein bunu geciktirir.';
  if (yas < 60) return 'Kas kaybını yavaşlatmak için haftada 2 gün direnç antrenmanı yap; bel çevresini, tansiyonu ve kan değerlerini düzenli kontrol ettir.';
  return 'Denge, esneklik ve kas gücü egzersizleri düşme riskini azaltır; protein ihtiyacın artar. D vitamini ve kalsiyum için hekimine danış.';
}

export function proteinAraligi(yas, aktivite, kiloVerme) {
  let a = 0.8;
  let b = 1.0;
  if (aktivite === 'orta' || aktivite === 'yuksek' || kiloVerme) {
    a = 1.2;
    b = 1.6;
  }
  if (yas >= 65) {
    a = Math.max(a, 1.0);
    b = Math.max(b, 1.2);
  }
  return [a, b];
}

// Hedef kalori: kilo vermek için günlük açık, ama taban değerin altına inmez
export function kaloriHedefi(kg, hedefKilo, tdee, cinsiyet) {
  const taban = cinsiyet === 'k' ? 1200 : cinsiyet === 'e' ? 1500 : 1350;
  if (!hedefKilo || Math.abs(hedefKilo - kg) < 0.5) return { mod: 'koru', kcal: Math.round(tdee), haftalikKg: 0, hafta: null };
  if (hedefKilo < kg) {
    const acik = Math.min(550, 0.25 * tdee);
    const kcal = Math.max(Math.round(tdee - acik), taban);
    const haftalik = ((tdee - kcal) * 7) / 7700;
    return { mod: 'ver', kcal, haftalikKg: -yuvarla(haftalik, 2), hafta: haftalik > 0 ? Math.ceil((kg - hedefKilo) / haftalik) : null };
  }
  const kcal = Math.round(tdee + 300);
  const haftalik = (300 * 7) / 7700;
  return { mod: 'al', kcal, haftalikKg: yuvarla(haftalik, 2), hafta: Math.ceil((hedefKilo - kg) / haftalik) };
}

// Ana analiz. kg: güncel kilo (trend), yoksa null.
export function analiz(profil, kg, hedefKilo) {
  const eksik = [];
  if (!profil.yas) eksik.push('yaş');
  if (!profil.boy) eksik.push('boy');
  if (!kg) eksik.push('kilo (Vücut sekmesinden gir)');
  const yas = profil.yas;
  const sonuc = { eksik, yas };
  if (!yas) return sonuc;

  const [u1, u2] = uykuAraligi(yas);
  sonuc.uyku = [u1, u2];
  sonuc.maksNabiz = maksNabiz(yas);
  sonuc.bolgeler = nabizBolgeleri(sonuc.maksNabiz);
  sonuc.adim = adimAraligi(yas);
  sonuc.yasNotu = yasNotu(yas);
  sonuc.haftalikAktivite = yas < 18 ? 'Günde 60 dk orta-yoğun hareket' : yas < 65 ? 'Haftada 150–300 dk orta ya da 75–150 dk yoğun hareket + 2 gün kas güçlendirme' : 'Haftada 150–300 dk orta hareket + 2 gün kas güçlendirme + haftada 3 gün denge egzersizi';

  if (kg) {
    sonuc.su = { litre: yuvarla((kg * 33) / 1000, 1), bardak: Math.round((kg * 33 + (profil.aktivite === 'yuksek' ? 500 : 0)) / 200) };
  }
  if (profil.boy && kg) {
    const b = bmi(kg, profil.boy);
    const m = profil.boy / 100;
    sonuc.bmi = { deger: yuvarla(b, 1), sinif: bmiSinif(b), cocuk: yas < 18 };
    sonuc.saglikliKilo = [yuvarla(18.5 * m * m, 1), yuvarla(24.9 * m * m, 1)];
    const B = bmr(kg, profil.boy, yas, profil.cinsiyet);
    const tdee = B * (AKTIVITE[profil.aktivite] || AKTIVITE.hafif).k;
    sonuc.bmr = Math.round(B);
    sonuc.tdee = Math.round(tdee);
    if (yas >= 18) {
      const hedef = kaloriHedefi(kg, hedefKilo, tdee, profil.cinsiyet);
      sonuc.hedef = hedef;
      const [pa, pb] = proteinAraligi(yas, profil.aktivite, hedef.mod === 'ver');
      const pMid = (pa + pb) / 2;
      const pG = Math.round(kg * pMid);
      const yagG = Math.round((hedef.kcal * 0.27) / 9);
      const karbG = Math.max(0, Math.round((hedef.kcal - pG * 4 - yagG * 9) / 4));
      sonuc.protein = { aralik: [yuvarla(kg * pa), yuvarla(kg * pb)], gkg: [pa, pb] };
      sonuc.makro = { kcal: hedef.kcal, p: pG, k: karbG, y: yagG };
    }
  }
  return sonuc;
}
