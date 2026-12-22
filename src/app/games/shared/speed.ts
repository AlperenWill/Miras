/**
 * Ortak yürüyüş hızı: bütün oyunlarda (ve VR'da) aynı. Kaynak: Anıtkabir iç mekân yürüyüşü 3,2 m/s (monuments/anitkabir) → biraz artırıldı.
 * Shift basılıyken koşu (sprint) iki katı. Oyunlar kendi sabitlerini değil bunları kullanır; tek istisna alanı çok büyük olan Diyarbakır (1,5 katı).
 */
export const WALK_SPEED = 3.6;
export const RUN_SPEED = 7.2;

/** Shift basılı mı (sayfa genelinde tek dinleyici; oyunların kendi tuş kümesi olmasa da çalışır) */
export const sprint = { on: false };
if (typeof window !== 'undefined') {
  const set = (e: KeyboardEvent) => { if (e.key === 'Shift') sprint.on = e.type === 'keydown'; };
  window.addEventListener('keydown', set); window.addEventListener('keyup', set);
  window.addEventListener('blur', () => { sprint.on = false; });
}
/** Şu anki hız: Shift ile koşu */
export const moveSpeed = () => (sprint.on ? RUN_SPEED : WALK_SPEED);
