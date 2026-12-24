/**
 * Sümela Manastırı — sahne.
 *   tarama-yakin/uzak.glb → GeopilotXYZ'nin 3B taraması (CC BY 4.0): cephe, teraslar, kayalık. Işığı fotoğraftan gelir.
 *   avlu, dogu, yol.glb   → Blender'da modellenen bölümler (scripts/blender/sumela_yapi.py); ışıkları önceden hesaplanır (…-isik).
 *   kaya.glb              → taramanın bittiği yerden devam eden kayalık (köşe rengi taramadan).
 * Sahnede ışık kaynağı yoktur; her yüzey ışıksız çizilir. Arazi ve ağaçların ışığı da köşe renginde ya da görselin içindedir.
 */
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useLoader } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import { Doku } from '../shared/doku';
import { useHafif } from '../shared/hud/settings';
import { rng, type Tier } from '../shared/walkKit';
import { CHURCH, LEFT, PATH, STAIR, START, VALLEY_Y, churchXZ, floorAt, onWay, terrainY, type V3 } from './site';

const URL_ = `${import.meta.env.BASE_URL}sumela/`;
/** scripts/sumela_paket.py SCALE ile aynı */
const LIGHT_SCALE = 2;
export const SUN_DIR = new THREE.Vector3(-0.3, 0.7, 0.65).normalize();
export const HAZE = '#cfdbe2';
/** Çizim sırası: yakındaki duvarlar, sonra kayalık, sonra arazi ve ağaçlar. Duvarın arkasında kalan pikseller boşuna hesaplanmaz */
const ONCE = -2, SONRA = -1;
const smooth = (a: number, b: number, t: number) => { const u = Math.max(0, Math.min(1, (t - a) / (b - a))); return u * u * (3 - 2 * u); };
const useGlb = (ad: string) => useGLTF(`${URL_}${ad}.glb`, false, true).scene;
const meshes = (o: THREE.Object3D) => { const L: THREE.Mesh[] = []; o.traverse((q) => { if ((q as THREE.Mesh).isMesh) L.push(q as THREE.Mesh); }); return L; };
/** Büyük ağı kare bölgelere ayırır (köşeler ortak, yalnız üçgen listesi bölünür): bakılmayan yöndeki parçalar çizilmez */
function parcala(g: THREE.BufferGeometry, mat: THREE.Material, M: THREE.Matrix4, boy: number, sira = 0) {
  const p = g.attributes.position, ix = g.index!, V = Array.from({ length: p.count }, (_, i) => new THREE.Vector3().fromBufferAttribute(p, i)), kume = new Map<string, number[]>(), w = new THREE.Vector3(), out = new THREE.Group(), kutu = new THREE.Box3();
  for (let i = 0; i < ix.count; i += 3) { const a = ix.getX(i), b = ix.getX(i + 1), c = ix.getX(i + 2); w.copy(V[a]).applyMatrix4(M); const k = `${Math.floor(w.x / boy)},${Math.floor(w.z / boy)}`; const L = kume.get(k); if (L) L.push(a, b, c); else kume.set(k, [a, b, c]); }
  kume.forEach((L) => { const q = new THREE.BufferGeometry(); for (const ad in g.attributes) q.setAttribute(ad, g.attributes[ad]); q.setIndex(L); kutu.makeEmpty(); L.forEach((i) => kutu.expandByPoint(V[i])); q.boundingSphere = kutu.getBoundingSphere(new THREE.Sphere()); q.boundingBox = kutu.clone();
    const m = new THREE.Mesh(q, mat); m.applyMatrix4(M); m.renderOrder = sira; out.add(m); });
  return out;
}
const birak = (g: THREE.Object3D) => meshes(g).forEach((m) => m.geometry.dispose());
/** Dokular: tekrar eden taşlar ve freskler. GLB dokuları gibi ters çevrilmez */
function useMaps<K extends string>(files: Record<K, string>, repeat = true) {
  // useLoader'ın dizisi her çizimde aynıdır; needsUpdate yeniden işaretlenirse bütün dokular baştan yüklenir ve oyun saniyelerce donar
  const L = useLoader(Doku, Object.values<string>(files).map((f) => `${URL_}${f}.webp`));
  return useMemo(() => { L.forEach((m) => { m.colorSpace = THREE.SRGBColorSpace; m.flipY = false; m.anisotropy = 8; m.wrapS = m.wrapT = repeat ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping; m.needsUpdate = true; }); return Object.fromEntries(Object.keys(files).map((k, i) => [k, L[i]])) as Record<K, THREE.Texture>; }, [L, repeat]);   // eslint-disable-line react-hooks/exhaustive-deps
}

/* ===================== modellenen yapılar ===================== */
const LEVHA = () => { const c = document.createElement('canvas'); c.width = 768; c.height = 260; const g = c.getContext('2d')!; g.fillStyle = '#4a1f1c'; g.fillRect(0, 0, 768, 260); g.fillStyle = '#f1ece2'; g.textAlign = 'center'; g.font = '600 66px system-ui, sans-serif'; g.fillText('SÜMELA MANASTIRI', 384, 112); g.font = '400 46px system-ui, sans-serif'; g.fillText('Sumela Monastery  →', 384, 194); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.flipY = false; return t; };
export function Yapilar({ tier }: { tier: Tier }) {
  const low = tier === 'low', avlu = useGlb('avlu'), dogu = useGlb('dogu'), yol = useGlb('yol'), k = low ? '-kucuk' : '';
  const tex = useMaps({ moloz: 'moloz', koyutas: 'koyutas', kesme: 'kesme', doseme: 'doseme', ahsap: 'ahsap', kiremit: 'kiremit', siva: 'siva', toprak: 'toprak', kayalik: 'kaya' }), fresk = useMaps({ 'fresk-dis': `fresk-dis${k}`, 'fresk-ic': `fresk-ic${k}` }, false), isik = useMaps({ avlu: 'avlu-isik', dogu: 'dogu-isik', yol: 'yol-isik' }, false);
  const mats = useMemo(() => {
    const out: THREE.Material[] = [], doku: Record<string, THREE.Texture> = { ...tex, ...fresk, tugla: tex.kesme };
    ([['avlu', avlu], ['dogu', dogu], ['yol', yol]] as const).forEach(([ad, sc]) => {
      const L = isik[ad]; L.channel = 1; const M = new Map<string, THREE.Material>();
      meshes(sc).forEach((m) => {
        const src = m.material as THREE.MeshStandardMaterial, name = src.name; let mt = M.get(name) ?? (out.includes(src) ? src : undefined);
        if (!mt) { const map = name.startsWith('yazi:') ? LEVHA() : doku[name] ?? null; mt = new THREE.MeshBasicMaterial({ name, map, color: map ? (name === 'kayalik' ? '#e6dccb' : '#ffffff') : src.color, lightMap: L, lightMapIntensity: Math.PI * LIGHT_SCALE, side: name === 'kiremit' || name === 'levha' ? THREE.DoubleSide : THREE.FrontSide }); M.set(name, mt); out.push(mt); }
        m.material = mt; m.renderOrder = ONCE;
      });
    });
    return out;
  }, [avlu, dogu, yol, tex, fresk, isik]);
  useEffect(() => () => mats.forEach((m) => m.dispose()), [mats]);
  return <><primitive object={avlu} /><primitive object={dogu} /><primitive object={yol} /></>;
}

/* ===================== tarama ve kayalık ===================== */
/** Kaya dokusunu iki ölçekte ve iki açıda karıştırır: uzaktan tekrar eden desen görünmez */
function tekrarsiz(m: THREE.MeshBasicMaterial, s1 = 0.31, s2 = 0.083) {
  m.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', `
    { vec2 u = vMapUv; vec3 a = texture2D(map, u).rgb, b = texture2D(map, mat2(0.8, 0.6, -0.6, 0.8) * u * ${s1.toFixed(3)} + 0.37).rgb, c = texture2D(map, mat2(0.6, -0.8, 0.8, 0.6) * u * ${s2.toFixed(3)} + 0.71).rgb;
      float y = clamp(length(fwidth(u)) * 9.0, 0.0, 1.0); vec3 t = mix(a, vec3(0.178), y * 0.85) / 0.178; t *= mix(vec3(1.0), b / 0.178, 0.75); t *= mix(vec3(1.0), c / 0.178, 0.9); diffuseColor.rgb = pow(diffuseColor.rgb * t * 0.178, vec3(0.86)); }`); };
  m.customProgramCacheKey = () => `tekrarsiz${s1}${s2}`; return m;
}
/** Fotoğraftan gelen dokunun koyu gölgesini biraz açar */
const acik = (m: THREE.MeshBasicMaterial) => { m.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\ndiffuseColor.rgb = pow(diffuseColor.rgb, vec3(0.8));'); }; m.customProgramCacheKey = () => 'acik'; return m; };
export function Kayalik({ tier }: { tier: Tier }) {
  const k = tier === 'low' ? '-kucuk' : '', yakin = useGlb('tarama-yakin'), uzak = useGlb('tarama-uzak'), kaya = useGlb('kaya'), at = useMaps({ yakin: `tarama-yakin${k}`, uzak: `tarama-uzak${k}` }, false), { kt } = useMaps({ kt: 'kaya' });
  const { mats, parca } = useMemo(() => {
    const M = [acik(new THREE.MeshBasicMaterial({ map: at.yakin, side: THREE.DoubleSide })), acik(new THREE.MeshBasicMaterial({ map: at.uzak, side: THREE.DoubleSide })), tekrarsiz(new THREE.MeshBasicMaterial({ map: kt, vertexColors: true, side: THREE.DoubleSide }))];
    return { mats: M, parca: [yakin, uzak, kaya].flatMap((s, i) => { s.updateMatrixWorld(true); return meshes(s).map((m) => parcala(m.geometry, M[i], m.matrixWorld, i === 2 ? 110 : 24, SONRA)); }) };
  }, [yakin, uzak, kaya, at, kt]);
  useEffect(() => () => { mats.forEach((m) => m.dispose()); parca.forEach(birak); }, [mats, parca]);
  return <>{parca.map((g, i) => <primitive key={i} object={g} />)}<KayaAgaclari kaya={kaya} n={tier === 'low' ? 220 : 620} /></>;
}

/* ===================== arazi ===================== */
/** Sık ızgara patika ve merdivenin çevresinde, seyrek ızgara karşı yamaçta */
const isinla = (t: number, a: number, b: number) => a * t + b * t * t * t * Math.abs(t);
function araziGeo(tier: Tier) {
  const nx = tier === 'low' ? 150 : 230, nz = tier === 'low' ? 170 : 260, P = new Float32Array((nx + 1) * (nz + 1) * 3), C = new Float32Array(P.length), U = new Float32Array((nx + 1) * (nz + 1) * 2), I: number[] = [], c = new THREE.Color();
  const orman = new THREE.Color('#2f4224'), yosun = new THREE.Color('#55683a'), toprak = new THREE.Color('#6d5d45'), tas = new THREE.Color('#56584a'), n = new THREE.Vector3();
  for (let j = 0, k = 0; j <= nz; j++) for (let i = 0; i <= nx; i++, k++) {
    const u = (i / nx) * 2 - 1, v = (j / nz) * 2 - 1, x = -50 + isinla(u, 110, 780), z = v < 0 ? 50 + v * 80 : 50 + isinla(v, 80, 1080), y = terrainY(x, z), e = 1.2;
    P.set([x, y, z], k * 3); U.set([x / 4, z / 4], k * 2); n.set(terrainY(x - e, z) - terrainY(x + e, z), 2 * e, terrainY(x, z - e) - terrainY(x, z + e)).normalize();
    const w = 0.5 + 0.25 * Math.sin(x * 0.21 + 2 * Math.sin(z * 0.13)) + 0.25 * Math.sin(z * 0.17 + 1.7 * Math.sin(x * 0.19)), g = 0.5 + 0.5 * Math.sin(x * 0.63 + 1.9 * Math.sin(z * 0.47)) * Math.sin(z * 0.59 + 1.3 * Math.sin(x * 0.41)), d = Math.min(onWay(PATH, x, z).d, onWay(STAIR, x, z).d);
    c.copy(orman).lerp(yosun, w * 0.8).lerp(toprak, smooth(0.55, 0.9, 1 - w) * 0.55 + (1 - smooth(1.4, 4.5, d)) * 0.7).lerp(tas, smooth(0.72, 0.5, n.y) * 0.8);
    c.multiplyScalar((0.62 + 0.75 * Math.max(0, n.dot(SUN_DIR))) * (0.66 + 0.5 * smooth(0.25, 0.75, g))).multiplyScalar(z > 200 ? 0.8 : 1); C.set([c.r, c.g, c.b], k * 3);   // ağaç altı alaca gölge
  }
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + nx + 1; I.push(a, b, a + 1, a + 1, b, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('color', new THREE.BufferAttribute(C, 3)); g.setAttribute('uv', new THREE.BufferAttribute(U, 2)); g.setIndex(I); return g;
}
/** Taş döşeli patika: orta çizgiden iki yana, kenarı toprağa gömülür */
function patikaGeo() {
  const P: number[] = [], U: number[] = [], C: number[] = [], I: number[] = [], pts: V3[] = []; PATH.pts.slice(1).forEach((b, i) => { const a = PATH.pts[i], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.7); for (let k = i ? 1 : 0; k <= n; k++) { const t = k / n; pts.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]); } });
  let s = 0; const W = [-1.75, -1.4, -0.5, 0.5, 1.4, 1.75];
  pts.forEach((p, i) => { const a = pts[Math.max(0, i - 3)], b = pts[Math.min(pts.length - 1, i + 3)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, nz = (b[0] - a[0]) / l; if (i) s += Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]);
    W.forEach((w, k) => { const e = k === 0 || k === 5, o = w + (e ? 0 : 0.09 * Math.sin(s * 1.9 + k * 2)); P.push(p[0] + nx * o, p[2] - (e ? 0.4 : 0) + 0.012 * Math.sin(s * 3 + k), p[1] + nz * o); U.push(o / 2.4, s / 2.4); const v = (e ? 0.35 : 0.72) * (0.78 + 0.3 * smooth(-0.3, 0.5, Math.sin(s * 0.9 + 2 * Math.sin(s * 0.37)) + 0.3 * Math.sin(k + s * 2))); C.push(v, v * 0.98, v * 0.9); });
    if (i) for (let k = 0; k < 5; k++) { const a0 = (i - 1) * 6 + k, b0 = i * 6 + k; I.push(a0, a0 + 1, b0, b0, a0 + 1, b0 + 1); } });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); return g;
}
export function Arazi({ tier }: { tier: Tier }) {
  const t = useMaps({ toprak: 'toprak', doseme: 'doseme' }), g = useMemo(() => araziGeo(tier), [tier]), p = useMemo(patikaGeo, []);
  const m = useMemo(() => { const q = new THREE.MeshBasicMaterial({ map: t.toprak, vertexColors: true }); q.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', '{ float a = texture2D(map, vMapUv).g, b = texture2D(map, vMapUv.yx * 0.23 + 0.4).g; diffuseColor.rgb *= (a / 0.145) * mix(1.0, b / 0.145, 0.7); }'); }; return q; }, [t.toprak]);
  const arazi = useMemo(() => parcala(g, m, new THREE.Matrix4(), 240), [g, m]);
  useEffect(() => () => birak(arazi), [arazi]);
  return <><primitive object={arazi} /><mesh geometry={p}><meshBasicMaterial map={t.doseme} vertexColors side={THREE.DoubleSide} /></mesh></>;
}

/* ===================== orman ===================== */
/** Uzakta küçülen dokuda ince dalların saydamlığı eriyip ağaç direk gibi kalmasın */
const DAL_KORU = '#include <map_fragment>\n{ vec2 q = vMapUv * vec2(textureSize(map, 0)); vec2 dq = max(abs(dFdx(q)), abs(dFdy(q))); diffuseColor.a *= 1.0 + 0.45 * clamp(log2(max(dq.x, dq.y)), 0.0, 6.0); }';
/** Saydam ağaç görseli (orman-atlas: üst sıra 4 ladin, alt sıra 2 kayın, genç ladin, çalı): her zaman oyuncuya döner */
function kartMat(map: THREE.Texture) {
  const mat = new THREE.MeshBasicMaterial({ map, alphaTest: 0.36 });
  mat.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 aTile;').replace('#include <uv_vertex>', '#include <uv_vertex>\nvMapUv = (aTile + 0.004 + vec2(uv.x, 1.0 - uv.y) * 0.992) / vec2(4.0, 2.0);')
      .replace('#include <project_vertex>', `vec3 o = instanceMatrix[3].xyz; vec2 f = normalize(cameraPosition.xz - o.xz);
        vec4 mvPosition = viewMatrix * vec4(o + vec3(f.y, 0.0, -f.x) * position.x * instanceMatrix[0].x + vec3(0.0, position.y * instanceMatrix[1].y, 0.0), 1.0);
        gl_Position = projectionMatrix * mvPosition;`);
  };
  return mat;
}
/** Oyun takılınca sahne yeniden kurulmaz (o da dondurur), kopyaların bir bölümü çizilmez */
function useSeyrek(o: THREE.Object3D) {
  const az = useHafif((x) => x.on);
  useEffect(() => { o.traverse((q) => { const m = q as THREE.InstancedMesh; if (m.isInstancedMesh) { const n = (m.userData.n ??= m.count) as number; m.count = az ? Math.ceil(n * 0.4) : n; } }); }, [o, az]);
}
interface Agac { p: V3; h: number; t: number; b: number }
/** Ağaçlar bölge bölge çizilir: bakılmayan yöndekiler hiç çizilmez */
const BOLGE = 300;
function Kartlar({ list }: { list: Agac[] }) {
  const { atlas } = useMaps({ atlas: 'orman-atlas' }, false);
  const obj = useMemo(() => {
    const g = new THREE.Group(), mat = kartMat(atlas), m = new THREE.Matrix4(), c = new THREE.Color(), kume = new Map<string, Agac[]>(); mat.side = THREE.DoubleSide;
    list.forEach((a) => { const k = `${Math.floor(a.p[0] / BOLGE)},${Math.floor(a.p[2] / BOLGE)}`; const L = kume.get(k); if (L) L.push(a); else kume.set(k, [a]); });
    kume.forEach((L) => {
      const geo = new THREE.PlaneGeometry(1, 1).translate(0, 0.475, 0), tile = new Float32Array(L.length * 2), mesh = new THREE.InstancedMesh(geo, mat, L.length), kutu = new THREE.Box3(), v = new THREE.Vector3();
      L.forEach((a, i) => { tile[i * 2] = a.t % 4; tile[i * 2 + 1] = Math.floor(a.t / 4); mesh.setMatrixAt(i, m.makeScale(a.h * (i % 2 ? 1 : -1), a.h, 1).setPosition(...a.p)); mesh.setColorAt(i, c.setRGB(a.b, a.b, a.b * 0.96)); const h = a.h * 0.55; kutu.expandByPoint(v.set(a.p[0] - h, a.p[1], a.p[2] - h)).expandByPoint(v.set(a.p[0] + h, a.p[1] + a.h, a.p[2] + h)); });
      geo.setAttribute('aTile', new THREE.InstancedBufferAttribute(tile, 2)); mesh.boundingSphere = kutu.getBoundingSphere(new THREE.Sphere()); g.add(mesh);
    });
    return g;
  }, [list, atlas]);
  useEffect(() => () => obj.children.forEach((o) => { const m = o as THREE.InstancedMesh; m.geometry.dispose(); (m.material as THREE.Material).dispose(); m.dispose(); }), [obj]);
  useSeyrek(obj);
  return <primitive object={obj} />;
}
/** Kayalığın çıkıntılarında ve üstünde tutunan ladinler */
function KayaAgaclari({ kaya, n }: { kaya: THREE.Object3D; n: number }) {
  const list = useMemo(() => {
    const r = rng(77), out: Agac[] = [], a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), nn = new THREE.Vector3(), M = meshes(kaya)[0]; M.updateWorldMatrix(true, false); const p = M.geometry.attributes.position, ix = M.geometry.index!, tri = ix.count / 3;
    for (let k = 0; k < tri * 3 && out.length < n; k++) {
      const i = Math.floor(r() * tri) * 3; a.fromBufferAttribute(p, ix.getX(i)).applyMatrix4(M.matrixWorld); b.fromBufferAttribute(p, ix.getX(i + 1)).applyMatrix4(M.matrixWorld); c.fromBufferAttribute(p, ix.getX(i + 2)).applyMatrix4(M.matrixWorld);
      nn.crossVectors(b.clone().sub(a), c.clone().sub(a)).normalize(); const up = Math.abs(nn.y), near = a.x > -45 && a.x < 60 && a.y < 45; if (near || a.y < -5 || r() > (up - 0.45) * 3) continue;
      const u = r(), v = r() * (1 - u); a.addScaledVector(b.clone().sub(a), u).addScaledVector(c.clone().sub(a), v); out.push({ p: [a.x, a.y - 0.8, a.z + 0.3], h: 5 + r() * 9 * Math.min(1, up + 0.3), t: r() < 0.8 ? Math.floor(r() * 4) : 6, b: 0.72 + r() * 0.35 });
    }
    return out;
  }, [kaya, n]);
  return <Kartlar list={list} />;
}
/** Yürünen yola yakın yerler (yol kapanmasın, manzara açık kalsın) */
const yolUzak = (x: number, z: number) => Math.min(onWay(PATH, x, z).d, onWay(STAIR, x, z).d);
const manzara = (x: number, z: number) => {     // cephenin önü ile başlangıçtan manastıra bakış ekseni
  if (x > -66 && x < 44 && z > 24 && z < 56) return true; const [ax, az] = START.at, dx = 6 - ax, dz = 16 - az, l = Math.hypot(dx, dz), t = ((x - ax) * dx + (z - az) * dz) / l, o = Math.abs((x - ax) * dz - (z - az) * dx) / l; return t > -7 && t < l && o < 8 + t * 0.5;
};
export function Orman({ tier }: { tier: Tier }) {
  const low = tier === 'low', ladin = useGlb('ladin'), { dal } = useMaps({ dal: 'dal' }, false);
  const { kabuk } = useMaps({ kabuk: 'kaya' }), { uzak, yakin } = useMemo(() => {
    const r = rng(23), uzak: Agac[] = [], yakin: { p: V3; h: number; a: number }[] = [], N = low ? 3800 : 9500;
    for (let i = 0; i < 9000 && yakin.length < (low ? 34 : 84); i++) { const x = -112 + r() * 78, z = 33 + r() * 84, d = yolUzak(x, z); if (d < 3.4 || d > 22 || manzara(x, z) || yakin.some((q) => Math.hypot(q.p[0] - x, q.p[2] - z) < 3.6)) continue; yakin.push({ p: [x, terrainY(x, z) - 0.3, z], h: 15 + r() * 15, a: r() * 6 }); }
    for (let i = 0; i < N * 12 && uzak.length < N; i++) {
      const far = r() < 0.72, x = far ? -760 + r() * 1420 : -260 + r() * 420, z = far ? 170 + Math.sqrt(r()) * 900 : 26 + r() * 190, d = yolUzak(x, z); if (d < 13 || manzara(x, z) || (z < 40 && x > -90 && x < 60) || Math.abs(z - 400) < 9) continue;
      const y = terrainY(x, z), k = r(), bk = Math.sin(x * 0.012 + 2) * Math.sin(z * 0.015) > 0.15 ? 0.45 : 0.16;                                                     // kayın kümeleri
      uzak.push({ p: [x, y - 0.8, z], h: (far ? 21 : 17) + r() * 13, t: k < bk ? 4 + Math.floor(r() * 2) : Math.floor(r() * 4), b: 0.66 + r() * 0.36 });
    }
    for (let i = 0; i < 2600 && i < (low ? 700 : 2600); i++) { const x = -116 + r() * 96, z = 30 + r() * 90, d = yolUzak(x, z); if (d < 2.6 || d > 34 || (x > -34 && z < 34)) continue; uzak.push({ p: [x, terrainY(x, z) - 0.25, z], h: 1.1 + r() * 2.1, t: r() < 0.75 ? 7 : 6, b: 0.62 + r() * 0.4 }); }
    for (let i = 0; i < (low ? 500 : 1700); i++) { const x = -70 + r() * 130, z = 22 + r() * 80; if (!manzara(x, z) || yolUzak(x, z) < 3 || floorAt(x, z) !== null || (x > -34 && x < 36 && z < 27)) continue; uzak.push({ p: [x, terrainY(x, z) - 0.5, z], h: 1.6 + r() * 3.2, t: r() < 0.8 ? 7 : 6, b: 0.55 + r() * 0.42 }); }      // manzaranın önünde yalnız alçak bitki
    return { uzak, yakin };
  }, [low]);
  const near = useMemo(() => {
    const g = new THREE.Group(), q = new THREE.Quaternion(), m = new THREE.Matrix4();
    meshes(ladin).forEach((o) => {
      o.updateWorldMatrix(true, false); const yap = (o.material as THREE.Material).name.startsWith('dal'), mt = yap ? new THREE.MeshBasicMaterial({ map: dal, alphaTest: 0.33, side: THREE.DoubleSide }) : new THREE.MeshBasicMaterial({ map: kabuk, color: '#857567' });
      if (yap) mt.onBeforeCompile = (sh) => { sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying float vIc;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvIc = 0.42 + 0.75 * smoothstep(0.0, 0.17, length(position.xz)) + 0.25 * position.y;'); sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vIc;').replace('#include <map_fragment>', `${DAL_KORU}\ndiffuseColor.rgb *= vIc;`); };   // tacın içi koyu
      const geo = o.geometry.clone().applyMatrix4(o.matrixWorld), im = new THREE.InstancedMesh(geo, mt, yakin.length); yakin.forEach((a, i) => im.setMatrixAt(i, m.compose(new THREE.Vector3(...a.p), q.setFromAxisAngle(THREE.Object3D.DEFAULT_UP, a.a), new THREE.Vector3(a.h, a.h, a.h)))); im.computeBoundingSphere(); g.add(im);
    });
    return g;
  }, [ladin, dal, kabuk, yakin]);
  useEffect(() => () => near.children.forEach((o) => { const m = o as THREE.InstancedMesh; m.geometry.dispose(); (m.material as THREE.Material).dispose(); m.dispose(); }), [near]);
  useSeyrek(near);
  return <><Kartlar list={uzak} /><primitive object={near} /><Egrelti n={low ? 500 : 1500} /></>;
}
function Egrelti({ n }: { n: number }) {
  const { map } = useMaps({ map: 'egrelti' }, false);
  const obj = useMemo(() => {
    const a = new THREE.PlaneGeometry(1, 1).translate(0, 0.42, 0), P: number[] = [], U: number[] = [], I: number[] = []; [0, 1.05, 2.1].forEach((w, k) => { const b = a.clone().rotateY(w), p = b.attributes.position, u = b.attributes.uv; for (let i = 0; i < 4; i++) { P.push(p.getX(i), p.getY(i), p.getZ(i)); U.push(u.getX(i), 1 - u.getY(i)); } I.push(...[0, 2, 1, 2, 3, 1].map((q) => q + k * 4)); });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); const im = new THREE.InstancedMesh(g, new THREE.MeshBasicMaterial({ map, alphaTest: 0.35, side: THREE.DoubleSide }), n), r = rng(9), o = new THREE.Object3D(), c = new THREE.Color(); let k = 0;
    for (let i = 0; i < n * 9 && k < n; i++) { const w = r() < 0.75 ? PATH : STAIR, s = Math.floor(r() * (w.pts.length - 1)), p = w.pts[s], q = w.pts[s + 1], t = r(), x = p[0] + (q[0] - p[0]) * t + (r() - 0.5) * 20, z = p[1] + (q[1] - p[1]) * t + (r() - 0.5) * 20; if (yolUzak(x, z) < 1.9 || (w === STAIR && z < onWay(STAIR, x, z).d + 26) || floorAt(x, z) !== null) continue;
      const h = 0.7 + r() * 0.8, v = 0.6 + r() * 0.45; o.position.set(x, terrainY(x, z) - 0.06, z); o.rotation.set((r() - 0.5) * 0.3, r() * 6, (r() - 0.5) * 0.3); o.scale.setScalar(h); o.updateMatrix(); im.setMatrixAt(k, o.matrix); im.setColorAt(k, c.setRGB(v, v, v * 0.92)); k++; }
    im.count = k; im.computeBoundingSphere(); return im;
  }, [map, n]);
  useEffect(() => () => { obj.geometry.dispose(); (obj.material as THREE.Material).dispose(); obj.dispose(); }, [obj]);
  useSeyrek(obj);
  return <primitive object={obj} />;
}

/* ===================== uzak sırtlar, sis ===================== */
/** Ormanlı sıradağlar: iki kat silüet, uzaklaştıkça puslanır */
export function Sirtlar() {
  const list = useMemo(() => [[1500, 330, 1, '#5f7a72'], [2300, 620, 2, '#8ba3a8'], [3100, 860, 3, '#abbfc8']].map(([R, H, s, c]) => {
    const r = rng(40 + (s as number)), f = Array.from({ length: 7 }, () => r() * 6.28), n = 260, P: number[] = [], C: number[] = [], I: number[] = [], col = new THREE.Color(c as string), al = new THREE.Color(HAZE);
    for (let i = 0; i <= n; i++) { const a = (i / n) * Math.PI * 2, h = (H as number) * (0.55 + 0.2 * Math.sin(a * 3 + f[0]) + 0.14 * Math.sin(a * 7 + f[1]) + 0.08 * Math.sin(a * 17 + f[2]) + 0.035 * Math.sin(a * 41 + f[3]) + 0.018 * Math.sin(a * 97 + f[4]) + 0.012 * r()); P.push(Math.sin(a) * (R as number), VALLEY_Y - 60, Math.cos(a) * (R as number), Math.sin(a) * (R as number), VALLEY_Y + 130 + h, Math.cos(a) * (R as number)); C.push(al.r, al.g, al.b, col.r, col.g, col.b); if (i) { const k = i * 2; I.push(k - 2, k - 1, k, k, k - 1, k + 1); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); return g;
  }), []);
  return <>{list.map((g, i) => <mesh key={i} geometry={g} frustumCulled={false}><meshBasicMaterial vertexColors side={THREE.DoubleSide} fog={false} /></mesh>)}</>;
}
export function Sis({ n }: { n: number }) {
  const tex = useMemo(() => { const c = document.createElement('canvas'); c.width = 256; c.height = 128; const g = c.getContext('2d')!, r = rng(5); for (let i = 0; i < 40; i++) { const x = 50 + r() * 156, y = 44 + r() * 40, rad = 16 + r() * 32, gr = g.createRadialGradient(x, y, 0, x, y, rad); gr.addColorStop(0, 'rgba(255,255,255,.22)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 128); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }, []);
  const list = useMemo(() => { const r = rng(14); return Array.from({ length: n }, () => ({ x: -480 + r() * 900, y: -190 + r() * 150, z: 230 + r() * 460, s: 130 + r() * 190, v: 0.4 + r() * 0.8 })); }, [n]), refs = useRef<(THREE.Sprite | null)[]>([]);
  useFrame(({ clock }) => list.forEach((c, i) => { const s = refs.current[i]; if (s) s.position.x = c.x + Math.sin(clock.elapsedTime * 0.02 * c.v + i) * 40; }));
  return <>{list.map((c, i) => <sprite key={i} ref={(s) => { refs.current[i] = s; }} position={[c.x, c.y, c.z]} scale={[c.s, c.s * 0.34, 1]}><spriteMaterial map={tex} transparent depthWrite={false} fog={false} opacity={0.6} /></sprite>)}</>;
}

/* ===================== küçük canlılıklar ===================== */
/** Kilisedeki mum alevleri ve çeşmeye damlayan su */
export function Canli() {
  const alev = useRef<THREE.InstancedMesh>(null), damla = useRef<THREE.InstancedMesh>(null);
  const mum = useMemo(() => ([[3.2, -6.3], [8.9, -1.6]] as const).flatMap(([u, o]) => Array.from({ length: 9 }, (_, i) => { const t = (i / 9) * 2 * Math.PI, [x, z] = churchXZ(u + 0.17 * Math.cos(t), o + 0.17 * Math.sin(t)); return [x, CHURCH.floor + 1.205 + 0.04 * (i % 3), z] as V3; })), []);
  const su = useMemo<V3>(() => { const { a, b, fountain } = LEFT, L = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / L, dz = (b[1] - a[1]) / L, m = (fountain[0] + fountain[1]) / 2; return [a[0] + dx * m - dz * 0.2, 0.95, a[1] + dz * m + dx * 0.2]; }, []);
  const o = useMemo(() => new THREE.Object3D(), []);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (alev.current) { mum.forEach((p, i) => { const k = 0.85 + 0.22 * Math.sin(t * 9 + i * 2.3) * Math.sin(t * 5.3 + i); o.position.set(...p); o.scale.set(1, k, 1); o.updateMatrix(); alev.current!.setMatrixAt(i, o.matrix); }); alev.current.instanceMatrix.needsUpdate = true; }
    if (damla.current) { for (let i = 0; i < 5; i++) { const f = (t * 0.9 + i * 0.2) % 1; o.position.set(su[0], su[1] - 0.86 * f * f, su[2]); o.scale.set(1, 1.4 + f * 2, 1); o.updateMatrix(); damla.current.setMatrixAt(i, o.matrix); } damla.current.instanceMatrix.needsUpdate = true; }
  });
  return <><instancedMesh ref={alev} args={[undefined, undefined, mum.length]} frustumCulled={false}><sphereGeometry args={[0.013, 6, 8]} /><meshBasicMaterial color={[2.6, 1.6, 0.6]} toneMapped={false} /></instancedMesh><instancedMesh ref={damla} args={[undefined, undefined, 5]} frustumCulled={false}><sphereGeometry args={[0.008, 6, 6]} /><meshBasicMaterial color="#dfeef2" /></instancedMesh></>;
}
