'use strict';
// Divert one of the two existing pedestrians, retaining their original route index.
const StallGuests=(()=>{
  const L=MarketLedger,{spot,current,recipes}=L;
  const guests=[
    {name:'小晴',likes:['pancake','honeybread','sundae','osmanthustea'],
      hello:['甜甜的香味，從海橋那頭就聞到了！','想挑一份帶上摩天輪。'],
      no:['今天的零用錢不太夠，先去走走。','還想留點錢買花呢。']},
    {name:'阿澈',likes:['fishsoup','grilledshell','bento','fondue'],
      hello:['剛從船上下來，正餓著呢。','有什麼適合帶去看夕陽的？'],
      no:['這價錢，等下一趟出海回來再說吧。','我先繞一圈，看看別的攤子。']}
  ];
  const pick=a=>a[Math.floor(Math.random()*a.length)];
  // Rank value and taste, with a little variation between visits. A fair
  // price always works. A counteroffer never changes the listed price.
  function choose(b,k){
    let best=null,rank=-Infinity;
    for(const [id,row] of Object.entries(b.list)){
      const base=L.guide(recipes.get(id)),favorite=guests[k].likes.includes(id);
      const limit=Math.floor(base*(1+(favorite?.18:0)+L.level(b)*.025+Math.random()*.12));
      const score=(row.price<=limit?2:0)+(favorite?.56:0)+Math.random()*.22-row.price/base;
      if(score>rank){
        rank=score;
        best={id,price:row.price,guest:k,revision:b.revision,favorite,limit};
      }
    }
    return best;
  }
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
  function settle(v){
    const q=v.quote,r=recipes.get(q.id);
    const was=current(),ok=L.sell(q);
    if(ok){
      v.n.bag.visible=true;v.n.motion.react('thanks');
      showToast(guests[v.k].name+' 帶走了'+r.name+' · ＋'+(q.offer??q.price)+' 幣'+(L.units(current())?'':' · 已售罄'),2450);
    }
    if(ok&&current().regulars[v.k]===2)showToast(guests[v.k].name+' 成了熟客，可以到攤位看看預訂了。',2400);
    else if(ok&&L.level(was)<L.level(current()))showToast('料理攤聲望提升 · '+L.rewards[L.level(current())],2200);
    release(8);
    return ok;
  }
  function offer(){
    return visit?.waiting&&visit.revision===current().revision?visit.quote:null;
  }
  function answer(q,yes){
    if(!q||offer()!==q||!attended()||!state.started||document.hidden)return false;
    if(!yes){release(4);return true}
    return settle(visit);
  }
  function atCounter(n,dt){
    const v=visit;
    if(!v||n!==v.n||paused())return;
    const b=current(),guest=guests[v.k];
    if(!attended()||!b.open||v.revision!==b.revision){release(1);return}
    v.age+=dt;
    if(!v.arrival){
      v.arrival=true;n.motion.react('talk');
      const hello=b.regulars[v.k]>=2?pick(['我又來了！今天做了哪道菜？','上次那份好香，再給我瞧瞧。']):pick(guest.hello);
      showToast(guest.name+'「'+hello+'」',1600);
    }
    if(v.age>=1.8&&!v.quote){
      const q=v.quote=choose(b,v.k);
      if(!q){release(1);return}
      n.motion.react('talk');
      const dish=recipes.get(q.id).name;
      if(q.price>q.limit){
        if(q.price>q.limit*1.34){
          showToast(guest.name+'「'+pick(guest.no)+'」',2200);
          release(5);return;
        }
        q.offer=q.limit;v.waiting=true;
        showToast(guest.name+' 想用 '+q.offer+' 幣買'+dish+'，點攤位回覆。',3200);
      }else{
        showToast(guest.name+'「'+(q.favorite?'最喜歡':'就來一份')+dish+(q.favorite?'了！':'吧！')+'」',1550);
      }
    }
    if(v.waiting){
      if(v.age>16){showToast(guest.name+' 先到別攤逛逛。',1800);release(5)}
    }else if(v.age>=4.05)settle(v);
  }
  return {tick,destination,atCounter,offer,answer,guests};
})();
