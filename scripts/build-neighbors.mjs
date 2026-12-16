// Komşu ülkeler (yalnızca görsel): Natural Earth 1:50m ülke sınırları (kamu malı; world-atlas 2.0.2 TopoJSON'u)
// → Türkiye çevresindeki kutuya kırpılmış, sadeleştirilmiş GeoJSON: public/data/neighbors.json
// Türkiye (ISO 792) çıkarılır; Türkiye haritası kendi il verisiyle çizilir.
import { readFileSync, writeFileSync } from 'node:fs';
import { feature } from 'topojson-client';

const BOX = { x0: 12, x1: 62, y0: 26, y1: 52 };
const topo = JSON.parse(readFileSync('data/raw/countries-50m.json', 'utf8'));
const fc = feature(topo, topo.objects.countries);

// Sutherland–Hodgman: halkayı boylam/enlem dikdörtgenine kırp
function clipRing(ring) {
  const edges = [
    [(p) => p[0] >= BOX.x0, (a, b) => cut(a, b, 0, BOX.x0)],
    [(p) => p[0] <= BOX.x1, (a, b) => cut(a, b, 0, BOX.x1)],
    [(p) => p[1] >= BOX.y0, (a, b) => cut(a, b, 1, BOX.y0)],
    [(p) => p[1] <= BOX.y1, (a, b) => cut(a, b, 1, BOX.y1)],
  ];
  let pts = ring.slice(0, -1);
  for (const [inside, inter] of edges) {
    const out = [];
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      if (inside(b)) { if (!inside(a)) out.push(inter(a, b)); out.push(b); }
      else if (inside(a)) out.push(inter(a, b));
    }
    pts = out;
    if (!pts.length) return null;
  }
  return pts.length >= 3 ? [...pts, pts[0]] : null;
}
function cut(a, b, k, v) { const t = (v - a[k]) / (b[k] - a[k]); return k === 0 ? [v, a[1] + t * (b[1] - a[1])] : [a[0] + t * (b[0] - a[0]), v]; }
const r3 = (p) => [Math.round(p[0] * 1000) / 1000, Math.round(p[1] * 1000) / 1000];
// ~1 km'den kısa ardışık noktaları at (harita ölçeğinde görünmez)
function thin(ring) { const out = [ring[0]]; for (let i = 1; i < ring.length - 1; i++) { const q = out[out.length - 1]; if (Math.hypot(ring[i][0] - q[0], ring[i][1] - q[1]) > 0.012) out.push(ring[i]); } out.push(ring[ring.length - 1]); return out.length >= 4 ? out : null; }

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
