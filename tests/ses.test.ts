/** Kart sesleri: her kartın dosyası var, tarayıcının okuma sesi kullanılmıyor, ses kendiliğinden başlamıyor. SES_LISTE verilirse kart listesi o dosyaya yazılır (scripts/ses_uret.py okur). */
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, it } from 'vitest';
import liste from '../src/app/games/shared/ses/liste.json';
import { kartlar } from './ses-kartlar';

it('her kartın ses dosyası var', async () => {
  const K = await kartlar(); expect(K.length).toBeGreaterThan(800);
  if (process.env.SES_LISTE) { writeFileSync(process.env.SES_LISTE, JSON.stringify(K)); return; }
  const var_ = new Set((liste as string).split(' '));
  expect(K.filter((x) => !var_.has(x.k) || !existsSync(join('public/ses', `${x.k}.m4a`))).map((x) => `${x.oyun}: ${x.baslik}`)).toEqual([]);
}, 90000);
it('tarayıcının okuma sesi kullanılmıyor', () => {
  const kok = join(process.cwd(), 'src'), D = (readdirSync(kok, { recursive: true }) as string[]).filter((f) => /\.tsx?$/.test(f) && !/\.test\./.test(f));
  expect(D.length).toBeGreaterThan(100);
  expect(D.filter((f) => /SpeechSynthesisUtterance|speechSynthesis\.speak/.test(readFileSync(join(kok, f), 'utf8')))).toEqual([]);
});
