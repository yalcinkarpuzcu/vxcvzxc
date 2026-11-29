// Yemek fotoğrafından kalori ve makro tahmini (Claude API).
// Uygulama React Native'de çalıştığı için resmi SDK yerine doğrudan HTTP kullanılır.
// Anahtar kullanıcının kendi telefonunda saklanır; yalnızca api.anthropic.com'a gönderilir.

const URL = 'https://api.anthropic.com/v1/messages';
const MODEL = 'claude-opus-5-5';

const SISTEM = `Sen bir beslenme asistanısın. Kullanıcı bir yemek fotoğrafı gönderir.
Fotoğraftaki her yemek kalemini ayrı ayrı belirle, porsiyonu fotoğraftan tahmin et ve kalori ile makroları hesapla.
Yalnızca geçerli JSON döndür, başka metin yazma. Biçim:
{"kalemler":[{"ad":"Türkçe ad","gram":sayı,"kcal":sayı,"protein":sayı,"karb":sayı,"yag":sayı}],"guven":"dusuk"|"orta"|"yuksek","aciklama":"tek cümle: neye göre tahmin ettin, neyi göremedin (sos, yağ vb.)"}
Kurallar: sayılar gram ve kcal cinsinden olsun, protein/karb/yag gram cinsinden olsun. Göremediğin ya da emin olmadığın şeyi uydurma, güveni düşük işaretle. Fotoğrafta yemek yoksa kalemler boş dizi olsun.`;

function jsonAyikla(metin) {
  let t = String(metin || '').trim();
  const a = t.indexOf('{');
  const b = t.lastIndexOf('}');
  if (a === -1 || b === -1) throw new Error('Yanıt okunamadı');
  t = t.slice(a, b + 1);
  return JSON.parse(t);
}

const sayi = (x) => {
  const v = Number(x);
  return isFinite(v) && v >= 0 ? Math.round(v * 10) / 10 : 0;
};

export function temizle(p) {
  const kalemler = (Array.isArray(p.kalemler) ? p.kalemler : []).map((k) => ({
    ad: String(k.ad || 'Yemek').slice(0, 60),
    gram: sayi(k.gram),
    kcal: Math.round(sayi(k.kcal)),
    protein: sayi(k.protein),
    karb: sayi(k.karb),
    yag: sayi(k.yag),
  }));
  const guven = ['dusuk', 'orta', 'yuksek'].includes(p.guven) ? p.guven : 'orta';
  return { kalemler, guven, aciklama: String(p.aciklama || '') };
}

async function istek(govde, anahtar, beta) {
  const basliklar = { 'content-type': 'application/json', 'x-api-key': anahtar, 'anthropic-version': '2023-06-01' };
  if (beta) basliklar['anthropic-beta'] = 'server-side-fallback-2026-07-01';
  return fetch(URL, { method: 'POST', headers: basliklar, body: JSON.stringify(govde) });
}

export async function fotoAnaliz(base64, mime, anahtar, not) {
  if (!anahtar) throw new Error('API anahtarı yok. Ayarlar → Fotoğraf analizi bölümünden ekle.');
  const govde = {
    model: MODEL,
    max_tokens: 2000,
    output_config: { effort: 'low' },
    system: SISTEM,
    messages: [
      {
        role: 'user',
        content: [
          { type: 'image', source: { type: 'base64', media_type: mime || 'image/jpeg', data: base64 } },
          { type: 'text', text: not ? `Not: ${not}\nBu yemeğin kalori ve makrolarını tahmin et.` : 'Bu yemeğin kalori ve makrolarını tahmin et.' },
        ],
      },
    ],
  };

  let yanit;
  try {
    // Güvenlik sınıflandırıcısı reddederse sunucu tarafında yedek modele geçer
    yanit = await istek({ ...govde, fallbacks: 'default' }, anahtar, true);
    if (yanit.status === 400) yanit = await istek(govde, anahtar, false); // beta kabul edilmezse sade istek
  } catch (e) {
    throw new Error('İnternete bağlanılamadı. Bağlantını kontrol edip tekrar dene.');
  }

  if (!yanit.ok) {
    if (yanit.status === 401) throw new Error('API anahtarı geçersiz. Ayarlar\'dan kontrol et.');
    if (yanit.status === 403) throw new Error('Bu anahtarın erişim izni yok.');
    if (yanit.status === 429) throw new Error('Çok fazla istek ya da kota doldu. Biraz sonra tekrar dene.');
    let detay = '';
    try {
      const j = await yanit.json();
      detay = j && j.error && j.error.message ? ` (${j.error.message})` : '';
    } catch (e) {}
    throw new Error(`Analiz başarısız, kod ${yanit.status}${detay}`);
  }

  const j = await yanit.json();
  if (j.stop_reason === 'refusal') throw new Error('Model bu fotoğrafı analiz etmeyi reddetti. Başka bir fotoğraf dene ya da elle gir.');
  const metin = (j.content || []).filter((b) => b.type === 'text').map((b) => b.text).join('\n');
  try {
    return temizle(jsonAyikla(metin));
  } catch (e) {
    throw new Error('Yanıt anlaşılamadı. Tekrar dene ya da elle gir.');
  }
}
