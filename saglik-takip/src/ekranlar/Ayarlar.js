import React, { useState } from 'react';
import { ScrollView, View, Share, Alert, TextInput } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useVeri } from '../store';
import { useTema } from '../theme';
import { Kart, Yazi, Dugme, Bolum } from '../ui';
import { testBildirimi, hatirlaticilariPlanla } from '../notif';

export default function Ayarlar() {
  const t = useTema();
  const insets = useSafeAreaInsets();
  const { data, hepsiniDegistir, sifirla } = useVeri();
  const [yapistir, setYapistir] = useState('');
  const [mesaj, setMesaj] = useState('');

  const yedekAl = async () => {
    try {
      await Share.share({ title: 'Sağlık Takip yedeği', message: JSON.stringify(data) });
    } catch (e) {}
  };

  const yedektenYukle = () => {
    try {
      const p = JSON.parse(yapistir);
      if (!p || !Array.isArray(p.habits) || typeof p.logs !== 'object' || typeof p.weights !== 'object') throw new Error('biçim');
      Alert.alert('Yedek yüklensin mi?', 'Şu anki tüm veri yedektekiyle değiştirilecek.', [
        { text: 'Vazgeç', style: 'cancel' },
        {
          text: 'Yükle',
          onPress: () => {
            hepsiniDegistir(p);
            setYapistir('');
            setMesaj('Yedek yüklendi.');
          },
        },
      ]);
    } catch (e) {
      setMesaj('Geçersiz yedek metni. Yedeği "Yedek al" ile paylaştığın metnin tamamını yapıştır.');
    }
  };

  const test = async () => {
    const ok = await testBildirimi();
    setMesaj(ok ? '3 saniye içinde bir test bildirimi gelecek.' : 'Bildirim izni verilmedi. Telefon ayarlarından izin ver.');
    // test bildirimi planlanmış hatırlatıcıları silmesin
    hatirlaticilariPlanla(data.habits);
  };

  const hepsiniSil = () =>
    Alert.alert('Tüm veri silinsin mi?', 'Alışkanlıklar, geçmiş ve kilo kayıtları silinir. Geri alınamaz. Önce yedek almanı öneririm.', [
      { text: 'Vazgeç', style: 'cancel' },
      { text: 'Hepsini sil', style: 'destructive', onPress: () => { sifirla(); setMesaj('Tüm veri silindi.'); } },
    ]);

  const adet = data.habits.length;
  const kilo = Object.keys(data.weights).length;

  return (
    <ScrollView style={{ flex: 1, backgroundColor: t.bg }} contentContainerStyle={{ paddingTop: insets.top + 16, paddingHorizontal: 16, paddingBottom: 24 }} keyboardShouldPersistTaps="handled">
      <Yazi kalin boy={28} stil={{ marginBottom: 14 }}>Ayarlar</Yazi>

      {mesaj ? (
        <Kart stil={{ backgroundColor: t.ana + '22' }}>
          <Yazi boy={14}>{mesaj}</Yazi>
        </Kart>
      ) : null}

      <Kart>
        <Bolum>Bildirimler</Bolum>
        <Yazi soluk boy={13} stil={{ marginBottom: 10 }}>Her alışkanlığın hatırlatıcı saati alışkanlığı düzenlerken ayarlanır.</Yazi>
        <Dugme baslik="Test bildirimi gönder" dolu={false} onPress={test} />
      </Kart>

      <Kart>
        <Bolum>Yedek</Bolum>
        <Yazi soluk boy={13} stil={{ marginBottom: 10 }}>{`Veri yalnızca bu telefonda durur (${adet} alışkanlık, ${kilo} kilo ölçümü). Telefon değişirse ya da uygulamayı silersen kaybolur; ara sıra yedek al.`}</Yazi>
        <Dugme baslik="Yedek al (paylaş / kopyala)" onPress={yedekAl} />
        <TextInput
          value={yapistir}
          onChangeText={setYapistir}
          placeholder="Yedek metnini buraya yapıştır"
          placeholderTextColor={t.soluk}
          multiline
          style={{ backgroundColor: t.bos, color: t.yazi, borderRadius: 12, padding: 12, marginTop: 14, minHeight: 70, maxHeight: 140, textAlignVertical: 'top' }}
        />
        <Dugme baslik="Yedekten yükle" dolu={false} onPress={yedektenYukle} devre={!yapistir.trim()} stil={{ marginTop: 10 }} />
      </Kart>

      <Kart>
        <Bolum>Yakında</Bolum>
        <Yazi soluk boy={14}>Akıllı saat verisi (adım, uyku, nabız, SpO2, antrenman), egzersiz programı ve yemek fotoğrafından kalori tahmini sonraki sürümlerde eklenecek.</Yazi>
      </Kart>

      <Dugme baslik="Tüm veriyi sil" dolu={false} renk={t.tehlike} onPress={hepsiniSil} />
      <Yazi soluk boy={12} stil={{ textAlign: 'center', marginTop: 16 }}>Sağlık Takip · sürüm 1.0.0</Yazi>
    </ScrollView>
  );
}
