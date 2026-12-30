/** Kartın ses dosyasının adı: başlık ve metnin özeti (FNV-1a). Metin değişirse eski ses kendiliğinden devreden çıkar. */
export function sesAnahtari(baslik: string, metin: string) {
  let h = 0x811c9dc5; const s = `${baslik}|${metin}`;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 0x01000193);
  return (h >>> 0).toString(36).padStart(7, '0');
}
