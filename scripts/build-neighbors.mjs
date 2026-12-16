// Dünya ülkeleri (yalnızca görsel): Natural Earth 1:50m ülke sınırları (kamu malı; world-atlas 2.0.2 TopoJSON'u)
// → dünya birimine izdüşürülmüş, sadeleştirilmiş GeoJSON: public/data/neighbors.json (koordinatlar [x, z], boylam/enlem DEĞİL)
// Türkiye (ISO 792) çıkarılır; Türkiye haritası kendi il verisiyle çizilir. Antarktika (010) çıkarılır.
//
// İzdüşüm: Türkiye ve yakın çevresi uygulamadaki Mercator'un aynısı (sınırlar il haritasına tam oturur).
// Uzaklaştıkça Türkiye merkezli eşit uzaklıklı azimutal izdüşüme yumuşakça geçer → bütün dünya yuvarlak bir diske sığar.
import { readFileSync, writeFileSync } from 'node:fs';
import { feature } from 'topojson-client';
import { geoMercator, geoAzimuthalEquidistant } from 'd3-geo';

// src/geo/projection.ts ile aynı
const MAP_WIDTH = 100;
const merc = geoMercator().fitExtent([[-MAP_WIDTH / 2, -MAP_WIDTH / 2], [MAP_WIDTH / 2, MAP_WIDTH / 2]], { type: 'MultiPoint', coordinates: [[25.66, 35.81], [44.83, 42.11]] });
const CENTER = [35.2, 38.96];
const c0 = merc(CENTER);
// Mercator'un merkezdeki ölçeği sec(φ0) ile büyür; azimutal ölçek buna eşitlenir → geçişte boyut sıçraması olmaz
const SA = merc.scale() / Math.cos((CENTER[1] * Math.PI) / 180);
const azi = geoAzimuthalEquidistant().rotate([-CENTER[0], -CENTER[1]]).scale(SA).translate(c0).clipAngle(179.9);
const R0 = 110, R1 = 260;   // dünya birimi: R0 içinde saf Mercator, R1 dışında saf azimutal
const smooth = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
function project(p) {
  const a = azi(p);
  if (!a) return null;
  const r = Math.hypot(a[0] - c0[0], a[1] - c0[1]);
  const w = smooth((r - R0) / (R1 - R0));
  if (w >= 1) return [a, r];
  const m = merc(p);
  return [[m[0] + w * (a[0] - m[0]), m[1] + w * (a[1] - m[1])], r];
}
console.log('dünya diski yarıçapı ≈', (SA * Math.PI).toFixed(0), 'birim');

const topo = JSON.parse(readFileSync('data/raw/countries-50m.json', 'utf8'));
const fc = feature(topo, topo.objects.countries);

const r2 = (v) => Math.round(v * 100) / 100;
// Uzaklıkla büyüyen eşik: yakında ~2,5 km (0,13 birim), uzakta kaba (uzaktan bakılınca görünmez)
const thr = (r) => 0.13 + Math.max(0, r - 150) * 0.01;
function ring(coords) {
  const pts = [];
  for (const p of coords) { const q = project(p); if (!q) return null; pts.push(q); }
  const out = [pts[0]];
  for (let i = 1; i < pts.length - 1; i++) {
    const [p, r] = pts[i], [q] = out[out.length - 1];
    if (Math.hypot(p[0] - q[0], p[1] - q[1]) > thr(r)) out.push(pts[i]);
  }
  out.push(pts[pts.length - 1]);
  if (out.length < 4) return null;
  // çok küçük uzak adaları at
  let area = 0, rMin = Infinity;
  for (let i = 0; i < out.length - 1; i++) { area += out[i][0][0] * out[i + 1][0][1] - out[i + 1][0][0] * out[i][0][1]; rMin = Math.min(rMin, out[i][1]); }
  if (Math.abs(area / 2) < thr(rMin) ** 2 * 2) return null;
  return out.map(([p]) => [r2(p[0]), r2(p[1])]);
}

const polys = [];
for (const f of fc.features) {
  if (f.id === '792' || f.id === '010' || !f.geometry) continue;
  const list = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates;
  for (const rings of list) {
    const o = ring(rings[0]); if (!o) continue;
    polys.push([o, ...rings.slice(1).map(ring).filter(Boolean)]);
  }
}
const out = { type: 'Feature', properties: { source: 'Natural Earth 1:50m (public domain)', projected: true }, geometry: { type: 'MultiPolygon', coordinates: polys } };
writeFileSync('public/data/neighbors.json', JSON.stringify(out));
console.log('neighbors.json:', polys.length, 'poligon,', (JSON.stringify(out).length / 1024).toFixed(0), 'KB');
