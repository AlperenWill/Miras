/**
 * Meydandaki gerçek işletmelerin 3B dükkânları. Parçalar Blender'da modellenir (scripts/blender/galata_dukkan.py):
 *   cephe.glb   ortak dış parçalar: dört cephe biçimi, tente, masa, saksı, menü panosu, kartpostal standı ("boya" dükkâna göre renklenir)
 *   ic-*.glb    20 tür mağaza içi, ışığı önceden hesaplanmış tek dokulu; yalnız yakındaki dükkânlar için ve ilk gerektiğinde yüklenir
 *   onden.webp  aynı mağazaların önden görüntüsü: uzaktaki dükkânlarda içeriyi tek dörtgen gösterir
 * Hangi işletmenin hangi cephe ve içle gösterildiği temsilîdir (tür doğru, tasarım gerçeğin kopyası değildir).
 */
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { useGLTF, useTexture } from '@react-three/drei';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { CAFE_TABLES, SHOPS, cafeTablePos, shopPose, type Shop } from './meydan';

const URL_D = `${import.meta.env.BASE_URL}galata-kulesi/dukkan/`;
const IC = ['kafe', 'kafe2', 'restoran', 'bufe', 'firin', 'tatli', 'bar', 'market', 'otel', 'butik', 'dokuma', 'taki', 'hediyelik', 'galeri', 'muzik', 'kitap', 'antika', 'bakim', 'lamba', 'vitrin'] as const;   // onden.webp sırası (5 sütun × 4 satır)
type Tur = (typeof IC)[number];
type Cephe = 'klasik' | 'modern' | 'acik' | 'kemer';
type Kind = Exclude<Shop['kind'], 'simit' | 'mevlevihane'>;
export const DUZEN: Record<Kind, [Tur[], Cephe[]]> = {
  kahve: [['kafe'], ['klasik']], kafe: [['kafe', 'kafe2'], ['klasik', 'modern', 'kemer', 'acik']], restoran: [['restoran'], ['kemer', 'klasik', 'modern']], bar: [['bar'], ['klasik', 'kemer']], bufe: [['bufe'], ['acik']], firin: [['firin'], ['klasik', 'modern']], tatli: [['tatli'], ['klasik']], sarap: [['bar'], ['kemer']],
  market: [['market'], ['modern']], otel: [['otel'], ['kemer', 'klasik']], butik: [['butik'], ['modern', 'klasik', 'kemer']], dokuma: [['dokuma'], ['klasik', 'kemer']], deri: [['butik'], ['klasik', 'modern']], taki: [['taki'], ['klasik', 'modern']], hediyelik: [['hediyelik'], ['acik', 'klasik']], galeri: [['galeri'], ['modern', 'kemer']],
  cam: [['lamba'], ['kemer']], lamba: [['lamba'], ['klasik']], muzik: [['muzik'], ['klasik', 'modern']], plak: [['kitap'], ['modern']], kitap: [['kitap'], ['klasik']], antika: [['antika'], ['klasik', 'kemer']], optik: [['vitrin'], ['modern']], kuafor: [['bakim'], ['modern', 'klasik']], iletisim: [['vitrin'], ['modern']], elektrik: [['vitrin'], ['klasik']], atolye: [['market'], ['klasik']],
};
const BOYA = ['#3f6b52', '#7a5236', '#8f3a3c', '#4a6188', '#5a524c', '#a0764a', '#e4dccb', '#2f7480', '#a84f3c', '#7a8d74', '#b8a582', '#4c4e55'];
export const hashOf = (t: string) => { let h = 7; for (const c of t) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h ^ (h >>> 13); };
export const isStore = (s: Shop): s is Shop & { kind: Kind } => s.kind !== 'simit' && s.kind !== 'mevlevihane';

interface Yer { sh: Shop; ic: number; cephe: Cephe; boya: THREE.Color; m: THREE.Matrix4; pos: THREE.Vector3; n: THREE.Vector3; h: number }
const at = (y: Yer, x: number, z: number, rot = 0, s = 1) => y.m.clone().multiply(new THREE.Matrix4().compose(new THREE.Vector3(x, 0, z), new THREE.Quaternion().setFromAxisAngle(THREE.Object3D.DEFAULT_UP, rot), new THREE.Vector3(s, s, s)));
const yerler = (): Yer[] => SHOPS.filter(isStore).map((sh) => {
  const { pos: [x, z], normal: [nx, nz] } = shopPose(sh), h = hashOf(sh.id), [ics, cs] = DUZEN[sh.kind];
  const m = new THREE.Matrix4().makeBasis(new THREE.Vector3(nz, 0, -nx), new THREE.Vector3(0, 1, 0), new THREE.Vector3(nx, 0, nz)).setPosition(x, 0.02, z);
  return { sh, h, ic: IC.indexOf(ics[(h >>> 3) % ics.length]), cephe: cs[(h >>> 6) % cs.length], boya: new THREE.Color(BOYA[(h >>> 9) % BOYA.length]), m, pos: new THREE.Vector3(x, 1.6, z), n: new THREE.Vector3(nx, 0, nz) };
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
      cam: new THREE.MeshStandardMaterial({ color: '#0f1a20', roughness: 0.04, metalness: 0.1, transparent: true, opacity: 0.2, depthWrite: false }),
      parlak: new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }), onden: new THREE.MeshBasicMaterial({ map: onden }),
    };
    onden.colorSpace = THREE.SRGBColorSpace; onden.anisotropy = 4; onden.needsUpdate = true;
    const group = new THREE.Group();
    const ekle = (name: string, list: { m: THREE.Matrix4; c?: THREE.Color }[], cast = true) => {
      if (!list.length) return; const p = parca(scene, name);
      for (const k of ['boya', 'sabit', 'cam'] as const) { const g = p[k]; if (!g) continue; const im = new THREE.InstancedMesh(g, mats[k], list.length); list.forEach((l, i) => { im.setMatrixAt(i, l.m); if (k === 'boya') im.setColorAt(i, l.c ?? new THREE.Color('#ffffff')); }); im.castShadow = shadows && cast && k !== 'cam'; im.receiveShadow = shadows && k !== 'cam'; if (k === 'cam') im.renderOrder = 3; im.computeBoundingSphere(); group.add(im); }
    };
    for (const c of ['klasik', 'modern', 'acik', 'kemer'] as const) ekle(c, Y.filter((y) => y.cephe === c).map((y) => ({ m: y.m, c: y.boya })));
    const TENTE = ['#b5343a', '#2f7d54', '#43598a', '#96592f', '#55555a', '#d07f3c'];
    ekle('tente', Y.filter((y) => y.h % 5 < 2 || y.sh.kind === 'bufe').map((y) => ({ m: y.m, c: new THREE.Color(TENTE[(y.h >>> 4) % TENTE.length]) })));
    const oturma = Y.filter((y) => ['kafe', 'restoran', 'bar'].includes(y.sh.kind) && y.h % 3 !== 0);
    ekle('masa', [...oturma.map((y) => ({ m: at(y, 1.3, 0.72, 0, 0.95) })), ...CAFE_TABLES.map((t, i) => { const [x, z] = cafeTablePos(t); return { m: new THREE.Matrix4().makeRotationY(i * 1.3).setPosition(x, 0.01, z) }; })]);
    ekle('pano', Y.filter((y) => ['kafe', 'restoran', 'bar', 'firin'].includes(y.sh.kind) && y.h % 3 === 0).map((y) => ({ m: at(y, 1.35, 0.7, 0.3) })));
    ekle('stand', Y.filter((y) => y.sh.kind === 'hediyelik').map((y) => ({ m: at(y, 1.45, 0.55, 0.4) })), false);
    ekle('saksi', Y.filter((y) => y.sh.kind === 'otel' || y.h % 7 === 3).flatMap((y) => [{ m: at(y, -1.65, 0.45) }, { m: at(y, 1.65, 0.45) }]), false);
    // uzak dükkânların içi: önden görüntü (tek çizim çağrısı); yakındakininki gizlenir
    const q = new THREE.PlaneGeometry(3.9, 3.08).translate(0, 1.64, -0.62), flat = new THREE.InstancedMesh(q, mats.onden, Y.length), tile = new Float32Array(Y.length * 2);
    Y.forEach((y, i) => { flat.setMatrixAt(i, y.m); tile[i * 2] = y.ic % 5; tile[i * 2 + 1] = 3 - Math.floor(y.ic / 5); }); q.setAttribute('aTile', new THREE.InstancedBufferAttribute(tile, 2));
    mats.onden.onBeforeCompile = (sh) => { sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 aTile;').replace('#include <uv_vertex>', '#include <uv_vertex>\nvMapUv = (aTile + 0.004 + uv * 0.992) / vec2(5.0, 4.0);'); };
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
    const s = st.current; if ((s.t -= dt) > 0) return; s.t = 0.25;
    const near = S.Y.map((y, i) => ({ y, i, d: camera.position.distanceTo(y.pos) })).filter(({ y, d }) => d < YAKIN && y.n.dot(camera.position.clone().sub(y.pos)) > -0.5);
    for (const k of new Set(near.map((n) => n.y.ic))) if (!s.yuk.has(k)) {
      s.yuk.set(k, 'bekliyor');
      Promise.all([s.loader.loadAsync(`${URL_D}ic-${IC[k]}.glb`), new THREE.TextureLoader().loadAsync(`${URL_D}ic-${IC[k]}.webp`)]).then(([g, map]) => {
        if (s.dead) { map.dispose(); return; }
        map.flipY = false; map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 4; const max = S.Y.filter((y) => y.ic === k).length, made: THREE.InstancedMesh[] = [];
        const ic = g.scene.getObjectByName('ic') as THREE.Mesh, add = (geo: THREE.BufferGeometry | null, mt: THREE.Material, order = 0) => { if (!geo) return; const im = new THREE.InstancedMesh(geo, mt, max); im.count = 0; im.frustumCulled = false; im.renderOrder = order; made.push(im); S.group.add(im); };
        add(ic.geometry, new THREE.MeshBasicMaterial({ map })); if (g.scene.getObjectByName('parlak')) add(parca(g.scene, 'parlak').sabit, S.mats.parlak); if (g.scene.getObjectByName('cam')) add(parca(g.scene, 'cam').cam, S.mats.cam, 2);
        s.yuk.set(k, made); s.key = '';
      }).catch(() => { s.yuk.delete(k); });
    }
    const hazir = near.filter((n) => Array.isArray(s.yuk.get(n.y.ic))), key = hazir.map((n) => n.i).join(','); if (key === s.key) return; s.key = key;
    s.yuk.forEach((v, k) => { if (v === 'bekliyor') return; const L = hazir.filter((n) => n.y.ic === k); for (const im of v) { L.forEach((n, j) => im.setMatrixAt(j, n.y.m)); im.count = L.length; im.instanceMatrix.needsUpdate = true; } });
    const on = new Set(hazir.map((n) => n.i)), zero = new THREE.Matrix4().makeScale(0, 0, 0); S.Y.forEach((y, i) => S.flat.setMatrixAt(i, on.has(i) ? zero : y.m)); S.flat.instanceMatrix.needsUpdate = true;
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
