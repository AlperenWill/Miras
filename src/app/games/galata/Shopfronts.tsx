/**
 * Meydandaki gerçek işletmelerin 3B dükkânları. Parçalar Blender'da modellenir (scripts/blender/galata_dukkan.py):
 *   cephe.glb   ortak dış parçalar: dört cephe biçimi, tente, masa, saksı, menü panosu, kartpostal standı ("boya" dükkâna göre renklenir)
 *   ic-*.glb    42 mağaza içi, ışığı önceden hesaplanmış tek dokulu; yalnız yakındaki dükkânlar için ve ilk gerektiğinde yüklenir
 *   onden.webp  aynı mağazaların önden görüntüsü: uzaktaki dükkânlarda içeriyi tek dörtgen gösterir
 * Hangi işletmenin hangi iç, cephe ve renkle gösterileceğini dukkanPlani.ts tekrarsız dağıtır (tür doğru, tasarım temsilî).
 */
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { dunya } from './dunya';
import { useGLTF, useTexture } from '@react-three/drei';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { CAFE_TABLES, cafeTablePos, shopPose } from './meydan';
import { BOYA, CEPHE, IC, IC_SATIR, IC_SUTUN, TENTE, TON, dukkanPlani, type Plan } from './dukkanPlani';

const URL_D = `${import.meta.env.BASE_URL}galata-kulesi/dukkan/`;
const CIFT = { side: THREE.DoubleSide } as const;   // ayna çevrilen örneklerde yüz yönü ters döner

interface Yer extends Plan { icNo: number; renk: THREE.Color; ton3: THREE.Color; m: THREE.Matrix4; mi: THREE.Matrix4; pos: THREE.Vector3; n: THREE.Vector3 }
const at = (y: Yer, x: number, z: number, rot = 0, s = 1) => y.m.clone().multiply(new THREE.Matrix4().compose(new THREE.Vector3(x, 0, z), new THREE.Quaternion().setFromAxisAngle(THREE.Object3D.DEFAULT_UP, rot), new THREE.Vector3(s, s, s)));
const yerler = (): Yer[] => dukkanPlani().map((p) => {
  const { pos: [x, z], normal: [nx, nz] } = shopPose(p.sh), m = new THREE.Matrix4().makeBasis(new THREE.Vector3(nz, 0, -nx), new THREE.Vector3(0, 1, 0), new THREE.Vector3(nx, 0, nz)).setPosition(x, 0.02, z);
  return { ...p, icNo: IC.indexOf(p.ic), renk: new THREE.Color(BOYA[p.boya]), ton3: new THREE.Color(TON[p.ton]), m, mi: p.ayna ? m.clone().scale(new THREE.Vector3(-1, 1, 1)) : m, pos: new THREE.Vector3(x, 1.6, z), n: new THREE.Vector3(nx, 0, nz) };
});

/** GLB düğümünü üç ağa indirger: boya (örnek rengi), sabit (malzeme rengi köşeye yazılır), cam */
function parca(root: THREE.Object3D, name: string) {
  const out: Record<'boya' | 'sabit' | 'cam', THREE.BufferGeometry[]> = { boya: [], sabit: [], cam: [] };
  root.getObjectByName(name)!.traverse((o) => {
    const mesh = o as THREE.Mesh; if (!mesh.isMesh) return; const mt = mesh.material as THREE.MeshStandardMaterial, g = new THREE.BufferGeometry(), src = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry;
    g.setAttribute('position', src.attributes.position); if (src.attributes.normal) g.setAttribute('normal', src.attributes.normal); else g.computeVertexNormals();   // iç mekân modelleri normalsiz dışa aktarılır
    const key = mt.name === 'boya' ? 'boya' : mt.name === 'cam' ? 'cam' : 'sabit';
    if (key === 'sabit') { const n = src.attributes.position.count, c = new Float32Array(n * 3); for (let i = 0; i < n; i++) mt.color.toArray(c, i * 3); g.setAttribute('color', new THREE.BufferAttribute(c, 3)); }
    out[key].push(g);
  });
  return { boya: out.boya.length ? mergeGeometries(out.boya) : null, sabit: out.sabit.length ? mergeGeometries(out.sabit) : null, cam: out.cam.length ? mergeGeometries(out.cam) : null };
}

const YAKIN = 24;   // m: bu uzaklığın içinde mağaza gerçek 3B
export default function Shopfronts({ shadows }: { shadows: boolean }) {
  const { scene } = useGLTF(URL_D + 'cephe.glb', false), onden = useTexture(URL_D + 'onden.webp');
  const S = useMemo(() => {
    const Y = yerler(), mats = {
      boya: new THREE.MeshStandardMaterial({ roughness: 0.55 }), sabit: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6 }),
      cam: new THREE.MeshStandardMaterial({ color: '#0f1a20', roughness: 0.04, metalness: 0.1, transparent: true, opacity: 0.2, depthWrite: false, ...CIFT }),
      parlak: new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false, ...CIFT }), onden: new THREE.MeshBasicMaterial({ map: onden, ...CIFT }),
    };
    onden.colorSpace = THREE.SRGBColorSpace; onden.anisotropy = 4; onden.needsUpdate = true;
    const group = new THREE.Group();
    const ekle = (name: string, list: { m: THREE.Matrix4; c?: THREE.Color }[], cast = true) => {
      if (!list.length) return; const p = parca(scene, name);
      for (const k of ['boya', 'sabit', 'cam'] as const) { const g = p[k]; if (!g) continue; const im = new THREE.InstancedMesh(g, mats[k], list.length); list.forEach((l, i) => { im.setMatrixAt(i, l.m); if (k === 'boya') im.setColorAt(i, l.c ?? new THREE.Color('#ffffff')); }); im.castShadow = shadows && cast && k !== 'cam'; im.receiveShadow = shadows && k !== 'cam'; if (k === 'cam') im.renderOrder = 3; im.computeBoundingSphere(); group.add(im); }
    };
    for (const c of CEPHE) ekle(c, Y.filter((y) => y.cephe === c).map((y) => ({ m: y.m, c: y.renk })));
    ekle('tente', Y.filter((y) => y.tente !== null).map((y) => ({ m: y.m, c: new THREE.Color(TENTE[y.tente!]) })));
    const oturma = Y.filter((y) => ['kafe', 'restoran', 'bar'].includes(y.sh.kind) && y.h % 3 !== 0);
    ekle('masa', [...oturma.map((y) => ({ m: at(y, 1.3, 0.72, 0, 0.95) })), ...CAFE_TABLES.map((t, i) => { const [x, z] = cafeTablePos(t); return { m: new THREE.Matrix4().makeRotationY(i * 1.3).setPosition(x, 0.01, z) }; })]);
    ekle('pano', Y.filter((y) => ['kafe', 'restoran', 'bar', 'firin'].includes(y.sh.kind) && y.h % 3 === 0).map((y) => ({ m: at(y, 1.35, 0.7, 0.3) })));
    ekle('stand', Y.filter((y) => y.sh.kind === 'hediyelik').map((y) => ({ m: at(y, 1.45, 0.55, 0.4) })), false);
    ekle('saksi', Y.filter((y) => y.sh.kind === 'otel' || y.h % 7 === 3).flatMap((y) => [{ m: at(y, -1.65, 0.45) }, { m: at(y, 1.65, 0.45) }]), false);
    // uzak dükkânların içi: önden görüntü (tek çizim çağrısı); yakındakininki gizlenir
    const q = new THREE.PlaneGeometry(3.9, 3.08).translate(0, 1.64, -0.62), flat = new THREE.InstancedMesh(q, mats.onden, Y.length), tile = new Float32Array(Y.length * 2);
    Y.forEach((y, i) => { flat.setMatrixAt(i, y.mi); flat.setColorAt(i, y.ton3); tile[i * 2] = y.icNo % IC_SUTUN; tile[i * 2 + 1] = IC_SATIR - 1 - Math.floor(y.icNo / IC_SUTUN); }); q.setAttribute('aTile', new THREE.InstancedBufferAttribute(tile, 2));
    mats.onden.onBeforeCompile = (sh) => { sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 aTile;').replace('#include <uv_vertex>', `#include <uv_vertex>\nvMapUv = (aTile + 0.004 + uv * 0.992) / vec2(${IC_SUTUN}.0, ${IC_SATIR}.0);`); };
    flat.computeBoundingSphere(); group.add(flat);
    return { Y, mats, group, flat };
  }, [scene, onden, shadows]);

  // yakındaki dükkânların içi: tür başına tek InstancedMesh, model ilk gerektiğinde indirilir
  const st = useRef({ t: 0, key: '', yuk: new Map<number, 'bekliyor' | THREE.InstancedMesh[]>(), dead: false, loader: new GLTFLoader() });
  useEffect(() => {
    const s = st.current; s.dead = false;
    return () => { s.dead = true; s.key = ''; s.yuk.forEach((v) => { if (v !== 'bekliyor') v.forEach((m) => { S.group.remove(m); m.geometry.dispose(); const mt = m.material as THREE.MeshBasicMaterial; if (mt.map) { mt.map.dispose(); mt.dispose(); } }); }); s.yuk.clear(); S.group.children.forEach((c) => (c as THREE.InstancedMesh).geometry?.dispose()); Object.values(S.mats).forEach((m) => m.dispose()); };
  }, [S]);
  useFrame(({ camera }, dt) => {
    const s = st.current; if (!dunya.disariAcik || (s.t -= dt) > 0) return; s.t = 0.25;
    const near = S.Y.map((y, i) => ({ y, i, d: camera.position.distanceTo(y.pos) })).filter(({ y, d }) => d < YAKIN && y.n.dot(camera.position.clone().sub(y.pos)) > -0.5);
    for (const k of new Set(near.map((n) => n.y.icNo))) if (!s.yuk.has(k)) {
      s.yuk.set(k, 'bekliyor');
      Promise.all([s.loader.loadAsync(`${URL_D}ic-${IC[k]}.glb`), new THREE.TextureLoader().loadAsync(`${URL_D}ic-${IC[k]}.webp`)]).then(([g, map]) => {
        if (s.dead) { map.dispose(); return; }
        map.flipY = false; map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 4; const max = S.Y.filter((y) => y.icNo === k).length, made: THREE.InstancedMesh[] = [];
        const ic = g.scene.getObjectByName('ic') as THREE.Mesh, add = (geo: THREE.BufferGeometry | null, mt: THREE.Material, order = 0) => { if (!geo) return; const im = new THREE.InstancedMesh(geo, mt, max); im.count = 0; im.frustumCulled = false; im.renderOrder = order; made.push(im); S.group.add(im); };
        add(ic.geometry, new THREE.MeshBasicMaterial({ map, ...CIFT })); if (g.scene.getObjectByName('parlak')) add(parca(g.scene, 'parlak').sabit, S.mats.parlak); if (g.scene.getObjectByName('cam')) add(parca(g.scene, 'cam').cam, S.mats.cam, 2);
        s.yuk.set(k, made); s.key = '';
      }).catch(() => { s.yuk.delete(k); });
    }
    const hazir = near.filter((n) => Array.isArray(s.yuk.get(n.y.icNo))), key = hazir.map((n) => n.i).join(','); if (key === s.key) return; s.key = key;
    s.yuk.forEach((v, k) => { if (v === 'bekliyor') return; const L = hazir.filter((n) => n.y.icNo === k); for (const im of v) { L.forEach((n, j) => { im.setMatrixAt(j, n.y.mi); im.setColorAt(j, n.y.ton3); }); im.count = L.length; im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true; } });
    const on = new Set(hazir.map((n) => n.i)), zero = new THREE.Matrix4().makeScale(0, 0, 0); S.Y.forEach((y, i) => S.flat.setMatrixAt(i, on.has(i) ? zero : y.mi)); S.flat.instanceMatrix.needsUpdate = true;
  });
  return <primitive object={S.group} />;
}

const URL_A = `${import.meta.env.BASE_URL}galata-kulesi/agac/`;
/** Meydan ağaçları: Blender'da modellenen gövde ve yaprak kartları */
export function PlazaTrees({ list, shadows }: { list: [number, number, number][]; shadows: boolean }) {
  const { scene } = useGLTF(URL_A + 'agac.glb', false), yaprak = useTexture(URL_A + 'yaprak.webp');
  const group = useMemo(() => {
    yaprak.colorSpace = THREE.SRGBColorSpace; yaprak.needsUpdate = true; const g = new THREE.Group();
    scene.getObjectByName('agac')!.traverse((o) => {
      const m = o as THREE.Mesh; if (!m.isMesh) return; const leaf = (m.material as THREE.Material).name === 'yaprak';
      const mt = leaf ? new THREE.MeshStandardMaterial({ map: yaprak, alphaTest: 0.4, side: THREE.DoubleSide, roughness: 0.8 }) : new THREE.MeshStandardMaterial({ color: '#6b5644', roughness: 0.95 });
      if (leaf) mt.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal = normalize(vNormal);'); };   // iki yüz de tacın dışına bakar gibi aydınlanır
      const im = new THREE.InstancedMesh(m.geometry, mt, list.length); list.forEach(([x, z, h], i) => im.setMatrixAt(i, new THREE.Matrix4().compose(new THREE.Vector3(x, 0, z), new THREE.Quaternion().setFromAxisAngle(THREE.Object3D.DEFAULT_UP, i * 2.1), new THREE.Vector3(h, h, h)))); im.castShadow = shadows; im.receiveShadow = shadows; im.computeBoundingSphere(); g.add(im);
    });
    return g;
  }, [scene, yaprak, list, shadows]);
  useEffect(() => () => group.children.forEach((c) => ((c as THREE.Mesh).material as THREE.Material).dispose()), [group]);
  return <primitive object={group} />;
}

// sırayla değil birlikte insinler: useGLTF ve useTexture bileşende birbirini bekler
useGLTF.preload(URL_D + 'cephe.glb', false); useGLTF.preload(URL_A + 'agac.glb', false); useTexture.preload(URL_D + 'onden.webp'); useTexture.preload(URL_A + 'yaprak.webp');
