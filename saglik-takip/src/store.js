import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { gunAnahtar } from './dates';
import { otomatikLogs } from './otomatik';

const KEY = 'saglik_takip_v1';

const bos = () => ({
  habits: [],
  logs: {},
  weights: {},
  settings: { hedefKilo: null, apiAnahtar: '', kcalHedef: null, kurulumTamam: false, bardakMl: 250, haftalikBildirim: true, yemekTercih: { diyet: 'her', haric: [] } },
  profil: { yas: null, cinsiyet: null, boy: null, aktivite: 'hafif' },
  antrenman: { plan: {}, seanslar: [], ozelHareketler: [] },
  yemek: { ogunler: {}, su: {}, kayitli: [], plan: {} },
  saat: { gunler: {}, sonSenk: null, bagli: false },
});

const birlestir = (p) => {
  const b = bos();
  const x = p || {};
  return {
    ...b,
    ...x,
    settings: { ...b.settings, ...(x.settings || {}) },
    profil: { ...b.profil, ...(x.profil || {}) },
    antrenman: { ...b.antrenman, ...(x.antrenman || {}) },
    yemek: { ...b.yemek, ...(x.yemek || {}) },
    saat: { ...b.saat, ...(x.saat || {}) },
  };
};
const yeniId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

const Ctx = createContext(null);

export function DataProvider({ children }) {
  const [data, setData] = useState(null);

  useEffect(() => {
    let canli = true;
    AsyncStorage.getItem(KEY)
      .then((s) => {
        let d = bos();
        try {
          if (s) {
            const p = JSON.parse(s);
            d = birlestir(p);
            // Eski sürümden gelen kullanıcıya kurulum sihirbazını zorlama
            if (!(p.settings && 'kurulumTamam' in p.settings)) d.settings.kurulumTamam = true;
          }
        } catch (e) {}
        if (canli) setData(d);
      })
      .catch(() => canli && setData(bos()));
    return () => {
      canli = false;
    };
  }, []);

  useEffect(() => {
    if (data) AsyncStorage.setItem(KEY, JSON.stringify(data)).catch(() => {});
  }, [data]);

  const api = useMemo(
    () => ({
      habitEkle: (h) => {
        const yeni = { ...h, id: yeniId(), olusturma: gunAnahtar() };
        setData((d) => ({ ...d, habits: [...d.habits, yeni] }));
        return yeni.id;
      },
      habitGuncelle: (id, p) => setData((d) => ({ ...d, habits: d.habits.map((h) => (h.id === id ? { ...h, ...p } : h)) })),
      habitSil: (id) =>
        setData((d) => {
          const logs = { ...d.logs };
          delete logs[id];
          return { ...d, habits: d.habits.filter((h) => h.id !== id), logs };
        }),
      girdiYaz: (id, gun, e) =>
        setData((d) => {
          const hl = { ...(d.logs[id] || {}) };
          if (e) hl[gun] = e;
          else delete hl[gun];
          return { ...d, logs: { ...d.logs, [id]: hl } };
        }),
      kiloYaz: (gun, kg) =>
        setData((d) => {
          const w = { ...d.weights };
          if (kg == null) delete w[gun];
          else w[gun] = kg;
          return { ...d, weights: w };
        }),
      ayarYaz: (p) => setData((d) => ({ ...d, settings: { ...d.settings, ...p } })),
      profilYaz: (p) => setData((d) => ({ ...d, profil: { ...d.profil, ...p } })),

      // Antrenman
      planYaz: (gunIdx, gunPlani) =>
        setData((d) => {
          const plan = { ...d.antrenman.plan };
          if (gunPlani) plan[gunIdx] = gunPlani;
          else delete plan[gunIdx];
          return { ...d, antrenman: { ...d.antrenman, plan } };
        }),
      planTamamen: (plan) => setData((d) => ({ ...d, antrenman: { ...d.antrenman, plan } })),
      seansEkle: (s) =>
        setData((d) => ({ ...d, antrenman: { ...d.antrenman, seanslar: [...d.antrenman.seanslar, { ...s, id: yeniId() }] } })),
      seansSil: (id) =>
        setData((d) => ({ ...d, antrenman: { ...d.antrenman, seanslar: d.antrenman.seanslar.filter((s) => s.id !== id) } })),
      hareketEkle: (h) => {
        const yeni = { ...h, id: 'o' + yeniId() };
        setData((d) => ({ ...d, antrenman: { ...d.antrenman, ozelHareketler: [...d.antrenman.ozelHareketler, yeni] } }));
        return yeni.id;
      },

      // Beslenme
      ogunEkle: (gun, kalem) =>
        setData((d) => {
          const og = { ...d.yemek.ogunler };
          og[gun] = [...(og[gun] || []), { ...kalem, id: yeniId() }];
          return { ...d, yemek: { ...d.yemek, ogunler: og } };
        }),
      ogunSil: (gun, id) =>
        setData((d) => {
          const og = { ...d.yemek.ogunler };
          const silinen = (og[gun] || []).find((k) => k.id === id);
          og[gun] = (og[gun] || []).filter((k) => k.id !== id);
          let plan = d.yemek.plan;
          // Plandan gelen bir kaydı silersen plan kalemi tekrar "yenmedi" olur
          if (silinen && silinen.planId && plan[gun]) plan = { ...plan, [gun]: plan[gun].map((x) => (x.id === silinen.planId ? { ...x, yenildi: false } : x)) };
          return { ...d, yemek: { ...d.yemek, ogunler: og, plan } };
        }),

      // Öğün planı
      planEkle: (gun, kalem) =>
        setData((d) => ({ ...d, yemek: { ...d.yemek, plan: { ...d.yemek.plan, [gun]: [...(d.yemek.plan[gun] || []), { ...kalem, id: yeniId() }] } } })),
      planSil: (gun, id) =>
        setData((d) => ({ ...d, yemek: { ...d.yemek, plan: { ...d.yemek.plan, [gun]: (d.yemek.plan[gun] || []).filter((k) => k.id !== id) } } })),
      planGunleriYaz: (gunler) =>
        setData((d) => {
          const plan = { ...d.yemek.plan };
          for (const g of Object.keys(gunler)) {
            const yenmis = (plan[g] || []).filter((k) => k.yenildi);
            const yenmisOgun = new Set(yenmis.map((k) => k.ogun));
            plan[g] = [...yenmis, ...gunler[g].filter((k) => !yenmisOgun.has(k.ogun)).map((k) => ({ ...k, id: yeniId() }))];
          }
          return { ...d, yemek: { ...d.yemek, plan } };
        }),
      planTemizle: (gunListesi) =>
        setData((d) => {
          const plan = { ...d.yemek.plan };
          for (const g of gunListesi) plan[g] = (plan[g] || []).filter((k) => k.yenildi);
          return { ...d, yemek: { ...d.yemek, plan } };
        }),
      planKalemGuncelle: (gun, id, carpan) =>
        setData((d) => {
          const liste = d.yemek.plan[gun] || [];
          const k = liste.find((x) => x.id === id);
          if (!k || k.yenildi) return d;
          const c0 = k.carpan || 1;
          const o = carpan / c0;
          const temel = k.porsiyonTemel || String(k.porsiyon || '').split(' × ')[0];
          const yeni = {
            ...k,
            carpan,
            kcal: Math.round(k.kcal * o),
            protein: Math.round(k.protein * o * 10) / 10,
            karb: Math.round(k.karb * o * 10) / 10,
            yag: Math.round(k.yag * o * 10) / 10,
            porsiyonTemel: temel,
            porsiyon: temel ? (carpan === 1 ? temel : `${temel} × ${String(carpan).replace('.', ',')}`) : '',
          };
          return { ...d, yemek: { ...d.yemek, plan: { ...d.yemek.plan, [gun]: liste.map((x) => (x.id === id ? yeni : x)) } } };
        }),
      planOgunDegistir: (gun, ogun, kalemler) =>
        setData((d) => {
          const liste = d.yemek.plan[gun] || [];
          const tut = liste.filter((k) => k.ogun !== ogun || k.yenildi);
          const yeni = kalemler.map((k) => ({ ...k, id: yeniId() }));
          return { ...d, yemek: { ...d.yemek, plan: { ...d.yemek.plan, [gun]: [...tut, ...yeni] } } };
        }),
      planYenildiDegis: (gun, id) =>
        setData((d) => {
          const liste = d.yemek.plan[gun] || [];
          const k = liste.find((x) => x.id === id);
          if (!k) return d;
          const og = { ...d.yemek.ogunler };
          if (!k.yenildi) {
            og[gun] = [...(og[gun] || []), { id: yeniId(), ogun: k.ogun, ad: k.ad, kcal: k.kcal, protein: k.protein, karb: k.karb, yag: k.yag, planId: k.id }];
          } else {
            og[gun] = (og[gun] || []).filter((x) => x.planId !== k.id);
          }
          const plan = { ...d.yemek.plan, [gun]: liste.map((x) => (x.id === id ? { ...x, yenildi: !x.yenildi } : x)) };
          return { ...d, yemek: { ...d.yemek, plan, ogunler: og } };
        }),
      suYaz: (gun, n) =>
        setData((d) => ({ ...d, yemek: { ...d.yemek, su: { ...d.yemek.su, [gun]: Math.max(0, n) } } })),
      kayitliEkle: (k) =>
        setData((d) => ({ ...d, yemek: { ...d.yemek, kayitli: [...d.yemek.kayitli, { ...k, id: yeniId() }] } })),
      kayitliSil: (id) =>
        setData((d) => ({ ...d, yemek: { ...d.yemek, kayitli: d.yemek.kayitli.filter((k) => k.id !== id) } })),

      // Saat verisi
      saatYaz: (gunler, sonSenk, agirlik) =>
        setData((d) => {
          const w = { ...d.weights };
          for (const g of Object.keys(agirlik || {})) if (w[g] == null) w[g] = agirlik[g];
          return { ...d, weights: w, saat: { ...d.saat, gunler: { ...d.saat.gunler, ...gunler }, sonSenk, bagli: true } };
        }),
      saatBaglantiYaz: (bagli) => setData((d) => ({ ...d, saat: { ...d.saat, bagli } })),
      otomatikUygula: () =>
        setData((d) => {
          const yeni = otomatikLogs(d);
          return yeni === d.logs ? d : { ...d, logs: yeni };
        }),

      hepsiniDegistir: (yeni) =>
        setData((d) => {
          const b = birlestir(yeni);
          return { ...b, settings: { ...b.settings, apiAnahtar: d.settings.apiAnahtar } };
        }),
      sifirla: () => setData((d) => ({ ...bos(), settings: { ...bos().settings, apiAnahtar: d.settings.apiAnahtar } })),
    }),
    []
  );

  if (!data) return null;
  return <Ctx.Provider value={{ data, ...api }}>{children}</Ctx.Provider>;
}

export const useVeri = () => useContext(Ctx);
