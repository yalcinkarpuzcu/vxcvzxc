# Sağlık Takip (Android)

Kişisel alışkanlık, kilo, egzersiz, beslenme ve akıllı saat takip uygulaması (Expo / React Native). Veri telefonda saklanır; hesap ve sunucu yoktur.

## Özellikler (sürüm 1.3)

- **İlk açılış sihirbazı**: profil, kilo ve hedef, önerilen alışkanlıklar, saat bağlantısı
- **Bugün**: alışkanlıklar en üstte, görünür "⋯" menüsü (izinli gün, hedefi tamamla, düzenle), "Geri al", kompakt durum çubuğu (hazırlık seviyesi, adım, su, kalori), tek "Sıradaki" kartı (öğün + antrenman)
- **Alışkanlıklar**: her gün / haftada N gün / belirli günler, miktar hedefi, hatırlatıcı, izinli gün, seri, ısı haritası
- **İstatistik**: gün gün, hafta hafta, ay ay hedefe uyum; kaç hedefe uyuldu, kaçı kaçırıldı; alışkanlık bazında döküm
- **Otomatik alışkanlık**: adım, uyku ve antrenman saat verisinden kendiliğinden işaretlenir
- **Antrenman**: sana göre **program oluşturma sihirbazı** (hedef, gün sayısı, seviye, salon/ev, yaş), haftalık plan, hazır programlar, set/tekrar/ağırlık kaydı, geçen sefer değerleri, ağırlık artışı önerisi, dinlenme sayacı, rekorlar, kardiyo, hareket tarifleri ("Nasıl yapılır?"), yarım kalan antrenmanı geri yükleme, dinlenme bitince bildirim, kaçırılan antrenmanı "Bugün yap", haftalık 150 dk hedefi
- **Beslenme**: **haftalık öğün planı** (otomatik planlama, sevmediğin yemekleri eleme, porsiyon değiştirme, 🔄 başka öner, "yedim" ile günlük kayda geçirme, kategorili gram/adet alışveriş listesi), öğünler, su sayacı, kalori ve makro hedefi, kayıtlı yemekler, **fotoğraftan kalori tahmini** (Claude API, kendi anahtarınla)
- **Sağlık**: **haftalık özet** (geçen haftayla karşılaştırma) ve **korelasyonlar** (uyku, nabız, hareket, haftanın günleri); kilo + 7 günlük trend + tahmini varış tarihi; **Saat** (Health Connect: adım, uyku, nabız, SpO2, antrenman); **Analiz** (yaş, boy, cinsiyet, aktiviteye göre BMI, kalori, makro, su, uyku, adım, nabız bölgeleri; her öneri için "alışkanlık yap" düğmesi)
- **Ayarlar**: yedek al / yükle (JSON), test bildirimi, API anahtarı

## Saat verisi
Redmi Watch → Mi Fitness → Health Connect → bu uygulama. Mi Fitness'ta Health Connect bağlantısını açın, sonra Vücut → Saat → "Health Connect'e bağlan".

## Geliştirme
```
npm install
npx expo start      # Expo Go yeterli değil: Health Connect ve kamera için özel derleme gerekir
```

## APK üretme
```
npx eas-cli@latest login
npx eas-cli@latest build -p android --profile apk
```

## Test
```
npm test    # seri, istatistik, analiz, program/plan üreticileri, özet ve korelasyonlar
```
