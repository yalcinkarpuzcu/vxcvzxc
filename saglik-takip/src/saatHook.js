import { useCallback, useState } from 'react';
import { useVeri } from './store';
import { baglan, senkronla } from './saat';

// Health Connect bağlantısı ve senkron; Vücut → Saat ekranı ile uygulama açılışı bunu kullanır.
export function useSaat() {
  const { data, saatYaz, saatBaglantiYaz, otomatikUygula } = useVeri();
  const [calisiyor, setCalisiyor] = useState(false);
  const [mesaj, setMesaj] = useState('');

  const senk = useCallback(
    async (sessiz) => {
      setCalisiyor(true);
      if (!sessiz) setMesaj('');
      try {
        const r = await senkronla(30);
        saatYaz(r.gunler, new Date().toISOString(), r.agirlik);
        otomatikUygula();
        const gun = Object.keys(r.gunler).length;
        if (!sessiz) {
          setMesaj(
            gun
              ? `Senkron tamam: ${gun} günün verisi alındı.` + (r.hatalar.length ? ` Okunamayanlar: ${r.hatalar.join(', ')}.` : '')
              : 'Veri bulunamadı. Mi Fitness\'ın Health Connect\'e veri yazdığından emin ol (Mi Fitness → Profil → Bağlı hizmetler).'
          );
        }
      } catch (e) {
        if (!sessiz) setMesaj('Senkron başarısız: ' + (e && e.message ? e.message : 'bilinmeyen hata'));
      }
      setCalisiyor(false);
    },
    [saatYaz, otomatikUygula]
  );

  const bagla = useCallback(async () => {
    setCalisiyor(true);
    setMesaj('');
    const r = await baglan();
    if (r.ok) {
      saatBaglantiYaz(true);
      setCalisiyor(false);
      await senk(false);
    } else {
      setMesaj(r.hata || 'Bağlanılamadı.');
      setCalisiyor(false);
    }
  }, [saatBaglantiYaz, senk]);

  return { bagli: data.saat.bagli, sonSenk: data.saat.sonSenk, calisiyor, mesaj, senk, bagla };
}
