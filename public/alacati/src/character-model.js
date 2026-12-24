import * as T from 'three';
// Kişiler ortak insan modelleriyle çizilir: miras-insan/insan.js, src/app/games/shared/insan/oyunKisisi.ts
const govde={N01:0,N02:1,N03:5,N04:2,N05:4,N06:2,N07:2,N08:8,N09:9,N10:0,N11:2,N12:0,N13:8,N14:4,N15:2};
export function characterModel(def){const root=new T.Group();root.name=def.id+' '+def.name;
 const kisi=window.mirasKisi?.(root,{tip:govde[def.id]??0,ust:def.shirt,sac:def.hair,ten:def.skin,telefon:def.behavior==='photo'})??{};kisi.sabit=!!def.sabit;
 return {root,animate({talking=false,seated=false,photo=false}={}){kisi.konus=talking;kisi.klip=seated?'otur':photo?'foto':undefined;}};
}
