/**
 * Galata Kulesi — 2. bölüm: sarmal merdiven (görsel kısım; mantık StaircaseMechanic.ts, kamera Player.tsx).
 *
 * Kullanıcının verdiği iç mekân fotoğrafına göre: merdiven kalın moloz taş duvarın içinden kıvrılarak çıkan dar
 * bir geçittir. Duvarlar iri koyu gri/mavimsi taş + kalın açık kireç harcı; üstte kırmızı tuğla beşik tonoz
 * (sarmalı izler); duvarda tuğla kemerli nişler; bej basamaklarda burun tarafında siyah kaymaz şerit;
 * iki duvar boyunca sıcak LED'li tutamak. Her sahanlıkta 3,75 m kalınlığındaki duvarı geçen, içe doğru
 * genişleyen (şevli) bir pencere boşluğu vardır; içeri gün ışığı süzülür (sis + toplamalı ışık hacmi).
 * En tepede sergi katına açılan aydınlık kapı, en altta zindandan gelinen kapı.
 * Performans: statik parçalar malzeme başına tek mesh (birleştirilmiş); ışık sayısı sabit (oyuncuyu izleyen
 * tek "LED yıkaması" ışığı + pencereler). Telefonda FPS ölçülmedi.
 */
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { CORE_R, RISE, STEP_ANGLE, TOP_THETA, TOP_Y, TOTAL_STEPS, TURNS, WALL_R, WINDOWS, floorAt } from './StaircaseMechanic';
import { TOWER } from './dungeon';
import {
  type Frame, type Hole, type Opening, archHole, brickMaterial, embrasure, fadeAlphaTexture, merge, meterUV, radialFrame,
  rubbleMaterial, wallWithHoles, windowViewTexture, withHoles,
} from './interiorTextures';

const SPAN = WALL_R - CORE_R;
/** Sarmalın sürekli (basamaksız) yüksekliği: tonoz ve tutamak bunu izler */
const ramp = (th: number) => (th / STEP_ANGLE) * RISE;
const TH0 = -0.4, TH1 = TOP_THETA + 0.9;          // alt kapı duvarı ve üst uç duvarı
const SPRING = 2.25, VAULT_RISE = 0.55;            // tonozun başlangıcı (rampadan) ve sehimi
const WALL_Y0 = -0.5, WALL_Y1 = TOP_Y + 3.6, WALL_H = WALL_Y1 - WALL_Y0;
const DOOR_A = TOP_THETA + 0.3;                    // sergi katına açılan kapı (Player'daki "stairs-top" ile uyumlu)
const NICHES = Array.from({ length: TURNS }, (_, k) => Math.PI + k * Math.PI * 2);

/** Pencere/niş/kapı ölçüleri (fotoğraftan ve duvar kalınlığından kestirildi; ölçülmedi) */
const winMouth = (fl: number): Opening => ({ w: 1.0, sill: fl + 0.75, spring: fl + 1.65 });
const winEnd = (fl: number): Opening => ({ w: 0.5, sill: fl + 1.05, spring: fl + 1.75 });
const nicheMouth = (fl: number): Opening => ({ w: 0.9, sill: fl + 0.35, spring: fl + 1.7 });
const doorMouth: Opening = { w: 1.15, sill: TOP_Y - 0.02, spring: TOP_Y + 1.85 };

/** Sarmal eğri (tutamak, LED) */
class Helix extends THREE.Curve<THREE.Vector3> {
  constructor(private r: number, private dy: number, private th1 = TH1 - 0.1) { super(); }
  getPoint(t: number, out = new THREE.Vector3()) { const th = TH0 + 0.1 + (this.th1 - TH0 - 0.1) * t; return out.set(Math.cos(th) * this.r, ramp(th) + this.dy, Math.sin(th) * this.r); }
}

/** Sarmalı izleyen tuğla beşik tonoz (eliptik kesit; UV: u = kesit boyunca m, v = sarmal boyunca m) */
function helicalVault() {
  const segT = Math.ceil((TH1 - TH0) / (Math.PI * 2) * 80), segS = 14, pos: number[] = [], uv: number[] = [], idx: number[] = [];
  const rm = (CORE_R + WALL_R) / 2;
  for (let i = 0; i <= segT; i++) {
    const th = TH0 + (TH1 - TH0) * (i / segT), base = ramp(th) + SPRING;
    let u = 0, px = 0, py = 0;
    for (let j = 0; j <= segS; j++) {
      const s = j / segS, x = 2 * s - 1, r = CORE_R + s * SPAN, y = base + VAULT_RISE * Math.sqrt(Math.max(0, 1 - x * x));
      if (j) u += Math.hypot(s * SPAN - px, y - py); px = s * SPAN; py = y;
      pos.push(Math.cos(th) * r, y, Math.sin(th) * r); uv.push(u, th * rm);
      if (i && j) { const a = i * (segS + 1) + j, b = a - (segS + 1); idx.push(b - 1, b, a - 1, b, a, a - 1); }
    }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals(); return g;
}

/** Halka dilimi (yatay): r0..r1, a0..a1, y yüksekliğinde; UV metre */
function sector(r0: number, r1: number, a0: number, a1: number, y: number, seg: number) {
  const pos: number[] = [], uv: number[] = [], idx: number[] = [], rm = (r0 + r1) / 2;
  for (let i = 0; i <= seg; i++) {
    const a = a0 + (a1 - a0) * (i / seg);
    for (const r of [r0, r1]) { pos.push(Math.cos(a) * r, y, Math.sin(a) * r); uv.push(r, a * rm); }
    if (i) { const k = i * 2; idx.push(k - 2, k, k - 1, k - 1, k, k + 1); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals(); return g;
}
/** Dikey radyal dörtgen (basamak alnı): a açısında r0..r1, y0..y1 */
function riser(a: number, y0: number, y1: number) {
  const g = new THREE.PlaneGeometry(SPAN, y1 - y0); meterUV(g, SPAN, y1 - y0);
  g.rotateY(-a); g.translate(Math.cos(a) * (CORE_R + SPAN / 2), (y0 + y1) / 2, Math.sin(a) * (CORE_R + SPAN / 2)); return g;
}
/** Radyal duvar (merdivenin iki ucu): a açısında, kemerli delikli olabilir */
function endWall(a: number, y0: number, y1: number, holes: THREE.Path[] = []) {
  const g = wallWithHoles(SPAN + 0.2, y1 - y0, holes); g.rotateY(-a); g.translate(Math.cos(a) * (CORE_R + SPAN / 2), y0, Math.sin(a) * (CORE_R + SPAN / 2)); return g;
}

export default function StaircaseScene() {
  const { camera, scene } = useThree();
  const follow = useRef<THREE.PointLight>(null!);

  const built = useMemo(() => {
    // malzemeler: açık kireç harçlı moloz taş, kırmızı tuğla, bej basamak taşı, siyah kaymaz şerit
    const holes: Hole[] = [
      ...WINDOWS.map((w) => { const o = winMouth(floorAt(w.theta)); return { a: w.theta, hw: o.w / 2, sill: o.sill, spring: o.spring }; }),
      { a: DOOR_A, hw: doorMouth.w / 2, sill: doorMouth.sill, spring: doorMouth.spring },
      ...NICHES.map((a) => { const o = nicheMouth(floorAt(a)); return { a, hw: o.w / 2, sill: o.sill, spring: o.spring }; }),
    ];
    const outerMat = withHoles(rubbleMaterial('#f2ebe0', THREE.BackSide), holes);
    const rubble = rubbleMaterial('#f2ebe0', THREE.DoubleSide);
    const brick = brickMaterial('#f4e4da', THREE.DoubleSide);
    // basamaklar fotoğrafta tek parça, düz bej yüzeyli (derzsiz)
    const tread = new THREE.MeshStandardMaterial({ color: '#dcc79c', roughness: 0.6, side: THREE.DoubleSide });
    const strip = new THREE.MeshStandardMaterial({ color: '#1b1b1b', roughness: 1 });
    // tutamak profili LED ile içten aydınlanır (fotoğrafta parlak bir şerit gibi görünür)
    const rail = new THREE.MeshStandardMaterial({ color: '#d8cfbf', metalness: 0.4, roughness: 0.35, emissive: '#ffc985', emissiveIntensity: 0.45 });
    const led = new THREE.MeshBasicMaterial({ color: '#ffd9a0', toneMapped: false });
    const view = new THREE.MeshBasicMaterial({ map: windowViewTexture(), toneMapped: false, side: THREE.DoubleSide });
    const doorGlow = new THREE.MeshBasicMaterial({ color: '#f6dcae', toneMapped: false, side: THREE.DoubleSide });
    const dark = new THREE.MeshBasicMaterial({ color: '#0b0907', side: THREE.DoubleSide });
    const shaft = new THREE.MeshBasicMaterial({ color: '#ffe6b8', alphaMap: fadeAlphaTexture(), transparent: true, opacity: 0.09, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
    const washIn = new THREE.MeshBasicMaterial({ color: '#ffc77e', alphaMap: fadeAlphaTexture(), transparent: true, opacity: 0.22, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
    // dış duvardaki yıkama, pencere/niş/kapı boşluklarının önünde havada kalmasın diye aynı deliklerle kesilir
    const wash = withHoles(new THREE.MeshBasicMaterial({ color: '#ffc77e', alphaMap: fadeAlphaTexture(), transparent: true, opacity: 0.22, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }), holes.map((h) => ({ ...h, sill: h.sill - 0.2 })));

    // duvarlar
    const outer = meterUV(new THREE.CylinderGeometry(WALL_R, WALL_R, WALL_H, 96, 1, true), Math.PI * 2 * WALL_R, WALL_H).translate(0, WALL_Y0 + WALL_H / 2, 0);
    const core = meterUV(new THREE.CylinderGeometry(CORE_R, CORE_R, WALL_H, 56, 1, true), Math.PI * 2 * CORE_R, WALL_H).translate(0, WALL_Y0 + WALL_H / 2, 0);
    const lowDoor: Opening = { w: 1.05, sill: 0, spring: 1.75 };
    const ends = [
      endWall(TH0, -0.2, 3.7, [archHole(0, { ...lowDoor, sill: 0.2, spring: lowDoor.spring + 0.2 })]),
      endWall(TH1, TOP_Y - 0.6, WALL_Y1),
    ];
    // zindandan gelinen kapı: kısa tünel, ucu karanlık
    const rmid = CORE_R + SPAN / 2;
    const lowFrame: Frame = { o: new THREE.Vector3(Math.cos(TH0) * rmid, 0, Math.sin(TH0) * rmid), right: new THREE.Vector3(Math.cos(TH0), 0, Math.sin(TH0)), up: new THREE.Vector3(0, 1, 0), fwd: new THREE.Vector3(Math.sin(TH0), 0, -Math.cos(TH0)) };
    const low = embrasure(lowFrame, lowDoor, { w: 0.95, sill: 0, spring: 1.7 }, 1.1, -0.02);

    const rub: THREE.BufferGeometry[] = [core, ...ends, low.jambs], bri: THREE.BufferGeometry[] = [helicalVault(), low.arch], stone: THREE.BufferGeometry[] = [low.sill];
    const views: THREE.BufferGeometry[] = [], shafts: THREE.BufferGeometry[] = [];
    // pencereler: 3,75 m'lik duvarı geçen şevli boşluk; ağızda tuğla kemer, dışta dar kemerli pencere
    for (const w of WINDOWS) {
      const fl = floorAt(w.theta), f = radialFrame(w.theta, WALL_R), e = embrasure(f, winMouth(fl), winEnd(fl), TOWER.wall, -0.04);
      rub.push(e.jambs); bri.push(e.arch); stone.push(e.sill); views.push(e.cap);
      const c = new THREE.Vector3(Math.cos(w.theta) * (WALL_R + TOWER.wall - 0.2), fl + 1.4, Math.sin(w.theta) * (WALL_R + TOWER.wall - 0.2));
      const t = new THREE.Vector3(Math.cos(w.theta) * (WALL_R - 1.1), fl + 0.05, Math.sin(w.theta) * (WALL_R - 1.1));
      const d = c.clone().sub(t), len = d.length();
      shafts.push(new THREE.CylinderGeometry(0.22, 0.75, len, 10, 1, true).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize())).translate((c.x + t.x) / 2, (c.y + t.y) / 2, (c.z + t.z) / 2));
    }
    // tuğla nişler (fotoğraftaki gibi; tuğla kaplı, sığ)
    for (const a of NICHES) {
      const fl = floorAt(a), m = nicheMouth(fl), e = embrasure(radialFrame(a, WALL_R), m, { w: 0.7, sill: m.sill + 0.05, spring: m.spring - 0.05 }, 0.75, -0.04);
      bri.push(e.jambs, e.arch); stone.push(e.sill); rub.push(e.cap);
    }
    // sergi katına kapı: kısa tünel, ucu aydınlık
    const door = embrasure(radialFrame(DOOR_A, WALL_R), doorMouth, { ...doorMouth, w: 1.05 }, 0.9, -0.05);
    rub.push(door.jambs); bri.push(door.arch); stone.push(door.sill);

    // basamaklar: bej taş, alnı yarım basamak önde; burunda siyah kaymaz şerit
    const treads: THREE.BufferGeometry[] = [sector(CORE_R, WALL_R, TH0, 0.16 * STEP_ANGLE, 0, 3)], strips: THREE.BufferGeometry[] = [];
    const rm = (CORE_R + WALL_R) / 2;
    for (let i = 0; i < TOTAL_STEPS; i++) {
      const a0 = (i + 0.16) * STEP_ANGLE, a1 = i === TOTAL_STEPS - 1 ? TH1 + 0.05 : a0 + STEP_ANGLE, y = (i + 1) * RISE;
      treads.push(sector(CORE_R, WALL_R, a0, a1, y, i === TOTAL_STEPS - 1 ? 8 : 3), riser(a0, y - RISE - 0.01, y));
      strips.push(sector(CORE_R + 0.03, WALL_R - 0.03, a0 + 0.03 / rm, a0 + 0.26 / rm, y + 0.004, 2));
    }
    stone.push(...treads);

    // tutamak ve LED: iki duvar boyunca; altında duvara düşen sıcak ışık yıkaması (toplamalı şerit)
    const segs = TURNS * 90;
    const rails = merge([new THREE.TubeGeometry(new Helix(WALL_R - 0.075, 0.92, DOOR_A - 0.2), segs, 0.035, 6), new THREE.TubeGeometry(new Helix(CORE_R + 0.075, 0.92), segs, 0.035, 6)]);
    const leds = merge([new THREE.TubeGeometry(new Helix(WALL_R - 0.108, 0.905, DOOR_A - 0.2), segs, 0.017, 4), new THREE.TubeGeometry(new Helix(CORE_R + 0.108, 0.905), segs, 0.017, 4)]);
    const washGeo = (r: number) => {
      const pos: number[] = [], uv: number[] = [], idx: number[] = [], n = segs;
      for (let i = 0; i <= n; i++) {
        const th = TH0 + 0.1 + (TH1 - TH0 - 0.2) * (i / n), y = ramp(th);
        pos.push(Math.cos(th) * r, y + 0.88, Math.sin(th) * r, Math.cos(th) * r, y + 0.05, Math.sin(th) * r); uv.push(0, 1, 0, 0);
        if (i) { const k = i * 2; idx.push(k - 2, k, k - 1, k - 1, k, k + 1); }
      }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); return g;
    };

    return {
      mats: { outerMat, rubble, brick, tread, strip, rail, led, view, doorGlow, dark, shaft, wash, washIn },
      geo: {
        outer, rubble: merge(rub), brick: merge(bri), stone: merge(stone), strips: merge(strips), rails, leds,
        views: merge(views), shafts: merge(shafts), wash: washGeo(WALL_R - 0.015), washIn: washGeo(CORE_R + 0.015), doorCap: door.cap, lowCap: low.cap,
      },
    };
  }, []);

  useEffect(() => {
    scene.background = new THREE.Color('#17120e'); scene.fog = new THREE.FogExp2('#3a2f24', 0.045);
    (camera as THREE.PerspectiveCamera).fov = 72; (camera as THREE.PerspectiveCamera).updateProjectionMatrix();
    return () => { scene.fog = null; };
  }, [camera, scene]);
  useEffect(() => () => {
    Object.values(built.geo).forEach((g) => g.dispose());
    Object.values(built.mats).forEach((m) => m.dispose());
  }, [built]);

  // LED tutamağın ışığı: oyuncunun biraz önünde, dış duvar tarafında tek nokta ışık (sabit ışık sayısı)
  // (bakılan yöne göre: merdivenden yukarı bakınca önde ve yukarıda, aşağı bakınca önde ve aşağıda)
  const fwd = useMemo(() => new THREE.Vector3(), []);
  useFrame(() => {
    const a0 = Math.atan2(camera.position.z, camera.position.x);
    camera.getWorldDirection(fwd);
    const sgn = -Math.sin(a0) * fwd.x + Math.cos(a0) * fwd.z >= 0 ? 1 : -1, a = a0 + sgn * 0.35;
    follow.current.position.set(Math.cos(a) * (WALL_R - 0.35), camera.position.y - 0.55 + sgn * ramp(0.35), Math.sin(a) * (WALL_R - 0.35));
  });

  const { mats: m, geo: g } = built;
  return (
    <group>
      <ambientLight intensity={0.36} color="#e8d4b6" />
      <hemisphereLight args={['#ffe3bb', '#3a2c20', 0.35]} />
      <pointLight ref={follow} intensity={5} distance={6} decay={2} color="#ffcf94" />
      <mesh geometry={g.outer} material={m.outerMat} />
      <mesh geometry={g.rubble} material={m.rubble} />
      <mesh geometry={g.brick} material={m.brick} />
      <mesh geometry={g.stone} material={m.tread} />
      <mesh geometry={g.strips} material={m.strip} />
      <mesh geometry={g.rails} material={m.rail} />
      <mesh geometry={g.leds} material={m.led} />
      <mesh geometry={g.wash} material={m.wash} renderOrder={2} />
      <mesh geometry={g.washIn} material={m.washIn} renderOrder={2} />
      <mesh geometry={g.views} material={m.view} />
      <mesh geometry={g.shafts} material={m.shaft} renderOrder={3} />
      <mesh geometry={g.doorCap} material={m.doorGlow} />
      <mesh geometry={g.lowCap} material={m.dark} />
      {WINDOWS.map((w) => { const fl = floorAt(w.theta); return (
        <pointLight key={w.id} position={[Math.cos(w.theta) * (WALL_R - 0.7), fl + 1.6, Math.sin(w.theta) * (WALL_R - 0.7)]} intensity={6} distance={6} decay={2} color="#fff0d8" />); })}
      <pointLight position={[Math.cos(DOOR_A) * (WALL_R - 0.6), TOP_Y + 1.5, Math.sin(DOOR_A) * (WALL_R - 0.6)]} intensity={7} distance={6} decay={2} color="#ffcf8a" />
    </group>
  );
}
