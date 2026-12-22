/* Bilgi kartlarındaki gerçek fotoğraflar (Wikimedia Commons). Dosyalar public/foto/diyarbakirsur/ altında, 800 px'e küçültülmüş kopyalar.
   Yazar ve lisans kartta gösterilir; ayrıntı için dosya sayfasına bağlantı verilir. */
import type { Photo } from '../shared/photo';

export const PHOTOS: Record<string, Photo | undefined> = {
  'sur': { file: 'diyarbakirsur/sur.jpg', alt: 'Bazalt surlar — gerçek fotoğraf', author: 'David Stanley from Nanaimo, Canada', license: 'CC BY 2.0', page: 'https://commons.wikimedia.org/wiki/File:Roman_Walls_at_Diyarbaki_(6526104771).jpg' },
  'mardinkapi': { file: 'diyarbakirsur/mardinkapi.jpg', alt: 'Mardin Kapı — gerçek fotoğraf', author: 'Dosseman', license: 'CC BY-SA 4.0', page: 'https://commons.wikimedia.org/wiki/File:Diyarbak%C4%B1r_Outside_walls_South_side_at_Mardin_Kap%C4%B1_in_2025_0640.jpg' },
  'keciburcu': { file: 'diyarbakirsur/keciburcu.jpg', alt: 'Keçi Burcu ve üzerinde durduğu kaya — gerçek fotoğraf', author: 'Dosseman', license: 'CC BY-SA 4.0', page: 'https://commons.wikimedia.org/wiki/File:Diyarbak%C4%B1r_old_walls_Ke%C3%A7i_Burcu_2627_in_2005.jpg' },
  'nur': { file: 'diyarbakirsur/nur.jpg', alt: 'Nur Burcu (sağda) ve Yedi Kardeş (solda) — gerçek fotoğraf', author: 'Dosseman', license: 'CC BY-SA 4.0', page: 'https://commons.wikimedia.org/wiki/File:Diyarbak%C4%B1r_Nur_left_and_Yedi_Karde%C5%9F_Bur%C3%A7u_right_in_2024_7220.jpg' },
  'yedikardes': { file: 'diyarbakirsur/yedikardes.jpg', alt: 'Yedi Kardeş — gerçek fotoğraf', author: 'Dosseman', license: 'CC BY-SA 4.0', page: 'https://commons.wikimedia.org/wiki/File:Diyarbak%C4%B1r_Yedi_Karde%C5%9F_Burcu_in_2025_0651.jpg' },
  'kecisalon': { file: 'diyarbakirsur/kecisalon.jpg', alt: 'Keçi Burcu\'nun içi: sütunlar ve kemerler — gerçek fotoğraf', author: 'Dosseman', license: 'CC BY-SA 4.0', page: 'https://commons.wikimedia.org/wiki/File:Diyarbak%C4%B1r_old_walls_Ke%C3%A7i_Burcu_Interior_3764_in_2014.jpg' },
  'salon': { file: 'diyarbakirsur/salon.jpg', alt: 'Yedi Kardeş\'in sur içine bakan yüzü — gerçek fotoğraf', author: 'Dosseman', license: 'CC BY-SA 4.0', page: 'https://commons.wikimedia.org/wiki/File:Diyarbak%C4%B1r_Yedi_Karde%C5%9F_Burcu_inside_walls_in_2024_7217.jpg' },
  'ulubeden': { file: 'diyarbakirsur/ulubeden.jpg', alt: 'Ulu Beden (Evli Beden) — gerçek fotoğraf', author: 'Dosseman', license: 'CC BY-SA 4.0', page: 'https://commons.wikimedia.org/wiki/File:Diyarbak%C4%B1r_Evli_Beden_Burcu_in_2024_7238.jpg' },
  'burclar': { file: 'diyarbakirsur/burclar.jpg', alt: 'Yüze yakın burç — gerçek fotoğraf', author: 'Adam Jones from Kelowna, BC, Canada', license: 'CC BY-SA 2.0', page: 'https://commons.wikimedia.org/wiki/File:City_Wall_and_Battlements_-_Diyarbakir_-_Turkey_(5777328071).jpg' },
  'hevsel': { file: 'diyarbakirsur/hevsel.jpg', alt: 'Hevsel Bahçeleri — gerçek fotoğraf', author: 'Cemallamec', license: 'CC BY-SA 3.0', page: 'https://commons.wikimedia.org/wiki/File:Hevsel_Bah%C3%A7eleri.jpg' },
  'kopru': { file: 'diyarbakirsur/kopru.jpg', alt: 'On Gözlü Köprü — gerçek fotoğraf', author: 'ArdviAnahlta', license: 'CC BY-SA 4.0', page: 'https://commons.wikimedia.org/wiki/File:Amed_-_Diyarbak%C4%B1r_historical_ten-eyed_bridge_03.jpg' },
};
