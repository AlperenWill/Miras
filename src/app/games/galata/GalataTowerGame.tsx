/**
 * Galata Kulesi — "Zamanın Nefesi". Ana oyun bileşeni: bölüm akışı, girdiler ve arayüz.
 *
 * Bütün bölümler BİRİNCİ ŞAHIS, bakış SERBEST (360°; yukarı-aşağı yalnızca boyun sınırı). Oyun dışarıda başlar, kule aşağıdan yukarıya:
 *   Meydan (Kuledibi) → kulenin dibindeki kalabalık sokaklarda dolaş, dükkânlara bak; kule kapısından içeri gir
 *   Zindan (Ceneviz)  → odada dolaş; fener baktığın yere düşer, gizli armaları bakışınla bul, kapıya yürü
 *   Merdiven          → sarmal merdiveni kendin yürüyerek çık; çıkmak nefes harcar, pencere önünde dinlen;
 *                       pencerelerden bakınca kulenin tarihinden anlar (deprem, yangınlar, fırtına)
 *   Sergi (Osmanlı)   → salonda dolaş, vitrine yaklaşıp bak, "İncele"; hepsi bitince terasa çıkan kapı açılır
 *   Teras (bugün)     → balkonda kulenin çevresinde yürü, dört tarihi noktayı bul; dürbünle (yakınlaştır) bak
 * Masaüstü: WASD/oklar yürü, tıkla → fareyle bak (Esc imleci bırakır), E incele, Z dürbün.
 * Dokunmatik: sol joystick yürü, ekranın geri kalanında sürükle → bak. Kaybetme ve süre baskısı yok.
 */
import { WALK_SPEED } from '../shared/speed';
import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ArrowUpDown, Binoculars, Coffee, Eye, Flashlight, Footprints, Landmark, MousePointer2, Play, Search, Store, Wind } from 'lucide-react';
import { ActionDock, Controls, EndSheet, GameMenu, Hint, HudTheme, InfoSheet, InteractPrompt, Objective, RoundAction, StartSheet, TopRow } from '../shared/hud/Hud';
import { useSettings } from '../shared/hud/settings';
import { LOOK_PITCH, LOOK_YAW, LookCrosshair, useMouseLook } from '../shared/mouseLook';
import { Joystick } from '../shared/Joystick';
import { CHAPTERS, CHAPTER_LABEL, useGalata, type Chapter } from './store';
import { galataAudio, type Floor } from './AudioManager';
import { supportsWebGL, useDevice } from './device';
import { CRESTS } from './dungeon';
import { EXHIBITS } from './exhibits';
import { VIEWPOINTS, bearingOf } from './panorama';
import { WINDOWS } from './StaircaseMechanic';
import { clampPitch } from './firstPerson';
import { Player, doorway, fp, move, TERRACE_AREA, type PlayerEvent } from './Player';
import { GameVR, vrNow, type GameVROpts } from '../shared/xr/GameVR';
import * as St from './StaircaseMechanic';
import { DUNGEON_AREA, TOWER } from './dungeon';
import { EXHIBIT_AREA, VITRINE_CIRCLES } from './exhibits';
import { clampTo, type Area } from './firstPerson';
import DungeonScene from './DungeonScene';
import StaircaseScene from './StaircaseScene';
import ExhibitScene from './ExhibitScene';
import TerracePanorama from './TerracePanorama';
import TerraceDetails from './TerraceDetails';
import SquareScene from './SquareScene';
import { CAFE_SEATS, SHOPS, SHOPS_TO_SEE, STREETS, clampMeydan, seatPose } from './meydan';
import CafeDrink, { type Drink } from './CafeDrink';
import Fallback from './Fallback';
import { FloorScene } from './FloorScene';
import { FLOORS, FLOOR_SOURCE, ROOM_R, floorDef, itemCircles } from './floors';

const FLOOR: Record<Chapter, Floor> = { giris: 'giris', meydan: 'meydan', kat: 'sergi', zindan: 'zindan', merdiven: 'merdiven', sergi: 'sergi', teras: 'teras', son: 'teras' };
const isTouch = typeof window !== 'undefined' && matchMedia('(pointer: coarse)').matches;
const SRC = { title: 'Wikipedia — Galata Tower', url: 'https://en.wikipedia.org/wiki/Galata_Tower' };
const INTRO_TEXT = 'Galata Kulesi 1348’de Cenevizliler tarafından yapıldı. Yüzyıllar boyunca gözetleme kulesi, zindan ve yangın kulesi oldu. Önce kulenin dibindeki kalabalık meydanda dolaşıp dükkânlara bakacak, sonra kapıdan girip kendi gözlerinle aşağıdan yukarıya tırmanacaksın.';
const SQUARE_TEXT = 'Kuledibi’ndesin. Sokaklar kalabalık; müzik aletçileri, simitçi, kahvehane. Bir dükkâna yaklaşıp vitrinine bakınca E ile incele. Hazır olunca kulenin kapısından içeri gir.';
const shopStreet = (id: string) => STREETS.find((x) => x.id === id)?.name ?? 'Kuledibi meydanı';
const STAIR_TEXT = 'Dar sarmal merdiveni yürüyerek çık. Yükseldikçe nefesin azalır; durunca, en çok da bir pencerenin önünde dinlenince yeniden dolar. Bir pencereye bakıp E’ye basarak dışarı bak.';
const TERRACE_TEXT = 'Terasa ulaştın. Aşağıda başladığın meydan. Balkonda kulenin çevresinde yürü ve dört tarihi noktayı bul; birine bakınca E ile tanı. Dürbünle daha kolay seçersin.';
const DIRS = ['kuzey', 'kuzeydoğu', 'doğu', 'güneydoğu', 'güney', 'güneybatı', 'batı', 'kuzeybatı'];
const dirName = (b: number) => DIRS[Math.round(b / 45) % 8];

export default function GalataTowerGame({ onExit }: { onExit: () => void }) {
  if (!supportsWebGL) return <Fallback onExit={onExit} />;
  return <Game onExit={onExit} />;
}

function Game({ onExit }: { onExit: () => void }) {
  const device = useDevice();
  const g = useGalata();
  const [fade, setFade] = useState(false), [paused, setPaused] = useState(false);
  const [card, setCard] = useState<{ title: string; era?: string; text: string; source?: { title: string; url: string } } | null>(null);
  const [windows, setWindows] = useState<string[]>([]), [near, setNear] = useState<string | null>(null), [breath, setBreath] = useState(1), [zoom, setZoom] = useState(false), [lift, setLift] = useState(false);

  // ---------- ses ----------
  const G = useSettings(); useEffect(() => { galataAudio.setMuted(G.muted); }, [G.muted]);
  useEffect(() => { galataAudio.setFloor(FLOOR[g.chapter]); }, [g.chapter]);
  useEffect(() => () => galataAudio.dispose(), []);

  const go = useCallback((c: Chapter) => {
    setFade(true); setCard(null); galataAudio.hush(); if (document.pointerLockElement) document.exitPointerLock?.();
    setTimeout(() => { useGalata.getState().setChapter(c); setTimeout(() => setFade(false), 120); }, 550);
  }, []);
  const narrate = useCallback((title: string, text: string, extra?: { era?: string; source?: { title: string; url: string } }) => {
    setCard({ title, text, ...extra }); galataAudio.speak(text);
  }, []);
  const closeCard = useCallback(() => { setCard(null); galataAudio.hush(); }, []);
  // keşif kartları okunduktan sonra kendiliğinden kapanır (telefonda joystick'i uzun süre kapatmasın)
  useEffect(() => { if (!card) return; const t = setTimeout(() => setCard(null), Math.max(9000, card.text.length * 75)); return () => clearTimeout(t); }, [card]);

  // ---------- bölüm girişleri ----------
  useEffect(() => {
    setNear(null); setZoom(false); fp.zoom = false;
    if (g.chapter === 'meydan') galataAudio.speak(SQUARE_TEXT);
    setLift(false);
    if (g.chapter === 'kat') galataAudio.speak('Kulenin içindesin. Katta dolaş, bir şeye yaklaşıp bakınca E ile incele. Kat değiştirmek için asansöre bak.');
    if (g.chapter === 'zindan') galataAudio.speak('Karanlıkta yalnızca fenerin var; baktığın yere düşer. Duvarları tara; fener bir armayı aydınlatınca E ile incele.');
    if (g.chapter === 'merdiven') { setWindows([]); setBreath(1); galataAudio.speak(STAIR_TEXT); }
    if (g.chapter === 'sergi') galataAudio.speak('Salonda dolaş. Bir vitrine yaklaşıp ona bakınca İncele belirir.');
    if (g.chapter === 'teras') { setCard(null); galataAudio.speak(TERRACE_TEXT); }
  }, [g.chapter]);

  // VR: bölüm değişince oyuncuyu yeni başlangıç noktasına ışınla (spawn, Player'ın efektinde önce çalışır)
  useEffect(() => { const api = vrNow.api; if (api?.active && g.chapter !== 'giris') api.teleportTo(fp.x, fp.z, fp.x - Math.sin(fp.yaw), fp.z - Math.cos(fp.yaw)); }, [g.chapter]);

  // ---------- kahvehane: masaya otur, çay / kahve iç ----------
  const [sit, setSit] = useState<number | null>(null), [drink, setDrink] = useState<Drink | null>(null), [sip, setSip] = useState(0);
  const sitDown = useCallback((i: number) => { const p = seatPose(i); Object.assign(fp, { x: p.x, z: p.z, yaw: p.yaw, pitch: -0.5, sit: true }); setSit(i); setDrink(null); setNear(null); }, []);
  const standUp = useCallback(() => { fp.sit = false; setSit(null); setDrink(null); setCard(null); galataAudio.hush(); }, []);
  const order = useCallback((k: Drink) => { setDrink(k); setSip(0); galataAudio.chime(); const t = DRINK_TEXT[k]; setCard({ title: t.title, text: t.text, era: 'Kahvehane · kule meydanı', source: t.source }); galataAudio.speak(t.text); }, []);
  useEffect(() => { fp.sit = false; setSit(null); setDrink(null); }, [g.chapter]);
  // alttaki panel (masa / asansör) açılınca imleç kendiliğinden serbest kalır, düğmelere tıklanabilir
  useEffect(() => { if ((sit !== null || lift) && document.pointerLockElement) document.exitPointerLock?.(); }, [sit, lift]);
  const sitRef = useRef(sit); sitRef.current = sit; const drinkRef = useRef(drink); drinkRef.current = drink;

  // ---------- oyuncu olayları ----------
  /** Oyuncu E'ye / düğmeye basınca: bakılan hedefin kartı (bölüme göre arma, pencere, vitrin, manzara). Hiçbiri kendiliğinden açılmaz. */
  const inspect = useCallback((id: string | null) => {
    if (!id) return; const c = useGalata.getState().chapter;
    if (c === 'meydan' && id.startsWith('masa-')) { sitDown(Number(id.slice(5))); return; }
    if (c === 'meydan') { const sh = SHOPS.find((x) => x.id === id); if (!sh) return; useGalata.getState().seeShop(sh.id); galataAudio.chime(); narrate(sh.name, sh.text, { era: `${sh.sign} · ${shopStreet(sh.street)}`, source: sh.source }); return; }
    if (c === 'kat') {
      if (id === 'asansor') { setLift(true); return; }
      const f = floorDef(useGalata.getState().floor), it = f.items.find((x) => x.id === id); if (!it) return;
      if (it.kind === 'kapi') { go(it.to === 'teras' ? 'teras' : 'meydan'); return; }
      useGalata.getState().seeFloorItem(it.id); galataAudio.chime(); narrate(it.name, it.text ?? '', { era: `${f.n}. kat · ${f.name}`, source: FLOOR_SOURCE }); return;
    }
    if (c === 'zindan') { onFindRef.current(id); setNear(null); return; }
    if (c === 'merdiven') { const w = WINDOWS.find((x) => x.id === id); if (!w) return; setWindows((ws) => ws.includes(w.id) ? ws : [...ws, w.id]); setNear(null); galataAudio.chime(); narrate(w.title, w.text, { era: w.era, source: w.source }); return; }
    if (c === 'teras') { const i = VIEWPOINTS.findIndex((x) => x.id === id); if (i < 0) return; const v = VIEWPOINTS[i]; useGalata.getState().setViewpoint(i, v.id); setNear(null); galataAudio.chime(); narrate(v.name, v.text, { era: v.era, source: v.source }); return; }
    const e = EXHIBITS.find((x) => x.id === id); if (!e) return;
    useGalata.getState().seeExhibit(e.id); galataAudio.chime(); narrate(e.name, e.text, { era: e.era, source: e.source });
  }, [go, narrate, sitDown]);
  const ride = useCallback((n: number) => {
    setLift(false); setNear(null); if (n === useGalata.getState().floor) return;
    setFade(true); setCard(null); galataAudio.hush();
    setTimeout(() => { useGalata.getState().setFloor(n); setTimeout(() => setFade(false), 120); }, 550);
  }, []);
  const onEvent = useCallback((e: PlayerEvent) => {
    if (e.type === 'tower-door') { useGalata.getState().setFloor(0); go('kat'); }
    if (e.type === 'walk-door') { Object.assign(doorway, { to: e.to, angle: e.angle }); if (e.to === 'kat') useGalata.getState().setFloor(8); go(e.to); }
    if (e.type === 'dungeon-door') go('merdiven');
    if (e.type === 'stairs-top') { galataAudio.chime(); go('sergi'); }
    if (e.type === 'exhibit-exit') go('teras');
    if (e.type === 'breath') setBreath(e.value);
    if (e.type === 'near') setNear(e.id);
    if (e.type === 'window') { const w = WINDOWS.find((x) => x.id === e.id)!; setWindows((ws) => ws.includes(w.id) ? ws : [...ws, w.id]); galataAudio.chime(); narrate(w.title, w.text, { era: w.era, source: w.source }); }
    if (e.type === 'viewpoint') { const v = VIEWPOINTS[e.index]; useGalata.getState().setViewpoint(e.index, v.id); galataAudio.chime(); narrate(v.name, v.text, { era: v.era, source: v.source }); }
  }, [go, narrate]);
  const onFind = useCallback((id: string) => {
    const c = CRESTS.find((x) => x.id === id)!;
    useGalata.getState().findCrest(id); galataAudio.chime();
    narrate(c.name, c.text, { era: 'Ceneviz · 14. yüzyıl', source: SRC });
  }, [narrate]);
  const onFindRef = useRef(onFind); onFindRef.current = onFind;

  // ---------- girdiler ----------
  const active = g.chapter !== 'giris' && !paused && !fade;
  fp.frozen = !active || sit !== null;
  const look = useMouseLook((dx, dy) => { const k = fp.zoom ? 0.35 : 1; fp.yaw -= dx * LOOK_YAW * k; fp.pitch = clampPitch(fp.pitch - dy * LOOK_PITCH * k); }, () => active);
  const toggleZoom = useCallback(() => { fp.zoom = !fp.zoom; setZoom(fp.zoom); }, []);
  const stick = useRef({ x: 0, y: 0 }), keys = useRef(new Set<string>());
  const nearRef = useRef(near); nearRef.current = near; const liftRef = useRef(lift); liftRef.current = lift; const cardRef = useRef(card); cardRef.current = card;
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      keys.current.add(e.code); if (e.code.startsWith('Arrow') || e.code === 'Space') e.preventDefault(); if (e.repeat) return;
      const c = useGalata.getState().chapter;
      if (e.code === 'KeyE') { if (cardRef.current) closeCard(); else if (c !== 'giris' && c !== 'son') inspect(nearRef.current); }
      if (e.code === 'KeyZ' && (c === 'teras' || c === 'son')) toggleZoom();
      if (c === 'meydan' && sitRef.current !== null) {   // masada: 1 çay · 2 kahve · Boşluk/F yudumla · Q kalk
        if (e.code === 'Digit1' || e.code === 'Numpad1') order('cay');
        if (e.code === 'Digit2' || e.code === 'Numpad2') order('kahve');
        if ((e.code === 'Space' || e.code === 'KeyF') && drinkRef.current) setSip((n) => n + 1);
        if (e.code === 'KeyQ') standUp();
      }
    };
    const up = (e: KeyboardEvent) => keys.current.delete(e.code);
    addEventListener('keydown', down); addEventListener('keyup', up);
    let raf = 0;
    const loop = () => {
      const k = keys.current, kf = (k.has('KeyW') || k.has('ArrowUp') ? 1 : 0) - (k.has('KeyS') || k.has('ArrowDown') ? 1 : 0), ks = (k.has('KeyD') || k.has('ArrowRight') ? 1 : 0) - (k.has('KeyA') || k.has('ArrowLeft') ? 1 : 0);
      move.fwd = THREE.MathUtils.clamp(kf - stick.current.y, -1, 1); move.strafe = THREE.MathUtils.clamp(ks + stick.current.x, -1, 1);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => { removeEventListener('keydown', down); removeEventListener('keyup', up); cancelAnimationFrame(raf); };
  }, [closeCard, inspect, toggleZoom, order, standUp]);
  // dokunmatik bakış: joystick dışındaki her sürükleme
  const drag = useRef<{ id: number; x: number; y: number } | null>(null);
  const onPointerDown = (e: React.PointerEvent) => { galataAudio.unlock(); look.lock(e); if (e.pointerType !== 'mouse' && active) drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY }; };
  const onPointerMove = (e: React.PointerEvent) => {
    const d = drag.current; if (!d || d.id !== e.pointerId) return;
    const k = useSettings.getState().sensitivity * (fp.zoom ? 0.35 : 1);
    fp.yaw += (e.clientX - d.x) * 0.006 * k; fp.pitch = clampPitch(fp.pitch + (e.clientY - d.y) * 0.005 * k); d.x = e.clientX; d.y = e.clientY;
  };
  const onPointerUp = (e: React.PointerEvent) => { if (drag.current?.id === e.pointerId) drag.current = null; };

  // test/inceleme: ?debug
  useEffect(() => { if (location.search.includes('debug')) (window as unknown as { __galata: unknown }).__galata = { setChapter: go, setFloor: (n: number) => useGalata.getState().setFloor(n), fp, look: (yaw: number, pitch = 0) => { fp.yaw = yaw; fp.pitch = pitch; }, tp: (x: number, z: number, theta?: number) => { fp.x = x; fp.z = z; if (theta !== undefined) fp.theta = theta; }, state: () => ({ ...useGalata.getState(), windows, near, breath }) }; }, [go, windows, near, breath]);

  const start = (c: Chapter) => { galataAudio.unlock(); go(c); };
  const allCrests = g.crests.length >= CRESTS.length, allExhibits = g.exhibits.length >= EXHIBITS.length, allViews = g.viewed.length >= VIEWPOINTS.length;
  const nextView = VIEWPOINTS.find((v) => !g.viewed.includes(v.id));
  const objective = (() => {
    if (g.chapter === 'meydan') return { icon: <Store size={15} />, label: g.shops.length >= SHOPS_TO_SEE ? 'Dükkânlar tamam · kule kapısından gir' : 'Dükkânlara bak · kule kapısından gir', done: Math.min(g.shops.length, SHOPS_TO_SEE), total: SHOPS_TO_SEE };
    if (g.chapter === 'kat') { const f = floorDef(g.floor), its = f.items.filter((x) => x.kind !== 'kapi'); return { icon: <Landmark size={15} />, label: `${f.n}. kat · ${f.name}`, done: its.filter((x) => g.floorSeen.includes(x.id)).length, total: its.length }; }
    if (g.chapter === 'zindan') return { icon: <Flashlight size={15} />, label: allCrests ? 'Armalar tamam · ışıklı kapıya yürü' : 'Fenerle gizli armaları bul · kapı hep açık', done: g.crests.length, total: CRESTS.length };
    if (g.chapter === 'merdiven') return { icon: <Footprints size={15} />, label: 'Kulenin tepesine çık · pencerelerden bak', done: windows.length, total: WINDOWS.length };
    if (g.chapter === 'sergi') return { icon: <Search size={15} />, label: allExhibits ? 'Vitrinler tamam · ışıklı kapıdan terasa çık' : 'Vitrinleri incele · teras kapısı hep açık', done: g.exhibits.length, total: EXHIBITS.length };
    if (g.chapter === 'teras') return { icon: <Binoculars size={15} />, label: nextView ? `Bul: ${nextView.name} (${dirName(bearingOf(nextView.coord))})` : 'Bütün noktalar bulundu', done: g.viewed.length, total: VIEWPOINTS.length };
    return null;
  })();
  const hint = isTouch ? 'Sol joystick: yürü · ekranı sürükle: bak' : 'WASD: yürü · fareyle sürükle: bak';

  return (
    <div className="fixed inset-0 select-none overflow-hidden bg-black" style={{ touchAction: 'none' }} onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp} onPointerCancel={onPointerUp}>
      <HudTheme theme={THEME}>
      <Canvas shadows={device.shadows} dpr={device.dpr} gl={{ antialias: device.antialias, powerPreference: 'high-performance' }}
        camera={{ fov: 50, near: 0.1, far: 40000, position: [60, 30, 60] }} onCreated={({ gl }) => { gl.toneMapping = THREE.ACESFilmicToneMapping; }}>
        <Suspense fallback={null}>
          {g.chapter === 'giris' && <Intro blocks={device.cityBlocks} />}
          {g.chapter === 'meydan' && <SquareScene shadows={device.shadows} near={near} seen={g.shops} />}
          {g.chapter === 'meydan' && sit !== null && drink && <CafeDrink at={CAFE_SEATS[sit]} toward={[seatPose(sit).x, seatPose(sit).z]} kind={drink} sip={sip} />}
          {g.chapter === 'kat' && <FloorScene floor={g.floor} near={near} />}
          {g.chapter === 'zindan' && <DungeonScene found={g.crests} open onAim={setNear} />}
          {g.chapter === 'merdiven' && <StaircaseScene />}
          {g.chapter === 'sergi' && <ExhibitScene seen={g.exhibits} near={near} open />}
          {(g.chapter === 'teras' || g.chapter === 'son') && <><TerracePanorama shadows={device.shadows} blocks={device.cityBlocks} /><Suspense fallback={null}><TerraceDetails /></Suspense></>}
          <GameVR opts={vrOpts({ go, inspect, closeCard, nearRef, cardRef, start: () => start('meydan'), liftRef, ride })} />
          <Player chapter={g.chapter} floor={g.floor} done={{ crests: allCrests, windows, exhibits: g.exhibits, viewed: g.viewed, open: true }} onEvent={onEvent} />
        </Suspense>
      </Canvas>

      <TopRow onExit={onExit} objective={objective ? <Objective icon={objective.icon} label={objective.label} done={objective.done} total={objective.total} /> : undefined}
        right={<GameMenu onPause={setPaused} help={<Controls items={CONTROLS} />} onRestart={() => { g.restart(); go('meydan'); }} onExit={onExit}
          extra={(close) => <div className="grid grid-cols-2 gap-2" data-ui>{([['meydan', 'Meydan'], ['kat', 'Katlar'], ['teras', 'Teras']] as [Chapter, string][]).map(([c, l]) => <button key={c} onClick={() => { close(); go(c); }} className={`h-11 rounded-xl text-sm font-semibold ring-1 ring-black/10 ${g.chapter === c ? 'bg-[#1f1b17] text-white' : 'bg-white text-[#1f1b17]'}`}>{l}</button>)}<a href="https://sketchfab.com/3d-models/f8cf2b1df2764cabb1ae0f4a744515fc" target="_blank" rel="noreferrer" className="col-span-2 text-center text-[11px] text-black/50 underline">Kule modeli: mikaillbayramm18 · CC BY 4.0</a><a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer" className="col-span-2 -mt-1 text-center text-[11px] text-black/50 underline">Şehir verisi: © OpenStreetMap katkıcıları · Overture Maps · ODbL</a></div>} />} />
      {g.chapter !== 'giris' && <LookCrosshair locked={look.locked} />}

      {/* merdiven: nefes göstergesi */}
      {g.chapter === 'merdiven' && <div className="pointer-events-none absolute left-1/2 top-[68px] z-20 w-44 -translate-x-1/2 rounded-full bg-[#f7f5f1]/85 px-3 py-1.5 text-[11px] font-semibold text-[#1f1b17] shadow ring-1 ring-black/5 backdrop-blur-md sm:top-[72px]" style={{ marginTop: 56 }}>
        <div className="flex items-center gap-1.5"><Wind size={12} /> Nefes<div className="ml-1 h-1.5 flex-1 overflow-hidden rounded-full bg-black/10"><div className="h-full rounded-full transition-[width] duration-200" style={{ width: `${Math.round(breath * 100)}%`, background: breath < 0.3 ? '#c2453a' : THEME.accent }} /></div></div>
      </div>}
      {/* zindan: armanın üzerinde tutma ilerlemesi */}
      {near && !card && !lift && (g.chapter === 'meydan' || g.chapter === 'kat' || g.chapter === 'zindan' || g.chapter === 'merdiven' || g.chapter === 'teras' || (g.chapter === 'sergi' && !g.exhibits.includes(near))) && (
        <InteractPrompt icon={<Eye size={18} />} label={g.chapter === 'kat' ? katLabel(g.floor, near) : g.chapter === 'meydan' ? (near.startsWith('masa-') ? 'Masaya otur' : `Dükkâna bak: ${SHOPS.find((x) => x.id === near)?.name ?? ''}`) : g.chapter === 'zindan' ? 'Armayı incele' : g.chapter === 'merdiven' ? 'Pencereden bak' : g.chapter === 'teras' ? 'Bu yapıyı tanı' : `İncele: ${EXHIBITS.find((x) => x.id === near)?.name ?? ''}`} onClick={() => inspect(near)} />
      )}

      {g.chapter !== 'giris' && g.chapter !== 'son' && isTouch && <Joystick stick={stick} color="bg-[#b5582f]" />}
      {(g.chapter === 'teras' || g.chapter === 'son') && <ActionDock>
        {g.chapter === 'teras' && allViews && <RoundAction label="Turu bitir" primary size={68} onClick={() => { g.complete(); setCard(null); go('son'); }}><Play size={26} /></RoundAction>}
        {(g.chapter === 'teras' || g.chapter === 'son') && <RoundAction label={zoom ? 'Dürbünü indir (Z)' : 'Dürbün (Z)'} primary={!allViews && g.chapter === 'teras'} size={58} onClick={toggleZoom}><Binoculars size={24} /></RoundAction>}
      </ActionDock>}
      {g.chapter !== 'giris' && g.chapter !== 'son' && !card && <Hint>{hint}{g.chapter === 'teras' ? ' · E: tanı · Z: dürbün' : g.chapter === 'meydan' ? ' · E: dükkâna bak' : ' · E: incele'}</Hint>}

      {g.chapter === 'meydan' && sit !== null && <div className="absolute inset-x-0 bottom-0 z-40 p-3 sm:bottom-6 sm:left-1/2 sm:w-[380px] sm:-translate-x-1/2" data-ui>
        <div className="rounded-3xl bg-[#f7f5f1]/95 p-4 shadow-xl ring-1 ring-black/10 backdrop-blur-md">
          <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-[#1f1b17]"><Coffee size={16} />Kahvehane · masadasın<button onClick={standUp} className="ml-auto h-9 rounded-full px-3 text-xs ring-1 ring-black/10">Kalk{isTouch ? '' : ' (Q)'}</button></div>
          <div className="grid grid-cols-3 gap-2">
            {([['cay', 'Çay', '1'], ['kahve', 'Türk kahvesi', '2']] as [Drink, string, string][]).map(([k, l, key]) => <button key={k} onClick={() => order(k)} className={`h-11 rounded-xl text-sm font-semibold ring-1 ring-black/10 ${drink === k ? 'bg-[#1f1b17] text-white' : 'bg-white text-[#1f1b17]'}`}>{l}{!isTouch && <span className="ml-1 text-[10px] opacity-50">{key}</span>}</button>)}
            <button disabled={!drink} onClick={() => setSip((n) => n + 1)} className="h-11 rounded-xl bg-white text-sm font-semibold text-[#1f1b17] ring-1 ring-black/10 disabled:opacity-40">Yudumla{!isTouch && <span className="ml-1 text-[10px] opacity-50">Boşluk</span>}</button>
          </div>
          <p className="mt-2 text-[11px] text-black/50">{isTouch ? 'Etrafa bakabilirsin; yürümek için kalk.' : 'Klavye: 1 çay · 2 kahve · Boşluk yudumla · Q kalk. Fareyle de seçebilirsin.'}</p>
        </div>
      </div>}
      {g.chapter === 'kat' && lift && <div className="absolute inset-x-0 bottom-0 z-40 p-3 sm:bottom-6 sm:left-1/2 sm:w-[380px] sm:-translate-x-1/2" data-ui>
        <div className="rounded-3xl bg-[#f7f5f1]/95 p-4 shadow-xl ring-1 ring-black/10 backdrop-blur-md">
          <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-[#1f1b17]"><ArrowUpDown size={16} />Asansör · kat seç<button onClick={() => setLift(false)} className="ml-auto h-9 rounded-full px-3 text-xs ring-1 ring-black/10">Kapat</button></div>
          <div className="grid grid-cols-5 gap-2">{[...FLOORS].reverse().map((f) => <button key={f.n} onClick={() => ride(f.n)} title={f.name} className={`h-11 rounded-xl text-sm font-semibold ring-1 ring-black/10 ${g.floor === f.n ? 'bg-[#1f1b17] text-white' : 'bg-white text-[#1f1b17]'}`}>{f.n}</button>)}</div>
          <p className="mt-2 text-[11px] text-black/50">{floorDef(g.floor).name}</p>
        </div>
      </div>}
      {g.chapter === 'giris' && <IntroCard reached={g.reached} completed={!!g.completedAt} onStart={start} />}
      {g.chapter === 'son' && <EndCard shops={g.shops.length} crests={g.crests.length} exhibits={g.exhibits.length} views={g.viewed.length} onReplay={() => { g.restart(); go('meydan'); }} onExit={onExit} />}
      {card && g.chapter !== 'giris' && g.chapter !== 'son' && <StoryCard {...card} onClose={closeCard} />}
      <div className={`pointer-events-none absolute inset-0 bg-black transition-opacity duration-500 ${fade ? 'opacity-100' : 'opacity-0'}`} aria-hidden />
      </HudTheme>
    </div>
  );
}

/* ================= Giriş sahnesi: kule dışarıdan, otomatik sinematik dönüş ================= */
function Intro({ blocks }: { blocks: number }) {
  const { camera } = useThree();
  useEffect(() => { (camera as THREE.PerspectiveCamera).fov = 45; (camera as THREE.PerspectiveCamera).updateProjectionMatrix(); }, [camera]);
  useFrame(({ clock }) => {
    const dbg = (window as unknown as { __introCam?: [number, number, number, number] }).__introCam;   // ?debug incelemesi: [açı, yükseklik, uzaklık, bakış yüksekliği]
    if (dbg) { camera.position.set(Math.cos(dbg[0]) * dbg[2], dbg[1], Math.sin(dbg[0]) * dbg[2]); camera.lookAt(0, dbg[3], 0); return; }
    const a = clock.elapsedTime * 0.05 + 2.2;
    const asp = (camera as THREE.PerspectiveCamera).aspect, tall = asp < 0.8, d = tall ? 250 : 150;
    camera.position.set(Math.cos(a) * d, 34 + Math.sin(clock.elapsedTime * 0.1) * 4, Math.sin(a) * d);
    camera.lookAt(0, 36, 0);
    // kart kuleyi örtmesin: geniş ekranda kart ortada (bakış sola döner, kule sağda kalır); dikey telefonda kart altta (bakış aşağı iner, kule üstte kalır)
    if (asp > 1.2) camera.rotateY(Math.min(0.42, (asp - 1) * 0.45));
    if (tall) camera.rotateX(-0.22);
  });
  // arka plan: oyunun geçtiği meydan ve şehir (terastan görülenle aynı sahne), kule modeli ortada
  return <TerracePanorama shadows={false} blocks={blocks} />;
}

/* ================= Arayüz parçaları ================= */
function IntroCard({ reached, completed, onStart }: { reached: Chapter; completed: boolean; onStart: (c: Chapter) => void }) {
  const i = CHAPTERS.indexOf(reached), last = i > CHAPTERS.indexOf('meydan') && i < CHAPTERS.indexOf('son') ? reached : null;   // meydan başlangıçtır
  const resume = last === 'zindan' || last === 'merdiven' || last === 'sergi' ? 'kat' : last;   // eski kayıtlar akıştan çıkan bölümlere değil katlara döner
  return <StartSheet kicker="İstanbul · Beyoğlu · 1348" title="Galata Kulesi: Zamanın Nefesi" intro={INTRO_TEXT} controls={CONTROLS}
    cta={completed ? 'Yeniden başla' : 'Başla'} ctaIcon={<Play size={18} />} onStart={() => onStart('meydan')}
    secondary={resume ? <button onClick={() => onStart(resume)} className="h-12 flex-1 rounded-2xl px-3 text-sm font-semibold ring-1 ring-black/10">Devam: {CHAPTER_LABEL[resume]}</button> : undefined} />;
}
function StoryCard({ title, era, text, source, onClose }: { title: string; era?: string; text: string; source?: { title: string; url: string }; onClose?: () => void }) {
  return <InfoSheet kicker={era ?? 'Galata Kulesi'} title={title} text={text} source={source} onClose={onClose} />;
}
function EndCard({ shops, crests, exhibits, views, onReplay, onExit }: { shops: number; crests: number; exhibits: number; views: number; onReplay: () => void; onExit: () => void }) {
  const text = useMemo(() => 'Ceneviz gözetleme kulesi, Osmanlı zindanı ve yangın kulesi, bugün bir müze. Galata Kulesi’nin altı yüzyıllık hafızasını aşağıdan yukarıya yaşadın.', []);
  useEffect(() => { galataAudio.speak(text); }, [text]);
  return <EndSheet kicker="Gün batımı · 51 metre" title="Kulenin hafızası" text={<>{text}<span className="mt-3 grid grid-cols-4 gap-2 text-sm">{[[shops, 'dükkân'], [crests, 'arma'], [exhibits, 'vitrin'], [views, 'manzara']].map(([n, l]) => <span key={l} className="rounded-xl bg-black/[0.04] p-2"><b className="block text-lg">{n}</b>{l}</span>)}</span></>} stayLabel="Yeniden oyna" onStay={onReplay} onExit={onExit} />;
}

const THEME = { accent: '#b5582f' };
const CONTROLS = [
  { icon: <Footprints size={16} />, text: <><b>WASD</b> ya da oklar: yürü · telefonda sol joystick</> },
  { icon: <MousePointer2 size={16} />, text: <>Fareyle basılı tutup sürükle: 360° bak · telefonda ekranı sürükle</> },
  { icon: <Store size={16} />, text: <>Meydan: dükkâna yaklaşıp vitrine bak, <b>E</b> ile incele; kule kapısından içeri gir</> },
  { icon: <ArrowUpDown size={16} />, text: <>Katlar: eşyaya yaklaşıp bak, <b>E</b> ile incele; asansöre bakıp kat seç</> },
  { icon: <Binoculars size={16} />, text: <>Teras: noktayı bul, <b>Z</b> ile dürbün</> },
];

// ---------- VR (WebXR) ----------
const inArea = (a: Area, x: number, z: number) => { const [cx, cz] = clampTo(a, [x, z]); return Math.abs(cx - x) < 1e-6 && Math.abs(cz - z) < 1e-6; };
type Card = { title: string; era?: string; text: string; source?: { title: string; url: string } } | null;
const DRINK_TEXT: Record<Drink, { title: string; text: string; source: { title: string; url: string } }> = {
  cay: { title: 'Çay', text: 'Türkiye’de çay iki katlı çaydanlıkta demlenir; altta su kaynar, üstte demlik durur. İnce belli bardakta, tabağında şekerle gelir; demin koyuluğu suyla açılarak ayarlanır.', source: { title: 'Wikipedia — Turkish tea', url: 'https://en.wikipedia.org/wiki/Turkish_tea' } },
  kahve: { title: 'Türk kahvesi', text: 'İnce çekilmiş kahve cezvede su (ve isteğe göre şeker) ile ağır ağır pişirilir, süzülmeden köpüğüyle fincana dökülür. Yanında bir bardak su ve çoğu zaman lokumla gelir. 2013’te UNESCO Somut Olmayan Kültürel Miras listesine girdi.', source: { title: 'UNESCO — Turkish coffee culture and tradition', url: 'https://ich.unesco.org/en/RL/turkish-coffee-culture-and-tradition-00645' } },
};
const katLabel = (n: number, id: string) => { if (id === 'asansor') return 'Asansör: kat seç'; const it = floorDef(n).items.find((x) => x.id === id); return it?.kind === 'kapi' ? (it.to === 'teras' ? 'Terasa çık' : 'Meydana çık') : `İncele: ${it?.name ?? ''}`; };
function vrOpts(o: { liftRef: { current: boolean }; ride: (n: number) => void; go: (c: Chapter) => void; inspect: (id: string | null) => void; closeCard: () => void; nearRef: { current: string | null }; cardRef: { current: Card }; start: () => void }): GameVROpts {
  const C = () => useGalata.getState().chapter;
  return {
    accent: '#c08a3a',
    getPose: () => ({ x: fp.x, z: fp.z, yaw: fp.yaw }),
    setPose: (x, z, yaw) => { fp.x = x; fp.z = z; fp.yaw = yaw; fp.pitch = 0; if (C() === 'merdiven') fp.theta = St.clampTheta(St.unwrap(fp.theta, x, z)); },
    ground: (x, z) => {
      const c = C();
      if (c === 'merdiven') return St.floorAt(St.clampTheta(St.unwrap(fp.theta, x, z)));
      if (c === 'teras' || c === 'son') return TOWER.terraceY;
      return 0;
    },
    walkable: (x, z) => {
      const c = C();
      if (c === 'meydan') { const [cx, cz] = clampMeydan([x, z]); return Math.hypot(cx - x, cz - z) < 1e-6; }
      if (c === 'kat') return Math.hypot(x, z) < ROOM_R - 0.5 && itemCircles(floorDef(useGalata.getState().floor)).every((v) => Math.hypot(x - v.x, z - v.z) > v.r);
      if (c === 'zindan') return inArea(DUNGEON_AREA, x, z);
      if (c === 'merdiven') { const r = Math.hypot(x, z); if (r < St.WALK_MIN || r > St.WALK_MAX) return false; const t = St.unwrap(fp.theta, x, z); return t >= -0.2 && t <= St.TOP_THETA + 0.15 && Math.abs(t - fp.theta) < 1; }
      if (c === 'sergi') return inArea(EXHIBIT_AREA, x, z) && VITRINE_CIRCLES.every((v) => Math.hypot(x - v.x, z - v.z) > v.r);
      if (c === 'teras' || c === 'son') return inArea(TERRACE_AREA, x, z);
      return false;
    },
    walkSpeed: WALK_SPEED,
    canMove: () => { const c = C(); return c !== 'giris' && c !== 'son' && !o.cardRef.current; },
    modal: () => {
      const k = o.cardRef.current;
      if (!k && o.liftRef.current && C() === 'kat') return { tag: 'Asansör', title: 'Kat seç', blocks: [], buttons: [...FLOORS].reverse().map((f) => ({ label: `${f.n}. kat`, run: () => o.ride(f.n) })) };
      if (k) return { tag: k.era, title: k.title, blocks: [{ k: 'p', t: k.text }, ...(k.source ? [{ k: 'n' as const, t: 'Kaynak: ' + k.source.title }] : [])], buttons: [{ label: 'Kapat', primary: true, run: o.closeCard }] };
      return null;
    },
    hud: () => {
      const g = useGalata.getState(), c = g.chapter; if (c === 'giris') return null;
      return { tag: 'Galata Kulesi', title: CHAPTER_LABEL[c], lines: [o.nearRef.current ? 'A / X: incele' : c === 'meydan' ? 'Dükkânlara bak; kule kapısından içeri gir' : c === 'merdiven' ? 'Sarmal merdivenden yukarı yürü; pencereye bakıp A / X' : 'Yürü ve etrafa bak'] };
    },
    actions: () => (o.nearRef.current && !o.cardRef.current ? [{ label: 'İncele', primary: true, run: () => o.inspect(o.nearRef.current) }] : []),
    menu: () => (['meydan', 'kat', 'teras'] as Chapter[]).map((c) => ({ label: 'Bölüm: ' + CHAPTER_LABEL[c], run: () => o.go(c) })),
    onStart: () => { if (C() === 'giris') o.start(); },
  };
}
