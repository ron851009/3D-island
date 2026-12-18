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
      const limit=Math.floor(base*(1+(favorite ? .18 : 0)+L.level(b)*.025+Math.random()*.12));
      const score=(row.price<=limit?2:0)+(favorite ? .56 : 0)+Math.random()*.22-row.price/base;
      if(score>rank){
        rank=score;
        best={id,price:row.price,guest:k,revision:b.revision,favorite,limit};
      }
    }
    return best;
  }
  const lanes=[[spot.x+.54,spot.z+1.91],[spot.x-.54,spot.z+1.91]];
  let visit=null,delay=1,turn=0;
  function attended(){
    const p=state.pos;
    return !state.inHouse&&Math.abs(p.y-6.2)<2.1&&(p.x-spot.x)**2+(p.z-spot.z)**2<49;
  }
  const distance2=()=> (state.pos.x-spot.x)**2+(state.pos.z-spot.z)**2;
  function nearby(){
    return !state.inHouse&&!state.balloonRiding&&Math.abs(state.pos.y-6.2)<7&&distance2()<22*22;
  }
  function helper(b,follow){
    if(b.duty==='self'||!b.open)return '';
    if(b.duty==='relay'){
      const preferred=b.rotation<2?'dad':'mom';
      return preferred===follow?(follow==='dad'?'mom':'dad'):preferred;
    }
    return b.duty===follow?'':b.duty;
  }
  // The household owns all three rigs. Meals, travelling, photos and explicit
  // companions take priority; never clone an actor or overwrite follow.
  function place(a,t,dt,follow){
    const b=current(),dog=a.id==='pup';
    if(dog?!b.dog:a.id!==helper(b,follow))return false;
    const m=a.mesh,dx=dog?-1.94:.48,dz=dog?.78:-.25;
    m.visible=true;m.position.set(spot.x+dx,6.2,spot.z+dz);
    m.rotation.y=dog?.48:Math.sin(t*.83)*.09;
    a.trip='stall';a.path=null;a.stuck=0;
    a.mode=dog?(t%11<2?'sniff':'sit'):visit?.arrival?(visit.age<1.2?'wave':'work'):'idle';
    familyMotion.pose(a,a.mode,t+a.offset,dt,0,Math.sin(t)*.1);
    return true;
  }
  function paused(){
    return document.hidden||!state.started||DreamMarket.open||isVistaBarBlockedByUI()||!free55()||islandFete.active||islandFamily.busy||VillaLife.serving||ParkFamily.posing;
  }
  function release(wait){
    if(visit)visit.n.wait=0;
    visit=null;delay=wait;
  }
  // Only foreground game time counts. The remote path and the pedestrian
  // path are mutually exclusive, both use the same single-use quote.
  let away=0,awayIncome=0,checked=null,soldOut=true;
  // The ledger publishes a fresh snapshot on success. No list allocation
  // or price scans on intervening frames, including a long trip away.
  function empty(b){
    if(checked!==b){checked=b;soldOut=Object.keys(b.list).length===0}
    return soldOut;
  }
  function tick(dt){
    const b=current();
    if(!b.open){
      if(visit)release(1);
      away=awayIncome=0;delay=1;return;
    }
    const local=nearby(),self=attended(),adult=helper(b,islandFamily.companion);
    if(self&&awayIncome&&!paused()){
      showToast('離攤期間家人替妳賣了 '+awayIncome+' 幣，已入帳。',2600);
      awayIncome=0;
    }
    if((!adult&&!self)||empty(b)){
      if(visit||delay!==1)release(1);
      away=0;return;
    }
    if(!local){
      if(visit)release(1);
      if(!adult||paused()||state.inHouse||state.market.family.go&&state.pos.x>138||
        (state.pos.x+91)**2+(state.pos.z-83)**2<43**2)return;
      away+=Math.min(.05,dt);
      if(away>=30){
        away=0;
        const q=choose(b,turn);
        turn=1-turn;
        if(q&&q.price<=q.limit&&L.sell(q))awayIncome+=q.price;
      }
      return;
    }
    away=0;
    if(visit&&visit.revision!==b.revision)release(.65);
    if(visit||paused())return;
    delay-=dt;
    if(delay>0)return;
    const crowd=DreamMarket.visitors;
    for(let i=0;i<crowd.length;i++){
      const k=(turn+i)%crowd.length,n=crowd[k];
      if(n.seated||n.wait>0||n.x>118||n.z<spot.z+.98)continue;
      n.wait=n.pause=n.dodge=0;n.bag.visible=false;
      const lane=lanes[state.pos.x>spot.x?1:0];
      visit={n,k,lane,revision:b.revision,age:0,arrival:false};
      turn=1-k;
      return;
    }
    delay=.45;
  }
  function destination(n){return visit?.n===n?visit.lane:null}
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
    if((!attended()&&!helper(b,islandFamily.companion))||!b.open||v.revision!==b.revision){release(1);return}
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
        if(!attended()||q.price>q.limit*1.34){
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
  return {get greeting(){return !!visit?.arrival&&visit.age<1.2},tick,place,nearby,helper,destination,atCounter,offer,answer,guests};
})();
