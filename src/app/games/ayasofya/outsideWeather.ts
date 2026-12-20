/**
 * Ayasofya — dış cephe eskimesi (GPU'da, doku dosyası yok). Dış modelin sıva ve payanda malzemelerine ve koddaki ek kütlelere
 * dünya koordinatına bağlı bir renk katmanı ekler; böylece 1024 px'lik dokunun tekrarı görünmez:
 *  - büyük lekeler: pembe-somon ile okra-sarı arasında gezinen, yer yer açık krem (yenilenmiş sıva) tonlar,
 *  - yağmur izleri: saçak ve silmelerin altından inen dikey koyu çizgiler,
 *  - taban kirlenmesi: zeminden ~3 m yukarıya sönen koyu, toprak renkli şerit,
 *  - dökülmüş sıva: küçük adalarda alttaki Bizans duvarı (tuğla sıraları + taş kuşak) görünür.
 * Renkler genel fotoğraf bilgisine göre seçildi; belirli bir fotoğrafla ölçülerek karşılaştırılmadı.
 */
import * as THREE from 'three';

const GLSL_NOISE = /* glsl */ `
float wh(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float wn(vec3 x) {
  vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(wh(i), wh(i + vec3(1, 0, 0)), f.x), mix(wh(i + vec3(0, 1, 0)), wh(i + vec3(1, 1, 0)), f.x), f.y),
             mix(mix(wh(i + vec3(0, 0, 1)), wh(i + vec3(1, 0, 1)), f.x), mix(wh(i + vec3(0, 1, 1)), wh(i + vec3(1, 1, 1)), f.x), f.y), f.z);
}
float wfbm(vec3 p) { return wn(p) * 0.55 + wn(p * 2.03 + 7.1) * 0.28 + wn(p * 4.1 + 3.7) * 0.17; }
`;

/** sRGB onaltılık → doğrusal renk (shader doğrusal uzayda çalışır) */
const lin = (hex: string) => new THREE.Color(hex);   // THREE.Color sRGB girdiyi doğrusala çevirir (ColorManagement açık)

export interface WeatherOpts {
  /** Dokunun ortalama rengi (sRGB). Doku bu renge bölünür, yalnızca açık-koyu ayrıntısı kalır. Doku yoksa verilmez. */
  avg?: string;
  /** Sıva dökülmüş adaların oranı (0: hiç, 1: çok). Varsayılan 0,5 */
  spall?: number;
}

/** Bir MeshStandardMaterial'a eskime katmanını ekler (yerinde; aynı malzemeye ikinci kez uygulanmaz) */
export function weatherMaterial(mat: THREE.MeshStandardMaterial, opts: WeatherOpts = {}) {
  if (mat.userData.weathered) return mat;
  mat.userData.weathered = true;
  const avg = opts.avg ? lin(opts.avg) : null, spall = opts.spall ?? 0.5;
  const U = {
    wPink: { value: lin('#c99a82') }, wOchre: { value: lin('#dab482') }, wCream: { value: lin('#e6d2b0') },
    wGrime: { value: lin('#6f5f52') }, wBrick: { value: lin('#94513b') }, wMortar: { value: lin('#c8baa2') }, wStone: { value: lin('#cdc2aa') },
    wAvg: { value: avg ? new THREE.Vector3(avg.r, avg.g, avg.b) : new THREE.Vector3(1, 1, 1) }, wSpall: { value: 0.8 - spall * 0.1 },
  };
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vWPos; varying vec3 vWNor;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvWPos = (modelMatrix * vec4(transformed, 1.0)).xyz; vWNor = normalize(mat3(modelMatrix) * objectNormal);');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>\nvarying vec3 vWPos; varying vec3 vWNor;
uniform vec3 wPink, wOchre, wCream, wGrime, wBrick, wMortar, wStone, wAvg; uniform float wSpall;\n${GLSL_NOISE}`)
      .replace('#include <map_fragment>', `#include <map_fragment>
{
  vec3 p = vWPos, nw = normalize(vWNor);
  float side = abs(nw.x) > abs(nw.z) ? p.z : p.x;              // duvar boyunca yatay koordinat
  float vert = 1.0 - abs(nw.y);                                 // dik yüzeylerde 1
  // dokunun yalnızca açık-koyu ayrıntısı (rengi biz veriyoruz)
  float lum = dot(diffuseColor.rgb / max(wAvg, vec3(0.02)), vec3(0.3, 0.5, 0.2));
  lum = clamp(mix(1.0, lum, 0.7), 0.65, 1.3);
  // büyük lekeler: pembe ↔ okra, yer yer krem
  float a = wfbm(p * 0.045), b = wfbm(p * 0.11 + 11.0);
  vec3 col = mix(wPink, wOchre, smoothstep(0.28, 0.62, a));
  col = mix(col, wCream, smoothstep(0.58, 0.78, b) * 0.6);
  col *= 0.86 + wfbm(p * 0.35 + 3.0) * 0.24;                    // orta ölçekli benek
  col *= 0.95 + wn(p * 1.7) * 0.08;                            // küçük ton oynaması
  // yağmur izleri: dikey, yukarıdan aşağı sönen
  float st = wn(vec3(side * 1.7, p.y * 0.07, 0.0)) * wn(vec3(side * 0.37 + 5.0, p.y * 0.03, 1.0));
  col *= 1.0 - smoothstep(0.28, 0.55, st) * 0.3 * vert;
  // taban kirlenmesi ve toprak sıçraması
  col = mix(col, col * wGrime * 1.6, (1.0 - smoothstep(0.2, 3.2 + wn(p * 0.6) * 1.5, p.y)) * 0.55 * vert);
  // dökülmüş sıva adaları: alttaki tuğla–taş duvar
  float sp = wfbm(p * vec3(0.16, 0.2, 0.16) + 31.0) + (wn(p * 1.3) - 0.5) * 0.08;
  float m = smoothstep(wSpall, wSpall + 0.02, sp) * vert * step(1.2, p.y);
  if (m > 0.0) {
    float course = p.y / 0.33, row = floor(course), fy = fract(course);
    bool stoneBand = mod(row, 9.0) < 3.0;                        // her 9 sırada 3 sıra taş kuşak
    float len = stoneBand ? 1.1 : 0.42, fx = fract(side / len + (mod(row, 2.0) < 1.0 ? 0.0 : 0.5));
    float joint = max(step(stoneBand ? 0.93 : 0.72, fy), step(1.0 - (stoneBand ? 0.03 : 0.07), fx));
    vec3 unit = stoneBand ? wStone * (0.9 + wh(vec3(row, floor(side / len), 3.0)) * 0.15) : wBrick * (0.8 + wh(vec3(row, floor(side / len), 1.0)) * 0.4);
    vec3 wall = mix(unit, wMortar, joint);
    float rim = smoothstep(wSpall + 0.02, wSpall + 0.05, sp);    // kenarda sıvanın gölgesi
    col = mix(col * 0.78, wall, m * rim);
  }
  diffuseColor.rgb = col * lum;
}`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = clamp(roughnessFactor * (0.9 + wn(vWPos * 0.5) * 0.2), 0.0, 1.0);');
  };
  mat.customProgramCacheKey = () => `aya-weather-${opts.avg ?? 'x'}`;
  mat.needsUpdate = true;
  return mat;
}

/** Dış modelde (GLB) sıva ve payanda malzemelerine eskime ekler. Ortalama renkler modeldeki dokulardan ölçüldü. */
export function weatherShell(scene: THREE.Object3D) {
  scene.traverse((o) => {
    const mesh = o as THREE.Mesh; if (!mesh.isMesh) return;
    const mat = mesh.material as THREE.MeshStandardMaterial;
    if (mat.name === 'plaster') { mat.color.set('#ffffff'); weatherMaterial(mat, { avg: '#cd9b7f', spall: 0.5 }); }
    else if (mat.name === 'ashlar') { mat.color.set('#ffffff'); weatherMaterial(mat, { avg: '#cc9a7f', spall: 0.9 }); }
  });
}
