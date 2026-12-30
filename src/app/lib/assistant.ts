import { CITIES, SITES, norm } from '../data';
import { NORMAL_PLAYABLES, PLAYABLE_BY_ID, playableUrl } from '../../data/playables';
import { BILGI, TUIK } from '../data/bilgi';
import { IL_BILGI } from '../data/iller';
import { OKUL } from './okul';

export interface ChatMessage {
  role: 'user' | 'assistant';
  text: string;
  /** dis: uygulama rotası olmayan adres (bağımsız oyun klasörü ya da dış kaynak) */
  links?: { label: string; to: string; dis?: boolean }[];
}

/**
 * ENTEGRASYON NOKTASI
 * .env içinde VITE_ASSISTANT_API_URL tanımlanırsa sorular bu uca gönderilir:
 *   POST { messages: ChatMessage[] }  →  { reply: string }
 * (Örn. kendi sunucunuzda bir LLM API'sine köprü.) Tanımlı değilse ya da istek başarısız olursa
 * yerel bilgi tabanı (Türkiye bilgileri + 81 il + tarihi noktalar) ile yanıt verilir; orada da yoksa Vikipedi'ye bakılır.
 */
export async function askAssistant(history: ChatMessage[]): Promise<ChatMessage> {
  const url = import.meta.env.VITE_ASSISTANT_API_URL as string | undefined;
  if (url) {
    try {
      const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ messages: history }) });
      if (r.ok) { const j = await r.json(); if (typeof j.reply === 'string') return { role: 'assistant', text: j.reply }; }
    } catch { /* yerel yanıta düş */ }
  }
  const soru = history[history.length - 1]?.text ?? '';
  const yerel = localAnswer(soru);
  return yerel.text === BILMIYORUM ? (await vikipedi(soru)) ?? yerel : yerel;
}

const BILMIYORUM = 'Bunu bilmiyorum. Türkiye’nin nüfusu, coğrafyası, tarihi, illeri ve tarihi yerleri hakkında soru sorabilirsin. Örnek: “Türkiye’nin nüfusu kaç?”, “En yüksek dağ hangisi?”, “Rize’nin yüzölçümü”, “Göbeklitepe”.';

// Soruyu konuya indirger: "Barış Manço kimdir?" → "Barış Manço"
const SORU_SOZU = /(^|\s)(kim(dir|di|in)?|ne(dir|ydi|rede(dir)?|reli|den|yi|ye)?|nasıl|kaç|hangi(si)?|mi|mı|mu|mü|ne zaman|zaman|hakkında|bilgi|bilgisi|anlat|anlatır|söyle|ver|verir|misin|mısın|bana|lütfen|acaba|peki|ve|ile|bir|demek)(?=\s|$)/gi;
const konu = (q: string) => q.replace(/[?!.,;:“”"]/g, ' ').replace(SORU_SOZU, ' ').replace(SORU_SOZU, ' ').replace(/\s+/g, ' ').trim();

/** Son çare: Türkçe Vikipedi. Yalnızca başlığı soruda geçen ve Türkiye ile ilgili maddeyi verir; ilgisiz bir maddeyi yanıt diye sunmaz. */
export async function vikipedi(soru: string, getir: typeof fetch = fetch): Promise<ChatMessage | null> {
  const q = konu(soru);
  if (q.length < 3 || q.length > 80) return null;
  try {
    const u = `https://tr.wikipedia.org/w/api.php?action=query&format=json&origin=*&generator=search&gsrlimit=5&gsrsearch=${encodeURIComponent(q)}&prop=extracts|pageprops&ppprop=disambiguation&exintro=1&explaintext=1&exsentences=3&exlimit=5`;
    const r = await getir(u, { signal: AbortSignal.timeout(5000) });
    if (!r.ok) return null;
    const j = await r.json() as { query?: { pages?: Record<string, { title: string; index: number; extract?: string; pageprops?: object }> } };
    const t = norm(q);
    const p = Object.values(j.query?.pages ?? {}).sort((a, b) => a.index - b.index)
      .find((m) => m.extract && !m.pageprops && norm(m.title).replace(/\(.*?\)/g, '').trim().split(/\s+/).every((k) => kelime(k).test(t)) && /turk|osmanl|anadolu|istanbul|ankara|izmir|selcuk|bizans/.test(norm(m.extract)));
    if (!p) return null;
    return { role: 'assistant', text: `${p.title}\n${p.extract!.trim()}`, links: [{ label: 'Kaynak: Vikipedi', to: `https://tr.wikipedia.org/wiki/${encodeURIComponent(p.title.replace(/ /g, '_'))}`, dis: true }] };
  } catch { return null; }
}

// Kelimeden sonra gelebilen Türkçe ekler: "Kars'ta", "Göbeklitepe'deki" yakalanır; "vanilya" (Van) ya da "Türkiye" (Türk) yakalanmaz
const EK = "(?:l[ae]r)?(?:l[iu])?(?:[iu]|[ysn]?[aeiu]|n?[iu]n|n?[dt][ae](?:n|ki)?|y?l[ae]|[dt][iu]r)?";
const kelime = (k: string) => new RegExp(`(?:^|[^a-z])${k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}['’]?${EK}(?![a-z])`);

// Tek başına bir yeri anlatmayan ilk kelimeler: bu yerler en az ilk iki kelimeyle bulunur ("Türk Kahvesi", "Anadolu Medeniyetleri Müzesi")
const GENEL = new Set('antik tarihi buyuk sultan kral kucuk eski yeni kayip turk anadolu karadeniz ince mama dede cifte seytan meydan binbir mahmut kiz tas ataturk usak'.split(' '));

// Yaygın öteki adlar ve üç harfli olduğu için ilk kelimeden bulunamayanlar
const DIGER_AD: Record<string, string[]> = { 'troya': ['truva'], 'ani': ['ani'] };

// Arama anahtarları: tam ad, parantez öncesi ad ve ayırt edici ilk kelime. Uzun anahtar önce denenir.
const siteKeys = SITES.flatMap((s) => {
  const base = norm(s.name.replace(/\(.*?\)/g, '').trim());
  const first = base.split(/\s+/)[0];
  // İl adıyla başlayan yerler (ör. "Ankara Kalesi") yalnızca tam adla eşleşir; yoksa "Ankara" sorusu kaleye giderdi
  const ok = first.length >= 4 && !GENEL.has(first) && !CITIES.some((c) => norm(c.name) === first);
  const iki = base.split(/\s+/).slice(0, 2).join(' ');   // "Türk Kahvesi Kültürü" → "türk kahvesi"
  return [...new Set([base, iki, ...(ok ? [first] : []), ...(DIGER_AD[s.id] ?? [])])].map((k) => ({ s, k, re: kelime(k) }));
}).sort((a, b) => b.k.length - a.k.length);
const cityKeys = CITIES.map((c) => ({ c, re: kelime(norm(c.name)) }));

/** Yerin oyunu varsa doğrudan oyuna götürür */
const oyunLinki = (id: string) => {
  const p = PLAYABLE_BY_ID.get(id);
  return p ? [p.kind === 'route' ? { label: 'Oyunu oyna', to: `/${p.path}` } : { label: 'Oyunu oyna', to: playableUrl(p, import.meta.env.BASE_URL), dis: true }] : [];
};

const kaynakLinki = ([ad, adres]: [string, string]) => ({ label: `Kaynak: ${ad}`, to: adres, dis: true });
const ILLER = ['Kaynak: Vikipedi', 'https://tr.wikipedia.org/wiki/T%C3%BCrkiye%27nin_illeri'] as const;
const sayi = (n: number) => n.toLocaleString('tr-TR');
const HARITA = { label: 'Haritada keşfet', to: '/harita' };

/** İle ait sayı soruları: nüfus, yüzölçümü, ilçe sayısı, plaka, telefon kodu, rakım, bölge */
function ilSayisi(c: (typeof CITIES)[number], t: string): ChatMessage | null {
  const [nufus, km2, ilce, rakim, telefon] = IL_BILGI[c.plate];
  const iller = [{ label: ILLER[0], to: ILLER[1], dis: true }];
  const de = (text: string, links: ChatMessage['links'] = iller): ChatMessage => ({ role: 'assistant', text, links });
  if (/yogunlu|kilometrekareye/.test(t)) return de(`${c.name} ilinde kilometrekareye yaklaşık ${sayi(Math.round(nufus / km2))} kişi düşer (2025).`, [kaynakLinki(TUIK)]);
  if (/nufus|kac kisi|kac insan/.test(t)) {
    const sira = Object.values(IL_BILGI).filter((x) => x[0] > nufus).length + 1;
    return de(`${c.name} ilinin nüfusu 31 Aralık 2025 itibarıyla ${sayi(nufus)} kişidir. Nüfusta 81 il arasında ${sira}. sıradadır (TÜİK).`, [kaynakLinki(TUIK)]);
  }
  if (/yuz ?olcum|kac (km|kilometre)|ne kadar buyuk/.test(t)) return de(`${c.name} ilinin yüzölçümü ${sayi(km2)} km²’dir.`);
  if (/ilce/.test(t)) return de(`${c.name} ilinin ${ilce} ilçesi var.`);
  if (/plaka/.test(t)) return de(`${c.name} ilinin plaka kodu ${String(c.plate).padStart(2, '0')}’dir.`.replace(/’dir\.$/, '.'));
  if (/telefon|alan kodu/.test(t)) return de(`${c.name} ilinin telefon alan kodu ${telefon}.`);
  if (/rakim|yukseklig|kac metre|deniz seviyesi/.test(t)) return de(`${c.name} il merkezinin rakımı yaklaşık ${sayi(rakim)} metredir.`);
  if (/bolge|nerede( |$|\?)|neresinde/.test(t)) return de(`${c.name}, ${c.regionName} Bölgesi’ndedir.`, [HARITA]);
  return null;
}

/** "Ege Bölgesi'nde hangi iller var?" */
function bolgeIlleri(t: string): ChatMessage | null {
  if (!/bolge|iller/.test(t)) return null;
  // uzun ad önce: "Güneydoğu Anadolu" sorusu "Doğu Anadolu" sayılmasın
  const ad = [...new Set(CITIES.map((c) => c.regionName))].sort((a, b) => b.length - a.length).find((r) => t.includes(norm(r)));
  if (!ad) return null;
  const L = CITIES.filter((c) => c.regionName === ad);
  return { role: 'assistant', text: `${ad} Bölgesi’nde ${L.length} il var: ${L.map((c) => c.name).join(', ')}.`, links: [HARITA] };
}

const YER = NORMAL_PLAYABLES.length;
/** Siteyle ilgili sorular */
const SITE_BILGI: [RegExp, string, ChatMessage['links']?][] = [
  [/(site|proje|oyun|uygulama|harita|bunu|seni).*(kim|hangi okul)|(kim|hangi okul).*(site|proje|oyun|uygulama|harita)/, `Bu projeyi ${OKUL} yaptı.`, [{ label: 'Sıkça sorulan sorular', to: '/sss' }]],
  [/^(nereleri|nereyi|nereye|gezilecek|hangi yerleri).*/, `Haritadaki ${YER} yeri 3 boyutlu gezebilirsin. Bir şehir adı yazarsan oradaki tarihi yerleri söylerim.`, [HARITA]],
  [/kac (oyun|yer|mekan)|(oyun|yer) sayisi/, `Haritada 3 boyutlu gezebileceğin ${YER} yer var.`, [{ label: 'Haritayı aç', to: '/harita' }]],
  [/(sanal gerceklik|(^| )vr( |$|\?)|quest)/, 'Birçok yerin VR sürümü var. Gözlüğünün tarayıcısında haritayı aç ve VR modunu seç.', [{ label: 'Haritayı aç', to: '/harita' }]],
  [/ucret(li|siz)|parali|bedava/, 'Bütün oyunlar ücretsiz. İndirme de yok, tarayıcıda açılır.'],
  [/yorum|gorus/, 'Görüşünü Görüşler sayfasında yazabilirsin.', [{ label: 'Görüşler', to: '/gorus' }]],
  [/kayit ol|uye ol|giris yap/, 'Kayıt için yalnızca bir kullanıcı adı yeter; şifre ve e-posta istemiyoruz. Kayıt olmadan da gezebilirsin.', [{ label: 'Kayıt ol', to: '/giris' }]],
  [/(sen|adin|ismin) (kim|ne)|kimsin|robot musun|yapay zeka misin/, 'Ben Keşif Asistanı’yım. Türkiye hakkında hazırlanmış bilgileri anlatırım; bilmediğimde Vikipedi’ye bakarım.'],
  [/nasilsin/, 'İyiyim, teşekkür ederim! Türkiye hakkında ne öğrenmek istersin?'],
  [/tesekkur|sag ?ol|eyvallah/, 'Rica ederim! Başka bir sorun varsa yaz.'],
  [/gule gule|hosca ?kal|gorusuruz/, 'Hoşça kal, iyi gezmeler!'],
];

// Başka ülke ya da dünya sorusuna Türkiye'nin yanıtı verilmez ("Fransa'nın başkenti", "dünyanın en yüksek dağı")
const BASKA = new RegExp(`(^| )(${'fransa|almanya|ingiltere|italya|ispanya|portekiz|hollanda|belcika|isvicre|avusturya|yunanistan|bulgaristan|romanya|sirbistan|arnavutluk|bosna|macaristan|polonya|ukrayna|rusya|gurcistan|ermenistan|azerbaycan|iran|irak|suriye|lubnan|israil|filistin|urdun|misir|libya|cezayir|tunus|fas|arabistan|katar|kuveyt|yemen|afganistan|pakistan|hindistan|cin|japonya|kore|kazakistan|ozbekistan|turkmenistan|kirgizistan|amerika|abd|kanada|meksika|brezilya|arjantin|avustralya|isvec|norvec|danimarka|finlandiya|kibris|paris|londra|berlin|roma|atina|moskova'})['’]?${EK}(?![a-z])|dunya(nin|da)? .*en |dunya(nin)? (nufus|kac)`);
const BIZDEN = /turkiye|(^| )tr( |$)|sinir|komsu|osmanli|hitit|kades|lozan|savas|unesco|miras|kopru|bizans|dogu roma|piri reis/;

export function localAnswer(input: string): ChatMessage {
  const t = norm(input);

  const site = siteKeys.find(({ re }) => re.test(t))?.s;
  const city = cityKeys.find(({ re }) => re.test(t))?.c;

  const de = (text: string, links?: ChatMessage['links']): ChatMessage => ({ role: 'assistant', text, links });
  // Yalnızca yerin adı yazıldıysa ("Kız Kulesi nedir?") bilgi satırlarına takılmadan yer anlatılır
  const yalinYer = site && t.replace(/['’?!.]/g, ' ').replace(/ (nedir|nerede|hakkinda|bilgi|anlat|kimdir)(?= |$)/g, '').trim().startsWith(norm(site.name).replace(/['’]/g, ' '));

  if (!yalinYer && (BIZDEN.test(t) || !BASKA.test(t))) {
    const plaka = t.match(/(?:^|[^0-9])(\d{1,2})(?: numarali| nolu)? (?:plaka|hangi (?:il|sehir))|plaka(?:si|sı|kodu)? (\d{1,2})(?![0-9])/);
    const pc = plaka && CITIES.find((c) => c.plate === Number(plaka[1] ?? plaka[2]));
    if (pc) return de(`${String(pc.plate).padStart(2, '0')} plaka kodu ${pc.name} ilinindir.`, [HARITA]);
    // "Van Gölü", "Ağrı Dağı", "Van kedisi" gibi adlar ili sormaz
    if (city && !/ (gol|dag|kedi|keci|baraj|kopru|nehr|savas|deprem|havaliman)/.test(t) && !(site && norm(site.name) !== norm(city.name) && t.includes(norm(site.name)))) {
      const a = ilSayisi(city, t); if (a) return a;
    }
    const s = SITE_BILGI.find(([re]) => re.test(t)); if (s) return de(s[1], s[2]);
    const bolge = bolgeIlleri(t); if (bolge) return bolge;
    const b = BILGI.find((x) => !(x.genel && (city || site)) && x.k.test(t)); if (b) return de(b.c, b.kaynak && [kaynakLinki(b.kaynak)]);
    if (/nufus|kac kisi yasiyor|kac insan/.test(t) && !site) return de('Türkiye’nin nüfusu 31 Aralık 2025 itibarıyla 86.092.168 kişidir (TÜİK, Adrese Dayalı Nüfus Kayıt Sistemi).', [kaynakLinki(TUIK)]);
  }

  if (site && (!city || site.city.id === city.id || t.includes(norm(site.name)))) {
    return {
      role: 'assistant',
      text: `${site.name} — ${site.city.name}${site.district ? ` / ${site.district}` : ''}\n` +
        `${site.categoryLabel} · ${site.periodLabel}\n\n${site.summary}\n\nBiliyor muydunuz? ${site.didYouKnow}`,
      links: [...oyunLinki(site.id), { label: 'Haritada keşfet', to: '/harita' }],
    };
  }
  if (city) {
    return {
      role: 'assistant',
      text: `${city.name} (${String(city.plate).padStart(2, '0')})\n${city.summary}\n\nNüfus: ${sayi(IL_BILGI[city.plate][0])} (2025) · Yüzölçümü: ${sayi(IL_BILGI[city.plate][1])} km² · ${IL_BILGI[city.plate][2]} ilçe\n\nTarihi noktalar: ${city.sites.map((s) => s.name).join(', ')}.`,
      links: [{ label: 'Haritada keşfet', to: '/harita' }],
    };
  }
  if (/(merhaba|selam|iyi gun|naber)/.test(t)) {
    return { role: 'assistant', text: 'Merhaba! Türkiye hakkında bir soru sor, bir şehir ya da tarihi yer adı yaz. Örnek: “Türkiye’nin nüfusu kaç?”, “Efes”, “Kars’ta ne var?”' };
  }
  if (/harita|nasil (kullan|gez|oyna|acil)/.test(t)) {
    return { role: 'assistant', text: 'Haritada önce bir bölgeye, sonra bir ile dokun. İldeki tarihi noktalara dokununca kamera yaklaşır ve bilgi kartı açılır. Keşfettiğin her yer Keşif Günlüğü’ne mühür olarak eklenir.',
      links: [{ label: 'Haritayı aç', to: '/harita' }] };
  }
  return {
    role: 'assistant',
    text: BILMIYORUM,
  };
}
