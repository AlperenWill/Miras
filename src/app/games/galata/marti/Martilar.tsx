/**
 * Galata'nın martıları: kulenin çevresinde süzülenler, teras küpeştesine ve meydana konanlar. Konanlar yaklaşınca havalanır, bir süre
 * uçup geri döner. Tek çizim çağrısıyla uçanlar, tek çağrıyla konanlar; kanat çırpma köşe gölgelendiricisinde. Sesleri AudioManager'da
 * uzaklığa ve yöne göre çalınır.
 */
import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { galataAudio } from '../AudioManager';
import { TOWER } from '../dungeon';
import { dunya } from '../dunya';
import { BILEK, KONAK, OMUZ, konmusMarti, ucanMarti, ucusta, type Orgu, type Poz, type Ucus } from './marti';

interface Marti { u: Ucus; /** konduğu yer; yoksa hep uçar */ ev?: { x: number; y: number; z: number; yaw: number }; w: number; hedef: 0 | 1; kalan: number; cirp: number; ses: number; x: number; y: number; z: number; yaw: number; yatis: number }
const RAY = TOWER.terraceY + 1.225, TERAS = [0.55, 2.2, 3.9, 5.3];
function suru(): Marti[] {
  const m = (u: Ucus, ev?: Marti['ev']): Marti => ({ u, ev, w: ev ? 0 : 1, hedef: ev ? 0 : 1, kalan: 0, cirp: u.faz * 9, ses: 2 + u.faz * 3, x: ev?.x ?? 0, y: ev?.y ?? 0, z: ev?.z ?? 0, yaw: ev?.yaw ?? 0, yatis: 0 });
  return [
    ...[[17, 49, 8, 1], [15.5, 46.5, 7, -1], [24, 53, 8.5, 1], [30, 44, 9, -1], [22, 33, 8, 1], [46, 72, 10, -1], [20, 47.5, 8, 1], [17, 25, 7.5, 1]].map(([R, y, hiz, yon], i) => m({ cx: 0, cz: 0, R, y, hiz, yon: yon as 1 | -1, faz: (i * 2.4) % 6.28 })),
    ...TERAS.map((a, i) => m({ cx: 0, cz: 0, R: 23 + i * 2, y: 49 + i * 1.5, hiz: 8, yon: i % 2 ? 1 : -1, faz: i }, { x: Math.cos(a) * 8.74, y: RAY, z: Math.sin(a) * 8.74, yaw: Math.PI / 2 - a + (i % 2 ? 0.5 : -0.7) })),
    ...KONAK.map(([x, z], i) => m({ cx: 0, cz: 0, R: 17.5, y: 27 + i * 2, hiz: 7.5, yon: i % 2 ? 1 : -1, faz: i }, { x, y: 0.02, z, yaw: i * 2.1 })),
  ];
}
function orgu(o: Orgu, n: number) {
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(o.pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(o.renk, 3)); g.setAttribute('aKanat', new THREE.Float32BufferAttribute(o.kanat, 1)); g.setIndex(o.idx); g.computeVertexNormals();
  const uc = new THREE.InstancedBufferAttribute(new Float32Array(n * 2), 2); uc.setUsage(THREE.DynamicDrawUsage); g.setAttribute('aUcus', uc);
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.75, side: THREE.DoubleSide });
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
      attribute float aKanat; attribute vec2 aUcus;
      void kanat(inout vec3 p, inout vec3 n) {
        float d = abs(aKanat); if (d <= ${OMUZ}) return; float s = sign(aKanat), a = 0.10 + aUcus.y * (0.12 + 0.62 * sin(aUcus.x)), b = -0.12 + aUcus.y * 0.5 * sin(aUcus.x - 1.15);
        vec2 q = vec2(d, p.y - 0.03), m = vec2(n.x * s, n.y); float w = smoothstep(${BILEK - 0.04}, ${BILEK + 0.04}, d);
        vec2 c = vec2(${BILEK}, 0.0), r = q - c; float cb = cos(b * w), sb = sin(b * w); q = c + mat2(cb, sb, -sb, cb) * r; m = mat2(cb, sb, -sb, cb) * m;
        c = vec2(${OMUZ}, 0.0); r = q - c; float ca = cos(a), sa = sin(a); q = c + mat2(ca, sa, -sa, ca) * r; m = mat2(ca, sa, -sa, ca) * m;
        p.x = q.x * s; p.y = q.y + 0.03; n.x = m.x * s; n.y = m.y;
      }`).replace('#include <beginnormal_vertex>', 'vec3 kP = position, objectNormal = normal; kanat(kP, objectNormal);').replace('#include <begin_vertex>', 'vec3 transformed = kP;');
  };
  const mesh = new THREE.InstancedMesh(g, m, n); mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage); mesh.frustumCulled = false; mesh.count = 0; return { mesh, uc };
}
const yum = (u: number) => u * u * (3 - 2 * u), aci = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));

export default function Martilar() {
  const S = useMemo(() => { const L = suru(); return { L, uc: orgu(ucanMarti(), L.length), kon: orgu(konmusMarti(), L.length), p: {} as Poz, m: new THREE.Matrix4(), q: new THREE.Quaternion(), e: new THREE.Euler(0, 0, 0, 'YXZ'), v: new THREE.Vector3(), o: new THREE.Vector3(1.12, 1.12, 1.12), g: new THREE.Vector3(), c: new THREE.Vector3() }; }, []);
  useEffect(() => () => { for (const x of [S.uc, S.kon]) { x.mesh.geometry.dispose(); (x.mesh.material as THREE.Material).dispose(); x.mesh.dispose(); } }, [S]);
  useFrame(({ camera, clock }, ham) => {
    if (!dunya.disariAcik) return; const dt = Math.min(ham, 0.05), t = clock.elapsedTime; let nu = 0, nk = 0; S.c.setFromMatrixPosition(camera.matrixWorld); const e = camera.matrixWorld.elements;
    for (const b of S.L) {
      const uz = Math.hypot(b.x - S.c.x, b.y - S.c.y, b.z - S.c.z); let cirp = 0, yunus = 0;
      if (b.ev) {
        const a = Math.atan2(b.ev.z, b.ev.x);
        if (b.w === 0 && uz < 2.3) { b.hedef = 1; b.kalan = 18 + ((b.u.faz * 7) % 12); b.u.faz = a - ((t + 3) * b.u.hiz * b.u.yon) / b.u.R; galataAudio.marti(uz, 0, true); }   // yaklaşınca havalanır
        else if (b.w === 1 && (b.kalan -= dt) < 0) { const y = b.u.faz + ((t + 4) * b.u.hiz * b.u.yon) / b.u.R; if (Math.abs(aci(y - a)) < 0.12 && Math.hypot(b.ev.x - S.c.x, b.ev.y - S.c.y, b.ev.z - S.c.z) > 4.5) b.hedef = 0; }   // yuvasının hizasına gelince iner
        b.w = b.hedef ? Math.min(1, b.w + dt / 4.5) : Math.max(0, b.w - dt / 5.5);
      }
      if (b.w === 0 && b.ev) {
        b.x = b.ev.x; b.y = b.ev.y; b.z = b.ev.z; const k = Math.floor(t / 3.7 + b.u.faz), h = (n: number) => Math.sin(n * 91.7 + b.u.R) * 0.55, u = Math.min(1, (t / 3.7 + b.u.faz - k) * 6); b.yaw = b.ev.yaw + h(k - 1) + (h(k) - h(k - 1)) * yum(u); b.yatis = 0;   // ara ara başka yana döner
      } else {
        const P = ucusta(b.u, t, S.p), w = b.ev ? yum(b.w) : 1, x0 = b.x, z0 = b.z, y0 = b.y;
        if (b.ev && w < 1) { b.x = b.ev.x + (P.x - b.ev.x) * w; b.y = b.ev.y + (P.y - b.ev.y) * w + Math.sin(Math.PI * w) * 1.6; b.z = b.ev.z + (P.z - b.ev.z) * w; const dx = b.x - x0, dz = b.z - z0, D = Math.hypot(dx, dz); if (D > 1e-4) b.yaw += aci(Math.atan2(dx, dz) - b.yaw) * (1 - Math.exp(-dt * 5)); yunus = Math.max(-0.5, Math.min(0.6, Math.atan2(b.y - y0, D || 1))); b.yatis += (0 - b.yatis) * dt * 3; cirp = Math.max(P.cirp, 1 - Math.abs(b.w - 0.25) * 0.9); }
        else { b.x = P.x; b.y = P.y; b.z = P.z; b.yaw = P.yaw; yunus = P.yunus; b.yatis = P.yatis; cirp = P.cirp; }
        b.cirp += dt * (cirp > 0.02 ? 17 + 4 * cirp : 0);
      }
      if ((b.ses -= dt) < 0) { b.ses = 9 + Math.abs(Math.sin(t * 3.1 + b.u.faz)) * 16; if (uz < 90) { const dx = b.x - S.c.x, dy = b.y - S.c.y, dz = b.z - S.c.z; galataAudio.marti(uz, (dx * e[0] + dy * e[1] + dz * e[2]) / (uz || 1), false); } }
      const kon = b.w === 0 && !!b.ev, G = kon ? S.kon : S.uc, i = kon ? nk++ : nu++;
      S.m.compose(S.v.set(b.x, b.y + (kon ? 0 : 0.12), b.z), S.q.setFromEuler(S.e.set(-yunus, b.yaw, b.yatis)), S.o); G.mesh.setMatrixAt(i, S.m); G.uc.setXY(i, b.cirp, cirp);
    }
    for (const [G, n] of [[S.uc, nu], [S.kon, nk]] as const) { G.mesh.count = n; G.mesh.instanceMatrix.needsUpdate = true; G.uc.needsUpdate = true; }
  });
  return <><primitive object={S.uc.mesh} /><primitive object={S.kon.mesh} /></>;
}
