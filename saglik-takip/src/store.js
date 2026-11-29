import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { gunAnahtar } from './dates';
import { otomatikLogs } from './otomatik';

const KEY = 'saglik_takip_v1';

const bos = () => ({
  habits: [],
  logs: {},
  weights: {},
  settings: { hedefKilo: null, apiAnahtar: '', kcalHedef: null },
  profil: { yas: null, cinsiyet: null, boy: null, aktivite: 'hafif' },
  antrenman: { plan: {}, seanslar: [], ozelHareketler: [] },
  yemek: { ogunler: {}, su: {}, kayitli: [] },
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
          if (s) d = birlestir(JSON.parse(s));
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
          og[gun] = (og[gun] || []).filter((k) => k.id !== id);
          return { ...d, yemek: { ...d.yemek, ogunler: og } };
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
