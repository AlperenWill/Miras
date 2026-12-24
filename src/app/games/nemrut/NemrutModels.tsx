/**
 * Nemrut — 3B sahne: gerçek arazi, tümülüs, teraslar, heykeller, steller, sunak ve yollar.
 *
 * Heykeller scripts/nemrut/heykel.py ile üretilip tek ikili dosyada tutulur (public/nemrut/heykel.bin); Herakles başı gerçek bir taramadır.
 * Yerleşim terrain.ts ve site.ts'ten gelir. Neyin ölçülü, neyin temsilî olduğu: docs/NEMRUT.md
 */
import { useLayoutEffect, useMemo, useRef, type MutableRefObject, type ReactNode } from 'react';
import * as THREE from 'three';
import { useFrame, useLoader } from '@react-three/fiber';
import { Buf, type P3 } from '../shared/archgeo';
import { n2, rng, sample, sm } from '../shared/grid';
import { useGrassCards } from '../shared/scenery';
import { Inst, NOISE, WORLD, axis, chipped, gridMesh, pebble, seq, tri } from '../shared/stonekit';
import { BATI, COURT, DOGU, EAGLE_HEADS, FIGURES, FRAME, GUARD_S, KUZEY, ORTA, PATCH, PODIUM_Y, ROADS, ROAD_W, ROPE, ROW_S, UZAK, at, cone, headSpot, heightAt, local, roadDist, statueSpots, yawOf, type Frame, type Side } from './terrain';
import { ALTAR, FRAGMENTS, NORTH_ROW, ROCK_INFO, ROWS, WEST_STELAE, walkable } from './site';

const { sin, cos, PI, abs, min, max, hypot } = Math;
export type Tier = 'low' | 'medium' | 'high';
type Item = { p: P3; s: P3; r: P3 };

/* ===================== malzemeler ===================== */
const FILES = ['kirma', 'kumtasi', 'heykel', 'kaya', 'cakil', 'horoskop', 'horoskop-n', 'dex-zeus', 'dex-zeus-n', 'dex-herakles', 'dex-herakles-n', 'uydu-genis', 'uydu-yakin'] as const;
/** Uydu karelerinin kapladığı alan (m): genişlik, yükseklik, orta nokta */
const box4 = (w: number, s: number, e: number, n: number) => { const kx = 111320 * cos((37.98077 * PI) / 180), kz = 110996; return { W: (e - w) * kx, H: (n - s) * kz, cx: ((e + w) / 2 - 38.74122) * kx, cz: (37.98077 - (n + s) / 2) * kz }; };
const UG = box4(38.490379, 37.783561, 38.991841, 38.179779), UY = box4(38.718316, 37.96366, 38.763904, 37.99968);
const uvs = (b: typeof UG) => (x: number, z: number): [number, number] => [(x - b.cx) / b.W + 0.5, 0.5 - (z - b.cz) / b.H];
function useMats() {
  const T = useLoader(THREE.TextureLoader, FILES.map((n) => `/nemrut/${n}.webp`)), top = useLoader(THREE.TextureLoader, '/diyarbakir/toprak.webp');
  return useMemo(() => {
    const prep = (x: THREE.Texture, n: string) => { x.wrapS = x.wrapT = /uydu|dex|horoskop/.test(n) ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping; x.anisotropy = 8; if (!n.endsWith('-n')) x.colorSpace = THREE.SRGBColorSpace; x.needsUpdate = true; return x; };
    const t = Object.fromEntries(FILES.map((n, i) => [n, prep(T[i], n)])) as Record<(typeof FILES)[number], THREE.Texture>; prep(top, 'toprak');
    const S = (o: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial({ roughness: 0.95, ...o });
    const zemin = S({ roughness: 1 }); zemin.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, { tK: { value: t.kirma }, tR: { value: t.kaya }, tC: { value: t.cakil }, tP: { value: top }, tU: { value: t['uydu-yakin'] } });
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aM; varying vec3 vW; varying vec3 vM;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvM = aM;').replace('#include <project_vertex>', WORLD);
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vW; varying vec3 vM; uniform sampler2D tK, tR, tC, tP, tU;\n${NOISE}`).replace('#include <map_fragment>', `
vec2 g = vW.xz; float b1 = pn(vec3(g*.06,1.)), b2 = pn(vec3(g*.4,5.));
vec3 fn = abs(normalize(cross(dFdx(vW), dFdy(vW)))); float dik = smoothstep(.82,.6,fn.y);
vec3 k = mix(texture2D(tK, g/2.9).rgb, texture2D(tK, g.yx/8.3).rgb, .4)*vec3(1.02,.99,.95)*(.82+.36*b1);
vec3 r = mix(texture2D(tR, g/4.1).rgb, texture2D(tR, vec2(g.x+g.y, vW.y)/3.3).rgb, dik); r = mix(r, dot(r,vec3(.33))*vec3(1.1,1.,.88), .8)*1.0;
vec3 p = mix(texture2D(tP, g/3.3).rgb, texture2D(tP, g.yx/8.9).rgb, .4); p = dot(p,vec3(.33))*vec3(1.95,1.74,1.42);
vec3 c = mix(p, r, smoothstep(.35,.75, b2*.6+b1*.4 + dik*.5)*.75); c = mix(c, k*.92, smoothstep(.62,.72,b2)*.6);
c = mix(c, texture2D(tC, g/2.3).rgb*vec3(1.02,.98,.92), smoothstep(.3,.7, vM.y+(b2-.5)*.4)); c = mix(c, k, smoothstep(.3,.7, vM.x+(b2-.5)*.5));
c *= vec3(1.18,1.08,.96); vec3 u = .8*texture2D(tU, vec2((g.x-(${UY.cx.toFixed(1)}))/${UY.W.toFixed(1)}+.5, .5-(g.y-(${UY.cz.toFixed(1)}))/${UY.H.toFixed(1)})).rgb; u = mix(vec3(dot(u,vec3(.3,.6,.1))), u, .6);
diffuseColor.rgb = mix(c, u*(.85+.3*b2), vM.z);`); };
    const uydu = (map: THREE.Texture, key: string) => { const m = S({ map, roughness: 1 }); m.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\ndiffuseColor.rgb = mix(vec3(dot(diffuseColor.rgb, vec3(.3,.6,.1))), diffuseColor.rgb, .6);'); }; m.customProgramCacheKey = () => 'nemuydu' + key; if (key === 'y') m.color.setRGB(0.5, 0.45, 0.38); else m.color.setScalar(0.72); return m; };
    const levha = (n: 'horoskop' | 'dex-zeus' | 'dex-herakles') => S({ map: t[n], normalMap: t[`${n}-n`], color: new THREE.Color(1.25, 1.14, 0.98) });
    return { zemin, uzak: uydu(t['uydu-genis'], 'g'), orta: uydu(t['uydu-yakin'], 'y'), heykel: tri({ color: new THREE.Color(1.35, 1.24, 1.08), vertexColors: true, roughness: 0.88 }, t.heykel, 1.7, 0.35, 0.12, true), krem: tri({ color: new THREE.Color(1.3, 1.17, 1), roughness: 0.9 }, t.heykel, 2.1, 0.45),
      kum: tri({ color: new THREE.Color(0.66, 0.53, 0.4) }, t.kumtasi, 2.6, 0.5, 0.4), kaya: tri({ color: new THREE.Color(0.66, 0.55, 0.45) }, t.kirma, 5, 0.4, 0.3), cakil: tri({ color: '#efe8da' }, t.kirma, 1.7, 0.4), basamak: tri({ color: new THREE.Color(0.72, 0.61, 0.48) }, t.kumtasi, 3.4, 0.5, 0.55),
      horoskop: levha('horoskop'), zeus: levha('dex-zeus'), herakles: levha('dex-herakles'), demir: S({ color: '#4a3f36', roughness: 0.7 }), ip: new THREE.LineBasicMaterial({ color: '#b9a98c' }), cali: new THREE.MeshStandardMaterial({ color: '#8f9468', roughness: 1 }) };
  }, [T, top]);
}
type Mats = ReturnType<typeof useMats>;

/* ===================== heykel dosyası ===================== */
type Part = { v: number; i: number; o: number; s: number; m: P3 };
function useStatues() {
  const js = useLoader(THREE.FileLoader, '/nemrut/heykel.json') as string, bin = useLoader(THREE.FileLoader, '/nemrut/heykel.bin', (l) => { (l as THREE.FileLoader).setResponseType('arraybuffer'); }) as unknown as ArrayBuffer;
  return useMemo(() => {
    const J = JSON.parse(js) as Record<string, Part>, d = new DataView(bin), out: Record<string, THREE.BufferGeometry> = {};
    for (const [k, q] of Object.entries(J)) {
      const p = new Float32Array(q.v * 3), n = new Int8Array(q.v * 3), c = new Uint8Array(q.v * 3);
      for (let i = 0, o = q.o; i < q.v; i++, o += 10) { for (let a = 0; a < 3; a++) { p[i * 3 + a] = d.getInt16(o + a * 2, true) * q.s + q.m[a]; n[i * 3 + a] = d.getInt8(o + 6 + a); } const ao = 90 + d.getUint8(o + 9) * 0.647; c[i * 3] = ao; c[i * 3 + 1] = ao * 0.985; c[i * 3 + 2] = ao * 0.955; }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(n, 3, true)); g.setAttribute('color', new THREE.BufferAttribute(c, 3, true)); g.setIndex(new THREE.BufferAttribute(new Uint16Array(bin.slice(q.o + q.v * 10, q.o + q.v * 10 + q.i * 2)), 1)); g.computeBoundingBox(); out[k] = g;
    }
    return out;
  }, [js, bin]);
}
type Statues = ReturnType<typeof useStatues>;
const HEAD: Record<Side, string[]> = { dogu: ['antiochos', 'kommagene', 'zeus-d', 'apollon', 'herakles'], bati: ['antiochos', 'kommagene', 'zeus-b', 'apollon', 'herakles'] };
const ZEUS_K = 1.19;

/* ===================== arazi ===================== */
function Terrain({ m, tier }: { m: Mats; tier: Tier }) {
  const g = useMemo(() => {
    const O = { a: ORTA.x0, b: ORTA.x0 + (ORTA.k - 1) * ORTA.d }, U = uvs(UG), Y = uvs(UY), inO = (x: number, z: number) => x > O.a && x < O.b && z > O.a && z < O.b;
    const far = gridMesh(axis(UZAK, UZAK.x0), axis(UZAK, UZAK.z0), (x, z) => sample(UZAK, x, z), inO, U), mid = gridMesh(axis(ORTA, ORTA.x0), axis(ORTA, ORTA.z0), (x, z) => sample(ORTA, x, z), (x, z) => abs(x) < PATCH && abs(z) < PATCH, Y);
    // iki çözünürlük arasındaki aralığı kapatan etek
    const b = new Buf(), k = ORTA.k - 1, W = (ax: number, az: number, bx: number, bz: number, n: P3) => { for (let i = 0; i < k; i++) { const x0 = ax + ((bx - ax) * i) / k, z0 = az + ((bz - az) * i) / k, x1 = ax + ((bx - ax) * (i + 1)) / k, z1 = az + ((bz - az) * (i + 1)) / k, y0 = sample(ORTA, x0, z0), y1 = sample(ORTA, x1, z1), u0 = Y(x0, z0), u1 = Y(x1, z1); b.quad([x0, y0, z0], [x1, y1, z1], [x1, y1 - 60, z1], [x0, y0 - 60, z0], n, [...u0, ...u1, ...u1, ...u0]); } };
    W(O.a, O.a, O.b, O.a, [0, 0, -1]); W(O.a, O.b, O.b, O.b, [0, 0, 1]); W(O.a, O.a, O.a, O.b, [-1, 0, 0]); W(O.b, O.a, O.b, O.b, [1, 0, 0]);
    const st = tier === 'low' ? 1.5 : 1, xs = [...seq(-PATCH, PATCH, st), PATCH], near = gridMesh(xs, xs, heightAt, () => false, () => [0, 0]), M: number[] = [];
    for (const z of xs) for (const x of xs) { const c = cone(x, z), [es, ed] = local(DOGU, x, z), [ws, wd] = local(BATI, x, z), e = sm(24, 4, PATCH - max(abs(x), abs(z))), pod = abs(es) < 15 && ed > -6 && ed < 9;
      const court = max(sm(20, 17, abs(es)) * sm(7.5, 9, ed) * sm(43, 39, ed), sm(-29, -27, ws) * sm(21, 19.5, ws) * sm(-2, 0, wd) * sm(22, 21, wd)), road = sm(ROAD_W + 0.4, ROAD_W - 1.1, roadDist(x, z));
      M.push(pod ? 0.12 : c > 0 ? sm(0, 0.035, c) : 0, max(court, road, inside(x, z) ? 0.75 : 0), e); }
    near.setAttribute('aM', new THREE.Float32BufferAttribute(M, 3));
    return { far, mid, skirt: b.geo(), near };
  }, [tier]);
  return <group userData={{ noCast: true }}><mesh geometry={g.far} material={m.uzak} /><mesh geometry={g.mid} material={m.orta} /><mesh geometry={g.skirt} material={m.orta} /><mesh geometry={g.near} material={m.zemin} /></group>;
}
const inside = (x: number, z: number) => { let c = false; for (let i = 0, j = KUZEY.length - 1; i < KUZEY.length; j = i++) { const [ax, az] = KUZEY[i], [bx, bz] = KUZEY[j]; if (az > z !== bz > z && x < ((bx - ax) * (z - az)) / (bz - az) + ax) c = !c; } return c; };

/* ===================== taş işleri ===================== */
/** Çerçevede (s, d, y) → dünya; taş blokların listesi */
const put = (f: Frame, s: number, y: number, d: number, sz: P3, r: P3 = [0, 0, 0]): Item => { const [x, z] = at(f, s, d); return { p: [x, y, z], s: sz, r: [r[0], r[1] + yawOf(f), r[2]] }; };
function useStones() {
  return useMemo(() => {
    const r = rng(71), j = (k: number) => (r() - 0.5) * k, kum: Item[] = [], krem: Item[] = [], cakil: Item[] = [], kaya: Item[] = [];
    // doğu: kaya yamacın önündeki üç sıra kumtaşı basamak (kırık, eksik taşlı) ve heykellerin altındaki sıra
    for (const [d, y, miss] of [[8.4, 10.75, 0.12], [7.5, 11.35, 0.2], [6.6, 11.95, 0.3], [0.2, 16.65, 0.35]]) for (let s = -14.4; s < 14.4;) { const w = 0.9 + r() * 1.1; if (r() > miss) kum.push(put(DOGU, s + w / 2, y + j(0.1), d + j(0.16), [w - 0.04, 0.68, 1.05 + r() * 0.25], [j(0.05), j(0.05), j(0.05)])); s += w; }
    for (let i = 0; i < 95; i++) { const s = -14 + r() * 28, d = 0.6 + r() * 5.6, [x, z] = at(DOGU, s, d), k = 0.35 + r() ** 2 * 1.1; kaya.push({ p: [x, heightAt(x, z) + k * 0.1, z], s: [k * 1.4, k * 0.9, k], r: [j(1), r() * 6, j(1)] }); }
    // başların altındaki moloz yığınları
    const pile = (x: number, z: number, y: number, R: number, n: number) => { for (let i = 0; i < n; i++) { const a = r() * 6.3, q = Math.sqrt(r()) * R, k = 0.12 + r() * 0.24; cakil.push({ p: [x + cos(a) * q, y + max(0, 1 - q / R) * 0.32, z + sin(a) * q], s: [k * 1.3, k, k], r: [r() * 3, r() * 6, r() * 3] }); } };
    FIGURES.forEach((_, i) => { const h = headSpot('dogu', i); pile(h.x, h.z, COURT.dogu, 1.35, 90); const w = headSpot('bati', i); pile(w.x, w.z, COURT.bati, 1.0, 30); }); EAGLE_HEADS.forEach(([x, z]) => pile(x, z, COURT.dogu, 1, 45));
    // doğu sunağı: beş basamak
    for (let t = 0; t < 5; t++) { const hs = ALTAR.hs - t * 0.62, hd = ALTAR.hd - t * 0.62, y = COURT.dogu + 0.2 + t * 0.38; for (let s = -hs; s < hs - 0.2;) { const w = min(0.9 + r() * 0.8, hs - s); for (let d = -hd; d < hd - 0.2;) { const q = min(0.9 + r() * 0.5, hd - d); if (t === 4 || s < -hs + 1.7 || s + w > hs - 1.7 || d < -hd + 1.7 || d + q > hd - 1.7) if (r() > (t > 2 ? 0.1 : 0.03)) kum.push(put(DOGU, ALTAR.s + s + w / 2, y + j(0.04), ALTAR.d + d + q / 2, [w - 0.03, 0.42, q - 0.03], [0, j(0.03), 0])); d += q; } s += w; } }
    // stel sıraları: yuvalı kaide taşı, kırık levha, önünde küçük sunak
    for (const w of ROWS) { const f = FRAME[w.f], y = COURT[w.f], along = abs(w.b[0] - w.a[0]) > abs(w.b[1] - w.a[1]); for (let i = 0; i < w.n; i++) { const t = i / (w.n - 1), s = w.a[0] + (w.b[0] - w.a[0]) * t, d = w.a[1] + (w.b[1] - w.a[1]) * t, turn = along ? 0 : PI / 2; kum.push(put(f, s, y + 0.12, d, [1.02, 0.4, 0.72], [0, turn + j(0.05), 0])); if (r() < 0.72) { const h = 0.35 + r() ** 1.7 * 1.6; kum.push(put(f, s, y + 0.25 + h / 2, d, [0.86 + j(0.1), h, 0.26], [j(0.12), turn, j(0.08)])); } if (r() < 0.8) kum.push(put(f, s + w.altar[0], y + 0.2, d + w.altar[1], [0.46, 0.7, 0.46], [j(0.06), j(0.4), j(0.06)])); } }
    // kuzey terası: işlenmemiş levhalar, birkaçı devrik
    for (let i = 0; i < NORTH_ROW.n; i++) { const t = i / (NORTH_ROW.n - 1), x = NORTH_ROW.a[0] + (NORTH_ROW.b[0] - NORTH_ROW.a[0]) * t, z = NORTH_ROW.a[1] + (NORTH_ROW.b[1] - NORTH_ROW.a[1]) * t, y = heightAt(x, z), a = 0.128, dev = r() < 0.2, h = 0.9 + r() * 1.2; kum.push({ p: [x, y + 0.08, z], s: [1.2, 0.42, 0.75], r: [0, a, 0] }); const dx = dev ? x + j(0.3) : x, dz = dev ? z + 1 + r() * 0.5 : z; kum.push(dev ? { p: [dx, heightAt(dx, dz) + 0.11, dz], s: [1.05, h, 0.28], r: [PI / 2 + j(0.12), a + j(0.4), 0] } : { p: [x, y + 0.2 + h / 2, z], s: [1.05, h, 0.28], r: [j(0.16), a, j(0.06)] }); }
    // batı: yıkılmış tahtların krem blokları; iki sıra yerinde, gerisi devrik
    for (const y of [2.5, 3.25]) for (let s = -9; s < 9;) { const w = 1 + r() * 0.8; if (r() > (y > 3 ? 0.55 : 0.12)) krem.push(put(BATI, s + w / 2, y, -1.9 + j(0.2), [w - 0.03, 0.76, 1.5], [j(0.04), j(0.06), j(0.04)])); s += w; }
    for (let i = 0; i < 230; i++) { const s = -12.6 + r() * 25.2, d = -4.6 + r() * 7, [x, z] = at(BATI, s, d), k = 0.55 + r() * 0.8; krem.push({ p: [x, heightAt(x, z) + 0.15 + r() * 0.5 * (d < 0.8 ? 1 : 0.2), z], s: [k * 1.35, k * 0.75, k], r: [j(0.9), r() * 6, j(0.9)] }); }
    for (let s = -12.8; s < 12.8; s += 1.25) for (const y of [0.35, 1.05, 1.75]) kum.push(put(BATI, s + 0.6 + j(0.2), y, 0.75 + j(0.2), [1.2, 0.7, 0.8], [0, j(0.06), 0]));
    // kabartma kaidesi ve batıdaki istinat duvarı
    for (let s = -26; s < -13; s += 1.18) for (const y of [0.08, 0.5]) kum.push(put(BATI, s + 0.59, y, -0.9 + (y > 0.3 ? -0.1 : 0), [1.15, 0.42, y > 0.3 ? 1.3 : 1.7], [0, j(0.03), 0])); for (const t of WEST_STELAE) kum.push(put(BATI, t.s, 0.27, 4, [0.55, 0.8, 0.55], [0, j(0.3), 0]));
    for (let s = -11.5; s < 16; s += 0.95) for (const y of [-0.5, -0.05, 0.35]) if (y < 0.3 || r() < 0.6) kum.push(put(BATI, s + 0.48, y, 21.8 + j(0.12), [0.95, 0.46, 0.6], [j(0.06), j(0.1), j(0.06)]));
    // yamaçlara dağılmış taşlar
    for (let i = 0; i < 520; i++) { const a = r() * 6.3, d = 74 + r() * 68, x = cos(a) * d, z = sin(a) * d; if (roadDist(x, z) < 3.2 || walkable(x, z)) continue; const k = 0.2 + r() ** 3 * 1.7; kaya.push({ p: [x, heightAt(x, z) + k * 0.12, z], s: [k * 1.5, k, k * 1.1], r: [j(1), r() * 6, j(1)] }); }
    return { kum: [0, 1].map((q) => kum.filter((_, i) => i % 2 === q)), krem: [0, 1].map((q) => krem.filter((_, i) => i % 2 === q)), cakil, kaya };
  }, []);
}
function Stones({ m }: { m: Mats }) {
  const L = useStones(), g = useMemo(() => ({ blok: [chipped(3, 0.07), chipped(9, 0.1)], tas: pebble(4), kaya: pebble(8) }), []);
  return <>{L.kum.map((l, i) => <Inst key={`k${i}`} geo={g.blok[i]} mat={m.kum} list={l} />)}{L.krem.map((l, i) => <Inst key={`c${i}`} geo={g.blok[i]} mat={m.krem} list={l} />)}<Inst geo={g.tas} mat={m.cakil} list={L.cakil} noCast /><Inst geo={g.kaya} mat={m.kaya} list={L.kaya} /></>;
}
/** Güneydoğudan doğu terasına çıkan taş döşeli basamaklı yol */
function Stairs({ m }: { m: Mats }) {
  const g = useMemo(() => { const b = new Buf(), r = rng(5), p = ROADS.merdiven; for (let i = 1; i < p.length; i++) { const [ax, az] = p[i - 1], [bx, bz] = p[i], L = hypot(bx - ax, bz - az), ux = (bx - ax) / L, uz = (bz - az) / L; for (let t = 0; t < L; t += 0.82) { const x = ax + ux * t, z = az + uz * t, y = max(...[-1.2, 0, 1.2].map((w) => heightAt(x - uz * w, z + ux * w))) + 0.02; for (let w = -1.15; w < 1.1; w += 0.77) b.box(x - uz * (w + 0.38), z + ux * (w + 0.38), y - 0.5, 0.52 + r() * 0.03, 0.4, 0.365, ux, uz, 2.4); } } return b.geo(); }, []);
  return <mesh geometry={g} material={m.basamak} />;
}
/** Halat çekili demir babalar: doğu başlarının önü ve tümülüsün eteği */
function Ropes({ m }: { m: Mats }) {
  const g = useMemo(() => { const b = new Buf(), w: number[] = [], run = (pts: P3[]) => pts.forEach(([x, y, z], i) => { b.lathe(x, z, [[0.035, y - 0.1], [0.035, y + 0.92], [0.05, y + 0.94], [0, y + 0.98]], 7); if (i) { const a = pts[i - 1]; for (const h of [0.86, 0.5]) for (let k = 0; k < 6; k++) for (const t of [k / 6, (k + 1) / 6]) w.push(a[0] + (x - a[0]) * t, a[1] + (y - a[1]) * t + h - 0.5 * t * (1 - t), a[2] + (z - a[2]) * t); } });
    const G = (x: number, z: number): P3 => [x, heightAt(x, z), z]; run(Array.from({ length: 9 }, (_, i) => G(...at(DOGU, ROPE.s0 + ((ROPE.s1 - ROPE.s0) * i) / 8, ROPE.d))));
    for (const road of [ROADS.kuzey, ROADS.guney]) { const pts: P3[] = []; for (let i = 1; i < road.length; i++) { const [ax, az] = road[i - 1], [bx, bz] = road[i], L = hypot(bx - ax, bz - az), n = Math.round(L / 3.4); for (let k = 0; k < n; k++) { const x = ax + ((bx - ax) * k) / n, z = az + ((bz - az) * k) / n, d = hypot(x, z), q = (d - ROAD_W - 0.1) / d, X = x * q, Z = z * q, e = local(DOGU, X, Z), v = local(BATI, X, Z); if (!walkable(X, Z) && !(abs(e[0]) < 21 && e[1] > 0) && !(v[0] > -28 && v[0] < 21 && v[1] > -6)) pts.push(G(X, Z)); } } let cur: P3[] = []; pts.forEach((q, i) => { if (i && hypot(q[0] - pts[i - 1][0], q[2] - pts[i - 1][2]) > 6) { run(cur); cur = []; } cur.push(q); }); run(cur); }
    const l = new THREE.BufferGeometry(); l.setAttribute('position', new THREE.Float32BufferAttribute(w, 3)); return { b: b.geo(), l }; }, []);
  return <><mesh geometry={g.b} material={m.demir} /><lineSegments geometry={g.l} material={m.ip} /></>;
}
/** Kuru otlar ve sarı çiçekli yastık çalılar */
function Plants({ tier }: { tier: Tier }) {
  const { geo, mat } = useGrassCards(), L = useMemo(() => { const r = rng(33), n = tier === 'low' ? 1200 : tier === 'medium' ? 2800 : 4200, list: Item[] = [], colors: THREE.Color[] = []; for (let i = 0; i < n * 3 && list.length < n; i++) { const a = r() * 6.3, d = 73 + r() * 70, x = cos(a) * d, z = sin(a) * d; if (n2(x * 0.09, z * 0.09) < -0.15 || roadDist(x, z) < 2.4 || (walkable(x, z) && r() > 0.05)) continue; const k = 0.4 + r() * 0.6, sari = r() < 0.22; list.push({ p: [x, heightAt(x, z) - 0.03, z], s: [k * 1.2, k * (sari ? 0.55 : 0.8), k * 1.2], r: [0, r() * 6, 0] }); colors.push(new THREE.Color(sari ? '#fff09a' : r() < 0.4 ? '#b4c4c8' : '#e8dcd8').multiplyScalar(0.8 + r() * 0.35)); } return { list, colors }; }, [tier]);
  return <Inst geo={geo} mat={mat} list={L.list} colors={(i) => L.colors[i]} noCast />;
}

/* ===================== heykeller ===================== */
function Bodies({ m, g }: { m: Mats; g: Statues }) {
  return <>{statueSpots('dogu').map((f) => { const k = f.id === 'zeus' ? ZEUS_K : 1; return <mesh key={f.id} geometry={g[`govde-${f.id}`]} material={m.heykel} position={[f.x, f.y, f.z]} rotation-y={yawOf(DOGU)} scale={k} />; })}
    {(['dogu', 'bati'] as const).flatMap((s) => [-1, 1].flatMap((q) => { const f = FRAME[s], a = at(f, q * GUARD_S.aslan, -1.9), k = at(f, q * GUARD_S.kartal, -1.9), y = PODIUM_Y[s]; return [<mesh key={`a${s}${q}`} geometry={g.aslan} material={m.heykel} position={[a[0], y, a[1]]} rotation-y={yawOf(f)} />, <mesh key={`k${s}${q}`} geometry={g.kartal} material={m.heykel} position={[k[0], y, k[1]]} rotation-y={yawOf(f)} />]; }))}
    {EAGLE_HEADS.map(([x, z], i) => <mesh key={i} geometry={g['kartal-bas']} material={m.heykel} position={[x, COURT.dogu + 0.25 - g['kartal-bas'].boundingBox!.min.y, z]} rotation-y={yawOf(DOGU) + (i ? -0.2 : 0.15)} />)}
    {(() => { const [x, z] = at(DOGU, ALTAR.s + ALTAR.hs - 1.1, ALTAR.d - ALTAR.hd + 1.1); return <mesh geometry={g.aslan} material={m.heykel} position={[x, COURT.dogu + 1.0, z]} rotation-y={yawOf(DOGU) + PI} scale={0.62} />; })()}</>;
}
/** Başlar: yerde, dik. Bulmaca çözülünce doğudakiler sanal olarak gövdelerinin üstüne kalkar */
function Heads({ m, g, restore }: { m: Mats; g: Statues; restore: MutableRefObject<number> }) {
  const refs = useRef<(THREE.Mesh | null)[]>([]), P = useMemo(() => statueSpots('dogu').map((f, i) => { const h = headSpot('dogu', i), b = g[HEAD.dogu[i]].boundingBox!.min.y, k = f.id === 'zeus' ? ZEUS_K : 1, top = g[`govde-${f.id}`].boundingBox!.max.y * k; return { a: [h.x, h.y - b, h.z] as P3, t: h.turn, b: [f.x, f.y + top - 0.12 - b, f.z] as P3 }; }), [g]), last = useRef(-1);
  useFrame(() => { const v = restore.current; if (v === last.current) return; last.current = v; P.forEach((p, i) => { const o = refs.current[i]; if (!o) return; const k = sm(0, 1, min(1, max(0, v * 1.4 - i * 0.1))), up = min(1, k * 1.6), fw = sm(0.45, 1, k); o.position.set(p.a[0] + (p.b[0] - p.a[0]) * fw, p.a[1] + (p.b[1] + sin(k * PI) * 1.2 - p.a[1]) * up, p.a[2] + (p.b[2] - p.a[2]) * fw); o.rotation.y = yawOf(DOGU) + p.t * (1 - k); }); });
  return <>{P.map((p, i) => <mesh key={i} ref={(o) => { refs.current[i] = o; }} geometry={g[HEAD.dogu[i]]} material={m.heykel} position={p.a} rotation-y={yawOf(DOGU) + p.t} />)}
    {FIGURES.map((f, i) => { const h = headSpot('bati', i), G = g[HEAD.bati[i]]; return <mesh key={f.id} geometry={G} material={m.heykel} position={[h.x, h.y - G.boundingBox!.min.y, h.z]} rotation-y={yawOf(BATI) + h.turn} />; })}</>;
}
/** El sıkışma stelleri ve Aslan Horoskobu: 1890 levhalarından işlenen kabartma yüzleri */
function Reliefs({ m }: { m: Mats }) {
  const g = useMemo(() => [chipped(5, 0.05), chipped(6, 0.16)], []), yaw = yawOf(BATI);
  return <>{WEST_STELAE.map((t) => { const [x, z] = at(BATI, t.s, -0.95), y = 0.7 + t.h / 2, face = t.id === 'aslan' ? m.horoskop : t.id === 'dex-zeus' ? m.zeus : t.id === 'dex-herakles' ? m.herakles : null; return <group key={t.id} position={[x, y, z]} rotation-y={yaw}><mesh geometry={g[face ? 0 : 1]} material={m.kum} scale={[t.w, t.h, 0.4]} />{face && <mesh material={face} position-z={0.225}><planeGeometry args={[t.w * 0.96, t.h * 0.96]} /></mesh>}</group>; })}</>;
}

/* ===================== oyun nesneleri ===================== */
function plate(lines: [string, number][], w: number, h: number, bg: string, fg: string) { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d')!; g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; let y = h / 2 - lines.reduce((a, l) => a + l[1] * 1.3, 0) / 2; for (const [t, s] of lines) { g.font = `600 ${s}px Georgia, serif`; g.fillText(t, w / 2, y + s * 0.65, w * 0.92); y += s * 1.3; } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return new THREE.MeshStandardMaterial({ map: t, roughness: 0.9 }); }
function Fragments({ m, collected, placed }: { m: Mats; collected: string[]; placed: string[] }) {
  const g = useMemo(() => chipped(12, 0.2), []), halo = useMemo(() => new THREE.MeshBasicMaterial({ color: '#ffcf6a', transparent: true, opacity: 0.55, depthWrite: false, side: THREE.DoubleSide }), []), P = useMemo(() => FRAGMENTS.map((f) => plate([[f.word, 60]], 512, 160, '#c3ab88', '#3b2a1a')), []);
  useFrame(({ clock: c }) => { halo.opacity = 0.35 + sin(c.elapsedTime * 2.4) * 0.2; });
  return <>{FRAGMENTS.map((f, i) => { if (placed.includes(f.id)) { const k = FIGURES.findIndex((x) => x.id === f.god), [x, z] = at(DOGU, ROW_S.dogu[k], 9.05); return <group key={f.id} position={[x, COURT.dogu + 0.95, z]} rotation={[0, yawOf(DOGU), 0]}><mesh geometry={g} material={m.kum} scale={[1.9, 0.72, 0.24]} /><mesh material={P[i]} position-z={0.14}><planeGeometry args={[1.6, 0.5]} /></mesh></group>; }
    if (collected.includes(f.id)) return null; const [x, z] = f.at, y = heightAt(x, z); return <group key={f.id} position={[x, y, z]}><mesh geometry={g} material={m.kum} scale={[0.75, 0.42, 0.2]} position-y={0.34} rotation={[-0.35, i * 2, 0]} /><mesh material={halo} position-y={0.16} rotation-x={-PI / 2} userData={{ noCast: true }}><ringGeometry args={[0.62, 0.74, 40]} /></mesh></group>; })}</>;
}
function Sign({ m }: { m: Mats }) {
  const p = useMemo(() => plate([['NEMRUT DAĞI', 78], ['2.206 m', 52], ['UNESCO Dünya Mirası · 1987', 36]], 1024, 512, '#5a3d2a', '#f3e9d6'), []), [x, z] = ROCK_INFO, y = heightAt(x, z);
  return <group position={[x, y, z]} rotation-y={0.5}>{[-0.62, 0.62].map((a) => <mesh key={a} material={m.demir} position={[a, 0.8, 0]}><boxGeometry args={[0.07, 1.7, 0.07]} /></mesh>)}<mesh material={m.demir} position-y={1.35}><boxGeometry args={[1.6, 0.8, 0.05]} /></mesh><mesh material={p} position={[0, 1.35, 0.03]}><planeGeometry args={[1.54, 0.74]} /></mesh></group>;
}
function Shadows({ children }: { children: ReactNode }) { const ref = useRef<THREE.Group>(null); useLayoutEffect(() => { ref.current?.traverse((o) => { const q = o as THREE.Mesh; if (!q.isMesh) return; let no = false; for (let p: THREE.Object3D | null = o; p && !no; p = p.parent) no = !!p.userData.noCast; q.castShadow = !no; q.receiveShadow = true; }); }); return <group ref={ref}>{children}</group>; }

export function Nemrut({ tier, restore, collected, placed }: { tier: Tier; restore: MutableRefObject<number>; collected: string[]; placed: string[] }) {
  const m = useMats(), g = useStatues();
  return <Shadows><Terrain m={m} tier={tier} /><Stones m={m} /><Stairs m={m} /><Ropes m={m} /><Plants tier={tier} /><Bodies m={m} g={g} /><Heads m={m} g={g} restore={restore} /><Reliefs m={m} /><Fragments m={m} collected={collected} placed={placed} /><Sign m={m} /></Shadows>;
}
