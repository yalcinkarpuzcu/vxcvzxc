import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { gunAnahtar } from './dates';

const KEY = 'saglik_takip_v1';
const bos = () => ({ habits: [], logs: {}, weights: {}, settings: { hedefKilo: null } });
const birlestir = (p) => {
  const b = bos();
  return { ...b, ...p, settings: { ...b.settings, ...((p && p.settings) || {}) } };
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
      habitGuncelle: (id, p) =>
        setData((d) => ({ ...d, habits: d.habits.map((h) => (h.id === id ? { ...h, ...p } : h)) })),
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
      hepsiniDegistir: (yeni) => setData(birlestir(yeni)),
      sifirla: () => setData(bos()),
    }),
    []
  );

  if (!data) return null;
  return <Ctx.Provider value={{ data, ...api }}>{children}</Ctx.Provider>;
}

export const useVeri = () => useContext(Ctx);
