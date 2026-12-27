/** Yapay sesle okuma hiçbir oyunda yok; kartlarda "Dinle" düğmesi de yok. */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, it } from 'vitest';

it('oyunlarda sesli okuma yok', () => {
  const kok = join(process.cwd(), 'src'), dosyalar = (readdirSync(kok, { recursive: true }) as string[]).filter((f) => /\.tsx?$/.test(f) && !/\.test\./.test(f));
  expect(dosyalar.length).toBeGreaterThan(100);
  expect(dosyalar.filter((f) => /SpeechSynthesisUtterance|speechSynthesis\.speak|>\s*Dinle\s*</.test(readFileSync(join(kok, f), 'utf8')))).toEqual([]);
});
