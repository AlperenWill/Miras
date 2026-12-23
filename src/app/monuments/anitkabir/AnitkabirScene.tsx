import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { CameraControls, Environment, Html, Sky, useTexture } from '@react-three/drei';
import { Bloom, EffectComposer, GodRays, ToneMapping, Vignette } from '@react-three/postprocessing';
import { ToneMappingMode } from 'postprocessing';
import CameraControlsImpl from 'camera-controls';
import { sculptLion, toGeometry, type RawLion } from './lionSculpt';
import type { MonumentSceneProps, Quality, TimeOfDay } from '../types';
import { useMonumentStore } from '../store';
import { Akici } from '../../games/shared/Akici';
import { dprOlcekli } from '../../games/shared/hud/settings';
import data from '../data/ankara-anitkabir.json';
import { walkInput } from '../walkInput';
import { useSettings } from '../../games/shared/hud/settings';
import { LOOK_PITCH, LOOK_YAW, useMouseLook } from '../../games/shared/mouseLook';
import {
  BRAZIER_WALL, FLAGPOLE, GALLERY, type GalleryPart, HOTSPOTS, INONU, LION_PED, LION_ROAD, MAUSOLEUM, PLAZA, PODIUM_H, POSES, STAIRS, STAIRS_DEPTH,
  ENTRY, ENTRY_HOLLOW, KURSU, MOUND, STATUES, STAIR_X0, TOWER, WALK, buildings, terrainHeight, gallery, groundHeight, isClear, lamps, lionPedestals, lions, mausoleumColumns, stairSteps, towers, type V3,
} from './layout';
import { applyNight, createMaterials, flagTexture, type Materials } from './materials';
import { HALL, allColliders, levelFloor, museumBlocked, nearestInteract, questInteract, type Level } from './interior';
import { HallInterior, HallShell, Museum, MuseumDoor } from './AnitkabirInterior';
import { interact } from './interact';
import { VRBridge, walker } from './vrBridge';
import { Trees, type TreeItem } from './trees';
import { QuestVisuals } from './AnitkabirQuest';
import { Ankara } from './Ankara';
import { BlenderAnitkabir, BlenderSculpt, type Sculpt } from './BlenderModel';
import { Grade } from './Grade';

/* =========================================================
   Ortak geometri ve InstancedMesh yardımcıları
   ========================================================= */
const BOX = new THREE.BoxGeometry(1, 1, 1);
const PYRAMID = new THREE.ConeGeometry(1, 1, 4).rotateY(Math.PI / 4);
const CONE = new THREE.ConeGeometry(1, 1, 6);
const BLOB = new THREE.IcosahedronGeometry(1, 0);
const CYL = new THREE.CylinderGeometry(1, 1, 1, 10);
const PLANE = new THREE.PlaneGeometry(1, 1);
const PANEL = new THREE.PlaneGeometry(1, 1).rotateX(Math.PI / 2);   // aşağı bakan tavan panosu
/** Anıtkabir'in geniş, sığ bronz mangal çanağı: ayak + kaide + çanak (dönel profil) */
/** Hitabet kürsüsü yazısı: taşa kazınmış koyu harfler (alt kenarda ışık, üstte gölge). Saydam canvas dokusu. */
let kursuMat: THREE.MeshStandardMaterial | null = null;
function KURSU_MAT() {
  if (kursuMat) return kursuMat;
  const W = 2048, H = 140, c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d')!, text = 'HÂKİMİYET KAYITSIZ ŞARTSIZ MİLLETİNDİR';
  // fotoğraf 6: yüzün ortasında küçük, aralıklı, hafif kazınmış düz harfler
  g.font = `500 ${H * 0.4}px Arial, Helvetica, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
  (g as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = `${H * 0.09}px`;
  const sx = Math.min(1, (W * 0.74) / g.measureText(text).width);
  g.save(); g.translate(W / 2, H / 2); g.scale(sx, 1);
  g.fillStyle = 'rgba(255,250,238,0.5)'; g.fillText(text, 0, 2);   // kazının alt kenarındaki ışık
  g.fillStyle = 'rgba(96,84,66,0.9)'; g.fillText(text, 0, 0);
  g.restore();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  kursuMat = new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: 0.8, polygonOffset: true, polygonOffsetFactor: -2, depthWrite: false });
  return kursuMat;
}
const BOWL = new THREE.LatheGeometry([[0, 0], [0.55, 0], [0.55, 0.12], [0.32, 0.2], [0.28, 0.75], [0.45, 0.85], [0.9, 0.95], [1.5, 1.2], [1.95, 1.6], [2.02, 1.72], [1.9, 1.72], [1.4, 1.32], [0, 1.22]].map(([x, y]) => new THREE.Vector2(x, y)), 40);

interface Item { pos: V3; scale?: V3; rotY?: number }
const _o = new THREE.Object3D();
/**
 * Tekrarlayan her parça tek bir InstancedMesh'tir: 44 sütun = 1 draw call (44 yerine).
 * Sahnenin tamamı ~35 draw call ile çizilir; mobil GPU'larda asıl darboğaz olan çağrı sayısı düşük kalır.
 */
function Instances({ geo = BOX, mat, items, cast = false, receive = true }: { geo?: THREE.BufferGeometry; mat: THREE.Material; items: Item[]; cast?: boolean; receive?: boolean }) {
  const mesh = useMemo(() => {
    const m = new THREE.InstancedMesh(geo, mat, items.length);
    items.forEach((it, i) => {
      _o.position.set(...it.pos); _o.rotation.set(0, it.rotY ?? 0, 0); _o.scale.set(...(it.scale ?? [1, 1, 1]));
      _o.updateMatrix(); m.setMatrixAt(i, _o.matrix);
    });
    m.instanceMatrix.needsUpdate = true; m.computeBoundingSphere();
    return m;
  }, [geo, mat, items]);
  useEffect(() => () => { mesh.dispose(); }, [mesh]);
  mesh.castShadow = cast; mesh.receiveShadow = receive;
  return <primitive object={mesh} />;
}
const Block = ({ pos, size, mat, cast = false }: { pos: V3; size: V3; mat: THREE.Material; cast?: boolean }) => (
  <mesh geometry={BOX} material={mat} position={pos} scale={size} castShadow={cast} receiveShadow />
);
/** Yerel ofseti rotY ile döndürüp dünya konumuna ekler (aslan parçaları için) */
function seeded(seed: number) { return () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

/** Kırma çatı: uzun eksen boyunca mahyası olan dört yüzlü çatı (fotoğraftaki gri metal çatılar) */
function hipRoof(w: number, d: number, h: number) {
  const alongX = w >= d, L = alongX ? w : d, S = alongX ? d : w, r = (L - S) / 2;
  const P = (a: number, y: number, b: number): V3 => (alongX ? [a, y, b] : [b, y, a]);
  const A = P(-L / 2, 0, -S / 2), B = P(L / 2, 0, -S / 2), C = P(L / 2, 0, S / 2), D = P(-L / 2, 0, S / 2), R1 = P(-r, h, 0), R2 = P(r, h, 0);
  const tris = [A, B, R2, A, R2, R1, C, D, R1, C, R1, R2, D, A, R1, B, C, R2].flat();
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(tris, 3)); g.computeVertexNormals(); return g;
}

/* =========================================================
   LOD: kamera uzaklığına göre 0 (yakın) / 1 (orta) / 2 (uzak)
   ========================================================= */
function useLod(center: V3, near: number, far: number, cap: number) {
  const [lvl, setLvl] = useState(Math.max(1, cap));
  const acc = useRef(0), c = useMemo(() => new THREE.Vector3(...center), [center]);
  useFrame(({ camera }, dt) => {
    acc.current += dt; if (acc.current < 0.2) return; acc.current = 0;      // saniyede 5 kontrol yeterli
    const d = camera.position.distanceTo(c);
    // histerezis: sınırda titreyen LOD geçişini önler
    const next = Math.max(cap, d < near * (lvl === 0 ? 1.1 : 1) ? 0 : d < far * (lvl <= 1 ? 1.1 : 1) ? 1 : 2);
    if (next !== lvl) setLvl(next);
  });
  return lvl;
}
const lodCap = (q: Quality) => (q === 'low' ? 1 : 0);
const lodScale = (q: Quality) => (q === 'high' ? 1 : q === 'medium' ? 0.7 : 0.5);

/* =========================================================
   MOZOLE (dış)
   ========================================================= */
/** Merdivenin iki yanındaki duvarlarda Zühtü Müridoğlu'nun Başkomutanlık (solda) ve İlhan Koman'ın Sakarya (sağda) kabartmaları:
 *  gerçek kabartmaların fotoğraflarından, kenarları duvar taşına erir (scripts/blender/kabartma.py) */
function Reliefs({ night }: { night: boolean }) {
  const [a, b] = useTexture(['kabartma-baskomutan', 'kabartma-sakarya'].map((n) => `${import.meta.env.BASE_URL}anitkabir/${n}.webp`));
  const mats = useMemo(() => [a, b].map((t) => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return new THREE.MeshStandardMaterial({ map: t, emissiveMap: t, transparent: true, roughness: 0.85, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }); }), [a, b]);
  useEffect(() => { for (const m of mats) { m.emissive.set(night ? '#ff9a3c' : '#000000'); m.emissiveIntensity = night ? 0.35 : 0; } }, [mats, night]);
  useEffect(() => () => mats.forEach((m) => m.dispose()), [mats]);
  const W = BRAZIER_WALL, L = W.z1 - W.z0, h = W.h - 0.3;
  return <>{[-1, 1].map((s, i) => <mesh key={s} material={mats[i]} position={[W.x0 - 0.02, h / 2, s * (W.z0 + W.z1) / 2]} rotation-y={-Math.PI / 2}><planeGeometry args={[L, h]} /></mesh>)}</>;
}
const M_CENTER: V3 = [MAUSOLEUM.x, PODIUM_H, 0];
function Mausoleum({ m, quality, night, glb }: { m: Materials; quality: Quality; night: boolean; glb: boolean }) {
  // sütunlar yapının kimliği: genel görünümde de (LOD1) görünür, yalnızca çok uzakta tek bloğa iner
  const lvl = useLod(M_CENTER, 260 * lodScale(quality), 1100, lodCap(quality));
  const cols = useMemo(() => mausoleumColumns(), []);
  const items = useMemo(() => {
    const s = MAUSOLEUM.colSize, steps = stairSteps();
    return {
      pillars: cols.map((p) => ({ pos: p, scale: [s, MAUSOLEUM.colH, s] as V3 })),
      capitals: cols.map((p) => ({ pos: [p[0], PODIUM_H + MAUSOLEUM.colH - 0.35, p[2]] as V3, scale: [s + 0.5, 0.7, s + 0.5] as V3 })),
      bases: cols.map((p) => ({ pos: [p[0], PODIUM_H + 0.25, p[2]] as V3, scale: [s + 0.4, 0.5, s + 0.4] as V3 })),
      steps: steps.map((b) => ({ pos: b.pos, scale: b.size })),
    };
  }, [cols]);
  const { len, wid, h, colH, x, podium } = MAUSOLEUM, top = PODIUM_H + colH, stairX = STAIR_X0 + STAIRS_DEPTH / 2;
  const hx0 = HALL.front, dw = HALL.door.w, dh = HALL.door.h;

  const kursu = (
    <mesh position={[KURSU.x0 - 0.02, KURSU.y + KURSU.h * 0.5, 0]} rotation-y={-Math.PI / 2} material={KURSU_MAT()}>
      <planeGeometry args={[KURSU.halfW * 1.9, 0.52]} />
    </mesh>
  );
  const flames = [-1, 1].flatMap((s) => [0, 1, 2, 3, 4].map((i) => { const W = BRAZIER_WALL, z = s * (W.z0 + 1.6 + i * ((W.z1 - W.z0 - 3.2) / 4)); return (
    <group key={'b' + s + i} position={[W.x0 + (glb ? 1.5 : 2.0), W.h + 0.24, z]}>
      {!glb && <mesh geometry={BOWL} material={m.bronze} scale={0.5} castShadow />}
      {night && <mesh geometry={BLOB} material={m.flame} position={[0, glb ? 1.1 : 1.0, 0]} scale={glb ? [0.42, 0.62, 0.42] : [0.35, 0.55, 0.35]} />}
      {night && i === 2 && quality !== 'low' && <pointLight position={[0, 4, 0]} color="#ffa64a" intensity={900} distance={70} decay={2} />}
    </group>
  ); }));
  // Blender modeli yüklüyse: taş, sütun, merdiven ve çanaklar modelden gelir; burada yalnız yazı, alev ve geçit kafesleri/yazıtları kalır
  if (glb) return <group><HallShell m={m} glb />{kursu}{flames}<Suspense fallback={null}><Reliefs night={night} /></Suspense></group>;
  return (
    <group>
      {/* kaide (72 × 52 m) ve merdiveni kuşatan kabartma duvarları */}
      <Block pos={[(podium.x0 + podium.x1) / 2, PODIUM_H / 2, 0]} size={[podium.x1 - podium.x0, PODIUM_H, podium.halfW * 2]} mat={m.travertine} cast />

      {lvl === 2 ? (
        <>
          {/* LOD2: tek blok + rampa (~50 üçgen) */}
          <Block pos={[x, PODIUM_H + h / 2, 0]} size={[len, h, wid]} mat={m.travertineLight} cast />
          <mesh geometry={BOX} material={m.travertine} position={[stairX, PODIUM_H / 2, 0]} scale={[Math.hypot(STAIRS_DEPTH, PODIUM_H), 0.4, STAIRS.width]} rotation={[0, 0, Math.atan2(PODIUM_H, STAIRS_DEPTH)]} />
        </>
      ) : (
        <>
          {/* Şeref Holü kabuğu: ön duvar (büyük giriş kapısı), sütun araları pencereli yan cepheler, Ankara Kalesi'ne bakan pencereli arka duvar */}
          <HallShell m={m} />
          {/* çatı levhası ve kurşun kaplama */}
          <Block pos={[x, top + (h - colH) / 2, 0]} size={[len, h - colH, wid]} mat={m.travertineLight} cast />
          <Block pos={[x, top + (h - colH) + 0.12, 0]} size={[len - 3, 0.24, wid - 3]} mat={m.roofMetal} />
          <Instances mat={m.travertineLight} items={items.pillars} cast />
          {/* 42 basamak tek draw call: düşük kalitede de basamak çizgileri görünür (fotoğraf 6) */}
          <Instances mat={m.travertineLight} items={items.steps} />
          {/* hitabet kürsüsü: merdivenin ortasında alçak mermer blok; önünde kazınmış yazı */}
          <Block pos={[(KURSU.x0 + KURSU.back) / 2, KURSU.y + KURSU.h / 2 - 0.1, 0]} size={[KURSU.back - KURSU.x0, KURSU.h + 0.2, KURSU.halfW * 2]} mat={m.travertineLight} cast />
          <Block pos={[(KURSU.x0 + KURSU.back) / 2 - 0.075, KURSU.top - 0.08, 0]} size={[KURSU.back - KURSU.x0 + 0.15, 0.16, KURSU.halfW * 2 + 0.3]} mat={m.travertine} />
          {kursu}
        </>
      )}

      {lvl === 0 && (
        <>
          {/* LOD0: sütun başlık ve kaideleri, kapı kasası, yazıt panoları, hitabet kürsüsü, saçak */}
          <Instances mat={m.travertine} items={items.capitals} />
          <Instances mat={m.travertine} items={items.bases} />
          {/* kademeli ağır saçak: sütun üstü arşitrav çizgisi, frizin üstünde iki basamaklı taşma */}
          <Block pos={[x, top + 0.18, 0]} size={[len + 0.7, 0.36, wid + 0.7]} mat={m.travertine} cast />
          <Block pos={[x, top + (h - colH) - 0.2, 0]} size={[len + 0.8, 0.4, wid + 0.8]} mat={m.travertineLight} cast />
          <Block pos={[x, top + (h - colH) + 0.3, 0]} size={[len + 1.8, 0.6, wid + 1.8]} mat={m.travertine} cast />
          {[-1, 1].map((s) => <Block key={'k' + s} pos={[hx0 - 0.15, PODIUM_H + dh / 2, s * (dw / 2 + 0.3)]} size={[0.5, dh, 0.6]} mat={m.bronze} />)}
          <Block pos={[hx0 - 0.15, PODIUM_H + dh + 0.3, 0]} size={[0.5, 0.6, dw + 1.2]} mat={m.bronze} />
          {/* yazıtlar: ön duvarda altın harfler (HallShell) */}
        </>
      )}

      {/* mangal duvarları ve çanaklar (fotoğraf 1, 7, 11): merdivenin iki yanında meydan köşesine uzanan alçak duvar; üstünde cepheye paralel beşer koyu bronz çanak; gece yanar */}
      {[-1, 1].map((s) => { const W = BRAZIER_WALL, cz = s * (W.z0 + W.z1) / 2, L = W.z1 - W.z0, D = W.x1 - W.x0, cx = (W.x0 + W.x1) / 2; return <group key={'w' + s}>
        <Block pos={[cx, W.h / 2, cz]} size={[D, W.h, L]} mat={m.travertine} cast />
        <Block pos={[cx, W.h + 0.12, cz]} size={[D + 0.3, 0.24, L + 0.3]} mat={m.travertineLight} />
      </group>; })}
      {flames}
    </group>
  );
}

/* Şeref Holü içi ve müze: AnitkabirInterior.tsx */

/* =========================================================
   MEYDAN, GALERİLİ BİNALAR, KULELER, İNÖNÜ, BAYRAK
   ========================================================= */
function PlazaAndBuildings({ m, quality, glb }: { m: Materials; quality: Quality; glb: boolean }) {
  const lvl = useLod([0, 0, 0], 300 * lodScale(quality), 1000, lodCap(quality));
  const bl = useMemo(() => buildings(), []);
  const tw = useMemo(() => towers(), []);
  const PORCH = GALLERY.porch;
  const { items, roofs } = useMemo(() => {
    const bodies: Item[] = [], parts: Record<GalleryPart['kind'], Item[]> = { floor: [], ceiling: [], pillar: [], window: [], sill: [], panel: [], mat: [] };
    const roofs = bl.map((b) => {
      const [w, h, d] = b.size, [x, , z] = b.pos, alongX = b.portico !== '+x', sgn = b.portico === '-z' ? -1 : 1;
      bodies.push({ pos: [x, (h - GALLERY.slab) / 2, z], scale: [w, h - GALLERY.slab, d] });   // dolu gövde (bina içi yapılmaz)
      for (const g of gallery(b)) parts[g.kind].push({ pos: g.pos, scale: g.scale, rotY: g.rotY });
      // çatı: x ve z boyunca ölçüler (revak dahil)
      const sx = alongX ? w + 1 : w + PORCH + 1, sz = alongX ? d + PORCH + 1 : d + 1;
      return { geo: hipRoof(sx, sz, 3.4), pos: (alongX ? [x, h, z + (sgn * PORCH) / 2] : [x + PORCH / 2, h, z]) as V3 };
    });
    return {
      roofs,
      items: {
        bodies, ...parts,
        tBodies: tw.map((t) => ({ pos: [t.pos[0], TOWER.h / 2, t.pos[2]] as V3, scale: [TOWER.w, TOWER.h, TOWER.d] as V3 })),
        tRoofs: tw.map((t) => ({ pos: [t.pos[0], TOWER.h + TOWER.roofH / 2, t.pos[2]] as V3, scale: [(TOWER.w / Math.SQRT2) * 1.12, TOWER.roofH, (TOWER.d / Math.SQRT2) * 1.12] as V3 })),
        spears: tw.map((t) => ({ pos: [t.pos[0], TOWER.h + TOWER.roofH + 0.9, t.pos[2]] as V3, scale: [0.18, 1.8, 0.18] as V3 })),
        cornices: tw.map((t) => ({ pos: [t.pos[0], TOWER.h - 0.2, t.pos[2]] as V3, scale: [TOWER.w + 0.8, 0.4, TOWER.d + 0.8] as V3 })),
        tWindows: tw.flatMap((t) => [-1, 1].map((s) => ({ pos: [t.pos[0], TOWER.h * 0.62, t.pos[2] + s * (TOWER.d / 2 + 0.03)] as V3, scale: [1.2, 3, 0.08] as V3 }))),
      },
    };
  }, [bl, tw]);
  useEffect(() => () => roofs.forEach((r) => r.geo.dispose()), [roofs]);
  const flagGeo = useMemo(() => new THREE.PlaneGeometry(10.5, 7, 48, 24).translate(5.25, 0, 0), []);
  const flagBase = useMemo(() => Float32Array.from(flagGeo.attributes.position.array), [flagGeo]);
  useEffect(() => () => flagGeo.dispose(), [flagGeo]);
  // bayrak kumaşı: direkte sabit kenar; uca doğru büyüyen yürüyen dalga, rüzgâr esintisi, uçta yerçekimi sarkması ve kıvrım
  // dalga fazı karede birikir: hız esintiyle değişse de faz sıçramaz (eskiden t × hız idi; oyun uzun açık kalınca bayrak çılgınca sallanıyordu)
  const flagPhase = useRef(0);
  useFrame(({ clock }, dt) => {
    const g = flagGeo, pos = g.attributes.position as THREE.BufferAttribute, t = clock.elapsedTime, gust = 0.65 + 0.35 * Math.sin(t * 0.37) * Math.sin(t * 0.91 + 1.3);
    flagPhase.current = (flagPhase.current + Math.min(dt, 0.1) * 3.6 * (0.8 + gust * 0.4)) % (Math.PI * 200);
    const ph = flagPhase.current;
    for (let i = 0; i < pos.count; i++) {
      const u = flagBase[i * 3] / 10.5, y = flagBase[i * 3 + 1], k = Math.pow(u, 1.25);
      const w1 = Math.sin(u * 8.5 - ph + y * 0.35), w2 = Math.sin(u * 17 - t * 6.1 + y * 0.9) * 0.28, w3 = Math.sin(u * 3.1 - t * 1.7) * 0.5;
      pos.setZ(i, k * gust * (w1 * 0.95 + w2 + w3) * 1.15);
      pos.setY(i, y - u * u * (0.45 - 0.2 * gust) + k * Math.sin(u * 9 - t * 3.4) * 0.1);   // uçta sarkma + hafif kıvrım
    }
    pos.needsUpdate = true; g.computeVertexNormals();
  });

  return (
    <group>
      {!glb && <>
      <Block pos={[2, -0.16, 0]} size={[PLAZA.w + 40, 0.3, PLAZA.d + 44]} mat={m.travertine} />
      <mesh geometry={BOX} material={m.kilim} position={[0, -0.1, 0]} scale={[PLAZA.w, 0.3, PLAZA.d]} receiveShadow />
      <Instances mat={lvl < 2 ? m.revak : m.travertine} items={items.bodies} cast />
      <Instances mat={m.revak} items={items.ceiling} cast />
      {roofs.map((r, i) => <mesh key={i} geometry={r.geo} material={m.roofMetal} position={r.pos} castShadow />)}
      {lvl < 2 && <>
        <Instances mat={m.revak} items={items.pillar} cast />
        <Instances mat={m.travertineLight} items={items.floor} />
        <Instances geo={PLANE} mat={m.revakWindow} items={items.window} receive={false} />
        <Instances mat={m.whiteMarble} items={items.sill} />
        <Instances geo={PANEL} mat={m.revakCeiling} items={items.panel} receive={false} />
        <Instances mat={m.darkStone} items={items.mat} />
      </>}
      <Instances mat={m.travertine} items={items.tBodies} cast />
      <Instances geo={PYRAMID} mat={m.roofMetal} items={items.tRoofs} cast />
      {lvl === 0 && (
        <>
          <Instances geo={CONE} mat={m.bronze} items={items.spears} />
          <Instances mat={m.travertineLight} items={items.cornices} />
        </>
      )}
      {lvl < 2 && <Instances mat={m.revakWindow} items={items.tWindows} receive={false} />}
      </>}

      <InonuTomb m={m} />

      {/* bayrak direği */}
      <group position={FLAGPOLE.pos}>
        <Block pos={[0, 0.9, 0]} size={[3.4, 1.8, 3.4]} mat={m.travertineLight} cast />
        <mesh geometry={CYL} material={m.steel} position={[0, FLAGPOLE.h / 2 + 1.8, 0]} scale={[0.28, FLAGPOLE.h, 0.28]} castShadow />
        <group position={[0, FLAGPOLE.h - 2, 0]}>
          <mesh geometry={flagGeo} castShadow>
            <meshPhysicalMaterial map={flagTexture()} side={THREE.DoubleSide} roughness={0.85} sheen={1} sheenRoughness={0.45} sheenColor={new THREE.Color('#ff9a90')} />
          </mesh>
        </group>
      </group>
    </group>
  );
}

/* İsmet İnönü'nün kabri (kullanıcının verdiği 2. örnek modele göre): batı revakının önünde, meydanda; önü rampalı geniş beyaz
   mermer platform, üstünde beşik çatı biçimli iri koyu kızıl-kahve granit blok; meydana bakan yüzünde kazınmış yazı. Ölçüler temsilîdir. */
const TOMB_BLOCK = (() => {
  const w = 0.8, s = new THREE.Shape([new THREE.Vector2(-w - 0.1, 0), new THREE.Vector2(w + 0.1, 0), new THREE.Vector2(w - 0.04, 1.2), new THREE.Vector2(0, 1.62), new THREE.Vector2(-w + 0.04, 1.2)]);
  // fotoğraf (Commons "Mausoleum of Ismet Inonu.jpg"): mahya meydan boyunca (x) uzanır; revaktan bakınca beşik çatılı dar alın yüzü görünür
  return new THREE.ExtrudeGeometry(s, { depth: 3.2, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 2 }).translate(0, 0, -1.6).rotateY(Math.PI / 2);
})();
const TOMB_RAMP = (() => {
  const s = new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(1.9, 0), new THREE.Vector2(0, 0.5)]);
  return new THREE.ExtrudeGeometry(s, { depth: 3.4, bevelEnabled: false }).translate(0, 0, -1.7);
})();
function textTex(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d')!);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
function InonuTomb({ m }: { m: Materials }) {
  const [x, , z] = INONU.pos, top = 0.5, bx = x - 0.4;
  const tex = useMemo(() => ({
    stone: textTex(640, 320, (g) => {
      const cut = (txt: string, cx: number, y: number, size: number, align: CanvasTextAlign = 'center') => {
        g.textAlign = align; g.font = `600 ${size}px "Times New Roman", Georgia, serif`;
        g.fillStyle = 'rgba(255,236,228,0.45)'; g.fillText(txt, cx, y + 2);    // kazı kenarındaki ışık
        g.fillStyle = 'rgba(24,14,12,0.95)'; g.fillText(txt, cx, y);
      };
      g.textBaseline = 'middle';
      cut('TÜRKİYE CUMHURİYETİ’NİN', 320, 70, 30); cut('İKİNCİ CUMHURBAŞKANI', 320, 112, 30);
      cut('İSMET İNÖNÜ', 320, 200, 64); cut('1884 – 1973', 320, 268, 46);
    }),
    plaque: textTex(512, 420, (g) => {
      g.fillStyle = '#b08d3c'; g.fillRect(0, 0, 512, 420); g.strokeStyle = '#5c4515'; g.lineWidth = 10; g.strokeRect(12, 12, 488, 396);
      g.fillStyle = '#2b1f08'; g.textAlign = 'center'; g.font = 'bold 50px serif'; g.fillText('İSMET İNÖNÜ', 256, 100); g.font = '36px serif'; g.fillText('1884 – 1973', 256, 160);
      g.font = '28px serif'; ['Türkiye Cumhuriyeti’nin', 'ikinci Cumhurbaşkanı', '28 Aralık 1973’te', 'buraya defnedildi.'].forEach((l, i) => g.fillText(l, 256, 240 + i * 40));
    }),
  }), []);
  useEffect(() => () => { tex.stone.dispose(); tex.plaque.dispose(); }, [tex]);
  return (
    <group>
      {/* geniş beyaz mermer platform ve meydana inen rampa */}
      <Block pos={[x, top / 2, z]} size={[5.2, top, 5.8]} mat={m.tombWhite} cast />
      <mesh geometry={TOMB_RAMP} material={m.tombWhite} position={[x + 2.6, 0, z]} castShadow receiveShadow />
      {/* pembe granit blok ve ince kaidesi */}
      <Block pos={[bx, top + 0.06, z]} size={[3.6, 0.12, 1.9]} mat={m.pinkGranite} cast />
      <mesh geometry={TOMB_BLOCK} material={m.pinkGranite} position={[bx, top + 0.12, z]} castShadow receiveShadow />
      {/* yazı iki alın yüzünde: revaka ve mozoleye bakan */}
      {[-1, 1].map((sd) => <mesh key={sd} position={[bx + sd * 1.645, top + 0.7, z]} rotation-y={sd * Math.PI / 2}>
        <planeGeometry args={[1.5, 0.75]} />
        <meshStandardMaterial map={tex.stone} transparent roughness={0.5} depthWrite={false} polygonOffset polygonOffsetFactor={-2} />
      </mesh>)}
      {/* revak sütunundaki bilgi levhası */}
      <mesh position={[INONU.stoneX, 1.7, z + 2.02]} rotation-y={Math.PI}><planeGeometry args={[0.8, 0.66]} /><meshStandardMaterial map={tex.plaque} metalness={0.5} roughness={0.45} /></mesh>
    </group>
  );
}

/* =========================================================
   ASLANLI YOL
   ========================================================= */
const ROAD_MID: V3 = [LION_ROAD.x, 0, LION_ROAD.startZ - LION_ROAD.length / 2];
/* Aslanlı Yol aslanı (kullanıcının gönderdiği fotoğrafa göre): tek parça yontulmuş heykel, lionSculpt.ts.
   Ağlar Web Worker'da üretilir (ana iş parçacığı donmaz); önce hafif sürüm, ardından yakın görünüm gelir. */
type LionGeo = { stone: THREE.BufferGeometry; mane: THREE.BufferGeometry };
const lionGeo: { hi?: LionGeo; lo?: LionGeo } = {};
const lionListeners = new Set<() => void>();
let lionStarted = false;
function startLionSculpt() {
  if (lionStarted) return; lionStarted = true;
  const done = (hi: boolean, g: LionGeo) => { lionGeo[hi ? 'hi' : 'lo'] = g; lionListeners.forEach((f) => f()); };
  const sync = () => { for (const hi of [false, true]) if (!lionGeo[hi ? 'hi' : 'lo']) done(hi, sculptLion(hi)); };
  try {
    const w = new Worker(new URL('./lionWorker.ts', import.meta.url), { type: 'module' });
    let left = 2;
    w.onmessage = (e: MessageEvent<{ hi: boolean; lion: RawLion }>) => {
      done(e.data.hi, { stone: toGeometry(e.data.lion.stone), mane: toGeometry(e.data.lion.mane) });
      if (--left === 0) w.terminate();
    };
    w.onerror = () => { w.terminate(); sync(); };
    w.postMessage({ hi: false }); w.postMessage({ hi: true });
  } catch { sync(); }
}
function useLionGeo() {
  const [, force] = useState(0);
  useEffect(() => { const f = () => force((x) => x + 1); lionListeners.add(f); startLionSculpt(); return () => { lionListeners.delete(f); }; }, []);
  return lionGeo;
}
const LIONS = lions();
/** Bu uzaklığın içindeki aslanlar ayrıntılı çizilir (yüksek kalitede hepsi) */
const LION_NEAR = (q: Quality) => (q === 'high' ? Infinity : q === 'medium' ? 70 : 40);
/** Kule önlerindeki üçlü heykel grubu (kaidesi mimari modeldedir) */
function StatueGroup({ s, cast }: { s: (typeof STATUES)[number]; cast: boolean }) {
  const [g, setG] = useState<Sculpt | null>(null);
  return <>
    <BlenderSculpt name={`heykel-${s.id}`} onLoad={setG} />
    {g && <mesh geometry={g.geo} material={g.mat} position={s.pos} rotation-y={s.rotY} castShadow={cast} receiveShadow />}
  </>;
}
function LionRoad({ m, quality, glb }: { m: Materials; quality: Quality; glb: boolean }) {
  // aslan başına ayrıntı: kameraya yakın olanlar tam model, diğerleri hafif sürüm (saniyede ~3 kontrol)
  const geo = useLionGeo();
  const [glbLion, setGlbLion] = useState<Sculpt | null>(null);
  const allLions = useMemo(() => LIONS.map((l) => ({ pos: l.pos, rotY: l.rotY })), []);
  const [near, setNear] = useState('');
  const acc = useRef(1);
  useFrame(({ camera }, dt) => {
    acc.current += dt; if (acc.current < 0.33) return; acc.current = 0;
    const r = LION_NEAR(quality), mask = LIONS.map((l) => (Math.hypot(camera.position.x - l.pos[0], camera.position.z - l.pos[2]) < r ? '1' : '0')).join('');
    if (mask !== near) setNear(mask);
  });
  const split = useMemo(() => {
    const all = LIONS.map((l) => ({ pos: l.pos, rotY: l.rotY }));
    return { hi: all.filter((_, i) => near[i] === '1'), lo: all.filter((_, i) => near[i] !== '1') };
  }, [near]);
  const items = useMemo(() => {
    const L = lions(), P = lionPedestals();
    const walls: Item[] = [];
    for (const s of [-1, 1]) walls.push({ pos: [LION_ROAD.x + s * (LION_ROAD.width / 2 + 7.5), 0.35, ROAD_MID[2]], scale: [1.0, 0.7, LION_ROAD.length] });
    return {
      ped1: P.map((p) => ({ pos: [p[0], 0.225, p[2]] as V3, scale: [LION_PED.across, 0.45, LION_PED.along] as V3 })),
      ped2: L.map((l) => ({ pos: [l.pos[0], 0.675, l.pos[2]] as V3, scale: [LION_PED.across - 0.6, 0.45, 3.1] as V3 })),   // her aslana ayrı kaide
      slab: L.map((l) => ({ pos: [l.pos[0], l.pos[1] + 0.06, l.pos[2]] as V3, scale: [4.35, 0.12, 1.55] as V3 })),        // heykelin ince taban taşı
      walls,
    };
  }, []);
  return (
    <group>
      {!glb && <>
      <mesh geometry={BOX} material={m.road} position={[LION_ROAD.x, -0.05, ROAD_MID[2] + 4]} scale={[LION_ROAD.width, 0.2, LION_ROAD.length + 30]} receiveShadow />
      {/* yol kenarındaki alçak traverten duvarlar (çim şeridi ile servi sırası arasında) */}
      <Instances mat={m.travertineLight} items={items.walls} />
      <Instances mat={m.travertineLight} items={items.ped1} cast={quality === 'high'} />
      <Instances mat={m.travertineLight} items={items.ped2} cast={quality === 'high'} />
      <Instances mat={m.travertineLight} items={items.slab} />
      </>}
      <BlenderSculpt name="aslan" onLoad={setGlbLion} />
      {STATUES.map((s) => <StatueGroup key={s.id} s={s} cast={quality !== 'low'} />)}
      {glbLion && <group position={[0, 0.12, 0]}><Instances geo={glbLion.geo} mat={glbLion.mat} items={allLions} cast={quality !== 'low'} /></group>}
      {!glbLion && ([[geo.hi ?? geo.lo, split.hi], [geo.lo ?? geo.hi, split.lo]] as const).map(([g, it], k) => g && it.length > 0 && (
        <group key={k} position={[0, 0.12, 0]}>
          <Instances geo={g.stone} mat={m.lion} items={it} cast={quality !== 'low'} />
          <Instances geo={g.mane} mat={m.lionMane} items={it} cast={quality !== 'low'} />
        </group>
      ))}
    </group>
  );
}

/* =========================================================
   BARIŞ PARKI — instanced düşük poligonlu ağaçlar, çevre yolu
   ========================================================= */
function PeacePark({ m, quality }: { m: Materials; quality: Quality }) {
  // Barış Parkı sık ağaçlıdır: yakındaki ağaçlar ayrıntılı, 210 m'den uzaktakiler az kartlı (aynı çizim yüküyle daha sık orman)
  const count = quality === 'high' ? 3000 : quality === 'medium' ? 1500 : 620;
  const items = useMemo(() => {
    const R = seeded(1953), pines: TreeItem[] = [], leafy: TreeItem[] = [], cypress: TreeItem[] = [], farPines: TreeItem[] = [], farLeafy: TreeItem[] = [];
    let guard = 0;
    while (pines.length + leafy.length + farPines.length + farLeafy.length < count && guard++ < count * 30) {
      const a = R() * Math.PI * 2, r = 60 + Math.pow(R(), 0.8) * 470, x = 20 + Math.cos(a) * r, z = -60 + Math.sin(a) * r;
      if (!isClear(x, z)) continue;
      // korular: gürültüye göre sıklaşır, aralarda çimen açıklıkları kalır
      if (Math.sin(x * 0.031 + 1.7) + Math.sin(z * 0.027) + Math.sin((x + z) * 0.017) < -0.35 + R() * 0.6) continue;
      const h = 8 + R() * 8, far = r > 210;
      if (R() > 0.42) (far ? farPines : pines).push({ x, z, h: h + 3, rot: R() * 6, tone: R() });
      else (far ? farLeafy : leafy).push({ x, z, h: h * 1.15, rot: R() * 6, tone: R() });
    }
    // Aslanlı Yol'un iki yanı fotoğraf 3'teki gibi açık çimenlik: yola yakın ağaç yok, servi sıraları uzakta
    for (let z = LION_ROAD.startZ - 20; z > LION_ROAD.startZ - LION_ROAD.length; z -= 5) for (const s of [-1, 1])
      cypress.push({ x: LION_ROAD.x + s * (LION_ROAD.width / 2 + 36), z, h: 11 + R() * 1.5, rot: R() * 6, tone: R() });
    return { pines, leafy, cypress, farPines, farLeafy };
  }, [count]);
  return (
    <group>
      <mesh geometry={GROUND} position={[20, -0.32, -60]} material={m.grass} receiveShadow />
      <Mound m={m} />
      <Hollow m={m} />
      {/* çevre yolu ve Çankaya girişindeki otopark */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[30, -0.26, -20]} material={m.asphalt}>
        <ringGeometry args={[176, 184, 72]} />
      </mesh>
      <Block pos={[0, -0.24, PLAZA.d / 2 + 44]} size={[90, 0.1, 30]} mat={m.asphalt} />
      <Trees kind="pine" items={items.pines} cards={quality === 'high' ? 90 : quality === 'medium' ? 55 : 30} />
      <Trees kind="leafy" items={items.leafy} cards={quality === 'high' ? 80 : quality === 'medium' ? 50 : 26} />
      <Trees kind="pine" items={items.farPines} cards={16} />
      <Trees kind="leafy" items={items.farLeafy} cards={14} />
      <Trees kind="cypress" items={items.cypress} cards={quality === 'high' ? 110 : quality === 'medium' ? 70 : 36} />
    </group>
  );
}

/** Çim zemin: Aslanlı Yol girişinin önündeki çukurun yeri açık bırakılır (Hollow doldurur) */
const GROUND = (() => {
  const s = new THREE.Shape().absarc(0, 0, 560, 0, Math.PI * 2, false), [x0, z0, x1, z1] = ENTRY_HOLLOW, X = (x: number) => x - 20, Y = (z: number) => -(z + 60);
  s.holes.push(new THREE.Path([new THREE.Vector2(X(x0), Y(z0)), new THREE.Vector2(X(x0), Y(z1)), new THREE.Vector2(X(x1), Y(z1)), new THREE.Vector2(X(x1), Y(z0))]));
  return new THREE.ShapeGeometry(s, 48).rotateX(-Math.PI / 2);
})();
function Hollow({ m }: { m: Materials }) {
  const geo = useMemo(() => {
    const [x0, z0, x1, z1] = ENTRY_HOLLOW, g = new THREE.PlaneGeometry(x1 - x0, z1 - z0, 64, 60).rotateX(-Math.PI / 2), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i) + (x0 + x1) / 2, z = p.getZ(i) + (z0 + z1) / 2;
      p.setXYZ(i, x, underPodium(x, z) ? -14 : terrainHeight(x, z) - (Math.abs(x) < ENTRY.halfW + 1 && z > ENTRY.z0 - 14 ? 0.9 : 0.32), z);   // merdivenin altında kalır
    }
    g.computeVertexNormals(); return g;
  }, []);
  return <mesh geometry={geo} material={m.grass} receiveShadow />;
}

/** Kaidenin içi boştur (holün zemin yansıması oraya çizilir): çimen orada aşağı çekilir */
const underPodium = (x: number, z: number) => { const p = MAUSOLEUM.podium; return x > p.x0 + 8 && x < p.x1 - 8 && Math.abs(z) < p.halfW - 8; };
/** Kaidenin yanlarında ve arkasında yükselen çimenli sırt (layout.terrainHeight ile aynı yükseklik: yürürken üstünde kalınır) */
function Mound({ m }: { m: Materials }) {
  const geo = useMemo(() => {
    const x0 = STAIR_X0, x1 = MAUSOLEUM.podium.x1 + MOUND.flat + MOUND.slope + 2, zr = MAUSOLEUM.podium.halfW + MOUND.flat + MOUND.slope + 2;
    const g = new THREE.PlaneGeometry(x1 - x0, zr * 2, Math.ceil((x1 - x0) / 1.5), Math.ceil(zr / 0.75)).rotateX(-Math.PI / 2);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i) + (x0 + x1) / 2, z = p.getZ(i), h = terrainHeight(x, z);
      p.setXYZ(i, x, underPodium(x, z) ? -14 : h > 0.02 ? h - 0.05 : -0.36, z);   // düz kısım meydan çimeninin altında kalır
    }
    g.computeVertexNormals();
    return g;
  }, []);
  return <mesh geometry={geo} material={m.grass} receiveShadow />;
}

/* =========================================================
   GECE AYDINLATMASI — yerden aydınlatma (fotoğraflarda yolda ve meydanda direk yok)
   ========================================================= */
let _glowTex: THREE.CanvasTexture | null = null;
function glowTexture() {
  if (_glowTex) return _glowTex;
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d')!, r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, 'rgba(255,240,200,1)'); r.addColorStop(0.35, 'rgba(255,205,120,.5)'); r.addColorStop(1, 'rgba(255,190,90,0)');
  g.fillStyle = r; g.fillRect(0, 0, 64, 64);
  return (_glowTex = new THREE.CanvasTexture(c));
}
const DISC = new THREE.CircleGeometry(1, 20).rotateX(-Math.PI / 2);
let _pool: THREE.MeshBasicMaterial | null = null;
const poolMat = () => _pool ??= new THREE.MeshBasicMaterial({ color: '#ffc878', map: glowTexture(), transparent: true, opacity: 0.3, depthWrite: false, blending: THREE.AdditiveBlending });
function Lamps({ night, quality }: { night: boolean; quality: Quality }) {
  // yere düşen ışık havuzu: gerçek ışık hesabı yapmadan aydınlık hissi verir
  const pools = useMemo(() => lamps().map((p) => ({ pos: [p[0], p[1] + 0.12, p[2]] as V3, scale: [11, 1, 11] as V3 })), []);
  return (
    <group>
      {night && <Instances geo={DISC} mat={poolMat()} items={pools} receive={false} />}
      {/* gerçek ışık kaynakları pahalıdır: yalnızca yüksek kalitede, meydanı ve yolu aydınlatan birkaç tane */}
      {night && quality === 'high' && (
        <>
          <pointLight position={[-30, 9, 0]} color="#ffcf8a" intensity={2600} distance={120} decay={2} />
          <pointLight position={[32, 9, 0]} color="#ffcf8a" intensity={2600} distance={120} decay={2} />
          <pointLight position={[LION_ROAD.x, 8, LION_ROAD.startZ - 90]} color="#ffcf8a" intensity={2200} distance={130} decay={2} />
        </>
      )}
    </group>
  );
}

/* =========================================================
   IŞIK, ATMOSFER, PARTİKÜLLER
   ========================================================= */
const TIMES: Record<TimeOfDay, { sun: V3; sunColor: string; sunI: number; sky: string; ground: string; hemiI: number; bg: string; fog: number }> = {
  sabah: { sun: [0.5, 0.34, -0.85], sunColor: '#ffd3a1', sunI: 2.0, sky: '#cfe0f5', ground: '#8a7a5a', hemiI: 0.6, bg: '#e6dccf', fog: 0.0006 },
  ogle: { sun: [-0.4, 1, 0.55], sunColor: '#fff0d6', sunI: 3.3, sky: '#dcebfa', ground: '#9c8a66', hemiI: 0.75, bg: '#cfdfec', fog: 0.0004 },
  aksam: { sun: [-0.9, 0.26, 0.4], sunColor: '#ff9d5c', sunI: 2.1, sky: '#f0c5a0', ground: '#6a5a48', hemiI: 0.5, bg: '#eab38d', fog: 0.0006 },
  gece: { sun: [0.35, 0.8, 0.4], sunColor: '#8fa6d8', sunI: 0.3, sky: '#2a3757', ground: '#0d0e14', hemiI: 0.45, bg: '#0b1020', fog: 0.0007 },
};
/** Gökyüzü kubbesi (gündüz): fotoğraflardaki gibi açık ufuk, mavi tepe ve yumuşak bulutlar. HDRI yalnızca ışık için kalır. */
/** Gökyüzü: fiziksel atmosfer saçılımı (Preetham) — güneş yönü sahnedeki güneş ışığıyla aynı; sabah ve akşam ufukta kızıllık, öğlen açık mavi */
const SKY: Record<Exclude<TimeOfDay, 'gece'>, { turbidity: number; rayleigh: number; mie: number }> = {
  sabah: { turbidity: 6, rayleigh: 1.6, mie: 0.006 },
  ogle: { turbidity: 3.5, rayleigh: 0.9, mie: 0.004 },
  aksam: { turbidity: 8, rayleigh: 2.4, mie: 0.008 },
};
const HDRI: Record<TimeOfDay, string> = { sabah: 'aarfontein_sunrise_1k.hdr', ogle: 'countrytrax_midday_1k.hdr', aksam: 'farm_sunset_1k.hdr', gece: 'dikhololo_night_1k.hdr' };
/** Gece göğü: ufukta kentin hafif aydınlığı, tepede lacivert ve yıldızlar */
const GECE_GOK = new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, fog: false,
  vertexShader: 'varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `varying vec3 d; float h(vec3 p){ return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
    void main(){ vec3 n = normalize(d); float y = max(n.y, 0.0); vec3 c = mix(vec3(.052, .050, .066), vec3(.006, .010, .030), pow(min(1.0, y * 1.7), .55));
      vec3 q = n * 190.0, i = floor(q), f = fract(q) - .5; float k = h(i); c += step(.9935, k) * smoothstep(.34, .02, length(f)) * (.25 + 1.1 * h(i + 7.0)) * smoothstep(.03, .3, y) * mix(vec3(.75, .84, 1.0), vec3(1.0, .9, .75), h(i + 3.0));
      gl_FragColor = vec4(c, 1.0);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
});
function Atmosphere({ time, effects, shadows, indoor, hdri, shadowRes }: { time: TimeOfDay; effects: boolean; shadows: boolean; indoor: boolean; hdri: boolean; shadowRes: number }) {
  const t = TIMES[time], { scene } = useThree();
  const sun = useRef<THREE.DirectionalLight>(null!), hemi = useRef<THREE.HemisphereLight>(null!);
  useEffect(() => {
    scene.background = indoor ? new THREE.Color('#141210') : new THREE.Color(t.bg);
    // Üstel sis: uzaktaki ağaçları ve park sınırını yumuşatır, düşük poligonlu arka planı gizler.
    // Sis nesnesi hep durur (müzede yoğunluk 0): sisin eklenip kaldırılması bütün shader'ları yeniden derletir (geçişte donma)
    scene.fog = new THREE.FogExp2(t.bg, effects ? t.fog : 0);
  }, [scene, t, effects, indoor]);
  // holün içinde gökyüzü ortam ışığı kısılır: iç mekân fotoğraflardaki gibi loş ve ılık kalır
  useFrame((_, dt) => {
    const w = walker.cur, inside = !!w && w.x > HALL.front && w.x < HALL.x1 + 1 && Math.abs(w.z) < HALL.halfW && w.level === 'out';
    const target = inside ? 0.05 : 1, cur = (scene as unknown as { __envK?: number }).__envK ?? 1, k = cur + (target - cur) * Math.min(1, dt * 4);
    (scene as unknown as { __envK?: number }).__envK = k; scene.environmentIntensity = indoor ? 0 : k * (time === 'gece' ? 0.3 : 0.6);
    if (sun.current) sun.current.intensity = indoor ? 0 : t.sunI * (0.12 + 0.88 * k);
    if (hemi.current && !indoor) hemi.current.intensity = (hdri ? t.hemiI * 0.45 : t.hemiI) * (0.2 + 0.8 * k);
  });
  useEffect(() => {
    const l = sun.current; l.target.position.set(30, 0, 0); l.target.updateMatrixWorld();
    const c = l.shadow.camera; c.left = -150; c.right = 150; c.top = 150; c.bottom = -150; c.near = 10; c.far = 700; c.updateProjectionMatrix();
  }, []);
  return (
    <>
      {/* müzede (kaide içinde, gün ışığı yok) güneş kapanır, ortam ışığı loşlaşır */}
      {/* gerçek gökyüzü fotoğrafı (HDRI) hem arka plan hem ortam ışığı; hemisfer ışığı onun yanında kısılır */}
      {/* ortam haritası müzede de takılı kalır (yoğunluk 0): kaldırılsa tüm malzemeler yeniden derlenir */}
      {hdri && (
        <Suspense fallback={null}>
          <Environment files={`${import.meta.env.BASE_URL}anitkabir/${HDRI[time]}`} environmentIntensity={time === 'gece' ? 0.3 : 0.6} />
        </Suspense>
      )}
      {time === 'gece' && <mesh visible={!indoor} material={GECE_GOK} renderOrder={-1} frustumCulled={false}><sphereGeometry args={[3600, 32, 20]} /></mesh>}
      {time !== 'gece' && <group visible={!indoor}><Sky distance={1500} sunPosition={t.sun} turbidity={SKY[time].turbidity} rayleigh={SKY[time].rayleigh} mieCoefficient={SKY[time].mie} mieDirectionalG={0.8} /></group>}
      <hemisphereLight ref={hemi} args={indoor ? ['#f2e4cc', '#3a3026', 0.55] : [t.sky, t.ground, hdri ? t.hemiI * 0.3 : t.hemiI]} />
      <directionalLight
        ref={sun} position={[t.sun[0] * 300 + 30, t.sun[1] * 300, t.sun[2] * 300]} color={t.sunColor} intensity={indoor ? 0 : t.sunI}
        castShadow={shadows} shadow-mapSize={shadowRes >= 2 ? [4096, 4096] : [2048, 2048]} shadow-bias={-0.0004} shadow-normalBias={0.6}
      />
    </>
  );
}
function SunDisc({ time, onMesh }: { time: TimeOfDay; onMesh: (m: THREE.Mesh | null) => void }) {
  const d = new THREE.Vector3(...TIMES[time].sun).normalize().multiplyScalar(1400);
  return <mesh ref={onMesh} position={[d.x + 30, d.y, d.z]}><sphereGeometry args={[40, 24, 12]} /><meshBasicMaterial color="#fff6e0" fog={false} toneMapped={false} /></mesh>;
}
/** Gökyüzünde daire çizen kuş sürüsü: tek InstancedMesh, kanat çırpma köşe ölçeğiyle */
function Birds() {
  const ref = useRef<THREE.InstancedMesh>(null!);
  const N = 14;
  // güvercin silueti: mekik gövde, yelpaze kuyruk, bilekten kırık sivri kanatlar; uç köşeler kanat çırpar
  const geo = useMemo(() => {
    const t: number[] = [], tri = (...p: number[]) => t.push(...p);
    for (const [y, w] of [[0.05, 0.07], [-0.05, 0.07]]) { tri(0, 0, 0.42, w, 0, 0.12, 0, y, 0.1); tri(0, 0, 0.42, 0, y, 0.1, -w, 0, 0.12); tri(w, 0, 0.12, 0, 0, -0.32, 0, y, 0.1); tri(-w, 0, 0.12, 0, y, 0.1, 0, 0, -0.32); }
    tri(0, 0, -0.22, 0.12, 0, -0.52, -0.12, 0, -0.52);
    for (const s of [-1, 1]) { tri(s * 0.04, 0, 0.2, s * 0.42, 0, 0.26, s * 0.04, 0, -0.08); tri(s * 0.42, 0, 0.26, s * 0.38, 0, -0.04, s * 0.04, 0, -0.08); tri(s * 0.42, 0, 0.26, s * 0.95, 0, -0.08, s * 0.38, 0, -0.04); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(t), 3)); return g;
  }, []);
  const time = useMemo(() => ({ value: 0 }), []);
  const mat = useMemo(() => {
    const m = new THREE.MeshBasicMaterial({ color: '#4a4c52', side: THREE.DoubleSide });
    m.onBeforeCompile = (sh) => { sh.uniforms.uTime = time; sh.vertexShader = 'uniform float uTime;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      float ph = instanceMatrix[3].y * 3.0, glide = smoothstep(-0.3, 0.4, sin(uTime * 0.6 + ph));
      transformed.y += abs(position.x) * abs(position.x) * (0.25 + 0.75 * sin(uTime * 11.0 + ph) * glide);`); };
    return m;
  }, [time]);
  useEffect(() => () => { geo.dispose(); mat.dispose(); }, [geo, mat]);
  const seed = useMemo(() => { const R = seeded(31); return Array.from({ length: N }, () => ({ r: 60 + R() * 130, a: R() * 6.28, h: 55 + R() * 45, sp: 0.05 + R() * 0.05, ph: R() * 6.28 })); }, []);
  const o = useMemo(() => new THREE.Object3D(), []);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime; time.value = t;
    seed.forEach((b, i) => {
      const a = b.a + t * b.sp; o.position.set(25 + Math.cos(a) * b.r, b.h + Math.sin(t * 0.7 + b.ph) * 3, -40 + Math.sin(a) * b.r);
      o.rotation.set(0, -a, 0.18); o.scale.setScalar(1.5); o.updateMatrix(); ref.current.setMatrixAt(i, o.matrix);
    });
    ref.current.instanceMatrix.needsUpdate = true;
  });
  return <instancedMesh ref={ref} args={[geo, mat, N]} frustumCulled={false} />;
}
function Motes({ night }: { night: boolean }) {
  const ref = useRef<THREE.Points>(null!);
  const geo = useMemo(() => {
    const R = seeded(7), n = 140, a = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { a[i * 3] = 20 + (R() - 0.5) * 240; a[i * 3 + 1] = 2 + R() * 28; a[i * 3 + 2] = (R() - 0.5) * 200; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(a, 3)); return g;
  }, []);
  useFrame(({ clock }) => { ref.current.position.y = Math.sin(clock.elapsedTime * 0.3) * 1.5; });
  return (
    <points ref={ref} geometry={geo}>
      <pointsMaterial map={glowTexture()} color={night ? '#ffd98a' : '#fff6dc'} size={night ? 0.6 : 0.7} sizeAttenuation transparent opacity={night ? 0.85 : 0.5} depthWrite={false} />
    </points>
  );
}

/* =========================================================
   KAMERA 1: kuş bakışı — orbit / pinch-zoom / sinematik geçişler
   ========================================================= */
const ACTION = CameraControlsImpl.ACTION;
let introDone = false;
function CameraRig({ target, enabled }: { target: string; enabled: boolean }) {
  const ref = useRef<CameraControlsImpl>(null!);
  const collider = useRef<THREE.Mesh>(null!);
  const size = useThree((s) => s.size);
  const portrait = size.height > size.width;

  useEffect(() => {
    const c = ref.current;
    c.touches.one = ACTION.TOUCH_ROTATE;            // tek parmak: döndür
    c.touches.two = ACTION.TOUCH_DOLLY_TRUCK;       // iki parmak: pinch-zoom + kaydır
    c.mouseButtons.left = ACTION.ROTATE; c.mouseButtons.right = ACTION.TRUCK; c.mouseButtons.wheel = ACTION.DOLLY;
    c.minDistance = 34; c.maxDistance = 760;        // model içine girmeyi ve sonsuza uzaklaşmayı engelle
    c.minPolarAngle = 0.15; c.maxPolarAngle = 1.46; // zeminin altına inilemez
    c.dollyToCursor = true; c.smoothTime = 0.35; c.draggingSmoothTime = 0.12;
    c.setBoundary(new THREE.Box3(new THREE.Vector3(-170, 0, -380), new THREE.Vector3(190, 40, 120)));
    c.colliderMeshes = [collider.current];          // kamera mozole bloğunun içinden geçemez
  }, []);

  useEffect(() => {
    const c = ref.current; c.enabled = enabled;
    if (!enabled) return;
    const p = POSES[target] ?? POSES.overview;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const dist = p.distance * (portrait ? 1.55 : 1);
    const sp = Math.sin(p.polar), pos: V3 = [p.target[0] + dist * sp * Math.sin(p.azimuth), p.target[1] + dist * Math.cos(p.polar), p.target[2] + dist * sp * Math.cos(p.azimuth)];
    if (!introDone && target === 'overview' && !reduce) {                    // açılış: Aslanlı Yol'un ucundan alçak uçuşla mozoleye
      introDone = true;
      c.setLookAt(LION_ROAD.x + 8, 5, LION_ROAD.startZ - LION_ROAD.length + 40, LION_ROAD.x, 8, LION_ROAD.startZ - 120, false);
      c.smoothTime = 3.2;
    } else c.smoothTime = target === 'entrance' ? 1.1 : 0.8;                  // sinematik: daha uzun sönüm
    c.setLookAt(pos[0], pos[1], pos[2], p.target[0], p.target[1], p.target[2], !reduce).then(() => { c.smoothTime = 0.35; });
  }, [target, portrait, enabled]);

  return (
    <>
      <CameraControls ref={ref} makeDefault />
      <mesh ref={collider} position={[MAUSOLEUM.x, (PODIUM_H + MAUSOLEUM.h) / 2, 0]} scale={[MAUSOLEUM.len + 10, PODIUM_H + MAUSOLEUM.h + 4, MAUSOLEUM.wid + 10]} geometry={BOX}>
        <meshBasicMaterial visible={false} />
      </mesh>
    </>
  );
}

/* =========================================================
   KAMERA 2: yürüme modu — birinci şahıs, çarpışma ve merdiven çıkma
   ========================================================= */
const COLLIDERS = allColliders();
function blocked(x: number, z: number, curH: number, lv: Level = 'out') {
  const [bx0, bz0, bx1, bz1] = WALK.bound, r = WALK.radius;
  if (lv !== 'out') return museumBlocked(lv, x, z, r);
  if (x < bx0 || x > bx1 || z < bz0 || z > bz1) return true;
  if (Math.abs(groundHeight(x, z) - curH) > 0.6) return true;      // kaide kenarından düşülmez, duvara tırmanılmaz; merdiven rampa gibi çıkılır
  return COLLIDERS.some(([x0, z0, x1, z1]) => x > x0 - r && x < x1 + r && z > z0 - r && z < z1 + r);
}
function Walker() {
  const { camera, gl } = useThree();
  const teleport = useMonumentStore((s) => s.teleport);
  const st = useRef({ x: WALK.spawn.x, z: WALK.spawn.z, yaw: WALK.spawn.yaw, pitch: 0, bob: 0, level: 'out' as Level, prompt: '' });
  const keys = useRef<Record<string, boolean>>({});
  // masaüstü bakışı öteki oyunlarla ortak: sürükleyerek ya da Ayarlar › İmleç kilidi açıksa tıklayıp kilitleyerek; kart açılınca kilit bırakılır
  const { locked, lock } = useMouseLook((dx, dy) => { const s = st.current, k = document.pointerLockElement ? [LOOK_YAW, LOOK_PITCH] : [0.004, 0.004];
    s.yaw -= dx * k[0]; s.pitch = THREE.MathUtils.clamp(s.pitch - dy * k[1], -1.2, 1.2); }, () => !useMonumentStore.getState().exhibit && !gl.xr.isPresenting);
  const lookRef = useRef(lock); lookRef.current = lock;
  useEffect(() => { useMonumentStore.getState().set({ mouseLocked: locked }); return () => useMonumentStore.getState().set({ mouseLocked: false }); }, [locked]);
  if (location.search.includes('debug')) (window as unknown as { __walk: unknown }).__walk = st.current;
  useEffect(() => { walker.cur = st.current; return () => { if (walker.cur === st.current) walker.cur = null; }; }, []);

  useEffect(() => { if (teleport) Object.assign(st.current, { x: teleport.x, z: teleport.z, yaw: teleport.yaw, pitch: 0, level: teleport.level ?? 'out' }); }, [teleport]);

  useEffect(() => {
    const cam = camera as THREE.PerspectiveCamera, prev = { fov: cam.fov, near: cam.near };
    cam.fov = 64; cam.near = 0.25; cam.updateProjectionMatrix();
    const el = gl.domElement; let drag: { id: number; x: number; y: number } | null = null;
    const down = (e: PointerEvent) => { if (e.pointerType === 'mouse') { lookRef.current(e as unknown as React.PointerEvent); return; }   // fare: ortak bakış (sürükle ya da imleç kilidi)
      drag = { id: e.pointerId, x: e.clientX, y: e.clientY }; };
    const move = (e: PointerEvent) => {
      if (!drag || e.pointerId !== drag.id) return;
      const k = 0.006 * useSettings.getState().sensitivity;
      st.current.yaw -= (e.clientX - drag.x) * k; st.current.pitch = THREE.MathUtils.clamp(st.current.pitch - (e.clientY - drag.y) * k, -1.2, 1.2);
      drag.x = e.clientX; drag.y = e.clientY;
    };
    const up = () => { drag = null; };
    const kd = (e: KeyboardEvent) => { keys.current[e.code] = true; if (e.code === 'KeyE' && !e.repeat) interact(); if (e.code === 'Escape' && useMonumentStore.getState().exhibit) { e.preventDefault(); useMonumentStore.getState().set({ exhibit: null }); } }, ku = (e: KeyboardEvent) => { keys.current[e.code] = false; };
    el.addEventListener('pointerdown', down); window.addEventListener('pointermove', move); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
    window.addEventListener('keydown', kd); window.addEventListener('keyup', ku);
    return () => {
      el.removeEventListener('pointerdown', down); window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up);
      window.removeEventListener('keydown', kd); window.removeEventListener('keyup', ku);
      cam.fov = prev.fov; cam.near = prev.near; cam.updateProjectionMatrix(); walkInput.x = walkInput.y = 0;
    };
  }, [camera, gl]);

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.05), s = st.current, k = keys.current;
    // VR gözlüğünde: kamerayı WebXR sürer, konumu VR köprüsü yazar (vrBridge); burada yalnız istem hesaplanır
    const xr = gl.xr.isPresenting, cam = camera as THREE.PerspectiveCamera, near = xr ? 0.1 : 0.25;
    if (cam.near !== near) { cam.near = near; cam.updateProjectionMatrix(); }
    if (xr) { updatePrompt(s); return; }
    if (DEBUG && (window as unknown as { __camPose?: unknown }).__camPose) return;
    let f = -walkInput.y, r = walkInput.x;
    if (k.KeyW || k.ArrowUp) f += 1; if (k.KeyS || k.ArrowDown) f -= 1; if (k.KeyD || k.ArrowRight) r += 1; if (k.KeyA || k.ArrowLeft) r -= 1;
    const len = Math.hypot(f, r);
    if (len > 0.05) {
      if (len > 1) { f /= len; r /= len; }
      const inside = s.level !== 'out', sp = (k.ShiftLeft || k.ShiftRight ? (inside ? 6 : 16) : inside ? 3.2 : 8.5) * dt, h = groundHeight(s.x, s.z);
      const dx = (-Math.sin(s.yaw) * f + Math.cos(s.yaw) * r) * sp, dz = (-Math.cos(s.yaw) * f - Math.sin(s.yaw) * r) * sp;
      if (!blocked(s.x + dx, s.z, h, s.level)) s.x += dx;                     // eksen eksen: duvar boyunca kayarak ilerle
      if (!blocked(s.x, s.z + dz, groundHeight(s.x, s.z), s.level)) s.z += dz;
      s.bob += dt * 9 * Math.min(len, 1);
    }
    const floor = levelFloor(s.level) ?? groundHeight(s.x, s.z);
    camera.position.set(s.x, floor + WALK.eye + Math.sin(s.bob) * 0.04, s.z);
    updatePrompt(s);
    camera.rotation.set(s.pitch, s.yaw, 0, 'YXZ');
  });
  return null;
}
/** Yakındaki kapı / incelenebilir nokta → istem (kart kendiliğinden açılmaz) */
function updatePrompt(s: { x: number; z: number; level: Level; prompt: string }) {
  const qi = s.level === 'out' ? questInteract(useMonumentStore.getState().quest, s.x, s.z) : null;
  const near = qi ? null : nearestInteract(s.level, s.x, s.z), pid = qi ? qi.id : near ? (near.kind === 'door' ? 'door:' + near.door.id : 'ex:' + near.ex.id) : '';
  if (pid !== s.prompt) { s.prompt = pid; useMonumentStore.getState().set({ prompt: qi ? { id: qi.id, label: qi.label } : near ? { id: pid, label: near.kind === 'door' ? near.door.label : 'İncele: ' + near.ex.title } : null }); }
}

/* =========================================================
   HOTSPOT'LAR
   ========================================================= */
function Hotspots({ onPointClick }: { onPointClick?: (id: string) => void }) {
  const selected = useMonumentStore((s) => s.selectedPoint);
  return (
    <>
      {data.metadata.points.map((p) => (
        <Html key={p.id} position={HOTSPOTS[p.id]} center zIndexRange={[30, 0]}>
          {/* 44×44 px dokunma alanı; görünen nokta daha küçük */}
          <button
            type="button" aria-label={p.name} aria-pressed={selected === p.id}
            onClick={(e) => { e.stopPropagation(); useMonumentStore.getState().selectPoint(p.id); onPointClick?.(p.id); }}
            className="group relative grid h-11 w-11 place-items-center rounded-full outline-none"
          >
            <span className={`absolute h-7 w-7 rounded-full bg-brand/40 ${selected === p.id ? 'animate-ping' : 'opacity-0 group-hover:opacity-100 group-hover:animate-ping group-focus-visible:opacity-100'}`} />
            <span className={`relative h-4 w-4 rounded-full border-2 border-white shadow-[0_0_0_3px_rgba(240,68,72,.35)] transition group-hover:scale-125 group-hover:shadow-[0_0_14px_5px_rgba(240,68,72,.7)] ${selected === p.id ? 'scale-125 bg-white ring-4 ring-brand' : 'bg-brand'}`} />
            <span className={`pointer-events-none absolute left-1/2 top-full -translate-x-1/2 whitespace-nowrap rounded-lg bg-ink/90 px-2 py-1 text-xs font-semibold text-white transition ${selected === p.id ? 'opacity-100' : 'opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100'}`}>
              {p.name}
            </span>
          </button>
        </Html>
      ))}
    </>
  );
}

/* =========================================================
   SAHNE
   ========================================================= */
/** ?debug: ekran görüntüsü testleri için kamera/sahne erişimi; window.__camPose = {p:[x,y,z], t:[x,y,z], fov} kamerayı sabitler */
const DEBUG = typeof location !== 'undefined' && location.search.includes('debug');
function DebugCam() {
  const { camera, scene, gl } = useThree();
  const w = window as unknown as { __anit?: unknown; __camPose?: { p: V3; t: V3; fov?: number } };
  w.__anit = { camera, scene, gl, store: useMonumentStore };
  useFrame(() => {
    const c = w.__camPose; if (!c) return;
    const cam = camera as THREE.PerspectiveCamera;
    cam.position.set(...c.p); cam.lookAt(...c.t);
    if (c.fov && cam.fov !== c.fov) { cam.fov = c.fov; cam.updateProjectionMatrix(); }
  });
  return null;
}
/**
 * Ön ısıtma: dış model ve müze kurulduktan sonra holün ve iki müze bölümünün shader'larını derler, dokularını GPU'ya yükler.
 * Böylece hole ya da müzeye ilk girişte derleme/yükleme yüzünden kare donmaz. Görünürlük yalnız derleme anında değişir (çizim yok).
 */
function Prewarm({ out, muse }: { out: React.RefObject<THREE.Group>; muse: React.RefObject<THREE.Group> }) {
  const gl = useThree((s) => s.gl), scene = useThree((s) => s.scene), camera = useThree((s) => s.camera);
  const xr = useMonumentStore((s) => s.xr), low = useMonumentStore((s) => s.quality === 'low' || s.batterySaver);
  const frames = useRef(0), done = useRef(false);
  useFrame(() => {
    if (done.current || ++frames.current < 20 || !out.current || !muse.current) return;   // birkaç kare bekle: modelin ilk çizimi otursun
    done.current = true;
    const parts = muse.current.children;                                   // Museum: [1. bölüm, 2. bölüm] grupları
    const groups = [out.current, ...parts];
    const saved = groups.map((g) => g.visible);
    // efekt zinciri sahneyi bir hedef dokuya çizer: anahtar (ton eşleme / renk uzayı) aynı olsun diye derleme de bir hedefte yapılır
    const rt = !low && !xr ? new THREE.WebGLRenderTarget(4, 4) : null, prevRT = gl.getRenderTarget();
    try {
      if (rt) gl.setRenderTarget(rt);
      const run = (o: boolean, i: number) => {
        out.current!.visible = o; parts.forEach((p, j) => (p.visible = j === i));
        gl.compile(scene, camera);
      };
      run(true, -1);                                                       // dışarısı + hol (kamera dışındaki nesneler de)
      parts.forEach((_, i) => run(false, i));                              // müze 1 ve müze 2 (kendi ışık sayılarıyla)
      // dokuları önceden yükle
      const seen = new Set<THREE.Texture>();
      scene.traverse((o) => {
        const mat = (o as THREE.Mesh).material; if (!mat) return;
        for (const mm of Array.isArray(mat) ? mat : [mat]) for (const v of Object.values(mm)) {
          if (v instanceof THREE.Texture && !seen.has(v) && !(v as THREE.Texture & { isRenderTargetTexture?: boolean }).isRenderTargetTexture && v.image) { seen.add(v); gl.initTexture(v); }
        }
      });
    } finally {
      groups.forEach((g, i) => (g.visible = saved[i]));
      gl.setRenderTarget(prevRT); rt?.dispose();
    }
  });
  return null;
}
function World({ onPointClick }: Pick<MonumentSceneProps, 'onPointClick'>) {
  const quality = useMonumentStore((s) => s.quality);
  const saver = useMonumentStore((s) => s.batterySaver);
  const time = useMonumentStore((s) => s.timeOfDay);
  const walking = useMonumentStore((s) => s.mode === 'walk');
  const level = useMonumentStore((s) => s.level);
  const xr = useMonumentStore((s) => s.xr);
  const q: Quality = saver ? 'low' : quality;
  const night = time === 'gece';
  const m = useMemo(() => createMaterials(), []);
  const [glb, setGlb] = useState(false);
  const onGlb = useCallback(() => setGlb(true), []);
  const outRef = useRef<THREE.Group>(null!), museRef = useRef<THREE.Group>(null!);
  useEffect(() => applyNight(m, night), [m, night]);
  useEffect(() => () => Object.values(m).forEach((x) => x.dispose()), [m]);
  return (
    <>
      <Atmosphere time={time} effects={q !== 'low' && level === 'out'} shadows={false} indoor={level !== 'out'} hdri={q !== 'low'} shadowRes={q === 'high' ? 2 : 1} />
      {/* müzedeyken dış dünya çizilmez (gizlenir, sökülmez): müze zemini meydanın altında ve GPU yalnız müzeyi çizer.
          Sökülüp yeniden kurulsaydı her girişte dokular yeniden yüklenir, shader'lar yeniden derlenirdi (donma). */}
      <group ref={outRef} visible={level === 'out'}>
          <BlenderAnitkabir night={night} reflect={q !== 'low' && !xr} mirror={q !== 'low'} onReady={onGlb} />
          <Mausoleum m={m} quality={q} night={night} glb={glb} />
          <HallInterior m={m} night={night} lite={q === 'low'} glb={glb} />
          <MuseumDoor m={m} />
          <PlazaAndBuildings m={m} quality={q} glb={glb} />
          <LionRoad m={m} quality={q} glb={glb} />
          <PeacePark m={m} quality={q} />
          <Ankara quality={q} night={night} />
          <Lamps night={night} quality={q} />
          {q !== 'low' && <Motes night={night} />}
          {q !== 'low' && !night && <Birds />}
          <QuestVisuals />
      </group>
      {/* müze, dış model yüklendikten sonra arka planda kurulur ve hazır bekler */}
      {(glb || level !== 'out') && <group ref={museRef}><Museum m={m} level={level} /></group>}
      {glb && <Prewarm key={q} out={outRef} muse={museRef} />}   {/* kalite inerse (ışık/efekt değişir) yeniden ısıt */}
      {!walking && <Hotspots onPointClick={onPointClick} />}
      {walking && <Walker />}
      {DEBUG && <DebugCam />}
    </>
  );
}

/**
 * <AnitkabirScene /> — harita sisteminden bağımsız çalışır.
 * isActive=false iken kare döngüsü durur (GPU ve pil harcanmaz).
 */
export default function AnitkabirScene({ isActive, cameraTarget = 'overview', onPointClick, vr = false }: MonumentSceneProps) {
  const quality = useMonumentStore((s) => s.quality);
  const xr = useMonumentStore((s) => s.xr);
  const time = useMonumentStore((s) => s.timeOfDay);
  const walking = useMonumentStore((s) => s.mode === 'walk');
  const lastTap = useRef({ t: 0, x: 0, y: 0 });
  const [sunMesh, setSunMesh] = useState<THREE.Mesh | null>(null);
  const toEntrance = () => { const s = useMonumentStore.getState(); if (s.mode !== 'orbit') return; s.selectPoint(null); s.setCameraTarget('entrance'); };
  return (
    <div
      className="h-full w-full touch-none"
      onDoubleClick={toEntrance}
      onPointerUp={(e) => {                                   // dokunmatikte çift dokunma
        if (e.pointerType !== 'touch') return;
        const now = performance.now(), l = lastTap.current;
        if (now - l.t < 320 && Math.hypot(e.clientX - l.x, e.clientY - l.y) < 28) { toEntrance(); l.t = 0; } else lastTap.current = { t: now, x: e.clientX, y: e.clientY };
      }}
    >
      <Canvas
        shadows="soft"
        frameloop={isActive ? 'always' : 'never'}
        dpr={dprOlcekli(quality === 'high' ? [1, 1.75] : quality === 'medium' ? [1, 1.4] : 1)}
        gl={{ antialias: quality !== 'low', powerPreference: 'high-performance' }}
        camera={{ fov: 42, near: 1, far: 4200, position: [120, 240, 200] }}
      >
        {/* FPS düşerse kalite bir kademe iner (yüksek → orta → düşük) */}
        <Akici tier={quality} indir={() => { const s = useMonumentStore.getState(); s.setQuality(s.quality === 'high' ? 'medium' : 'low'); }} />
        <World onPointClick={onPointClick} />
        {/* huzme kaynağı: güneş yönünde uzak parlak disk (yalnızca gündüz, dışarıda) */}
        {quality !== 'low' && !xr && time !== 'gece' && <SunDisc time={time} onMesh={setSunMesh} />}
        {quality !== 'low' && !xr && (
          <EffectComposer multisampling={quality === 'high' ? 4 : 0}>
            {/* gökyüzünde hafif güneş huzmesi (gündüz, dışarıda) */}
            {sunMesh && time !== 'gece' ? <GodRays sun={sunMesh} samples={40} density={0.9} decay={0.93} weight={0.25} exposure={0.22} clampMax={1} blur /> : <></>}
            <Bloom intensity={0.2} luminanceThreshold={1.0} luminanceSmoothing={0.3} mipmapBlur />
            <Vignette offset={0.3} darkness={0.5} />
            <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
            {/* ReShade benzeri: LumaSharpen + vibrance + hafif S eğrisi (Grade.tsx) */}
            <Grade sharp={quality === 'high' ? 0.9 : 0.6} split={time === 'gece' ? 0.3 : 1} />
          </EffectComposer>
        )}
        {/* VR'da kamerayı gözlük sürer: kuş bakışı denetimi kaldırılır */}
        {!xr && <CameraRig target={cameraTarget} enabled={!walking} />}
        {vr && <VRBridge blocked={blocked} />}
      </Canvas>
    </div>
  );
}
