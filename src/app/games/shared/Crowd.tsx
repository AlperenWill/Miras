/**
 * Paylaşılan arka plan kalabalığı: duranlar, sohbet edenler ve döngüsel yolda yürüyenler. Gövdeler galata/insan modelleridir.
 *  - Walker.act: 'gaze' bir eseri gösterip bakar, 'photo' telefonla fotoğraf çeker (durakta ya da ara ara).
 *  - Walker.group: aynı gruptakiler aynı hızda yürür, aynı sürede durur → birlikte gezen aile / tur grubu.
 *  - yieldTo: oyuncu yaklaşınca yürüyen yavaşlar ve kenara çekilir, duran yarım adım açılır (walkable ile duvara girmez).
 *  - cull: kişiyi kameradan bağımsız gizlemek için (ör. içerideyken avludakiler).
 */
import { useMemo } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { Insanlar } from '../galata/insan/Kalabalik';
import type { Kisi } from '../galata/insan/kisi';
import { kisi, newRig, type Kiyafet, type RigState } from './insan/rehber';
import type { V2 } from './nav';

/** Yetişkin gövdeler, art arda gelenler benzemesin diye karışık sırada (galata/insan/kisi.ts TIPLER) */
const YETISKIN = [0, 5, 4, 3, 1, 9, 8, 2, 6, 7];
export interface Walker {
  id: string; at: V2; yaw: number; y?: number; path?: V2[]; talk?: boolean; speed?: number;
  act?: 'gaze' | 'photo'; target?: [number, number, number]; group?: string;
  /** gövde (TIPLER sırası) ve giysi; verilmezse sıraya göre seçilir */ tip?: number; giysi?: Kiyafet;
}
export interface CrowdOpts<W extends Walker = Walker> {
  yieldTo?: boolean;
  walkable?: (x: number, z: number, y: number) => boolean;
  cull?: (e: W, y: number, cam: THREE.Vector3) => boolean;
}
type PlayerRef = React.MutableRefObject<{ x: number; y?: number; z: number }>;
const GORUS = 90, wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
const hash = (s: string) => { let h = 7; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 9973; return h; };

/** Duran kişinin gideceği ikinci yer: baktığı yöne dik, 1,2–2,2 m ötede ve yolu açık (yoksa null) */
function yanAdim(e: Walker, i: number, walkable: NonNullable<CrowdOpts['walkable']>, y: number): V2 | null {
  for (const R of i % 2 ? [2.2, -2.2, 1.2, -1.2] : [-1.8, 1.8, -1.2, 1.2]) { const dx = Math.cos(e.yaw) * R, dz = -Math.sin(e.yaw) * R; if ([0.25, 0.5, 0.75, 1, 1.15].every((k) => walkable(e.at[0] + dx * k, e.at[1] + dz * k, y))) return [e.at[0] + dx, e.at[1] + dz]; }
  return null;
}

interface Kim<W extends Walker> { e: W; i: number; gk: number; r: RigState; k: Kisi; pt: THREE.Vector3 | null; /** bx/bz: yol üzerindeki taban konum; ox/oz: oyuncuya yol verme sapması; act: davranış sayacı */ s: { k: number; pause: number; chat: number; bx: number; bz: number; ox: number; oz: number; act: number; acting: boolean; git: V2 | null; uzakta: boolean } }
function kur<W extends Walker>(e: W, i: number): Kim<W> {
  const r = Object.assign(newRig(e.at[0], e.at[1], e.yaw), { y: e.y ?? 0 });
  return { e, i, gk: e.group ? hash(e.group) : i, r, k: kisi(e.tip ?? YETISKIN[i % YETISKIN.length], { current: r }, e.giysi, hash(e.id)), pt: e.target ? new THREE.Vector3(...e.target) : null,
    s: { k: 1, pause: 0, chat: 2 + i * 1.7, bx: e.at[0], bz: e.at[1], ox: 0, oz: 0, act: 3 + ((i * 5) % 9), acting: false, git: null, uzakta: false } };
}
function adim<W extends Walker>({ e, i, gk, r, k, pt, s }: Kim<W>, p: PlayerRef['current'], o: CrowdOpts<W>, cam: THREE.Vector3, dt: number) {
  r.gizli = Math.hypot(cam.x - r.x, cam.y - r.y - 1, cam.z - r.z) > GORUS || (!!o.cull && !o.cull(e, r.y, cam));
  if (r.gizli) return;
  let walking = false;
  if (e.path) {
    if (s.pause > 0) { s.pause -= dt; r.speed = 0; }
    else {
      const [tx, tz] = e.path[s.k], dx = tx - s.bx, dz = tz - s.bz, dd = Math.hypot(dx, dz);
      let v = e.speed ?? 1.15 + (gk % 3) * 0.1;
      if (dd < 0.2) { s.k = (s.k + 1) % e.path.length; if (s.k === 0 || s.k === Math.floor(e.path.length / 2)) s.pause = 1.5 + (gk % 4) + (e.act ? 2.5 : 0); }
      else {
        if (o.yieldTo) {   // oyuncu önündeyse yavaşla
          const px = p.x - r.x, pz = p.z - r.z, pd = Math.hypot(px, pz);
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
  const same = Math.abs((p.y ?? 0) - r.y) < 2, pd = Math.hypot(p.x - r.x, p.z - r.z);
  /* yol verme: oyuncu 1,7 m'den yakınsa ondan uzağa (yürüyorsa yana) en çok 0,7 m kay */
  let tox = 0, toz = 0;
  if (o.yieldTo && same && pd < 1.7 && pd > 1e-3) {
    const q = (1.7 - pd) / 1.7 * 0.7, ax = (r.x - p.x) / pd, az = (r.z - p.z) / pd;
    if (walking) { const fx = -Math.sin(r.yaw), fz = -Math.cos(r.yaw), side = Math.sign(ax * -fz + az * fx) || 1; tox = -fz * side * q; toz = fx * side * q; }
    else { tox = ax * q; toz = az * q; }
    if (o.walkable && !o.walkable(s.bx + tox, s.bz + toz, r.y)) { tox *= 0.4; toz *= 0.4; if (!o.walkable(s.bx + tox, s.bz + toz, r.y)) tox = toz = 0; }
  }
  const ease = 1 - Math.exp(-dt * 3.5), dox = (tox - s.ox) * ease, doz = (toz - s.oz) * ease; s.ox += dox; s.oz += doz;
  r.x = s.bx + s.ox; r.z = s.bz + s.oz;
  if (!walking) { const vel = dt > 0 ? Math.hypot(dox, doz) / dt : 0; r.speed = vel > 0.2 ? Math.max(vel, 0.3) : 0; }   // kenara çekilirken adım atar
  if (e.talk) { s.chat -= dt; if (s.chat < -2.5) s.chat = 3.2 + ((i * 7) % 5); r.talking = s.chat > 0 && s.chat < 3.2; r.klip = 'dinle'; }
  /* davranış: yürüyen durakta, duran ara ara; gaze = eseri gösterir, photo = telefonu kaldırır */
  if (!e.act) return;
  if (e.path) s.acting = !walking && s.pause > 0.6;
  else { s.act -= dt; if (s.act < 0) { s.acting = !s.acting; s.act = s.acting ? 4.2 + (i % 3) : 6 + ((i * 3) % 5); if (!s.acting && o.walkable) s.git = s.uzakta ? e.at : yanAdim(e, i, o.walkable, r.y); if (s.git) s.uzakta = !s.uzakta; } }
  const cek = s.acting && !(o.yieldTo && pd < 1.7);
  if (e.act === 'photo') { k.telefon = cek; r.klip = cek ? 'foto' : 'dur'; } else { r.point = cek ? pt : null; r.klip = 'bak'; }
  if (cek && pt && !e.path) r.yaw += wrap(Math.atan2(-(pt.x - r.x), -(pt.z - r.z)) - r.yaw) * (1 - Math.exp(-dt * 2));
}

export function Crowd<W extends Walker>({ list, player, ...o }: { list: W[]; player: PlayerRef } & CrowdOpts<W>) {
  const K = useMemo(() => list.map(kur), [list]), kisiler = useMemo(() => K.map((q) => q.k), [K]);
  useFrame(({ camera }, raw) => { const dt = Math.min(raw, 0.05); for (const q of K) adim(q, player.current, o, camera.position, dt); });
  return <Insanlar kisiler={kisiler} shadows={false} />;
}
