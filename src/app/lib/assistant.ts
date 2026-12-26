import { CITIES, SITES, norm } from '../data';
import { PLAYABLE_BY_ID, playableUrl } from '../../data/playables';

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
 * yerel bilgi tabanı (81 il + tarihi noktalar) ile yanıt verilir.
 */
export async function askAssistant(history: ChatMessage[]): Promise<ChatMessage> {
  const url = import.meta.env.VITE_ASSISTANT_API_URL as string | undefined;
  if (url) {
    try {
      const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ messages: history }) });
      if (r.ok) { const j = await r.json(); if (typeof j.reply === 'string') return { role: 'assistant', text: j.reply }; }
    } catch { /* yerel yanıta düş */ }
  }
  return localAnswer(history[history.length - 1]?.text ?? '');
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

// Nüfus: TÜİK, Adrese Dayalı Nüfus Kayıt Sistemi 2025. Yeni sonuç her yıl şubatta yayımlanır; o zaman güncellenir.
const TUIK = { label: 'Kaynak: TÜİK', to: 'https://veriportali.tuik.gov.tr/en/press/53899', dis: true };

export function localAnswer(input: string): ChatMessage {
  const t = norm(input);

  const site = siteKeys.find(({ re }) => re.test(t))?.s;
  const city = cityKeys.find(({ re }) => re.test(t))?.c;

  if (/nufus/.test(t)) {
    if (city) return { role: 'assistant', text: `${city.name} ilinin nüfusu bende yok; güncel sayıyı TÜİK yayımlar. Ama ${city.name} ilinin tarihi yerlerini anlatabilirim: ${city.sites.map((s) => s.name).join(', ')}.`, links: [TUIK] };
    if (!site) return { role: 'assistant', text: 'Türkiye’nin nüfusu 31 Aralık 2025 itibarıyla 86.092.168 kişidir (TÜİK, Adrese Dayalı Nüfus Kayıt Sistemi).', links: [TUIK] };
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
      text: `${city.name} (${String(city.plate).padStart(2, '0')})\n${city.summary}\n\nTarihi noktalar: ${city.sites.map((s) => s.name).join(', ')}.`,
      links: [{ label: 'Haritada keşfet', to: '/harita' }],
    };
  }
  if (t.includes('unesco')) {
    const list = SITES.filter((s) => s.category === 'unesco');
    return { role: 'assistant', text: `Veri setimizde ${list.length} UNESCO Dünya Mirası alanı var:\n${list.map((s) => `• ${s.name} (${s.city.name})`).join('\n')}` };
  }
  if (/(merhaba|selam|iyi gun|naber)/.test(t)) {
    return { role: 'assistant', text: 'Merhaba! Bir şehir ya da tarihi yer adı yaz; sana bilgi vereyim. Örnek: “Efes”, “Kars’ta ne var?”, “UNESCO alanları”.' };
  }
  if (/harita|nasil (kullan|gez|oyna|acil)/.test(t)) {
    return { role: 'assistant', text: 'Haritada önce bir bölgeye, sonra bir ile dokun. İldeki tarihi noktalara dokununca kamera yaklaşır ve bilgi kartı açılır. Keşfettiğin her yer Keşif Günlüğü’ne mühür olarak eklenir.',
      links: [{ label: 'Haritayı aç', to: '/harita' }] };
  }
  return {
    role: 'assistant',
    text: 'Bunu bilmiyorum. Ben yalnızca Türkiye’nin illerini ve tarihi yerlerini anlatırım. Bir il adı (ör. “Mardin”) ya da tarihi yer adı (ör. “Ayasofya”, “Göbeklitepe”) yazmayı dener misin?',
  };
}
