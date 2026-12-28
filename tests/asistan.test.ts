import { describe, expect, it, vi } from 'vitest';
import { askAssistant, localAnswer, vikipedi } from '../src/app/lib/assistant';
import { CITIES } from '../src/app/data';
import { IL_BILGI } from '../src/app/data/iller';

/** Soru → yanıtta geçmesi gereken söz */
const SORULAR: [string, string][] = [
  ['Türkiye’nin nüfusu kaç?', '86.092.168'], ['tr nüfusu', '86.092.168'], ['ülkemizde kaç kişi yaşıyor', '86.092.168'], ['nüfus', '86.092.168'],
  ['Türkiye nüfus yoğunluğu', '112 kişi'], ['Türkiye’de kaç kadın var?', '43.032.734'], ['erkek nüfusu kaç', '43.059.434'], ['ortanca yaş kaç', '34,9'],
  ['yaşlı nüfus oranı', '%11,1'], ['Türkiye’de kaç yabancı yaşıyor', '1.519.515'], ['nüfus artış hızı', 'binde 5'], ['en kalabalık şehir', 'İstanbul'],
  ['nüfusu en az olan il', 'Bayburt'], ['en kalabalık ilçe hangisi', 'Esenyurt'], ['en büyük şehir hangisi', 'İstanbul'],
  ['Ankara’nın nüfusu kaç', '5.910.320'], ['rize nüfus', IL_BILGI[53][0].toLocaleString('tr-TR')], ['İstanbul’da kaç kişi yaşıyor?', '15.754.053'], ['Bayburt nüfusu', '81. sıra'],
  ['Konya’nın yüzölçümü kaç', 'km²'], ['İzmir’in kaç ilçesi var', '30 ilçe'], ['Trabzon plaka kodu', '61'], ['34 plaka neresi', 'İstanbul'], ['53 plaka', 'Rize'],
  ['Ankara telefon kodu', '312'], ['Erzurum’un rakımı kaç', 'metre'], ['Kars hangi bölgede', 'Doğu Anadolu'], ['Rize nerede', 'Karadeniz'],
  ['Ege Bölgesi’nde hangi iller var', 'İzmir'], ['Güneydoğu Anadolu bölgesi illeri', 'Şanlıurfa'], ['Doğu Anadolu bölgesindeki iller', 'Kars'], ['Karadeniz bölgesi illeri', 'Rize'],
  ['Türkiye’nin başkenti neresi?', 'Ankara'], ['Hititlerin başkenti', 'Hattuşa'], ['Osmanlı’nın ilk başkenti neresi', 'Bursa'], ['cumhurbaşkanı kim', 'Erdoğan'], ['ilk cumhurbaşkanı kim', 'Atatürk'],
  ['Türkiye’nin cumhurbaşkanları', 'Korutürk'], ['Türkiye ne ile yönetilir', 'cumhuriyet'], ['kaç milletvekili var', '600'], ['TBMM ne zaman açıldı', '1920'], ['23 Nisan nedir', '1920'],
  ['para birimi ne', 'lira'], ['Türkiye’nin resmi dili nedir', 'Türkçe'], ['Türk bayrağı', '1936'], ['İstiklal Marşı’nı kim yazdı', 'Mehmet Âkif'], ['telefon kodu nedir', '+90'],
  ['Türkiye NATO’ya ne zaman girdi', '1952'], ['Türkiye AB üyesi mi avrupa birliği', 'aday'], ['ambulans numarası', '112'], ['anayasa', '1982'],
  ['Cumhuriyet ne zaman ilan edildi', '29 Ekim 1923'], ['Türkiye ne zaman kuruldu', '1923'], ['Türkiye’yi kim kurdu', 'Atatürk'], ['Atatürk ne zaman doğdu', '1881'], ['Atatürk nerede öldü', 'Dolmabahçe'],
  ['Atatürk’ün annesinin adı', 'Zübeyde'], ['Atatürk kimdir', 'Selanik'], ['Atatürk ilkeleri', 'laiklik'], ['harf devrimi', '1928'], ['kadınlara seçme hakkı', '1934'],
  ['19 Mayıs nedir', '1919'], ['30 Ağustos', '1922'], ['Kurtuluş Savaşı ne zaman oldu', '1919'], ['Çanakkale Savaşı', '1915'], ['Lozan Antlaşması', '1923'], ['resmi tatiller', '1 Mayıs'],
  ['Türkiye’nin en yüksek dağı', '5.137'], ['Ağrı Dağı kaç metre', '5.137'], ['en uzun nehir', 'Kızılırmak'], ['Fırat nereden doğar', 'Basra'], ['en büyük göl', 'Van Gölü'], ['Van Gölü', '3.713'], ['Tuz Gölü', '1.500'],
  ['en büyük ada', 'Gökçeada'], ['Türkiye’nin yüzölçümü', '783.562'], ['Türkiye kaç km2', '783.562'], ['komşu ülkeler', 'Gürcistan'], ['Türkiye’nin kaç komşusu var', '8 komşu'],
  ['Türkiye hangi kıtada', 'Asya'], ['kaç bölge var', '7 coğrafi'], ['Türkiye’de kaç il var', '81'], ['Türkiye’de kaç şehir var?', '81'], ['kaç ilçe var', '973'], ['hangi denizler var', 'Marmara'], ['boğazlar hangileri', 'Çanakkale'],
  ['iklim nasıl', 'Karadeniz iklimi'], ['6 Şubat depremi', '53.537'], ['Türkiye’de en yüksek sıcaklık', '49,5'], ['ilk milli park', 'Yozgat'], ['Türkiye nerede', 'Avrupa'], ['Anadolu nedir', 'yarımada'],
  ['en eski tapınak', 'Göbeklitepe'], ['parayı kim buldu', 'Lidya'], ['Kadeş Antlaşması', '1259'], ['Hititler kimdir', 'Hattuşa'], ['Urartular', 'Tuşpa'], ['Frigler', 'Gordion'], ['Truva atı', 'Homeros'],
  ['Malazgirt Savaşı ne zaman', '1071'], ['İstanbul’u kim fethetti', '1453'], ['İstanbul ne zaman fethedildi', '1453'], ['Fatih Sultan Mehmet kimdir', '1432'], ['Osmanlı ne zaman kuruldu', '1299'], ['kaç padişah var', '36'],
  ['Mimar Sinan kimdir', '300'], ['Mevlana kimdir', 'Mesnevî'], ['Nasreddin Hoca', 'Akşehir'], ['Piri Reis', '1513'], ['Nobel alan Türkler', 'Aziz Sancar'], ['uzaya çıkan ilk Türk', 'Gezeravcı'],
  ['UNESCO alanları', '22 alan'], ['somut olmayan miras', '36 unsur'], ['Türk mutfağı', 'baklava'], ['çay nerede yetişir', 'Rize'], ['Van kedisi', 'beyaz'], ['Kırkpınar', 'Edirne'],
  ['en uzun köprü', '2.023'], ['Marmaray', '2013'], ['en büyük havalimanı', 'İstanbul Havalimanı'], ['Türkiye’ye kaç turist geldi', '63.917.057'],
  ['İzmir ne zaman kurtuldu', '9 Eylül'], ['Trabzon ne zaman fethedildi', '1461'], ['Erzincan depremi', '1939'], ['Karadeniz', 'kuzeyinde'], ['Suriye sınırı', 'Suriye'], ['İstanbul’da kaç köprü var', 'üç köprü'], ['Mardin kaç metre', 'rakım'], ['İstanbul havalimanı', '2018'],
  ['bu siteyi kim yaptı', 'Lisesi'], ['kaç oyun var', '3 boyutlu'], ['VR var mı', 'VR'], ['sen kimsin', 'Keşif Asistanı'], ['teşekkürler', 'Rica'],
];

describe('Keşif Asistanı: Türkiye soruları', () => {
  it.each(SORULAR)('%s', (soru, beklenen) => { expect(localAnswer(soru).text).toContain(beklenen); });

  it('81 ilin her birinin nüfusunu ve yüzölçümünü söyler, toplam TÜİK toplamına eşittir', () => {
    for (const c of CITIES) {
      expect(localAnswer(`${c.name} nüfusu kaç`).text, c.name).toContain(IL_BILGI[c.plate][0].toLocaleString('tr-TR'));
      expect(localAnswer(`${c.name} yüzölçümü`).text, c.name).toContain(IL_BILGI[c.plate][1].toLocaleString('tr-TR'));
      expect(localAnswer(`${String(c.plate).padStart(2, '0')} plaka`).text, c.name).toContain(c.name);
      expect(localAnswer(c.name).text, c.name).toMatch(new RegExp(`^${c.name} \\(`));
    }
    expect(Object.values(IL_BILGI).reduce((t, x) => t + x[0], 0)).toBe(86_092_168);
    expect(Object.values(IL_BILGI).reduce((t, x) => t + x[2], 0)).toBe(973);
  });
});

describe('Keşif Asistanı: yanlış yanıt vermez', () => {
  it('başka ülke ya da dünya sorusuna Türkiye’nin bilgisini vermez', () => {
    for (const q of ['Fransa’nın başkenti neresi', 'Almanya’nın nüfusu kaç', 'İran nüfusu', 'dünyanın en yüksek dağı', 'dünya nüfusu', 'Japonya para birimi', 'Amerika cumhurbaşkanı kim', 'anatomi nedir', 'uzayan yollar', 'matematik ödevi', 'saat kaç'])
      expect(localAnswer(q).text, q).toContain('Bunu bilmiyorum');
  });
  it('il sorusuna ülke bilgisini vermez', () => {
    expect(localAnswer('Adana’nın en yüksek dağı').text).toMatch(/^Adana \(/);
    expect(localAnswer('Rize havalimanı').text).toMatch(/^Rize \(/);
  });
});

describe('Keşif Asistanı: Vikipedi', () => {
  const sayfalar = (...p: [string, string][]) => vi.fn(async () => new Response(JSON.stringify({ query: { pages: Object.fromEntries(p.map(([title, extract], i) => [i, { title, index: i + 1, extract }])) } }))) as unknown as typeof fetch;

  it('başlığı soruda geçen maddeyi kaynağıyla verir', async () => {
    const c = await vikipedi('Barış Manço kimdir?', sayfalar(['Barış Akarsu', 'Türk şarkıcı.'], ['Barış Manço', 'Türk sanatçı ve besteci.']));
    expect(c?.text).toContain('Türk sanatçı ve besteci.');
    expect(c?.links?.[0].to).toBe('https://tr.wikipedia.org/wiki/Bar%C4%B1%C5%9F_Man%C3%A7o');
  });
  it('ilgisiz maddeyi ve bağlantı hatasını yanıt diye sunmaz', async () => {
    expect(await vikipedi('hava nasıl', sayfalar(['Hava Kuvvetleri', 'Türk ordusu.']))).toBeNull();
    expect(await vikipedi('elma nedir', sayfalar(['Elma', 'Gülgillerden bir meyve.']))).toBeNull();
    expect(await vikipedi('Barış Manço', (async () => { throw new Error('ağ yok'); }) as unknown as typeof fetch)).toBeNull();
  });
  it('bildiği soruda Vikipedi’ye gitmez', async () => {
    const f = vi.spyOn(globalThis, 'fetch');
    await askAssistant([{ role: 'user', text: 'Türkiye’nin nüfusu kaç?' }]);
    expect(f).not.toHaveBeenCalled(); f.mockRestore();
  });
});
