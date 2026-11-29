// Hedef, gün sayısı, seviye, yer ve yaşa göre haftalık antrenman programı üretir.
// Kural tabanlıdır (çevrimdışı çalışır); tıbbi/koç tavsiyesi değildir.

const SALON = {
  full: [
    ['squat', 'bench', 'row', 'ohp', 'plank'],
    ['rdl', 'incline', 'latpull', 'lateral', 'crunch'],
    ['legpress', 'dips', 'cablerow', 'facepull', 'plank'],
  ],
  upper: [
    ['bench', 'row', 'ohp', 'latpull', 'biceps', 'triceps'],
    ['incline', 'cablerow', 'lateral', 'pullup', 'facepull', 'biceps'],
  ],
  lower: [
    ['squat', 'rdl', 'legpress', 'legcurl', 'calf'],
    ['deadlift', 'lunge', 'legext', 'hipthrust', 'plank'],
  ],
  push: [
    ['bench', 'ohp', 'incline', 'lateral', 'triceps'],
    ['incline', 'ohp', 'dips', 'lateral', 'triceps'],
  ],
  pull: [
    ['row', 'latpull', 'cablerow', 'facepull', 'biceps'],
    ['deadlift', 'pullup', 'cablerow', 'facepull', 'biceps'],
  ],
  legs: [
    ['squat', 'rdl', 'legpress', 'legcurl', 'calf'],
    ['deadlift', 'lunge', 'legext', 'hipthrust', 'plank'],
  ],
};

const EV = {
  full: [
    ['bsquat', 'pushup', 'superman', 'glutebridge', 'plank'],
    ['lunge', 'pike', 'birddog', 'calfbw', 'crunch'],
    ['glutebridge', 'chairdips', 'superman', 'bsquat', 'mclimber'],
  ],
  upper: [
    ['pushup', 'pike', 'chairdips', 'superman', 'birddog', 'plank'],
    ['pushup', 'pike', 'chairdips', 'superman', 'mclimber', 'crunch'],
  ],
  lower: [
    ['bsquat', 'lunge', 'glutebridge', 'calfbw', 'plank'],
    ['lunge', 'glutebridge', 'bsquat', 'calfbw', 'crunch'],
  ],
};

const ADLAR = { full: 'Tüm vücut', upper: 'Üst vücut', lower: 'Alt vücut', push: 'İtiş', pull: 'Çekiş', legs: 'Bacak' };

// gün sayısı → (hafta günü indeksi, gün türü)
function yerlesim(gun, yer) {
  if (gun <= 2) return [[0, 'full'], [3, 'full']];
  if (gun === 3) return [[0, 'full'], [2, 'full'], [4, 'full']];
  if (gun === 4) return [[0, 'upper'], [1, 'lower'], [3, 'upper'], [4, 'lower']];
  if (yer === 'ev') return gun === 5 ? [[0, 'upper'], [1, 'lower'], [2, 'full'], [4, 'upper'], [5, 'lower']] : [[0, 'upper'], [1, 'lower'], [2, 'full'], [3, 'upper'], [4, 'lower'], [5, 'full']];
  if (gun === 5) return [[0, 'push'], [1, 'pull'], [2, 'legs'], [4, 'upper'], [5, 'lower']];
  return [[0, 'push'], [1, 'pull'], [2, 'legs'], [3, 'push'], [4, 'pull'], [5, 'legs']];
}

const SANIYE = new Set(['plank', 'mclimber', 'denge']);

export function programOlustur({ hedef = 'genel', gun = 3, seviye = 'baslangic', yer = 'salon', yas = 30 }) {
  const havuz = yer === 'ev' ? EV : SALON;
  const yaslı = yas >= 60;
  const sayac = {};
  const plan = {};
  for (const [idx, tur] of yerlesim(Math.max(2, Math.min(6, gun)), yer)) {
    const varyant = (sayac[tur] = (sayac[tur] || 0) + 1) - 1;
    const liste = havuz[tur][varyant % havuz[tur].length].slice();
    let ids = liste.map((hid) => {
      if (yaslı && hid === 'squat') return 'legpress';
      if (yaslı && hid === 'deadlift') return 'rdl';
      if (yaslı && hid === 'pullup') return 'latpull';
      return hid;
    });
    if (seviye === 'baslangic') ids = ids.slice(0, 5);
    if (yaslı && !ids.includes('denge')) ids.push('denge');
    const hareketler = ids.map((hid, i) => {
      if (SANIYE.has(hid)) return { hid, set: 3, tekrar: hid === 'plank' ? 30 : 30 };
      const agir = i < 2;
      let set = seviye === 'baslangic' ? 3 : 4;
      let tekrar = 10;
      if (hedef === 'kas') {
        tekrar = agir ? 8 : 10;
        if (seviye === 'baslangic') set = agir ? 3 : 3;
        else set = agir ? 4 : 3;
      } else if (hedef === 'kilo') {
        tekrar = agir ? 10 : 15;
        set = 3;
      } else {
        tekrar = agir ? 10 : 12;
        set = 3;
      }
      if (yer === 'ev') tekrar = hedef === 'kas' ? 12 : hedef === 'kilo' ? 15 : 12;
      if (yaslı) set = Math.min(set, 2 + (seviye === 'orta' ? 1 : 0));
      return { hid, set, tekrar };
    });
    plan[idx] = { ad: ADLAR[tur], hareketler };
  }

  const notlar = [];
  if (hedef === 'kilo') notlar.push('Antrenman dışındaki günlerde 30–45 dk tempolu yürüyüş ekle; kilo vermede en büyük pay beslenmenin, hareket onu destekler.');
  else if (hedef === 'kas') notlar.push('Her harekette son tekrarlar zorlayıcı ama formu bozmayacak olsun; tüm setleri tamamlayınca ağırlığı artır. Yeterli protein ve uyku kas gelişimi için şart.');
  else notlar.push('Haftada 150 dk orta yoğunluklu hareket hedefine (WHO) yürüyüş ya da bisikletle tamamlayabilirsin.');
  if (yer === 'ev') notlar.push('Evde çekiş hareketleri sınırlıdır; direnç bandı ya da barfiks barı alırsan sırt egzersizlerini güçlendirirsin.');
  if (yaslı) notlar.push('60 yaş üstü için sette sayısı azaltıldı, makine ve denge hareketleri öne alındı. Yeni bir programa başlamadan önce hekimine danışmanı öneririm.');
  notlar.push('İlk 1–2 hafta ağırlıkları hafif tut; formu öğren. Ağrı varsa hareketi bırak.');
  const gunler = Object.keys(plan).length;
  return { plan, notlar, baslik: `${gunler} günlük program` };
}
