// Komşu ülkeler (yalnızca görsel): Natural Earth 1:50m ülke sınırları (kamu malı; world-atlas 2.0.2 TopoJSON'u)
// → dünyanın düz tepesine (dünya biriminde daire, LAND_R) kırpılmış, sadeleştirilmiş GeoJSON: public/data/neighbors.json
// Türkiye (ISO 792) çıkarılır; Türkiye haritası kendi il verisiyle çizilir.
import { readFileSync, writeFileSync } from 'node:fs';
import { feature } from 'topojson-client';
import { geoMercator } from 'd3-geo';

// Uygulamadaki projeksiyonun aynısı (src/geo/projection.ts): kırpma dünya biriminde yapılır
const MAP_WIDTH = 100;
const proj = geoMercator().fitExtent([[-MAP_WIDTH / 2, -MAP_WIDTH / 2], [MAP_WIDTH / 2, MAP_WIDTH / 2]], { type: 'MultiPoint', coordinates: [[25.66, 35.81], [44.83, 42.11]] });
// Kara bu yarıçapın içinde kalır; dünyanın düz tepesi biraz daha geniştir (src/scene/Globe.tsx: GLOBE_FLAT)
const LAND_R = 176;
const N = 160;
const CIRCLE = Array.from({ length: N }, (_, i) => [Math.cos((i / N) * 2 * Math.PI) * LAND_R, Math.sin((i / N) * 2 * Math.PI) * LAND_R]);

const topo = JSON.parse(readFileSync('data/raw/countries-50m.json', 'utf8'));
const fc = feature(topo, topo.objects.countries);

// Sutherland–Hodgman: halkayı (dünya biriminde) dairesel çokgene kırp, sonra boylam/enleme geri çevir
const BOX = { x0: -10, x1: 85, y0: 5, y1: 68 };   // kaba ön eleme (dairenin dışında kalanlar)
const lerp = (a, b, t) => [a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])];
function clipRing(ring) {
  if (!ring.some((p) => p[0] > BOX.x0 && p[0] < BOX.x1 && p[1] > BOX.y0 && p[1] < BOX.y1)) return null;
  let pts = ring.slice(0, -1).map((p) => proj(p));
  for (let e = 0; e < N; e++) {
    const A = CIRCLE[e], B = CIRCLE[(e + 1) % N];
    const side = (p) => (B[0] - A[0]) * (p[1] - A[1]) - (B[1] - A[1]) * (p[0] - A[0]);
    const out = [];
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      const sa = side(a), sb = side(b);
      if (sb >= 0) { if (sa < 0) out.push(lerp(a, b, sa / (sa - sb))); out.push(b); }
      else if (sa >= 0) out.push(lerp(a, b, sa / (sa - sb)));
    }
    pts = out;
    if (!pts.length) return null;
  }
  if (pts.length < 3) return null;
  const ll = pts.map((p) => proj.invert(p));
  return [...ll, ll[0]];
}
const r3 = (p) => [Math.round(p[0] * 1000) / 1000, Math.round(p[1] * 1000) / 1000];
// ~2,5 km.den kısa ardışık noktaları at (harita ölçeğinde görünmez)
function thin(ring) { const out = [ring[0]]; for (let i = 1; i < ring.length - 1; i++) { const q = out[out.length - 1]; if (Math.hypot(ring[i][0] - q[0], ring[i][1] - q[1]) > 0.025) out.push(ring[i]); } out.push(ring[ring.length - 1]); return out.length >= 4 ? out : null; }

const polys = [];
for (const f of fc.features) {
  if (f.id === '792' || !f.geometry) continue;
  const list = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates;
  for (const rings of list) {
    const outer = clipRing(rings[0]); if (!outer) continue;
    const o = thin(outer.map(r3)); if (!o) continue;
    const holes = rings.slice(1).map(clipRing).filter(Boolean).map((h) => thin(h.map(r3))).filter(Boolean);
    polys.push([o, ...holes]);
  }
}
const out = { type: 'Feature', properties: { source: 'Natural Earth 1:50m (public domain)' }, geometry: { type: 'MultiPolygon', coordinates: polys } };
writeFileSync('public/data/neighbors.json', JSON.stringify(out));
console.log('neighbors.json:', polys.length, 'poligon,', (JSON.stringify(out).length / 1024).toFixed(0), 'KB');
