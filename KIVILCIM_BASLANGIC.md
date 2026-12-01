# Kıvılcım: Başlangıç Dosyası

Bu dosya, Kıvılcım uygulamasını yeni bir Claude Code sohbetinde başlatmak için hazırlandı. Önce aşağıdaki mesajı yeni sohbete yapıştır. Ayrıntıların tamamı bu dosyanın devamında.

## Yeni sohbete yapıştırılacak mesaj

```
Kıvılcım adında bir Android uygulaması yapacağız: Sağlık Takip'in tamamı + arkadaş grupları.

Önce bu depodaki ccr-fce850f3-zkdpiq dalını çek ve kökteki KIVILCIM_BASLANGIC.md dosyasını baştan sona oku. Bütün kararlar, kapsam ve teknik notlar orada. Uygulama, aynı daldaki saglik-takip klasörünün üstüne kurulacak.

Tasarım (14 ekran, Artifact tool ile oku): https://claude.ai/artifact/X9Qoeo8zbohsySftqapmmB
Uygulamayı anlatan metin: https://claude.ai/artifact/UZPZiFLE75C92Vus4wDn9Y

Supabase'te hangi projenin kullanılacağını ben söyleyeceğim; söyleyene kadar hiçbir projeye dokunma. Bitince APK'yı bana gönder.
```

## Kesinleşen kararlar

| Konu | Karar |
| --- | --- |
| Uygulama adı | **Kıvılcım** (Play Store ve marka tescili kontrolü mağazaya çıkmadan önce yapılacak) |
| Simge | İlk sürümde mevcut **karpuz simgesi** korunacak; kıvılcım logosuna sonraki bir sürümde geçilecek |
| Paket kimliği | `com.yalcin.saglik.takip` korunacak; telefondaki Sağlık Takip'in üstüne güncelleme olarak kurulacak, kişisel veriler yerinde kalacak |
| EAS | Aynı proje (`owner: yalcink`, projectId `bd66964f-5d56-4118-906d-6c225a8dacd6`) ve aynı imza anahtarı kullanılacak. Anahtar değişirse güncelleme kurulamaz |
| Platform | Yalnızca Android, APK olarak (`eas build --profile apk`) |
| Dil | Türkçe |
| Sekmeler | Bugün, Gruplar, Antrenman, Beslenme, Sağlık. Profil ve ayarlar sağ üstteki avatardan açılır |
| Hesap | Yalnızca Gruplar için gerekir; geri kalan her şey hesapsız çalışır |
| Giriş | Kullanıcı adı + şifre. Kayıtta e-posta da alınır |
| Şifre sıfırlama | E-postayla. Web alan adı olmadığı için bağlantı yerine e-postaya gelen kodla sıfırlama tercih edilmeli |
| Bildirimler | Hedef hatırlatıcıları ve haftalık özet (cihazda, mevcut) + grup bildirimleri: dürtme, yeni üye, meydan okuma başlangıcı ve bitişi (Expo push + Firebase Cloud Messaging) |
| Arka uç | Supabase: Postgres + satır düzeyi güvenlik (RLS) + Edge Functions + Realtime |
| Web paneli, alan adı, Vercel | Yok, gerek yok |

## Veri kuralı (en önemli kısıt)

- Kilo, nabız, uyku, SpO2, adım, yemek kayıtları, kalori, antrenman setleri ve paylaşılmamış kişisel hedefler **telefondan çıkmaz.**
- Sunucuya yalnızca şunlar gider: kullanıcı adı, görünen ad, e-posta, grup üyelikleri ve rolleri, grup hedefleri, grup hedeflerindeki günlük **yaptı / yapmadı / izinli** işareti, tepkiler, dürtmeler, yorumlar, cihaz bildirim jetonu.
- Miktar gitmez: "8 bardak su" hedefinde grup yalnızca tamamlandığını görür.
- Tek istisna fotoğraftan kalori: fotoğraf, kullanıcının kendi API anahtarıyla yapay zekâ servisine gönderilir (mevcut özellik, isteğe bağlı).

## Kapsam

### Sağlık Takip'ten gelen kişisel kısım (mevcut, korunacak)

- Alışkanlıklar: her gün / haftada N gün / belirli günler, evet-hayır ya da miktarlı, seri, izinli gün, geri al, gün-hafta-ay istatistiği, saatten otomatik doldurma.
- Antrenman: profile göre program oluşturma, haftalık plan, set kaydı, dinlenme sayacı, rekorlar, hareket tarifleri, kardiyo, yarım kalan seansı sürdürme.
- Beslenme: haftalık öğün planı, öğün değiştirme, alışveriş listesi, günlük kayıt, su sayacı, kalori ve makro hedefi, fotoğraftan kalori.
- Sağlık: haftalık özet, korelasyonlar, kilo ve 7 günlük trend, Health Connect'ten adım, uyku, nabız, SpO2, yaşa ve hedefe göre analiz, öneriyi alışkanlığa çevirme, hazırlık seviyesi.
- Kurulum sihirbazı, ayarlar, yedek alma ve geri yükleme.

### Yeni: Gruplar

- Grup kurma, davet koduyla katılma.
- Ortak hedef ve süreli meydan okuma.
- Grubun bugünkü durumu: kim yaptı, kim yapmadı, kim izinli.
- Akış: tamamlananlar, tepkiler, yorumlar.
- Dürtme, grup serisi, haftalık grup özeti.
- Roller: **Kurucu, Yönetici, Üye.**
  - Yönetici üye ekleyip çıkarabilir, hedef düzenleyebilir.
  - Kurucu grubu başka bir üyeye devredebilir.
  - Yöneticiler başkasının işaretini değiştiremez, sağlık verisini göremez.
- Kişisel hedefi seçilen gruplarla paylaşma: varsayılan gizli; paylaşılan hedef grupta "Kişisel" etiketiyle görünür, grup serisine sayılmaz.
- Grup serisine yalnızca ortak grup hedefleri sayılır.

### Yeni: Hesap ve güvenlik

- Kayıt, giriş, çıkış, e-postayla şifre sıfırlama.
- Profil ve gizlilik ayarları.
- Engelleme ve şikayet.
- Hesabı silme: sunucudaki tüm veriler silinir.
- Kullanım Koşulları ve Gizlilik Politikası bağlantıları (metinler sonra yazılacak).

## Kullanıcıdan beklenenler

1. **Supabase projesi seçimi** (cevap gelene kadar hiçbir projeye dokunma):
   - Duraklatılmış proje `jjwultoqdrscmrsqxsiz`'i geri yüklemek (önerilen). Geri yüklenirse önce içindeki mevcut tabloları ve verileri incele, var olan veriyi değiştirme.
   - Carpuse organizasyonunda yeni proje açmak (ücret çıkabilir).
   - Carpuse'taki mevcut bir projeyi kullanmak (önerilmez, veriler karışır).
2. **Firebase projesi** (grup bildirimleri için): Kullanıcı kendi Google hesabıyla açar; sohbet adım adım tarif eder. Gerekenler: Android uygulaması olarak `com.yalcin.saglik.takip` kaydı, `google-services.json` dosyası ve Expo'ya yüklenecek FCM servis hesabı anahtarı. Anahtarı sohbete yapıştırmasını isteme; dosya olarak projeye eklenir ya da Expo panelinden yüklenir.

## Teknik notlar (önceki çalışmadan)

- Yapı: Expo SDK 58, React Native 0.88, React 19, JavaScript (TypeScript yok). Kişisel veri AsyncStorage'da tek anahtarda: `saglik_takip_v1` (`src/store.js`).
- Önemli kütüphaneler: expo-notifications, react-native-svg, react-native-safe-area-context, expo-image-picker, react-native-health-connect 4.1.3.
- `expo-build-properties` içinde yalnızca `minSdkVersion: 26` olmalı. `compileSdkVersion` sabitlemek Gradle derlemesini bozmuştu.
- Testler: `npm test` (esbuild ile paketlenen node testleri, `tests/*.test.mjs`), eslint ile tanımsız değişken kontrolü.
- Görsel kontrol: react-native-web ile web dışa aktarımı + Playwright ekran görüntüsü. Her dışa aktarımdan sonra yerel http sunucusunu yeniden başlat; yoksa boş sayfa gelir. `Alert` web'de çalışmaz.
- Bildirim izni açılışta istenmemeli; izin yalnızca kullanıcı bir hatırlatıcı açtığında istenir.
- Supabase MCP ile auth ayarları değiştirilemeyebilir. E-posta onayı ve şifre sıfırlama e-posta şablonu için panelden ayar gerekirse kullanıcıya hangi ekranda neyi değiştireceğini tarif et. Varsayılan e-posta göndericisinin saatlik gönderim sınırı düşüktür; küçük gruplar için yeterli olabilir.
- Her tabloda RLS açık olmalı. RLS kurallarını SQL testleriyle doğrula: üye olmayan grup verisini göremez, yönetici başkasının işaretini değiştiremez.
- Gizli anahtar (service role, FCM anahtarı) uygulama koduna ya da depoya girmemeli.

## Teslim

- Çalışan APK, kullanıcıya dosya olarak gönderilir (+ EAS bağlantısı).
- Kod aynı depoya, sohbetin kendi geliştirme dalına commit edilip gönderilir. Büyük APK dosyasını gerekmedikçe depoya ekleme.
