import React from 'react';
import { View, Text } from 'react-native';
import { useVeri } from '../store';
import { useTema } from '../theme';
import { Kart, Yazi, Bar } from '../ui';
import { gunAnahtar, kisaTarih } from '../dates';
import { haftalikOzet } from '../ozet';
import { korelasyonlar } from '../korelasyon';

const virgul = (x, n = 1) => String(Math.round(x * 10 ** n) / 10 ** n).replace('.', ',');

// "geçen haftaya göre" küçük karşılaştırma etiketi
function Delta({ fark, birim, yuksekIyi = true, n = 0 }) {
  const t = useTema();
  if (fark == null || Math.abs(fark) < (n ? 0.05 : 0.5)) return <Yazi soluk boy={12}>geçen haftayla aynı</Yazi>;
  const iyi = yuksekIyi ? fark > 0 : fark < 0;
  return (
    <Yazi boy={12} kalin renk={iyi ? t.ana : t.tehlike}>{`${fark > 0 ? '↑' : '↓'} ${virgul(Math.abs(fark), n)} ${birim} geçen haftaya göre`}</Yazi>
  );
}

function Kutu({ ik, baslik, deger, alt, children }) {
  return (
    <Kart>
      <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 6 }}>
        <Text style={{ fontSize: 18, marginRight: 8 }}>{ik}</Text>
        <Yazi soluk boy={13} kalin>{baslik}</Yazi>
      </View>
      <Yazi kalin boy={26}>{deger}</Yazi>
      {alt}
      {children}
    </Kart>
  );
}

export default function Ozet() {
  const t = useTema();
  const { data } = useVeri();
  const bugun = gunAnahtar();
  const o = haftalikOzet(data, bugun);
  const k = korelasyonlar(data, bugun);
  const fark = (x, y) => (x != null && y != null ? x - y : null);
  const uykuYaz = (dk) => (dk != null ? `${Math.floor(dk / 60)} sa ${Math.round(dk % 60)} dk` : '–');
  const bos = !data.habits.length && !data.antrenman.seanslar.length && !Object.keys(data.weights).length;

  return (
    <View>
      <Yazi soluk boy={13} stil={{ marginBottom: 10 }}>{`Bu hafta · ${kisaTarih(o.hb)} → bugün`}</Yazi>

      {bos ? <Kart><Yazi soluk>Alışkanlık, kilo ya da antrenman kaydettikçe haftalık özetin burada oluşur.</Yazi></Kart> : null}

      {o.uyum.plan > 0 ? (
        <Kutu ik="✅" baslik="Alışkanlıklara uyum" deger={`%${o.uyum.bu}`} alt={<Delta fark={fark(o.uyum.bu, o.uyum.gecen)} birim="puan" />}>
          <View style={{ marginTop: 10 }}>
            <Bar oran={o.uyum.bu / 100} />
          </View>
          <Yazi soluk boy={13} stil={{ marginTop: 8 }}>{`${o.uyum.yap} hedefe uydun, ${o.uyum.kacirilan} hedefi kaçırdın.`}</Yazi>
          {o.enIyiGun ? <Yazi soluk boy={13}>{`En iyi günün ${o.enIyiGun.gun} (%${o.enIyiGun.oran}).`}</Yazi> : null}
          {o.enZayif && o.enZayif.oran < 100 ? <Yazi soluk boy={13}>{`En çok zorlandığın: ${o.enZayif.h.ikon} ${o.enZayif.h.ad} (%${o.enZayif.oran}).`}</Yazi> : null}
          {o.enIyi && o.enIyi.oran === 100 ? <Yazi soluk boy={13}>{`Tam tutturdukların: ${o.enIyi.h.ikon} ${o.enIyi.h.ad}.`}</Yazi> : null}
        </Kutu>
      ) : null}

      <Kutu ik="🏋️" baslik="Hareket" deger={`${o.antrenman.dk} dk`} alt={<Delta fark={o.antrenman.dk - o.antrenman.gecenDk} birim="dk" />}>
        <Yazi soluk boy={13} stil={{ marginTop: 6 }}>{`${o.antrenman.gun} gün antrenman · WHO hedefi haftada 150 dk`}</Yazi>
        <View style={{ marginTop: 8 }}>
          <Bar oran={o.antrenman.dk / 150} />
        </View>
      </Kutu>

      {o.kilo.son != null ? (
        <Kutu ik="⚖️" baslik="Kilo (7 günlük trend)" deger={`${virgul(o.kilo.son)} kg`} alt={o.kilo.degisim != null ? <Yazi boy={12} kalin renk={t.soluk}>{`${o.kilo.degisim > 0 ? '+' : ''}${virgul(o.kilo.degisim)} kg geçen haftaya göre`}</Yazi> : null} />
      ) : null}

      {o.uyku.bu != null || o.adim.bu != null || o.rhr.bu != null ? (
        <Kart>
          <Yazi kalin boy={15} stil={{ marginBottom: 8 }}>⌚ Saat verisi (günlük ortalama)</Yazi>
          {o.uyku.bu != null ? (
            <View style={{ marginBottom: 8 }}>
              <Yazi boy={14}>{`Uyku: ${uykuYaz(o.uyku.bu)}`}</Yazi>
              <Delta fark={fark(o.uyku.bu, o.uyku.gecen)} birim="dk" />
            </View>
          ) : null}
          {o.adim.bu != null ? (
            <View style={{ marginBottom: 8 }}>
              <Yazi boy={14}>{`Adım: ${Math.round(o.adim.bu).toLocaleString('tr-TR')}`}</Yazi>
              <Delta fark={fark(o.adim.bu, o.adim.gecen)} birim="adım" />
            </View>
          ) : null}
          {o.rhr.bu != null ? (
            <View>
              <Yazi boy={14}>{`Dinlenik nabız: ${Math.round(o.rhr.bu)} atım/dk`}</Yazi>
              <Delta fark={fark(o.rhr.bu, o.rhr.gecen)} birim="atım/dk" yuksekIyi={false} />
            </View>
          ) : null}
        </Kart>
      ) : null}

      {o.beslenme.gun ? (
        <Kutu ik="🍽️" baslik="Beslenme" deger={`${o.beslenme.ortKcal} kcal/gün`} alt={<Yazi soluk boy={12}>{`${o.beslenme.gun} günün kaydından ortalama${o.beslenme.ortSu != null ? ` · su ${virgul(o.beslenme.ortSu)} bardak/gün` : ''}`}</Yazi>} />
      ) : null}

      <Kart>
        <Yazi kalin boy={15} stil={{ marginBottom: 8 }}>🔎 Verinden çıkanlar</Yazi>
        {k.liste.length ? (
          k.liste.map((x) => (
            <View key={x.id} style={{ marginBottom: 10 }}>
              <Yazi boy={13} kalin>{`${x.ik} ${x.baslik}`}</Yazi>
              <Yazi boy={14}>{x.metin}</Yazi>
            </View>
          ))
        ) : (
          <Yazi soluk boy={13}>{k.yeterli ? 'Belirgin bir ilişki bulunamadı; kayıt tuttukça burası dolar.' : 'Yeterli veri yok. En az 2 hafta alışkanlık ve (varsa) saat verisi biriktiğinde uyku, nabız, hareket ve günlere dair ilişkiler burada çıkar.'}</Yazi>
        )}
        <Yazi soluk boy={11}>İlişkiler yalnızca birlikte görülen eğilimlerdir; birinin diğerine neden olduğunu kanıtlamaz.</Yazi>
      </Kart>
    </View>
  );
}
