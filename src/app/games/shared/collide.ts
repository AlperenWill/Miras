/**
 * Sahne geometrisiyle çarpışma (görünmez duvar yok): oyuncu her yere yürür; yalnızca gerçekten çizilmiş nesneler (duvar, sütun, kaya,
 * ağaç gövdesi…) ve düşme (zeminin yokluğu ya da 0,9 m'den derin iniş) engeller. Basamak/eğim: 0,65 m'ye kadar tırmanılır.
 * Işın testleri three-mesh-bvh ile hızlandırılır (geometri başına bir kez kurulur). Sahne kökü <CollideRoot /> ile kaydedilir.
 * Saydam/yarı saydam malzemeler (su yüzeyi, cam, ışık lekeleri) ve userData.noCollide işaretli nesneler yok sayılır.
 */
import { useEffect } from 'react';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { acceleratedRaycast, computeBoundsTree } from 'three-mesh-bvh';
import { lastRoute, roamCollider, roamPos, roamStep, type Roam } from './route';

THREE.Mesh.prototype.raycast = acceleratedRaycast;
(THREE.BufferGeometry.prototype as unknown as { computeBoundsTree: typeof computeBoundsTree }).computeBoundsTree = computeBoundsTree;

export const RADIUS = 0.35, CLIMB = 0.65, DROP = 0.9;
const world = { root: null as THREE.Object3D | null, list: [] as THREE.Object3D[], at: -1e9 };

/** Sahne kökünü çarpışmaya kaydet (oyunun Canvas'ı içinde bir kez) */
export function CollideRoot() {
  const scene = useThree((s) => s.scene);
  useEffect(() => { world.root = scene; world.at = -1e9; return () => { if (world.root === scene) { world.root = null; world.list = []; } }; }, [scene]);
  return null;
}
/** Kökü bileşensiz kaydet (paketli oyunlara eklenen insanlar) */
export const kokVer = (o: THREE.Object3D | null) => { world.root = o; world.list = []; world.at = -1e9; };
const visibleChain = (o: THREE.Object3D) => { for (let p: THREE.Object3D | null = o; p; p = p.parent) if (!p.visible) return false; return true; };
const solid = (m: THREE.Material | THREE.Material[]) => { const a = Array.isArray(m) ? m[0] : m; return !!a && !(a.transparent && a.opacity < 0.9) && !(a as THREE.MeshBasicMaterial).wireframe; };
/** Çarpışacak örgüler (2 sn'de bir tazelenir: açılan/kapanan katmanlar) */
function candidates() {
  const now = performance.now();
  if (world.root && now - world.at > 2000) {
    world.at = now; const out: THREE.Object3D[] = [];
    world.root.traverse((o) => {
      const m = o as THREE.Mesh;
      if ((o as THREE.InstancedMesh).isInstancedMesh && (o as THREE.InstancedMesh).count > 400) return;   // ot/çiçek örtüsü
      if (!m.isMesh || (o as THREE.SkinnedMesh).isSkinnedMesh || o.userData.noCollide || !solid(m.material) || !visibleChain(o)) return;
      const g = m.geometry; if (!g?.attributes?.position) return;
      const mat0 = Array.isArray(m.material) ? m.material[0] : m.material; if (mat0.side === THREE.BackSide) return;   // gökyüzü kubbesi (içten görünür)
      if (!g.boundingSphere) g.computeBoundingSphere();
      if (!(g as unknown as { boundsTree?: unknown }).boundsTree && g.attributes.position.count > 60) (g as unknown as { computeBoundsTree: () => void }).computeBoundsTree();
      out.push(o);
    });
    world.list = out;
  }
  return world.list;
}
const rc = new THREE.Raycaster(); (rc as unknown as { firstHitOnly: boolean }).firstHitOnly = true;
const _o = new THREE.Vector3(), _d = new THREE.Vector3(), _s = new THREE.Sphere();
let lastHit: THREE.Object3D | null = null;
function cast(ox: number, oy: number, oz: number, dx: number, dy: number, dz: number, far: number) {
  rc.set(_o.set(ox, oy, oz), _d.set(dx, dy, dz)); rc.near = 0; rc.far = far;
  let best: number | null = null;
  for (const o of candidates()) {
    const m = o as THREE.Mesh, bs = m.geometry.boundingSphere;
    if (bs && !(o as THREE.InstancedMesh).isInstancedMesh) {
      _s.copy(bs).applyMatrix4(o.matrixWorld);
      if (_s.radius < 0.25) continue;   // el/kumanda ve küçük süsler engel değil
      if (_s.center.distanceTo(_o) > _s.radius + far) continue;
    }
    const h = rc.intersectObject(o, false); if (h.length && (best === null || h[0].distance < best)) { best = h[0].distance; lastHit = o; }
  }
  return best;
}
/** Kayıtlı sahne var mı (yoksa yürüyüş eski kurala döner) */
export const collideReady = () => !!world.root && candidates().length > 0;
/** (x, z)'de, y yüksekliğinden adım atılabilen zemin (yoksa null) */
export function groundAt(x: number, z: number, y: number): number | null {
  const d = cast(x, y + 1.2, z, 0, -1, 0, 1.2 + DROP + 0.05);
  return d === null ? null : y + 1.2 - d;
}
/** Bir adım: gövde (diz ve göğüs) önünde engel yoksa ve varılan yerde zemin varsa ilerle */
export function tryStep(p: { x: number; y: number; z: number }, dx: number, dz: number): boolean {
  const len = Math.hypot(dx, dz); if (len < 1e-6) return false;
  const ux = dx / len, uz = dz / len;
  for (const h of [CLIMB + 0.05, 1.5]) if (cast(p.x, p.y + h, p.z, ux, 0, uz, len + RADIUS) !== null) return false;
  const g = groundAt(p.x + dx, p.z + dz, p.y); if (g === null || g > p.y + CLIMB) return false;
  p.x += dx; p.z += dz; p.y = g; return true;
}
/** Duvara sürtünerek kayma: tam adım, olmazsa eksenlerden biri */
export function slideStep(p: { x: number; y: number; z: number }, dx: number, dz: number): boolean {
  return tryStep(p, dx, dz) || (Math.abs(dx) > 1e-6 && tryStep(p, dx, 0)) || (Math.abs(dz) > 1e-6 && tryStep(p, 0, dz));
}

roamCollider.impl = { ready: collideReady, step: tryStep, slide: slideStep, ground: (x, z, y, climb = CLIMB) => { const g = groundAt(x, z, y + Math.max(0, climb - CLIMB)); return g !== null && g <= y + climb ? g : null; } };
/** Hata ayıklama: rotayı uçtan uca adımlayıp takıldığı yerleri döndürür (yalnızca ?debug) */
if (typeof window !== 'undefined' && new URLSearchParams(location.search).has('debug'))
  (window as unknown as Record<string, unknown>).__collide = { groundAt, tryStep, ready: collideReady, count: () => candidates().length,
    /** rotanın s noktasından yana (sağ/sol) 30 m'ye kadar yürü; varılan en büyük sapma */
    top: (x: number, z: number) => { lastHit = null; const d = cast(x, 2000, z, 0, -1, 0, 4000); return d === null ? null : [+(2000 - d).toFixed(2), (lastHit as THREE.Object3D | null)?.type, ((lastHit as unknown as THREE.Mesh | null)?.geometry?.type)]; },
    side: (s0: number) => { const R = lastRoute.routeAt; if (!R) return null; return [1, -1].map((k) => { const st: Roam = { s: s0, o: 0 }, d = R(s0).dir; for (let i = 0; i < 120; i++) roamStep(R, lastRoute.len, st, -d[1] * k * 0.25, d[0] * k * 0.25); const P = roamPos(R, st), q = R(s0).p; return +Math.hypot(P[0] - q[0], P[2] - q[2]).toFixed(1); }); },
    /** rotayı 0,25 m adımlarla yürü; takılınan s değerlerini döndür */
    walkRoute: () => { const R = lastRoute.routeAt; if (!R) return 'rota yok'; const st: Roam = { s: 0, o: 0 }, bad: number[] = [], why: string[] = [];
      for (let s = 0.25; s <= lastRoute.len; s += 0.25) { const q = R(s).p, W = roamPos(R, st), P = { x: W[0], y: W[1], z: W[2] };
        roamStep(R, lastRoute.len, st, q[0] - P.x, q[2] - P.z);
        if (Math.hypot(q[0] - st.wx!, q[2] - st.wz!) > 0.05) { bad.push(+s.toFixed(1)); if (why.length < 12) why.push(s.toFixed(1) + ':' + explain(P, q[0] - P.x, q[2] - P.z)); st.s = s; st.o = 0; st.ws = undefined; st.wx = undefined; } }
      return { len: lastRoute.len, bad: bad.length, why }; } };
function explain(p: { x: number; y: number; z: number }, dx: number, dz: number) {
  const len = Math.hypot(dx, dz) || 1e-6, ux = dx / len, uz = dz / len, nm = (o: THREE.Object3D | null) => { let n = ''; for (let q = o; q && n.length < 60; q = q.parent) n += (q.name || q.type) + '<'; return n; };
  for (const h of [CLIMB + 0.05, 1.5]) { lastHit = null; if (cast(p.x, p.y + h, p.z, ux, 0, uz, len + RADIUS) !== null) return 'wall@' + h + ' ' + nm(lastHit) + ' ' + ((lastHit as unknown as THREE.Mesh | null)?.geometry?.type ?? '') + JSON.stringify((lastHit as unknown as { geometry?: { parameters?: unknown } } | null)?.geometry?.parameters ?? {}).slice(0, 80) + ' @' + (lastHit ? (lastHit as THREE.Object3D).getWorldPosition(new THREE.Vector3()).toArray().map((v: number) => v.toFixed(1)).join(',') : '') + ' mat=' + (((lastHit as unknown as THREE.Mesh | null)?.material as THREE.MeshStandardMaterial | undefined)?.color?.getHexString() ?? ''); }
  const g = groundAt(p.x + dx, p.z + dz, p.y); return g === null ? 'noground y=' + p.y.toFixed(2) : 'step ' + (g - p.y).toFixed(2);
}
