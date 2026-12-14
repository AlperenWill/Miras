/**
 * VR (WebXR) için sahneler arası ortak durum. Her sahne kendi yer yüksekliği ve yürünebilir alanını buraya yazar;
 * GameVR bunları okur. Oyuncunun VR'daki dünya konumu `pose`a yazılır (sahneler NPC takibi için okur).
 */
import * as THREE from 'three';
export const kizVr = {
  pose: { x: 0, z: 0, yaw: 0 },
  ground: (_x: number, _z: number) => 0,
  walkable: (_x: number, _z: number) => false,
};
/** Sahne açılınca: kuralları kaydet; VR açıksa oyuncuyu başlangıca ışınla */
export function vrScene(ground: (x: number, z: number) => number, walkable: (x: number, z: number) => boolean, start: { x: number; z: number; yaw: number }, teleport?: (x: number, z: number, fx: number, fz: number) => void) {
  kizVr.ground = ground; kizVr.walkable = walkable; Object.assign(kizVr.pose, start);
  teleport?.(start.x, start.z, start.x - Math.sin(start.yaw), start.z - Math.cos(start.yaw));
}
/** VR'da kameranın bağlı olduğu kök grup (MirasVR rig'i) */
export const rigOf = (camera: THREE.Camera) => camera.parent && camera.parent.type !== 'Scene' ? camera.parent : null;
