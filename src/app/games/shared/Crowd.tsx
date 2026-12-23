/**
 * Paylaşılan arka plan figürleri (Kız Kulesi'nin iskeletli karakteriyle): duranlar (oyuncu yaklaşınca başını çevirir),
 * sohbet edenler (dudak + jest; söz yok, yalnızca canlılık) ve döngüsel yolda yürüyenler. 55 m'den uzaktakiler çizilmez.
 *
 * İsteğe bağlı (verilmezse eski davranış aynen kalır; Topkapı ve Mudurnu bunları kullanmaz):
 *  - Walker.act: 'gaze' yukarıyı/bir eseri gösterir, 'photo' telefonla fotoğraf çeker (durakta ya da ara ara).
 *  - Walker.group: aynı gruptakiler aynı hızda yürür, aynı sürede durur → birlikte gezen aile / tur grubu.
 *  - lod: bu mesafeden (m) uzaktaki figür ~35 parçalı karakter yerine 3 parçalı basit figürle çizilir (çizim çağrısı düşer).
 *  - yieldTo: oyuncu yaklaşınca yürüyen yavaşlar ve kenara çekilir, duran yarım adım açılır (walkable ile duvara girmez).
 *  - cull: figürü kameradan bağımsız gizlemek için (ör. içerideyken avludakiler).
 */
import { useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { Character, newRig, type Palette } from '../kiz-kulesi/NPCController';
import { DIM } from '../kiz-kulesi/rig';
import type { V2 } from './nav';

export interface Walker {
  id: string; at: V2; yaw: number; y?: number; path?: V2[]; talk?: boolean; palette: Palette; speed?: number;
  act?: 'gaze' | 'photo'; target?: [number, number, number]; group?: string;
}
export interface CrowdOpts {
  lod?: number;
  yieldTo?: boolean;
  walkable?: (x: number, z: number, y: number) => boolean;
  cull?: (x: number, y: number, z: number, cam: THREE.Vector3) => boolean;
}
type PlayerRef = React.MutableRefObject<{ x: number; y?: number; z: number }>;
const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
const hash = (s: string) => { let h = 7; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 9973; return h; };
const _v = new THREE.Vector3(), _sh = new THREE.Vector3();

/* ---------- uzak figür: tek renkli köşe boyalı gövde + iki bacak (3 çizim çağrısı), malzeme herkes için ortak ---------- */
const FAR_MAT = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85 });
const PHONE_MAT = new THREE.MeshStandardMaterial({ color: '#1d1f24', roughness: 0.4, emissive: '#9fc4ff', emissiveIntensity: 0.25 });
const PHONE_GEO = new THREE.BoxGeometry(0.075, 0.15, 0.012);
const farCache = new WeakMap<Palette, { body: THREE.BufferGeometry; leg: THREE.BufferGeometry }>();
function paint(g: THREE.BufferGeometry, hex: string) {
  const geo = g.index ? g.toNonIndexed() : g, c = new THREE.Color(hex), n = geo.attributes.position.count, a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; }
  geo.setAttribute('color', new THREE.BufferAttribute(a, 3)); geo.deleteAttribute('uv'); return geo;
}
function farGeometry(p: Palette) {
  const hit = farCache.get(p); if (hit) return hit;
  const H = DIM.hip, T = DIM.torso, hr = DIM.headR, cloth = p.kaftan ?? p.top, parts: THREE.BufferGeometry[] = [];
  const add = (g: THREE.BufferGeometry, col: string, x: number, y: number, z = 0, sx = 1, sy = 1, sz = 1) => { g.scale(sx, sy, sz); g.translate(x, y, z); parts.push(paint(g, col)); };
  add(new THREE.CylinderGeometry(0.16, 0.14, T, 8), cloth, 0, H + T / 2, 0, 1, 1, 0.72);                       // gövde
  add(new THREE.BoxGeometry(0.3, 0.14, 0.18), p.kaftan ? cloth : p.pants, 0, H, 0);                               // kalça
  if (p.kaftan) add(new THREE.CylinderGeometry(0.15, 0.32, 0.86, 10, 1, true), cloth, 0, H - 0.42, 0, 1, 1, 0.82); // kaftan eteği
  for (const s of [-1, 1]) {
    add(new THREE.CylinderGeometry(0.045, 0.04, 0.56, 6), cloth, s * 0.2, H + T - 0.36, 0);                       // kol
    add(new THREE.SphereGeometry(0.045, 6, 4), p.skin, s * 0.2, H + T - 0.66, 0);                                 // el
  }
  add(new THREE.CylinderGeometry(0.045, 0.05, 0.1, 6), p.skin, 0, H + T + 0.04, 0);                               // boyun
  add(new THREE.SphereGeometry(hr, 10, 8), p.skin, 0, H + T + 0.185, 0);                                          // baş
  if (p.hat === 'yemeni') add(new THREE.SphereGeometry(hr * 1.14, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.62), p.hatColor ?? cloth, 0, H + T + 0.19, 0.012, 1, 1.12, 1);
  else if (p.hat === 'sarik') add(new THREE.SphereGeometry(0.15, 10, 6), p.hatColor ?? '#fff', 0, H + T + 0.26, 0, 1, 0.6, 1);
  else add(new THREE.SphereGeometry(hr * 1.06, 10, 6, 0, Math.PI * 2, 0, Math.PI * 0.45), p.hair, 0, H + T + 0.2, 0.01);
  if (p.beard) add(new THREE.SphereGeometry(0.07, 6, 5), p.beard, 0, H + T + 0.11, -0.07, 1, 1.1, 0.75);
  const body = mergeGeometries(parts)!; body.computeVertexNormals();
  const legParts = [paint(new THREE.CylinderGeometry(0.068, 0.05, H - 0.06, 6).translate(0, -(H - 0.06) / 2, 0), p.pants), paint(new THREE.BoxGeometry(0.1, 0.07, 0.24).translate(0, -H + 0.035, -0.04), p.shoes)];
  const leg = mergeGeometries(legParts)!; leg.computeVertexNormals();
  const out = { body, leg }; farCache.set(p, out); return out;
}

/** Duran kişinin gideceği ikinci yer: baktığı yöne dik, 1,2–2,2 m ötede ve yolu açık (yoksa null) */
function yanAdim(e: Walker, i: number, walkable: NonNullable<CrowdOpts['walkable']>, y: number): V2 | null {
  for (const R of i % 2 ? [2.2, -2.2, 1.2, -1.2] : [-1.8, 1.8, -1.2, 1.2]) { const dx = Math.cos(e.yaw) * R, dz = -Math.sin(e.yaw) * R; if ([0.25, 0.5, 0.75, 1, 1.15].every((k) => walkable(e.at[0] + dx * k, e.at[1] + dz * k, y))) return [e.at[0] + dx, e.at[1] + dz]; }
  return null;
}

function Person({ e, i, player, o }: { e: Walker; i: number; player: PlayerRef; o: CrowdOpts }) {
  const rig = useRef(Object.assign(newRig(e.at[0], e.at[1], e.yaw), { y: e.y ?? 0 })), root = useRef<THREE.Group>(null!);
  const near = useRef<THREE.Group>(null!), far = useRef<THREE.Group>(null!), legL = useRef<THREE.Mesh>(null!), legR = useRef<THREE.Mesh>(null!), phone = useRef<THREE.Mesh>(null!);
  // bx/bz: yol üzerindeki taban konum; ox/oz: oyuncuya yol verme sapması; act: davranış sayacı
  const st = useRef({ k: 1, pause: 0, chat: 2 + i * 1.7, bx: e.at[0], bz: e.at[1], ox: 0, oz: 0, act: 3 + ((i * 5) % 9), acting: false, git: null as V2 | null, uzakta: false, ph: 0, full: true });
  const look = useMemo(() => new THREE.Vector3(), []), pt = useMemo(() => new THREE.Vector3(), []);
  const geo = useMemo(() => (o.lod ? farGeometry(e.palette) : null), [o.lod, e.palette]);
  const gk = e.group ? hash(e.group) : i;
  // lod varken ayrıntılı karakter ilk kez yaklaşınca kurulur (uzakta kalanlar için doku/malzeme hiç üretilmez)
  const [mounted, setMounted] = useState(!o.lod);
  useFrame(({ camera, clock }, raw) => {
    const dt = Math.min(raw, 0.05), r = rig.current, s = st.current, t = clock.elapsedTime;
    const d = camera.position.distanceTo(_v.set(r.x, r.y + 1, r.z));
    root.current.visible = d < 55 && (!o.cull || o.cull(r.x, r.y, r.z, camera.position));
    if (!root.current.visible) return;
    let walking = false;
    if (e.path) {
      if (s.pause > 0) { s.pause -= dt; r.speed = 0; }
      else {
        const [tx, tz] = e.path[s.k], dx = tx - s.bx, dz = tz - s.bz, dd = Math.hypot(dx, dz);
        let v = e.speed ?? 1.15 + (gk % 3) * 0.1;
        if (dd < 0.2) { s.k = (s.k + 1) % e.path.length; if (s.k === 0 || s.k === Math.floor(e.path.length / 2)) s.pause = 1.5 + (gk % 4) + (e.act ? 2.5 : 0); }
        else {
          if (o.yieldTo) {   // oyuncu önündeyse yavaşla
            const p = player.current, px = p.x - r.x, pz = p.z - r.z, pd = Math.hypot(px, pz);
            if (pd < 2.4 && Math.abs((p.y ?? 0) - r.y) < 2 && (px * dx + pz * dz) / (pd * dd + 1e-6) > 0.3) v *= 0.35 + 0.65 * Math.max(0, (pd - 0.8) / 1.6);
          }
          const st2 = Math.min(dd, v * dt); s.bx += (dx / dd) * st2; s.bz += (dz / dd) * st2; r.speed = v; walking = true;
          r.yaw += wrap(Math.atan2(-dx, -dz) - r.yaw) * (1 - Math.exp(-dt * 8));
        }
      }
    }
    /* duran ziyaretçi olduğu yerde kalmaz: çekimini bitirince birkaç adım ötesine geçer, oradan sürdürür, sonra döner */
    if (!e.path && s.git) {
      const dx = s.git[0] - s.bx, dz = s.git[1] - s.bz, dd = Math.hypot(dx, dz);
      if (dd < 0.08) { s.git = null; r.speed = 0; } else { const v = Math.min(dd, 0.8 * dt); s.bx += (dx / dd) * v; s.bz += (dz / dd) * v; r.speed = 0.8; walking = true; r.yaw += wrap(Math.atan2(-dx, -dz) - r.yaw) * (1 - Math.exp(-dt * 6)); }
    }
    const p = player.current, same = Math.abs((p.y ?? 0) - r.y) < 2, pd = Math.hypot(p.x - r.x, p.z - r.z);
    /* yol verme: oyuncu 1,7 m'den yakınsa ondan uzağa (yürüyorsa yana) en çok 0,7 m kay */
    let tox = 0, toz = 0;
    if (o.yieldTo && same && pd < 1.7 && pd > 1e-3) {
      const k = (1.7 - pd) / 1.7 * 0.7, ax = (r.x - p.x) / pd, az = (r.z - p.z) / pd;
      if (walking) { const fx = -Math.sin(r.yaw), fz = -Math.cos(r.yaw), side = Math.sign(ax * -fz + az * fx) || 1; tox = -fz * side * k; toz = fx * side * k; }
      else { tox = ax * k; toz = az * k; }
      if (o.walkable && !o.walkable(s.bx + tox, s.bz + toz, r.y)) { tox *= 0.4; toz *= 0.4; if (!o.walkable(s.bx + tox, s.bz + toz, r.y)) tox = toz = 0; }
    }
    const ease = 1 - Math.exp(-dt * 3.5), dox = (tox - s.ox) * ease, doz = (toz - s.oz) * ease; s.ox += dox; s.oz += doz;
    r.x = s.bx + s.ox; r.z = s.bz + s.oz;
    if (!walking) { const vel = dt > 0 ? Math.hypot(dox, doz) / dt : 0; r.speed = vel > 0.2 ? Math.max(vel, 0.3) : 0; }   // kenara çekilirken adım atar
    r.look = same && pd < 6 ? look.set(p.x, r.y + 1.6, p.z) : null;
    if (e.talk) {
      s.chat -= dt; const on = s.chat > 0 && s.chat < 3.2; if (s.chat < -2.5) s.chat = 3.2 + ((i * 7) % 5);
      r.talking = on; r.mouth = on ? Math.max(0, Math.sin(t * 13 + i) * 0.5 + Math.sin(t * 7.3) * 0.4) : 0;
      r.point = on && Math.sin(t * 0.7 + i) > 0.4 ? pt.set(r.x - Math.sin(r.yaw) * 2 + 1, r.y + 1.3, r.z - Math.cos(r.yaw) * 2) : null;
    }
    /* davranış: yürüyen durakta, duran ara ara; gaze = esere uzanıp bakar, photo = telefonu kaldırır */
    if (e.act) {
      if (e.path) s.acting = !walking && s.pause > 0.6;
      else { s.act -= dt; if (s.act < 0) { s.acting = !s.acting; s.act = s.acting ? 3.5 + (i % 3) : 6 + ((i * 3) % 5); if (!s.acting && o.walkable) s.git = s.uzakta ? e.at : yanAdim(e, i, o.walkable, r.y); if (s.git) s.uzakta = !s.uzakta; } }
      const tg = e.target;
      if (s.acting && tg && !(o.yieldTo && pd < 1.7)) {
        r.point = pt.set(tg[0], tg[1], tg[2]); r.look = look.set(tg[0], r.y + 1.6, tg[2]);
        r.talking = true; r.mouth = 0;   // karakterde işaret pozu yalnızca "konuşma" katmanıyla açılır; ağız kapalı kalır
        if (!e.path) r.yaw += wrap(Math.atan2(-(tg[0] - r.x), -(tg[2] - r.z)) - r.yaw) * (1 - Math.exp(-dt * 2));
      } else if (!e.talk) { r.point = null; r.talking = false; }
    }
    /* uzak figür (lod): histerezisle geçiş; bacaklar yürüme fazıyla sallanır */
    if (o.lod) {
      s.full = s.full ? d < o.lod + 1.5 : d < o.lod - 1.5;
      if (s.full && !mounted) setMounted(true);
      if (near.current) near.current.visible = s.full; far.current.visible = !s.full || !mounted;
      if (!s.full || !mounted) {
        far.current.position.set(r.x, r.y, r.z); far.current.rotation.y = r.yaw;
        s.ph += dt * (2.2 + r.speed * 2.6) * (r.speed > 0.25 ? 1 : 0); const sw = r.speed > 0.25 ? Math.sin(s.ph) * 0.5 : 0;
        legL.current.rotation.x = sw; legR.current.rotation.x = -sw;
      }
    }
    if (e.act === 'photo' && phone.current) {
      const show = s.acting && !!r.point && (!o.lod || s.full); phone.current.visible = show;
      if (show) {   // el ≈ sağ omuz + hedef yönünde kol boyu (karakterin işaret pozuyla aynı hat)
        const c = Math.cos(r.yaw), sn = Math.sin(r.yaw);
        _sh.set(r.x + 0.19 * c, r.y + DIM.hip + DIM.torso - 0.09, r.z - 0.19 * sn);
        _v.copy(r.point!).sub(_sh).normalize(); phone.current.position.copy(_sh).addScaledVector(_v, DIM.upper + DIM.fore + 0.06); phone.current.lookAt(_sh);
      }
    }
  });
  return (
    <group ref={root}>
      {mounted && <group ref={near}><Character rig={rig} palette={e.palette} /></group>}
      {geo && (
        <group ref={far} visible={false}>
          <mesh geometry={geo.body} material={FAR_MAT} />
          <mesh ref={legL} geometry={geo.leg} material={FAR_MAT} position={[-0.09, DIM.hip, 0]} />
          <mesh ref={legR} geometry={geo.leg} material={FAR_MAT} position={[0.09, DIM.hip, 0]} />
        </group>
      )}
      {e.act === 'photo' && <mesh ref={phone} geometry={PHONE_GEO} material={PHONE_MAT} visible={false} />}
    </group>
  );
}

export function Crowd({ list, player, ...o }: { list: Walker[]; player: PlayerRef } & CrowdOpts) {
  return <group>{list.map((e, i) => <Person key={e.id} e={e} i={i} player={player} o={o} />)}</group>;
}
