/**
 * Rota koridorlu "walkKit" oyunları (live.s / live.o, stepWalk) için ortak VR ayarları.
 * Yürüyüş rota koridorunda kalır; bilgi kartı ve oyunun kendi pencereleri (Hud <Modal>) başlıktaki panelde,
 * ekrandaki etkileşim istemi (Hud <InteractPrompt>) A/X düğmesinde.
 */
import { freePos, type V3 } from '../route';
import type { GameVROpts, VRBtn, VRModal } from './GameVR';

type RouteAt = (s: number) => { p: V3; dir: [number, number] };
export interface RouteVRCfg {
  accent: string;
  tag: string;
  live: { s: number; o: number; yaw: number };
  cs: { current: { head: number } };
  routeAt: RouteAt;
  len: number;
  width: number;
  state: () => { started: boolean; card: { name: string; text?: string; source?: { title: string } } | null };
  close: () => void;
  objective?: () => string;
  progress?: () => [number, number];
  busy?: () => boolean;
  actions?: () => VRBtn[];
  target?: () => { x: number; z: number } | null;
  cardKicker?: string;
}
const domModal = (): HTMLElement | null => { const l = document.querySelectorAll<HTMLElement>('[data-vr-modal]'); return l.length ? l[l.length - 1] : null; };
const domPrompt = (): HTMLButtonElement | null => document.querySelector<HTMLButtonElement>('button[data-vr-prompt]');

export function routeVR(c: RouteVRCfg): GameVROpts {
  const near = (x: number, z: number) => {   // en yakın rota noktası (s) ve yanal sapma (o)
    let best = 0, bd = Infinity;
    for (let s = 0; s <= c.len; s += 0.5) { const p = c.routeAt(s).p, d = (p[0] - x) ** 2 + (p[2] - z) ** 2; if (d < bd) { bd = d; best = s; } }
    const R = c.routeAt(best); return { s: best, R, o: (x - R.p[0]) * -R.dir[1] + (z - R.p[2]) * R.dir[0] };
  };
  const W = c.width;
  return {
    accent: c.accent,
    getPose: () => { const P = freePos(c.routeAt, c.live.s, c.live.o), h = c.cs.current.head; return { x: P[0], z: P[2], yaw: (Number.isNaN(h) ? 0 : h) + c.live.yaw }; },
    setPose: (x, z) => { const r = near(x, z); c.live.s = Math.max(0, Math.min(c.len, r.s)); c.live.o = Math.max(-W, Math.min(W, r.o)); },
    ground: (x, z) => { const r = near(x, z); return freePos(c.routeAt, r.s, Math.max(-W, Math.min(W, r.o)))[1]; },
    walkable: (x, z) => { const r = near(x, z); return Math.abs(r.o) <= W && Math.hypot(x - r.R.p[0], z - r.R.p[2]) <= W + 0.3; },
    walkSpeed: 1.6,
    canMove: () => { const s = c.state(); return s.started && !s.card && !domModal() && !(c.busy && c.busy()); },
    modal: () => { const k = c.state().card;
      if (k) return { tag: c.cardKicker ?? c.tag, title: k.name, blocks: [...(k.text ? [{ k: 'p' as const, t: k.text }] : []), ...(k.source ? [{ k: 'n' as const, t: 'Kaynak: ' + k.source.title }] : [])], buttons: [{ label: 'Kapat', primary: true, run: c.close }] } as VRModal;
      return domModal(); },
    hud: () => { const s = c.state(); if (!s.started) return null; const p = c.progress?.();
      return { tag: c.tag, title: c.objective?.() ?? c.tag, lines: ['A / X: seç · ışınla işaret edip tetiğe bas'], done: p?.[0], total: p?.[1] }; },
    actions: () => { const s = c.state(); if (!s.started || s.card) return [];
      const out = c.actions ? c.actions() : []; const pb = domPrompt();
      if (pb && !out.length) out.push({ label: pb.textContent?.replace(/\s*E$/, '').trim() || 'Seç', primary: true, run: () => pb.click() });
      return out; },
    target: c.target,
  };
}
