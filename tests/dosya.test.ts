import { gzipSync } from 'node:zlib';
import { describe, expect, it } from 'vitest';
import { ac, surumlu } from '../src/app/dosya';
import { gpuTier } from '../src/app/games/shared/hud/settings';

describe('oyun dosyaları', () => {
  it('adrese klasörün sürümü eklenir; bilinmeyen, dış ve sorgulu adresler değişmez', () => {
    const S = { 'yer/amasra': 'aa', nemrut: 'bb' };
    expect(surumlu('/yer/amasra/ev.glb', S)).toBe('/yer/amasra/ev.glb?v=aa');
    expect(surumlu('https://a.b/nemrut/x.webp', S, 'https://a.b')).toBe('https://a.b/nemrut/x.webp?v=bb');
    for (const a of ['/yer/amasya/ev.glb', '/nemrut/x.webp?v=1', 'https://c.d/nemrut/x.webp', '//c.d/nemrut/x.webp', 'blob:https://a.b/nemrut/1', 'data:image/png;base64,/nemrut/']) expect(surumlu(a, S, 'https://a.b')).toBe(a);
  });
  it('.gz yanıtı bir kez açılır; tarayıcının açtığı ya da kendisi gzip olan içerik bozulmaz', async () => {
    const ham = gzipSync('nav'), oku = async (r: Response) => Buffer.from(await (await ac(r)).arrayBuffer());
    expect(await oku(new Response(gzipSync(ham)))).toEqual(ham);
    expect(await oku(new Response(ham, { headers: { 'content-encoding': 'gzip' } }))).toEqual(ham);
    expect((await oku(new Response('düz'))).toString()).toBe('düz');
  });
});
describe('ekran kartına göre kalite', () => {
  const K: Record<string, string[]> = {
    low: ['ANGLE (Intel, Intel(R) UHD Graphics 620 (0x00005917) Direct3D11 vs_5_0 ps_5_0, D3D11)', 'ANGLE (Intel, Intel(R) HD Graphics 4000 (0x00000166) Direct3D11)', 'Intel(R) HD Graphics, or similar', 'ANGLE (NVIDIA, NVIDIA GeForce GT 730 Direct3D11)', 'ANGLE (NVIDIA, NVIDIA GeForce MX250 Direct3D11)', 'ANGLE (AMD, AMD Radeon HD 7500M/7600M Series Direct3D11)', 'ANGLE (AMD, AMD Radeon R5 Graphics Direct3D11)', 'ANGLE (AMD, AMD Radeon(TM) Vega 3 Graphics Direct3D11)', 'ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero)), SwiftShader driver)', 'ANGLE (Microsoft, Microsoft Basic Render Driver Direct3D11)', 'Adreno (TM) 506'],
    medium: ['ANGLE (Intel, Intel(R) Iris(R) Xe Graphics (0x00009A49) Direct3D11)', 'ANGLE (Intel, Intel(R) UHD Graphics 770 (0x00004680) Direct3D11)', 'ANGLE (AMD, AMD Radeon(TM) Graphics (0x00001638) Direct3D11)', 'ANGLE (AMD, AMD Radeon(TM) Vega 8 Graphics (0x000015D8) Direct3D11)', 'ANGLE (AMD, AMD Radeon 780M Graphics Direct3D11)', 'ANGLE (NVIDIA, NVIDIA GeForce GTX 760 Direct3D11)', 'ANGLE (NVIDIA, NVIDIA GeForce GTX 960M Direct3D11)'],
    high: ['ANGLE (NVIDIA, NVIDIA GeForce RTX 3060 Laptop GPU (0x00002560) Direct3D11)', 'ANGLE (NVIDIA, NVIDIA GeForce GTX 1650 Direct3D11)', 'ANGLE (AMD, AMD Radeon RX 6600 Direct3D11)', 'ANGLE (Intel, Intel(R) Arc(TM) A770 Graphics Direct3D11)', 'ANGLE (Apple, ANGLE Metal Renderer: Apple M1, Unspecified Version)', 'Apple GPU', 'Adreno (TM) 740', 'Mali-G78'],
  };
  for (const [t, L] of Object.entries(K)) it(t, () => { for (const ad of L) expect(gpuTier(ad), ad).toBe(t); });
});
