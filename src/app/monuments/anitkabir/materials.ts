import * as THREE from 'three';
import { HALL } from './interior';
import { LION_ROAD } from './layout';

/**
 * Prosedürel taş malzemesi: doku dosyası indirilmez (0 bayt). Standart PBR malzemenin shader'ına
 * dünya koordinatına bağlı gürültü ve taş sırası derzleri eklenir; aynı malzeme InstancedMesh ile
 * binlerce parçada paylaşılır. Dünya koordinatı kullanıldığı için UV açmaya da gerek kalmaz.
 */
type Variant = 'stone' | 'kilim' | 'grass' | 'paving' | 'road' | 'hall' | 'mosaic' | 'tiger' | 'gallery' | 'redmarble' | 'pgranite';

const NOISE = /* glsl */ `
  varying vec3 vWPos;
  float h3(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
  float vnoise(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y),
               mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y), f.z); }
`;
const BODY: Record<Variant, string> = {
  // traverten: iki oktav gürültü + yatay derzler
  stone: /* glsl */ `
    // traverten: iri, düzgün kesilmiş bloklar; blok başına ton farkı, yatay damar (traverten katmanları), ince gözenekler
    float rowH = 0.9, row = floor(vWPos.y / rowH), u = vWPos.x + vWPos.z;
    float off = h3(vec3(row, 7.0, 1.0)) * 3.0, bl = 2.0 + h3(vec3(row, 3.0, 5.0)) * 1.4;
    float bid = floor((u + off) / bl), tone = h3(vec3(bid, row, 11.0));
    diffuseColor.rgb *= (0.94 + 0.08 * tone) * mix(vec3(1.0), vec3(1.02, 1.0, 0.96), step(0.6, tone));
    float n = vnoise(vec3(u * 0.7, vWPos.y * 3.0, tone * 20.0)) * 0.5 + vnoise(vWPos * 1.3) * 0.5;
    diffuseColor.rgb *= 0.95 + 0.07 * smoothstep(0.3, 0.8, n);
    diffuseColor.rgb *= 1.0 - 0.14 * smoothstep(0.74, 0.86, vnoise(vWPos * 9.0)) - 0.08 * smoothstep(0.8, 0.9, vnoise(vWPos * 23.0));   // traverten gözenekleri
    float j = max(smoothstep(0.97, 1.0, abs(fract(vWPos.y / rowH) * 2.0 - 1.0)), smoothstep(0.988, 1.0, abs(fract((u + off) / bl) * 2.0 - 1.0)));
    diffuseColor.rgb *= 1.0 - 0.16 * j;
    // sahte ortam kapanması: zemine ve kaide tabanına yakın taş koyulaşır
    diffuseColor.rgb *= mix(0.72, 1.0, smoothstep(0.0, 3.2, min(abs(vWPos.y + 0.2), abs(vWPos.y - FLOORY))));
    // gece projektörü: emissive ışık taş dokusunu korur ve yukarı doğru söner
    totalEmissiveRadiance *= (0.65 + 0.55 * n) * (1.0 - 0.3 * j) * mix(1.3, 0.55, clamp((vWPos.y - 6.7) / 17.0, 0.0, 1.0));
  `,
  // İnönü'nün mezar taşı: cilalı koyu kızıl-kahve granit (fotoğraf; koyu ve açık benekler)
  pgranite: /* glsl */ `
    float a = vnoise(vWPos * 90.0), b = vnoise(vWPos * 140.0 + 5.0), c = vnoise(vWPos * 4.0);
    vec3 col = mix(vec3(0.30, 0.19, 0.155), vec3(0.40, 0.26, 0.21), c);
    col = mix(col, vec3(0.22, 0.16, 0.15), smoothstep(0.76, 0.84, a) * 0.7);
    col = mix(col, vec3(0.74, 0.62, 0.55), smoothstep(0.78, 0.86, b) * 0.6);
    diffuseColor.rgb = col;
  `,
  // Tören Meydanı: açık traverten zemin, içte dikdörtgen bordür ve soluk kilim desenleri
  kilim: /* glsl */ `
    // fotoğraflardaki gibi: açık krem-gri küçük kare taşlar (1,2 m), ince gri derz; her 4 taşta bir koyu küçük haç/X kakma
    // fotoğraf 1 ve 8: ortada açık renkli "halı" alanı (küçük kare taşlar + koyu haç/X kakmalar), çevresinde
    // iri bej traverten levhalar; tam ortada gri çerçeveli, krem içli, koyu baklavalı kilim göbeği.
    vec2 p = vWPos.xz, q = abs(p);
    float inside = step(q.x, 40.0) * step(q.y, 25.0);
    vec3 cream = vec3(0.90, 0.88, 0.84), beige = vec3(0.86, 0.81, 0.72), black = vec3(0.26, 0.25, 0.25);
    // dış alan: 2,4 x 1,2 m şaşırtmalı levhalar
    vec2 sc = vec2(p.x / 2.4, p.y / 1.2); sc.x += 0.5 * mod(floor(sc.y), 2.0);
    vec2 sid = floor(sc), sf = fract(sc) - 0.5;
    vec3 outer = beige * (0.95 + 0.08 * h3(vec3(sid, 4.0)));
    outer *= 1.0 - 0.22 * max(step(0.485, abs(sf.x)), step(0.47, abs(sf.y)));
    // halı alanı: 1,2 m kareler, ince gri derz, köşelerde motif
    vec2 c = p / 1.2, id = floor(c), f = fract(c) - 0.5;
    vec3 rug = cream * (0.96 + 0.06 * h3(vec3(id, 1.0)));
    rug *= 1.0 - 0.18 * step(0.475, max(abs(f.x), abs(f.y)));
    vec2 cc = p / 2.4 - 0.5, ca = abs(fract(cc) - 0.5) * 2.4;
    float xm = step(abs(ca.x - ca.y), 0.045) * step(ca.x + ca.y, 0.42);          // küçük X
    float pl = step(min(ca.x, ca.y), 0.035) * step(max(ca.x, ca.y), 0.2);         // küçük haç
    rug = mix(rug, black, clamp(mod(floor(cc.x) + floor(cc.y), 2.0) < 0.5 ? xm : pl, 0.0, 1.0) * 0.8);
    vec3 col = mix(outer, rug, inside);
    float zb = max(q.x - 40.0, q.y - 25.0);                                     // halı kenarı: iki ince koyu çizgi
    col = mix(col, vec3(0.55, 0.52, 0.48), step(abs(zb - 0.5), 0.12) + step(abs(zb - 1.3), 0.08));
    // kilim göbeği (≈19 x 18 m)
    float med = max(q.x / 9.6, q.y / 9.0);
    vec3 g1 = vec3(0.47, 0.46, 0.45), g2 = vec3(0.17, 0.17, 0.18);
    float inMed = step(med, 1.0);
    vec3 mc = g1 * (0.96 + 0.06 * vnoise(vWPos * 3.0));
    mc = mix(mc, g2, step(abs(med - 0.965), 0.012) + step(abs(med - 0.80), 0.010));
    vec2 mk = abs(fract(p / 1.6) - 0.5) * 1.6;                                   // çerçeve kuşağında açık renk haçlar
    float band = step(0.82, med) * step(med, 0.95);
    mc = mix(mc, cream, band * step(min(mk.x, mk.y), 0.05) * step(max(mk.x, mk.y), 0.28));
    float ir = max(q.x / 5.6, q.y / 4.6);                                        // krem iç alan
    mc = mix(mc, cream, step(ir, 1.0));
    mc = mix(mc, g2, step(abs(ir - 0.97), 0.02));
    float dm = q.x / 4.6 + q.y / 3.6;                                            // baklava: koyu çerçeve, gri dolgu, krem göbek
    mc = mix(mc, g2, step(abs(dm - 0.86), 0.05));
    mc = mix(mc, g1, step(dm, 0.78));
    mc = mix(mc, g2, step(abs(dm - 0.55), 0.035));
    mc = mix(mc, cream, step(dm, 0.42));
    mc = mix(mc, g2, step(q.x / 1.2 + q.y / 0.95, 1.0));
    // yan kancalar ve dört küçük baklava
    vec2 hk = vec2(abs(q.x - 3.2), q.y);
    mc = mix(mc, g2, step(ir, 0.95) * step(hk.x / 0.55 + hk.y / 0.7, 1.0));
    vec2 sm = abs(q - vec2(4.4, 3.4));
    mc = mix(mc, g2, step(sm.x / 0.45 + sm.y / 0.45, 1.0));
    col = mix(col, mc, inMed);
    diffuseColor.rgb = col * (0.94 + 0.08 * vnoise(vWPos * 1.7));
  `,
  // Şeref Holü zemini (fotoğraflara göre): iri düzensiz levhalar halinde parlak kırmızı-kahve breş mermer, beyaz damar, gri lekeler;
  // yan kenarlarda boyuna siyah / kırmızı şeritler, krem çizgiler. (orta hol z ±8)
  hall: /* glsl */ `
    // fotoğraf 2: cilalı gül-kırmızı mermer, düzensiz koyu/açık lekeler, belirgin ızgara yok; üç sıra siyah-beyaz haç,
    // yan duvar boyunca mavimsi gri desenli şerit
    vec3 black = vec3(0.04, 0.04, 0.05), white = vec3(0.92, 0.90, 0.88);
    float az = abs(vWPos.z);
    float m1 = vnoise(vWPos * 0.35), m2 = vnoise(vWPos * 1.2 + 4.0), m3 = vnoise(vWPos * 4.5);
    vec3 col = mix(vec3(0.30, 0.06, 0.05), vec3(0.50, 0.17, 0.14), m1);
    col = mix(col, vec3(0.22, 0.04, 0.04), smoothstep(0.55, 0.8, m2) * 0.6);
    col = mix(col, vec3(0.58, 0.28, 0.24), smoothstep(0.62, 0.85, m3) * 0.3);
    col = mix(col, vec3(0.86, 0.66, 0.60), smoothstep(0.012, 0.0, abs(vnoise(vWPos * vec3(0.5, 1.0, 0.5) + 2.0) - 0.5)) * 0.25);
    vec2 jf = abs(fract(vec2(vWPos.x / 3.0, vWPos.z / 3.0)) - 0.5); col *= 1.0 - 0.12 * smoothstep(0.494, 0.5, max(jf.x, jf.y));
    // yan şerit: mavimsi gri, baklava desenli
    float sb = step(6.9, az);
    vec2 dq = abs(fract(vec2(vWPos.x / 0.9, (az - 6.9) / 0.9)) - 0.5);
    vec3 sc = mix(vec3(0.30, 0.34, 0.42), vec3(0.52, 0.56, 0.64), step(dq.x + dq.y, 0.35));
    sc = mix(sc, vec3(0.12, 0.13, 0.17), step(abs(dq.x + dq.y - 0.42), 0.04));
    col = mix(col, sc * (0.9 + 0.15 * m3), sb);
    col = mix(col, black, step(abs(az - 6.9), 0.06));
    // üç sıra haç kakma (her 5 m'de bir; yan sıralar yarım adım kaymış)
    float zr = vWPos.z - clamp(floor(vWPos.z / 3.4 + 0.5), -1.0, 1.0) * 3.4;
    float sh = az > 1.7 ? 2.5 : 0.0;
    vec2 cx = vec2(mod(vWPos.x + sh, 5.0) - 2.5, zr); vec2 ax = abs(cx);
    float inn = step(az, 5.2);
    col = mix(col, black, step(max(ax.x, ax.y), 0.6) * step(min(ax.x, ax.y), 0.2) * inn);
    col = mix(col, white, step(max(ax.x, ax.y), 0.2) * inn);
    col = mix(col, black, step(max(ax.x, ax.y), 0.08) * inn);
    diffuseColor.rgb = col;
  `,
  // Yan galerilerin zemini: krem mermer, bölmeler arası siyah şerit ve koç boynuzu (bölme = 49,55 / 9 m)
  gallery: /* glsl */ `
    vec3 cream = vec3(0.86, 0.81, 0.71), black = vec3(0.08, 0.08, 0.09), red = vec3(0.52, 0.14, 0.12);
    float bx = fract((vWPos.x - BAY0) / BAYW), ex = min(bx, 1.0 - bx) * BAYW;
    vec3 col = cream;
    col = mix(col, black, step(ex, 0.45));
    vec2 c = vec2((bx - 0.5) * BAYW, abs(vWPos.z) - 14.35) / 3.0;
    float d = abs(c.x) + abs(c.y);
    col = mix(col, black, step(abs(d - 0.36), 0.035));
    col = mix(col, red, step(d, 0.16));
    vec2 g = abs(fract(vWPos.xz / 1.2) - 0.5);
    col *= 1.0 - 0.06 * step(0.48, max(g.x, g.y));
    col *= 0.9 + 0.16 * vnoise(vWPos * 1.1);
    diffuseColor.rgb = col;
  `,
  // Hol duvarı (fotoğraf 2): iri levhalar halinde mavimsi koyu gri mermer, sık ve ince beyaz çatlak damarlar, belli belirsiz derz
  tiger: /* glsl */ `
    float y = vWPos.y - FLOORY, u = vWPos.x + vWPos.z;
    vec2 sl = vec2(u / 2.4, y / 3.6), sid = floor(sl);
    float tone = h3(vec3(sid, 7.0));
    float cl = vnoise(vWPos * 0.6 + tone * 7.0) * 0.6 + vnoise(vWPos * 2.2) * 0.4;
    vec3 col = mix(vec3(0.09, 0.10, 0.13), vec3(0.20, 0.22, 0.28), cl * 0.8 + tone * 0.2);
    vec3 q = vec3(u, y, 0.0);
    float w = vnoise(vWPos * 1.3) * 1.2;
    float v1 = abs(vnoise(q * vec3(1.1, 0.8, 1.0) + vec3(w, w, tone * 11.0)) - 0.5);
    float v2 = abs(vnoise(q * vec3(2.6, 2.0, 1.0) + vec3(w * 0.5, 0.0, tone * 5.0 + 3.0)) - 0.5);
    float v3 = abs(vnoise(q * vec3(6.0, 4.5, 1.0) + vec3(0.0, w, 9.0)) - 0.5);
    float vn = smoothstep(0.007, 0.0, v1) * 0.75 + smoothstep(0.005, 0.0, v2) * 0.55 + smoothstep(0.004, 0.0, v3) * 0.4;
    col = mix(col, vec3(0.85, 0.87, 0.90), clamp(vn, 0.0, 1.0));
    vec2 jf = abs(fract(sl) - 0.5); col *= 1.0 - 0.18 * smoothstep(0.495, 0.5, max(jf.x, jf.y));
    diffuseColor.rgb = col * diffuse;   // renk tonu: beyaz = mavimsi gri (hol), yeşil = koyu yeşil mermer (geçit pilastrları)
  `,
  // Şeref Holü tavanı (fotoğraf 2): düz; holü enine kesen koyu bordo şeritler arasında ince beyaz çizgiler,
  // ortaya yakın iki boyuna mavi-yeşil-mor kuşak ve kenarlarda ince kuşak
  mosaic: /* glsl */ `
    float k = fract(vWPos.x / 0.9), az = abs(vWPos.z);
    vec3 red = vec3(0.36, 0.05, 0.07), red2 = vec3(0.46, 0.10, 0.12), white = vec3(0.92, 0.88, 0.84);
    vec3 col = mix(red, red2, step(0.55, k));
    col = mix(col, white, step(abs(k - 0.52), 0.03) + step(abs(k - 0.96), 0.015));
    float kb = fract(vWPos.x / 0.45);
    vec3 bb = mix(vec3(0.20, 0.38, 0.62), vec3(0.22, 0.52, 0.42), step(0.33, kb));
    bb = mix(bb, vec3(0.42, 0.26, 0.52), step(0.66, kb));
    float b1 = step(abs(az - 4.3), 0.45), b2 = step(abs(az - 7.6), 0.25);
    col = mix(col, bb, max(b1, b2));
    col = mix(col, white, (step(abs(abs(az - 4.3) - 0.45), 0.04)) );
    float t = h3(vec3(floor(vWPos.xz * 6.0), 5.0));
    diffuseColor.rgb = col * (0.9 + 0.14 * t);
    totalEmissiveRadiance = diffuseColor.rgb * 0.18;
  `,
  // sembolik lahit: tek parça kırmızı mermer — koyu şarap kırmızısı, kahve bulutlar, ince beyaz damar
  redmarble: /* glsl */ `
    float cl = vnoise(vWPos * 0.9) * 0.55 + vnoise(vWPos * 3.2) * 0.3 + vnoise(vWPos * 9.0) * 0.15;
    vec3 col = mix(vec3(0.36, 0.09, 0.08), vec3(0.62, 0.22, 0.18), cl);
    float vein = smoothstep(0.012, 0.0, abs(vnoise(vWPos * vec3(2.4, 5.5, 2.4) + vnoise(vWPos * 0.9) * 3.0) - 0.5));
    col = mix(col, vec3(0.85, 0.74, 0.68), vein * 0.4);
    diffuseColor.rgb = col;
  `,
  grass: /* glsl */ `
    float n = vnoise(vWPos * 0.05) * 0.55 + vnoise(vWPos * 0.6) * 0.3 + vnoise(vWPos * 4.0) * 0.15;
    diffuseColor.rgb *= 0.7 + 0.55 * n;
  `,
  // Aslanlı Yol (fotoğraf 3): yol boyunca dizili küçük beyaz-gri dikdörtgen taşlar (0,7 x 0,35 m, şaşırtmalı),
  // ince derz; iki kenarda koyu ızgaralı yağmur oluğu ve beyaz bordür
  road: /* glsl */ `
    float rx = vWPos.x - ${LION_ROAD.x.toFixed(1)}, ax = abs(rx);
    vec2 b = vec2(rx / 0.7, vWPos.z / 0.35); b.x += 0.5 * mod(floor(b.y), 2.0);
    vec2 bid = floor(b), bf = abs(fract(b) - 0.5);
    float t = h3(vec3(bid, 2.0));
    vec3 col = mix(vec3(0.80, 0.80, 0.79), vec3(0.93, 0.93, 0.91), t) * (0.96 + 0.06 * vnoise(vWPos * 6.0));
    col *= 1.0 - 0.3 * max(step(0.47, bf.x), step(0.43, bf.y));
    float e = ${(LION_ROAD.width / 2).toFixed(2)} - ax;                                       // kenara uzaklık
    float gut = step(0.35, e) * step(e, 0.75);
    col = mix(col, vec3(0.30, 0.30, 0.31) * (0.7 + 0.6 * step(0.5, fract(vWPos.z / 0.12))), gut);
    col = mix(col, vec3(0.92, 0.91, 0.88), step(e, 0.35));
    col = mix(col, vec3(0.6), step(abs(e - 0.35), 0.015) + step(abs(e - 0.75), 0.015));
    diffuseColor.rgb = col;
  `,
  // Aslanlı Yol: aralarında boşluk bırakılmış taş döşeme
  paving: /* glsl */ `
    vec2 g = abs(fract(vWPos.xz / vec2(1.6, 1.1) + vec2(floor(vWPos.z / 1.1) * 0.5, 0.0)) - 0.5);
    float joint = step(0.455, max(g.x, g.y));
    diffuseColor.rgb *= (0.86 + 0.22 * vnoise(vWPos * 1.3)) * (1.0 - 0.38 * joint);
  `,
};

/** Gölgelendiricilere gömülen sabitler (hol zemini ve duvar kuşağı için) */
export const SHADER_CONST = { FLOORY: HALL.floorY, BAY0: HALL.x0, BAYW: (HALL.x1 - HALL.x0) / HALL.bays };
/** Gerçek fotoğraf dokuları (Poly Haven, CC0). Dünya koordinatından üç yönlü (triplanar) örneklenir: UV gerekmez. */
// avg: renk dokusunun ölçülmüş lineer RGB ortalaması; bölününce yalnızca desen kalır, renk malzemeden gelir. bump: normal haritası gücü
type Photo = { file: string; scale: number; avg: string; mix: number; bump: number };
const PHOTO: Partial<Record<Variant, Photo>> = {
  paving: { file: 'rectangular_paving', scale: 0.14, avg: '0.218, 0.152, 0.092', mix: 0.7, bump: 1 },
  grass: { file: 'leafy_grass', scale: 0.05, avg: '0.324, 0.237, 0.104', mix: 0.8, bump: 1 },
};
const texCache: Record<string, THREE.Texture> = {};
function photoTexture(file: string, color = true) {
  if (texCache[file]) return texCache[file];
  const t = new THREE.TextureLoader().load(`${import.meta.env.BASE_URL}anitkabir/${file}`);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = color ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.anisotropy = 8;
  return (texCache[file] = t);
}
const TRIPLANAR = /* glsl */ `
  uniform sampler2D uPhoto, uNor, uRough; varying vec3 vWNrm;
  vec3 triW(vec3 n){ vec3 w = pow(abs(n), vec3(4.0)); return w / (w.x + w.y + w.z); }
  vec3 triTex(sampler2D t, vec3 p, vec3 n, float s){
    vec3 w = triW(n);
    return texture2D(t, p.zy * s).rgb * w.x + texture2D(t, p.xz * s).rgb * w.y + texture2D(t, p.xy * s).rgb * w.z;
  }
  // üç yönlü normal haritası (whiteout karışımı): dünya uzayında kabartmalı yüzey normali
  vec3 triNor(vec3 p, vec3 n, float s, float k){
    vec3 w = triW(n);
    vec3 tx = texture2D(uNor, p.zy * s).xyz * 2.0 - 1.0, ty = texture2D(uNor, p.xz * s).xyz * 2.0 - 1.0, tz = texture2D(uNor, p.xy * s).xyz * 2.0 - 1.0;
    tx = vec3(tx.xy * k + n.zy, abs(tx.z) * n.x); ty = vec3(ty.xy * k + n.xz, abs(ty.z) * n.y); tz = vec3(tz.xy * k + n.xy, abs(tz.z) * n.z);
    return normalize(tx.zyx * w.x + ty.xzy * w.y + tz.xyz * w.z);
  }
`;
export function proceduralMaterial(variant: Variant, color: THREE.ColorRepresentation, opts: THREE.MeshStandardMaterialParameters = {}) {
  const m = new THREE.MeshStandardMaterial({ color, roughness: 0.9, metalness: 0, ...opts });
  const ph = PHOTO[variant];
  m.onBeforeCompile = (shader) => {
    if (ph) Object.assign(shader.uniforms, {
      uPhoto: { value: photoTexture(ph.file + '_Diffuse.jpg') },
      uNor: { value: photoTexture(ph.file + '_nor_gl.jpg', false) },
      uRough: { value: photoTexture(ph.file + '_Rough.jpg', false) },
    });
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vWPos;' + (ph ? '\nvarying vec3 vWNrm;' : ''))
      .replace('#include <project_vertex>', `#include <project_vertex>
        ${ph ? `vec3 wn = objectNormal;
        #ifdef USE_INSTANCING
          wn = mat3(instanceMatrix) * wn;
        #endif
        vWNrm = normalize(mat3(modelMatrix) * wn);` : ''}
        vec4 wp = vec4(transformed, 1.0);
        #ifdef USE_INSTANCING
          wp = instanceMatrix * wp;
        #endif
        vWPos = (modelMatrix * wp).xyz;`);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\n' + NOISE + (ph ? TRIPLANAR : ''))
            .replace('#include <color_fragment>', '#include <color_fragment>\n' + (ph ? `vec3 phc = triTex(uPhoto, vWPos, normalize(vWNrm), ${ph.scale.toFixed(3)});
        diffuseColor.rgb *= mix(vec3(1.0), phc / vec3(${ph.avg}), ${ph.mix.toFixed(2)});
        ` : '') + BODY[variant].replace(/FLOORY/g, SHADER_CONST.FLOORY.toFixed(3)).replace(/BAY0/g, SHADER_CONST.BAY0.toFixed(3)).replace(/BAYW/g, SHADER_CONST.BAYW.toFixed(3)));
    if (ph) shader.fragmentShader = shader.fragmentShader
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
        roughnessFactor = clamp(roughnessFactor * (0.55 + 0.9 * triTex(uRough, vWPos, normalize(vWNrm), ${ph.scale.toFixed(3)}).g), 0.05, 1.0);`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        normal = normalize((viewMatrix * vec4(triNor(vWPos, normalize(vWNrm), ${ph.scale.toFixed(3)}, ${ph.bump.toFixed(2)}), 0.0)).xyz);`);
  };
  m.customProgramCacheKey = () => 'anitkabir-' + variant;
  return m;
}

/** Sahnedeki tüm malzemeler tek yerde: az sayıda malzeme = az shader programı ve az durum değişimi */
export function createMaterials() {
  return {
    travertine: proceduralMaterial('stone', '#dcc8a8', { roughness: 0.78 }),
    travertineLight: proceduralMaterial('stone', '#eadcc4', { roughness: 0.75 }),
    travertineDark: proceduralMaterial('stone', '#c4ad8a', { roughness: 0.8 }),
    // sütunların arkasındaki gölgeli revak duvarı (fotoğraflardaki derin koyu aralıklar)
    portico: proceduralMaterial('stone', '#8a765c', { roughness: 0.85 }),
    // açık revak taşı: gölgede kalan iç yüzlere zeminden yansıyan sıcak ışık (sabit hafif öz ışık)
    revak: proceduralMaterial('stone', '#e6cf9f', { roughness: 0.8, emissive: '#8a6c44', emissiveIntensity: 0.6 }),
    kilim: proceduralMaterial('kilim', '#ffffff', { roughness: 0.8 }),
    paving: proceduralMaterial('paving', '#d9ccb0'),
    road: proceduralMaterial('road', '#ffffff', { roughness: 0.7 }),
    grass: proceduralMaterial('grass', '#6f8a4a', { roughness: 1 }),
    roof: new THREE.MeshStandardMaterial({ color: '#b9a888', roughness: 0.85 }),
    bronze: new THREE.MeshStandardMaterial({ color: '#2e2620', roughness: 0.38, metalness: 0.7 }),
    gold: new THREE.MeshStandardMaterial({ color: '#c9a23f', roughness: 0.55, metalness: 0.15 }),
    dark: new THREE.MeshStandardMaterial({ color: '#2a2622', roughness: 1 }),
    marble: new THREE.MeshStandardMaterial({ color: '#f4f1ea', roughness: 0.5 }),
    redMarble: proceduralMaterial('redmarble', '#ffffff', { roughness: 0.2 }),
    granite: proceduralMaterial('stone', '#cdc9c3', { roughness: 0.35 }),
    pinkGranite: proceduralMaterial('pgranite', '#ffffff', { roughness: 0.3 }),
    tombWhite: new THREE.MeshStandardMaterial({ color: '#f7f4ee', roughness: 0.6, emissive: '#fff8ee', emissiveIntensity: 0.12 }),
    brass: new THREE.MeshStandardMaterial({ color: '#c8a24a', roughness: 0.3, metalness: 0.85 }),
    rope: new THREE.MeshStandardMaterial({ color: '#7a1424', roughness: 0.8 }),
    ironBlack: new THREE.MeshStandardMaterial({ color: '#15151a', roughness: 0.55, metalness: 0.6 }),
    // aslan taşı: açık krem kalker, ince gözenek; yele pullu kabartma; ağız ve göz oyukları koyu
    lion: new THREE.MeshStandardMaterial({ vertexColors: true, color: '#efe7d8', roughness: 0.82, map: lionTex('stone'), bumpMap: lionTex('stoneBump'), bumpScale: 1.2, emissive: '#4a4234', emissiveIntensity: 0.22 }),
    lionMane: new THREE.MeshStandardMaterial({ vertexColors: true, color: '#ece3d2', roughness: 0.86, map: lionTex('mane'), bumpMap: lionTex('maneBump'), bumpScale: 4, emissive: '#4a4234', emissiveIntensity: 0.22 }),
    lionDark: new THREE.MeshStandardMaterial({ color: '#4a4136', roughness: 0.95 }),
    treeDark: new THREE.MeshStandardMaterial({ color: '#3e5c38', roughness: 1, flatShading: true }),
    treeLight: new THREE.MeshStandardMaterial({ color: '#6f8f4e', roughness: 1, flatShading: true }),
    trunk: new THREE.MeshStandardMaterial({ color: '#5a4634', roughness: 1 }),
    steel: new THREE.MeshStandardMaterial({ color: '#d9dde0', roughness: 0.35, metalness: 0.8 }),
    flame: new THREE.MeshBasicMaterial({ color: '#ffb347' }),
    roofMetal: new THREE.MeshStandardMaterial({ color: '#8d99a4', roughness: 0.55, metalness: 0.35 }),
    asphalt: new THREE.MeshStandardMaterial({ color: '#77777a', roughness: 1 }),
    hallFloor: proceduralMaterial('hall', '#ffffff', { roughness: 0.14 }),
    mosaic: proceduralMaterial('mosaic', '#ffffff', { roughness: 0.5 }),
    hallWall: proceduralMaterial('stone', '#eee6d6', { roughness: 0.6 }),
    tiger: proceduralMaterial('tiger', '#ffffff', { roughness: 0.42 }),
    verde: proceduralMaterial('tiger', '#9ad6b4', { roughness: 0.15 }),                                         // fotoğraf 9-10: koyu yeşil damarlı pilastr
    ashlar: proceduralMaterial('stone', '#ecc888', { roughness: 0.88, emissive: '#8a6a3c', emissiveIntensity: 0.75 }),   // fotoğraf 9-10: sarı kesme traverten
    gallery: proceduralMaterial('gallery', '#ffffff', { roughness: 0.35 }),
    whiteMarble: new THREE.MeshStandardMaterial({ color: '#f1ede4', roughness: 0.3 }),
    glass: new THREE.MeshStandardMaterial({ color: '#cfe0e6', roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.18, depthWrite: false }),
    plaster: proceduralMaterial('stone', '#e9e2d4', { roughness: 0.9 }),
    museumFloor: proceduralMaterial('paving', '#b9ad98', { roughness: 0.5 }),
    // gündüz sönük, gece parlayan yüzeyler (ışık hesabı gerektirmez)
    bulb: new THREE.MeshBasicMaterial({ color: '#b9b4a6' }),
    windowGlow: new THREE.MeshBasicMaterial({ color: '#2a2622' }),
    // revak penceresi (fotoğraf 5): beyaz mermer çerçeve, koyu cam, siyah demir parmaklık. Bina içi yok; gece içeriden ışık sızar
    revakWindow: new THREE.MeshStandardMaterial({ map: revakTex('window'), roughness: 0.3, metalness: 0, emissive: '#ffffff', emissiveIntensity: 0.25, emissiveMap: revakTex('window') }),
    // revak tavanı: kiriş araları kırmızı zeminli kilim panoları
    revakCeiling: new THREE.MeshStandardMaterial({ map: revakTex('kilim'), roughness: 0.8, emissive: '#ffffff', emissiveMap: revakTex('kilim'), emissiveIntensity: 0.18 }),
    darkStone: new THREE.MeshStandardMaterial({ color: '#4d4f52', roughness: 0.35 }),
    hallWindow: new THREE.MeshBasicMaterial({ color: '#dfeaf2' }),
  };
}
export type Materials = ReturnType<typeof createMaterials>;

/**
 * Gece modu: mozole projektörle aydınlanmış gibi parlar (emissive; ek ışık maliyeti yok),
 * lambalar, pencereler ve galeriler yanar.
 */
export function applyNight(m: Materials, night: boolean) {
  for (const mat of [m.travertineLight, m.marble]) { mat.emissive.set(night ? '#ffcf8a' : '#000000'); mat.emissiveIntensity = night ? 0.34 : 0; }
  m.travertine.emissive.set(night ? '#ffb86a' : '#000000'); m.travertine.emissiveIntensity = night ? 0.12 : 0;
  m.kilim.emissive.set(night ? '#ffc98a' : '#000000'); m.kilim.emissiveIntensity = night ? 0.1 : 0;
  m.gold.emissive.set(night ? '#c98a2a' : '#000000'); m.gold.emissiveIntensity = night ? 0.6 : 0;
  for (const mat of [m.lion, m.lionMane]) mat.emissiveIntensity = night ? 0.1 : 0.22;
  m.revak.emissive.set(night ? '#ffcf8a' : '#8a6c44'); m.revak.emissiveIntensity = night ? 0.3 : 0.6;
  m.hallWall.emissive.set('#ffd9a0'); m.hallWall.emissiveIntensity = night ? 0.3 : 0.03;
  m.bulb.color.set(night ? '#fff0c2' : '#b9b4a6');
  m.windowGlow.color.set(night ? '#ffc56e' : '#2a2622');
  m.revakWindow.emissive.set(night ? '#ffc56e' : '#ffffff'); m.revakWindow.emissiveIntensity = night ? 0.7 : 0.25;
  m.hallWindow.color.set(night ? '#1b2440' : '#dfeaf2');
}

/** Aslan dokuları (tek sefer üretilir): taş gözenekleri ve yelenin balık pulu biçimli tutamları */
const _lion: Record<string, THREE.CanvasTexture> = {};
function lionTex(kind: 'stone' | 'stoneBump' | 'mane' | 'maneBump') {
  if (_lion[kind]) return _lion[kind];
  const N = 512, c = document.createElement('canvas'); c.width = c.height = N;
  const g = c.getContext('2d')!, bump = kind.endsWith('Bump');
  let seed = kind.startsWith('mane') ? 7 : 3; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  if (kind.startsWith('stone')) {
    g.fillStyle = bump ? '#808080' : '#f4efe6'; g.fillRect(0, 0, N, N);
    for (let i = 0; i < 2600; i++) {   // gözenekler ve hafif lekeler
      const x = rnd() * N, y = rnd() * N, r = rnd() < 0.9 ? 0.6 + rnd() * 1.6 : 3 + rnd() * 6, big = r > 3;
      g.fillStyle = bump ? `rgba(30,30,30,${big ? 0.12 : 0.6})` : big ? 'rgba(200,185,160,0.10)' : 'rgba(150,135,110,0.45)';
      g.beginPath(); g.ellipse(x, y, r * (1 + rnd()), r, rnd() * 3, 0, 7); g.fill();
    }
  } else {
    // sıra sıra, yarım sıra kaydırılmış pul biçimli tutamlar: üstte açık, alt kenarda derin oluk
    g.fillStyle = bump ? '#9a9a9a' : '#efe7d8'; g.fillRect(0, 0, N, N);
    const cols = 8, rows = 8, w = N / cols, h = N / rows;
    for (let r = -1; r <= rows; r++) for (let k = -1; k <= cols; k++) {
      const x = k * w + (r % 2 ? w / 2 : 0) + w / 2, y = r * h;
      const grd = g.createLinearGradient(0, y, 0, y + h * 1.1);
      grd.addColorStop(0, bump ? '#f0f0f0' : '#f7f1e6'); grd.addColorStop(0.7, bump ? '#a0a0a0' : '#e6dccb'); grd.addColorStop(1, bump ? '#303030' : '#a89a84');
      g.fillStyle = grd; g.beginPath();
      g.moveTo(x - w * 0.52, y); g.quadraticCurveTo(x - w * 0.5, y + h * 0.95, x, y + h * 1.12); g.quadraticCurveTo(x + w * 0.5, y + h * 0.95, x + w * 0.52, y); g.closePath(); g.fill();
      g.strokeStyle = bump ? 'rgba(20,20,20,0.9)' : 'rgba(110,98,80,0.55)'; g.lineWidth = 3; g.stroke();
      g.strokeStyle = bump ? 'rgba(60,60,60,0.5)' : 'rgba(140,128,108,0.3)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, y + h * 0.15); g.lineTo(x, y + h * 0.85); g.stroke();   // tutam ortasındaki çizgi
    }
  }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4;
  if (!bump) t.colorSpace = THREE.SRGBColorSpace;
  if (!kind.startsWith('mane')) t.repeat.set(2, 2);   // yele UV'si zaten metre ölçekli (1,28 m = 8 pul)
  return (_lion[kind] = t);
}

/** Revak dokuları (canvas, bir kez üretilir): parmaklıklı pencere ve tavan kilimi */
const _revak: Record<string, THREE.CanvasTexture> = {};
function revakTex(kind: 'window' | 'kilim') {
  if (_revak[kind]) return _revak[kind];
  const c = document.createElement('canvas'), g = c.getContext('2d')!;
  if (kind === 'window') {
    const W = (c.width = 256), H = (c.height = 512), f = 24;
    const fr = g.createLinearGradient(0, 0, W, 0);                                      // beyaz mermer çerçeve, hafif damar
    fr.addColorStop(0, '#f4f1ea'); fr.addColorStop(0.5, '#e9e4d9'); fr.addColorStop(1, '#f6f3ec');
    g.fillStyle = fr; g.fillRect(0, 0, W, H);
    g.strokeStyle = 'rgba(150,140,125,0.35)'; g.lineWidth = 1;
    for (let i = 0; i < 14; i++) { const y = (i * 97) % H; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(W * 0.3, y + 20, W * 0.6, y - 15, W, y + 8); g.stroke(); }
    g.strokeStyle = 'rgba(90,80,65,0.6)'; g.lineWidth = 3; g.strokeRect(f - 2, f - 2, W - 2 * f + 4, H - 2 * f + 4);
    const sky = g.createLinearGradient(0, f, W * 0.5, H - f);                           // koyu cam, gök ve karşı revak yansıması
    sky.addColorStop(0, '#7d8994'); sky.addColorStop(0.3, '#4a535c'); sky.addColorStop(0.65, '#353c44'); sky.addColorStop(1, '#454c54');
    g.fillStyle = sky; g.fillRect(f, f, W - 2 * f, H - 2 * f);
    g.fillStyle = 'rgba(255,255,255,0.10)'; g.beginPath(); g.moveTo(f, f + 60); g.lineTo(W * 0.62, f); g.lineTo(W * 0.82, f); g.lineTo(f, f + 210); g.fill();
    g.fillStyle = 'rgba(230,205,150,0.10)'; g.fillRect(f, H * 0.55, W - 2 * f, H * 0.4);   // alttan karşı payelerin sıcak yansıması
    g.fillStyle = '#0b0b0d';                                                            // demir parmaklık
    const x0 = f + 8, x1 = W - f - 8, nb = 8;
    g.fillRect(f, f, W - 2 * f, 9); g.fillRect(f, H - f - 9, W - 2 * f, 9); g.fillRect(f, f, 9, H - 2 * f); g.fillRect(W - f - 9, f, 9, H - 2 * f);
    for (let i = 0; i <= nb; i++) g.fillRect(x0 + ((x1 - x0) * i) / nb - 4, f, 8, H - 2 * f);
    for (const y of [H * 0.27, H * 0.31, H * 0.69, H * 0.73]) g.fillRect(f, y, W - 2 * f, 7);
    g.strokeStyle = '#0b0b0d'; g.lineWidth = 5;                                         // iki kuşakta halka süs
    for (const y of [H * 0.29 + 3, H * 0.71 + 3]) for (let i = 0; i < nb; i++) { g.beginPath(); g.arc(x0 + ((x1 - x0) * (i + 0.5)) / nb, y, 8, 0, 7); g.stroke(); }
  } else {
    const W = (c.width = 512), H = (c.height = 256);
    g.fillStyle = '#c49a52'; g.fillRect(0, 0, W, H);                                   // altın-okr kenar
    g.fillStyle = '#2b2a3a'; g.fillRect(10, 10, W - 20, H - 20);
    g.fillStyle = '#8e2a22'; g.fillRect(18, 18, W - 36, H - 36);                        // kırmızı zemin
    // kenar kuşağı: küçük krem-lacivert baklavalar
    for (let x = 34; x < W - 24; x += 24) for (const y of [30, H - 30]) diamond(g, x, y, 8, '#e8d9b5', '#1f3150');
    for (let y = 54; y < H - 40; y += 24) for (const x of [30, W - 30]) diamond(g, x, y, 8, '#e8d9b5', '#1f3150');
    g.strokeStyle = '#e8d9b5'; g.lineWidth = 3; g.strokeRect(46, 46, W - 92, H - 92);
    // orta göbek: iç içe baklavalar ve kilim kancaları
    const cx = W / 2, cy = H / 2;
    diamond(g, cx, cy, 80, '#1f3150', null); diamond(g, cx, cy, 64, '#d8b35e', null); diamond(g, cx, cy, 46, '#8e2a22', null); diamond(g, cx, cy, 26, '#e8d9b5', null); diamond(g, cx, cy, 12, '#1f3150', null);
    for (const sx of [-1, 1]) { diamond(g, cx + sx * 150, cy, 34, '#1f3150', null); diamond(g, cx + sx * 150, cy, 20, '#e8d9b5', null); diamond(g, cx + sx * 150, cy, 8, '#8e2a22', null);
      g.fillStyle = '#e8d9b5'; for (const sy of [-1, 1]) g.fillRect(cx + sx * 88 - 6, cy + sy * 34 - 3, 12, 6); }
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return (_revak[kind] = t);
}
function diamond(g: CanvasRenderingContext2D, x: number, y: number, r: number, fill: string, stroke: string | null) {
  g.beginPath(); g.moveTo(x, y - r); g.lineTo(x + r * 1.4, y); g.lineTo(x, y + r); g.lineTo(x - r * 1.4, y); g.closePath();
  g.fillStyle = fill; g.fill(); if (stroke) { g.strokeStyle = stroke; g.lineWidth = 2; g.stroke(); }
}

let _flag: THREE.CanvasTexture | null = null;
/** Türk bayrağı (canvas ile çizilir; ay ve yıldız resmî oranlara yakın; ince kumaş dokuması) */
export function flagTexture() {
  if (_flag) return _flag;
  const c = document.createElement('canvas'); c.width = 900; c.height = 600;
  const g = c.getContext('2d')!; const G = 600;
  g.fillStyle = '#E30A17'; g.fillRect(0, 0, 900, 600);
  g.fillStyle = '#fff'; g.beginPath(); g.arc(0.5 * G, 300, 0.25 * G, 0, 7); g.fill();
  g.fillStyle = '#E30A17'; g.beginPath(); g.arc(0.5625 * G, 300, 0.2 * G, 0, 7); g.fill();
  g.fillStyle = '#fff'; g.beginPath();
  const cx = 0.8475 * G - 0.125 * G + 0.02 * G, r = 0.125 * G;
  for (let i = 0; i < 10; i++) { const a = Math.PI + (i * Math.PI) / 5, rr = i % 2 ? r * 0.382 : r; g.lineTo(cx + Math.cos(a) * rr, 300 + Math.sin(a) * rr); }
  g.closePath(); g.fill();
  g.globalAlpha = 0.07; g.fillStyle = '#000';
  for (let y = 0; y < 600; y += 3) g.fillRect(0, y, 900, 1);
  for (let x = 0; x < 900; x += 3) g.fillRect(x, 0, 1, 600);
  _flag = new THREE.CanvasTexture(c); _flag.colorSpace = THREE.SRGBColorSpace; _flag.anisotropy = 8; return _flag;
}
