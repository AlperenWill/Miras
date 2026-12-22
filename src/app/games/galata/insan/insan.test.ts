import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { Vector3 } from 'three';
import { KARE, KEMIK_SAYISI, KLIPLER, adimBoyu, iskelet, kemikDokusu, yuruyus } from './hareket';
import { PARCA, parseInsan } from './model';
import { TIPLER, kalabalik, konum } from './plan';

const D = join(process.cwd(), 'public/galata-kulesi/insan');
const oku = (i: number) => { const b = readFileSync(join(D, `k${i}.bin`)); return parseInsan(b.buffer.slice(b.byteOffset, b.byteOffset + b.length) as ArrayBuffer); };
const I = TIPLER.map((_, i) => oku(i)), kisiler = kalabalik(), p = () => ({ x: 0, z: 0, yaw: 0, yol: 0 });

describe('insan modelleri', () => {
  it('on iki gövdenin modeli ve dokusu var; dizinler, kemikler ve üçgen bütçesi doğru', () => {
    I.forEach((m, i) => {
      expect(existsSync(join(D, `k${i}.webp`))).toBe(true); expect(m.kemik).toHaveLength(KEMIK_SAYISI); expect(m.duzey).toHaveLength(3);
      m.duzey.forEach((L, d) => {
        const n = L.pos.length / 4; expect(Math.max(...L.index)).toBeLessThan(n); expect(Math.max(...L.kemik)).toBeLessThan(KEMIK_SAYISI); expect(L.index.length / 3).toBeLessThan([9000, 2100, 700][d]);
        for (let v = 0; v < n; v += 7) { const t = L.agirlik[v * 4] + L.agirlik[v * 4 + 1] + L.agirlik[v * 4 + 2] + L.agirlik[v * 4 + 3]; expect(Math.abs(t - 255)).toBeLessThan(4); }
        for (const k of [PARCA.ten, PARCA.ust, PARCA.alt, PARCA.ayak]) expect(L.nor.some((x, j) => j % 4 === 3 && x === k)).toBe(true);
      });
    });
  });
  it('kemik dokusu sonlu sayılardan oluşur', () => { let n = 0, bozuk = 0; kemikDokusu(I[0].kemik, (_i, v) => { n++; if (!Number.isFinite(v)) bozuk++; }); expect(bozuk).toBe(0); expect(n).toBe(KLIPLER.length * KARE * KEMIK_SAYISI * 12); });
});

describe('hareket', () => {
  it('yürürken basan ayak yerde kaymaz ve gömülmez', () => {
    for (const m of I) for (const k of KLIPLER.filter(yuruyus)) {
      const adim = adimBoyu(m.kemik, k); expect(adim).toBeGreaterThan(0.5); expect(adim).toBeLessThan(1.9);
      const z = (t: number) => iskelet(m.kemik, k, t).p[17].z + t * adim, L = [0.14, 0.2, 0.25, 0.3, 0.36].map(z); expect(Math.max(...L) - Math.min(...L)).toBeLessThan(0.08);
      for (let f = 0; f < 1; f += 0.05) { const y = Math.min(...[17, 18].map((b) => iskelet(m.kemik, k, f).p[b].y)); expect(y).toBeGreaterThan(0.02); expect(y).toBeLessThan(0.22); }
    }
  });
  it('telefon yüzün önünde, ekranı göze bakar; kol uzamaz, dirsek aşağıda ve bilek kırılmaz', () => {
    for (const m of I) for (const k of ['foto', 'telefon', 'yuruTelefon'] as const) for (const t of [0, 0.3, 0.7]) {
      const s = iskelet(m.kemik, k, t, m.tel), [c, u, n] = m.tel.map((v) => new Vector3(v[0], v[1], v[2]).applyQuaternion(s.q[12])), tel = c.clone().add(s.p[12]), goz = new Vector3(0, 0.085, 0.1).applyQuaternion(s.q[4]).add(s.p[4]);
      const d = goz.clone().sub(tel); expect(d.length()).toBeGreaterThan(0.2); expect(d.length()).toBeLessThan(0.36); expect(d.normalize().dot(n)).toBeGreaterThan(0.98); expect(Math.abs(u.x)).toBeLessThan(0.15); expect(Math.abs(tel.x - goz.x)).toBeLessThan(0.06);
      expect(s.p[10].y).toBeLessThan(s.p[8].y + (k === 'foto' ? 0.1 : -0.05)); expect(s.p[10].distanceTo(s.p[12])).toBeCloseTo(new Vector3(...(m.kemik[10] as [number, number, number])).distanceTo(new Vector3(...(m.kemik[12] as [number, number, number]))), 3);
      const dirsek = s.p[10].clone().sub(s.p[8]).angleTo(s.p[12].clone().sub(s.p[10])); expect(dirsek).toBeGreaterThan(0.3); const r = new Vector3(...(m.kemik[12] as [number, number, number])).sub(new Vector3(...(m.kemik[10] as [number, number, number]))); expect(r.clone().applyQuaternion(s.q[12]).angleTo(r.clone().applyQuaternion(s.q[10])), `${k} bilek`).toBeLessThan(1.1);
    }
  });
  it('klipler başa sararken sıçramaz', () => { for (const k of KLIPLER) { const a = iskelet(I[0].kemik, k, 0), b = iskelet(I[0].kemik, k, 0.9999); a.p.forEach((v: Vector3, i) => expect(v.distanceTo(b.p[i])).toBeLessThan(0.01)); } });
});

describe('kalabalık', () => {
  it('kalabalık, çeşitli ve yinelenebilir', () => {
    expect(kisiler.length).toBeGreaterThan(90); expect(new Set(kisiler.map((k) => k.tip)).size).toBe(TIPLER.length); expect(kalabalik()).toEqual(kisiler);
    const gor = kisiler.map((k) => `${k.tip}|${k.renk.slice(1).join()}`); expect(new Set(gor).size).toBe(gor.length);
  });
  it('duranlar iç içe geçmez, oturanlar uzun etekli değildir', () => {
    const s = kisiler.filter((k) => !k.yol && !k.rho); for (let i = 0; i < s.length; i++) for (let j = 0; j < i; j++) expect(Math.hypot(s[i].x - s[j].x, s[i].z - s[j].z)).toBeGreaterThan(0.55);
    for (const k of kisiler) if (k.klip.startsWith('otur')) expect(TIPLER[k.tip].uzun || TIPLER[k.tip].cocuk).toBeFalsy();
  });
  it('yürüyenler ışınlanmaz', () => { for (const k of kisiler) if (yuruyus(k.klip)) for (let t = 0, a = konum(k, 0, p()); t < 240; t += 0.1) { const b = konum(k, t + 0.1, p()); expect(Math.hypot(a.x - b.x, a.z - b.z)).toBeLessThan(0.35); a = b; } });
});

it('Galata oyununda sesli anlatım yok', () => { const g = join(process.cwd(), 'src/app/games/galata'); for (const f of readdirSync(g)) if (/\.tsx?$/.test(f)) expect(readFileSync(join(g, f), 'utf8')).not.toMatch(/speakTr|speechSynthesis|SpeechSynthesis/); });
