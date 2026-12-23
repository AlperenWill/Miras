/**
 * Ayasofya — sahne. Tümü prosedürel geometri (model dosyası yok); ölçüler hagia.ts'teki yayımlanmış yaklaşık değerlerden.
 * Çizim çağrıları: sütunlar tür başına 1 InstancedMesh (3) + başlıklar 1; 64 pencere 1; ışık huzmeleri 1; ışık havuzları 1;
 * ziyaretçiler 1; kandiller 2. Aşamalı yükleme: stage 0 kabuk (zemin, ayaklar, kubbe) → 1 sütunlar ve galeriler → 2 ayrıntılar.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import { kandilGeometry, mihrabGeometry, minberGeometry, ottomanTextures, samdanGeometry } from './ottoman';
import { AISLE_Z, APEX_Y, GALLERY_Y, MAHFILS, MIHRAB, MINBAR, NARTHEX, NAVE_X, R, columns, domeWindows, shafts, sunVector, tympanumWindows, type V3 } from './hagia';
import { PANELS, goldMosaic, marble, panelTextures } from './materials';
import { archPane, archWall, line } from './archWall';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { ROUNDEL_NAMES, roundelTexture } from './ornament';
import { mosaicTextures, type MosaicArt } from './interiorArt';
import { bronzeDoorMaterial } from './InteriorDetails';

export type Tier = 'low' | 'medium' | 'high';
const scaleUV = (g: THREE.BufferGeometry, sx: number, sy: number) => { const u = g.attributes.uv as THREE.BufferAttribute; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * sx, u.getY(i) * sy); return g; };

/* ---------- galeriler, kirişler ---------- */
export function Galleries() {
  // yan nef ve galeri dış duvarlarında içeriden parlayan pencereler (gün ışığı)
  const wins = useMemo(() => { const g = archPane(1.6, 3.4), im = new THREE.InstancedMesh(g, new THREE.MeshBasicMaterial({ color: new THREE.Color('#fff1d6').multiplyScalar(1.5), toneMapped: false, side: THREE.DoubleSide }), 66), M4 = new THREE.Matrix4(), q = new THREE.Quaternion(); let k = 0;
    for (const s of [-1, 1]) for (const y of [4.2, 16.5]) for (let i = 0; i < 14; i++) im.setMatrixAt(k++, M4.compose(new THREE.Vector3(-30 + ((i + 0.5) / 14) * 60, y, s * (AISLE_Z - 0.03)), q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), s > 0 ? Math.PI : 0), new THREE.Vector3(1, 1, 1)));
    for (let i = 0; i < 12; i++) if (i < 4 || i > 7) im.setMatrixAt(k++, M4.compose(new THREE.Vector3(NARTHEX.x0 + 0.03, 4.6, -26 + ((i + 0.5) / 12) * 52), q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI / 2), new THREE.Vector3(0.8, 0.8, 0.8)));   // narteks batı duvarı (loş kalsın: küçük)
    im.count = k; return im; }, []);
  return <primitive object={wins} />;
}

/* ---------- sütunlar: tür başına tek InstancedMesh ---------- */
export function Columns({ tier }: { tier: Tier }) {
  const cols = useMemo(columns, []);
  const meshes = useMemo(() => {
    const seg = tier === 'low' ? 10 : 18;
    const shaft = scaleUV(new THREE.CylinderGeometry(0.93, 1, 1, seg, 1, true).translate(0, 0.5, 0), 2, 3);
    const out: THREE.InstancedMesh[] = [];
    for (const kind of ['verd', 'porphyry', 'white'] as const) {
      const list = cols.filter((c) => c.kind === kind), m = new THREE.InstancedMesh(shaft, marble(kind, [1, 1], 0.14), list.length);
      list.forEach((c, i) => m.setMatrixAt(i, new THREE.Matrix4().compose(new THREE.Vector3(...c.pos), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), i * 1.7), new THREE.Vector3(c.r, c.h - 0.9, c.r))));
      m.castShadow = true; out.push(m);
    }
    // başlıklar ve kaideler: tek geometri (sepet başlık ~ kesik koni + abaküs), tek InstancedMesh
    const cap = new THREE.CylinderGeometry(1.75, 1, 0.9, seg, 1).translate(0, 0.45, 0);
    const caps = new THREE.InstancedMesh(cap, marble('white', [2, 1], 0.4), cols.length * 2);
    cols.forEach((c, i) => {
      caps.setMatrixAt(i * 2, new THREE.Matrix4().compose(new THREE.Vector3(c.pos[0], c.pos[1] + c.h - 0.9, c.pos[2]), new THREE.Quaternion(), new THREE.Vector3(c.r, 1, c.r)));
      caps.setMatrixAt(i * 2 + 1, new THREE.Matrix4().compose(new THREE.Vector3(c.pos[0], c.pos[1] + 0.32, c.pos[2]), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), Math.PI), new THREE.Vector3(c.r * 0.8, 0.35, c.r * 0.8)));
    });
    out.push(caps); return out;
  }, [cols, tier]);
  return <>{meshes.map((m, i) => <primitive key={i} object={m} />)}</>;
}

/* ---------- pencereler: 40 kubbe + 24 timpanon, tek InstancedMesh; parlaklık güneşe göre ---------- */
export function Windows({ hour }: { hour: number }) {
  // kubbe pencereleri hafifçe aşağı eğik (kasnak kubbe eğrisinde): alttan bakınca 40 pencerelik ışık halkası seçilir
  const list = useMemo(() => [...domeWindows().map((w) => ({ ...w, size: [1.25, 2.5] as const, tilt: 0.35 })), ...tympanumWindows().map((w) => ({ ...w, size: [1.7, 3.1] as const, tilt: 0 }))], []);
  const mesh = useMemo(() => {
    const m = new THREE.InstancedMesh(archPane(1.7, 3.1), new THREE.MeshBasicMaterial({ toneMapped: false, side: THREE.DoubleSide }), list.length);
    list.forEach((w, i) => {
      const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(w.tilt, Math.atan2(-w.n[0], -w.n[2]), 0, 'YXZ'));
      m.setMatrixAt(i, new THREE.Matrix4().compose(new THREE.Vector3(w.pos[0] - w.n[0] * 0.12, w.pos[1], w.pos[2] - w.n[2] * 0.12), q, new THREE.Vector3(w.size[0] / 1.7, w.size[1] / 3.1, 1)));
      m.setColorAt(i, new THREE.Color(1, 1, 1));
    });
    return m;
  }, [list]);
  useEffect(() => {
    const s = sunVector(hour), day = Math.max(0, Math.min(1, s[1] * 4)), c = new THREE.Color();
    list.forEach((w, i) => {
      const d = Math.max(0, (w.n[0] * s[0] + w.n[1] * s[1] + w.n[2] * s[2]) / Math.hypot(...w.n));
      const k = 0.25 + day * (0.75 + d * 2.4);   // gökyüzü ışığı + doğrudan güneş (yalnızca güneşe bakanlar bloom eşiğini aşar)
      // gökyüzü camı serin-nötr; güneş vuran camlar sıcak beyaza kayar
      mesh.setColorAt(i, c.setRGB(k * (0.86 + d * 0.12), k * (0.92 + d * 0.04), k * (0.96 - d * 0.06)));
    });
    mesh.instanceColor!.needsUpdate = true;
  }, [hour, list, mesh]);
  return <primitive object={mesh} />;
}

/* ---------- ışık huzmeleri (god rays), zemin havuzları, toz ----------
 * Huzme: açık uçlu koni, katkılı (additive). Kenarlarda saydamlaşır (bakış · normal) → sert silindir çizgisi yerine hacim hissi;
 * pencereden zemine doğru söner, hafif "toz bantları" taşır. Havuz: yumuşak kenarlı elips (radyal doku). */
let _pool: THREE.CanvasTexture | null = null;
const poolTex = () => { if (_pool) return _pool; const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d')!, gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.55, 'rgba(255,255,255,.7)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return (_pool = new THREE.CanvasTexture(c)); };
const beamMaterial = () => new THREE.ShaderMaterial({
  uniforms: { uColor: { value: new THREE.Color('#ffeccc') }, uOpacity: { value: 0.14 } },
  vertexShader: `varying float vV; varying float vEdge; varying vec3 vCol; varying vec3 vW;
    void main() {
      mat3 m = mat3(modelMatrix * instanceMatrix); vec3 sc = vec3(dot(m[0], m[0]), dot(m[1], m[1]), dot(m[2], m[2]));
      vec4 wp = modelMatrix * instanceMatrix * vec4(position, 1.0); vec3 n = normalize(m * (normal / sc));
      vEdge = abs(dot(n, normalize(cameraPosition - wp.xyz))); vV = uv.y; vW = wp.xyz;
      #ifdef USE_INSTANCING_COLOR
        vCol = instanceColor;
      #else
        vCol = vec3(1.0);
      #endif
      gl_Position = projectionMatrix * viewMatrix * wp;
    }`,
  fragmentShader: `uniform vec3 uColor; uniform float uOpacity; varying float vV; varying float vEdge; varying vec3 vW; varying vec3 vCol;
    void main() {
      // pencere ucunda yumuşak başlar (alttan bakınca kubbe önünde "parmak" uçları görünmesin), zemine doğru söner
      float along = mix(0.45, 1.0, vV) * smoothstep(0.0, 0.15, vV) * (1.0 - smoothstep(0.62, 1.0, vV) * 0.85);
      float dust = 0.82 + 0.18 * sin(vW.y * 0.9 + vW.x * 0.35) * sin(vW.z * 0.6 - vW.y * 0.4);
      float a = uOpacity * along * pow(vEdge, 1.6) * dust;
      gl_FragColor = vec4(uColor * vCol, a);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
  transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
});
const MAX_SHAFTS = 64, UP = new THREE.Vector3(0, 1, 0);
export function GodRays({ hour, enabled, motes }: { hour: number; enabled: boolean; motes: boolean }) {
  const { beams, pools } = useMemo(() => {
    const b = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.55, 1.35, 1, 12, 1, true), beamMaterial(), MAX_SHAFTS);
    const p = new THREE.InstancedMesh(new THREE.CircleGeometry(1, 24).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({ color: '#fff0d8', map: poolTex(), transparent: true, opacity: 0.16, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }), MAX_SHAFTS);
    b.frustumCulled = p.frustumCulled = false; return { beams: b, pools: p };
  }, []);
  const list = useMemo(() => shafts(hour), [hour]);
  useEffect(() => {
    const a = new THREE.Vector3(), b = new THREE.Vector3(), d = new THREE.Vector3(), q = new THREE.Quaternion(), m = new THREE.Matrix4(), c = new THREE.Color(); let np = 0;
    const use = list.slice().sort((x, y) => y.strength - x.strength).slice(0, MAX_SHAFTS);
    // alçak güneşte demet daha sıcak ve daha görünür (daha uzun hava yolu)
    const low = 1 - Math.min(1, Math.max(0, sunVector(hour)[1] - 0.2) * 1.6);
    (beams.material as THREE.ShaderMaterial).uniforms.uColor.value.setRGB(1, 0.92 - low * 0.08, 0.8 - low * 0.18);
    use.forEach((s, i) => {
      a.set(...s.from); b.set(...s.to); d.copy(a).sub(b); const len = d.length();
      q.setFromUnitVectors(UP, d.normalize()); beams.setMatrixAt(i, m.compose(a.clone().add(b).multiplyScalar(0.5), q, new THREE.Vector3(1, len, 1)));
      beams.setColorAt(i, c.setScalar((0.3 + s.strength * 0.7) * (1 + low * 0.4)));
      if (s.to[1] < 0.3) { const el = Math.max(0.2, Math.abs(d.y)); pools.setMatrixAt(np, m.compose(new THREE.Vector3(s.to[0], 0.03, s.to[2]), new THREE.Quaternion().setFromAxisAngle(UP, Math.atan2(d.x, d.z)), new THREE.Vector3(1.7, 1, 1.7 / el))); pools.setColorAt(np++, c.setRGB(0.4 + s.strength * 0.6, (0.4 + s.strength * 0.6) * 0.96, (0.4 + s.strength * 0.6) * 0.88)); }
    });
    beams.count = enabled ? use.length : 0; pools.count = np;
    beams.instanceMatrix.needsUpdate = pools.instanceMatrix.needsUpdate = true; if (beams.instanceColor) beams.instanceColor.needsUpdate = true; if (pools.instanceColor) pools.instanceColor.needsUpdate = true;
  }, [list, beams, pools, enabled, hour]);
  return <group><primitive object={beams} /><primitive object={pools} />{motes && enabled && <Motes />}</group>;
}
/** Huzmelerin içinde süzülen toz: nefin ortasındaki hacimde yavaşça dönen noktalar (soluk; yalnızca ışıkta seçilir gibi) */
function Motes() {
  const ref = useRef<THREE.Points>(null!);
  const geo = useMemo(() => { const n = 900, a = new Float32Array(n * 3); let s = 9; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647); for (let i = 0; i < n; i++) a.set([(r() - 0.5) * 44, 1 + r() * 34, (r() - 0.5) * 26], i * 3); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(a, 3)); return g; }, []);
  useFrame(({ clock }) => { ref.current.rotation.y = Math.sin(clock.elapsedTime * 0.02) * 0.3; ref.current.position.y = Math.sin(clock.elapsedTime * 0.11) * 0.6; });
  return <points ref={ref} geometry={geo}><pointsMaterial color="#f3e2c0" size={0.045} sizeAttenuation transparent opacity={0.4} depthWrite={false} blending={THREE.AdditiveBlending} /></points>;
}

/* ---------- mozaik panoları (doku akışı: uzaktan 256 px, yaklaşınca 1024 px) ---------- */
/** Figürlü çizimi interiorArt.ts'de olan panolar (Deisis, İmparator Kapısı timpanonu); diğerleri materials.ts */
const PANEL_ART: Record<string, MosaicArt> = { deisis: 'deesis', kapi: 'imperialGate' };
function Panel({ id, pos, rotY, tilt = 0, detail, hiRes }: { id: string; pos: V3; rotY: number; tilt?: number; detail: boolean; hiRes: number }) {
  const { camera } = useThree();
  const [res, setRes] = useState(256);
  const p = PANELS[id];
  const mat = useMemo(() => goldMosaic({ tess: [p.w * 70, p.h * 70], tilt: 0.45, lod: [1.5, 7], detail }), [p, detail]);
  useEffect(() => { const art = PANEL_ART[id], t = (art && mosaicTextures(art, res)) || panelTextures(id, res); mat.map = t.map; mat.metalnessMap = t.metal; mat.color.set('#ffffff'); mat.needsUpdate = true; return () => { t.map.dispose(); t.metal.dispose(); }; }, [id, res, mat]);
  const v = useMemo(() => new THREE.Vector3(...pos), [pos]);
  useFrame(() => { if (res < hiRes && camera.position.distanceTo(v) < 16) setRes(hiRes); });
  return <mesh material={mat} position={pos} rotation={[tilt, rotY, 0]}><planeGeometry args={[p.w, p.h]} /></mesh>;
}
export function Mosaics({ detail, tier }: { detail: boolean; tier: Tier }) {
  const hi = tier === 'low' ? 512 : 1024;
  return (
    <group>
      <Panel id="deisis" pos={[-14, GALLERY_Y + 2.75, AISLE_Z - 0.06]} rotY={Math.PI} detail={detail} hiRes={hi} />
      <Panel id="zoe" pos={[NAVE_X - 0.06, GALLERY_Y + 2.7, 19.5]} rotY={-Math.PI / 2} detail={detail} hiRes={hi} />
      <Panel id="komnenos" pos={[NAVE_X - 0.06, GALLERY_Y + 2.7, 25.5]} rotY={-Math.PI / 2} detail={detail} hiRes={hi} />
      {/* apsis mozaiği: yarım kubbenin eğrisine oturan parça olarak InteriorDetails.tsx'te */}
      <Panel id="kapi" pos={[-33.08, 8.3, 0]} rotY={-Math.PI / 2} detail={detail} hiRes={hi} />
    </group>
  );
}

/* ---------- Osmanlı eklemeleri, omphalion, ölçek figürleri, kandiller ---------- */
/** Nefteki büyük avizeler. Işıkları Lighting'te, sahneyle birlikte kurulur: sonradan ışık eklemek bütün gölgelendiricileri yeniden derletip açılışı donduruyordu */
const AVIZE: V3[] = [[-17, 4.6, 0], [0, 5, 0], [16, 4.6, 0], [0, 4.6, -9.5], [0, 4.6, 9.5], [-9, 4.4, -8], [-9, 4.4, 8], [9, 4.4, -8], [9, 4.4, 8]];
export function Furnishings({ tier }: { tier: Tier }) {
  const M = useMemo(() => ({ white: marble('white', [1, 2], 0.25), gold: new THREE.MeshStandardMaterial({ color: '#d7a640', metalness: 1, roughness: 0.3 }), porph: marble('porphyry', [1, 1], 0.15), verd: marble('verd', [1, 1], 0.15), green: new THREE.MeshStandardMaterial({ color: '#143524', roughness: 0.6 }), bronze: new THREE.MeshStandardMaterial({ color: '#5a4630', metalness: 0.8, roughness: 0.45 }), door: bronzeDoorMaterial(), niche: new THREE.MeshStandardMaterial({ color: '#3a2e22', roughness: 0.8, side: THREE.DoubleSide }), lattice: new THREE.MeshStandardMaterial({ map: ottomanTextures()?.lattice ?? null, roughness: 0.45 }), band: new THREE.MeshStandardMaterial({ map: ottomanTextures()?.band ?? null, roughness: 0.5, metalness: 0.15 }), candle: new THREE.MeshStandardMaterial({ color: '#f4ecd8', roughness: 0.6, emissive: '#3a2a10', emissiveIntensity: 0.3 }) }), []);
  const ott = useMemo(() => ({ mihrab: mihrabGeometry(), minber: minberGeometry(), samdan: samdanGeometry() }), []);
  // müezzin mahfilleri: köşelerde ve kenarlarda başlıklı mermer sütunlar, üstlerinde kemerli kuşak, saçaklı döşeme, delikli mermer korkuluk
  const mahfils = useMemo(() => MAHFILS.map((m) => buildMahfil(m)), []);
  const mahfilRail = useMemo(() => new THREE.MeshStandardMaterial({ map: mahfilPanelTexture(), color: '#f3efe6', alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.4, metalness: 0 }), []);
  const roundels = useMemo(() => {
    const out: { pos: V3; rot: number }[] = [];
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) out.push({ pos: [sx * (R - 1.6), 18.5, sz * (R - 1.6)], rot: Math.atan2(-sx, -sz) });                 // duvara ve tonoza girmesin diye biraz aşağı ve içeri
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const a = 0.5; out.push({ pos: [sx * (R + Math.cos(a) * (R - 1.6)), 18.7, sz * Math.sin(a) * (R - 1.6)], rot: Math.atan2(-sx * Math.cos(a), -sz * Math.sin(a)) }); }
    return out;
  }, []);
  // sıra: önce dört ana ayak (dört halife), sonra yarım kubbe yanları (doğuda kıbleye bakınca sağda Allah, solda Muhammed; batıda Hasan ve Hüseyin — yerleşim doğrulanmadı)
  const roundelMats = useMemo(() => [3, 2, 5, 4, 6, 7, 1, 0].map((n) => new THREE.MeshStandardMaterial({ map: roundelTexture(ROUNDEL_NAMES[n], tier === 'low' ? 512 : 1024), transparent: true, alphaTest: 0.5, roughness: 0.45, metalness: 0.25, side: THREE.DoubleSide })), [tier]);
  const lamps = useMemo(() => {
    // fotoğraflardaki gibi: altın halkalı, kıvrık kollu, alev biçimli lambalı avizeler; nefte büyük, yan neflerde küçük ve alçak
    const small: V3[] = []; for (const sz of [-1, 1]) for (const x of [-9, -3, 3, 9]) small.push([x, 3.6, sz * 22.5]);
    const centers = [...AVIZE.map((c) => ({ c, s: 1 })), ...small.map((c) => ({ c, s: 0.45 }))];
    const tiers: [number, number, number][] = [[4.6, 0, tier === 'low' ? 20 : 44], [3.1, 0.5, tier === 'low' ? 14 : 30], [1.6, 1.0, tier === 'low' ? 8 : 14]];   // yarıçap, yükseklik farkı, lamba
    const per = tiers.reduce((n, t) => n + t[2], 0), ARMS = 8;
    const torus = new THREE.InstancedMesh(new THREE.TorusGeometry(1, 0.022, 6, 64).rotateX(Math.PI / 2), M.gold, centers.length * tiers.length);
    // kollar: halkadan göbeğe kıvrılan çeyrek yaylar
    const arms = new THREE.InstancedMesh(new THREE.TubeGeometry(new THREE.CubicBezierCurve3(new THREE.Vector3(4.6, 0, 0), new THREE.Vector3(3.2, 0.1, 0), new THREE.Vector3(0.6, 0.3, 0), new THREE.Vector3(0.15, 1.6, 0)), 16, 0.022, 5), M.gold, centers.length * ARMS);
    const bulbs = new THREE.InstancedMesh(new THREE.SphereGeometry(0.03, 6, 5).scale(1, 1.8, 1).translate(0, 0.04, 0), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.5, 0.95, 0.42), toneMapped: false }), centers.length * per);
    // cam kandil kâseleri: alevi saran küçük yuvarlak dipli cam kâse (düşük kademede yok)
    const cups = new THREE.InstancedMesh(kandilGeometry(), new THREE.MeshStandardMaterial({ color: '#b9d2c2', transparent: true, opacity: 0.35, roughness: 0.15, metalness: 0, emissive: '#ffb066', emissiveIntensity: 0.2, depthWrite: false, side: THREE.DoubleSide }), centers.length * per);
    const chains = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.015, 0.015, 1, 4).translate(0, 0.5, 0), M.bronze, centers.length);
    const hubs = new THREE.InstancedMesh(new THREE.SphereGeometry(0.16, 10, 8).scale(1, 2.2, 1), M.gold, centers.length);
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(); let bi = 0;
    centers.forEach(({ c, s }, i) => {
      chains.setMatrixAt(i, m4.compose(new THREE.Vector3(c[0], c[1] + 1.4 * s, c[2]), q.identity(), new THREE.Vector3(1, 30, 1)));
      hubs.setMatrixAt(i, m4.compose(new THREE.Vector3(c[0], c[1] - 0.25 * s, c[2]), q.identity(), new THREE.Vector3(s, s, s)));
      tiers.forEach(([rad, dy, n], k) => {
        torus.setMatrixAt(i * tiers.length + k, m4.compose(new THREE.Vector3(c[0], c[1] + dy * s, c[2]), q.identity(), new THREE.Vector3(rad * s, s, rad * s)));
        for (let j = 0; j < n; j++) { const a = (j / n) * Math.PI * 2 + k; m4.makeTranslation(c[0] + Math.cos(a) * rad * s, c[1] + dy * s + 0.02, c[2] + Math.sin(a) * rad * s); bulbs.setMatrixAt(bi, m4); cups.setMatrixAt(bi++, m4); }
      });
      for (let k = 0; k < ARMS; k++) {   // kıvrık kol: dış halkadan göbeğe
        arms.setMatrixAt(i * ARMS + k, m4.compose(new THREE.Vector3(c[0], c[1], c[2]), q.setFromEuler(e.set(0, (k / ARMS) * Math.PI * 2, 0)), new THREE.Vector3(s, s, s)));
      }
    });
    return { torus, bulbs, cups, chains, arms, hubs };
  }, [M.bronze, M.gold, tier]);
  return (
    <group>
      {/* hat levhaları: yeşil zemin, altın çerçeve ve yazı (sade yazı tipi; özgün hat değil) */}
      {roundels.map((r, i) => <mesh key={i} position={r.pos} rotation={[0, r.rot, 0]} material={roundelMats[i]}><circleGeometry args={[3.75, 48]} /></mesh>)}
      {/* omphalion: renkli mermer daireler */}
      <group position={[9, 0.02, 8.5]} rotation={[-Math.PI / 2, 0, 0]}>
        <mesh material={M.white}><planeGeometry args={[5.6, 5.6]} /></mesh>
        {/* halının omphalion çevresindeki kenar şeridi (halı burada kesilir; koyu yeşil bordür, ince altın çizgi) */}
        {[[0, 2.86, 5.84, 0.14], [0, -2.86, 5.84, 0.14], [2.86, 0, 0.14, 5.58], [-2.86, 0, 0.14, 5.58]].map(([x, y, w, h], i) => <mesh key={`b${i}`} material={M.green} position={[x, y, 0.004]}><planeGeometry args={[w, h]} /></mesh>)}
        {[[0, 2.8, 5.62, 0.025], [0, -2.8, 5.62, 0.025], [2.8, 0, 0.025, 5.6], [-2.8, 0, 0.025, 5.6]].map(([x, y, w, h], i) => <mesh key={`g${i}`} material={M.gold} position={[x, y, 0.006]}><planeGeometry args={[w, h]} /></mesh>)}
        <mesh material={M.porph} position={[0, 0, 0.005]}><circleGeometry args={[1.55, 40]} /></mesh>
        {[[-1.9, 1.9], [1.9, 1.9], [-1.9, -1.9], [1.9, -1.9], [0, 2.1], [0, -2.1], [2.1, 0], [-2.1, 0]].map(([x, y], i) => <mesh key={i} material={i % 2 ? M.verd : M.porph} position={[x, y, 0.005]}><circleGeometry args={[i < 4 ? 0.62 : 0.42, 24]} /></mesh>)}
      </group>
      {/* mihrap: apsiste, eksenin biraz güneyinde ve kıbleye dönük; mermer çerçeve, sivri kemerli niş ve kavsara, üstte taç; iki yanda bronz şamdan (ottoman.ts) */}
      <group position={MIHRAB} rotation={[0, -Math.PI / 2 - 0.22, 0]}>
        <mesh geometry={ott.mihrab.white} material={M.white} castShadow receiveShadow />
        <mesh geometry={ott.mihrab.gold} material={M.gold} />
        <mesh geometry={ott.mihrab.dark} material={M.niche} />
        <mesh geometry={ott.mihrab.green} material={M.green} />
        <mesh geometry={ott.mihrab.lattice} material={M.lattice} />
        <mesh geometry={ott.mihrab.band} material={M.band} />
        {[-1, 1].map((s) => (
          <group key={s} position={[s * 2.7, 0, 1.0]}>
            <mesh geometry={ott.samdan.bronze} material={M.bronze} castShadow />
            <mesh geometry={ott.samdan.candle} material={M.candle} />
          </group>
        ))}
      </group>
      {/* büyük müezzin mahfili: güneydoğu ayağın önünde (ölçüler kestirildi) */}
      {mahfils.map(({ m, g, rail }, i) => (
        <group key={i} position={[m.c[0], 0, m.c[1]]} rotation={[0, m.rot, 0]}>
          <mesh geometry={g} material={M.white} castShadow receiveShadow />
          <mesh geometry={rail} material={mahfilRail} castShadow />
        </group>
      ))}
      {/* minber: taçlı kapı, merdiven, kemerli yan panolar, köşk ve ince külah (ottoman.ts) */}
      <group position={MINBAR} rotation={[0, -Math.PI / 2 - 0.22, 0]}>
        <mesh geometry={ott.minber.white} material={M.white} castShadow receiveShadow />
        <mesh geometry={ott.minber.gold} material={M.gold} />
        <mesh geometry={ott.minber.dark} material={M.niche} />
        <mesh geometry={ott.minber.lattice} material={M.lattice} />
        <mesh geometry={ott.minber.band} material={M.band} />
      </group>
      {/* İmparator Kapısı: bronz kaplı kanatlar (açık) */}
      {[-1, 1].map((s) => <mesh key={s} material={M.door} position={[-33.3, 3.6, s * 2.9]} rotation={[0, s * 0.5, 0]} castShadow><boxGeometry args={[0.16, 7.2, 2]} /></mesh>)}
      <primitive object={lamps.torus} /><primitive object={lamps.bulbs} /><primitive object={lamps.chains} /><primitive object={lamps.arms} /><primitive object={lamps.hubs} />{tier !== 'low' && <primitive object={lamps.cups} />}
    </group>
  );
}

/* ---------- ışık: güneş + gökyüzü dolgusu + ortam haritası ----------
 * İç mekân loş tutulur: dolgu (IBL + yarım küre + ortam) düşük ve sıcak-nötr; ışığın asıl kaynağı kubbe kasnağı halkası
 * ve pencerelerden giren güneş demeti. Böylece kemer altları ve köşeler gölgede kalır, zemin havuzları öne çıkar. */
export function Lighting({ hour, shadows, focus, outside, tier }: { hour: number; shadows: boolean; focus: number; outside: boolean; tier: Tier }) {
  const sun = useRef<THREE.SpotLight>(null!), mih = useRef<THREE.SpotLight>(null!);
  const s = sunVector(hour), day = Math.max(0, Math.min(1, s[1] * 4)), warm = 1 - Math.min(1, s[1] * 1.6);
  // güneş rengi: öğlen beyaza yakın, sabah/akşam sıcak (doygunluk sınırlı)
  const color = useMemo(() => new THREE.Color().setHSL(0.09 + 0.02 * (1 - warm), 0.35 + 0.35 * warm, 0.7 + 0.12 * (1 - warm)), [warm]);
  useEffect(() => {
    // güneş, kubbenin içinden zemine düşen geniş bir demet olarak modellenir (kabuk gölge üretmez; sütunlar ve insanlar üretir)
    sun.current.position.set(s[0] * 70, Math.max(8, s[1] * 70) + 8, s[2] * 70); sun.current.target.position.set(-s[0] * 6, 0, -s[2] * 6); sun.current.target.updateMatrixWorld();
    mih.current.target.position.set(MIHRAB[0], 2.5, MIHRAB[2]); mih.current.target.updateMatrixWorld();
  }, [s]);
  return (
    <group>
      {/* ortam haritası: altın ve cilalı mermer yansımaları bunu görür. Alt yarı koyu (zemin), yukarıda pencere halkası parlak */}
      <Environment resolution={64} frames={1} key={Math.round(hour * 2)}>
        <color attach="background" args={['#1c150e']} />
        {[0, 1, 2, 3].map((i) => <Lightformer key={i} form="rect" intensity={0.35 + day * 0.35} color="#e8cfa8" position={[Math.cos(i * Math.PI / 2) * 10, 4, Math.sin(i * Math.PI / 2) * 10]} scale={[8, 5, 1]} target={[0, 0, 0]} />)}
        <Lightformer form="ring" intensity={1.6 * day + 0.25} color="#f4ead8" position={[0, 12, 0]} rotation-x={Math.PI / 2} scale={12} />
        <Lightformer form="rect" intensity={2.6 * day} color={color} position={[s[0] * 10, Math.max(2, s[1] * 10), s[2] * 10]} scale={[5, 5, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={0.4} color="#a8865c" position={[0, -6, 0]} rotation-x={-Math.PI / 2} scale={[20, 20, 1]} />
      </Environment>
      {/* sıcak-nötr gökyüzü dolgusu (eskiden camgöbeği/sarı: her yeri altın sarısına boyuyordu) */}
      <hemisphereLight args={['#e9ddc6', '#5e4830', 0.1 + day * 0.24]} />
      <ambientLight intensity={0.05} color="#ffe6c2" />
      {/* dış mekân güneşi OutdoorSun'da. Kubbe demetinin gölgesi avludayken çizilmez; ışık ve castShadow sabit kalır (shader yeniden derlenmesin) */}
      <spotLight ref={sun} shadow-autoUpdate={!outside} angle={0.42} penumbra={0.85} intensity={day * 3400} distance={170} decay={2} color={color}
        castShadow={shadows} shadow-mapSize={[1024, 1024]} shadow-bias={-0.0006} shadow-normalBias={0.03} />
      <spotLight ref={mih} position={[MIHRAB[0] - 9, 14, MIHRAB[2] - 1]} angle={0.3} penumbra={0.7} intensity={focus * 700} distance={30} decay={2} color="#ffdcae" />
      <pointLight position={[-37.5, 6.5, 0]} intensity={10} distance={16} decay={2} color="#ffb877" />
      <pointLight position={[-53.5, 6.5, 0]} intensity={8} distance={14} decay={2} color="#ffb877" />
      {AVIZE.slice(0, tier === 'low' ? 1 : 5).map((r, i) => <pointLight key={i} position={[r[0], r[1] - 0.4, r[2]]} color="#ffc27a" intensity={14} distance={22} decay={1.7} />)}
    </group>
  );
}

/** İç–dış geçiş: bölge değişince arka plan ve sis yoğunluğu anında değişir */
export function Atmosphere({ outside, sky = outside }: { outside: boolean; sky?: boolean }) {
  const { scene } = useThree();
  // tek bir sis nesnesi: değiştirmek yerine rengi/yoğunluğu güncellenir (yeni nesne shader'ları yeniden derletebilir)
  const fog = useMemo(() => new THREE.FogExp2('#c4d8ea', 0.0018), []);
  useEffect(() => { scene.fog = fog; return () => { scene.fog = null; }; }, [scene, fog]);
  useEffect(() => {
    // içeride hafif sıcak toz pusu: uzak apsis biraz yumuşar (hava perspektifi); dışarıda daha berrak hava
    scene.background = new THREE.Color(sky ? '#a9c9e8' : '#0d0906');
    fog.color.set(outside ? '#c4d8ea' : '#4a3b2a'); fog.density = outside ? 0.0018 : 0.004;
  }, [scene, fog, outside, sky]);
  return null;
}
export { APEX_Y };

/** Mahfil korkuluğu: Osmanlı mermer şebekesi — çerçeve içinde sekiz köşeli yıldız ve baklava delikleri (saydam), 256 × 256, 0,9 m'lik pano */
let _mahfilPanel: THREE.Texture | null = null;
function mahfilPanelTexture(): THREE.Texture | null {
  if (_mahfilPanel || typeof document === 'undefined') return _mahfilPanel;
  const S = 256, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'); if (!g) return null;
  g.fillStyle = '#ffffff'; g.fillRect(0, 0, S, S);
  g.fillStyle = 'rgba(120,110,95,.18)'; g.fillRect(0, 22, S, 3); g.fillRect(0, S - 25, S, 3); g.fillRect(20, 0, 3, S); g.fillRect(S - 23, 0, 3, S);   // çerçeve kabartma gölgesi
  g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000';   // tam opak kalemle kes (saydam kalem deliği yarım açar)
  const star = (cx: number, cy: number, r: number) => { g.beginPath(); for (let k = 0; k < 16; k++) { const a = (k / 16) * Math.PI * 2 + Math.PI / 16, rr = k % 2 ? r * 0.62 : r; g.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } g.closePath(); g.fill(); };
  const diamond = (cx: number, cy: number, r: number) => { g.beginPath(); g.moveTo(cx, cy - r); g.lineTo(cx + r * 0.55, cy); g.lineTo(cx, cy + r); g.lineTo(cx - r * 0.55, cy); g.closePath(); g.fill(); };
  for (const [x, y] of [[80, 80], [176, 80], [80, 176], [176, 176]]) star(x, y, 36);
  diamond(128, 128, 30); for (const [x, y] of [[128, 50], [128, 206], [50, 128], [206, 128]]) diamond(x, y, 16);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.anisotropy = 8;
  return (_mahfilPanel = t);
}
/** Mahfil geometrisi (yerel eksenler: x genişlik, z derinlik). Beyaz mermer gövde tek geometri, korkuluk panoları ayrı. */
function buildMahfil(m: (typeof MAHFILS)[number]) {
  const hw = m.w / 2, hd = m.d / 2, nS = Math.max(1, Math.round(m.arches * m.d / m.w));
  const sides: [number, number, number, number, number][] = [[-hw, -hd, hw, -hd, m.arches], [hw, -hd, hw, hd, nS], [hw, hd, -hw, hd, m.arches], [-hw, hd, -hw, -hd, nS]];
  const maxR = Math.max(m.w / m.arches, m.d / nS) / 2, spring = m.h - 0.3 - maxR;   // bütün kemerler aynı üzengi yüksekliğinde
  const parts: THREE.BufferGeometry[] = [], rail: THREE.BufferGeometry[] = [], cols = new Map<string, [number, number]>();
  for (const [ax, az, bx, bz, n] of sides) {
    const p = line(ax, az, bx, bz), L = p.length;
    for (let i = 0; i <= n; i++) { const [x, z] = p.at((i * L) / n); cols.set(`${x.toFixed(2)},${z.toFixed(2)}`, [x, z]); }
    // kemerli kuşak: sütun başlıklarından döşemeye; açıklıklar kuşağın altını tümüyle keser
    parts.push(archWall(p, { y0: spring, y1: m.h, thick: 0.36, uv: [1.5, 1.5], step: 0.25, openings: [{ s0: 0, s1: L, yBot: spring - 1, ySpring: spring, arches: n }] }));
    // korkuluk panoları: döşeme kenarından 0,12 m içeride, 0,95 m yüksek; uv.x metre / 0,9 (pano tekrar eder)
    const q = line(ax * (1 - 0.12 / hw), az * (1 - 0.12 / hd), bx * (1 - 0.12 / hw), bz * (1 - 0.12 / hd)), Lq = q.length, [x0, z0] = q.at(0), [x1, z1] = q.at(Lq), y0 = m.h + 0.22, y1 = y0 + 0.95, u = Math.max(1, Math.round(Lq / 0.9));
    const pg = new THREE.BufferGeometry();
    pg.setAttribute('position', new THREE.Float32BufferAttribute([x0, y0, z0, x1, y0, z1, x1, y1, z1, x0, y0, z0, x1, y1, z1, x0, y1, z0], 3));
    pg.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, u, 0, u, 1, 0, 0, u, 1, 0, 1], 2)); pg.computeVertexNormals(); rail.push(pg);
    // küpeşte
    const ang = Math.atan2(-(z1 - z0), x1 - x0);
    parts.push(new THREE.BoxGeometry(Lq + 0.16, 0.1, 0.16).rotateY(ang).translate((x0 + x1) / 2, y1 + 0.05, (z0 + z1) / 2));
  }
  const capH = 0.3, baseH = 0.22, shaft = spring - capH - baseH;
  for (const [x, z] of cols.values()) {
    parts.push(new THREE.BoxGeometry(0.42, baseH, 0.42).translate(x, baseH / 2, z));                                   // kaide
    parts.push(new THREE.CylinderGeometry(0.13, 0.15, shaft, 14).translate(x, baseH + shaft / 2, z));                  // gövde
    parts.push(new THREE.CylinderGeometry(0.24, 0.14, capH - 0.08, 8).translate(x, spring - 0.08 - (capH - 0.08) / 2, z));   // başlık
    parts.push(new THREE.BoxGeometry(0.46, 0.08, 0.46).translate(x, spring - 0.04, z));                                 // abaküs
  }
  // döşeme, altında ince silme, korkuluk köşe babaları
  parts.push(new THREE.BoxGeometry(m.w + 0.5, 0.22, m.d + 0.5).translate(0, m.h + 0.11, 0));
  parts.push(new THREE.BoxGeometry(m.w + 0.3, 0.1, m.d + 0.3).translate(0, m.h - 0.05, 0));
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) parts.push(new THREE.BoxGeometry(0.2, 1.1, 0.2).translate(sx * (hw - 0.12), m.h + 0.22 + 0.55, sz * (hd - 0.12)));
  const prep = (x: THREE.BufferGeometry) => { const y = x.index ? x.toNonIndexed() : x; for (const k of Object.keys(y.attributes)) if (k !== 'position' && k !== 'uv') y.deleteAttribute(k); y.computeVertexNormals(); return y; };
  return { m, g: mergeGeometries(parts.map(prep))!, rail: mergeGeometries(rail)! };
}
