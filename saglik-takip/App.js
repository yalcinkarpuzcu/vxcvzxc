import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { View, Text, Pressable, BackHandler } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { DataProvider, useVeri } from './src/store';
import { useTema } from './src/theme';
import { NavCtx } from './src/nav';
import { hatirlaticilariPlanla } from './src/notif';
import Bugun from './src/ekranlar/Bugun';
import Aliskanliklar from './src/ekranlar/Aliskanliklar';
import Vucut from './src/ekranlar/Vucut';
import Ayarlar from './src/ekranlar/Ayarlar';
import Detay from './src/ekranlar/Detay';
import Editor from './src/ekranlar/Editor';
import Antrenman from './src/ekranlar/Antrenman';
import Beslenme from './src/ekranlar/Beslenme';
import Seans, { TASLAK_KEY } from './src/ekranlar/Seans';
import Kurulum from './src/ekranlar/Kurulum';
import { useSaat } from './src/saatHook';

const SEKMELER = [
  { id: 'bugun', ad: 'Bugün', ikon: '🏠', ekran: Bugun },
  { id: 'aliskanlik', ad: 'Alışkanlık', ikon: '✅', ekran: Aliskanliklar },
  { id: 'antrenman', ad: 'Antrenman', ikon: '🏋️', ekran: Antrenman },
  { id: 'beslenme', ad: 'Beslenme', ikon: '🍽️', ekran: Beslenme },
  { id: 'vucut', ad: 'Sağlık', ikon: '❤️', ekran: Vucut },
];

// Alttan çıkan kısa bildirim; "Geri al" düğmesi taşıyabilir
function Toast({ toast, onKapat, altBosluk }) {
  const t = useTema();
  useEffect(() => {
    if (!toast) return undefined;
    const id = setTimeout(onKapat, 4500);
    return () => clearTimeout(id);
  }, [toast]);
  if (!toast) return null;
  return (
    <View style={{ position: 'absolute', left: 16, right: 16, bottom: altBosluk, backgroundColor: t.yazi, borderRadius: 14, paddingHorizontal: 16, paddingVertical: 12, flexDirection: 'row', alignItems: 'center' }}>
      <Text style={{ flex: 1, color: t.bg, fontSize: 14, fontWeight: '600' }}>{toast.mesaj}</Text>
      {toast.geriAl ? (
        <Pressable
          onPress={() => {
            toast.geriAl();
            onKapat();
          }}
          hitSlop={10}
          style={{ marginLeft: 12 }}
        >
          <Text style={{ color: t.ana, fontSize: 14, fontWeight: '800' }}>Geri al</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

function Kabuk() {
  const t = useTema();
  const insets = useSafeAreaInsets();
  const { data, otomatikUygula } = useVeri();
  const [sekme, setSekme] = useState('bugun');
  const [detay, setDetay] = useState(null);
  const [editor, setEditor] = useState(null); // { id: string | null }
  const [seans, setSeans] = useState(null); // { plan, taslak }
  const [ayarlar, setAyarlar] = useState(false);
  const [toast, setToast] = useState(null);
  const saat = useSaat();

  // Hatırlatıcıları ve haftalık özet bildirimini, ilgili alanlar değişince yeniden kur
  const haftalik = data.settings.haftalikBildirim !== false && data.settings.kurulumTamam;
  const imza = JSON.stringify([data.habits.map((h) => [h.id, h.ad, h.ikon, h.tur, h.gunler, h.hatirlatici]), haftalik]);
  useEffect(() => {
    hatirlaticilariPlanla(data.habits, haftalik);
  }, [imza]);

  // Saat bağlıysa uygulama açılınca verileri sessizce tazele
  useEffect(() => {
    if (data.saat.bagli) saat.senk(true);
  }, []);

  // Antrenman kayıtları değişince "antrenman" kuralıyla otomatik alışkanlıkları güncelle
  const seansSayisi = data.antrenman.seanslar.length;
  useEffect(() => {
    otomatikUygula();
  }, [seansSayisi]);

  // Uygulama antrenman sırasında kapandıysa yarım kalan antrenmana dön
  useEffect(() => {
    AsyncStorage.getItem(TASLAK_KEY)
      .then((s) => {
        if (!s) return;
        const tas = JSON.parse(s);
        if (tas && Date.now() - tas.guncelleme < 6 * 3600 * 1000) setSeans({ plan: tas.plan, taslak: tas });
        else AsyncStorage.removeItem(TASLAK_KEY).catch(() => {});
      })
      .catch(() => {});
  }, []);

  const toastGoster = useCallback((mesaj, geriAl) => setToast({ mesaj, geriAl, id: Date.now() }), []);
  const nav = useMemo(
    () => ({
      sekmeAc: (id) => {
        setDetay(null);
        setEditor(null);
        setAyarlar(false);
        setSekme(id);
      },
      openSeans: (plan, taslak) => setSeans({ plan, taslak: taslak || null }),
      kapatSeans: () => setSeans(null),
      openDetay: (id) => setDetay(id),
      kapatDetay: () => setDetay(null),
      openEditor: (id) => setEditor({ id }),
      kapatEditor: () => setEditor(null),
      ayarlarAc: () => setAyarlar(true),
      ayarlarKapat: () => setAyarlar(false),
      toast: toastGoster,
    }),
    [toastGoster]
  );

  const geriRef = useRef({});
  geriRef.current = { seans, editor, detay, ayarlar, sekme };
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      const g = geriRef.current;
      if (g.seans) return true; // antrenman sırasında geri tuşu yanlışlıkla çıkarmasın
      if (g.editor) return setEditor(null), true;
      if (g.detay) return setDetay(null), true;
      if (g.ayarlar) return setAyarlar(false), true;
      if (g.sekme !== 'bugun') return setSekme('bugun'), true;
      return false;
    });
    return () => sub.remove();
  }, []);

  const Aktif = SEKMELER.find((s) => s.id === sekme).ekran;
  const anaEkran = !seans && !editor && !detay && !ayarlar;

  // İlk açılış: kurulum sihirbazı
  if (!data.settings.kurulumTamam) {
    return (
      <NavCtx.Provider value={nav}>
        <View style={{ flex: 1, backgroundColor: t.bg }}>
          <Kurulum />
        </View>
        <StatusBar style="auto" />
      </NavCtx.Provider>
    );
  }

  return (
    <NavCtx.Provider value={nav}>
      <View style={{ flex: 1, backgroundColor: t.bg }}>
        {seans ? (
          <Seans key={seans.taslak ? seans.taslak.baslangic : 'yeni'} plan={seans.plan} taslak={seans.taslak} onKapat={() => setSeans(null)} />
        ) : editor ? (
          <Editor key={editor.id || 'yeni'} id={editor.id} />
        ) : detay ? (
          <Detay id={detay} />
        ) : ayarlar ? (
          <Ayarlar onGeri={() => setAyarlar(false)} />
        ) : (
          <>
            <View style={{ flex: 1 }}>
              <Aktif />
            </View>
            <View style={{ flexDirection: 'row', backgroundColor: t.kart, borderTopWidth: 0.5, borderTopColor: t.cizgi, paddingBottom: insets.bottom, paddingTop: 6 }}>
              {SEKMELER.map((s) => {
                const secili = s.id === sekme;
                return (
                  <Pressable key={s.id} onPress={() => setSekme(s.id)} style={{ flex: 1, alignItems: 'center', paddingVertical: 4 }}>
                    <Text style={{ fontSize: 22, opacity: secili ? 1 : 0.45 }}>{s.ikon}</Text>
                    <Text style={{ fontSize: 11, marginTop: 2, color: secili ? t.ana : t.soluk, fontWeight: secili ? '800' : '500' }}>{s.ad}</Text>
                  </Pressable>
                );
              })}
            </View>
          </>
        )}
        <Toast toast={toast} onKapat={() => setToast(null)} altBosluk={anaEkran ? insets.bottom + 72 : insets.bottom + 24} />
      </View>
      <StatusBar style="auto" />
    </NavCtx.Provider>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <DataProvider>
        <Kabuk />
      </DataProvider>
    </SafeAreaProvider>
  );
}
