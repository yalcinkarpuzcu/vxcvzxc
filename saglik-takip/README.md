# Sağlık Takip (Android)

Kişisel alışkanlık, kilo, egzersiz, beslenme ve akıllı saat takip uygulaması (Expo / React Native). Veri telefonda saklanır; hesap ve sunucu yoktur.

## Özellikler (sürüm 1.2)

- **Bugün**: tek dokunuşla alışkanlık işaretleme, sayısal alışkanlıklarda elle sayı girişi, hazırlık skoru, adım/su/kalori özeti, bugünkü kilo
- **Alışkanlıklar**: her gün / haftada N gün / belirli günler, miktar hedefi, hatırlatıcı, izinli gün, seri, ısı haritası
- **İstatistik**: gün gün, hafta hafta, ay ay hedefe uyum; kaç hedefe uyuldu, kaçı kaçırıldı; alışkanlık bazında döküm
- **Otomatik alışkanlık**: adım, uyku ve antrenman saat verisinden kendiliğinden işaretlenir
- **Antrenman**: sana göre **program oluşturma sihirbazı** (hedef, gün sayısı, seviye, salon/ev, yaş), haftalık plan, hazır programlar, set/tekrar/ağırlık kaydı, geçen sefer değerleri, ağırlık artışı önerisi, dinlenme sayacı, rekorlar, kardiyo, haftalık 150 dk hedefi
- **Beslenme**: **haftalık öğün planı** (otomatik planlama, "yedim" ile günlük kayda geçirme, alışveriş listesi), öğünler, su sayacı, kalori ve makro hedefi, kayıtlı yemekler, **fotoğraftan kalori tahmini** (Claude API, kendi anahtarınla)
- **Vücut**: kilo + 7 günlük trend + tahmini varış tarihi; **Saat** (Health Connect: adım, uyku, nabız, SpO2, antrenman); **Analiz** (yaş, boy, cinsiyet, aktiviteye göre BMI, kalori, makro, su, uyku, adım, nabız bölgeleri)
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
