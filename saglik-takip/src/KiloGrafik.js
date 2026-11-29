import React, { useState } from 'react';
import { View } from 'react-native';
import Svg, { Polyline, Circle, Line, Text as SvgText } from 'react-native-svg';
import { useTema } from './theme';
import { gunFarki, kisaTarih } from './dates';

// noktalar/trend: [{ gun, kg }] tarih sıralı. Noktalar = günlük ölçüm, çizgi = 7 günlük ortalama.
export default function KiloGrafik({ noktalar, trend, hedef, yukseklik = 210 }) {
  const t = useTema();
  const [w, setW] = useState(0);
  const SOL = 40;
  const SAG = 10;
  const UST = 12;
  const ALT = 24;

  let icerik = null;
  if (w && noktalar.length) {
    const ilk = noktalar[0].gun;
    const son = noktalar[noktalar.length - 1].gun;
    const span = Math.max(1, gunFarki(ilk, son));
    const degerler = noktalar.map((n) => n.kg).concat(trend.map((n) => n.kg));
    if (hedef) degerler.push(hedef);
    let lo = Math.min(...degerler) - 0.5;
    let hi = Math.max(...degerler) + 0.5;
    if (hi - lo < 2) {
      const m = (hi + lo) / 2;
      lo = m - 1;
      hi = m + 1;
    }
    const pw = w - SOL - SAG;
    const ph = yukseklik - UST - ALT;
    const X = (g) => SOL + (gunFarki(ilk, g) / span) * pw;
    const Y = (kg) => UST + (1 - (kg - lo) / (hi - lo)) * ph;
    const ticks = [lo, (lo + hi) / 2, hi];
    const pts = trend.map((n) => `${X(n.gun)},${Y(n.kg)}`).join(' ');

    icerik = (
      <Svg width={w} height={yukseklik}>
        {ticks.map((v, i) => (
          <React.Fragment key={i}>
            <Line x1={SOL} x2={w - SAG} y1={Y(v)} y2={Y(v)} stroke={t.cizgi} strokeWidth={1} />
            <SvgText x={SOL - 6} y={Y(v) + 4} fontSize={10} fill={t.soluk} textAnchor="end">
              {v.toFixed(1)}
            </SvgText>
          </React.Fragment>
        ))}
        {hedef ? (
          <Line x1={SOL} x2={w - SAG} y1={Y(hedef)} y2={Y(hedef)} stroke={t.ana} strokeWidth={1.5} strokeDasharray="5,4" />
        ) : null}
        {noktalar.map((n) => (
          <Circle key={n.gun} cx={X(n.gun)} cy={Y(n.kg)} r={3} fill={t.soluk} fillOpacity={0.55} />
        ))}
        {trend.length > 1 ? <Polyline points={pts} fill="none" stroke={t.ana} strokeWidth={3} strokeLinejoin="round" strokeLinecap="round" /> : null}
        <SvgText x={SOL} y={yukseklik - 6} fontSize={10} fill={t.soluk} textAnchor="start">
          {kisaTarih(ilk)}
        </SvgText>
        <SvgText x={w - SAG} y={yukseklik - 6} fontSize={10} fill={t.soluk} textAnchor="end">
          {kisaTarih(son)}
        </SvgText>
      </Svg>
    );
  }

  return (
    <View onLayout={(e) => setW(e.nativeEvent.layout.width)} style={{ height: yukseklik }}>
      {icerik}
    </View>
  );
}
