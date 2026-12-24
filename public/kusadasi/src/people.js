import { coastAt } from './layout.js';

// Kişiler ortak insan modelleriyle çizilir: miras-insan/insan.js, src/app/games/shared/insan/koseler.ts
const bodies=[3,4,2,8,5,6,0, 1,9,8,3,4,2,7,1,5,0,6];
const colors=['#697a7d','#ab8059','#855e5c','#576e5c','#b3a37d','#70738a'];
export function createPeople(shops) {
  const people=[
    ['rehber-ada','Ada rehberi',-84,-27,'guide',[],'Surlar kayalık kıyıyı izler. Patikadan iç kaleye ya da açık deniz manzarasına yürüyebilirsiniz.'],
    ['rehber-han','Han rehberi',43,-2.5,'guide',[],'Ana girişten avluya geçebilirsiniz. İki katlı revaklar, odaların önünde dolaşımı sağlardı.'],
    ['ziyaretci-1','Sahil ziyaretçisi',12,20,'walk',[[13,43],[16,55],[13,43],[12,20]],'Günün son ışığı mendirekten güzel görünüyor.'],
    ['ziyaretci-2','Sahil ziyaretçisi',11,-15,'walk',[[11,-28],[12,-54],[11,-28],[11,-15]],'Sahilden çarşıya açılan geçiş şu tarafta.'],
    ['ziyaretci-3','Avlu ziyaretçisi',41,24,'walk',[[52,24],[52,28],[41,28],[41,24]],'Avlu burada rüzgârdan daha korunaklı.'],
    ['ziyaretci-4','Manzarayı izleyen ziyaretçi',-204,-74,'view',[],'Buradan açık denize doğru bakmayı deneyin.'],
    ['ziyaretci-5','Oturan ziyaretçi',coastAt(-33)+1.9,-33,'sit',[],'Kıyıda biraz dinleniyorum.'],
  ];
  for(const shop of shops) people.push([
    `calisan-${shop.id}`,`${shop.title} çalışanı`,shop.x-1.2,shop.z-1.1,'work',[],
    `Merhaba! ${shop.title} için menüyü ve ürünleri içerideki etkileşim noktasından inceleyebilirsiniz.`,
  ]);
  return people.map(([id,title,x,z,role,route,text], i)=>({
    id,title,x,z,role,route,text,home:{x,z},i,index:0,yaw:role==='view'?-Math.PI/2:(i%3-1)*.7,
  }));
}
export function crowd(people, world) {
  const models=people.map(p=>window.mirasKoseler?.({tip:bodies[p.i%bodies.length],ust:colors[p.i%colors.length]},p.i+1));
  let elapsed=0, buffers=[new Float32Array(),new Float32Array()], turn=0, result=buffers[0];
  return function update(dt,player,time,talking,reduceMotion) {
    elapsed+=dt;
    if(elapsed<1/30 && result.length) return result;
    const step=Math.min(.25,elapsed);
    elapsed=0;
    const shown=[];
    let size=0;
    for(const p of people) {
      const range=Math.hypot(p.x-player.x,p.z-player.z);
      let yaw=p.yaw;
      if(p.id===talking && range<5) yaw=Math.atan2(player.x-p.x,-(player.z-p.z));
      const walk=p.role==='walk' && p.id!==talking && range>1.12;
      if(walk && p.route.length){
        const [tx,tz]=p.route[p.index], vx=tx-p.x,vz=tz-p.z, distance=Math.hypot(vx,vz);
        if(distance<.23) p.index=(p.index+1)%p.route.length;
        else{
          const amount=Math.min(distance,step*(.72+p.i*.04)), x=p.x+vx/distance*amount, z=p.z+vz/distance*amount;
          if(world.canStand(x,z)){
            p.x=x; p.z=z; p.travelled=(p.travelled??0)+amount;
            yaw=Math.atan2(vx,-vz);
          }else p.index=(p.index+1)%p.route.length;
        }
      }
      p.yaw+=Math.atan2(Math.sin(yaw-p.yaw),Math.cos(yaw-p.yaw))*(1-Math.exp(-7*step));
      const model=models[p.i], far=range>16;
      if(!model || range>73) continue;
      size+=model.boyut(far);
      shown.push([p,model,far,walk]);
    }
    // İki dizi sırayla kullanılır: çizici yeni diziyi görünce tampona yükler
    turn=1-turn;
    if(buffers[turn].length!==size) buffers[turn]=new Float32Array(size);
    let at=0;
    for(const [p,model,far,walk] of shown){
      const clip=walk?'yuruRahat':p.id===talking&&p.role!=='sit'?'konus':{sit:'otur',view:'bak'}[p.role]??'dur';
      at=model.yaz(buffers[turn],at,p.x,world.ground(p.x,p.z),p.z,p.yaw,clip,walk?p.travelled??0:(reduceMotion?0:time/6)+p.i*.37,far);
    }
    return result=buffers[turn];
  };
}
