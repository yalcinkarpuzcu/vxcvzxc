import React, { useState } from 'react';
import { Modal, View, Text, Pressable, ScrollView, TextInput, KeyboardAvoidingView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTema } from './theme';
import { Yazi, Dugme, useGiris } from './ui';
import { tumHareketler } from './antrenmanlib';
import { useVeri } from './store';

export default function HareketSecici({ gorunur, onSec, onKapat }) {
  const t = useTema();
  const girdi = useGiris();
  const insets = useSafeAreaInsets();
  const { data, hareketEkle } = useVeri();
  const [ara, setAra] = useState('');
  const liste = tumHareketler(data.antrenman.ozelHareketler);
  const q = ara.trim().toLowerCase();
  const gorunen = q ? liste.filter((h) => h.ad.toLowerCase().includes(q)) : liste;
  const gruplar = {};
  for (const h of gorunen) (gruplar[h.grup] = gruplar[h.grup] || []).push(h);

  const ozelEkle = () => {
    const ad = ara.trim();
    if (!ad) return;
    const id = hareketEkle({ ad, grup: 'Özel' });
    setAra('');
    onSec(id);
  };

  return (
    <Modal visible={gorunur} animationType="slide" onRequestClose={onKapat}>
      <KeyboardAvoidingView behavior="padding" style={{ flex: 1, backgroundColor: t.bg, paddingTop: insets.top + 8 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingBottom: 10 }}>
          <Yazi kalin boy={20} stil={{ flex: 1 }}>Hareket seç</Yazi>
          <Pressable onPress={onKapat} hitSlop={10}>
            <Text style={{ color: t.ana, fontWeight: '800', fontSize: 15 }}>Kapat</Text>
          </Pressable>
        </View>
        <View style={{ paddingHorizontal: 16, paddingBottom: 8 }}>
          <TextInput value={ara} onChangeText={setAra} placeholder="Ara ya da yeni hareket adı yaz" placeholderTextColor={t.soluk} style={girdi} />
          {q && !gorunen.some((h) => h.ad.toLowerCase() === q) ? <Dugme baslik={`"${ara.trim()}" hareketini oluştur`} dolu={false} onPress={ozelEkle} stil={{ marginTop: 8 }} /> : null}
        </View>
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: insets.bottom + 20 }}>
          {Object.keys(gruplar).map((g) => (
            <View key={g} style={{ marginBottom: 10 }}>
              <Text style={{ color: t.soluk, fontSize: 12, fontWeight: '800', marginVertical: 6 }}>{g.toUpperCase()}</Text>
              <View style={{ backgroundColor: t.kart, borderRadius: 14 }}>
                {gruplar[g].map((h, i) => (
                  <Pressable key={h.id} onPress={() => onSec(h.id)} style={{ paddingHorizontal: 14, paddingVertical: 13, borderBottomWidth: i === gruplar[g].length - 1 ? 0 : 0.5, borderBottomColor: t.cizgi }}>
                    <Text style={{ color: t.yazi, fontSize: 15 }}>{h.ad}</Text>
                  </Pressable>
                ))}
              </View>
            </View>
          ))}
        </ScrollView>
      </KeyboardAvoidingView>
    </Modal>
  );
}
