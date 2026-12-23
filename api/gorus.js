/**
 * POST /api/gorus — Kaynakça sayfasındaki görüş formu. Her görüş, projeye bağlı ÖZEL Vercel Blob deposunda ayrı bir dosyadır
 * (gorus/<tarih>-<rastgele>.json); Vercel panelinde Storage bölümünden okunur. IP adresi ve tarayıcı bilgisi kaydedilmez.
 * Depo bağlı değilse 503 döner ve form bunu ziyaretçiye açıkça söyler. Kurulum: docs/GORUS.md
 */
import { put } from '@vercel/blob';

const TURLER = ['Öneri', 'Hata', 'Beğeni', 'Bilgi düzeltmesi'], EN_COK_BAYT = 12000;
const yanit = (kod, veri) => new Response(JSON.stringify(veri), { status: kod, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } });
const metin = (x, n) => (typeof x === 'string' ? x.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').trim().slice(0, n) : '');

/** Aynı adresten 10 dakikada en çok 5 görüş (yalnız bu sunucu örneğinin belleğinde; kalıcı değildir) */
const sayac = new Map(), SURE = 600000, SINIR = 5;
function cokMu(ip) {
  const t = Date.now(); if (sayac.size > 5000) sayac.clear();
  const l = (sayac.get(ip) ?? []).filter((x) => t - x < SURE); if (l.length >= SINIR) return true; l.push(t); sayac.set(ip, l); return false;
}

export function dogrula(g) {
  if (!g || typeof g !== 'object') return null;
  const m = metin(g.metin, 2001); if (m.length < 5 || m.length > 2000) return null;
  return { tur: TURLER.includes(g.tur) ? g.tur : 'Öneri', metin: m, ad: metin(g.ad, 60), yer: metin(g.yer, 80) };
}

export async function POST(request) {
  const kaynak = request.headers.get('origin'); if (kaynak && kaynak !== new URL(request.url).origin) return yanit(403, { hata: 'kaynak' });
  const ham = await request.text(); if (ham.length > EN_COK_BAYT) return yanit(413, { hata: 'uzun' });
  let g; try { g = JSON.parse(ham); } catch { return yanit(400, { hata: 'biçim' }); }
  if (g?.web) return yanit(200, { tamam: true });   // tuzak alanı dolduran bot: sessizce at
  const v = dogrula(g); if (!v) return yanit(400, { hata: 'metin' });
  if (cokMu(request.headers.get('x-forwarded-for')?.split(',')[0] ?? '-')) return yanit(429, { hata: 'cok' });
  const zaman = new Date().toISOString();
  try { await put(`gorus/${zaman.slice(0, 19).replace(/:/g, '-')}.json`, JSON.stringify({ zaman, ...v }, null, 2), { access: 'private', addRandomSuffix: true, contentType: 'application/json' }); }
  catch (e) { console.error('görüş kaydedilemedi:', e?.message); return yanit(503, { hata: 'depo' }); }
  return yanit(200, { tamam: true });
}
