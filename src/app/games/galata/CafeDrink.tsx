/**
 * Kahvehanede masaya oturunca masaya gelen içecek: ince belli çay bardağı (tabağı, şekeri) ya da fincanda Türk kahvesi
 * (tabak, bir bardak su, lokum). "Yudumla" basınca bardak kameraya doğru kalkar, sonra yerine iner; her yudumda
 * içecek biraz azalır (SIPS yudumda biter, kahvenin dibinde telve kalır).
 */
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';

export type Drink = 'cay' | 'kahve';
const TABLE_Y = 0.76;
/** Bir bardak / fincan kaç yudumda biter */
export const SIPS = 6;

function teaGlass() {
  // ince belli bardak: dönel profil (r, y)
  const pts = [[0.0, 0], [0.026, 0], [0.028, 0.01], [0.021, 0.035], [0.018, 0.05], [0.022, 0.07], [0.03, 0.1], [0.031, 0.105]].map(([r, y]) => new THREE.Vector2(r, y));
  return new THREE.LatheGeometry(pts, 20);
}

export default function CafeDrink({ at, toward, kind, sip }: { at: [number, number]; toward: [number, number]; kind: Drink; sip: number }) {
  const { camera } = useThree();
  const cup = useRef<THREE.Group>(null!);
  const anim = useRef({ sip, t: 99, level: 1 });
  const tea = useRef<THREE.Mesh>(null!), coffee = useRef<THREE.Mesh>(null!);
  useEffect(() => { anim.current.level = 1; }, [kind]);
  // masada, masa ortasından oturana doğru 0,18 m
  const home = useMemo(() => { const dx = toward[0] - at[0], dz = toward[1] - at[1], l = Math.hypot(dx, dz) || 1; return new THREE.Vector3(at[0] + (dx / l) * 0.18, TABLE_Y, at[1] + (dz / l) * 0.18); }, [at, toward]);
  const side = useMemo(() => { const dx = toward[0] - at[0], dz = toward[1] - at[1], l = Math.hypot(dx, dz) || 1; return new THREE.Vector3(-dz / l, 0, dx / l); }, [at, toward]);
  const M = useMemo(() => ({
    glass: new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.05, transmission: 0.85, transparent: true, opacity: 0.35, depthWrite: false }),
    tea: new THREE.MeshStandardMaterial({ color: '#8f2a12', roughness: 0.15, transparent: true, opacity: 0.88 }),
    porcelain: new THREE.MeshStandardMaterial({ color: '#fbfaf6', roughness: 0.3 }),
    rim: new THREE.MeshStandardMaterial({ color: '#c9a24a', roughness: 0.3, metalness: 0.8 }),
    coffee: new THREE.MeshStandardMaterial({ color: '#3a2416', roughness: 0.6 }),
    water: new THREE.MeshPhysicalMaterial({ color: '#eef6f8', roughness: 0.05, transmission: 0.9, transparent: true, opacity: 0.3, depthWrite: false }),
    lokum: new THREE.MeshStandardMaterial({ color: '#f2b8c6', roughness: 0.8 }),
    sugar: new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.9 }),
  }), []);
  const geo = useMemo(() => ({ glass: teaGlass() }), []);
  useEffect(() => () => { Object.values(M).forEach((m) => m.dispose()); geo.glass.dispose(); }, [M, geo]);
  const v = useMemo(() => ({ p: new THREE.Vector3(), f: new THREE.Vector3() }), []);

  useFrame((_, dt) => {
    const A = anim.current; if (A.sip !== sip) { A.sip = sip; A.t = 0; }
    A.t += dt;
    // 0–0,6 s kalk, 0,6–1,6 s ağızda, 1,6–2,2 s in
    const k = A.t < 0.6 ? A.t / 0.6 : A.t < 1.6 ? 1 : A.t < 2.2 ? 1 - (A.t - 1.6) / 0.6 : 0, e = k * k * (3 - 2 * k);
    camera.getWorldDirection(v.f); v.p.copy(camera.position).addScaledVector(v.f, 0.32); v.p.y -= 0.1;
    cup.current.position.lerpVectors(home, v.p, e);
    cup.current.rotation.set(0, 0, 0); cup.current.rotateOnWorldAxis(side, -e * 0.7);   // bardak eğilir
    // içecek ağızdayken azalır: hedef düzeye yaklaş
    const target = Math.max(0, 1 - sip / SIPS);
    if (sip === 0) A.level = 1; else if (A.t > 0.6 && A.t < 1.6 && A.level > target) A.level = Math.max(target, A.level - dt / (SIPS * 0.9));   // bir yudum ≈ 0,9 s
    const L = A.level;
    if (tea.current) { const h = 0.078 * L; tea.current.visible = L > 0.01; tea.current.scale.set(1, Math.max(L, 0.001), 1); tea.current.position.y = 0.009 + h / 2; }
    if (coffee.current) { const y = 0.012 + 0.04 * L; coffee.current.position.y = y; coffee.current.scale.setScalar(0.79 + 0.21 * L); (coffee.current.material as THREE.MeshStandardMaterial).color.set(L < 0.02 ? '#241710' : '#3a2416'); }
  });

  return (
    <group>
      {/* tabak masada kalır */}
      <mesh position={home} material={M.porcelain}><cylinderGeometry args={[0.065, 0.05, 0.012, 24]} /></mesh>
      {kind === 'cay' && <mesh position={home.clone().addScaledVector(side, 0.09).setY(TABLE_Y + 0.012)} material={M.sugar}><boxGeometry args={[0.016, 0.016, 0.016]} /></mesh>}
      {kind === 'kahve' && <>
        <group position={home.clone().addScaledVector(side, 0.14)}>
          <mesh position={[0, 0.05, 0]} material={M.water}><cylinderGeometry args={[0.03, 0.026, 0.1, 16, 1, true]} /></mesh>
          <mesh position={[0, 0.04, 0]}><cylinderGeometry args={[0.028, 0.025, 0.075, 16]} /><meshStandardMaterial color="#dcecf2" transparent opacity={0.35} /></mesh>
        </group>
        <group position={home.clone().addScaledVector(side, -0.14)}>
          <mesh position={[0, 0.005, 0]} material={M.porcelain}><cylinderGeometry args={[0.045, 0.04, 0.008, 18]} /></mesh>
          {[[-0.012, 0], [0.014, 0.008]].map(([a, b], i) => <mesh key={i} position={[a, 0.02, b]} material={M.lokum}><boxGeometry args={[0.022, 0.022, 0.022]} /></mesh>)}
        </group>
      </>}
      <group ref={cup}>
        {kind === 'cay' ? <>
          <mesh geometry={geo.glass} material={M.glass} position={[0, 0.006, 0]} />
          <mesh ref={tea} position={[0, 0.048, 0]} material={M.tea}><cylinderGeometry args={[0.027, 0.024, 0.078, 18]} /></mesh>
          <mesh position={[0, 0.112, 0]} rotation={[Math.PI / 2, 0, 0]} material={M.rim}><torusGeometry args={[0.031, 0.0018, 4, 24]} /></mesh>
        </> : <>
          <mesh position={[0, 0.03, 0]} material={M.porcelain}><cylinderGeometry args={[0.03, 0.022, 0.05, 20, 1, true]} /></mesh>
          <mesh position={[0, 0.006, 0]} material={M.porcelain}><cylinderGeometry args={[0.022, 0.022, 0.004, 16]} /></mesh>
          <mesh ref={coffee} position={[0, 0.052, 0]} rotation={[-Math.PI / 2, 0, 0]} material={M.coffee}><circleGeometry args={[0.028, 20]} /></mesh>
          <mesh position={[0, 0.055, 0]} rotation={[Math.PI / 2, 0, 0]} material={M.rim}><torusGeometry args={[0.03, 0.0015, 4, 24]} /></mesh>
          <mesh position={[0.036, 0.03, 0]} material={M.porcelain}><torusGeometry args={[0.011, 0.003, 4, 10]} /></mesh>
        </>}
      </group>
    </group>
  );
}
