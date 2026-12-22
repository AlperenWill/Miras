/** Oynanabilir yerler listesi (haritanın tek kaynağı) tutarlı mı? */
import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { PLAYABLES } from '../src/data/playables';
import { REGION_OF_PROVINCE } from '../src/data/regions';
import marmara from '../src/data/heritage/marmara';
import ege from '../src/data/heritage/ege';
import akdeniz from '../src/data/heritage/akdeniz';
import icanadolu from '../src/data/heritage/icanadolu';
import karadeniz from '../src/data/heritage/karadeniz';
import doguanadolu from '../src/data/heritage/doguanadolu';
import guneydogu from '../src/data/heritage/guneydogu';

const sites = new Map([marmara, ege, akdeniz, icanadolu, karadeniz, doguanadolu, guneydogu].flat().map((s) => [s.id, s]));
const app = readFileSync('src/app/App.tsx', 'utf8');
const yerler = new Set([...readFileSync('src/app/pages/YerPage.tsx', 'utf8').matchAll(/^ {2}'([a-z-]+)': oyun\(/gm)].map((m) => `oyun/${m[1]}`));   // ortak "yer" motorunun oyunları

describe('oynanabilir yerler', () => {
  it('her kayıt miras verisindeki bir noktaya bağlı; il ve konum tutuyor; kimlikler tekil', () => {
    expect(new Set(PLAYABLES.map((p) => p.id)).size).toBe(PLAYABLES.length);
    for (const p of PLAYABLES) {
      const s = sites.get(p.id) ?? (p.vrOnly ? sites.get(p.id.replace(/-vr$/, '')) : undefined); expect(s, p.id).toBeDefined();   // VR sürümü ana oyunun noktasına bağlı
      expect(s!.province, p.id).toBe(p.province); expect(REGION_OF_PROVINCE[p.province], p.id).toBeDefined();
      expect(Math.abs(s!.coord[0] - p.coord[0]) + Math.abs(s!.coord[1] - p.coord[1]), p.id).toBeLessThan(0.01);
    }
  });
  it('her oyunun açılacağı yer gerçekten var (uygulama rotası ya da public/ dosyası)', () => {
    for (const p of PLAYABLES) {
      if (p.kind === 'static') expect(existsSync(`public/${p.path.split('?')[0]}`), p.path).toBe(true);   // ?mekan= gibi parametreler dosya yolu değildir
      else if (p.path.startsWith('anit/')) expect(app).toContain('path="anit/:id"');
      else if (!yerler.has(p.path.split('?')[0])) expect(app, p.path).toContain(`path="${p.path.split('?')[0]}"`);
    }
  });
});
