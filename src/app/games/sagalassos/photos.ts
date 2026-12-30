/* Bilgi kartlarındaki gerçek fotoğraflar (Wikimedia Commons). Dosyalar public/foto/sagalassos/ altında, 800 px'e küçültülmüş kopyalar.
   Yazar ve lisans kartta gösterilir; ayrıntı için dosya sayfasına bağlantı verilir. */
import type { Photo } from '../shared/photo';

export const PHOTOS: Record<string, Photo | undefined> = {
  'antonin': { file: 'sagalassos/antonin.jpg', alt: 'Antoninler Çeşmesi — gerçek fotoğraf', author: 'Dosseman', license: 'CC BY-SA 4.0', page: 'https://commons.wikimedia.org/wiki/File:Sagalassos_Antonine_Fountain_in_2012_2684.jpg' },
  'dansci': { file: 'sagalassos/dansci.jpg', alt: 'Dans eden kızlar — gerçek fotoğraf', author: 'Dosseman', license: 'CC BY-SA 4.0', page: 'https://commons.wikimedia.org/wiki/File:Burdur_Museum_Sagalassos_Dancing_girls_3072.jpg' },
  'boule': { file: 'sagalassos/boule.jpg', alt: 'Bouleuterion — gerçek fotoğraf', author: 'Dosseman', license: 'CC BY-SA 4.0', page: 'https://commons.wikimedia.org/wiki/File:Sagalassos_Bouleuterion_in_2012_2666.jpg' },
};
