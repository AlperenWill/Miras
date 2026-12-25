/**
 * Yönetici oturumu: şifre yoktur. Kurucu gezgin ve onun yetki verdikleri, adlarının bu tarayıcıdaki anahtarını kanıtlayarak girer.
 * Firebase'in isimsiz (anonymous) hesabı tarayıcıya kimlik verir, firestore.rules o kimliği kanıtlanan gezgine bağlar (yonetici_oturum/<uid>).
 * Yetkiyi her istekte kurallar denetler; buradaki denetim yalnız arayüz içindir. Anlatım: docs/GORUS.md
 */
import { useEffect, useState } from 'react';
import { YONETICI_OTURUM, aktifGezgin, commit, kanitYaz, saat, sade, useGezgin } from './gezgin';
import { FIREBASE_ANAHTAR, FIREBASE_PROJE, KOK, belgeler, iste, type YonetSonuc } from './gorus';

/** Kurucunun gezgin adı ("AlperenWL"); firestore.rules aynı adı arar */
export const KURUCU = 'alperenwl';
const KIMLIK = 'https://identitytoolkit.googleapis.com/v1/', YENILE = 'https://securetoken.googleapis.com/v1/';
export type Oturum = { belge: string; kurucu: boolean };
export type OturumHata = 'yetkisiz' | 'kapali' | 'kural' | 'hata';

/** Gezgin yönetici mi? Okunamazsa hata fırlatır */
export async function yoneticiMi(id: string, proje = FIREBASE_PROJE, kok = KOK): Promise<boolean> {
  if (!id || id === KURUCU) return id === KURUCU;
  const r = await fetch(`${kok}${belgeler(proje)}/yoneticiler/${id}`);
  if (r.ok) return true; if (r.status === 404 || r.status === 403) return false; throw new Error(`yetki okunamadı (${r.status})`);
}
const bilinen = new Map<string, Promise<boolean>>();
/** Menüdeki "Yönetici paneli" satırı için: giriş yapan gezgin yönetici mi? */
export function useYonetici(): boolean {
  const id = sade(useGezgin()), [olan, setOlan] = useState('');
  useEffect(() => {
    if (!id) return; let son = false;
    if (!bilinen.has(id)) bilinen.set(id, yoneticiMi(id).catch(() => { bilinen.delete(id); return false; }));
    bilinen.get(id)!.then((e) => { if (!son) setOlan(e ? id : ''); });
    return () => { son = true; };
  }, [id]);
  return !!id && olan === id;
}

const sakla = (gezgin: string, yenile: string) => { try { localStorage.setItem(YONETICI_OTURUM, JSON.stringify({ gezgin, yenile })); } catch { /* depolama kapalı: her açılışta yeni kimlik */ } };
const sakli = (gezgin: string): string => { try { const s = JSON.parse(localStorage.getItem(YONETICI_OTURUM) ?? 'null'); return s?.gezgin === gezgin ? String(s.yenile ?? '') : ''; } catch { return ''; } };
type Kimlik = { idToken?: string; refreshToken?: string; id_token?: string; refresh_token?: string; user_id?: string; localId?: string; error?: { message?: string } };
/** Tarayıcının isimsiz kimliği: varsa yenilenir, yoksa yenisi açılır */
async function kimlik(gezgin: string, kok: string, yenileKok: string): Promise<{ belge: string; uid: string } | 'kapali' | 'hata'> {
  const eski = sakli(gezgin);
  if (eski) {
    const r = await fetch(`${yenileKok}token?key=${FIREBASE_ANAHTAR}`, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ grant_type: 'refresh_token', refresh_token: eski }) });
    if (r.ok) { const j = (await r.json()) as Kimlik; if (j.id_token && j.user_id) { sakla(gezgin, j.refresh_token ?? eski); return { belge: j.id_token, uid: j.user_id }; } }
  }
  const r = await iste(`${kok}accounts:signUp?key=${FIREBASE_ANAHTAR}`, { returnSecureToken: true }), j = (await r.json()) as Kimlik;
  if (r.ok && j.idToken && j.localId) { sakla(gezgin, j.refreshToken ?? ''); return { belge: j.idToken, uid: j.localId }; }
  return /^(ADMIN_ONLY_OPERATION|OPERATION_NOT_ALLOWED|CONFIGURATION_NOT_FOUND)/.test(j.error?.message ?? '') ? 'kapali' : 'hata';
}
/** Yönetici oturumu açar ya da yeniler. Belge yaklaşık bir saat, kurallardaki oturum iki saat geçerlidir */
export async function oturumAc(proje = FIREBASE_PROJE, kok = KOK, kimlikKok = KIMLIK, yenileKok = YENILE): Promise<Oturum | { hata: OturumHata }> {
  const h = aktifGezgin(), id = sade(h?.ad ?? '');
  try {
    if (!h || !(await yoneticiMi(id, proje, kok))) return { hata: 'yetkisiz' };
    if (!FIREBASE_ANAHTAR) return { hata: 'kapali' };
    const k = await kimlik(id, kimlikKok, yenileKok); if (typeof k === 'string') return { hata: k };
    const r = await commit([await kanitYaz(h, proje), { update: { name: `${belgeler(proje)}/yonetici_oturum/${k.uid}`, fields: { gezgin: { stringValue: id } } }, updateTransforms: [saat('son')] }], proje, kok, k.belge);
    return r.ok ? { belge: k.belge, kurucu: id === KURUCU } : { hata: r.status === 403 ? 'kural' : 'hata' };
  } catch { return { hata: 'hata' }; }
}

/** Yetki verilen gezginler (kurucu listede yoktur) */
export async function yoneticileriAl(belge: string, proje = FIREBASE_PROJE, kok = KOK): Promise<string[]> {
  const r = await fetch(`${kok}${belgeler(proje)}/yoneticiler?pageSize=300`, { headers: { Authorization: `Bearer ${belge}` } });
  if (!r.ok) throw new Error(`yöneticiler okunamadı (${r.status})`);
  return (((await r.json()) as { documents?: { name: string }[] }).documents ?? []).map((b) => b.name.split('/').pop()!);
}
/** Kurucu: gezgine yöneticilik verir ya da geri alır */
export async function yetkiYaz(id: string, ver: boolean, belge: string, proje = FIREBASE_PROJE, kok = KOK): Promise<YonetSonuc> {
  const name = `${belgeler(proje)}/yoneticiler/${id}`;
  try {
    const r = await commit([ver ? { update: { name, fields: {} }, updateTransforms: [saat('son')], currentDocument: { exists: false } } : { delete: name }], proje, kok, belge);
    return r.ok ? 'tamam' : r.status === 401 ? 'oturum' : r.status === 403 ? 'kural' : 'hata';
  } catch { return 'hata'; }
}
