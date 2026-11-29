import React, { useState } from 'react';
import { ScrollView, View, Share, Alert, TextInput, Pressable, Text } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useVeri } from '../store';
import { useTema } from '../theme';
import { Kart, Yazi, Dugme, Bolum, Chip, SayiModal } from '../ui';
import { testBildirimi, hatirlaticilariPlanla } from '../notif';

export default function Ayarlar({ onGeri }) {
  const t = useTema();
  const insets = useSafeAreaInsets();
  const { data, hepsiniDegistir, sifirla, ayarYaz } = useVeri();
  const [anahtar, setAnahtar] = useState(data.settings.apiAnahtar || '');
  const [yapistir, setYapistir] = useState('');
  const [mesaj, setMesaj] = useState('');
  const [bardakModal, setBardakModal] = useState(false);

  const yedekAl = async () => {
    try {
      await Share.share({ title: 'Sağlık Takip yedeği', message: JSON.stringify({ ...data, settings: { ...data.settings, apiAnahtar: '' } }) });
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
      <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 14 }}>
        {onGeri ? (
          <Pressable onPress={onGeri} hitSlop={12} style={{ paddingRight: 14 }}>
            <Text style={{ color: t.yazi, fontSize: 30 }}>‹</Text>
          </Pressable>
        ) : null}
        <Yazi kalin boy={28}>Ayarlar</Yazi>
      </View>

      {mesaj ? (
        <Kart stil={{ backgroundColor: t.ana + '22' }}>
          <Yazi boy={14}>{mesaj}</Yazi>
        </Kart>
      ) : null}

      <Kart>
        <Bolum>Genel</Bolum>
        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12 }}>
          <View style={{ flex: 1 }}>
            <Yazi boy={15}>Su bardağı boyutu</Yazi>
            <Yazi soluk boy={12}>{`${data.settings.bardakMl || 250} ml · su sayacı buna göre hesaplanır`}</Yazi>
          </View>
          <Dugme baslik="Değiştir" dolu={false} onPress={() => setBardakModal(true)} stil={{ paddingVertical: 8 }} />
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12 }}>
          <View style={{ flex: 1 }}>
            <Yazi boy={15}>Pazar akşamı haftalık özet bildirimi</Yazi>
            <Yazi soluk boy={12}>Saat 20:00</Yazi>
          </View>
          <Chip secili={data.settings.haftalikBildirim !== false} onPress={() => ayarYaz({ haftalikBildirim: data.settings.haftalikBildirim === false })} stil={{ marginRight: 0, marginBottom: 0 }}>{data.settings.haftalikBildirim !== false ? 'Açık' : 'Kapalı'}</Chip>
        </View>
        <Dugme baslik="Kurulum sihirbazını yeniden aç" dolu={false} onPress={() => ayarYaz({ kurulumTamam: false })} />
      </Kart>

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
        <Bolum>Fotoğraf analizi (Claude)</Bolum>
        <Yazi soluk boy={13} stil={{ marginBottom: 10 }}>Beslenme → Ekle → Fotoğrafla kalori hesapla özelliği için kendi Anthropic API anahtarını gir. Anahtar yalnızca bu telefonda saklanır, yedeğe girmez ve sadece api.anthropic.com'a gönderilir. Her fotoğraf analizi API hesabından küçük bir ücret keser; anahtarını başkasıyla paylaşma.</Yazi>
        <TextInput
          value={anahtar}
          onChangeText={setAnahtar}
          placeholder="sk-ant-..."
          placeholderTextColor={t.soluk}
          secureTextEntry
          autoCapitalize="none"
          autoCorrect={false}
          style={{ minWidth: 0, backgroundColor: t.bos, color: t.yazi, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 10, fontSize: 15 }}
        />
        <View style={{ flexDirection: 'row', marginTop: 10 }}>
          <Dugme baslik="Kaydet" onPress={() => { ayarYaz({ apiAnahtar: anahtar.trim() }); setMesaj(anahtar.trim() ? 'API anahtarı kaydedildi.' : 'API anahtarı silindi.'); }} stil={{ flex: 1, marginRight: 8 }} />
          {data.settings.apiAnahtar ? <Dugme baslik="Sil" dolu={false} renk={t.tehlike} onPress={() => { setAnahtar(''); ayarYaz({ apiAnahtar: '' }); setMesaj('API anahtarı silindi.'); }} /> : null}
        </View>
        <Yazi soluk boy={12} stil={{ marginTop: 8 }}>{data.settings.apiAnahtar ? 'Durum: anahtar kayıtlı ✓' : 'Durum: anahtar yok. console.anthropic.com adresinden alabilirsin.'}</Yazi>
      </Kart>

      <SayiModal gorunur={bardakModal} baslik="Bardak boyutu" deger={data.settings.bardakMl || 250} birim="ml" onKapat={() => setBardakModal(false)} onKaydet={(v) => { ayarYaz({ bardakMl: Math.max(100, Math.min(1000, v)) }); setBardakModal(false); }} />
      <Dugme baslik="Tüm veriyi sil" dolu={false} renk={t.tehlike} onPress={hepsiniSil} />
      <Yazi soluk boy={12} stil={{ textAlign: 'center', marginTop: 16 }}>Sağlık Takip · sürüm 1.1.0</Yazi>
    </ScrollView>
  );
}
