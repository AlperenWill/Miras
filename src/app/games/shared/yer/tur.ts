/** Bir yer oyununun metni ve ayarları. Üç boyutlu içerik scripts/blender/yerler/<id>.py dosyasından gelir. */
import type { ComponentType, ReactNode } from 'react';
import type { Photo } from '../photo';
import type { Nav } from './nav';

export type V3 = [number, number, number];
export interface Durak { id: string; name: string; kicker: string; /** oyuncunun durduğu yer; y birden çok katlı yerlerde o katın kotu */ at: [number, number]; y?: number; reach: number; text: string; source: { title: string; url: string }; /** parıltının yeri */ mark: V3; /** kartın içinde oynanan küçük etkinlik */ etkinlik?: ComponentType }
export interface Tabela { baslik: string; metin: string; kaynak: string }
export interface Yer {
  id: string; /** VR ve erişilebilirlik etiketi */ ad: string; accent: string; arka: string;
  bas: { yaw: number; pitch?: number };
  duraklar: Durak[]; foto: Record<string, Photo | undefined>;
  giris: { kicker: string; title: string; intro: ReactNode; note: string; cta: string }; gorev: string;
  son: { title: string; text: string; kal: string };
  /** metni modeldeki bilgi tabelasına yazılanlar: ad, modelde '#ad' */ tabela?: Record<string, Tabela>;
  /** görünüm */
  hava?: { sis: string; yakin: number; uzak: number; pozlama?: number; bulut?: boolean; bulanik?: number; rayleigh?: number }; /** kapalı yer: gök çizilmez, arka plan bu renk */ kapali?: string;
  /** ufuktaki sırtlar: [uzaklık, yükseklik, renk]; deniz: sırt çizilmeyen yönler (radyan, 0 = güney/+z, artan doğuya) */
  ufuk?: { sirt: [number, number, string][]; taban?: number; deniz?: [number, number][] };
  vadiSisi?: { n: number; x: [number, number]; y: [number, number]; z: [number, number]; s: number };
  /** gezen ziyaretçi sayısı: duran, yürüyen */ insan?: [number, number];
  ses?: { freq: number; gain: number };
  /** yere özgü canlı öğeler */ ek?: (p: { nav: Nav; canli: { x: number; y: number; z: number } }) => ReactNode;
}
