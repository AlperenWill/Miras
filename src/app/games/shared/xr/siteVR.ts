/**
 * Serbest yürüyüşlü "yer" oyunları (walkable / groundY / SPOTS / nearestSpot şablonu) için ortak VR ayarları.
 * Oyun yalnızca kendine özgü bulmaca panelini (modal), düğmelerini (actions) ve işaretlenebilir nesnelerini (pickables) ekler.
 * Konum `live.x/z`'ye yazılır; bakış `applyFp` tarafından başlıktan okunur (shared/fpLook.tsx).
 */
import { WALK_SPEED } from '../speed';
import type { GameVROpts, VRBtn, VRModal, VRPick } from './GameVR';

type V3 = [number, number, number];
export interface SiteSpot { id: string; name: string; mark: V3 }
export interface SiteCard { kicker?: string; name: string; text: string; source?: { title: string } }
export interface SiteVRCfg<Sp extends SiteSpot> {
  accent: string;
  tag: string;
  live: { x: number; z: number; view: { yaw: number; pitch: number } };
  walkable: (x: number, z: number) => boolean;
  ground: (x: number, z: number) => number;
  spots: Sp[];
  state: () => { started: boolean; card: SiteCard | null; seen: string[]; near: Sp | null };
  inspect: (s: Sp) => void;
  close: () => void;
  start: () => void;
  /** HUD alt satırı (görev) ve ilerleme */
  objective?: () => string;
  progress?: () => [number, number];
  modal?: () => VRModal | null;
  actions?: () => VRBtn[];
  pickables?: () => VRPick[];
  menu?: () => VRBtn[];
  canMove?: () => boolean;
  speed?: number;
}

export function siteVR<Sp extends SiteSpot>(c: SiteVRCfg<Sp>): GameVROpts {
  return {
    accent: c.accent,
    getPose: () => ({ x: c.live.x, z: c.live.z, yaw: c.live.view.yaw }),
    setPose: (x, z, yaw) => { c.live.x = x; c.live.z = z; c.live.view.yaw = yaw; },
    ground: c.ground,
    walkable: c.walkable,
    walkSpeed: c.speed ?? WALK_SPEED,
    canMove: () => { const s = c.state(); return s.started && !s.card && !domModal() && (c.canMove ? c.canMove() : true); },
    modal: () => {
      const k = c.state().card;
      if (k) return { tag: k.kicker, title: k.name, blocks: [{ k: 'p', t: k.text }, ...(k.source ? [{ k: 'n' as const, t: 'Kaynak: ' + k.source.title }] : [])], buttons: [{ label: 'Kapat', primary: true, run: c.close }] };
      return (c.modal ? c.modal() : null) ?? domModal();
    },
    hud: () => {
      const s = c.state(); if (!s.started) return null;
      const p = c.progress?.();
      return { tag: c.tag, title: s.near ? 'İncele: ' + s.near.name : c.objective?.() ?? 'Parıltılı ayrıntıları bul', lines: ['A / X: seç · ışınla işaret edip tetiğe bas'], done: p?.[0], total: p?.[1] };
    },
    actions: () => {
      const s = c.state(); if (!s.started || s.card) return [];
      const out = c.actions ? c.actions() : [];
      const pb = domPrompt(); if (pb && !out.length) out.push({ label: pb.textContent?.replace(/\s*E$/, '').trim() || 'Seç', primary: true, run: () => pb.click() });
      if (s.near && !out.length) { const n = s.near; out.push({ label: 'İncele: ' + n.name, primary: true, run: () => c.inspect(n) }); }
      return out;
    },
    menu: c.menu,
    pickables: () => {
      const s = c.state();
      const out: VRPick[] = c.spots.filter((p) => !s.seen.includes(p.id)).map((p) => ({ x: p.mark[0], y: p.mark[1], z: p.mark[2], r: 0.6, run: () => c.inspect(p) }));
      return c.pickables ? out.concat(c.pickables()) : out;
    },
    onStart: () => { if (!c.state().started) c.start(); },
  };
}

/** Ortak arayüzün açık bulmaca/okuma penceresi (Hud <Modal>): VR'da aynı düğmelerle panelde gösterilir */
function domModal(): HTMLElement | null { const l = document.querySelectorAll<HTMLElement>('[data-vr-modal]'); return l.length ? l[l.length - 1] : null; }
/** Ekrandaki etkileşim istemi (Hud <InteractPrompt>): A/X aynı işi yapar */
function domPrompt(): HTMLButtonElement | null { return document.querySelector<HTMLButtonElement>('button[data-vr-prompt]'); }
