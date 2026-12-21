import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

/**
 * Gerçekçi ağaçlar: dallı gövde + yüzlerce yaprak kartı (alfa kesmeli doku), küre biçimli gölgelendirme normalleri,
 * rüzgârda sallanma (köşe gölgelendiricisi). Her tür tek InstancedMesh çifti (gövde + yaprak): toplam 4 çizim çağrısı.
 * Dokular canvas ile üretilir: indirme yok.
 */
export type TreeItem = { x: number; z: number; h: number; rot: number; tone: number };
export type TreeKind = 'leafy' | 'pine' | 'cypress';

function rng(seed: number) { return () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

const texCache: Record<string, THREE.CanvasTexture> = {};
function foliageTexture(k: TreeKind) {
  const kind = k === 'cypress' ? 'pine' : k;
  if (texCache[kind]) return texCache[kind];
  const S = 256, c = document.createElement('canvas'); c.width = c.height = S;
  const g = c.getContext('2d')!, R = rng(kind === 'leafy' ? 11 : 12);
  if (kind === 'leafy') {
    // dal + yaprak kümesi: her yaprak elips, orta damar ve ton farkıyla
    g.strokeStyle = '#4a3a28'; g.lineWidth = 3;
    for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(S / 2, S); g.quadraticCurveTo(S / 2 + (R() - 0.5) * 120, S * 0.6, S / 2 + (R() - 0.5) * 200, S * 0.2 + R() * 60); g.stroke(); }
    for (let i = 0; i < 90; i++) {
      const x = S / 2 + (R() - 0.5) * S * 0.92, y = S * 0.08 + R() * S * 0.84, a = R() * Math.PI, w = 15 + R() * 14, h = 7 + R() * 6;
      const l = 24 + R() * 24, hue = 80 + R() * 28;
      g.save(); g.translate(x, y); g.rotate(a);
      g.fillStyle = `hsl(${hue} 38% ${l}%)`; g.beginPath(); g.ellipse(0, 0, w, h, 0, 0, 7); g.fill();
      g.strokeStyle = `hsl(${hue} 40% ${l + 14}%)`; g.lineWidth = 1; g.beginPath(); g.moveTo(-w, 0); g.lineTo(w, 0); g.stroke();
      g.restore();
    }
  } else {
    // çam: dalın iki yanına dizilmiş ince iğne yapraklar
    for (let b = 0; b < 15; b++) {
      const bx = S * (0.12 + 0.76 * ((b % 8) / 7)) + (R() - 0.5) * 20, by = S * (0.15 + R() * 0.7), len = 70 + R() * 60, ang = (R() - 0.5) * 1.2;
      g.save(); g.translate(bx, by); g.rotate(ang);
      g.strokeStyle = '#3b2e22'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(-len / 2, 0); g.lineTo(len / 2, 0); g.stroke();
      for (let i = 0; i < 46; i++) {
        const t = (i / 46 - 0.5) * len, s = i % 2 ? 1 : -1, nl = 20 + R() * 12;
        g.strokeStyle = `hsl(${100 + R() * 25} 45% ${14 + R() * 16}%)`; g.lineWidth = 2.6;
        g.beginPath(); g.moveTo(t, 0); g.lineTo(t + nl * 0.5, s * nl * 0.85); g.stroke();
      }
      g.restore();
    }
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter;
  return (texCache[kind] = t);
}

/** Birim ağaç (yükseklik = 1): gövde ve yaprak geometrisi ayrı, çünkü malzemeleri farklı */
function buildTree(kind: TreeKind, cards: number) {
  const R = rng(kind === 'leafy' ? 5 : kind === 'pine' ? 6 : 7), trunkParts: THREE.BufferGeometry[] = [], leafParts: THREE.BufferGeometry[] = [];
  const cyl = (r0: number, r1: number, len: number, from: THREE.Vector3, dir: THREE.Vector3) => {
    const g = new THREE.CylinderGeometry(r1, r0, len, 6, 1, true); g.translate(0, len / 2, 0);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize())); g.translate(from.x, from.y, from.z); return g;
  };
  const card = (pos: THREE.Vector3, size: number, nrm: THREE.Vector3, tilt: THREE.Euler, shade: number) => {
    const g = new THREE.PlaneGeometry(size, size); g.rotateZ(R() * 6.28); g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(tilt)); g.translate(pos.x, pos.y, pos.z);
    const n = g.attributes.position.count, norm = new Float32Array(n * 3), col = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { norm.set([nrm.x, nrm.y, nrm.z], i * 3); col.set([shade, shade, shade], i * 3); }
    g.setAttribute('normal', new THREE.BufferAttribute(norm, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); leafParts.push(g);
  };
  if (kind === 'leafy') {
    const top = new THREE.Vector3(0, 0.42, 0);
    trunkParts.push(cyl(0.022, 0.012, 0.42, new THREE.Vector3(), new THREE.Vector3(0, 1, 0)));
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * 6.28 + R(), d = new THREE.Vector3(Math.cos(a) * 0.5, 0.7 + R() * 0.3, Math.sin(a) * 0.5);
      trunkParts.push(cyl(0.009, 0.003, 0.26, new THREE.Vector3(0, 0.3 + R() * 0.12, 0), d)); void top;
    }
    const cx = 0, cy = 0.68, rx = 0.34, ry = 0.3;
    for (let i = 0; i < cards; i++) {
      const u = R() * 6.28, v = Math.acos(2 * R() - 1), r = 0.55 + 0.45 * Math.cbrt(R());
      const p = new THREE.Vector3(Math.sin(v) * Math.cos(u) * rx * r, Math.cos(v) * ry * r, Math.sin(v) * Math.sin(u) * rx * r);
      const nrm = p.clone().normalize().multiplyScalar(0.8).add(new THREE.Vector3(0, 0.25, 0)).normalize();
      card(p.add(new THREE.Vector3(cx, cy, 0)), (0.26 + R() * 0.12) * (cards < 20 ? 1.6 : 1), nrm, new THREE.Euler((R() - 0.5) * 1.6, R() * 6.28, (R() - 0.5) * 1.6), 0.55 + 0.5 * (p.y / ry * 0.5 + 0.5) * r);
    }
  } else if (kind === 'cypress') {
    // servi: dar, sütun gibi koyu yeşil kütle (Aslanlı Yol'un iki yanındaki sıralar)
    trunkParts.push(cyl(0.014, 0.004, 0.95, new THREE.Vector3(), new THREE.Vector3(0, 1, 0)));
    const tiers = 18;
    for (let t = 0; t < tiers; t++) {
      const f = t / (tiers - 1), y = 0.05 + f * 0.92, rad = 0.115 * Math.pow(Math.sin(Math.PI * Math.min(0.98, 0.12 + f * 0.86)), 0.6) * (1 - f * 0.3) + 0.012;
      const per = Math.max(5, Math.round((cards * 1.3) / tiers));
      for (let k = 0; k < per; k++) {
        const a = (k / per) * 6.28 + t * 0.9 + R() * 0.5, r = rad * (0.55 + R() * 0.45), nrm = new THREE.Vector3(Math.cos(a) * 0.7, 0.45, Math.sin(a) * 0.7).normalize();
        card(new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r), 0.13 + rad * 0.5, nrm, new THREE.Euler(-0.3 + R() * 0.6, -a + Math.PI / 2, (R() - 0.5) * 0.8), 0.55 + 0.45 * (0.6 + 0.4 * f) * (0.75 + R() * 0.25));
      }
    }
  } else {
    trunkParts.push(cyl(0.02, 0.004, 0.97, new THREE.Vector3(), new THREE.Vector3(0, 1, 0)));
    const tiers = cards < 20 ? 7 : 11;
    for (let t = 0; t < tiers; t++) {
      const f = t / (tiers - 1), y = 0.2 + f * 0.76, rad = 0.185 * Math.pow(1 - f, 0.9) + 0.015, per = Math.max(cards < 20 ? 3 : 4, Math.round(cards / tiers * (1 - f * 0.5)));
      for (let k = 0; k < per; k++) {
        const a = (k / per) * 6.28 + t * 0.8 + R() * 0.4, r = rad * (0.45 + R() * 0.55), nrm = new THREE.Vector3(Math.cos(a) * 0.5, 0.75, Math.sin(a) * 0.5).normalize();
        if (cards >= 20) trunkParts.push(cyl(0.003, 0.0015, r, new THREE.Vector3(0, y - 0.02, 0), new THREE.Vector3(Math.cos(a), -0.15, Math.sin(a))));
        card(new THREE.Vector3(Math.cos(a) * r, y - r * 0.12, Math.sin(a) * r), (0.2 + (1 - f) * 0.16) * (cards < 20 ? 1.35 : 0.95), nrm, new THREE.Euler(-1.2 + R() * 0.5, -a + Math.PI / 2, 0), 0.6 + 0.45 * (1 - (1 - f) * 0.4) * (0.7 + R() * 0.3));
      }
    }
  }
  const strip = (gs: THREE.BufferGeometry[]) => gs.map((g) => { const n = g.toNonIndexed(); return n; });
  const trunk = mergeGeometries(trunkParts.map((g) => g.toNonIndexed()).map((g) => { g.deleteAttribute('uv'); return g; }))!;
  void strip;
  const leaf = mergeGeometries(leafParts.map((g) => g.toNonIndexed()))!;
  return { trunk, leaf };
}

function useTreeMaterials(kind: TreeKind) {
  const time = useRef({ value: 0 });
  const mats = useMemo(() => {
    const sway = (m: THREE.MeshStandardMaterial, amp: number) => {
      m.onBeforeCompile = (sh) => {
        sh.uniforms.uTime = time.current;
        sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uTime;').replace('#include <begin_vertex>', `#include <begin_vertex>
          float sw = smoothstep(0.2, 1.0, position.y);
          float ph = instanceMatrix[3].x * 0.21 + instanceMatrix[3].z * 0.17;
          transformed.x += sin(uTime * 1.2 + ph + position.y * 2.0) * ${amp.toFixed(3)} * sw;
          transformed.z += cos(uTime * 0.9 + ph * 1.3) * ${(amp * 0.7).toFixed(3)} * sw;
          transformed += vec3(sin(uTime * 3.1 + position.x * 31.0 + ph), 0.0, cos(uTime * 2.7 + position.z * 29.0 + ph)) * ${(amp * 0.18).toFixed(3)} * sw * step(0.0, ${amp.toFixed(3)});`);
        sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n normal *= faceDirection;');
      };
      m.customProgramCacheKey = () => 'tree-sway-' + amp;
    };
    const leaf = new THREE.MeshStandardMaterial({ map: foliageTexture(kind), alphaTest: kind === 'leafy' ? 0.45 : 0.36, side: THREE.DoubleSide, vertexColors: true, roughness: 0.85, metalness: 0 });
    const trunk = new THREE.MeshStandardMaterial({ color: kind === 'leafy' ? '#5b4a3a' : '#4a3a2c', roughness: 1 });
    sway(leaf, kind === 'leafy' ? 0.02 : kind === 'pine' ? 0.012 : 0.007); sway(trunk, kind === 'leafy' ? 0.012 : kind === 'pine' ? 0.006 : 0.004);
    return { leaf, trunk };
  }, [kind]);
  useEffect(() => () => { mats.leaf.dispose(); mats.trunk.dispose(); }, [mats]);
  useFrame(({ clock }) => { time.current.value = clock.elapsedTime; });
  return mats;
}

export function Trees({ kind, items, cards }: { kind: TreeKind; items: TreeItem[]; cards: number }) {
  const geo = useMemo(() => buildTree(kind, cards), [kind, cards]);
  const mats = useTreeMaterials(kind);
  const meshes = useMemo(() => {
    const mk = (g: THREE.BufferGeometry, m: THREE.Material) => new THREE.InstancedMesh(g, m, items.length);
    const leaf = mk(geo.leaf, mats.leaf), trunk = mk(geo.trunk, mats.trunk), o = new THREE.Object3D(), col = new THREE.Color();
    items.forEach((it, i) => {
      o.position.set(it.x, -0.25, it.z); o.rotation.set(0, it.rot, 0); o.scale.setScalar(it.h); o.updateMatrix();
      leaf.setMatrixAt(i, o.matrix); trunk.setMatrixAt(i, o.matrix);
      leaf.setColorAt(i, kind === 'cypress' ? col.setHSL(0.31 + it.tone * 0.03, 0.3, 0.4 + it.tone * 0.1) : kind === 'pine' ? col.setHSL(0.29 + it.tone * 0.05, 0.18, 0.62 + it.tone * 0.28) : col.setHSL(0.2 + it.tone * 0.08, 0.3, 0.55 + it.tone * 0.3));
    });
    for (const m of [leaf, trunk]) { m.instanceMatrix.needsUpdate = true; m.computeBoundingSphere(); m.castShadow = false; m.receiveShadow = false; }
    return [leaf, trunk];
  }, [geo, mats, items]);
  useEffect(() => () => { meshes.forEach((m) => m.dispose()); geo.leaf.dispose(); geo.trunk.dispose(); }, [meshes, geo]);
  return <>{meshes.map((m, i) => <primitive key={i} object={m} />)}</>;
}
