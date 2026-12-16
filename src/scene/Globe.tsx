import { useMemo } from 'react';
import * as THREE from 'three';
import { useStore } from '../state/store';
import { PALETTE } from './theme';

/**
 * Dünyanın düz tepesinin yarıçapı. Normal bakışta görünen her şey bu düz alanda kalır, harita düz görünür.
 * Komşu ülkeler bunun biraz içine kırpılır (scripts/build-neighbors.mjs: LAND_R).
 */
const GLOBE_FLAT = 180;
/** Kenarın aşağı kıvrılma yarıçapı: yalnızca uzaklaşınca dünya yuvarlak görünür. */
const RIM = 110;

/** Kesit profili (alttan üste, LatheGeometry normalleri dışa baksın): alt eksen → kıvrık kenar → düz tepe. */
function profile(): THREE.Vector2[] {
  const pts = [new THREE.Vector2(0, -2 * RIM)];
  const n = 64;
  for (let i = 0; i <= n; i++) {
    const t = -Math.PI / 2 + (i / n) * Math.PI;   // -90° → 90°: kenar düz tepeye teğet birleşir, kırık çizgi olmaz
    pts.push(new THREE.Vector2(GLOBE_FLAT + RIM * Math.cos(t), -RIM + RIM * Math.sin(t)));
  }
  pts.push(new THREE.Vector2(GLOBE_FLAT * 0.5, 0), new THREE.Vector2(0, 0));
  return pts;
}

/** Deniz: üstü düz, kenarları yumuşakça aşağı kıvrılan yuvarlak dünya. Süs yok; yalnızca şekil. */
export function Globe() {
  const level = useStore((s) => s.level);
  const geo = useMemo(() => new THREE.LatheGeometry(profile(), 192), []);
  return (
    <mesh geometry={geo} position={[0, -0.02, 0]} onClick={(e) => e.delta < 6 && level === 'region' && useStore.getState().back()}>
      <meshStandardMaterial color={PALETTE.sea} roughness={1} />
    </mesh>
  );
}
