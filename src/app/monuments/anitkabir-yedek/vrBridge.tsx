/**
 * Anıtkabir VR: ortak WebXR katmanını (public/miras-vr/miras-vr.js) R3F sahnesine bağlar.
 * Yalnızca registry'deki 'ankara-anitkabir-vr' kaydında çizilir; normal Anıtkabir bu dosyayı kullanmaz.
 *
 * - Konum: yürüyüşçünün durumu (walker.cur) ile VR başı karşılıklı eşlenir; kapı/eser istemi aynı kodla hesaplanır.
 * - Kapılar (müze bölümleri) store.teleportTo ile değişir; abonelik VR teçhizatını da karartarak taşır.
 * - Eser kartı VR'da havada panel olur (model doğrudan verilir), HUD yakındaki kapı/eseri gösterir.
 */
import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { useMonumentStore, type Level } from '../store';
import { groundHeight, WALK } from './layout';
import { DOORS, EXHIBITS, levelFloor } from './interior';
import { interact } from './interact';
import type { TimeOfDay } from '../types';

/** Walker bileşeni durumunu buraya yazar; VR köprüsü okur/günceller */
export const walker: { cur: { x: number; z: number; yaw: number; pitch: number; level: Level } | null } = { cur: null };

type Btn = { label: string; run: () => void; primary?: boolean };
interface VRApi { active: boolean; update(dt: number): void; teleportTo(x: number, z: number, fx?: number, fz?: number): void; teleportNear(x: number, z: number): void; destroy(): void }
interface MirasVRGlobal { attach(o: Record<string, unknown>): VRApi }
declare global { interface Window { MirasVR?: MirasVRGlobal } }

let loading: Promise<MirasVRGlobal> | null = null;
function loadMirasVR(): Promise<MirasVRGlobal> {
  if (window.MirasVR) return Promise.resolve(window.MirasVR);
  return (loading ??= new Promise((ok, fail) => {
    const s = document.createElement('script');
    s.src = import.meta.env.BASE_URL + 'miras-vr/miras-vr.js';
    s.onload = () => (window.MirasVR ? ok(window.MirasVR) : fail(new Error('MirasVR yok')));
    s.onerror = () => { loading = null; fail(new Error('miras-vr.js yüklenemedi')); };
    document.head.appendChild(s);
  }));
}

const LEVEL_NAME: Record<Level, string> = { out: 'Anıtkabir', muze1: 'Müze · 1. bölüm', muze2: 'Müze · 2.–4. bölüm' };
const TIMES: { id: TimeOfDay; label: string }[] = [{ id: 'sabah', label: 'Sabah' }, { id: 'ogle', label: 'Öğle' }, { id: 'aksam', label: 'Akşam' }, { id: 'gece', label: 'Gece' }];
const floorOf = (lv: Level, x: number, z: number) => levelFloor(lv) ?? groundHeight(x, z);

/** VR'da açılmış (incelenmiş) eserler: "Sonraki hedef" en yakın açılmamış esere ışınlar */
export const visited = new Set<string>();

export function VRBridge({ blocked }: { blocked: (x: number, z: number, curH: number, lv: Level) => boolean }) {
  const gl = useThree((s) => s.gl), scene = useThree((s) => s.scene), camera = useThree((s) => s.camera);
  const api = useVRApi(gl, scene, camera, blocked);
  useFrame((_, dt) => api.current?.update(Math.min(dt, 0.1)));
  return null;
}

function useVRApi(gl: THREE.WebGLRenderer, scene: THREE.Scene, camera: THREE.Camera, blocked: (x: number, z: number, curH: number, lv: Level) => boolean) {
  const ref = useRef<VRApi | null>(null);
  useEffect(() => {
    let vr: VRApi | null = null, dead = false;
    const S = () => useMonumentStore.getState();
    const pose = () => walker.cur ?? { x: WALK.spawn.x, z: WALK.spawn.z, yaw: WALK.spawn.yaw };
    let prevQuality = S().quality;
    const unsub = useMonumentStore.subscribe((s, p) => {
      if (s.exhibit?.id && s.exhibit !== p.exhibit) visited.add(s.exhibit.id);
      // kapıdan geçiş / menüden ışınlanma: VR teçhizatı da karartarak taşınır
      if (vr?.active && s.teleport && s.teleport !== p.teleport) {
        const t = s.teleport;
        vr.teleportTo(t.x, t.z, t.x - Math.sin(t.yaw), t.z - Math.cos(t.yaw));
      }
    });
    const nextExhibit = () => {
      const lv = S().level, c = pose();
      let best: { x: number; z: number } | null = null, bd = Infinity;
      for (const e of EXHIBITS) {
        if (e.level !== lv || visited.has(e.id)) continue;
        const d = Math.hypot(e.at[0] - c.x, e.at[2] - c.z);
        if (d < bd) { bd = d; best = { x: e.at[0], z: e.at[2] }; }
      }
      return best;
    };
    loadMirasVR().then((M) => {
      if (dead) return;
      vr = M.attach({
        THREE, renderer: gl, accent: '#c8323a', home: import.meta.env.BASE_URL + 'harita', frameScale: 0.8,
        getScene: () => scene, getCamera: () => camera,
        getPose: () => { const c = pose(); return { x: c.x, z: c.z, yaw: c.yaw }; },
        setPose: (x: number, z: number, yaw: number) => { const c = walker.cur; if (c) { c.x = x; c.z = z; c.yaw = yaw; c.pitch = 0; } },
        ground: (x: number, z: number) => floorOf(S().level, x, z),
        // yakın adım (joystick): basamak/kaide kenarı kuralı geçerli · uzak hedef (ışınlanma): yalnız duvar ve sınır
        walkable: (x: number, z: number) => {
          const lv = S().level, c = walker.cur;
          const near = c && Math.hypot(x - c.x, z - c.z) < 1.5;
          return !blocked(x, z, near ? groundHeight(c.x, c.z) : groundHeight(x, z), lv);
        },
        walkSpeed: () => (S().level === 'out' ? 3.2 : 2),
        canMove: () => S().mode === 'walk',
        modal: () => {
          const ex = S().exhibit;
          if (!ex) return null;
          const blocks = [{ k: 'p', t: ex.text }];
          if (ex.source) blocks.push({ k: 'n', t: 'Kaynak: ' + ex.source.title });
          return { tag: ex.kicker, title: ex.title, blocks, buttons: [{ label: 'Kapat', primary: true, run: () => S().set({ exhibit: null }) }] };
        },
        hud: () => {
          const s = S();
          if (s.mode !== 'walk') return null;
          const door = s.prompt?.id.startsWith('door:'), quest = s.prompt?.id.startsWith('quest:');
          // Şeref Holü görevi (bayrağı al → lahde ört): ekrandaki görev şeridinin VR karşılığı
          const goal = s.level === 'out' && s.quest !== 'done' ? (s.quest === 'start' ? 'Görev: Şeref Holü’nün girişindeki sehpadan bayrağı al.' : 'Görev: bayrağı Atatürk’ün lahdinin üzerine ört.') : null;
          return {
            tag: LEVEL_NAME[s.level], title: s.prompt ? s.prompt.label : 'Anıtkabir',
            lines: [s.prompt ? (quest ? 'A / X: ' + (s.prompt.id === 'quest:pick' ? 'bayrağı al.' : 'bayrağı ört.') : door ? 'A / X: geç. Ya da kapıya ışınla işaret edip tetiğe bas.' : 'A / X: incele. Ya da esere ışınla işaret edip tetiğe bas.') : 'Sol joystick ile yürü. Kapılara ve eserlere ışınla işaret edip tetiğe bas.', ...(goal ? [goal] : [])],
            done: EXHIBITS.filter((e) => visited.has(e.id)).length, total: EXHIBITS.length,
          };
        },
        actions: (): Btn[] => {
          const p = S().prompt;
          const label = p?.id === 'quest:pick' ? 'Bayrağı al' : p?.id === 'quest:drape' ? 'Bayrağı ört' : p?.id.startsWith('door:') ? 'Geç' : 'İncele';
          return p ? [{ label, primary: true, run: interact }] : [];
        },
        menu: (): Btn[] => {
          const t = S().timeOfDay, i = TIMES.findIndex((x) => x.id === t);
          return [
            { label: 'Mozole kapısına git', run: () => S().teleportTo(WALK.door.x, WALK.door.z, WALK.door.yaw) },
            { label: 'Aslanlı Yol başına git', run: () => S().teleportTo(WALK.spawn.x, WALK.spawn.z, WALK.spawn.yaw) },
            { label: 'Günün saati: ' + TIMES[i].label, run: () => S().setTimeOfDay(TIMES[(i + 1) % TIMES.length].id) },
          ];
        },
        target: nextExhibit,
        pickables: () => {
          const s = S(), lv = s.level, fl = levelFloor(lv);
          const list: { x: number; y: number; z: number; r: number; run: () => void }[] = [];
          for (const d of DOORS) if (d.level === lv) list.push({ x: d.at[0], y: floorOf(lv, d.at[0], d.at[1]) + 1.3, z: d.at[1], r: 1.1, run: () => s.teleportTo(d.to.x, d.to.z, d.to.yaw, d.to.level) });
          for (const e of EXHIBITS) if (e.level === lv) list.push({ x: e.at[0], y: fl === null ? e.at[1] : fl + e.at[1], z: e.at[2], r: 1.2, run: () => S().set({ exhibit: { id: e.id, kicker: e.kicker, title: e.title, text: e.text, source: e.source } }) });
          return list;
        },
        onStart: () => {
          // Quest 2 için: gölge, sis efektleri ve partiküller kapalı (düşük kalite). Yakın düzlemi Walker kısaltır.
          const s = S();
          prevQuality = s.quality;
          s.set({ xr: true, selectedPoint: null }); s.setQuality('low');
          if (s.mode !== 'walk') s.teleportTo(WALK.spawn.x, WALK.spawn.z, WALK.spawn.yaw);
        },
        onEnd: () => { const s = S(); s.set({ xr: false }); s.setQuality(prevQuality); },
      });
      ref.current = vr;
    }).catch((e) => console.error(e));
    return () => { dead = true; unsub(); vr?.destroy(); ref.current = null; if (S().xr) S().set({ xr: false }); };
  }, [gl, scene, camera, blocked]);
  return ref;
}
