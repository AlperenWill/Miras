/**
 * Galata Kulesi — birinci şahıs oyuncu: bütün bölümlerde kamera, yürüme ve bölüm kuralları.
 *
 * Bakış serbest (yaw sınırsız, pitch yalnızca boyun sınırı). Masaüstü: WASD/oklar yürür, tıkla → imleç kilidi,
 * fareyle bak (GalataTowerGame). Dokunmatik: sol joystick yürür, ekranın geri kalanında sürükleme bakar.
 * Bölüm kuralları:
 *   meydan   — kulenin dibindeki meydan + sokaklar (meydan.ts); kule kapısından yürüyerek içeri girilir
 *   kat      — kule içi katlar (floors.ts): yuvarlak oda; eşyaya ya da asansöre yaklaşıp bakınca E; merdivenle (basamak.ts) kat değişir
 *   zindan   — dikdörtgen oda; fener bakışı izler (DungeonScene); armalar bulununca kapıya yürü
 *   merdiven — sarmal: konum açısından basamak yüksekliği; çıkmak nefes harcar; pencereye bakınca "Pencereden bak (E)"
 *   sergi    — yuvarlak oda; vitrinlerin çevresinden dolan; yakındaki vitrine bakınca "İncele"
 *   teras    — 8. kat salonu + balkon halkası, tek mekân (hall.ts): açık kapılardan yürüyerek geçilir; uzak tarihi noktaya bakınca (dürbünle daha kolay) "Tanı (E)" çıkar
 * meydan ↔ kat ↔ teras geçişleri kesintisizdir: bölüm ve kat, konuma göre burada, aynı karede değişir (kararma yok).
 * Hiçbir kart kendiliğinden açılmaz: Player yalnızca bakılan hedefi 'near' olayıyla bildirir, kartı oyuncu E ile açar.
 */
import { moveSpeed } from '../shared/speed';
import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { useGalata, type Chapter } from './store';
import { DOOR, DOOR_REACH, DUNGEON, DUNGEON_AREA, TOWER } from './dungeon';
import { EXHIBITS, EXHIBIT_AREA, EXIT, EXIT_REACH, INSPECT_REACH, VITRINE_CIRCLES, vitrinePos } from './exhibits';
import { VIEWPOINTS, toLocal } from './panorama';
import * as St from './StaircaseMechanic';
import { clampTo, lookError, pushOut, walk, yawError } from './firstPerson';
import { TERRACE_INNER_R } from './TowerExterior';
import { HALL_ELEVATOR, clampHall, hallGround, inHall } from './hall';
import { galataAudio } from './AudioManager';
import { ELEVATOR_POS, ELEVATOR_REACH, ITEM_LOOK, ITEM_REACH, TERRACE_DOORS, clampFloor, floorDef, itemPos } from './floors';
import { CAFE_SEATS, MEYDAN_SPAWN, SEAT_REACH, clampMeydan, meydanY } from './meydan';
import { basla, ilerle, katY, type Merdiven } from './basamak';
import { katVar } from './katlar';
import { yerlestir } from './dunya';

export const EYE = 1.62;
const TERRACE_R0 = TERRACE_INNER_R + 0.4;
const TERRACE_EYE = TOWER.terraceY + 1.65;
/** Oyuncunun anlık durumu (React durumu değildir) */
export const fp = { x: 0, y: EYE, z: 0, yaw: 0, pitch: 0, theta: 0, breath: 1, bob: 0, zoom: false, frozen: false, sit: false, /** merdivendeki yeri */ m: null as Merdiven | null };
/** Kapı eşiği: içeri z < 7,6'da, dışarı z > 8,3'te geçilir (aradaki pay titremeyi önler) */
const IC_Z = 7.6, DIS_Z = 8.3;
/** Girdi: -1..1 (ileri, sağa) */
export const move = { fwd: 0, strafe: 0 };

export type PlayerEvent =
  | { type: 'dungeon-door' } | { type: 'stairs-top' } | { type: 'window'; id: string } | { type: 'exhibit-exit' }
  | { type: 'near'; id: string | null } | { type: 'viewpoint'; index: number } | { type: 'hold'; progress: number } | { type: 'breath'; value: number };

/** Bölüm başlangıç konumu */
export function spawn(c: Chapter) {
  Object.assign(fp, { pitch: 0, bob: 0, zoom: false, breath: 1, sit: false, m: null });
  if (c === 'meydan') Object.assign(fp, { x: MEYDAN_SPAWN.x, z: MEYDAN_SPAWN.z, yaw: MEYDAN_SPAWN.yaw, y: EYE });
  if (c === 'kat') Object.assign(fp, { x: 0.9, z: ELEVATOR_POS[1] + 1.0, yaw: Math.PI + 0.12 });
  if (c === 'zindan') Object.assign(fp, { x: 0.6, z: DUNGEON.len / 2 - 1.4, yaw: 0 });
  if (c === 'merdiven') { const r = (St.WALK_MIN + St.WALK_MAX) / 2, th = 0.25; Object.assign(fp, { theta: th, x: Math.cos(th) * r, z: Math.sin(th) * r, yaw: Math.PI - th }); }
  if (c === 'sergi') Object.assign(fp, { x: 0, z: 0.6, yaw: Math.PI });
  if (c === 'teras') Object.assign(fp, { x: HALL_ELEVATOR[0], z: HALL_ELEVATOR[1] + 1.2, yaw: Math.atan2(HALL_ELEVATOR[0] - Math.cos(TERRACE_DOORS[0]) * 7, HALL_ELEVATOR[1] + 1.2 - Math.sin(TERRACE_DOORS[0]) * 7) });   // asansörden inince, açık kapıya bakarak
  if (c === 'son') { const a = TERRACE_DOORS[0], r = TERRACE_R0 + 0.3; Object.assign(fp, { x: Math.cos(a) * r, z: Math.sin(a) * r, yaw: Math.atan2(-Math.cos(a), -Math.sin(a)) }); }   // kapının önünde, dışa bakarak
}
const BASE_FOV: Record<Chapter, number> = { giris: 45, meydan: 66, kat: 70, zindan: 64, merdiven: 72, sergi: 68, teras: 64, son: 64 };

export function Player({ chapter, floor = 0, done, onEvent }: { chapter: Chapter; floor?: number; done: { crests: boolean; windows: string[]; exhibits: string[]; viewed: string[]; open: boolean }; onEvent: (e: PlayerEvent) => void }) {
  const { camera, gl } = useThree();
  const tmp = useRef({ v: new THREE.Vector3(), d: new THREE.Vector3() });
  const st = useRef({ ch: null as Chapter | null, dwell: {} as Record<string, number>, floor: 0, dy: 0, hedef: null as number | null, near: null as string | null, sent: new Set<string>(), breathT: 0, lastBreath: 1, holdSent: 0 });
  const d = useRef(done); d.current = done;
  const ev = useRef(onEvent); ev.current = onEvent;
  const euler = useRef(new THREE.Euler(0, 0, 0, 'YXZ'));
  // menü, asansör ve başlangıçta yeni yere konur; yürüyerek geçişte S zaten günceldir, dokunulmaz
  useEffect(() => {
    const S = st.current; if (S.ch === chapter && (chapter !== 'kat' || S.floor === floor)) return;
    spawn(chapter); st.current = { ch: chapter, floor, dy: 0, hedef: null, dwell: {}, near: null, sent: new Set(), breathT: 0, lastBreath: 1, holdSent: 0 };
  }, [chapter, floor]);

  useFrame(({ scene }, raw) => {
    const dt = Math.min(raw, 0.05), S = st.current, D = d.current, G = useGalata.getState();
    let ch = G.chapter, kat = G.floor;
    if (ch === 'giris') { yerlestir(scene, ch, kat, null, camera.position); return; }
    if (S.ch !== ch || (ch === 'kat' && S.floor !== kat)) return;   // spawn efekti çalışmadan önceki karede eski konumla kural işletme
    /** Yürüyerek bölüm / kat değiştirme: aynı karede, konum korunarak */
    const gec = (c: Chapter, f: number) => { S.ch = ch = c; S.floor = kat = f; if (S.near) { S.near = null; ev.current({ type: 'near', id: null }); } if (G.floor !== f) G.setFloor(f); if (G.chapter !== c) G.setChapter(c); };
    const xr = gl.xr.isPresenting;
    if (xr) {   // VR: konum ve bakış başlıktan gelir; bölüm kuralları (olaylar, yakınlık) aynen işler
      const t = tmp.current; camera.getWorldPosition(t.v); camera.getWorldDirection(t.d);
      fp.x = t.v.x; fp.z = t.v.z; fp.yaw = Math.atan2(-t.d.x, -t.d.z); fp.pitch = Math.asin(THREE.MathUtils.clamp(t.d.y, -1, 1));
    }
    const moving = !xr && !fp.frozen && Math.hypot(move.fwd, move.strafe) > 0.05;
    const speed = moveSpeed() * (ch === 'merdiven' ? St.speedFactor(fp.breath) : fp.m ? 0.75 : 1) * (fp.zoom ? 0.4 : 1);
    let [x, z] = moving ? walk([fp.x, fp.z], fp.yaw, move.fwd, move.strafe, speed, dt) : [fp.x, fp.z];
    let y = EYE;
    const prevY = fp.y;

    if (ch === 'meydan') {
      [x, z] = clampMeydan([x, z]); if (!katVar(0) && z < 9 && z > 0 && Math.abs(x) < 1) z = 9;   // giriş katı daha yüklenmediyse kapı kapalı
      y = meydanY(x, z) + EYE;
      // kahvehanenin boş masaları: yaklaşıp bakınca "Masaya otur"
      let ns: string | null = null, best = Infinity;
      CAFE_SEATS.forEach(([tx, tz], i) => { const dist = Math.hypot(tx - x, tz - z); if (dist < SEAT_REACH && dist < best && lookError([x, y, z], fp.yaw, fp.pitch, [tx, 0.75, tz]) < 0.6) { best = dist; ns = `masa-${i}`; } });
      if (fp.sit) { ns = null; y = 1.2; }   // oturan: göz hizası alçak, konum masada sabit
      if (ns !== S.near) { S.near = ns; ev.current({ type: 'near', id: ns }); }
      if (z > 0 && z < IC_Z && Math.abs(x) < 1.2) gec('kat', 0);
    }
    if (ch === 'kat') {
      let zemin = 0, nk: string | null = null;
      if (fp.m) {
        const a = ilerle(fp.m, [x, z]); x = a.x; z = a.z; zemin = a.y; fp.m = a.m;
        if (a.kat === 8) gec('teras', 7); else if (a.kat !== kat) gec('kat', a.kat);
      } else {
        const f = floorDef(kat), once: [number, number] = [x, z]; [x, z] = clampFloor(f, once); zemin = katY(kat);
        const m = xr ? null : basla(kat, [x, z]);
        if (m && m.alt === kat && !katVar(kat + 1)) nk = 'yukleniyor'; else if (m && m.alt !== kat && !katVar(m.alt)) nk = 'yukleniyor';
        else if (m) { fp.m = m; const a = ilerle(m, [x, z]); x = a.x; z = a.z; zemin = a.y; if (m.alt !== kat) gec('kat', m.alt); }
        if (kat === 0 && z > DIS_Z) { gec('meydan', 0); zemin = meydanY(x, z); }
        else if (!fp.m) {
          let best = Infinity;
          for (const it of f.items) {
            if (it.decor) continue;
            const [ix, iz] = itemPos(it), dist = Math.hypot(ix - x, iz - z), reach = it.kind === 'maket' ? ITEM_REACH + 1.4 : ITEM_REACH;
            if (dist < reach && dist < best && lookError([x, EYE, z], fp.yaw, fp.pitch, [ix, 1.3, iz]) < ITEM_LOOK) { best = dist; nk = it.id; }
          }
          const ed = Math.hypot(ELEVATOR_POS[0] - x, ELEVATOR_POS[1] - z);
          if (ed < ELEVATOR_REACH && ed < best && lookError([x, EYE, z], fp.yaw, fp.pitch, [ELEVATOR_POS[0], 1.3, ELEVATOR_POS[1]]) < 0.75) nk = 'asansor';
        }
      }
      y = zemin + EYE;
      if (nk !== S.near) { S.near = nk; ev.current({ type: 'near', id: nk }); }
    }
    if (ch === 'zindan') {
      [x, z] = clampTo(DUNGEON_AREA, [x, z]); y = DUNGEON.eye;
      if (D.open && Math.hypot(x - DOOR[0], z - DOOR[1]) < DOOR_REACH && !S.sent.has('door')) { S.sent.add('door'); ev.current({ type: 'dungeon-door' }); }
    }
    if (ch === 'merdiven') {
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
    if (ch === 'sergi') {
      [x, z] = pushOut(clampTo(EXHIBIT_AREA, [x, z]), VITRINE_CIRCLES); [x, z] = clampTo(EXHIBIT_AREA, [x, z]);
      let near: string | null = null, best = Infinity;
      for (const e of EXHIBITS) {
        const [vx, vz] = vitrinePos(e), dist = Math.hypot(vx - x, vz - z);
        if (dist < INSPECT_REACH && lookError([x, y, z], fp.yaw, fp.pitch, [vx, 1.2, vz]) < 0.7 && dist < best) { best = dist; near = e.id; }
      }
      if (near !== S.near) { S.near = near; ev.current({ type: 'near', id: near }); }
      if (D.open && Math.hypot(x - EXIT[0], z - EXIT[1]) < EXIT_REACH && !S.sent.has('exit')) { S.sent.add('exit'); ev.current({ type: 'exhibit-exit' }); }
    }
    if (ch === 'teras' || ch === 'son') {
      [x, z] = clampHall([x, z]); y = TERRACE_EYE + hallGround(x, z);
      const m = ch === 'teras' && !xr && inHall(x, z) && katVar(7) ? basla(8, [x, z]) : null;
      if (m) { fp.m = m; const a = ilerle(m, [x, z]); x = a.x; z = a.z; y = a.y + EYE; gec('kat', 7); }
      else if (ch === 'teras') {
        let nv: string | null = null;
        if (inHall(x, z)) {
          const [ex, ez] = HALL_ELEVATOR;
          if (Math.hypot(ex - x, ez - z) < ELEVATOR_REACH && lookError([x, y, z], fp.yaw, fp.pitch, [ex, y - 0.3, ez]) < 0.75) nv = 'asansor';
        } else for (const v of VIEWPOINTS) { if (D.viewed.includes(v.id)) continue;
          if (yawError([x, z], fp.yaw, toLocal(v.coord)) < (fp.zoom ? 0.09 : 0.06) && fp.pitch > -0.45 && fp.pitch < 0.35) nv = v.id; }
        if (nv !== S.near) { S.near = nv; ev.current({ type: 'near', id: nv }); }
      }
    }

    // baş sallanması
    const stepLen = Math.hypot(x - fp.x, z - fp.z);
    fp.bob += stepLen * 3.1;
    // yükseklik yumuşatma: basamağa yandan adım atınca göz hizası sıçramaz (kat hizası değişimi ve ışınlanma yumuşatılmaz)
    if (S.hedef !== null && Math.abs(S.hedef - y) < 1 && !fp.sit) S.dy += S.hedef - y; else S.dy = 0;
    S.hedef = y; S.dy *= Math.exp(-dt * 14); y += S.dy;
    fp.x = x; fp.z = z; fp.y = y;
    yerlestir(scene, ch, kat, fp.m, fp);

    if (xr) return;
    const sway = moving ? Math.sin(fp.bob) * 0.035 : 0, heavy = ch === 'merdiven' ? (1 - fp.breath) * 0.02 * Math.sin(performance.now() / 260) : 0;
    camera.position.set(x, y + sway + heavy, z);
    euler.current.set(fp.pitch, fp.yaw, 0); camera.quaternion.setFromEuler(euler.current);
    const pc = camera as THREE.PerspectiveCamera, want = fp.zoom ? 18 : BASE_FOV[ch];
    if (Math.abs(pc.fov - want) > 0.05) { pc.fov += (want - pc.fov) * (1 - Math.exp(-dt * 6)); pc.updateProjectionMatrix(); }
  });
  return null;
}
