# Sağlık Takip (Android)

Kişisel alışkanlık ve kilo takip uygulaması (Expo / React Native). Tüm veri telefonda saklanır; hesap ve sunucu yoktur.

Bu sürüm proje dokümanındaki **Aşama 1 ve 2**'dir:

- **Bugün** ekranı: alışkanlıkları tek dokunuşla işaretle, günlük ilerleme, bugünkü kilo girişi
- **Alışkanlıklar**: her gün / haftada N gün / belirli günler, sayısal hedef (8 bardak su), renk ve ikon, her alışkanlığa ayrı hatırlatıcı saati
- **Seri sayacı**: izinli gün seriyi bozmaz; "haftada N" alışkanlıklarda hafta bazında seri
- **Geçmiş**: ısı haritası, geçmiş güne dokunarak işaretleme
- **Vücut**: günlük kilo, 7 günlük ortalama trend çizgisi, hedef kilo ve tahmini varış tarihi
- **Ayarlar**: yedek alma / yedekten yükleme (JSON), test bildirimi

Sonraki aşamalar: saat verisi (Health Connect), egzersiz, beslenme ve fotoğrafla kalori tahmini, Hazırlık Skoru.

## Geliştirme
```
npm install
npx expo start      # Expo Go ile dene
```

## APK üretme
```
npx eas-cli@latest login
npx eas-cli@latest build -p android --profile apk
```
