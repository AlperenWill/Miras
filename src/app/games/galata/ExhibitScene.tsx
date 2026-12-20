/**
 * Galata Kulesi — 3. bölüm: sergi katı (Osmanlı → Cumhuriyet).
 * Kamera: birinci şahıs, serbest bakış (Player.tsx). Yakındaki vitrin parlar; incelenince yeşil işaret alır.
 * Dört vitrin dinlenince terasa çıkan kapı aydınlanır.
 *
 * Mimari: kulenin iç çapındaki (INNER_R) yuvarlak oda; açık kireç harçlı moloz taş duvar, kalın duvarı geçen
 * derin ve şevli pencere boşlukları (tuğla kemer başlıklı), tuğla basık kubbe, açık renk taş döşeme.
 * Müze düzeni (2020 restorasyonu sonrası müze, bkz. README "İç mekân"): modern cam vitrinler, beyaz kaideler,
 * duvar panoları, tavandaki ray spotları ve sıcak LED; duvarda Galata surlarından mermer kitabeler (temsilî).
 * Gerçek müzede ortada asansör çekirdeği vardır; oyunda oda ortası yürünebilir kaldığı için çizilmedi.
 * Performans: statik parçalar malzeme başına tek mesh; ışık: 4 vitrin spotu + 2 nokta. Telefonda ölçülmedi.
 */
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { EXHIBITS, EXIT_ANGLE, VITRINE_R, type Exhibit } from './exhibits';
import { INNER_R, TOWER } from './dungeon';
import {
  type Hole, type Opening, brickMaterial, embrasure, fadeAlphaTexture, infoPanelTexture, merge, meterUV, plaqueTexture,
  radialFrame, rubbleMaterial, slabMaterial, windowViewTexture, withHoles,
} from './interiorTextures';

const SPRING = 3.4, DOME_RISE = 1.5;               // duvar yüksekliği ve tuğla kubbenin sehimi (tahmin)
const brass = new THREE.MeshStandardMaterial({ color: '#b8923e', metalness: 0.75, roughness: 0.35 });
const iron = new THREE.MeshStandardMaterial({ color: '#3b3836', metalness: 0.6, roughness: 0.55 });
const wood = new THREE.MeshStandardMaterial({ color: '#6b4a2f', roughness: 0.8 });
const WINDOW_A = [1, 2, 3].map((k) => EXIT_ANGLE + (k * Math.PI) / 2);   // vitrinlerin arasında, kapının karşıları
const WIN_MOUTH: Opening = { w: 1.1, sill: 0.9, spring: 2.35 };
const WIN_END: Opening = { w: 0.6, sill: 1.2, spring: 2.25 };
const DOOR_MOUTH: Opening = { w: 1.2, sill: 0, spring: 1.9 };
const PLAQUES = [1, 3].map((k) => EXHIBITS[k].angle - 0.36);

function mapTexture() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 360; const g = c.getContext('2d')!;
  g.fillStyle = '#e8d9b5'; g.fillRect(0, 0, 512, 360);
  g.fillStyle = '#9fb7c2'; g.beginPath(); g.moveTo(0, 230); g.bezierCurveTo(140, 200, 260, 250, 512, 210); g.lineTo(512, 360); g.lineTo(0, 360); g.fill();   // Haliç
  g.strokeStyle = '#6b4a2f'; g.lineWidth = 6; g.beginPath(); g.moveTo(90, 215); g.lineTo(130, 70); g.lineTo(300, 40); g.lineTo(420, 110); g.lineTo(440, 205); g.stroke();   // surlar
  g.fillStyle = '#6b4a2f'; g.beginPath(); g.arc(250, 70, 14, 0, Math.PI * 2); g.fill();   // kule
  g.font = 'italic 26px serif'; g.fillText('Galata', 205, 150); g.font = 'italic 18px serif'; g.fillText('Christea Turris', 190, 105);
  g.strokeStyle = 'rgba(80,60,40,.35)'; g.lineWidth = 2; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(140 + i * 45, 120); g.lineTo(150 + i * 40, 200); g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

function ExhibitObject({ id }: { id: string }) {
  const map = useMemo(() => (id === 'harita' ? mapTexture() : null), [id]);
  const wing = useMemo(() => {
    const s = new THREE.Shape(); s.moveTo(0, 0); s.quadraticCurveTo(0.5, 0.35, 1.1, 0.25); for (let i = 0; i < 6; i++) s.lineTo(1.0 - i * 0.17, 0.05 - (i % 2) * 0.08); s.lineTo(0, 0);
    return new THREE.ShapeGeometry(s);
  }, []);
  if (id === 'harita') return <mesh rotation={[-1.1, 0, 0]} position={[0, 0.12, 0]}><planeGeometry args={[0.9, 0.63]} /><meshStandardMaterial map={map!} roughness={0.9} /></mesh>;
  if (id === 'zincir') return (
    <group position={[0, 0.12, 0]}>
      {Array.from({ length: 7 }, (_, i) => <mesh key={i} material={iron} position={[-0.42 + i * 0.14, 0, 0]} rotation={[i % 2 ? Math.PI / 2 : 0, 0, 0]}><torusGeometry args={[0.07, 0.018, 6, 16]} /></mesh>)}
    </group>
  );
  if (id === 'kanat') return (
    <group position={[0, 0.45, 0]}>
      <mesh geometry={wing} position={[0.04, 0, 0]} rotation={[0, 0, 0.25]} scale={0.5}><meshStandardMaterial color="#efe6d2" side={THREE.DoubleSide} roughness={0.9} /></mesh>
      <mesh geometry={wing} position={[-0.04, 0, 0]} rotation={[0, Math.PI, 0.25]} scale={0.5}><meshStandardMaterial color="#efe6d2" side={THREE.DoubleSide} roughness={0.9} /></mesh>
      <mesh material={wood} position={[0, -0.15, 0]}><cylinderGeometry args={[0.012, 0.012, 0.6, 6]} /></mesh>
    </group>
  );
  return (
    <group position={[0, 0.1, 0]}>
      <mesh material={brass} position={[0, 0.38, 0]} rotation={[0, 0, 1.2]}><cylinderGeometry args={[0.05, 0.035, 0.75, 16]} /></mesh>
      {[0, 2.1, 4.2].map((a) => <mesh key={a} material={wood} position={[Math.cos(a) * 0.1, 0.17, Math.sin(a) * 0.1]} rotation={[Math.sin(a) * 0.3, 0, -Math.cos(a) * 0.3]}><cylinderGeometry args={[0.01, 0.01, 0.36, 5]} /></mesh>)}
    </group>
  );
}

/** Modern müze vitrini: beyaz kaide, cam fanus, ince metal kenarlar, fanusun tavanında LED; önde künye */
function Vitrine({ e, done, active, target }: { e: Exhibit; done: boolean; active: boolean; target: THREE.Object3D }) {
  const x = Math.cos(e.angle) * VITRINE_R, z = Math.sin(e.angle) * VITRINE_R;
  const spot = useRef<THREE.SpotLight>(null!);
  useFrame(({ clock }) => { spot.current.intensity = active ? 26 : done ? 10 : 15 + Math.sin(clock.elapsedTime * 2) * 3; });
  const frame = useMemo(() => {
    const parts: THREE.BufferGeometry[] = [];
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) parts.push(new THREE.BoxGeometry(0.02, 0.8, 0.02).translate(sx * 0.58, 1.35, sz * 0.38));
    for (const y of [0.955, 1.75]) for (const sz of [-1, 1]) parts.push(new THREE.BoxGeometry(1.18, 0.02, 0.02).translate(0, y, sz * 0.38));
    return merge(parts);
  }, []);
  // spot tavandaki raydan vitrine bakar
  const ring = 2.7, fx = Math.cos(e.angle) * ring, fz = Math.sin(e.angle) * ring;
  return (
    <>
      <group position={[x, 0, z]} rotation={[0, -e.angle - Math.PI / 2, 0]}>
        <mesh position={[0, 0.475, 0]}><boxGeometry args={[1.2, 0.95, 0.8]} /><meshStandardMaterial color="#ece8e1" roughness={0.6} /></mesh>
        <mesh position={[0, 0.03, 0]}><boxGeometry args={[1.16, 0.06, 0.76]} /><meshStandardMaterial color="#2b2826" roughness={0.8} /></mesh>
        <group position={[0, 0.95, 0]}><ExhibitObject id={e.id} /></group>
        <mesh position={[0, 1.35, 0]} renderOrder={4}><boxGeometry args={[1.16, 0.8, 0.76]} /><meshStandardMaterial color="#d6e8ee" transparent opacity={0.13} roughness={0.05} metalness={0.1} depthWrite={false} /></mesh>
        <mesh geometry={frame}><meshStandardMaterial color="#8c8f93" metalness={0.7} roughness={0.35} /></mesh>
        <mesh position={[0, 1.74, 0]} rotation={[Math.PI / 2, 0, 0]}><planeGeometry args={[1.0, 0.6]} /><meshBasicMaterial color="#ffeccc" toneMapped={false} /></mesh>
        <mesh position={[0, 0.62, 0.401]}><planeGeometry args={[0.5, 0.12]} /><meshStandardMaterial color="#3a332b" roughness={0.7} /></mesh>
        {done && <mesh position={[0.48, 0.99, 0.385]}><circleGeometry args={[0.05, 16]} /><meshBasicMaterial color="#3bb273" /></mesh>}
      </group>
      <spotLight ref={spot} position={[fx, 3.62, fz]} target={target} angle={0.42} penumbra={0.6} distance={6} decay={2} color="#ffe6c2" castShadow={false} />
      <primitive object={target} position={[x, 1.0, z]} />
    </>
  );
}

/** Duvar panosu: dönemi, başlığı ve metni yazan açık renkli müze panosu (duvara asılı) */
function Panel({ e }: { e: Exhibit }) {
  const map = useMemo(() => infoPanelTexture(e.name, e.era, e.text), [e]);
  useEffect(() => () => map.dispose(), [map]);
  const a = e.angle + 0.33, r = INNER_R - 0.06;
  return (
    <group position={[Math.cos(a) * r, 1.55, Math.sin(a) * r]} rotation={[0, -a - Math.PI / 2, 0]}>
      <mesh position={[0, 0, -0.012]}><boxGeometry args={[0.66, 0.9, 0.02]} /><meshStandardMaterial color="#2a2522" roughness={0.6} /></mesh>
      <mesh><planeGeometry args={[0.62, 0.853]} /><meshStandardMaterial map={map} roughness={0.8} /></mesh>
    </group>
  );
}

export default function ExhibitScene({ seen, near, open }: { seen: string[]; near: string | null; open: boolean }) {
  const { camera, scene } = useThree();
  const targets = useMemo(() => EXHIBITS.map(() => new THREE.Object3D()), []);

  const built = useMemo(() => {
    const holes: Hole[] = [
      ...WINDOW_A.map((a) => ({ a, hw: WIN_MOUTH.w / 2, sill: WIN_MOUTH.sill, spring: WIN_MOUTH.spring })),
      { a: EXIT_ANGLE, hw: DOOR_MOUTH.w / 2, sill: DOOR_MOUTH.sill, spring: DOOR_MOUTH.spring },
    ];
    const wallMat = withHoles(rubbleMaterial('#f3ece2', THREE.BackSide), holes);
    const rubble = rubbleMaterial('#f3ece2', THREE.DoubleSide);
    const brick = brickMaterial('#f2e2d8', THREE.DoubleSide);
    const floor = slabMaterial('#f2e9da'); floor.roughness = 0.5;
    const sill = slabMaterial('#e8dcc6'); sill.side = THREE.DoubleSide;
    const view = new THREE.MeshBasicMaterial({ map: windowViewTexture(), toneMapped: false, side: THREE.DoubleSide });
    const glow = new THREE.MeshBasicMaterial({ color: '#f6dcae', toneMapped: false, side: THREE.DoubleSide });
    const shut = new THREE.MeshBasicMaterial({ color: '#1a1410', side: THREE.DoubleSide });
    const led = new THREE.MeshBasicMaterial({ color: '#ffd9a0', toneMapped: false });
    const metal = new THREE.MeshStandardMaterial({ color: '#1f1f21', metalness: 0.6, roughness: 0.45 });
    const wash = new THREE.MeshBasicMaterial({ color: '#ffc98a', alphaMap: fadeAlphaTexture(), transparent: true, opacity: 0.28, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
    const marble = new THREE.MeshStandardMaterial({ color: '#cfccc5', roughness: 0.55 });

    const walls = meterUV(new THREE.CylinderGeometry(INNER_R, INNER_R, SPRING + 0.05, 64, 1, true), Math.PI * 2 * INNER_R, SPRING + 0.05).translate(0, (SPRING + 0.05) / 2, 0);
    // tuğla basık kubbe: tuğla sıraları halka halka (UV: u = çevre boyunca m, v = meridyen boyunca m)
    const dome = (() => {
      const segA = 64, segT = 12, pos: number[] = [], uv: number[] = [], idx: number[] = [];
      for (let j = 0; j <= segT; j++) {
        const t = (j / segT) * Math.PI / 2, r = INNER_R * Math.cos(t), y = SPRING + DOME_RISE * Math.sin(t);
        const v = (j / segT) * (Math.PI / 2) * Math.sqrt((INNER_R ** 2 + DOME_RISE ** 2) / 2);
        for (let i = 0; i <= segA; i++) { const a = (i / segA) * Math.PI * 2; pos.push(Math.cos(a) * r, y, Math.sin(a) * r); uv.push(a * Math.max(r, 0.6), v); }
        if (j) for (let i = 1; i <= segA; i++) { const a = j * (segA + 1) + i, b = a - (segA + 1); idx.push(b - 1, a - 1, b, b, a - 1, a); }
      }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
    })();
    const fl = new THREE.CircleGeometry(INNER_R + 0.05, 64).rotateX(-Math.PI / 2);
    { const uv = fl.attributes.uv as THREE.BufferAttribute; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 2 * INNER_R, uv.getY(i) * 2 * INNER_R); }

    const rub: THREE.BufferGeometry[] = [], bri: THREE.BufferGeometry[] = [dome], stones: THREE.BufferGeometry[] = [], views: THREE.BufferGeometry[] = [];
    for (const a of WINDOW_A) {
      const e = embrasure(radialFrame(a, INNER_R), WIN_MOUTH, WIN_END, TOWER.wall, -0.05);
      rub.push(e.jambs); bri.push(e.arch); stones.push(e.sill); views.push(e.cap);
    }
    const door = embrasure(radialFrame(EXIT_ANGLE, INNER_R), DOOR_MOUTH, { ...DOOR_MOUTH, w: 1.1 }, 1.8, -0.05);
    rub.push(door.jambs); bri.push(door.arch); stones.push(door.sill);

    // kubbe eteğinde LED'li silme: kubbeyi aşağıdan yıkayan sıcak ışık (toplamalı bant)
    const cornice = new THREE.CylinderGeometry(INNER_R - 0.12, INNER_R - 0.12, 0.12, 64, 1, true).translate(0, SPRING - 0.06, 0);
    const ledRing = new THREE.TorusGeometry(INNER_R - 0.13, 0.015, 4, 96).rotateX(Math.PI / 2).translate(0, SPRING + 0.005, 0);
    const washBand = new THREE.CylinderGeometry(INNER_R * 0.86, INNER_R - 0.02, 0.9, 64, 1, true).translate(0, SPRING + 0.45, 0);
    { const uv = washBand.attributes.uv as THREE.BufferAttribute; for (let i = 0; i < uv.count; i++) uv.setY(i, 1 - uv.getY(i)); }
    // tavandaki spot rayı (halka), askı çubukları ve spot gövdeleri
    const track: THREE.BufferGeometry[] = [new THREE.TorusGeometry(2.7, 0.025, 6, 96).rotateX(Math.PI / 2).translate(0, 3.7, 0)];
    for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + 0.3 + Math.PI / 4; track.push(new THREE.CylinderGeometry(0.008, 0.008, 1.2, 4).translate(Math.cos(a) * 2.7, 4.3, Math.sin(a) * 2.7)); }
    for (const e of EXHIBITS) {
      const fx = Math.cos(e.angle) * 2.7, fz = Math.sin(e.angle) * 2.7, dir = new THREE.Vector3(Math.cos(e.angle) * 1.2, -2.6, Math.sin(e.angle) * 1.2).normalize();
      track.push(new THREE.CylinderGeometry(0.05, 0.06, 0.18, 10).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, -1, 0), dir)).translate(fx, 3.62, fz));
    }
    // Galata surlarından mermer kitabeler (temsilî): duvara asılı levha
    const plaqueBacks = merge(PLAQUES.map((a) => new THREE.BoxGeometry(0.84, 0.64, 0.06).rotateY(-a - Math.PI / 2).translate(Math.cos(a) * (INNER_R - 0.05), 1.6, Math.sin(a) * (INNER_R - 0.05))));

    return {
      mats: { wallMat, rubble, brick, floor, sill, view, glow, shut, led, metal, wash, marble },
      geo: { walls, rubble: merge(rub), brick: merge(bri), stones: merge(stones), floor: fl, views: merge(views), doorCap: door.cap, cornice, ledRing, washBand, track: merge(track), plaqueBacks },
    };
  }, []);
  const plaqueMaps = useMemo(() => PLAQUES.map((_, i) => plaqueTexture(31 + i * 17)), []);
  useEffect(() => () => {
    Object.values(built.geo).forEach((g) => g.dispose()); Object.values(built.mats).forEach((m) => m.dispose()); plaqueMaps.forEach((t) => t.dispose());
  }, [built, plaqueMaps]);

  useEffect(() => {
    scene.background = new THREE.Color('#2a2420'); scene.fog = null;
    (camera as THREE.PerspectiveCamera).fov = 68; (camera as THREE.PerspectiveCamera).updateProjectionMatrix();
  }, [camera, scene]);

  const { mats: m, geo: g } = built;
  return (
    <group>
      <ambientLight intensity={0.32} color="#f3e3c8" />
      <hemisphereLight args={['#fff2da', '#3a2d22', 0.4]} />
      <mesh geometry={g.walls} material={m.wallMat} />
      <mesh geometry={g.rubble} material={m.rubble} />
      <mesh geometry={g.brick} material={m.brick} />
      <mesh geometry={g.stones} material={m.sill} />
      <mesh geometry={g.floor} material={m.floor} />
      <mesh geometry={g.views} material={m.view} />
      <mesh geometry={g.cornice} material={m.sill} />
      <mesh geometry={g.ledRing} material={m.led} />
      <mesh geometry={g.washBand} material={m.wash} renderOrder={3} />
      <mesh geometry={g.track} material={m.metal} />
      <mesh geometry={g.plaqueBacks} material={m.marble} />
      {PLAQUES.map((a, i) => (
        <mesh key={a} position={[Math.cos(a) * (INNER_R - 0.085), 1.6, Math.sin(a) * (INNER_R - 0.085)]} rotation={[0, -a - Math.PI / 2, 0]}>
          <planeGeometry args={[0.8, 0.6]} /><meshStandardMaterial map={plaqueMaps[i]} roughness={0.55} />
        </mesh>))}
      {EXHIBITS.map((e, i) => <Vitrine key={e.id} e={e} done={seen.includes(e.id)} active={near === e.id} target={targets[i]} />)}
      {EXHIBITS.map((e) => <Panel key={e.id} e={e} />)}
      {/* terasa çıkan merdivenin kapısı: kalın duvardan geçen kısa tünel, ucu aydınlık */}
      <mesh geometry={g.doorCap} material={open ? m.glow : m.shut} />
      {open && <pointLight position={[Math.cos(EXIT_ANGLE) * (INNER_R - 0.6), 1.4, Math.sin(EXIT_ANGLE) * (INNER_R - 0.6)]} intensity={7} distance={6} color="#ffcf8a" />}
      <pointLight position={[0, 3.3, 0]} intensity={5} distance={8} decay={2} color="#ffe2b4" />
    </group>
  );
}
