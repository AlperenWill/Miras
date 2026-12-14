import { lazy, type ComponentType, type LazyExoticComponent } from 'react';
import type { MonumentData, MonumentSceneProps } from './types';
import anitkabir from './data/ankara-anitkabir.json';

/**
 * Anıt kaydı: yeni bir il/anıt eklemek için veri dosyasını ve sahne bileşenini buraya yazmak yeterli.
 * Sahneler lazy() ile ayrı paketlere bölünür; yalnızca etkinleştirilen anıtın kodu indirilir.
 */
const AnitkabirScene = lazy(() => import('./anitkabir/AnitkabirScene'));

export const MONUMENTS: Record<string, { data: MonumentData; Scene: LazyExoticComponent<ComponentType<MonumentSceneProps>>; vr?: boolean }> = {
  'ankara-anitkabir': { data: anitkabir as MonumentData, Scene: AnitkabirScene },
  /** Aynı sahne + WebXR katmanı (public/miras-vr). Normal sürüm etkilenmez. */
  'ankara-anitkabir-vr': { data: anitkabir as MonumentData, Scene: AnitkabirScene, vr: true },
};
