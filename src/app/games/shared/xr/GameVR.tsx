/**
 * Oyunlar için ortak VR köprüsü: public/miras-vr/miras-vr.js (WebXR, Meta Quest) katmanını bir R3F sahnesine bağlar.
 * Tarayıcı immersive-vr desteklemiyorsa "VR'a Gir" düğmesi görünmez; oyun eskisi gibi çalışır.
 *
 * Kullanım (Canvas içinde):  <GameVR opts={{ getPose, setPose, ground, walkable, hud, pickables, menu, ... }} />
 * Oyunun kamera kodu VR'dayken kamerayı yazmamalı:  if (gl.xr.isPresenting) return;
 * Son işlem efektleri (EffectComposer) VR'da çalışmaz: `useXr((s) => s.on)` açıkken kapatın.
 */
import { Suspense, lazy, useEffect, useRef } from 'react';
import * as THREE from 'three';
import { create } from 'zustand';
import { useFrame, useThree } from '@react-three/fiber';

export type VRBtn = { label: string; run: () => void; primary?: boolean };
export type VRModal = { tag?: string; title: string; blocks: { k: 'h' | 'p' | 'n'; t: string }[]; buttons: VRBtn[] };
export type VRHud = { tag?: string; title: string; lines?: string[]; done?: number; total?: number };
export type VRPick = { x: number; y: number; z: number; r: number; run: () => void };
export interface VRApi { active: boolean; update(dt: number): void; teleportTo(x: number, z: number, fx?: number, fz?: number): void; teleportNear(x: number, z: number): void; openMenu(): void; destroy(): void }
interface MirasVRGlobal { attach(o: Record<string, unknown>): VRApi }
const W = () => window as unknown as { MirasVR?: MirasVRGlobal };

export interface GameVROpts {
  accent?: string;
  getPose: () => { x: number; z: number; yaw: number };
  setPose: (x: number, z: number, yaw: number) => void;
  ground: (x: number, z: number) => number;
  walkable: (x: number, z: number) => boolean;
  walkSpeed?: number | (() => number);
  canMove?: () => boolean;
  modal?: () => VRModal | HTMLElement | null;
  hud?: () => VRHud | null;
  actions?: () => VRBtn[];
  menu?: () => VRBtn[];
  target?: () => { x: number; z: number } | null;
  pickables?: () => VRPick[];
  /** Taşıt (tekne vb.) üstündeyken başın taşınacağı yer: her karede baş buraya kaydırılır; null ise serbest */
  follow?: () => { x: number; z: number } | null;
  onStart?: () => void;
  onEnd?: () => void;
  /** false: oyunun kendi insanları var (ya da insan olmamalı); verilmezse hareketli ziyaretçiler eklenir */
  insan?: boolean;
}
const Ziyaret = lazy(() => import('../insan/Ziyaret'));

let loading: Promise<MirasVRGlobal> | null = null;
export function loadMirasVR(): Promise<MirasVRGlobal> {
  const g = W().MirasVR; if (g) return Promise.resolve(g);
  return (loading ??= new Promise((ok, fail) => {
    const s = document.createElement('script');
    s.src = import.meta.env.BASE_URL + 'miras-vr/miras-vr.js';
    s.onload = () => { const m = W().MirasVR; if (m) ok(m); else fail(new Error('MirasVR yok')); };
    s.onerror = () => { loading = null; fail(new Error('miras-vr.js yüklenemedi')); };
    document.head.appendChild(s);
  }));
}

/** VR oturumu açık mı (efektleri, gölgeleri kapatmak için) */
export const useXr = create<{ on: boolean }>(() => ({ on: false }));
/** Son açılan köprü: oyun kodu kapıdan geçişte VR teçhizatını taşımak için kullanır */
export const vrNow: { api: VRApi | null } = { api: null };

/** Harita VR modundan açılan sürüm mü (?vr=1); normal oyunda VR düğmesi gösterilmez */
export const isVrPage = () => new URLSearchParams(location.search).get('vr') === '1';

export function GameVR({ opts }: { opts: GameVROpts }) {
  const gl = useThree((s) => s.gl), scene = useThree((s) => s.scene), camera = useThree((s) => s.camera);
  const o = useRef(opts); o.current = opts;
  const api = useRef<VRApi | null>(null);
  useEffect(() => {
    let dead = false, vr: VRApi | null = null;
    const f = <K extends keyof GameVROpts>(k: K) => o.current[k];
    loadMirasVR().then((M) => {
      if (dead) return;
      vr = M.attach({
        THREE, renderer: gl, accent: o.current.accent ?? '#b07a2a', home: import.meta.env.BASE_URL + 'harita', frameScale: 0.8, button: false, autoEnter: isVrPage(),
        getScene: () => scene, getCamera: () => camera,
        getPose: () => o.current.getPose(),
        setPose: (x: number, z: number, yaw: number) => o.current.setPose(x, z, yaw),
        ground: (x: number, z: number) => o.current.ground(x, z),
        walkable: (x: number, z: number) => o.current.walkable(x, z),
        walkSpeed: () => { const w = f('walkSpeed'); return typeof w === 'function' ? w() : w ?? 2.2; },
        canMove: () => o.current.canMove?.() ?? true,
        modal: () => o.current.modal?.() ?? null,
        hud: () => o.current.hud?.() ?? null,
        actions: () => o.current.actions?.() ?? [],
        menu: () => o.current.menu?.() ?? [],
        target: () => o.current.target?.() ?? null,
        pickables: () => o.current.pickables?.() ?? [],
        follow: () => o.current.follow?.() ?? null,
        onStart: () => { useXr.setState({ on: true }); o.current.onStart?.(); },
        onEnd: () => { useXr.setState({ on: false }); o.current.onEnd?.(); },
      });
      api.current = vr; vrNow.api = vr;
    }).catch((e) => console.error(e));
    return () => { dead = true; vr?.destroy(); if (vrNow.api === vr) vrNow.api = null; api.current = null; useXr.setState({ on: false }); };
  }, [gl, scene, camera]);
  useFrame((_, dt) => api.current?.update(Math.min(dt, 0.1)));
  return opts.insan === false ? null : <Suspense fallback={null}><Ziyaret opts={o} /></Suspense>;
}
