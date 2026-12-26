import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { GorusDaveti } from '../components/GorusDaveti';
import { KayitDaveti } from '../components/KayitDaveti';
import { oyunOku, oyunSil } from '../lib/sonOyun';

/**
 * Ana harita: mevcut 3D Anadolu Mirası haritası (/3d/) sayfaya gömülür.
 * 3D harita ayrı bir giriş noktasıdır (kendi CSS'i ve WebGL sahnesi), bu yüzden iframe ile
 * yalıtılır; sidebar ve Keşif Asistanı çevresinde çalışmaya devam eder.
 *
 * Adres eşlemesi: /harita?bolge=karadeniz&il=rize gibi bir adres iframe'e aktarılır ve harita
 * o bölgede açılır; haritada seçim değiştikçe iframe yeni sorguyu bildirir, bu sayfanın adresi
 * de güncellenir (QR kodları bu adreslerden üretilir).
 */
export default function MapPage() {
  const { pathname, search } = useLocation();
  const navigate = useNavigate();
  // iframe adresi yalnızca ilk açılışta sorguyu alır; sonraki değişiklikler iframe'den gelir.
  const [src] = useState(() => `${import.meta.env.BASE_URL}3d/${search}`);

  const [oyundan] = useState(oyunOku);   // oyundan dönüldüyse görüş daveti bir kez çıkar
  useEffect(oyunSil, []);

  useEffect(() => {
    const onMsg = (e: MessageEvent) => {
      if (e.origin !== location.origin) return;
      const d = e.data as { type?: string; search?: unknown };
      if (d?.type !== 'miras:harita-adres' || typeof d.search !== 'string') return;
      if (d.search !== location.search) navigate({ pathname, search: d.search }, { replace: true });
    };
    window.addEventListener('message', onMsg);
    return () => window.removeEventListener('message', onMsg);
  }, [navigate, pathname]);

  return (
    <div className="flex h-[calc(100dvh-3.5rem)] w-full flex-col bg-[#f7f5f1] lg:h-[100dvh]">
      {oyundan && <GorusDaveti adres={oyundan} className="my-2 w-[calc(100%-1rem)] shrink-0" />}
      {!oyundan && <KayitDaveti />}
      <iframe
        src={src}
        title="Miras."
        className="block min-h-0 w-full flex-1 border-0"
        allow="fullscreen; autoplay"
        allowFullScreen
      />
    </div>
  );
}
