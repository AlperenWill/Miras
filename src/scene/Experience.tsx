import { Suspense, lazy } from 'react';
import { useStore } from '../state/store';
import { CameraRig } from './CameraRig';
import { TurkeyMap } from './TurkeyMap';
import { SiteMarkers } from './SiteMarkers';
import { PALETTE } from './theme';
import { Globe } from './Globe';
import { WorldLand } from './WorldLand';

// Keşif modu (modeller, partiküller, ses, bilgi kartı) ilk ekran paketinde yer almaz.
const ExploreMode = lazy(() => import('./explore/ExploreMode'));

export function Experience() {
  const level = useStore((s) => s.level);
  return (
    <>
      <color attach="background" args={[PALETTE.bg]} />
      <fog attach="fog" args={[PALETTE.bg, 280, 520]} />
      <hemisphereLight args={['#ffffff', '#b9b2a6', 1.1]} />
      <directionalLight position={[-30, 60, 25]} intensity={1.5} color="#fffaf0" />
      <directionalLight position={[40, 20, -30]} intensity={0.4} color="#d6e8ee" />

      {/* Dünya küresi: deniz + bütün ülkeler (Türkiye'nin altı düz; uzaklaşınca tam küre) */}
      <Globe />
      <WorldLand />

      <TurkeyMap />
      <SiteMarkers />
      {level === 'site' && (
        <Suspense fallback={null}>
          <ExploreMode />
        </Suspense>
      )}
      <CameraRig />
    </>
  );
}
