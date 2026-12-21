/**
 * Galata Kulesi — birinci şahıs oyuncu: bütün bölümlerde kamera, yürüme ve bölüm kuralları.
 *
 * Bakış serbest (yaw sınırsız, pitch yalnızca boyun sınırı). Masaüstü: WASD/oklar yürür, tıkla → imleç kilidi,
 * fareyle bak (GalataTowerGame). Dokunmatik: sol joystick yürür, ekranın geri kalanında sürükleme bakar.
 * Bölüm kuralları:
 *   meydan   — kulenin dibindeki meydan + sokaklar (meydan.ts); dükkân vitrinine yaklaşıp bakınca "Dükkâna bak"; kule kapısına yürüyünce zindana
 *   kat      — kule içi katlar (floors.ts): yuvarlak oda; eşyaya ya da asansöre yaklaşıp bakınca E; kat değişince asansörün önünde başlar
 *   zindan   — dikdörtgen oda; fener bakışı izler (DungeonScene); armalar bulununca kapıya yürü
 *   merdiven — sarmal: konum açısından basamak yüksekliği; çıkmak nefes harcar; pencereye bakınca "Pencereden bak (E)"
 *   sergi    — yuvarlak oda; vitrinlerin çevresinden dolan; yakındaki vitrine bakınca "İncele"
 *   teras    — balkon halkası; uzak tarihi noktaya bakınca (dürbünle daha kolay) "Tanı (E)" çıkar
 * Hiçbir kart kendiliğinden açılmaz: Player yalnızca bakılan hedefi 'near' olayıyla bildirir, kartı oyuncu E ile açar.
 */
import { moveSpeed } from '../shared/speed';
import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import type { Chapter } from './store';
import { DOOR, DOOR_REACH, DUNGEON, DUNGEON_AREA, TOWER } from './dungeon';
import { EXHIBITS, EXHIBIT_AREA, EXIT, EXIT_REACH, INSPECT_REACH, VITRINE_CIRCLES, vitrinePos } from './exhibits';
import { VIEWPOINTS, toLocal } from './panorama';
import * as St from './StaircaseMechanic';
import { clampTo, lookError, pushOut, walk, yawError, type Area } from './firstPerson';
import { BALCONY_R, TERRACE_INNER_R } from './TowerExterior';
import { galataAudio } from './AudioManager';
import { ELEVATOR_POS, ELEVATOR_REACH, ITEM_LOOK, ITEM_REACH, ROOM_R, TERRACE_DOORS, floorDef, itemCircles, itemPos } from './floors';
import { CAFE_SEATS, MEYDAN_SPAWN, SEAT_REACH, SHOPS, SHOP_LOOK, SHOP_REACH, TOWER_DOOR, TOWER_DOOR_REACH, clampMeydan, shopPose } from './meydan';

export const EYE = 1.62;
const TERRACE_R0 = TERRACE_INNER_R + 0.4;
export const TERRACE_AREA: Area = { kind: 'ring', rMin: TERRACE_R0, rMax: BALCONY_R - 0.4 };
const TERRACE_EYE = TOWER.terraceY + 1.65;
/** Kapıdan yürüyerek geçiş: bir sonraki bölüm, geçilen kapının açısında başlar (spawn bunu bir kez kullanır) */
export const doorway = { to: null as Chapter | null, angle: 0 };
/** Kapı koridoru: oyuncu (x, z) a açısındaki kapının önündeyse içeri yürüyebilir. Dönüş: [x, z, eksen boyu uzaklık] ya da null. */
function doorCorridor(x: number, z: number, a: number, rMin: number, rMax: number, half = 0.42): [number, number, number] | null {
  const c = Math.cos(a), s = Math.sin(a); let al = x * c + z * s, lt = -x * s + z * c;
  if (al < rMin || al > rMax || Math.abs(lt) > half + 0.08) return null;
  lt = THREE.MathUtils.clamp(lt, -half, half);
  return [al * c - lt * s, al * s + lt * c, al];
}
/** Oyuncunun anlık durumu (React durumu değildir) */
export const fp = { x: 0, y: EYE, z: 0, yaw: 0, pitch: 0, theta: 0, breath: 1, bob: 0, zoom: false, frozen: false, sit: false };
/** Girdi: -1..1 (ileri, sağa) */
export const move = { fwd: 0, strafe: 0 };

export type PlayerEvent =
  | { type: 'tower-door' } | { type: 'dungeon-door' } | { type: 'stairs-top' } | { type: 'window'; id: string } | { type: 'exhibit-exit' }
  | { type: 'walk-door'; to: Chapter; angle: number } | { type: 'near'; id: string | null } | { type: 'viewpoint'; index: number } | { type: 'hold'; progress: number } | { type: 'breath'; value: number };

/** Bölüm başlangıç konumu */
export function spawn(c: Chapter) {
  Object.assign(fp, { pitch: 0, bob: 0, zoom: false, breath: 1, sit: false });
  if (c === 'meydan') Object.assign(fp, { x: MEYDAN_SPAWN.x, z: MEYDAN_SPAWN.z, yaw: MEYDAN_SPAWN.yaw, y: EYE });
  const via = doorway.to === c ? doorway.angle : null; doorway.to = null;
  if (c === 'kat' && via !== null) { const r = ROOM_R - 1.2; Object.assign(fp, { x: Math.cos(via) * r, z: Math.sin(via) * r, yaw: Math.atan2(Math.cos(via), Math.sin(via)), y: EYE }); }   // kapıdan içeri bakarak
  else if (c === 'kat') Object.assign(fp, { x: ELEVATOR_POS[0] * 0.75, z: ELEVATOR_POS[1] * 0.75, yaw: Math.PI, y: EYE });
  if (c === 'zindan') Object.assign(fp, { x: 0.6, z: DUNGEON.len / 2 - 1.4, yaw: 0 });
  if (c === 'merdiven') { const r = (St.WALK_MIN + St.WALK_MAX) / 2, th = 0.25; Object.assign(fp, { theta: th, x: Math.cos(th) * r, z: Math.sin(th) * r, yaw: Math.PI - th }); }
  if (c === 'sergi') Object.assign(fp, { x: 0, z: 0.6, yaw: Math.PI });
  if (c === 'teras' || c === 'son') { const a = via ?? TERRACE_DOORS[0], r = TERRACE_R0 + 0.3; Object.assign(fp, { x: Math.cos(a) * r, z: Math.sin(a) * r, yaw: Math.atan2(-Math.cos(a), -Math.sin(a)) }); }   // kapının önünde, dışa bakarak
}
const BASE_FOV: Record<Chapter, number> = { giris: 45, meydan: 66, kat: 70, zindan: 64, merdiven: 72, sergi: 68, teras: 64, son: 64 };

export function Player({ chapter, floor = 0, done, onEvent }: { chapter: Chapter; floor?: number; done: { crests: boolean; windows: string[]; exhibits: string[]; viewed: string[]; open: boolean }; onEvent: (e: PlayerEvent) => void }) {
  const { camera, gl } = useThree();
  const tmp = useRef({ v: new THREE.Vector3(), d: new THREE.Vector3() });
  const st = useRef({ ch: null as Chapter | null, dwell: {} as Record<string, number>, near: null as string | null, sent: new Set<string>(), breathT: 0, lastBreath: 1, holdSent: 0 });
  const d = useRef(done); d.current = done;
  const ev = useRef(onEvent); ev.current = onEvent;
  const euler = useRef(new THREE.Euler(0, 0, 0, 'YXZ'));
  const floorKey = chapter === 'kat' ? floor : -1;   // kat değişimi yalnızca katlarda yeniden başlatır
  useEffect(() => { spawn(chapter); st.current = { ch: chapter, dwell: {}, near: null, sent: new Set(), breathT: 0, lastBreath: 1, holdSent: 0 }; }, [chapter, floorKey]);

  useFrame((_, raw) => {
    const dt = Math.min(raw, 0.05), S = st.current, D = d.current;
    if (chapter === 'giris' || S.ch !== chapter) return;   // spawn efekti çalışmadan önceki karede eski konumla kural işletme (ör. meydanda (0,0) → kapı)
    const xr = gl.xr.isPresenting;
    if (xr) {   // VR: konum ve bakış başlıktan gelir; bölüm kuralları (olaylar, yakınlık) aynen işler
      const t = tmp.current; camera.getWorldPosition(t.v); camera.getWorldDirection(t.d);
      fp.x = t.v.x; fp.z = t.v.z; fp.yaw = Math.atan2(-t.d.x, -t.d.z); fp.pitch = Math.asin(THREE.MathUtils.clamp(t.d.y, -1, 1));
    }
    const moving = !xr && !fp.frozen && Math.hypot(move.fwd, move.strafe) > 0.05;
    const speed = moveSpeed() * (chapter === 'merdiven' ? St.speedFactor(fp.breath) : 1) * (fp.zoom ? 0.4 : 1);
    let [x, z] = moving ? walk([fp.x, fp.z], fp.yaw, move.fwd, move.strafe, speed, dt) : [fp.x, fp.z];
    let y = EYE;
    const prevY = fp.y;

    if (chapter === 'meydan') {
      [x, z] = clampMeydan([x, z]);
      let ns: string | null = null, best = Infinity;
      for (const sh of SHOPS) {
        const [sx, sz] = shopPose(sh).pos, dist = Math.hypot(sx - x, sz - z);
        if (dist < SHOP_REACH && dist < best && lookError([x, y, z], fp.yaw, fp.pitch, [sx, 1.6, sz]) < SHOP_LOOK) { best = dist; ns = sh.id; }
      }
      // kahvehanenin boş masaları: yaklaşıp bakınca "Masaya otur"
      CAFE_SEATS.forEach(([tx, tz], i) => { const dist = Math.hypot(tx - x, tz - z); if (dist < SEAT_REACH && dist < best && lookError([x, y, z], fp.yaw, fp.pitch, [tx, 0.75, tz]) < 0.6) { best = dist; ns = `masa-${i}`; } });
      if (fp.sit) { ns = null; y = 1.2; }   // oturan: göz hizası alçak, konum masada sabit
      if (ns !== S.near) { S.near = ns; ev.current({ type: 'near', id: ns }); }
      if (Math.hypot(x - TOWER_DOOR[0], z - TOWER_DOOR[1]) < TOWER_DOOR_REACH && !S.sent.has('door')) { S.sent.add('door'); ev.current({ type: 'tower-door' }); }
    }
    if (chapter === 'kat') {
      const f = floorDef(floor), room: Area = { kind: 'ring', rMin: 0, rMax: ROOM_R - 0.5 };
      // kapılar: nişe yürünür; yeterince içeri girince öbür bölüme geçilir (8. kat → teras, giriş katı → meydan)
      const doors = f.n === 8 ? TERRACE_DOORS.map((a) => ({ a, to: 'teras' as Chapter })) : f.items.filter((it) => it.kind === 'kapi').map((it) => ({ a: it.angle!, to: (it.to === 'teras' ? 'teras' : 'meydan') as Chapter }));
      let inDoor = false;
      for (const dr of doors) {
        const hit = doorCorridor(x, z, dr.a, ROOM_R - 0.9, ROOM_R + 0.75);
        if (!hit) continue;
        inDoor = true; [x, z] = hit;
        if (hit[2] > ROOM_R + 0.35 && !S.sent.has('door')) { S.sent.add('door'); ev.current({ type: 'walk-door', to: dr.to, angle: dr.a }); }
      }
      if (!inDoor) [x, z] = clampTo(room, pushOut([x, z], itemCircles(f)));
      let nk: string | null = null, best = Infinity;
      for (const it of f.items) {
        const [ix, iz] = itemPos(it), dist = Math.hypot(ix - x, iz - z), reach = it.kind === 'maket' ? ITEM_REACH + 1.4 : ITEM_REACH;
        if (dist < reach && dist < best && lookError([x, y, z], fp.yaw, fp.pitch, [ix, 1.3, iz]) < ITEM_LOOK) { best = dist; nk = it.id; }
      }
      const ed = Math.hypot(ELEVATOR_POS[0] - x, ELEVATOR_POS[1] - z);
      if (ed < ELEVATOR_REACH && ed < best && lookError([x, y, z], fp.yaw, fp.pitch, [ELEVATOR_POS[0], 1.3, ELEVATOR_POS[1]]) < 0.75) nk = 'asansor';
      if (nk !== S.near) { S.near = nk; ev.current({ type: 'near', id: nk }); }
    }
    if (chapter === 'zindan') {
      [x, z] = clampTo(DUNGEON_AREA, [x, z]); y = DUNGEON.eye;
      if (D.open && Math.hypot(x - DOOR[0], z - DOOR[1]) < DOOR_REACH && !S.sent.has('door')) { S.sent.add('door'); ev.current({ type: 'dungeon-door' }); }
    }
    if (chapter === 'merdiven') {
      [x, z] = clampTo({ kind: 'ring', rMin: St.WALK_MIN, rMax: St.WALK_MAX }, [x, z]);
      const th = St.clampTheta(St.unwrap(fp.theta, x, z));
      if (th !== St.unwrap(fp.theta, x, z)) { const r = Math.hypot(x, z); x = Math.cos(th) * r; z = Math.sin(th) * r; }   // alt ve üst uçta dur
      fp.theta = th; y = St.floorAt(th) + EYE;
      const atWin = St.WINDOWS.some((w) => St.atWindow(th, w));
      fp.breath = St.breathStep(fp.breath, y - prevY, moving, atWin, dt);
      if (Math.abs(fp.breath - S.lastBreath) > 0.02) { S.lastBreath = fp.breath; ev.current({ type: 'breath', value: fp.breath }); }
      S.breathT -= dt; if (fp.breath < 0.3 && moving && S.breathT <= 0) { galataAudio.breath(1.4); S.breathT = 2.6; }
      let nw: string | null = null;
      for (const w of St.WINDOWS) {
        if (D.windows.includes(w.id) || !St.atWindow(th, w)) continue;
        const wp: [number, number, number] = [Math.cos(w.theta) * St.WALL_R, St.windowY(w), Math.sin(w.theta) * St.WALL_R];
        if (lookError([x, y, z], fp.yaw, fp.pitch, wp) < 0.55) nw = w.id;
      }
      if (nw !== S.near) { S.near = nw; ev.current({ type: 'near', id: nw }); }
      if (th >= St.TOP_THETA && !S.sent.has('top')) { S.sent.add('top'); ev.current({ type: 'stairs-top' }); }
    }
    if (chapter === 'sergi') {
      [x, z] = pushOut(clampTo(EXHIBIT_AREA, [x, z]), VITRINE_CIRCLES); [x, z] = clampTo(EXHIBIT_AREA, [x, z]);
      let near: string | null = null, best = Infinity;
      for (const e of EXHIBITS) {
        const [vx, vz] = vitrinePos(e), dist = Math.hypot(vx - x, vz - z);
        if (dist < INSPECT_REACH && lookError([x, y, z], fp.yaw, fp.pitch, [vx, 1.2, vz]) < 0.7 && dist < best) { best = dist; near = e.id; }
      }
      if (near !== S.near) { S.near = near; ev.current({ type: 'near', id: near }); }
      if (D.open && Math.hypot(x - EXIT[0], z - EXIT[1]) < EXIT_REACH && !S.sent.has('exit')) { S.sent.add('exit'); ev.current({ type: 'exhibit-exit' }); }
    }
    if (chapter === 'teras' || chapter === 'son') {
      // teras kapıları: duvardaki kapıya yürüyünce 8. kata, o kapının içine dönülür
      let inDoor = false;
      for (const a of TERRACE_DOORS) {
        const hit = doorCorridor(x, z, a, TERRACE_INNER_R - 0.6, TERRACE_R0 + 0.3, 0.36);
        if (!hit) continue;
        inDoor = true; [x, z] = hit;
        if (chapter === 'teras' && hit[2] < TERRACE_INNER_R - 0.15 && !S.sent.has('door')) { S.sent.add('door'); ev.current({ type: 'walk-door', to: 'kat', angle: a }); }
      }
      if (!inDoor) [x, z] = clampTo(TERRACE_AREA, [x, z]);
      y = TERRACE_EYE;
      if (chapter === 'teras') {
        let nv: string | null = null;
        for (const v of VIEWPOINTS) { if (D.viewed.includes(v.id)) continue;
          if (yawError([x, z], fp.yaw, toLocal(v.coord)) < (fp.zoom ? 0.09 : 0.06) && fp.pitch > -0.45 && fp.pitch < 0.35) nv = v.id; }
        if (nv !== S.near) { S.near = nv; ev.current({ type: 'near', id: nv }); }
      }
    }

    // baş sallanması
    const stepLen = Math.hypot(x - fp.x, z - fp.z);
    fp.bob += stepLen * 3.1;
    fp.x = x; fp.z = z; fp.y = y;

    if (xr) return;
    const sway = moving ? Math.sin(fp.bob) * 0.035 : 0, heavy = chapter === 'merdiven' ? (1 - fp.breath) * 0.02 * Math.sin(performance.now() / 260) : 0;
    camera.position.set(x, y + sway + heavy, z);
    euler.current.set(fp.pitch, fp.yaw, 0); camera.quaternion.setFromEuler(euler.current);
    const pc = camera as THREE.PerspectiveCamera, want = fp.zoom ? 18 : BASE_FOV[chapter];
    if (Math.abs(pc.fov - want) > 0.05) { pc.fov += (want - pc.fov) * (1 - Math.exp(-dt * 6)); pc.updateProjectionMatrix(); }
  });
  return null;
}
