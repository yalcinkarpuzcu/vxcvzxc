import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, Pressable, BackHandler } from 'react-native';
import { StatusBar } from 'expo-status-bar';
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
import Antrenman from './src/ekranlar/Antrenman';
import Beslenme from './src/ekranlar/Beslenme';
import Seans from './src/ekranlar/Seans';
import { useSaat } from './src/saatHook';
import Editor from './src/ekranlar/Editor';

const SEKMELER = [
  { id: 'bugun', ad: 'Bugün', ikon: '🏠', ekran: Bugun },
  { id: 'aliskanlik', ad: 'Alışkanlık', ikon: '✅', ekran: Aliskanliklar },
  { id: 'antrenman', ad: 'Antrenman', ikon: '🏋️', ekran: Antrenman },
  { id: 'beslenme', ad: 'Beslenme', ikon: '🍽️', ekran: Beslenme },
  { id: 'vucut', ad: 'Vücut', ikon: '⚖️', ekran: Vucut },
  { id: 'ayarlar', ad: 'Ayarlar', ikon: '⚙️', ekran: Ayarlar },
];

function Kabuk() {
  const t = useTema();
  const insets = useSafeAreaInsets();
  const { data, otomatikUygula } = useVeri();
  const [sekme, setSekme] = useState('bugun');
  const [detay, setDetay] = useState(null);
  const [editor, setEditor] = useState(null); // { id: string | null }
  const [seans, setSeans] = useState(null); // { plan }
  const saat = useSaat();

  // Hatırlatıcıları, ilgili alanlar değişince yeniden kur
  const imza = JSON.stringify(data.habits.map((h) => [h.id, h.ad, h.ikon, h.tur, h.gunler, h.hatirlatici]));
  useEffect(() => {
    hatirlaticilariPlanla(data.habits);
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

  const nav = useMemo(
    () => ({
      sekmeAc: (id) => {
        setDetay(null);
        setEditor(null);
        setSekme(id);
      },
      openSeans: (plan) => setSeans({ plan }),
      openDetay: (id) => setDetay(id),
      kapatDetay: () => setDetay(null),
      openEditor: (id) => setEditor({ id }),
      kapatEditor: () => setEditor(null),
    }),
    []
  );

  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (seans) return true; // antrenman sırasında geri tuşu yanlışlıkla çıkarmasın
      if (editor) return setEditor(null), true;
      if (detay) return setDetay(null), true;
      if (sekme !== 'bugun') return setSekme('bugun'), true;
      return false;
    });
    return () => sub.remove();
  }, [editor, detay, sekme, seans]);

  const Aktif = SEKMELER.find((s) => s.id === sekme).ekran;

  return (
    <NavCtx.Provider value={nav}>
      <View style={{ flex: 1, backgroundColor: t.bg }}>
        {seans ? (
          <Seans plan={seans.plan} onKapat={() => setSeans(null)} />
        ) : editor ? (
          <Editor key={editor.id || 'yeni'} id={editor.id} />
        ) : detay ? (
          <Detay id={detay} />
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
                    <Text style={{ fontSize: 21, opacity: secili ? 1 : 0.45 }}>{s.ikon}</Text>
                    <Text style={{ fontSize: 10, marginTop: 2, color: secili ? t.ana : t.soluk, fontWeight: secili ? '800' : '500' }}>{s.ad}</Text>
                  </Pressable>
                );
              })}
            </View>
          </>
        )}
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
