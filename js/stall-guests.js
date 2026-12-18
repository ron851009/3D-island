'use strict';
// Divert one of the two existing pedestrians, retaining their original route index.
const StallGuests=(()=>{
  const L=MarketLedger,{spot,current,recipes}=L;
  const lane=[spot.x+.52,spot.z+1.91];
  let visit=null,delay=1,turn=0;
  function attended(){
    const p=state.pos;
    return !state.inHouse&&Math.abs(p.y-6.2)<2.1&&(p.x-spot.x)**2+(p.z-spot.z)**2<49;
  }
  function paused(){
    return document.hidden||!state.started||DreamMarket.open||isVistaBarBlockedByUI()||!free55();
  }
  function release(wait){
    if(visit)visit.n.wait=0;
    visit=null;delay=wait;
  }
  function tick(dt){
    const b=current();
    if(!b.open||!attended()||!Object.keys(b.list).length){
      if(visit||delay!==1)release(1);
      return;
    }
    if(visit&&visit.revision!==b.revision)release(.65);
    if(visit||paused())return;
    delay-=dt;
    if(delay>0)return;
    const crowd=DreamMarket.visitors;
    for(let i=0;i<crowd.length;i++){
      const k=(turn+i)%crowd.length,n=crowd[k];
      if(n.seated||n.wait>0||n.x>118||n.z<spot.z+.98)continue;
      n.wait=n.pause=n.dodge=0;n.bag.visible=false;
      visit={n,k,revision:b.revision,age:0,arrival:false};
      turn=1-k;
      return;
    }
    delay=.45;
  }
  function destination(n){return visit?.n===n?lane:null}
  function atCounter(n,dt){
    const v=visit;
    if(!v||n!==v.n||paused())return;
    const b=current();
    if(!attended()||!b.open||v.revision!==b.revision){release(1);return}
    v.age+=dt;
    if(!v.arrival){v.arrival=true;n.motion.react('talk')}
    if(v.age>=1.45&&!v.quote){
      const id=Object.keys(b.list)[0];
      if(!id){release(1);return}
      v.quote={id,price:b.list[id].price,guest:v.k,revision:b.revision};
      n.motion.react('talk');
    }
    if(v.age<3.55)return;
    const q=v.quote;
    if(L.sell(q)){
      n.bag.visible=true;n.motion.react('thanks');
      showToast(recipes.get(q.id).name+' 售出一份 · ＋'+q.price+' 幣'+(L.units(current())?'':' · 已售罄'),2450);
    }
    release(8);
  }
  return {tick,destination,atCounter};
})();
