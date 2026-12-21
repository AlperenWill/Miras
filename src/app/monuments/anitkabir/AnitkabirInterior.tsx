/**
 * Anıtkabir iç mekânları (çizim): Şeref Holü kabuğu ve içi (v2), Atatürk ve Kurtuluş Savaşı Müzesi.
 * Ölçü ve kaynak notları: interior.ts. Müze yalnızca ziyaretçi içerideyken çizilir (dışarıda GPU harcamaz).
 */
import { useEffect, useMemo, useState } from 'react';
import * as THREE from 'three';
import { MAUSOLEUM, PODIUM_H, mausoleumColumns, type V3 } from './layout';
import { COL_Z, DOORS, EXIT_AT, FOKS, HALL, MUSE2_DOOR_Z, INNER, LIBRARY, MUSE1, MUSE2, PANORAMAS, CORR, PANO_DOOR, PANO_MAKET, PANO_WALL_T, SARCOPHAGUS, SARC_PLINTH, SARC_SIZE, SARC_STAND, SHOWCASES, VAULTS, arcOf, pierXs, torchPositions, type Level, type Panorama, type Showcase, type Vault } from './interior';
import type { Materials } from './materials';
import { PHOTOS } from './photos';
import { GENCLIGE_HITABE, ONUNCU_YIL } from './inscriptions';

const BOX = new THREE.BoxGeometry(1, 1, 1);
const CYL = new THREE.CylinderGeometry(1, 1, 1, 14);
const B = ({ p, s, m }: { p: V3; s: V3; m: THREE.Material }) => <mesh geometry={BOX} material={m} position={p} scale={s} castShadow receiveShadow />;
const _o = new THREE.Object3D();
function Inst({ geo = BOX, mat, items }: { geo?: THREE.BufferGeometry; mat: THREE.Material; items: { p: V3; s: V3; r?: number }[] }) {
  const mesh = useMemo(() => { const m = new THREE.InstancedMesh(geo, mat, items.length); items.forEach((it, i) => { _o.position.set(...it.p); _o.rotation.set(0, it.r ?? 0, 0); _o.scale.set(...it.s); _o.updateMatrix(); m.setMatrixAt(i, _o.matrix); }); m.instanceMatrix.needsUpdate = true; m.computeBoundingSphere(); m.castShadow = m.receiveShadow = true; return m; }, [geo, mat, items]);
  useEffect(() => () => { mesh.dispose(); }, [mesh]);
  return <primitive object={mesh} />;
}
/** Çapraz tonoz: w (x) × d (z) dikdörtgen bölme, tepesi `rise` m yukarıda; içi aşağı bakar */
function groinVault(w: number, d: number, rise: number, n = 14) {
  const g = new THREE.PlaneGeometry(w, d, n, n); g.rotateX(Math.PI / 2);
  const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i) / (w / 2), z = p.getZ(i) / (d / 2); p.setY(i, rise * Math.max(Math.sqrt(Math.max(0, 1 - z * z)), Math.sqrt(Math.max(0, 1 - x * x)))); }
  g.computeVertexNormals(); return g;
}
function canvasTex(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d')!); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
function rnd(seed: number) { let s = seed; return () => ((s = (s * 16807) % 2147483647) / 2147483647); }
/** yan oyuk pencerelerin x merkezleri (7 bölmede birer) */
const nicheXs = () => { const xs = pierXs(), out: number[] = []; for (let i = 1; i < xs.length - 2; i++) out.push((xs[i] + xs[i + 1]) / 2); return out; };
/** hol yan duvarının galeriye bakan dış yüzü */
const GAL_Z = HALL.pierZ + HALL.pier / 2 + 0.02;

/* =========================================================
   ŞEREF HOLÜ — dış kabuk (sütun hattında; yan cephede sütun araları pencere)
   ========================================================= */
export function HallShell({ m, glb = false }: { m: Materials; glb?: boolean }) {
  const { front, x0, x1, door, window: win } = HALL, H = MAUSOLEUM.colH, y0 = PODIUM_H, hz = COL_Z;
  const sideCols = useMemo(() => mausoleumColumns().filter((c) => Math.abs(Math.abs(c[2]) - hz) < 0.01 && c[0] > front - 1).map((c) => c[0]).sort((a, b) => a - b), [hz, front]);
  const bays = useMemo(() => { const xs = [front, ...sideCols.filter((x) => x > front + 0.8 && x < x1)], out: { a: number; b: number }[] = []; for (let i = 0; i < xs.length - 1; i++) out.push({ a: xs[i] + (i === 0 ? 0 : 0.75), b: xs[i + 1] - 0.75 }); out.push({ a: xs[xs.length - 1] + 0.75, b: x1 + 1.2 }); return out; }, [sideCols, front, x1]);
  const win3 = useMemo(() => { const para: { p: V3; s: V3 }[] = [], band: { p: V3; s: V3 }[] = [], mull: { p: V3; s: V3 }[] = [];
    for (const s of [-1, 1]) for (const b of bays) { const L = b.b - b.a, cx = (b.a + b.b) / 2, z = s * hz;
      para.push({ p: [cx, y0 + 0.6, z], s: [L, 1.2, 0.6] }); band.push({ p: [cx, y0 + 13.6, z], s: [L, 1.6, 0.6] });
      for (let k = 1; k < 3; k++) mull.push({ p: [b.a + (L * k) / 3, y0 + 7.0, z], s: [0.12, 11.6, 0.14] });
      for (const yy of [4.2, 8.6]) mull.push({ p: [cx, y0 + yy, z], s: [L, 0.12, 0.14] }); }
    return { para, band, mull }; }, [bays, hz, y0]);
  const sd = HALL.sideDoor, D = x0 - front;
  const segs = [[-hz, -sd.z - sd.w / 2], [-sd.z + sd.w / 2, -door.w / 2], [door.w / 2, sd.z - sd.w / 2], [sd.z + sd.w / 2, hz]];
  const fx = (front + x0) / 2;
  const passes = [{ z: 0, w: door.w, h: door.h }, { z: -sd.z, w: sd.w, h: sd.h }, { z: sd.z, w: sd.w, h: sd.h }];
  const lattice = useMemo(() => latticeMat(), []);
  const panels = useMemo(() => [inscriptionMat(GENCLIGE_HITABE), inscriptionMat(ONUNCU_YIL)], []);
  const gates = passes.map((p, i) => (i === 0 ? [-1, 1] : [i === 1 ? 1 : -1]).map((s) => { const leafW = i === 0 ? p.w / 2 : p.w; return <mesh key={i + '_' + s} material={lattice} position={[front + leafW / 2 + 0.55, y0 + (p.h - 0.4) / 2, p.z + s * (p.w / 2 - 0.1)]}>
    <boxGeometry args={[leafW, p.h - 0.4, 0.04]} /></mesh>; }));
  const plaques = [-1, 1].map((s, i) => { const pw = D - 1.1, ph = pw / 0.39, z = s * (sd.z + sd.w / 2 - 0.02); return <group key={'y' + s}>
    <mesh geometry={BOX} material={m.steel} position={[fx, y0 + 1.1 + ph / 2, z - s * 0.01]} scale={[pw + 0.12, ph + 0.12, 0.03]} />
    <mesh material={panels[i]} position={[fx, y0 + 1.1 + ph / 2, z - s * 0.03]} rotation-y={s < 0 ? 0 : Math.PI}><planeGeometry args={[pw, ph]} /></mesh>
  </group>; });
  // Blender modeli: duvarlar modelden; burada açık duran kafes kapı kanatları, yazıt levhaları ve camların ardındaki yan galeriler
  if (glb) return <group>{gates}{plaques}<SideGalleries m={m} /></group>;
  return (
    <group>
      {/* kalın ön duvar: ortada büyük geçit, iki yanında dar geçitler; aralarında iri payeler */}
      {segs.map(([a, b], i) => <B key={i} p={[fx, y0 + H / 2, (a + b) / 2]} s={[D, H, b - a]} m={m.ashlar} />)}
      {passes.map((p, i) => <group key={'p' + i}>
        <B p={[fx, y0 + p.h + (H - p.h) / 2, p.z]} s={[D, H - p.h, p.w]} m={m.ashlar} />
        {/* geçit tavanı: kırmızı kaset, açık renk çerçeve */}
        <mesh geometry={BOX} material={m.travertine} position={[fx, y0 + p.h - 0.04, p.z]} scale={[D - 0.2, 0.08, p.w - 0.1]} />
        <mesh geometry={BOX} material={m.redMarble} position={[fx, y0 + p.h - 0.09, p.z]} scale={[D - 0.9, 0.04, p.w - 0.8]} />
        {/* fotoğraf 9: krem mermer zemin, ortada küçük kilim motifi */}
        <mesh geometry={BOX} material={m.whiteMarble} position={[fx, y0 + 0.02, p.z]} scale={[D, 0.04, p.w]} receiveShadow />
        <mesh material={m.revakCeiling} position={[fx, y0 + 0.045, p.z]} rotation-x={-Math.PI / 2}><planeGeometry args={[Math.min(1.4, D - 1), Math.min(0.6, p.w * 0.3)]} /></mesh>
        {/* geçit ağızlarında koyu yeşil damarlı mermer pilastrlar */}
        {[-1, 1].flatMap((sz) => [front + 0.25, x0 - 0.25].map((px) => <mesh key={sz + '_' + px} geometry={BOX} material={m.verde} position={[px, y0 + p.h / 2, p.z + sz * (p.w / 2 - 0.02)]} scale={[0.5, p.h, 0.05]} />))}
        {/* dış uçta açık duran siyah demir kafes kapı kanatları (halka desenli, cam yok): duvarlara katlanmış */}
        {gates[i]}
      </group>)}
      {/* yazılar (fotoğraf 9-10): yan geçitlerin dış duvarında, traverten içine gömülü gri metal kabartma levha */}
      {plaques}
      {/* yan cephe: sütun araları korkuluk + bronz kayıtlı yüksek pencere + üst kuşak (sütunla hol arasında koridor YOK) */}
      <Inst mat={m.travertineLight} items={win3.para} /><Inst mat={m.travertineLight} items={win3.band} />
      <Inst mat={m.bronze} items={win3.mull} />
      <SideGalleries m={m} />
      {/* arka duvar: ortada Ankara Kalesi'ne bakan büyük pencere */}
      {[-1, 1].map((s) => <B key={'a' + s} p={[x1 + 0.6, y0 + H / 2, s * (win.halfW + (hz - win.halfW) / 2)]} s={[1.2, H, hz - win.halfW]} m={m.travertineLight} />)}
      <B p={[x1 + 0.6, y0 + win.y0 / 2, 0]} s={[1.2, win.y0, win.halfW * 2]} m={m.travertineLight} />
      <B p={[x1 + 0.6, y0 + win.y1 + (H - win.y1) / 2, 0]} s={[1.2, H - win.y1, win.halfW * 2]} m={m.travertineLight} />
    </group>
  );
}

/** Holün iki yanındaki galeri: dış pencerelerle oyuk pencereler arasındaki gerçek mekân. Camlar boş olduğundan içeriden dışarısı,
 *  dışarıdan içerisi bu mekânın içinden görünür. Yürünmez; döşeme, tavan, hol duvarının arka yüzü (oyuklar açık) ve uç duvar. */
function SideGalleries({ m }: { m: Materials }) {
  const items = useMemo(() => {
    const { x0, x1, floorY: y, sideNiche: sn } = HALL, zo = COL_Z - 0.5, top = 13.3, cx = (x0 + x1) / 2, L = x1 - x0, nTop = sn.y0 + sn.h;
    const wall: { p: V3; s: V3 }[] = [], floor: { p: V3; s: V3 }[] = [], ceil: { p: V3; s: V3 }[] = [];
    for (const s of [-1, 1]) {
      const zc = (s * (GAL_Z + zo)) / 2, D = zo - GAL_Z, z = s * GAL_Z, strip = (a: number, b: number, ya: number, yb: number) => wall.push({ p: [(a + b) / 2, y + (ya + yb) / 2, z], s: [b - a, yb - ya, 0.04] });
      floor.push({ p: [cx, y + 0.01, zc], s: [L, 0.04, D] }); ceil.push({ p: [cx, y + top, zc], s: [L, 0.1, D] });
      strip(x0, x1, nTop, top); strip(x0, x1, 0, sn.y0);
      let from = x0; for (const x of nicheXs()) { strip(from, x - sn.w / 2, sn.y0, nTop); from = x + sn.w / 2; } strip(from, x1, sn.y0, nTop);
      wall.push({ p: [x0 + 0.03, y + top / 2, zc], s: [0.06, top, D] });
    }
    return { wall, floor, ceil };
  }, []);
  return <group><Inst mat={m.travertineLight} items={items.wall} /><Inst mat={m.whiteMarble} items={items.floor} /><Inst mat={m.travertineLight} items={items.ceil} /></group>;
}

/* =========================================================
   ŞEREF HOLÜ — iç
   ========================================================= */
export function HallInterior({ m, night, glb = false }: { m: Materials; night: boolean; lite: boolean; glb?: boolean }) {
  // fotoğraf 2 birebir: tek nefli hol — mavimsi gri ince damarlı mermer duvarlar, yerden az yukarıda oyuk ışıklı pencereler ve aralarında
  // siyah meşaleler, kırmızı-beyaz çizgili tavan (ortaya yakın iki renkli şerit), cilalı kırmızı mermer zemin, arkada dar beyaz çerçeveli
  // nişte kemerli kafesli pencere, dibinde küçük lahit, önünde pahlı beyaz kaide ve halka
  const { x0, x1, nave, pierZ, pier, floorY, ceilY, niche, window: win, door, sideNiche: sn } = HALL, len = x1 - x0, cx = (x0 + x1) / 2;
  const wz = pierZ - pier / 2;                                       // yan duvarın iç yüzü
  const H = ceilY - floorY, nTop = sn.y0 + sn.h;
  const items = useMemo(() => {
    const nx = nicheXs(), jd = GAL_Z + 0.02 - wz;   // çerçeve, duvar kalınlığını galeriye kadar kaplar
    const lower: { p: V3; s: V3 }[] = [], sill: { p: V3; s: V3 }[] = [], jamb: { p: V3; s: V3 }[] = [];
    const tStem: { p: V3; s: V3 }[] = [], tFoot: { p: V3; s: V3 }[] = [], tFlame: { p: V3; s: V3 }[] = [], tCup: { p: V3; s: V3 }[] = [];
    for (const s of [-1, 1]) {
      let from = x0;
      for (const x of nx) { const a = x - sn.w / 2, b = x + sn.w / 2;
        lower.push({ p: [(from + a) / 2, floorY + nTop / 2, s * pierZ], s: [a - from, nTop, pier] }); from = b;
        sill.push({ p: [x, floorY + sn.y0 / 2, s * pierZ], s: [sn.w, sn.y0, pier] });
        for (const e of [a, b]) jamb.push({ p: [e + (e === a ? 0.03 : -0.03), floorY + sn.y0 + sn.h / 2, s * (wz + jd / 2)], s: [0.06, sn.h, jd] });
        for (const yy of [nTop - 0.03, sn.y0 + 0.03]) jamb.push({ p: [x, floorY + yy, s * (wz + jd / 2)], s: [sn.w, 0.06, jd] });
      }
      lower.push({ p: [(from + x1) / 2, floorY + nTop / 2, s * pierZ], s: [x1 - from, nTop, pier] });
    }
    for (const t of torchPositions()) { const s = Math.sign(t[2]), z = s * (wz - 0.3);
      tFoot.push({ p: [t[0], floorY + 0.05, z], s: [0.16, 0.1, 0.16] });
      tStem.push({ p: [t[0], floorY + 1.3, z], s: [0.045, 2.5, 0.045] });
      tCup.push({ p: [t[0], floorY + 2.6, z], s: [1, 1, 1] });
      tFlame.push({ p: [t[0], floorY + 2.95, z], s: [0.2, 0.5, 0.2] }); }
    return { lower, sill, jamb, tStem, tFoot, tCup, tFlame };
  }, [x0, x1, floorY, wz, pierZ, pier, sn, nTop]);
  const arch = useMemo(() => windowArch(), []), grille = useMemo(() => windowGrille(), []);
  const flameMat = useMemo(() => new THREE.MeshBasicMaterial({ color: '#ffb347' }), []);
  const cup = useMemo(() => new THREE.LatheGeometry([[0, -0.12], [0.04, -0.12], [0.06, 0], [0.3, 0.16], [0.46, 0.26], [0.47, 0.29], [0.44, 0.29], [0.28, 0.2], [0, 0.14]].map(([x, y]) => new THREE.Vector2(x, y)), 20), []);
  // pahlı beyaz kaide: üst yüzü yanlardan ve önden içeri çekik
  const plinth = useMemo(() => { const g = new THREE.BoxGeometry(SARC_PLINTH.len, SARC_PLINTH.h, SARC_PLINTH.halfW * 2); const p = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) if (p.getY(i) > 0) { p.setZ(i, p.getZ(i) * 0.77); if (p.getX(i) < 0) p.setX(i, p.getX(i) + 1.2); }
    g.computeVertexNormals(); return g; }, []);
  useEffect(() => () => { arch.dispose(); grille.alphaMap?.dispose(); grille.dispose(); cup.dispose(); plinth.dispose(); flameMat.dispose(); }, [arch, grille, cup, plinth, flameMat]);
  const nx0 = x1 - niche.depth;                                       // nişin ağzı (arka duvarın hol yüzü)
  const fr = 0.45;                                                    // niş ağzındaki düz beyaz çerçeve
  // Blender modeli (BlenderModel.tsx) yüklenene ya da yüklenemezse gösterilen kod kabuğu
  const codeShell = (
    <group>
      {/* zemin: haç motifli cilalı kırmızı mermer */}
      <mesh geometry={BOX} material={m.hallFloor} position={[cx, floorY + 0.02, 0]} scale={[len, 0.04, pierZ * 2]} receiveShadow />
      {/* giriş duvarı (iç yüz): üç kapı açıklığı boş */}
      {(() => { const sd = HALL.sideDoor; return [[-wz, -sd.z - sd.w / 2], [-sd.z + sd.w / 2, -door.w / 2], [door.w / 2, sd.z - sd.w / 2], [sd.z + sd.w / 2, wz]] as const; })().map(([a, b], i) => <B key={'fw' + i} p={[x0 + 0.03, floorY + H / 2, (a + b) / 2]} s={[0.06, H, b - a]} m={m.tiger} />)}
      {[[0, door.w, door.h], [-HALL.sideDoor.z, HALL.sideDoor.w, HALL.sideDoor.h], [HALL.sideDoor.z, HALL.sideDoor.w, HALL.sideDoor.h]].map(([z, w, h], i) => <B key={'fl' + i} p={[x0 + 0.03, floorY + h + (H - h) / 2, z]} s={[0.06, H - h, w]} m={m.tiger} />)}
      {/* yan duvarlar: üst kısım tek parça, altta oyuk pencereler arasında mermer */}
      {[-1, 1].map((s) => <B key={'sw' + s} p={[cx, floorY + nTop + (H - nTop) / 2, s * pierZ]} s={[len, H - nTop, pier]} m={m.tiger} />)}
      <Inst mat={m.tiger} items={items.lower} /><Inst mat={m.tiger} items={items.sill} />
      {/* tavan: düz, kırmızı-beyaz enine çizgiler; ortaya yakın iki renkli şerit */}
      <mesh geometry={BOX} material={m.mosaic} position={[cx, ceilY + 0.05, 0]} scale={[len, 0.1, nave * 2 + pier]} />
      {/* arka duvar: nişin iki yanı ve üstü siyah mermer */}
      {[-1, 1].map((s) => <B key={'bw' + s} p={[x1 - niche.depth / 2, floorY + H / 2, s * (niche.halfW + (wz - niche.halfW) / 2)]} s={[niche.depth, H, wz - niche.halfW]} m={m.tiger} />)}
      <B p={[x1 - niche.depth / 2, floorY + niche.h + (H - niche.h) / 2, 0]} s={[niche.depth, H - niche.h, niche.halfW * 2]} m={m.tiger} />
      {/* niş ağzında düz beyaz çerçeve */}
      {[-1, 1].map((s) => <B key={'nf' + s} p={[nx0 - 0.02, floorY + (niche.h + fr) / 2, s * (niche.halfW + fr / 2)]} s={[0.05, niche.h + fr, fr]} m={m.tombWhite} />)}
      <B p={[nx0 - 0.02, floorY + niche.h + fr / 2, 0]} s={[0.05, fr, niche.halfW * 2 + fr * 2]} m={m.tombWhite} />
      {/* niş içi beyaz */}
      {[-1, 1].map((s) => <B key={'n' + s} p={[x1 - niche.depth / 2, floorY + niche.h / 2, s * (niche.halfW - 0.03)]} s={[niche.depth, niche.h, 0.06]} m={m.tombWhite} />)}
      <B p={[x1 - niche.depth / 2, floorY + niche.h - 0.03, 0]} s={[niche.depth, 0.06, niche.halfW * 2]} m={m.tombWhite} />
      {[-1, 1].map((s) => <B key={'nw' + s} p={[x1 - 0.03, floorY + niche.h / 2, s * (win.halfW + (niche.halfW - win.halfW) / 2)]} s={[0.06, niche.h, niche.halfW - win.halfW]} m={m.tombWhite} />)}
      <B p={[x1 - 0.03, floorY + win.y0 / 2, 0]} s={[0.06, win.y0, win.halfW * 2]} m={m.tombWhite} />
      <B p={[x1 - 0.03, floorY + win.y1 + (niche.h - win.y1) / 2, 0]} s={[0.06, niche.h - win.y1, win.halfW * 2]} m={m.tombWhite} />
    </group>
  );
  return (
    <group>
      {!glb && codeShell}
      {[[0, door.w], [-HALL.sideDoor.z, HALL.sideDoor.w], [HALL.sideDoor.z, HALL.sideDoor.w]].map(([z, w], i) => <group key={'r' + i} position={[x0 + 1.9, floorY + 0.045, z]}>
        <mesh geometry={BOX} material={m.dark} scale={[3.2, 0.01, w + 1.2]} /><mesh geometry={BOX} material={m.redMarble} position={[0, 0.006, 0]} scale={[2.7, 0.01, w + 0.7]} />
      </group>)}
      {/* oyuk çerçevesi kodda: pişirilmiş modelin ince yüzlerindeki ışık haritası lekelerini örter */}
      <Inst mat={m.tombWhite} items={items.jamb} />
      {/* siyah meşaleler: ince gövde, geniş sığ huni çanak */}
      <Inst geo={CYL} mat={m.ironBlack} items={items.tFoot} /><Inst geo={CYL} mat={m.ironBlack} items={items.tStem} /><Inst geo={cup} mat={m.ironBlack} items={items.tCup} />
      {night && <Inst geo={CYL} mat={flameMat} items={items.tFlame} />}
      {/* kemerli pencere: kalın beyaz kemer çerçevesi ve mavi-yeşil halkalı kafes; cam yok, aralıklardan gerçek dışarısı görünür */}
      <mesh material={grille} position={[x1 + 0.12, floorY + (win.y0 + win.y1) / 2, 0]} rotation-y={-Math.PI / 2}><planeGeometry args={[win.halfW * 2, win.y1 - win.y0]} /></mesh>
      {!glb && <mesh geometry={arch} material={m.tombWhite} position={[x1, floorY + (win.y0 + win.y1) / 2, 0]} rotation-y={-Math.PI / 2} castShadow receiveShadow />}
      {/* fotoğraf 2: pahlı geniş beyaz kaide, üstünde yüksek beyaz sehpa ve iri kırmızı mermer lahit; önünde kapıya dönük çelenk */}
      <Sarcophagus m={m} floorY={floorY} plinth={plinth} x1={x1} />
      <spotLight position={[SARCOPHAGUS[0] - 6, floorY + 10, 0]} target-position={[SARCOPHAGUS[0], floorY + 2, 0]} color="#fff0d8" intensity={night ? 1400 : 650} angle={0.42} penumbra={0.9} distance={24} decay={2} />
      <hemisphereLight args={['#eef2fa', '#7d7f86', night ? 0.5 : 0.7]} position={[cx, floorY + 6, 0]} />

    </group>
  );
}
/** Sembolik lahit grubu: kaide → sehpa → lahit (taban silmesi, gövde, taşan kapak) ve defne çelengi */
function Sarcophagus({ m, floorY, plinth, x1 }: { m: Materials; floorY: number; plinth: THREE.BufferGeometry; x1: number }) {
  const [L, H, W] = SARC_SIZE, sx = SARCOPHAGUS[0], y0 = floorY + SARC_PLINTH.h, y1 = y0 + SARC_STAND.h;
  // üst taş alttakinin üst yüzünü tamamen kaplar: tabanı kaidenin üst kenarlarına oturur, yanları ve önü eğimle lahde yükselir (tek kütle)
  const BOT_L = SARC_PLINTH.len - 1.2, BOT_HW = SARC_PLINTH.halfW * 0.77, TOP_L = SARC_STAND.len - 1.2, TOP_HW = SARC_STAND.halfW * 0.77;
  const stand = useMemo(() => { const g = new THREE.BoxGeometry(BOT_L, SARC_STAND.h, BOT_HW * 2); const p = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) if (p.getY(i) > 0) { p.setZ(i, p.getZ(i) * TOP_HW / BOT_HW); if (p.getX(i) < 0) p.setX(i, BOT_L / 2 - TOP_L); }
    g.computeVertexNormals(); return g; }, []);
  // defne çelengi: halka üzerinde iki sıra yaprak, altta kurdele
  const wreath = useMemo(() => {
    const leaf = new THREE.SphereGeometry(1, 8, 6), items: { p: V3; s: V3; r?: number }[] = [], R = 0.62;
    for (let i = 0; i < 44; i++) { const a = (i / 44) * Math.PI * 2, rr = R + (i % 2 ? 0.07 : -0.07);
      items.push({ p: [Math.cos(a) * rr, 0.03 + (i % 3) * 0.015, Math.sin(a) * rr], s: [0.16, 0.045, 0.07], r: -a + (i % 2 ? 0.5 : -0.5) }); }
    return { leaf, items, R };
  }, []);
  const leafMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#5f6b34', roughness: 0.55, metalness: 0.35 }), []);
  const ribbon = useMemo(() => new THREE.MeshStandardMaterial({ color: '#b3122a', roughness: 0.7 }), []);
  useEffect(() => () => { stand.dispose(); wreath.leaf.dispose(); leafMat.dispose(); ribbon.dispose(); }, [stand, wreath, leafMat, ribbon]);
  const wx = x1 - (BOT_L + TOP_L) / 2;   // eğik ön yüzün ortası
  return <group>
    <mesh geometry={plinth} material={m.whiteMarble} position={[x1 - SARC_PLINTH.len / 2, floorY + SARC_PLINTH.h / 2, 0]} receiveShadow castShadow />
    <mesh geometry={stand} material={m.whiteMarble} position={[x1 - BOT_L / 2, y0 + SARC_STAND.h / 2, 0]} receiveShadow castShadow />
    <B p={[sx, y1 + 0.07, 0]} s={[L + 0.2, 0.14, W + 0.2]} m={m.redMarble} />
    <B p={[sx, y1 + H / 2, 0]} s={[L, H - 0.2, W]} m={m.redMarble} />
    <B p={[sx, y1 + H - 0.08, 0]} s={[L + 0.26, 0.16, W + 0.26]} m={m.redMarble} />
    {/* çelenk kaidenin üstünde yatay durur, kapıya doğru hafifçe kalkık */}
    <group position={[wx, y0 + SARC_STAND.h / 2 + 0.05, 0]} rotation-z={Math.atan2(SARC_STAND.h, BOT_L - TOP_L)}>
      <mesh material={leafMat} rotation-x={-Math.PI / 2}><torusGeometry args={[wreath.R, 0.07, 8, 40]} /></mesh>
      <Inst geo={wreath.leaf} mat={leafMat} items={wreath.items} />
      <mesh material={ribbon} position={[-wreath.R + 0.02, 0.05, 0]} scale={[0.22, 0.05, 0.4]} geometry={BOX} />
    </group>
  </group>;
}
/** Arka pencerenin kafesi: halka + baklava deseni; aralıklar tam saydam */
function windowGrille() {
  const { halfW: hw, y0, y1 } = HALL.window;
  const t = canvasTex(256, 256, (g) => { g.fillStyle = '#000'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#fff'; g.lineWidth = 11;
    for (const [x, y] of [[128, 128], [0, 0], [256, 0], [0, 256], [256, 256]]) { g.beginPath(); g.arc(x, y, 96, 0, 7); g.stroke(); }
    g.beginPath(); g.moveTo(128, 30); g.lineTo(226, 128); g.lineTo(128, 226); g.lineTo(30, 128); g.closePath(); g.stroke(); });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set((hw * 2) / 0.6, (y1 - y0) / 0.6); t.colorSpace = THREE.NoColorSpace;
  return new THREE.MeshStandardMaterial({ color: '#7fb5b5', roughness: 0.5, metalness: 0.1, emissive: '#3d7a7c', emissiveIntensity: 0.5, alphaMap: t, alphaTest: 0.5, side: THREE.DoubleSide });
}
/** Arka pencerenin kemer çerçevesi: gerçek kalınlıkta (ExtrudeGeometry); cam yok */
function windowArch() {
  const { halfW: hw, y0, y1 } = HALL.window, Hh = y1 - y0, t = 0.3, r = hw - t;
  const outer = new THREE.Shape(); outer.moveTo(-hw, -Hh / 2); outer.lineTo(hw, -Hh / 2); outer.lineTo(hw, Hh / 2); outer.lineTo(-hw, Hh / 2); outer.closePath();
  const hole = new THREE.Path(); const top = Hh / 2 - t - r;
  hole.moveTo(-r, -Hh / 2 + 0.12); hole.lineTo(r, -Hh / 2 + 0.12); hole.lineTo(r, top); hole.absarc(0, top, r, 0, Math.PI, false); hole.lineTo(-r, -Hh / 2 + 0.12);
  outer.holes.push(hole);
  const arch = new THREE.ExtrudeGeometry(outer, { depth: 0.42, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.04, bevelSegments: 2, curveSegments: 28 });
  arch.translate(0, 0, 0.02);
  return arch;
}

/* =========================================================
   MÜZE
   ========================================================= */
/** Bronz çift kanatlı kapı dokusu: her kanatta dört gömme pano (pahlı kenar ışığı/gölgesi), çivi sıraları, halka tokmaklar */
let doorTexCache: THREE.CanvasTexture | null = null;
function doorTex() {
  if (doorTexCache) return doorTexCache;
  doorTexCache = canvasTex(512, 768, (g) => {
    const bg = g.createLinearGradient(0, 0, 512, 768); bg.addColorStop(0, '#8a6a3a'); bg.addColorStop(0.5, '#6e5230'); bg.addColorStop(1, '#5a4226');
    g.fillStyle = bg; g.fillRect(0, 0, 512, 768);
    for (let i = 0; i < 2500; i++) { g.fillStyle = `rgba(${Math.random() < 0.5 ? '40,28,14' : '190,150,90'},${Math.random() * 0.12})`; g.fillRect(Math.random() * 512, Math.random() * 768, 2, 2); }
    for (const lx of [0, 256]) {
      for (let r = 0; r < 4; r++) {
        const x = lx + 34, y = 34 + r * 178, w = 188, h = r === 1 ? 150 : 150;
        g.fillStyle = 'rgba(30,20,10,.35)'; g.fillRect(x, y, w, h);
        g.fillStyle = 'rgba(230,190,120,.35)'; g.fillRect(x, y + h - 6, w, 6); g.fillRect(x + w - 6, y, 6, h);   // alt-sağ pah: ışık
        g.fillStyle = 'rgba(20,12,4,.55)'; g.fillRect(x, y, w, 6); g.fillRect(x, y, 6, h);                    // üst-sol pah: gölge
        g.strokeStyle = 'rgba(210,170,100,.5)'; g.lineWidth = 3; g.strokeRect(x + 26, y + 26, w - 52, h - 52);
        g.fillStyle = 'rgba(235,200,130,.8)'; for (let k = 0; k < 4; k++) { g.beginPath(); g.arc(x + 14 + (k % 2) * (w - 28), y + 14 + (k >> 1) * (h - 28), 5, 0, 7); g.fill(); }
      }
    }
    g.fillStyle = '#2a1d0e'; g.fillRect(253, 0, 6, 768);                                    // kanat arası
    for (const hx of [226, 286]) { g.strokeStyle = '#e2bf78'; g.lineWidth = 8; g.beginPath(); g.arc(hx, 400, 22, 0, 7); g.stroke(); g.fillStyle = '#c9a25a'; g.beginPath(); g.arc(hx, 378, 10, 0, 7); g.fill(); }
  });
  return doorTexCache;
}
/** Traverten kasalı bronz kapı (w × h); yüzü +z yönüne bakar */
function BronzeDoor({ w, h, m }: { w: number; h: number; m: Materials }) {
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ map: doorTex(), metalness: 0.55, roughness: 0.42, color: '#ffffff' }), []);
  useEffect(() => () => mat.dispose(), [mat]);
  const f = 0.32;
  return <group>
    <mesh geometry={BOX} material={mat} position={[0, h / 2, 0.04]} scale={[w, h, 0.08]} castShadow receiveShadow />
    {[-1, 1].map((s) => <mesh key={s} geometry={BOX} material={m.travertine} position={[s * (w / 2 + f / 2), (h + f) / 2, 0.12]} scale={[f, h + f, 0.24]} castShadow receiveShadow />)}
    <mesh geometry={BOX} material={m.travertine} position={[0, h + f / 2, 0.12]} scale={[w + 2 * f, f, 0.24]} castShadow receiveShadow />
    <mesh geometry={BOX} material={m.travertine} position={[0, h + f + 0.06, 0.16]} scale={[w + 2 * f + 0.3, 0.12, 0.32]} castShadow receiveShadow />
  </group>;
}
/** Misak-ı Millî Kulesi'ndeki müze kapısı (dışarıdan görünür): kule duvarına oturan bronz kapı, üstünde duvara kazınmış altın yazı */
export function MuseumDoor({ m }: { m: Materials }) {
  const d = DOORS[0];
  const tex = useMemo(() => canvasTex(1024, 128, (g) => { g.clearRect(0, 0, 1024, 128); g.font = 'bold 50px serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillStyle = 'rgba(40,28,10,.6)'; g.fillText('ATATÜRK VE KURTULUŞ SAVAŞI MÜZESİ', 514, 68); g.fillStyle = '#e8c977'; g.fillText('ATATÜRK VE KURTULUŞ SAVAŞI MÜZESİ', 512, 66); }), []);
  useEffect(() => () => tex.dispose(), [tex]);
  // kapı kulenin meydana bakan duvarına (z = d.at + 0.6) yaslanır, yüzü meydana (-z) döner
  return <>
    {/* müzenin çıkışı: Müdafaa-i Hukuk Kulesi, yüzü meydana (+z) */}
    <group position={[EXIT_AT[0], 0.14, EXIT_AT[1]]}><BronzeDoor w={2.6} h={3.8} m={m} /></group>
    <group position={[d.at[0], 0.14, d.at[1] + 0.6]} rotation-y={Math.PI}>
      <BronzeDoor w={2.6} h={3.8} m={m} />
      <mesh position={[0, 5.05, 0.03]}><planeGeometry args={[5.6, 0.7]} /><meshStandardMaterial map={tex} transparent metalness={0.6} roughness={0.35} polygonOffset polygonOffsetFactor={-2} /></mesh>
    </group>
  </>;
}
/** Oda kabuğu: içten görünen kutu */
function Room({ x0, x1, z0, z1, y, h, wall, floor, ceil }: { x0: number; x1: number; z0: number; z1: number; y: number; h: number; wall: THREE.Material; floor: THREE.Material; ceil: THREE.Material }) {
  const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, w = x1 - x0, d = z1 - z0;
  return <group>
    <mesh geometry={BOX} material={floor} position={[cx, y - 0.05, cz]} scale={[w, 0.1, d]} receiveShadow />
    <mesh geometry={BOX} material={ceil} position={[cx, y + h + 0.05, cz]} scale={[w, 0.1, d]} />
    {[[cx, z0 - 0.15, w, 0.3], [cx, z1 + 0.15, w, 0.3]].map(([x, z, a, b], i) => <mesh key={i} geometry={BOX} material={wall} position={[x, y + h / 2, z]} scale={[a, h, b]} receiveShadow />)}
    {[[x0 - 0.15, cz], [x1 + 0.15, cz]].map(([x, z], i) => <mesh key={'x' + i} geometry={BOX} material={wall} position={[x, y + h / 2, z]} scale={[0.3, h, d]} receiveShadow />)}
  </group>;
}
/** Müze içi kapı: girişteki bronz kapının aynısı, üstünde yazı levhası */
function DoorSign({ at, facing, label, y, m }: { at: [number, number]; facing: number; label: string; y: number; m: Materials }) {
  const tex = useMemo(() => canvasTex(512, 96, (g) => { g.fillStyle = '#1f1b17'; g.fillRect(0, 0, 512, 96); g.fillStyle = '#f2e6c8'; g.font = 'bold 40px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(label, 256, 50); }), [label]);
  useEffect(() => () => tex.dispose(), [tex]);
  return <group position={[at[0], y, at[1]]} rotation-y={facing}>
    <group position={[0, 0, -0.12]}><BronzeDoor w={2.2} h={3.2} m={m} /></group>
    <mesh position={[0, 4.0, 0.14]}><planeGeometry args={[2.6, 0.5]} /><meshBasicMaterial map={tex} toneMapped={false} /></mesh>
  </group>;
}

/* ---------- panorama bölümü: koridor ve üç yarım daire oda ---------- */
/** Koridor kapılarının üstündeki numaralı başlık ve yanındaki tanıtım panosu */
function panoSign(n: number, p: Panorama) {
  return canvasTex(1024, 160, (g) => { g.fillStyle = '#7a1d1d'; g.fillRect(0, 0, 1024, 160); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = 'bold 54px serif'; g.fillText(`${n}. ${p.title}`, 512, 84, 980); });
}
function panoIntro(p: Panorama) {
  return canvasTex(640, 640, (g) => { g.fillStyle = '#efe7d4'; g.fillRect(0, 0, 640, 640); g.fillStyle = '#7a1d1d'; g.fillRect(0, 0, 640, 14); g.fillStyle = '#2b241d';
    g.font = 'bold 42px serif'; const y = wrap(g, p.title, 40, 84, 560, 50, 200); g.font = '30px sans-serif'; wrap(g, p.text, 40, y + 66, 560, 42, 600); });
}
/** Girişten kitaplığa düz koridor: iki yanda düz duvarlar, oda kapıları, alçak aydınlık tavan ve kırmızı yol halısı */
function PanoCorridor({ m }: { m: Materials }) {
  const y = MUSE2.y, h = 5, xa = INNER.x0 - 0.3, xb = LIBRARY.x0, L = xb - xa, cx = (xa + xb) / 2, D = PANO_DOOR, T = PANO_WALL_T;
  const wood = useMemo(() => new THREE.MeshStandardMaterial({ color: '#5a3d28', roughness: 0.55 }), []);
  const carpet = useMemo(() => new THREE.MeshStandardMaterial({ color: '#7d1a22', roughness: 0.95 }), []);
  const glow = useMemo(() => new THREE.MeshStandardMaterial({ color: '#fff7e8', emissive: '#fff1d6', emissiveIntensity: 1.1 }), []);
  const roof = useMemo(() => new THREE.MeshBasicMaterial({ color: '#8f8472' }), []);   // tavana ışık alttan vurmaz: sabit açık ton
  const signs = useMemo(() => PANORAMAS.map((p, i) => ({ head: panoSign(i + 1, p), intro: panoIntro(p) })), []);
  useEffect(() => () => { wood.dispose(); carpet.dispose(); glow.dispose(); roof.dispose(); signs.forEach((s) => { s.head.dispose(); s.intro.dispose(); }); }, [wood, carpet, glow, roof, signs]);
  const { wall, base } = useMemo(() => {
    const wall: { p: V3; s: V3 }[] = [], base: { p: V3; s: V3 }[] = [];
    for (const s of [-1, 1]) {
      const z = s * CORR, H = MUSE2.h; let from = xa;   // duvar odanın tavanına kadar çıkar: odadan bakınca üstü açık kalmasın
      const put = (a: number, b: number) => { wall.push({ p: [(a + b) / 2, y + H / 2, z], s: [b - a, H, T] }); base.push({ p: [(a + b) / 2, y + 0.5, z], s: [b - a, 1, T + 0.06] }); };
      for (const p of PANORAMAS.filter((q) => Math.sign(q.c[1]) === s)) { put(from, p.c[0] - D.w / 2); wall.push({ p: [p.c[0], y + (D.h + H) / 2, z], s: [D.w, H - D.h, T] }); from = p.c[0] + D.w / 2; }
      put(from, xb);
    }
    return { wall, base };
  }, [xa, xb, y, D, T]);
  return <group>
    <Inst mat={m.plaster} items={wall} /><Inst mat={wood} items={base} />
    <mesh geometry={BOX} material={roof} position={[cx, y + h + 0.05, 0]} scale={[L, 0.1, CORR * 2 - T]} />
    <mesh geometry={BOX} material={m.plaster} position={[xa + 0.1, y + (h + MUSE2.h) / 2, 0]} scale={[0.6, MUSE2.h - h, CORR * 2]} />
    {Array.from({ length: 8 }, (_, i) => <mesh key={i} geometry={BOX} material={glow} position={[xa + (L * (i + 0.5)) / 8, y + h - 0.02, 0]} scale={[3, 0.04, 0.7]} />)}
    <mesh geometry={BOX} material={carpet} position={[cx, y + 0.015, 0]} scale={[L, 0.03, 2.6]} receiveShadow />
    {PANORAMAS.map((p, i) => { const s = Math.cos(p.theta); return <group key={p.id} position={[p.c[0], y, p.c[1]]} rotation-y={s > 0 ? Math.PI : 0}>
      {/* yerel +z koridora bakar: ahşap kasa, üstte başlık, yanda tanıtım panosu; oda halısı eşikten içeri girer */}
      {[-1, 1].map((e) => <mesh key={e} geometry={BOX} material={wood} position={[e * (D.w / 2 - 0.02), D.h / 2, 0]} scale={[0.24, D.h, T + 0.16]} />)}
      <mesh geometry={BOX} material={wood} position={[0, D.h, 0]} scale={[D.w + 0.2, 0.24, T + 0.16]} />
      <mesh position={[0, D.h + 0.56, T / 2 + 0.03]}><planeGeometry args={[4.4, 0.69]} /><meshBasicMaterial map={signs[i].head} toneMapped={false} /></mesh>
      <mesh geometry={BOX} material={wood} position={[D.w / 2 + 1.7, 2.1, T / 2 + 0.03]} scale={[2, 2, 0.05]} />
      <mesh position={[D.w / 2 + 1.7, 2.1, T / 2 + 0.065]}><planeGeometry args={[1.86, 1.86]} /><meshStandardMaterial map={signs[i].intro} roughness={0.85} emissive="#ffffff" emissiveMap={signs[i].intro} emissiveIntensity={0.25} /></mesh>
      <mesh geometry={BOX} material={carpet} position={[0, 0.012, 0]} scale={[D.w - 0.2, 0.024, CORR * 2 - 2.6]} />
    </group>; })}
  </group>;
}
/** maketin toprağı: seyir alanının kenarından resme doğru yükselir */
const maketY = (t: number) => 0.12 + Math.max(0, t) ** 1.5 * 1.05;
function PanoramaRoom({ p, m }: { p: Panorama; m: Materials }) {
  const a = arcOf(p), y = MUSE2.y, R = p.r, ri = R - PANO_MAKET, TOP = p.h + 0.1;
  const blank = useMemo(() => canvasTex(4, 4, (g) => { g.fillStyle = '#8d8778'; g.fillRect(0, 0, 4, 4); }), []);
  const [img, setImg] = useState<THREE.Texture | null>(null);
  useEffect(() => {   // gerçek panoramanın fotoğraflarından birleştirilmiş tek resim (Commons, Ray Swi-hymn, CC BY-SA 2.0)
    let live = true, t: THREE.Texture | null = null;
    new THREE.TextureLoader().load(`${import.meta.env.BASE_URL}foto/anitkabir/pano/${p.id}.jpg`, (x) => { if (!live) { x.dispose(); return; }
      x.colorSpace = THREE.SRGBColorSpace; x.anisotropy = 8; x.wrapS = THREE.RepeatWrapping; x.repeat.x = -1; t = x; setImg(x); });   // içten bakılınca ayna olmasın
    return () => { live = false; t?.dispose(); };
  }, [p.id]);
  const tex = img ?? blank;
  const geo = useMemo(() => {
    const paint = new THREE.CylinderGeometry(R, R, p.h, 72, 1, true, p.theta - a / 2, a);
    const half = (r0: number, r1: number) => { const g = r0 > 0 ? new THREE.RingGeometry(r0, r1, 72, 1, 0, Math.PI) : new THREE.CircleGeometry(r1, 72, 0, Math.PI); g.rotateX(Math.PI / 2); if (p.theta) g.rotateY(Math.PI); return g; };   // yarım daire, odanın içine doğru; yüzü aşağı
    const floor = half(0, ri + 0.1); floor.scale(1, 1, 1);
    const ceil = half(0, R), cove = half(R - 0.75, R - 0.45);
    // maket: ızgara halka, engebeli; köşe rengi toprak tonları
    const r = rnd(p.id.length * 31 + 5), nA = 90, nR = 8, pos: number[] = [], col: number[] = [], idx: number[] = [], c = new THREE.Color();
    for (let i = 0; i <= nA; i++) for (let k = 0; k <= nR; k++) { const th = p.theta - a / 2 + (a * i) / nA, t = k / nR, d = ri + PANO_MAKET * t;
      pos.push(Math.sin(th) * d, maketY(t) + (k ? (r() - 0.5) * 0.2 : 0), Math.cos(th) * d); c.set(p.id === 'canakkale' ? '#5d4a35' : '#7d6c4b').offsetHSL(0, 0, (r() - 0.5) * 0.1); col.push(c.r, c.g, c.b);
      if (i < nA && k < nR) { const q = i * (nR + 1) + k; idx.push(q, q + 1, q + nR + 1, q + 1, q + nR + 2, q + nR + 1); } }
    const maket = new THREE.BufferGeometry(); maket.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); maket.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); maket.setIndex(idx); maket.computeVertexNormals();
    const curb = new THREE.CylinderGeometry(ri, ri, 0.36, 72, 1, true, p.theta - a / 2, a);
    const rail = new THREE.TorusGeometry(ri - 0.05, 0.035, 8, 72, a); rail.rotateX(Math.PI / 2); rail.rotateY(p.theta + a / 2 - Math.PI / 2);
    return { paint, floor, ceil, cove, maket, curb, rail, rock: new THREE.IcosahedronGeometry(1, 0), bag: new THREE.SphereGeometry(1, 10, 6) };
  }, [p, a, R, ri]);
  const props = useMemo(() => {   // makette siper eşyası (temsilî): kaya, kum torbası, kütük, sandık, kazık; korkuluk dikmeleri
    const r = rnd(p.id.length * 131 + 7), at = (th: number, t: number, dy = 0): V3 => [Math.sin(th) * (ri + PANO_MAKET * t), maketY(t) + dy, Math.cos(th) * (ri + PANO_MAKET * t)];
    type It = { p: V3; s: V3; r?: number }[]; const rock: It = [], bag: It = [], log: It = [], crate: It = [], post: It = [], stake: It = [];
    const lo = p.theta - a / 2 + 0.06, span = a - 0.12;
    for (let i = 0; i < 130; i++) { const s = 0.1 + r() ** 2 * 0.42, t = 0.12 + r() * 0.85; rock.push({ p: at(lo + r() * span, t, s * 0.2), s: [s * (1 + r() * 0.6), s * 0.75, s], r: r() * 6.3 }); }
    for (let k = 0; k < 5; k++) { const th = lo + span * ((k + 0.5) / 5) + (r() - 0.5) * 0.12, da = 0.56 / ri;   // kum torbası siperleri: üç sıra
      for (let row = 0; row < 3; row++) for (let j = 0; j < 6 - row; j++) { const q = th + (j - (5 - row) / 2) * da * 0.86; bag.push({ p: at(q, 0.42, 0.12 + row * 0.2), s: [0.31, 0.13, 0.19], r: q + (r() - 0.5) * 0.2 }); } }
    for (let i = 0; i < 12; i++) { const th = lo + r() * span, L = 1.2 + r() * 1.2; log.push({ p: at(th, 0.6 + r() * 0.3, 0.12), s: [L, 0.16, 0.16], r: th + (r() - 0.5) * 1.2 }); }
    for (let i = 0; i < 7; i++) { const th = lo + r() * span; crate.push({ p: at(th, 0.2 + r() * 0.12, 0.16), s: [0.75, 0.34, 0.42], r: th + (r() - 0.5) }); }
    for (let i = 0; i < 16; i++) { const h = 0.7 + r() * 0.6; stake.push({ p: at(lo + r() * span, 0.65 + r() * 0.3, h * 0.35), s: [0.09, h, 0.09], r: r() * 3 }); }
    const n = Math.round((a * ri) / 1.7); for (let i = 0; i <= n; i++) { const th = p.theta - a / 2 + 0.03 + ((a - 0.06) * i) / n; post.push({ p: [Math.sin(th) * (ri - 0.05), 0.5, Math.cos(th) * (ri - 0.05)], s: [0.025, 1, 0.025] }); }
    return { rock, bag, log: [...log, ...stake], crate, post };
  }, [p, a, ri]);
  const mats = useMemo(() => ({
    floor: new THREE.MeshStandardMaterial({ color: '#4b3222', roughness: 0.6, side: THREE.DoubleSide }), ceil: new THREE.MeshBasicMaterial({ color: '#5d554a', side: THREE.DoubleSide }),
    cove: new THREE.MeshBasicMaterial({ color: '#fff0d2', side: THREE.DoubleSide }), earth: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, side: THREE.DoubleSide }),
    curb: new THREE.MeshStandardMaterial({ color: '#3a281b', roughness: 0.6, side: THREE.DoubleSide }), rock: new THREE.MeshStandardMaterial({ color: '#8a7c66', roughness: 1, flatShading: true }),
    bag: new THREE.MeshStandardMaterial({ color: '#a08a62', roughness: 1 }), log: new THREE.MeshStandardMaterial({ color: '#5b4129', roughness: 0.95 }), crate: new THREE.MeshStandardMaterial({ color: '#77603c', roughness: 0.9 }),
  }), []);
  useEffect(() => () => { Object.values(geo).forEach((g) => g.dispose()); }, [geo]);
  useEffect(() => () => { Object.values(mats).forEach((x) => x.dispose()); blank.dispose(); }, [mats, blank]);
  const s = Math.cos(p.theta);
  return <group position={[p.c[0], y, p.c[1]]}>
    <mesh geometry={geo.paint} position={[0, p.h / 2 + 0.1, 0]}><meshStandardMaterial map={tex} color="#8c8c8c" side={THREE.BackSide} roughness={1} emissive="#ffffff" emissiveMap={tex} emissiveIntensity={0.55} /></mesh>
    <mesh geometry={geo.ceil} material={mats.ceil} position={[0, TOP, 0]} />
    {/* tavan kenarındaki gizli ışık şeridi resmi yukarıdan aydınlatıyormuş gibi görünür */}
    <mesh geometry={geo.cove} material={mats.cove} position={[0, TOP - 0.02, 0]} />
    <mesh geometry={geo.floor} material={mats.floor} position={[0, 0.03, 0]} receiveShadow />
    <mesh geometry={geo.maket} material={mats.earth} />
    <mesh geometry={geo.curb} material={mats.curb} position={[0, 0.18, 0]} />
    <Inst geo={geo.rock} mat={mats.rock} items={props.rock} /><Inst geo={geo.bag} mat={mats.bag} items={props.bag} />
    <Inst mat={mats.log} items={props.log} /><Inst mat={mats.crate} items={props.crate} />
    {/* korkuluk: seyir alanının kenarında pirinç dikme ve iki sıra boru */}
    <Inst geo={CYL} mat={m.bronze} items={props.post} />
    {[1.0, 0.62].map((h) => <mesh key={h} geometry={geo.rail} material={m.bronze} position={[0, h, 0]} />)}
    {/* ortada alçak bank */}
    <mesh geometry={BOX} material={mats.log} position={[0, 0.42, s * 3.4]} scale={[2.6, 0.1, 0.5]} />
    {[-1, 1].map((e) => <mesh key={e} geometry={BOX} material={m.bronze} position={[e * 1.05, 0.2, s * 3.4]} scale={[0.08, 0.36, 0.42]} />)}
    <pointLight position={[0, p.h - 1, s * R * 0.42]} color="#ffeccb" intensity={170} distance={R * 1.9} decay={1.7} />
  </group>;
}
/* ---------- 18 tonozlu halka koridor ---------- */
const VP_W = 1024, VP_H = 608;
function wrap(g: CanvasRenderingContext2D, text: string, x: number, y: number, w: number, lh: number, maxY: number) {
  let line = '';
  for (const word of text.split(' ')) {
    const t = line ? line + ' ' + word : word;
    if (g.measureText(t).width > w && line) { if (y > maxY) { g.fillText(line + '…', x, y); return y; } g.fillText(line, x, y); y += lh; line = word; } else line = t;
  }
  if (line) g.fillText(line, x, y); return y;
}
/** Tonoz panosu: kırmızı başlık bandı; fotoğraf varsa solda fotoğraf + sağda metin, yoksa yalnız metin */
function drawVaultPanel(c: HTMLCanvasElement, v: Vault, im?: HTMLImageElement) {
  const g = c.getContext('2d')!, hasPh = !!PHOTOS['tonoz-' + v.i];
  g.fillStyle = '#efe7d4'; g.fillRect(0, 0, VP_W, VP_H);
  g.fillStyle = '#7a1d1d'; g.fillRect(0, 0, VP_W, 84);
  g.fillStyle = '#fff'; g.font = 'bold 40px serif'; g.textBaseline = 'middle'; g.textAlign = 'left';
  g.fillText(`${v.i + 1}. ${v.title}`, 32, 44, VP_W - 64);
  g.textBaseline = 'alphabetic'; g.fillStyle = '#2b241d';
  if (hasPh) {
    const bx = 32, by = 108, bw = 540, bh = VP_H - 140;
    g.fillStyle = '#d9cfba'; g.fillRect(bx, by, bw, bh);
    if (im) { const k = Math.min(bw / im.width, bh / im.height), w = im.width * k, h = im.height * k; g.drawImage(im, bx + (bw - w) / 2, by + (bh - h) / 2, w, h); }
    g.fillStyle = '#2b241d'; g.font = '26px sans-serif'; wrap(g, v.text, 600, 134, VP_W - 632, 34, VP_H - 40);
  } else {
    g.font = '44px sans-serif'; wrap(g, v.text, 64, 200, VP_W - 128, 64, VP_H - 60);
  }
}
function vaultPanel(v: Vault) { const c = document.createElement('canvas'); c.width = VP_W; c.height = VP_H; drawVaultPanel(c, v); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
function VaultBay({ v, m }: { v: Vault; m: Materials }) {
  const vault = useMemo(() => groinVault(v.w, v.d, 1.8, 10), [v]), y = MUSE2.y;
  const tex = useMemo(() => vaultPanel(v), [v]);
  useEffect(() => {   // gerçek fotoğraf (Commons) yüklenince panoya basılır; fotoğrafı olmayan tonoz yalnız metin panosu kalır
    const ph = PHOTOS['tonoz-' + v.i]; if (!ph) return;
    let live = true; const im = Object.assign(new Image(), { src: `${import.meta.env.BASE_URL}foto/${ph.file}` });
    im.decode().then(() => { if (!live) return; drawVaultPanel(tex.image as HTMLCanvasElement, v, im); tex.needsUpdate = true; }).catch(() => {});
    return () => { live = false; };
  }, [v, tex]);
  const side = v.wallSide, off = side === '-x' ? [-(v.w / 2) + 0.12, 0] : side === '+x' ? [v.w / 2 - 0.12, 0] : side === '-z' ? [0, -(v.d / 2) + 0.12] : [0, v.d / 2 - 0.12];
  const rot = side === '-x' ? Math.PI / 2 : side === '+x' ? -Math.PI / 2 : side === '-z' ? 0 : Math.PI;
  const pw = Math.min(4.2, (side === '-x' || side === '+x' ? v.d : v.w) - 1);
  return <group position={[v.c[0], y, v.c[1]]}>
    <mesh geometry={vault} material={m.mosaic} position={[0, 4.6, 0]} />
    <mesh position={[off[0], 2.2, off[1]]} rotation-y={rot}><planeGeometry args={[pw, pw / (VP_W / VP_H)]} /><meshBasicMaterial map={tex} color="#dcd6cc" /></mesh>{/* ışıksız: üstteki lamba yazıyı soldurmasın */}
  </group>;
}
/* ---------- 1. bölüm vitrinleri ---------- */
function ShowcaseObj({ s, m }: { s: Showcase; m: Materials }) {
  const [w, h, d] = s.size, top = 0.9;
  const obj = s.kind === 'kiyafet' ? <group position={[0, top, 0]}>{[-0.8, 0.8].map((x) => <group key={x} position={[x, 0, 0]}><mesh position={[0, 0.7, 0]} scale={[0.32, 1.1, 0.2]} geometry={BOX}><meshStandardMaterial color={x < 0 ? '#2b2f3a' : '#4a4a3a'} /></mesh><mesh position={[0, 1.38, 0]}><sphereGeometry args={[0.1, 10, 8]} /><meshStandardMaterial color="#c9bfae" /></mesh></group>)}</group>
    : s.kind === 'fox' ? <group position={[0, top + 0.42, 0]}><FoksModel /></group>
    : s.kind === 'baston' ? <group position={[0, top, 0]}>{[-0.9, -0.45, 0, 0.45, 0.9].map((x) => <mesh key={x} position={[x, 0.5, 0]} rotation-z={0.08} scale={[0.025, 1, 0.025]} geometry={CYL}><meshStandardMaterial color="#3a2414" roughness={0.4} /></mesh>)}</group>
    : s.kind === 'sofra' ? <group position={[0, top + 0.05, 0]}>{[-0.9, -0.3, 0.3, 0.9].map((x) => <mesh key={x} position={[x, 0, 0]} scale={[0.22, 0.03, 0.22]} geometry={CYL}><meshStandardMaterial color="#f4f1ea" roughness={0.2} /></mesh>)}</group>
    : <group position={[0, top + 0.12, 0]}>{[-0.8, -0.2, 0.4, 1].map((x, i) => <mesh key={x} position={[x, 0.08 * i, 0]} scale={[0.25, 0.25 + 0.15 * i, 0.2]} geometry={BOX}><meshStandardMaterial color={['#7a5a34', '#a8a19a', '#2f3b4a', '#8f3b34'][i]} metalness={0.3} roughness={0.5} /></mesh>)}</group>;
  return <group position={[s.at[0], MUSE1.y, s.at[1]]}>
    <mesh geometry={BOX} position={[0, top / 2, 0]} scale={[w, top, d]}><meshStandardMaterial color="#5a4434" roughness={0.55} /></mesh>
    <mesh geometry={BOX} position={[0, top + 0.01, 0]} scale={[w - 0.1, 0.02, d - 0.1]}><meshStandardMaterial color="#8a1f24" roughness={0.9} /></mesh>
    {obj}
    <mesh geometry={BOX} material={m.glass} position={[0, top + (h - top) / 2, 0]} scale={[w, h - top, d]} />
    {/* bronz çerçeve: dört dikme + üst kasa (cam kutu boşlukta yüzmesin) */}
    {[-1, 1].flatMap((sx) => [-1, 1].map((sz) => <mesh key={`${sx}${sz}`} geometry={BOX} material={m.bronze} position={[sx * (w / 2 - 0.02), top + (h - top) / 2, sz * (d / 2 - 0.02)]} scale={[0.05, h - top, 0.05]} />))}
    <mesh geometry={BOX} material={m.bronze} position={[0, h + 0.04, 0]} scale={[w + 0.04, 0.08, d + 0.04]} />
  </group>;
}
/** Foks: küçük, dik kulaklı köpek (temsilî); elipsoit parçalar: konum, ölçek, renk, dönüş, 15 parça */
const FOKS_PARTS: [V3, V3, string, number][] = [
  [[0, 0, 0], [0.38, 0.17, 0.15], '#e9e1d0', 0], [[0.24, 0.02, 0], [0.19, 0.2, 0.16], '#e9e1d0', 0],      // gövde, göğüs
  [[0.36, 0.14, 0], [0.12, 0.17, 0.11], '#e9e1d0', -0.5], [[0.46, 0.27, 0], [0.15, 0.12, 0.115], '#d9c6a2', 0],   // boyun, baş
  [[0.6, 0.23, 0], [0.11, 0.065, 0.065], '#e9e1d0', -0.15], [[0.705, 0.24, 0], [0.022, 0.02, 0.024], '#1c1815', 0],   // burun
  [[-0.42, 0.16, 0], [0.04, 0.17, 0.04], '#e9e1d0', 0.7],                                              // kuyruk
  ...[-1, 1].flatMap((s): [V3, V3, string, number][] => [
    [[0.41, 0.36, s * 0.08], [0.045, 0.085, 0.03], '#a98a5c', 0.15], [[0.575, 0.3, s * 0.065], [0.016, 0.016, 0.014], '#1c1815', 0],   // kulak, göz
    [[0.27, -0.2, s * 0.08], [0.055, 0.22, 0.055], '#e2d8c4', 0], [[-0.25, -0.2, s * 0.08], [0.065, 0.22, 0.065], '#e2d8c4', 0],      // bacaklar
  ]),
];
const FOKS_GEO = new THREE.SphereGeometry(1, 10, 7);
const FoksModel = () => <>{FOKS_PARTS.map(([p, sc, c, r], i) => <mesh key={i} geometry={FOKS_GEO} position={p} scale={sc} rotation-z={r}><meshStandardMaterial color={c} roughness={0.9} /></mesh>)}</>;
/* ---------- kitaplık ---------- */
function Library({ m }: { m: Materials }) {
  const L = LIBRARY, y = MUSE2.y, h = 5;
  const books = useMemo(() => canvasTex(512, 256, (g) => { const r = rnd(77); g.fillStyle = '#3b2a1e'; g.fillRect(0, 0, 512, 256); for (let row = 0; row < 4; row++) { let x = 4; while (x < 508) { const w = 8 + r() * 14, hh = 40 + r() * 18; g.fillStyle = ['#6b2a22', '#2b3d4f', '#4a3a26', '#7a6a4a', '#2f4a36', '#5a1f2a'][Math.floor(r() * 6)]; g.fillRect(x, row * 64 + 60 - hh, w - 1, hh); x += w; } g.fillStyle = '#2a1d14'; g.fillRect(0, row * 64 + 58, 512, 6); } }), []);
  const shelfMat = useMemo(() => { const t = books.clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(8, 1); t.needsUpdate = true; return new THREE.MeshStandardMaterial({ map: t, roughness: 0.8 }); }, [books]);
  const sideMat = useMemo(() => { const t = books.clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2.5, 1); t.needsUpdate = true; return new THREE.MeshStandardMaterial({ map: t, roughness: 0.8 }); }, [books]);   // ~3 m'lik raf başına bir doku: kitaplar gerçek boyda
  return <group>
    {[L.z0, L.z1].map((z, i) => <mesh key={i} geometry={BOX} material={m.plaster} position={[(L.x0 + L.x1) / 2, y + h / 2, z]} scale={[L.x1 - L.x0, h, 0.3]} />)}
    {[[L.z0, -2], [2, L.z1]].map(([a, b], i) => <mesh key={'f' + i} geometry={BOX} material={m.plaster} position={[L.x0, y + h / 2, (a + b) / 2]} scale={[0.3, h, b - a]} />)}
    <mesh geometry={BOX} material={m.plaster} position={[L.x0, y + h - 0.5, 0]} scale={[0.3, 1, 4]} />
    {/* raflar: arka duvar ve yan duvarlar */}
    <mesh geometry={BOX} material={shelfMat} position={[L.x1 - 1.0, y + 1.6, 0]} scale={[0.5, 3.2, L.z1 - L.z0 - 1]} />
    {[-1, 1].map((s) => <mesh key={s} geometry={BOX} material={sideMat} position={[(L.x0 + L.x1) / 2 + 1, y + 1.6, s * (L.z1 - 0.6)]} scale={[L.x1 - L.x0 - 4, 3.2, 0.5]} />)}
    <mesh geometry={BOX} position={[(L.x0 + L.x1) / 2 - 1, y + 0.8, 0]} scale={[2.2, 0.08, 1.2]}><meshStandardMaterial color="#5a3d28" roughness={0.5} /></mesh>
    <mesh geometry={BOX} position={[(L.x0 + L.x1) / 2 - 1, y + 0.4, 0]} scale={[2, 0.8, 1]}><meshStandardMaterial color="#4a3020" roughness={0.6} /></mesh>
    <mesh geometry={BOX} material={m.plaster} position={[(L.x0 + L.x1) / 2, y + h + 0.05, 0]} scale={[L.x1 - L.x0, 0.1, L.z1 - L.z0]} />
    <pointLight position={[(L.x0 + L.x1) / 2, y + 4, 0]} color="#ffe4c0" intensity={220} distance={18} decay={2} />
  </group>;
}

/** Müze 1 duvar tabloları: tonoz panolarındaki gerçek dönem fotoğrafları (Commons); çerçeve fotoğrafın en-boy oranına uyar */
const FRAME_PHOTOS = Object.keys(PHOTOS).filter((k) => k.startsWith('tonoz-') && k !== 'tonoz-1');   // 1: günümüz fotoğrafı, tabloda değil
const FRAME_BLANK = (() => { const t = new THREE.DataTexture(new Uint8Array([217, 207, 186, 255]), 1, 1); t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; return t; })();   // yüklenene kadar: aynı shader (map'li) kalsın
function FramedPhoto({ k, p, ry }: { k: string; p: V3; ry: number }) {
  const [tex, setTex] = useState<THREE.Texture | null>(null);
  useEffect(() => {
    const ph = PHOTOS[k]; if (!ph) return;
    let live = true, t: THREE.Texture | null = null;
    new THREE.TextureLoader().load(`${import.meta.env.BASE_URL}foto/${ph.file}`, (x) => { if (!live) { x.dispose(); return; } x.colorSpace = THREE.SRGBColorSpace; x.anisotropy = 4; t = x; setTex(x); });
    return () => { live = false; t?.dispose(); };
  }, [k]);
  const img = tex?.image as { width: number; height: number } | undefined, a = img ? img.width / img.height : 0.78;
  const w = Math.min(1.1, 1.1 * a), h = w / a;                    // en geniş 1,1 m, en yüksek 1,1 m
  return <group position={p} rotation-y={ry}>
    <mesh geometry={BOX} position={[0, 0, 0.03]} scale={[w + 0.14, h + 0.14, 0.05]}><meshStandardMaterial color="#2b2119" roughness={0.5} /></mesh>
    <mesh position={[0, 0, 0.065]}><planeGeometry args={[w, h]} /><meshStandardMaterial map={tex ?? FRAME_BLANK} roughness={0.8} /></mesh>
  </group>;
}
/** 1. bölümün duvar ve tavan donanımı: ahşap lambri, süpürgelik, gerçek fotoğraflı çerçeveler, tavan ışık panelleri (temsilî) */
function Muse1Dressing({ m }: { m: Materials }) {
  const M = MUSE1, L = M.x1 - M.x0, mid = (M.z0 + M.z1) / 2;
  const wood = useMemo(() => new THREE.MeshStandardMaterial({ color: '#6a4b32', roughness: 0.55 }), []);
  const panel = useMemo(() => new THREE.MeshStandardMaterial({ color: '#fff7e8', emissive: '#fff1d6', emissiveIntensity: 1.2 }), []);
  const frames = useMemo(() => { const out: { x: number; z: number; ry: number }[] = []; for (const [z, ry] of [[M.z0 + 0.02, 0], [M.z1 - 0.02, Math.PI]] as const) for (let x = M.x0 + 3; x < M.x1 - 2; x += 3.8) { if (SHOWCASES.some((s) => Math.abs(s.at[0] - x) < 2.2 && Math.abs(s.at[1] - z) < 2.5)) continue; out.push({ x, z, ry }); } return out; }, [M]);
  return <group>
    {[M.z0 + 0.04, M.z1 - 0.04].map((z, i) => <group key={i}>
      <mesh geometry={BOX} material={wood} position={[(M.x0 + M.x1) / 2, M.y + 0.55, z]} scale={[L, 1.1, 0.08]} />
      <mesh geometry={BOX} material={m.bronze} position={[(M.x0 + M.x1) / 2, M.y + 1.12, z]} scale={[L, 0.05, 0.1]} />
    </group>)}
    {[M.x0 + 0.04, M.x1 - 0.04].map((x, i) => <mesh key={'e' + i} geometry={BOX} material={wood} position={[x, M.y + 0.55, mid]} scale={[0.08, 1.1, M.z1 - M.z0]} />)}
    {frames.map((f, i) => <FramedPhoto key={'f' + i} k={FRAME_PHOTOS[i % FRAME_PHOTOS.length]} p={[f.x, M.y + 2.6, f.z]} ry={f.ry} />)}
    {Array.from({ length: Math.floor(L / 6) }, (_, i) => <mesh key={'p' + i} geometry={BOX} material={panel} position={[M.x0 + 3 + i * 6, M.y + M.h - 0.02, mid]} scale={[2.4, 0.03, 1.2]} />)}
  </group>;
}
/** Müze: iki bölüm de hep sahnede kalır, yalnızca görünürlüğü değişir — girişte bileşen kurulup doku/shader yeniden yüklenmez (donma olmaz) */
export function Museum({ m, level }: { m: Materials; level: Level }) {
  return <>
    <group visible={level === 'muze1'}><Muse1 m={m} /></group>
    <group visible={level === 'muze2'}><Muse2 m={m} /></group>
  </>;
}
function Muse1({ m }: { m: Materials }) {
  const M = MUSE1, mid = (M.z0 + M.z1) / 2;
  return <group>
    <Room x0={M.x0} x1={M.x1} z0={M.z0} z1={M.z1} y={M.y} h={M.h} wall={m.plaster} floor={m.museumFloor} ceil={m.plaster} />
    {SHOWCASES.map((s) => <ShowcaseObj key={s.id} s={s} m={m} />)}
    <Muse1Dressing m={m} />
    <DoorSign at={[M.x0 + 0.2, mid]} facing={Math.PI / 2} label="Çıkış" y={M.y} m={m} />
    <DoorSign at={[M.x1 - 0.2, mid]} facing={-Math.PI / 2} label="Panoramalar →" y={M.y} m={m} />
    {[0.25, 0.5, 0.75].map((k) => <pointLight key={k} position={[M.x0 + (M.x1 - M.x0) * k, M.y + 6, mid]} color="#fff0d8" intensity={500} distance={30} decay={2} />)}
  </group>;
}
function Muse2({ m }: { m: Materials }) {
  const ceil = useMemo(() => new THREE.MeshStandardMaterial({ color: '#2a2622', roughness: 1 }), []);
  const M = MUSE2, I = INNER, h = M.h, y = M.y, midX = (I.x0 + I.x1) / 2;
  // iç bölümü saran dolu duvarlar; tek açıklık girişin karşısındaki panorama koridoru
  const walls: { p: V3; s: V3 }[] = [{ p: [I.x1, y + h / 2, 0], s: [0.6, h, I.z1 * 2] }];
  for (const s of [-1, 1]) walls.push({ p: [midX, y + h / 2, s * I.z1], s: [I.x1 - I.x0 + 0.6, h, 0.6] }, { p: [I.x0, y + h / 2, (s * (I.z1 + CORR - 0.2)) / 2], s: [0.6, h, I.z1 - CORR + 0.2] });
  return <group>
    <Room x0={M.x0} x1={M.x1} z0={M.z0} z1={M.z1} y={y} h={h} wall={m.plaster} floor={m.museumFloor} ceil={ceil} />
    {walls.map((w, i) => <B key={i} p={w.p} s={w.s} m={m.plaster} />)}
    <PanoCorridor m={m} />
    {VAULTS.map((v) => <VaultBay key={v.i} v={v} m={m} />)}
    {PANORAMAS.map((p) => <PanoramaRoom key={p.id} p={p} m={m} />)}
    <Library m={m} />
    <group position={[0, y, 0]}><ShowcaseObj s={FOKS} m={m} /></group>
    <DoorSign at={[M.x0 + 0.2, -MUSE2_DOOR_Z]} facing={Math.PI / 2} label="← 1. bölüm" y={y} m={m} />
    <DoorSign at={[M.x0 + 0.2, MUSE2_DOOR_Z]} facing={Math.PI / 2} label="Çıkış" y={y} m={m} />
    {/* ışık: halka koridor ve panoramalar (resimler hafif öz ışıklı) */}
    {/* halka koridor: tonozların altından yumuşak, eşit ışık (duvara 2,5 m'den yüksekteki güçlü lamba duvar ve tonozu yakıyordu) */}
    {[[M.x0 + 2.5, 0], [midX, M.z1 - 2.5], [midX, M.z0 + 2.5], [M.x1 - 2.5, 0]].map(([x, z], i) => <pointLight key={'h' + i} position={[x, y + 6.4, z]} color="#ffe8c8" intensity={110} distance={24} decay={1.6} />)}
  </group>;
}

/* ---------- giriş: bronz kafes ve yazı panoları ---------- */
/** Bronz kafes kapı: kare ızgara ve köşegen çıtalar (saydam aralıklar; cam yok) */
function latticeMat() {
  // fotoğraf 9-10: siyah dövme demir, iç içe geçen halkalar (cam yok; aralıklar saydam)
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d')!;
  g.clearRect(0, 0, 256, 256); g.strokeStyle = '#ffffff'; g.lineWidth = 7;
  const k = 64; for (let x = 0; x <= 256; x += k / 2) for (let y = 0; y <= 256; y += k / 2) if (((x + y) / (k / 2)) % 2 === 0) { g.beginPath(); g.arc(x, y, k * 0.36, 0, 7); g.stroke(); }
  g.lineWidth = 10; g.strokeRect(5, 5, 246, 246);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2.4, 7); t.anisotropy = 8;
  return new THREE.MeshStandardMaterial({ alphaMap: t, alphaTest: 0.4, transparent: false, side: THREE.DoubleSide, metalness: 0.5, roughness: 0.5, color: '#1a1a1d' });
}
/** Yazı panosu: açık renk taş, ince çerçeve, kazınmış altın harfler (başlık, metin, imza) */
function inscriptionMat(ins: { title: string; text: string; sign: string }) {
  // fotoğraflardaki gibi: traverten duvara gömülü gri metal levha, büyük harfli kabartma yazı (üstten ışık: açık kenar + koyu gölge)
  const W = 640, H = 1640, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d')!;
  const bg = g.createLinearGradient(0, 0, W, H); bg.addColorStop(0, '#b9b8b2'); bg.addColorStop(0.5, '#a3a29c'); bg.addColorStop(1, '#8f8e88');
  g.fillStyle = bg; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 6000; i++) { g.fillStyle = `rgba(${Math.random() < 0.5 ? '70,70,66' : '225,224,218'},${Math.random() * 0.14})`; g.fillRect(Math.random() * W, Math.random() * H, 1 + Math.random() * 2, 1 + Math.random() * 2); }
  g.lineWidth = 10; g.strokeStyle = '#d6d5cf'; g.strokeRect(6, 6, W - 12, H - 12); g.lineWidth = 4; g.strokeStyle = '#6e6d68'; g.strokeRect(14, 14, W - 28, H - 28);
  const emboss = (y: number, txt: string, size: number, align: CanvasTextAlign = 'center', x = W / 2, weight = 700) => {
    g.font = `${weight} ${size}px 'Arial Narrow', Arial, Helvetica, sans-serif`; g.textAlign = align;
    g.fillStyle = 'rgba(40,40,38,.75)'; g.fillText(txt, x + 2, y + 2);
    g.fillStyle = 'rgba(245,244,238,.9)'; g.fillText(txt, x - 1, y - 1);
    g.fillStyle = '#b4b3ad'; g.fillText(txt, x, y);
  };
  const up = (t: string) => t.toLocaleUpperCase('tr-TR');
  emboss(120, up(ins.title), 52);
  g.font = "700 30px 'Arial Narrow', Arial, Helvetica, sans-serif"; const words = up(ins.text).split(' '), lines: string[] = []; let cur = '';
  for (const w of words) { const t = cur ? cur + ' ' + w : w; if (g.measureText(t).width > W - 90) { lines.push(cur); cur = w; } else cur = t; } if (cur) lines.push(cur);
  const lh = Math.min(44, (H - 330) / lines.length); lines.forEach((l, i) => emboss(200 + i * lh, l, Math.min(30, lh * 0.8), 'center'));
  emboss(H - 80, up(ins.sign), 30);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return new THREE.MeshStandardMaterial({ map: t, roughness: 0.45, metalness: 0.5, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: 0.45 });   // dar geçitte okunabilsin diye hafif öz ışık
}

