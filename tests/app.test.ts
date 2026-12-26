import { describe, expect, it } from 'vitest';
import { CITIES, SITES } from '../src/app/data';
import { localAnswer } from '../src/app/lib/assistant';
import { NORMAL_PLAYABLES } from '../src/data/playables';

const EXPECTED = 'Adana, Adıyaman, Afyonkarahisar, Ağrı, Amasya, Ankara, Antalya, Artvin, Aydın, Balıkesir, Bartın, Batman, Bayburt, Bilecik, Bingöl, Bitlis, Bolu, Burdur, Bursa, Çanakkale, Çankırı, Çorum, Denizli, Diyarbakır, Düzce, Edirne, Elazığ, Erzincan, Erzurum, Eskişehir, Gaziantep, Giresun, Gümüşhane, Hakkâri, Hatay, Iğdır, Isparta, İstanbul, İzmir, Kahramanmaraş, Karabük, Karaman, Kars, Kastamonu, Kayseri, Kırıkkale, Kırklareli, Kırşehir, Kilis, Kocaeli, Konya, Kütahya, Malatya, Manisa, Mardin, Mersin, Muğla, Muş, Nevşehir, Niğde, Ordu, Osmaniye, Rize, Sakarya, Samsun, Şanlıurfa, Siirt, Sinop, Sivas, Şırnak, Tekirdağ, Tokat, Trabzon, Tunceli, Uşak, Van, Yalova, Yozgat, Zonguldak, Aksaray, Ardahan'.split(', ');

describe('uygulama verisi (turkiye.json)', () => {
  it('istenen 81 ilin tamamı, tekrarsız ve alfabetik', () => {
    const names = CITIES.map((c) => c.name);
    expect(new Set(names).size).toBe(81);
    expect([...names].sort()).toEqual([...EXPECTED].sort());
    expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b, 'tr')));
  });
  it('her ilde en az bir tarihi nokta ve geçerli işaretçi konumu var', () => {
    for (const c of CITIES) {
      expect(c.sites.length, c.name).toBeGreaterThan(0);
      expect(c.center[0]).toBeGreaterThan(25); expect(c.center[0]).toBeLessThan(45);
      expect(c.center[1]).toBeGreaterThan(35.5); expect(c.center[1]).toBeLessThan(42.5);
    }
  });
  it('istenen örnek tarihi noktalar mevcut', () => {
    const names = new Set(SITES.map((s) => s.name));
    for (const n of ['Ayasofya', 'Kız Kulesi', 'Galata Kulesi', 'Topkapı Sarayı', 'Yerebatan Sarnıcı', 'Anıtkabir', 'Ankara Kalesi', 'Augustus Tapınağı',
      'Efes Antik Kenti', 'İzmir Saat Kulesi', 'Bergama (Pergamon)', 'İzmir Agorası', 'Göbeklitepe', 'Halfeti', 'Aspendos Tiyatrosu', 'Hadrian Kapısı',
      'Perge Antik Kenti', 'Termessos', 'Zilkale', 'Rize Kalesi', 'Şenyuva Köprüsü']) expect(names.has(n), n).toBe(true);
    expect([...names].some((n) => n.startsWith('Balıklıgöl'))).toBe(true);
  });
});

describe('Keşif Asistanı (yerel bilgi tabanı)', () => {
  it('tarihi yer ve şehir sorularını tanır', () => {
    expect(localAnswer('Efes hakkında bilgi').text).toContain('İzmir');
    expect(localAnswer('Kars’ta ne görülür?').text).toContain('Ani');
    expect(localAnswer('vanilyalı dondurma').text).not.toContain('Van (65)');
  });
});

describe('Keşif Asistanı — il adı önceliği', () => {
  it('“Ankara” sorusu şehri anlatır, “Ankara Kalesi” sorusu kaleyi', () => {
    expect(localAnswer('Ankara').text.startsWith('Ankara (06)')).toBe(true);
    expect(localAnswer('Ankara Kalesi nedir').text.startsWith('Ankara Kalesi')).toBe(true);
  });
});

describe('Keşif Asistanı — yanlış eşleşme ve oyun bağlantısı', () => {
  it('nüfus sorusuna nüfusla yanıt verir, Türk kahvesiyle değil', () => {
    for (const q of ['Türkiye\'nin nüfusu kaç?', 'TÜRKİYE NÜFUSU', 'nüfus']) {
      expect(localAnswer(q).text, q).toContain('86.092.168'); expect(localAnswer(q).text, q).not.toContain('Kahve');
    }
    expect(localAnswer('Ankara’nın nüfusu kaç').text).toContain('TÜİK');
  });
  it('bilmediği soruda yer uydurmaz', () => {
    for (const q of ['Türkiye’nin başkenti neresi?', 'hava nasıl', 'Türk bayrağı', 'Anadolu nedir', 'ince bir çizgi', 'vanilyalı dondurma', 'daracık yol', 'bir şiir yaz']) expect(localAnswer(q).text, q).toContain('Bunu bilmiyorum');
    expect(localAnswer('Türk kahvesi').text).toContain('Türk Kahvesi');
  });
  it('ekli yer adlarını tanır ve oyuna götürür', () => {
    for (const [q, ad, yol] of [['Göbeklitepe’deki taşlar', 'Göbeklitepe', '/oyun/gobeklitepe'], ['Aizanoi’yi anlat', 'Aizanoi', '/oyun/aizanoi'], ['daraya nasıl gidilir', 'Dara Antik Kenti', '/oyun/dara'], ['Truva', 'Troya', '/oyun/troya'], ['Aydıntepe nedir?', 'Aydıntepe', '/oyun/aydintepe']]) {
      const a = localAnswer(q); expect(a.text.startsWith(ad), q).toBe(true); expect(a.links?.[0], q).toEqual({ label: 'Oyunu oyna', to: yol });
    }
  });
  it('haritadaki her oyunun yerini kendi adıyla anlatır', () => {
    const adlar = new Map(SITES.map((s) => [s.id, s.name]));
    for (const p of NORMAL_PLAYABLES) {
      expect(adlar.has(p.id), `${p.id}: npm run data çalıştırılmalı`).toBe(true);
      expect(localAnswer(adlar.get(p.id)!).text.startsWith(adlar.get(p.id)!), p.id).toBe(true);
    }
  });
});
