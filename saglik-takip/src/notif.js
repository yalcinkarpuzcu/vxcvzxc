import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

const KANAL = 'aliskanlik';

async function kanalVeIzin() {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(KANAL, {
      name: 'Alışkanlık hatırlatıcıları',
      importance: Notifications.AndroidImportance.HIGH,
    });
  }
  let izin = await Notifications.getPermissionsAsync();
  if (!izin.granted) izin = await Notifications.requestPermissionsAsync();
  return izin.granted;
}

export async function izinIste() {
  try {
    return await kanalVeIzin();
  } catch (e) {
    return false;
  }
}

// Tüm hatırlatıcıları baştan kurar. Dönüş: kurulan bildirim sayısı (izin yoksa -1).
export async function hatirlaticilariPlanla(habits) {
  try {
    const istenen = habits.filter((h) => h.hatirlatici);
    await Notifications.cancelAllScheduledNotificationsAsync();
    if (!istenen.length) return 0;
    if (!(await kanalVeIzin())) return -1;
    let adet = 0;
    for (const h of istenen) {
      const [saat, dakika] = h.hatirlatici.split(':').map(Number);
      const content = { title: `${h.ikon} ${h.ad}`, body: 'Bugün için işaretlemeyi unutma.' };
      if (h.tur === 'gunler') {
        for (const gun of h.gunler || []) {
          // Pazartesi=0 ... Pazar=6  →  Expo: Pazar=1, Pazartesi=2 ... Cumartesi=7
          const weekday = ((gun + 1) % 7) + 1;
          await Notifications.scheduleNotificationAsync({
            content,
            trigger: { type: Notifications.SchedulableTriggerInputTypes.WEEKLY, weekday, hour: saat, minute: dakika, channelId: KANAL },
          });
          adet++;
        }
      } else {
        await Notifications.scheduleNotificationAsync({
          content,
          trigger: { type: Notifications.SchedulableTriggerInputTypes.DAILY, hour: saat, minute: dakika, channelId: KANAL },
        });
        adet++;
      }
    }
    return adet;
  } catch (e) {
    return 0;
  }
}

export async function testBildirimi() {
  if (!(await kanalVeIzin())) return false;
  await Notifications.scheduleNotificationAsync({
    content: { title: '✅ Test bildirimi', body: 'Hatırlatıcılar çalışıyor.' },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds: 3, channelId: KANAL },
  });
  return true;
}
