import { Platform } from 'react-native';
import { gunAnahtar, gunEkle, tarihe } from './dates';

// Redmi Watch 5 Active → Mi Fitness → Health Connect → bu uygulama.
// Kütüphane yalnızca Android derlemesinde bulunur; yoksa her şey sessizce "kullanılamıyor" döner.

const KAYITLAR = ['Steps', 'SleepSession', 'HeartRate', 'RestingHeartRate', 'OxygenSaturation', 'ExerciseSession', 'ActiveCaloriesBurned', 'Weight'];
const IZINLER = KAYITLAR.map((recordType) => ({ accessType: 'read', recordType }));

const TUR_ADLARI = {
  0: 'Antrenman', 2: 'Badminton', 5: 'Basketbol', 8: 'Bisiklet', 9: 'Sabit bisiklet', 10: 'Boot camp', 11: 'Boks', 13: 'Kalistenik', 16: 'Dans',
  25: 'Eliptik', 32: 'Golf', 36: 'HIIT', 37: 'Doğa yürüyüşü', 44: 'Dövüş sporu', 48: 'Pilates', 53: 'Kürek', 54: 'Kürek makinesi', 56: 'Koşu',
  57: 'Koşu bandı', 68: 'Merdiven', 69: 'Merdiven makinesi', 70: 'Kuvvet antrenmanı', 71: 'Esneme', 74: 'Yüzme', 75: 'Masa tenisi', 76: 'Tenis',
  78: 'Voleybol', 79: 'Yürüyüş', 81: 'Ağırlık', 83: 'Yoga',
};

function modul() {
  if (Platform.OS !== 'android') return null;
  try {
    return require('react-native-health-connect');
  } catch (e) {
    return null;
  }
}

export const saatDestekli = () => !!modul();

export async function baglan() {
  const m = modul();
  if (!m) return { ok: false, hata: 'Bu cihazda Health Connect kullanılamıyor.' };
  try {
    const durum = await m.getSdkStatus();
    if (durum !== m.SdkAvailabilityStatus.SDK_AVAILABLE) {
      return { ok: false, guncelle: durum === m.SdkAvailabilityStatus.SDK_UNAVAILABLE_PROVIDER_UPDATE_REQUIRED, hata: 'Health Connect yüklü değil ya da güncellenmesi gerekiyor. Play Store\'dan "Health Connect" uygulamasını kur/güncelle.' };
    }
    await m.initialize();
    const verilen = await m.requestPermission(IZINLER);
    const adlar = verilen.map((v) => v.recordType);
    if (!adlar.length) return { ok: false, hata: 'Hiçbir izin verilmedi. İstediğin verileri açıp tekrar dene.' };
    return { ok: true, verilen: adlar };
  } catch (e) {
    return { ok: false, hata: 'Bağlanılamadı: ' + (e && e.message ? e.message : 'bilinmeyen hata') };
  }
}

export function ayarlariAc() {
  const m = modul();
  try {
    if (m) m.openHealthConnectSettings();
  } catch (e) {}
}

const iso = (y, mo, d, h, mi, s, ms) => new Date(y, mo, d, h, mi, s, ms).toISOString();
const gunAraligi = (g) => {
  const t = tarihe(g);
  return { startTime: iso(t.getFullYear(), t.getMonth(), t.getDate(), 0, 0, 0, 0), endTime: iso(t.getFullYear(), t.getMonth(), t.getDate(), 23, 59, 59, 999) };
};
const aralik = (g, saat1, gunOnce, saat2) => {
  const t = tarihe(g);
  const a = tarihe(gunEkle(g, -gunOnce));
  return { startTime: iso(a.getFullYear(), a.getMonth(), a.getDate(), saat1, 0, 0, 0), endTime: iso(t.getFullYear(), t.getMonth(), t.getDate(), saat2, 0, 0, 0) };
};
const ort = (a) => a.reduce((x, y) => x + y, 0) / a.length;
const yerelGun = (isoStr) => gunAnahtar(new Date(isoStr));

async function dene(hatalar, ad, fn) {
  try {
    return await fn();
  } catch (e) {
    if (!hatalar.includes(ad)) hatalar.push(ad);
    return null;
  }
}

// Son N günün verisini okur. Dönüş: { gunler, agirlik, hatalar }
export async function senkronla(gunSayisi = 30, verilen = KAYITLAR) {
  const m = modul();
  if (!m) return { gunler: {}, agirlik: {}, hatalar: ['Health Connect yok'] };
  await m.initialize();
  const izinli = new Set(verilen);
  const hatalar = [];
  const gunler = {};
  const bugun = gunAnahtar();

  for (let i = 0; i < gunSayisi; i++) {
    const g = gunEkle(bugun, -i);
    const gun = {};
    const f = gunAraligi(g);

    if (izinli.has('Steps')) {
      const r = await dene(hatalar, 'Adım', () => m.aggregateRecord({ recordType: 'Steps', timeRangeFilter: { operator: 'between', ...f } }));
      if (r && r.COUNT_TOTAL != null) gun.adim = Math.round(r.COUNT_TOTAL);
    }

    if (izinli.has('SleepSession')) {
      const r = await dene(hatalar, 'Uyku', () => m.readRecords('SleepSession', { timeRangeFilter: { operator: 'between', ...aralik(g, 18, 1, 18) } }));
      if (r && r.records) {
        let dk = 0;
        let var_ = false;
        for (const s of r.records) {
          if (yerelGun(s.endTime) !== g) continue;
          var_ = true;
          if (s.stages && s.stages.length) {
            for (const st of s.stages) {
              if (st.stage === 1 || st.stage === 3) continue; // uyanık / yataktan çıkmış
              dk += (new Date(st.endTime) - new Date(st.startTime)) / 60000;
            }
          } else dk += (new Date(s.endTime) - new Date(s.startTime)) / 60000;
        }
        if (var_ && dk > 0) gun.uykuDk = Math.round(dk);
      }
    }

    if (izinli.has('HeartRate') || izinli.has('RestingHeartRate')) {
      let rhr = null;
      if (izinli.has('RestingHeartRate')) {
        const r = await dene(hatalar, 'Dinlenik nabız', () => m.readRecords('RestingHeartRate', { timeRangeFilter: { operator: 'between', ...f } }));
        if (r && r.records && r.records.length) rhr = ort(r.records.map((x) => x.beatsPerMinute));
      }
      if (izinli.has('HeartRate')) {
        const r = await dene(hatalar, 'Nabız', () => m.readRecords('HeartRate', { timeRangeFilter: { operator: 'between', ...f } }));
        if (r && r.records) {
          const bpm = [];
          for (const rec of r.records) for (const s of rec.samples || []) bpm.push(s.beatsPerMinute);
          if (bpm.length) {
            gun.ortNabiz = Math.round(ort(bpm));
            if (rhr == null && bpm.length >= 20) {
              bpm.sort((a, b) => a - b);
              rhr = bpm[Math.floor(bpm.length * 0.1)];
              gun.rhrTahmin = true;
            }
          }
        }
      }
      if (rhr != null) gun.dinlenikNabiz = Math.round(rhr);
    }

    if (izinli.has('OxygenSaturation')) {
      const r = await dene(hatalar, 'SpO2', () => m.readRecords('OxygenSaturation', { timeRangeFilter: { operator: 'between', ...aralik(g, 20, 1, 12) } }));
      if (r && r.records && r.records.length) gun.spo2 = Math.round(ort(r.records.map((x) => x.percentage)) * 10) / 10;
    }

    if (izinli.has('ExerciseSession')) {
      const r = await dene(hatalar, 'Antrenman', () => m.readRecords('ExerciseSession', { timeRangeFilter: { operator: 'between', ...f } }));
      if (r && r.records && r.records.length) {
        gun.antrenman = [];
        for (const e of r.records) {
          const dk = Math.round((new Date(e.endTime) - new Date(e.startTime)) / 60000);
          let kcal = null;
          if (izinli.has('ActiveCaloriesBurned')) {
            const c = await dene(hatalar, 'Kalori', () => m.aggregateRecord({ recordType: 'ActiveCaloriesBurned', timeRangeFilter: { operator: 'between', startTime: e.startTime, endTime: e.endTime } }));
            if (c && c.ACTIVE_CALORIES_TOTAL) kcal = Math.round(c.ACTIVE_CALORIES_TOTAL.inKilocalories);
          }
          gun.antrenman.push({ tur: TUR_ADLARI[e.exerciseType] || 'Antrenman', dk, kcal, baslangic: e.startTime });
        }
      }
    }

    if (izinli.has('ActiveCaloriesBurned')) {
      const c = await dene(hatalar, 'Kalori', () => m.aggregateRecord({ recordType: 'ActiveCaloriesBurned', timeRangeFilter: { operator: 'between', ...f } }));
      if (c && c.ACTIVE_CALORIES_TOTAL) gun.aktifKcal = Math.round(c.ACTIVE_CALORIES_TOTAL.inKilocalories);
    }

    if (Object.keys(gun).length) gunler[g] = gun;
  }

  const agirlik = {};
  if (izinli.has('Weight')) {
    const r = await dene(hatalar, 'Kilo', () => m.readRecords('Weight', { timeRangeFilter: { operator: 'after', startTime: gunAraligi(gunEkle(bugun, -gunSayisi)).startTime } }));
    if (r && r.records) {
      for (const w of r.records) {
        const v = w.weight;
        const kg = v.unit === 'kilograms' ? v.value : v.unit === 'grams' ? v.value / 1000 : v.unit === 'pounds' ? v.value * 0.45359237 : v.unit === 'ounces' ? v.value * 0.0283495 : null;
        if (kg) agirlik[yerelGun(w.time)] = Math.round(kg * 10) / 10;
      }
    }
  }
  return { gunler, agirlik, hatalar };
}
