/**
 * Sesli okuma (tarayıcının konuşma sentezi) bütün oyunlarda kapalıdır: yapay ses rahatsız ediyordu.
 * Kartların sesi önceden üretilmiş dosyadır ve yalnız düğmeyle çalar: ses/Dinle.tsx.
 * Oyunların ses yöneticileri bu işlevi çağırmayı sürdürür; burada bilerek hiçbir şey yapılmaz.
 */
export type VoiceGender = 'female' | 'male' | 'any';
export function speakTr(_text: string, _opts: { gender?: VoiceGender; rate?: number; pitch?: number } = {}) { /* bilerek boş */ }
