import { useMemo } from 'react';
import * as THREE from 'three';
import { useStore } from '../state/store';
import { PALETTE } from './theme';
import { GLOBE_X, GLOBE_Z, WORLD_R, onGlobe } from '../geo/globe';

const RINGS = 200;      // merkezden karşı kutba halka sayısı
const SEGMENTS = 256;   // çevre bölümü

/**
 * Deniz: haritanın düz düzlemini saran küre (src/geo/globe.ts). Normal bakışta Türkiye'nin altı düz görünür,
 * uzaklaşınca dünya tam bir küredir. Süs yok; yalnızca şekil.
 */
function buildSea(): THREE.BufferGeometry {
  const pos: number[] = [], nor: number[] = [], idx: number[] = [], p: number[] = [];
  for (let i = 0; i <= RINGS; i++) {
    const r = (i / RINGS) * WORLD_R;
    for (let j = 0; j <= SEGMENTS; j++) {
      const a = (j / SEGMENTS) * Math.PI * 2;
      onGlobe(GLOBE_X + Math.cos(a) * r, GLOBE_Z + Math.sin(a) * r, -0.02, p);
      pos.push(p[0], p[1], p[2]); nor.push(p[3], p[4], p[5]);
    }
  }
  const row = SEGMENTS + 1;
  for (let i = 0; i < RINGS; i++)
    for (let j = 0; j < SEGMENTS; j++) {
      const a = i * row + j, b = a + row, c = b + 1, d = a + 1;
      idx.push(a, d, b, b, d, c);   // dışa bakan yüz (yukarıdan bakınca saat yönünün tersi)
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setIndex(idx);
  g.computeBoundingSphere();
  return g;
}

export function Globe() {
  const level = useStore((s) => s.level);
  const geo = useMemo(buildSea, []);
  return (
    <mesh geometry={geo} onClick={(e) => e.delta < 6 && level === 'region' && useStore.getState().back()}>
      <meshStandardMaterial color={PALETTE.sea} roughness={1} />
    </mesh>
  );
}
