/**
 * Kule katlarındaki sergi eşyalarının dokuları (prosedürel; görüntü dosyası yok). Hepsi temsilîdir:
 * kilim, "İSTANBUL" tişörtü, İznik tarzı çini, sepya gravürler, eski Haliç haritası, mor müze panosu.
 */
import * as THREE from 'three';

function rng(seed: number) { let s = seed % 2147483647 || 1; return () => ((s = (s * 16807) % 2147483647) / 2147483647); }
const cv = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')!] as const; };
const done = (c: HTMLCanvasElement, wrap = false) => {
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  if (wrap) t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
};
const cache = new Map<string, THREE.CanvasTexture>();
const memo = (key: string, f: () => THREE.CanvasTexture) => { const h = cache.get(key); if (h) return h; const t = f(); cache.set(key, t); return t; };

/** Anadolu kilimi: kenar şeritleri, ortada iç içe baklavalar, küçük çengel motifleri */
export function kilimTexture(seed: number) {
  return memo(`kilim${seed}`, () => {
    const [c, g] = cv(256, 512), r = rng(seed * 31 + 7);
    const pals = [['#9e2b25', '#1f3b5c', '#d9a441', '#efe3c8', '#4a2a22'], ['#7a2430', '#c8642c', '#2d4a3e', '#eadcc0', '#2a1d1a'], ['#b2452c', '#334a6b', '#e2c27a', '#f1e8d6', '#5a3326']];
    const [bg, a, b, l, d] = pals[seed % pals.length];
    g.fillStyle = bg; g.fillRect(0, 0, 256, 512);
    for (const [y, col] of [[0, d], [14, b], [22, l], [30, a]] as const) { g.fillStyle = col; g.fillRect(0, y, 256, 8); g.fillRect(0, 512 - y - 8, 256, 8); }
    for (let x = 0; x < 256; x += 16) { g.fillStyle = l; g.beginPath(); g.moveTo(x, 46); g.lineTo(x + 8, 38); g.lineTo(x + 16, 46); g.lineTo(x + 8, 54); g.fill(); }
    const diamond = (cx: number, cy: number, w: number, h: number, col: string) => { g.fillStyle = col; g.beginPath(); g.moveTo(cx, cy - h); g.lineTo(cx + w, cy); g.lineTo(cx, cy + h); g.lineTo(cx - w, cy); g.fill(); };
    for (const cy of [150, 256, 362]) {
      diamond(128, cy, 92, 52, d); diamond(128, cy, 78, 42, a); diamond(128, cy, 58, 30, l); diamond(128, cy, 38, 18, b); diamond(128, cy, 16, 8, d);
      for (const s of [-1, 1]) { g.fillStyle = l; g.fillRect(128 + s * 100 - 4, cy - 4, 8, 8); g.fillRect(128 + s * 108 - 2, cy - 14, 4, 28); }
    }
    for (let i = 0; i < 6000; i++) { g.fillStyle = r() < 0.5 ? 'rgba(0,0,0,.06)' : 'rgba(255,255,255,.05)'; g.fillRect(r() * 256, r() * 512, 2, 1); }   // dokuma
    return done(c);
  });
}

/** Kırmızı tişört, göğsünde "İSTANBUL" (saydam zemin) */
export function tshirtTexture() {
  return memo('tshirt', () => {
    const [c, g] = cv(256, 288);
    const p = new Path2D('M78 14 L104 6 Q128 26 152 6 L178 14 L246 54 L222 108 L194 92 L194 280 L62 280 L62 92 L34 108 L10 54 Z');
    g.fillStyle = '#b8201e'; g.fill(p);
    g.save(); g.clip(p); const gr = g.createLinearGradient(0, 0, 256, 0); gr.addColorStop(0, 'rgba(0,0,0,.25)'); gr.addColorStop(0.5, 'rgba(255,255,255,.06)'); gr.addColorStop(1, 'rgba(0,0,0,.25)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 288); g.restore();
    g.fillStyle = '#f4efe6'; g.font = '700 30px system-ui, sans-serif'; g.textAlign = 'center'; g.fillText('İSTANBUL', 128, 150);
    g.strokeStyle = '#f4efe6'; g.lineWidth = 3; g.beginPath(); g.moveTo(98, 182); g.lineTo(158, 182); g.stroke();
    g.fillRect(122, 188, 12, 34); g.beginPath(); g.moveTo(118, 190); g.lineTo(128, 170); g.lineTo(138, 190); g.fill();   // küçük kule
    return done(c);
  });
}

/** İznik tarzı çini (sarar): beyaz zemin, kobalt ve turkuaz şeritler, lale ve rozet, mercan kırmızısı noktalar */
export function iznikTexture(seed: number) {
  return memo(`iznik${seed}`, () => {
    const [c, g] = cv(512, 256), r = rng(seed * 13 + 5);
    g.fillStyle = '#f3efe6'; g.fillRect(0, 0, 512, 256);
    const blue = '#1f3f8f', turq = '#2a9a9a', red = '#b8322a', green = '#3d7a4a';
    g.fillStyle = blue; g.fillRect(0, 0, 512, 18); g.fillRect(0, 238, 512, 18); g.fillStyle = turq; g.fillRect(0, 22, 512, 6); g.fillRect(0, 228, 512, 6);
    for (let k = 0; k < 6; k++) {
      const x = 42 + k * 85;
      if ((k + seed) % 2) {   // lale
        g.strokeStyle = green; g.lineWidth = 4; g.beginPath(); g.moveTo(x, 210); g.quadraticCurveTo(x - 6, 160, x, 120); g.stroke();
        g.fillStyle = red; g.beginPath(); g.moveTo(x, 70); g.quadraticCurveTo(x + 26, 96, x + 12, 126); g.lineTo(x, 112); g.lineTo(x - 12, 126); g.quadraticCurveTo(x - 26, 96, x, 70); g.fill();
        g.fillStyle = green; g.beginPath(); g.ellipse(x + 16, 176, 20, 6, -0.7, 0, 6.3); g.fill();
      } else {               // rozet
        for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; g.fillStyle = i % 2 ? turq : blue; g.beginPath(); g.ellipse(x + Math.cos(a) * 26, 128 + Math.sin(a) * 26, 16, 8, a, 0, 6.3); g.fill(); }
        g.fillStyle = red; g.beginPath(); g.arc(x, 128, 11, 0, 6.3); g.fill();
      }
    }
    for (let i = 0; i < 40; i++) { g.fillStyle = r() < 0.5 ? red : blue; g.beginPath(); g.arc(r() * 512, 40 + r() * 180, 2 + r() * 2, 0, 6.3); g.fill(); }
    for (let i = 0; i < 2500; i++) { g.fillStyle = `rgba(80,60,40,${r() * 0.05})`; g.fillRect(r() * 512, r() * 256, 2, 2); }   // sır çatlağı / leke
    return done(c, true);
  });
}

/**
 * Sepya gravür (bakır baskı görünümü): taranmış gök, kıyı tepeleri, kubbe ve minareler, Galata Kulesi, yelkenliler.
 * kind: 'panorama' (asansör duvarı), 'kule' (kule öne çıkar), 'liman' (gemiler), 'hezarfen' (kanatlı adam, kule tepesinde).
 */
export function engravingTexture(seed: number, kind: 'panorama' | 'kule' | 'liman' | 'hezarfen', w = 512, h = 512) {
  return memo(`grav${seed}${kind}${w}x${h}`, () => {
    const [c, g] = cv(w, h), r = rng(seed * 7 + 3), sx = w / 1024, sy = h / 1056;
    g.save(); g.scale(sx, sy);
    g.fillStyle = '#ece3cf'; g.fillRect(0, 0, 1024, 1056);
    const ink = (a: number) => `rgba(52,40,28,${a})`;
    g.strokeStyle = ink(0.2); g.lineWidth = 1.4;
    for (let y = 0; y < 520; y += 6) { g.beginPath(); g.moveTo(0, y); g.lineTo(1024, y + (r() - 0.5) * 3); g.stroke(); }
    // bulut: taramasız boşluklar
    for (let k = 0; k < 4; k++) { g.fillStyle = '#ece3cf'; g.beginPath(); g.ellipse(r() * 1024, 80 + r() * 300, 120 + r() * 120, 26 + r() * 20, 0, 0, 6.3); g.fill(); }
    const ridge = (y0: number, amp: number, a: number) => { g.fillStyle = ink(a); g.beginPath(); g.moveTo(0, 1056); for (let x = 0; x <= 1024; x += 12) g.lineTo(x, y0 - Math.sin(x / 150 + seed) * amp - r() * 5); g.lineTo(1024, 1056); g.fill(); };
    ridge(560, 34, 0.16);
    const domes = kind === 'kule' || kind === 'hezarfen' ? 4 : 9;
    for (let k = 0; k < domes; k++) {
      const x = 50 + (k / domes) * 920 + r() * 40, d = 50 + r() * 80, y = 565 - r() * 30;
      g.fillStyle = ink(0.5); g.beginPath(); g.ellipse(x, y, d / 2, d / 2.5, 0, Math.PI, 0); g.fill(); g.fillRect(x - d / 2, y, d, 60);
      g.strokeStyle = ink(0.35); for (let i = 0; i < d; i += 5) { g.beginPath(); g.moveTo(x - d / 2 + i, y); g.lineTo(x - d / 2 + i, y + 60); g.stroke(); }
      if (r() < 0.85) { const mx = x + d / 2 + 14, mh = 150 + r() * 70; g.fillStyle = ink(0.6); g.fillRect(mx, y - mh, 7, mh + 60); g.beginPath(); g.moveTo(mx - 3, y - mh); g.lineTo(mx + 3.5, y - mh - 44); g.lineTo(mx + 10, y - mh); g.fill(); g.fillRect(mx - 4, y - mh * 0.6, 15, 4); }
    }
    // Galata Kulesi
    const big = kind === 'kule' || kind === 'hezarfen', tx = big ? 520 : 830, tw = big ? 120 : 56, th = big ? 520 : 290, base = big ? 700 : 640;
    g.fillStyle = ink(0.62); g.fillRect(tx - tw / 2, base - th, tw, th);
    g.strokeStyle = ink(0.4); for (let y = base - th; y < base; y += 7) { g.beginPath(); g.moveTo(tx - tw / 2, y); g.lineTo(tx + tw / 2, y); g.stroke(); }
    g.fillStyle = '#ece3cf'; for (let k = 0; k < 4; k++) g.fillRect(tx - tw / 2 + (k + 0.5) * tw / 4 - 3 * (tw / 56), base - th + 20 * (tw / 56), 6 * (tw / 56), 18 * (tw / 56));
    g.fillStyle = ink(0.75); g.beginPath(); g.moveTo(tx - tw / 2 - 8, base - th + 4); g.lineTo(tx, base - th - tw * 1.45); g.lineTo(tx + tw / 2 + 8, base - th + 4); g.fill();
    ridge(big ? 760 : 660, 16, 0.32);
    // su: yatay dalga taraması
    g.strokeStyle = ink(0.3); g.lineWidth = 1.6;
    for (let y = 700; y < 1056; y += 7) { g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= 1024; x += 48) g.lineTo(x, y + Math.sin(x / 36 + y) * 2.2); g.stroke(); }
    const ships = kind === 'liman' ? 9 : kind === 'panorama' ? 6 : 2;
    for (let k = 0; k < ships; k++) {
      const x = 60 + r() * 900, y = 780 + r() * 220, s = 0.7 + r() * 0.8;
      g.fillStyle = ink(0.75); g.beginPath(); g.moveTo(x - 55 * s, y); g.lineTo(x + 55 * s, y); g.lineTo(x + 36 * s, y + 18 * s); g.lineTo(x - 36 * s, y + 18 * s); g.fill();
      g.fillRect(x - 2, y - 110 * s, 4, 110 * s);
      g.fillStyle = ink(0.45); g.beginPath(); g.moveTo(x + 3, y - 104 * s); g.quadraticCurveTo(x + 52 * s, y - 60 * s, x + 50 * s, y - 14 * s); g.lineTo(x + 3, y - 14 * s); g.fill();
    }
    if (kind === 'hezarfen') {   // kule tepesinde kanat takmış adam
      const hx = tx, hy = base - th - tw * 1.45 - 6;
      g.fillStyle = ink(0.85); g.fillRect(hx - 6, hy - 46, 12, 40); g.beginPath(); g.arc(hx, hy - 54, 9, 0, 6.3); g.fill();
      for (const s of [-1, 1]) { g.fillStyle = ink(0.55); g.beginPath(); g.moveTo(hx, hy - 40); g.quadraticCurveTo(hx + s * 120, hy - 120, hx + s * 190, hy - 60); g.lineTo(hx + s * 160, hy - 40); g.lineTo(hx + s * 120, hy - 30); g.lineTo(hx, hy - 28); g.fill();
        g.strokeStyle = ink(0.5); for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(hx, hy - 36); g.lineTo(hx + s * (60 + i * 14), hy - 80 + i * 4); g.stroke(); } }
    }
    g.strokeStyle = ink(0.7); g.lineWidth = 10; g.strokeRect(14, 14, 996, 1028); g.lineWidth = 2; g.strokeRect(32, 32, 960, 992);
    g.restore();
    return done(c);
  });
}

/** Eski harita: Haliç, iki kıyı, kıyı kuleleri arasında kırmızı zincir hattı, yazılar */
export function halicMapTexture() {
  return memo('halic', () => {
    const [c, g] = cv(1024, 576), r = rng(41);
    g.fillStyle = '#e6d6b0'; g.fillRect(0, 0, 1024, 576);
    for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(120,90,50,${r() * 0.07})`; g.fillRect(r() * 1024, r() * 576, 2, 2); }
    g.fillStyle = '#9fb7b8';
    g.beginPath(); g.moveTo(0, 300); g.bezierCurveTo(250, 250, 430, 300, 600, 270); g.bezierCurveTo(760, 240, 860, 150, 1024, 120); g.lineTo(1024, 420); g.bezierCurveTo(860, 380, 760, 360, 600, 340); g.bezierCurveTo(430, 330, 250, 360, 0, 380); g.fill();
    g.fillRect(820, 0, 204, 576);   // Boğaz
    g.strokeStyle = 'rgba(70,90,95,.5)'; for (let k = 1; k < 5; k++) { g.beginPath(); g.moveTo(0, 300 + k * 14); g.bezierCurveTo(250, 252 + k * 18, 430, 300 + k * 8, 600, 272 + k * 13); g.stroke(); }
    g.strokeStyle = '#a2261f'; g.lineWidth = 5; g.setLineDash([10, 6]); g.beginPath(); g.moveTo(700, 232); g.quadraticCurveTo(735, 300, 720, 372); g.stroke(); g.setLineDash([]);
    for (const [x, y] of [[700, 226], [720, 378]]) { g.fillStyle = '#5a4630'; g.fillRect(x - 9, y - 9, 18, 18); }
    g.fillStyle = '#4b3a28'; g.font = 'italic 600 30px Georgia, serif';
    g.fillText('GALATA', 610, 170); g.fillText('KONSTANTİNİYYE', 360, 470); g.font = 'italic 24px Georgia, serif'; g.fillText('Haliç', 360, 318); g.fillText('Boğaz', 880, 520);
    g.fillStyle = '#6b5236'; g.fillRect(690, 120, 16, 40); g.beginPath(); g.moveTo(686, 122); g.lineTo(698, 98); g.lineTo(710, 122); g.fill();   // kule simgesi
    g.strokeStyle = '#6b5236'; g.lineWidth = 6; g.strokeRect(10, 10, 1004, 556);
    return done(c);
  });
}

/** Koyu mor müze panosu (4. kat fotoğraflarındaki gibi): beyaz başlık, açık metin */
export function darkPanelTexture(title: string, body: string) {
  return memo(`dark${title}`, () => {
    const [c, g] = cv(512, 704);
    g.fillStyle = '#3a2340'; g.fillRect(0, 0, 512, 704);
    g.fillStyle = '#c9a24a'; g.fillRect(40, 48, 70, 6);
    g.fillStyle = '#ffffff'; g.font = '700 38px Georgia, serif';
    const wrap = (text: string, x: number, y: number, maxW: number, lh: number) => { let line = ''; for (const w of text.split(' ')) { const t = line ? `${line} ${w}` : w; if (g.measureText(t).width > maxW && line) { g.fillText(line, x, y); y += lh; line = w; } else line = t; } if (line) g.fillText(line, x, y); return y + lh; };
    let y = wrap(title, 40, 112, 432, 44);
    g.fillStyle = 'rgba(255,255,255,.82)'; g.font = '22px system-ui, sans-serif'; y = wrap(body, 40, y + 16, 432, 31);
    g.fillStyle = 'rgba(255,255,255,.35)'; g.font = '18px system-ui, sans-serif'; g.fillText('Galata Kulesi · temsilî pano', 40, 668);
    return done(c);
  });
}
