import { describe, expect, it } from 'vitest';
import { parseSearch, slugify, toSearch } from '../src/state/urlSync';
import { REGION_OF_PROVINCE } from '../src/data/regions';

describe('harita adres eşlemesi', () => {
  it('Türkçe il adlarını sadeleştirir', () => {
    expect(slugify('Şanlıurfa')).toBe('sanliurfa');
    expect(slugify('İstanbul')).toBe('istanbul');
    expect(slugify('Çanakkale')).toBe('canakkale');
    expect(slugify('Iğdır')).toBe('igdir');
  });
  it('her il için gidiş-dönüş aynı ili verir', () => {
    for (const p of Object.keys(REGION_OF_PROVINCE)) {
      const s = toSearch({ level: 'province', region: REGION_OF_PROVINCE[p], province: p, site: null });
      expect(parseSearch(s)).toEqual({ region: REGION_OF_PROVINCE[p], province: p, site: null });
    }
  });
  it('bölge, il ve yer', () => {
    expect(toSearch({ level: 'country', region: null, province: null, site: null })).toBe('');
    expect(toSearch({ level: 'region', region: 'karadeniz', province: null, site: null })).toBe('?bolge=karadeniz');
    expect(parseSearch('?bolge=karadeniz&il=rize&yer=zil-kale')).toEqual({ region: 'karadeniz', province: 'Rize', site: 'zil-kale' });
    expect(parseSearch('?il=afyonkarahisar').province).toBe('Afyon');
    expect(parseSearch('?bolge=yok').region).toBeNull();
  });
});
