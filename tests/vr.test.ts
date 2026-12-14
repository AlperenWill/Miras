/** VR sürümü normal oyunu bozmuyor ve ortak VR katmanını kullanıyor mu? */
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';

describe('Perge VR', () => {
  const vrHtml = readFileSync('public/perge-vr/index.html', 'utf8');
  const vrJs = readFileSync('public/perge-vr/game.js', 'utf8');
  const normalHtml = readFileSync('public/antalya-kayip-kayitlar/index.html', 'utf8');
  const normalJs = readFileSync('public/antalya-kayip-kayitlar/game.js', 'utf8');
  it('VR sayfası ortak modülü oyundan önce yükler', () => {
    expect(vrHtml.indexOf('../miras-vr/miras-vr.js')).toBeGreaterThan(-1);
    expect(vrHtml.indexOf('../miras-vr/miras-vr.js')).toBeLessThan(vrHtml.indexOf('game.js'));
  });
  it('VR döngüsü setAnimationLoop ile kurulur ve VR bağlanır', () => {
    expect(vrJs).toContain('renderer.setAnimationLoop(frame)');
    expect(vrJs).not.toContain('requestAnimationFrame(frame)');
    expect(vrJs).toContain('MirasVR.attach(');
  });
  it('normal Perge oyununa VR eklenmedi', () => {
    expect(normalHtml).not.toContain('miras-vr');
    expect(normalJs).not.toContain('MirasVR');
  });
});
