/**
 * Açılış sırası: önce kule modeli ve meydan iner. Kalabalık, uzak şehir ve oyuncunun bulunmadığı katlar kuleyi bekler;
 * hepsi aynı anda inerse ilk görünmesi gereken en sona kalıyordu. Kule gelmezse 10 saniye sonra beklenmez.
 */
let bitir = () => {};
const kuleGeldi = new Promise<void>((r) => { bitir = r; });
export const kuleHazir = () => bitir();
let sayac = false;
export const kuleBekle = () => { if (!sayac) { sayac = true; setTimeout(bitir, 10000); } return kuleGeldi; };
