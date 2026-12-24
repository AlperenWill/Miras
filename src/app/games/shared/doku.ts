import * as THREE from 'three';

/** Görüntüyü ana iş parçacığının dışında çözer: büyük dokular açılışta oyunu dondurmaz */
export class Doku extends THREE.TextureLoader {
  load(url: string, bitti?: (t: THREE.Texture) => void, ara?: (e: ProgressEvent) => void, hata?: (e: unknown) => void) {
    if (typeof createImageBitmap === 'undefined') return super.load(url, bitti, ara, hata);
    const t = new THREE.Texture(); new THREE.ImageBitmapLoader(this.manager).setOptions({ premultiplyAlpha: 'none', colorSpaceConversion: 'none' }).load(url, (b) => { t.image = b; t.needsUpdate = true; bitti?.(t); }, ara, hata); return t;
  }
}
