/**
 * 8. kat — seyir terası salonu. Terasla aynı sahnede, kule modelinin tepesindeki boşluğun içinde durur (ölçüler: hall.ts):
 * beş kemerin kanatları içeri açıktır, ötekiler camlıdır; hepsinden gerçek şehir görünür.
 * Öteki katlar gibi Blender'da modellenir ve ışığı önceden hesaplanır (kat-8.glb); terasın güneşi içeriye karışmasın diye ışıksız çizilir.
 */
import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { useGLTF } from '@react-three/drei';
import { dressFloor, floorUrl, useLightmap } from './FloorScene';
import { ARCH_END, ARCH_MOUTH, CLOSED, HALL_Y } from './hall';
import { TOWER_MODEL_URL } from './TowerExterior';

const f1 = (n: number) => n.toFixed(4);
const VERT = (s: string) => s.replace('#include <common>', '#include <common>\nvarying vec3 vHall;').replace('#include <project_vertex>', '#include <project_vertex>\nvHall = (modelMatrix * vec4(transformed, 1.0)).xyz;');
/** 16 kemerin açıklığını keser (asansörün arkasındakiler hariç) */
const cutGlsl = (hw: number, spring: number, when: string) => `
  { float th = atan(vHall.z, abs(vHall.x) < 1e-3 ? 1e-3 : vHall.x), rr = length(vHall.xz), yy = vHall.y - ${f1(HALL_Y)};
    if (${when} && (th < ${f1(CLOSED[0])} || th > ${f1(CLOSED[1])})) {
      float d = (mod(th, PI / 8.0) - PI / 16.0) * rr;
      if (abs(d) < ${f1(hw)} && yy > 0.0 && (yy < ${f1(spring)} || length(vec2(d, yy - ${f1(spring)})) < ${f1(hw)})) discard; } }`;

/** Kule modelinde kemerlerin arkasını kapatan yüzeyi ve camı keser. Yalnızca salon varken açık (meydandan kule değişmez). */
const uOpen = { value: 0 };
function useOpenArches() {
  const { scene } = useGLTF(TOWER_MODEL_URL, false);
  useMemo(() => {
    if (scene.userData.archesCut) return; scene.userData.archesCut = true;
    scene.traverse((o) => {
      const m = (o as THREE.Mesh).material as THREE.Material | undefined;
      if (!m || (m.name !== 'frame' && m.name !== 'glass') || m.userData.archCut) return;
      m.userData.archCut = true;
      m.onBeforeCompile = (sh) => {
        sh.uniforms.uOpen = uOpen; sh.vertexShader = VERT(sh.vertexShader);
        sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vHall;\nuniform float uOpen;')
          .replace('void main() {', `void main() {${cutGlsl(ARCH_END.w / 2, ARCH_END.spring, 'uOpen > 0.5 && rr < 7.1')}
            ${cutGlsl(0.64, ARCH_MOUTH.spring, 'uOpen > 0.5 && rr < 6.835')}`);
      };
      m.customProgramCacheKey = () => 'tower-arch-cut'; m.needsUpdate = true;
    });
  }, [scene]);
  useEffect(() => { uOpen.value = 1; return () => { uOpen.value = 0; }; }, []);
}

export default function TerraceHall() {
  useOpenArches();
  const { scene } = useGLTF(floorUrl(8)), light = useLightmap(8), model = useMemo(() => scene.clone(true), [scene]);
  const dressed = useMemo(() => (light ? dressFloor(model, 8, light, false) : null), [model, light]);
  useEffect(() => () => { dressed?.mats.forEach((m) => m.dispose()); }, [dressed]);
  return dressed && <primitive object={model} position={[0, HALL_Y, 0]} />;
}
