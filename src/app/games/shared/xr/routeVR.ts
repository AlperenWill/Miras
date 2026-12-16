/**
 * Rota koridorlu "walkKit" oyunları (live.s / live.o, stepWalk) için ortak VR ayarları.
 * Yürüyüş serbesttir (görünmez duvar yok; engel gerçek geometri ve düşme); bilgi kartı ve oyunun kendi pencereleri (Hud <Modal>) başlıktaki panelde,
 * ekrandaki etkileşim istemi (Hud <InteractPrompt>) A/X düğmesinde.
 */
import { WALK_SPEED } from '../speed';
import { roamGround, roamPlace, roamPos, roamWalkable, type Roam, type V3 } from '../route';
import type { GameVROpts, VRBtn, VRModal } from './GameVR';

type RouteAt = (s: number) => { p: V3; dir: [number, number] };
export interface RouteVRCfg {
  accent: string;
  tag: string;
  live: Roam & { yaw: number };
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
  return {
    accent: c.accent,
    getPose: () => { const P = roamPos(c.routeAt, c.live), h = c.cs.current.head; return { x: P[0], z: P[2], yaw: (Number.isNaN(h) ? 0 : h) + c.live.yaw }; },
    setPose: (x, z) => roamPlace(c.routeAt, c.len, c.live, x, z),
    ground: (x, z) => roamGround(c.routeAt, c.len, c.live, x, z),
    walkable: (x, z) => roamWalkable(c.routeAt, c.len, c.live, x, z),
    walkSpeed: WALK_SPEED,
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
