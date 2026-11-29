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
import Editor from './src/ekranlar/Editor';

const SEKMELER = [
  { id: 'bugun', ad: 'Bugün', ikon: '🏠', ekran: Bugun },
  { id: 'aliskanlik', ad: 'Alışkanlıklar', ikon: '✅', ekran: Aliskanliklar },
  { id: 'vucut', ad: 'Vücut', ikon: '⚖️', ekran: Vucut },
  { id: 'ayarlar', ad: 'Ayarlar', ikon: '⚙️', ekran: Ayarlar },
];

function Kabuk() {
  const t = useTema();
  const insets = useSafeAreaInsets();
  const { data } = useVeri();
  const [sekme, setSekme] = useState('bugun');
  const [detay, setDetay] = useState(null);
  const [editor, setEditor] = useState(null); // { id: string | null }

  // Hatırlatıcıları, ilgili alanlar değişince yeniden kur
  const imza = JSON.stringify(data.habits.map((h) => [h.id, h.ad, h.ikon, h.tur, h.gunler, h.hatirlatici]));
  useEffect(() => {
    hatirlaticilariPlanla(data.habits);
  }, [imza]);

  const nav = useMemo(
    () => ({
      openDetay: (id) => setDetay(id),
      kapatDetay: () => setDetay(null),
      openEditor: (id) => setEditor({ id }),
      kapatEditor: () => setEditor(null),
    }),
    []
  );

  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (editor) return setEditor(null), true;
      if (detay) return setDetay(null), true;
      if (sekme !== 'bugun') return setSekme('bugun'), true;
      return false;
    });
    return () => sub.remove();
  }, [editor, detay, sekme]);

  const Aktif = SEKMELER.find((s) => s.id === sekme).ekran;

  return (
    <NavCtx.Provider value={nav}>
      <View style={{ flex: 1, backgroundColor: t.bg }}>
        {editor ? (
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
                    <Text style={{ fontSize: 22, opacity: secili ? 1 : 0.45 }}>{s.ikon}</Text>
                    <Text style={{ fontSize: 11, marginTop: 2, color: secili ? t.ana : t.soluk, fontWeight: secili ? '800' : '500' }}>{s.ad}</Text>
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
