/**
 * Şeref Holü görevi (çizim): bayrak sehpası, ışık halkaları, elde taşınan katlı bayrak ve lahde örtülen bayrak.
 * Mantık: interior.ts (questInteract) + interact.ts. Örtü, lahit üstüne ve iki yanına sarkan kumaş olarak
 * köşe köşe hesaplanır (48×24 ağ): havadan iner, dalgalanarak oturur, sonra hafifçe nefes alır.
 */
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { useMonumentStore } from '../store';
import { FLAG_STAND, HALL, SARCOPHAGUS, SARC_PLINTH, SARC_SIZE, SARC_TOP } from './interior';
import { flagTexture } from './materials';

const FLAG_W = 4.6, FLAG_L = 3.3;           // 3:2 bayrak: boyu lahit boyunca, eni lahdin üstünden iki yana sarkar

/** Katlı bayrak: kırmızı kumaş blok, üstünde ay-yıldızlı yüz */
function FoldedFlag({ scale = 1 }: { scale?: number }) {
  const tex = useMemo(() => flagTexture(), []);
  return (
    <group scale={scale}>
      <mesh castShadow><boxGeometry args={[0.9, 0.12, 0.6]} /><meshStandardMaterial color="#c4121c" roughness={0.9} /></mesh>
      <mesh position={[0, 0.062, 0]} rotation-x={-Math.PI / 2}><planeGeometry args={[0.88, 0.58]} /><meshStandardMaterial map={tex} roughness={0.9} /></mesh>
    </group>
  );
}

/** Işık halkası: yönlendirir, nefes alır */
function Beacon({ position, radius = 0.9 }: { position: [number, number, number]; radius?: number }) {
  const ref = useRef<THREE.Mesh>(null!);
  useFrame(({ clock }) => { const m = ref.current.material as THREE.MeshBasicMaterial; m.opacity = 0.35 + 0.25 * Math.sin(clock.elapsedTime * 3); ref.current.scale.setScalar(1 + 0.06 * Math.sin(clock.elapsedTime * 3)); });
  return (
    <group position={position}>
      <mesh ref={ref} rotation-x={-Math.PI / 2}><ringGeometry args={[radius * 0.8, radius, 40]} /><meshBasicMaterial color="#ffd98a" transparent opacity={0.5} depthWrite={false} blending={THREE.AdditiveBlending} side={THREE.DoubleSide} /></mesh>
      <mesh position={[0, 1.5, 0]}><cylinderGeometry args={[radius * 0.55, radius * 0.55, 3, 20, 1, true]} /><meshBasicMaterial color="#ffd98a" transparent opacity={0.1} depthWrite={false} blending={THREE.AdditiveBlending} side={THREE.DoubleSide} /></mesh>
    </group>
  );
}

/** Elde taşınan bayrak: kameranın sağ altında, yürüdükçe hafifçe sallanır */
function CarriedFlag() {
  const ref = useRef<THREE.Group>(null!);
  const camera = useThree((s) => s.camera);
  const v = useMemo(() => new THREE.Vector3(), []);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    v.set(0.3 + Math.sin(t * 1.3) * 0.01, -0.3 + Math.sin(t * 2.1) * 0.012, -0.75);
    ref.current.position.copy(camera.localToWorld(v)); ref.current.quaternion.copy(camera.quaternion); ref.current.rotateX(0.35); ref.current.rotateY(-0.25);
  });
  return <group ref={ref}><FoldedFlag scale={0.4} /></group>;
}

/** Lahdin üzerine örtülen bayrak */
function DrapedFlag() {
  const geo = useRef<THREE.PlaneGeometry>(null!);
  const t0 = useRef<number | null>(null);
  const base = useMemo(() => { const g = new THREE.PlaneGeometry(1, 1, 48, 24); return Float32Array.from(g.attributes.uv.array); }, []);
  const tex = useMemo(() => flagTexture(), []);
  const hw = SARC_SIZE[2] / 2 + 0.14;                // üst kapağın (silmenin) dışından sarkar; bayrak lahdin boyunca (hol ekseni) serilir
  useFrame(({ clock }) => {
    const g = geo.current; if (!g) return;
    t0.current ??= clock.elapsedTime;
    const t = clock.elapsedTime, p = Math.min(1, (t - t0.current) / 2.8), e = 1 - Math.pow(1 - p, 3), pos = g.attributes.position as THREE.BufferAttribute;
    const breath = 0.004 * Math.sin(t * 0.8);
    for (let i = 0; i < pos.count; i++) {
      const u = base[i * 2], v = base[i * 2 + 1], a = (v - 0.5) * FLAG_W, L = (u - 0.5) * FLAG_L;
      const d = Math.max(0, Math.abs(a) - hw);                                    // lahdin kenarından aşağı sarkan kısım
      let x = Math.sign(a) * (d > 0 ? hw + 0.03 + d * 0.04 * Math.sin(L * 3 + 1) + 0.012 * d * Math.sin(L * 11) : Math.abs(a)) * (0.55 + 0.45 * e);
      if (a === 0) x = 0;
      let y = SARC_TOP + 0.03 + (d > 0 ? -d : 0) + breath * (1 + d);
      y += 0.018 * e * Math.sin(L * 9 + a * 5) * (d > 0 ? 1.4 : 0.5);              // kıvrımlar
      const lift = (1 - e) * 1.6, billow = Math.sin(L * 1.7 + t * 3.0) * 0.25 + 0.75;   // havadan iniş
      y += lift * billow * (1 - Math.min(1, d * 0.6));
      const z = L * (0.6 + 0.4 * e) + Math.sin(a * 2 + t * 2.4) * 0.12 * (1 - e);
      pos.setXYZ(i, x, y, z);
    }
    pos.needsUpdate = true; g.computeVertexNormals();
  });
  return (
    <mesh frustumCulled={false} position={[SARCOPHAGUS[0], 0, 0]} rotation-y={Math.PI / 2} receiveShadow castShadow>{/* köşeler karede hesaplanır: ilk sınır küresi yerde kaldığı için kırpma kapalı */}
      <planeGeometry ref={geo} args={[1, 1, 48, 24]} />
      <meshPhysicalMaterial map={tex} side={THREE.DoubleSide} roughness={0.85} sheen={1} sheenRoughness={0.5} sheenColor={new THREE.Color('#ffb0a8')} />
    </mesh>
  );
}

export function QuestVisuals() {
  const quest = useMonumentStore((s) => s.quest), walking = useMonumentStore((s) => s.mode === 'walk'), level = useMonumentStore((s) => s.level);
  const stand = useMemo(() => new THREE.MeshStandardMaterial({ color: '#e6dec9', roughness: 0.35 }), []);
  useEffect(() => () => stand.dispose(), [stand]);
  if (level !== 'out') return null;
  const [sx, sy, sz] = FLAG_STAND;
  return (
    <group>
      {/* sehpa her zaman durur; bayrak alınınca boşalır */}
      <mesh position={[sx, sy + 0.45, sz]} material={stand} castShadow receiveShadow><boxGeometry args={[1.25, 0.9, 0.9]} /></mesh>
      <mesh position={[sx, sy + 0.92, sz]} material={stand}><boxGeometry args={[1.4, 0.05, 1.05]} /></mesh>
      {quest === 'start' && <><group position={[sx, sy + 1.0, sz]}><FoldedFlag /></group><Beacon position={[sx, sy + 0.05, sz]} radius={1.3} /></>}
      {quest === 'carrying' && walking && <><CarriedFlag /><Beacon position={[HALL.x1 - SARC_PLINTH.len - 1.2, HALL.floorY + 0.05, 0]} radius={1.5} /></>}
      {quest === 'done' && <DrapedFlag />}
    </group>
  );
}
