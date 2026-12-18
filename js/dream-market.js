'use strict';
// Shopkeepers live at their workstations and don't take island quest NPCs away from home.
const DreamMarket=window.DreamMarket=(()=>{
  const {sin,cos,at,group,art,wood,honey,cream,gold,blue,rose,boxWall,tau}=TideArt;
  const stalls=[
    [100,-50,.76,'小麥烤餅','bake',0xdf6a43,0x984530,0x793f25,'剛烤好的小鯨魚，要從尾巴吃還是從頭吃？','爸爸以前總會把脆脆的尾巴留給我。','能幫我試試今天的火候嗎？吃一份市集點心就好。','taste'],
    [108.6,-28.6,-3.08,'小葵花飾','flower',0xe78099,0x7ca053,0x50302d,'今天的花剛好配妳的裙子。試戴看看吧。','我把被海風吹落的花瓣夾在車票裡，打開還有一點香。','送一束花給島上的朋友，讓我知道他們喜不喜歡。','give']
  ];
  const items=new Map(MarketCraft.menu.map(([id,shop,name,price,kind,desc])=>[id,{id,shop,name,price,kind,desc}]));
  const m=state.market, root=new THREE.Group();
  root.name='夢想市集商家';
  const shops=[],clock=()=>new Date(),by=id=>document.getElementById(id);
  const overlay=by('bay-sheet'),panel=by('bay-content'),title=by('bay-title'),note=by('bay-note'),coins=by('bay-coins');
  let current=null,open=false,preview=null,day='',serial=0,chosen=null;
  let headItem,handItem,visibleHand='',visibleHair='',take=0,chew=0,delay=0,elapsed=0;
  function actor(parent,x,z,yaw,style,coat,trim,hair,worker=true){
    const stand=group(parent,x,treeGround(x,z),z,yaw);
    const male=style==='craft'||style==='cap';
    const motion=islandPortrait616(male?'captain':'painter',{style,coat,trim,hair});
    stand.add(motion.mesh);
    const n={group:stand,homeX:x,x,z,homeZ:z,baseY:stand.position.y,yaw,curYaw:yaw,motion,duty:worker?style:null};
    motion.update(n,20,0,.016);
    return n;
  }
  function booth(k){
    const [x,z,yaw,name,style,coat,trim,hair]=stalls[k];
    const g=group(root,x,6.2,z,yaw);
    const seller=actor(root,x-.28*sin(yaw),z-.28*cos(yaw),yaw,style,coat,trim,hair);
    const counter=art('awning-'+k,({tube,block,bloom,ball,line,ring})=>{
      block(wood,0,.41,.57,3.3,.82,.65);
      for(let j=-7;j<=7;j++)block(j%2?0xd6925e:0xd39762,j*.216,.45,.906,.203,.74,.035);
      block(honey,0,.86,.57,3.47,.14,.79);
      for(const y of [.123,.752])block(cream,0,y,.94,3.29,.055,.04);
      block(trim,0,.444,.962,1.25,.51,.056);
      for(const s of [-1,1]){
        for(const v of [-.84,.84]){
          tube(wood,s*1.56,1.36,v,.078,2.72,.078,10);
          for(const y of [.24,2.08,2.27])tube(gold,s*1.56,y,v,.097,.061,.097,10);
        }
        line(honey,s*1.56,1.88,.84,s*1.07,2.45,.84,.089);
        block(honey,s*1.22,1.065,-.79,.56,.07,.38);
        for(let j=0;j<3;j++){
          tube(j===1?trim:cream,s*(1.01+.19*j),1.245,-.79,.084,.28,.076,14);
          tube(gold,s*(1.01+.19*j),1.4,-.79,.077,.042);
        }
        for(let j=0;j<2;j++)bloom(s*(1.4-j*.225),.44,.956,.126,j?cream:coat);
        line(wood,s*1.51,2.39,.98,s*1.51,2.21,.98,.025);
        ball(0xffbe68,s*1.51,2.07,.98,.141,.185,.141);
        for(const y of [1.91,2.23])tube(wood,s*1.51,y,.98,.087,.05);
      }
      for(let i=-5;i<=5;i++){
        const c=i%2?coat:cream;
        for(const s of [-1,1])block(c,i*.329,2.705,s*.59,.331,.088,1.29,0,0,s*.407);
        block(c,i*.329,2.36,1.175,.331,.218,.072);
        ball(c,i*.329,2.25,1.175,.165,.117,.042);
      }
      block(trim,0,2.99,0,3.74,.113,.17);
      for(let j=-4;j<=4;j++)ball(j%2?cream:gold,j*.288,2.19+.013*j*j,1.18,.047,.054,.047);
      if(!k){
        tube(0x544039,.27,.95,.487,.228,.044);
        for(let j=0;j<3;j++)ball(honey,.175+j*.078,.987,.52,.055,.022,.063);
      }else if(k===1)for(let j=0;j<5;j++)bloom(.15+j*.068,1,.55,.061,j%2?rose:gold);
      for(const s of [-1,1])bloom(s*.413,.441,1.01,.112,cream);
    });
    g.add(counter);
    const goods=[...items.values()].filter(v=>offered(v,k));
    const samples=group(g,0,0,0);
    goods.slice(0,4).forEach((it,i)=>{
      const x=[-1.12,1.1,-.56,.616][i];
      const o=MarketCraft.mesh(it.id);
      const s=it.kind==='home'?.68:it.id==='daisy'?.85:1.12;
      o.scale.setScalar(s);o.geometry.computeBoundingBox();
      const pos=o.geometry.boundingBox.getCenter(new THREE.Vector3());
      at(samples,o,x-pos.x*s,.935-o.geometry.boundingBox.min.y*s,.673-pos.z*s);
    });
    const emblem=MarketCraft.mesh(goods[0].id);
    emblem.scale.setScalar(k===1?.54:.73);at(g,emblem,0,k===1?.446:.36,1.08);
    if(k===1)emblem.rotation.x=Math.PI*.5;
    const tool=art('market-tool-'+k,({block,tube,ball,line,bloom})=>{
      if(k===0){line(wood,0,0,0,.024,-.06,.172,.033);block(0x839c9c,.024,-.065,.21,.12,.017,.145)}
      else if(k===1){tube(0x628851,0,.05,0,.011,.3);bloom(0,.19,.01,.069)}
      else if(k===2){block(honey,0,.078,0,.032,.271,.04);block(wood,0,.195,0,.106,.088,.214)}
      else {block(cream,0,.054,0,.15,.19,.054,.15);block(rose,0,.054,.024,.035,.192,.012,.15)}
    });
    seller.motion.joints.hand1.add(tool);
    shops[k]={g,k,x,z,yaw,seller,name,tool,samples};
  }
  function offered(it,k){return it.shop===k}
  function near(s,r=3.65){
    if(!s||state.inHouse||!free55()||!state.grounded||state.inWater||Math.abs(state.pos.y-6.2)>1.35)return false;
    const dx=state.pos.x-s.x,dz=state.pos.z-s.z;
    return dx*dx+dz*dz<r*r && dx*sin(s.yaw)+dz*cos(s.yaw)>1.04;
  }
  function prompt(){
    if(!root.parent||open||state.buildMode||state.pos.x<92||state.pos.x>126)return;
    for(const s of shops)if(near(s))return {type:'stall',shop:s,valid55:()=>near(s),label:'逛逛 · '+s.name};
  }
  function use(fn){
    const prev=JSON.stringify(m),old=state.shellCoins;
    fn();
    if(!saveJournalProgress()){
      Object.assign(m,JSON.parse(prev));state.shellCoins=old;
      note.textContent='無法存檔，這次沒有扣款。';return false;
    }
    updateCoinUI();return true;
  }
  function button(text,fn,accent=false,disabled=false){
    const b=document.createElement('button'),v=serial;
    b.type='button';b.textContent=text;b.disabled=disabled;b.className=accent?'bay-primary':'';
    b.addEventListener('click',()=>{if(open&&!b.disabled&&v===serial)fn()});panel.appendChild(b);
  }
  function page(heading,text){
    serial++;title.textContent=heading;note.textContent=text;coins.textContent=Math.floor(state.shellCoins||0)+' 貝殼幣';
    panel.replaceChildren();preview=chosen=null;
  }
  function close(){
    serial++;current=preview=chosen=null;open=false;
    overlay.hidden=true;overlay.classList.remove('open');document.body.classList.remove('at-market');
    hideFloatingJoystick();wakeView();
  }
  function bring(s){
    if(!s||!near(s))return;
    current=s;s.seller.motion.react('talk');launch();greet();
  }
  function launch(){
    open=true;overlay.hidden=false;overlay.classList.add('open');document.body.classList.add('at-market');
    hideFloatingJoystick();input.jumpHeld=false;input.joyX=input.joyY=0;
    closeMenuDropdown();
  }
  function greet(){
    const s=current,row=stalls[s.k];
    page(s.name,row[8]);button('看看商品',browse,true);
    button('聊聊天',()=>{s.seller.motion.react('talk');note.textContent=row[9]});
    button('需要幫忙嗎？',()=>help(s));
  }
  function help(s){
    const row=stalls[s.k],key=row[11];
    page(s.name,m.work[key]===2?'謝謝妳，上次的幫忙我一直記得。':row[10]);
    if(!m.work[key])button('好，我來幫忙',()=>{if(use(()=>m.work[key]=1))greet()},true);
    if(m.work[key]===3)button('交差 · 領 25 貝殼幣',()=>{
      if(use(()=>{m.work[key]=2;state.shellCoins+=25})){greet();s.seller.motion.react('thanks');note.textContent='謝謝妳！這是我準備的小小謝禮。'}
    },true);
    button('回到攤位',greet);
  }
  const isOne=it=>!['food','flower'].includes(it.kind);
  function browse(){
    const s=current;
    page(s.name,'先看看實物，確認購買才會扣款。');
    for(const it of items.values())if(offered(it,s.k)){
      const n=m.stock[it.id]||0;
      button(it.name+'　'+(isOne(it)&&n?'已收藏':it.price+' 幣'),()=>detail(it));
    }
    button('回到攤位',greet);
  }
  function dress(it,remove=false){
    if(it.kind==='hair')m.hair=remove?'':it.id;
    else if(it.kind!=='home')m.hand=remove?'':it.id;
  }
  function detail(it){
    const owns=m.stock[it.id]>0,unique=isOne(it),bag=!current;
    page(it.name,it.desc+(owns&&!unique?'　持有 '+m.stock[it.id]+' 份。':''));
    chosen=it;
    if(it.kind!=='home')preview=it;
    if(!bag&&!(owns&&unique)){
      const short=it.price-state.shellCoins;
      button(short>0?'還差 '+Math.ceil(short)+' 幣':'確認購買 · '+it.price+' 幣',()=>buy(it),true,short>0);
    }
    if(owns&&it.kind!=='home'){
      const on=m.hair===it.id||m.hand===it.id;
      button(on?'收起來':it.kind==='hair'?'戴上':'拿在手上',()=>{if(use(()=>dress(it,on)))close()},true);
      if(it.kind==='food')button('吃一口',()=>{
        if(!m.stock[it.id]||!use(()=>{m.stock[it.id]--;complete('taste');if(!m.stock[it.id]&&m.hand===it.id)m.hand=''}))return;
        chew=1.4;chewing=it.id;state.activeBuff={type:'speed',label:'🍡 市集散步',until:Date.now()+60000};
        close();islandPost.mark('eat');showToast('腳步變輕快了！持續 60 秒',2200);
      });
    }
    if(owns&&it.kind==='home')note.textContent+='　已收進家中佈置清單。';
    button('回上一頁',bag?bagPage:browse);
  }
  function buy(it){
    const s=current;
    if(!near(s)||chosen!==it||!offered(it,s.k)){close();showToast('攤位已換新貨，請再看一次。',2000);return}
    if(state.shellCoins<it.price||(isOne(it)&&m.stock[it.id]))return;
    if(!use(()=>{state.shellCoins-=it.price;m.stock[it.id]=(m.stock[it.id]||0)+1;dress(it)}))return;
    s.seller.motion.react('thanks');s.give=1.35;take=1.35;audio.playShardCollect(3);
    close();renderBuildCatalog();
    showToast('收到「'+it.name+'」'+(it.kind==='home'?'，可在家中佈置。':'，從「生活 › 遊園袋」取用。'),2850);
  }
  function complete(key){if(m.work[key]===1)m.work[key]=3}
  function bagPage(){
    page('我的遊園袋','買過的手作與點心都在這裡。');
    let n=0;
    for(const it of items.values())if(m.stock[it.id]>0){
      n++;
      button(it.name+(m.hand===it.id||m.hair===it.id?' · 使用中':!isOne(it)?' × '+m.stock[it.id]:''),()=>detail(it));
    }
    if(!n)note.textContent='夢想市集在主島東邊。搭上環島小火車，或從地圖傳送過去吧。';
    button('前往夢想市集',()=>{close();teleportToSpot('夢想市集',102,-38,undefined,'carnival')});
  }
  function bag(){current=null;launch();bagPage()}
  function flower(npc){
    if(m.hand!=='flowers'||!m.stock.flowers||!npc||!free55())return false;
    const aff=state.npcAffinity[npc.id]||0,gifts=state.giftsGiven;
    state.npcAffinity[npc.id]=Math.min(5,aff+1);state.giftsGiven++;
    if(!use(()=>{m.stock.flowers--;m.hand='';complete('give')})){
      state.npcAffinity[npc.id]=aff;state.giftsGiven=gifts;return false;
    }
    npc.motion?.react('thanks');islandPost.mark('gift');showToast('把花束送給了'+npc.name+'。',2000);return true;
  }
  let chewing='';
  function props(t,dt){
    const live=islandTraveller.live;
    if(!live)return;
    take=Math.max(0,take-dt);chew=Math.max(0,chew-dt);
    const hair=preview?.kind==='hair'?preview.id:m.hair;
    const hand=chew?chewing:preview&&preview.kind!=='hair'?preview.id:m.hand;
    if(hair!==visibleHair){
      if(headItem)headItem.parent?.remove(headItem);
      headItem=hair?MarketCraft.mesh(hair):null;
      if(headItem)at(glbProtagonist.bones.head,headItem,0,.325,0);
      visibleHair=hair;hatSlot.visible=!hair;
    }
    if(hand!==visibleHand){
      if(handItem)handItem.parent?.remove(handItem);
      handItem=hand?MarketCraft.mesh(hand):null;
      if(handItem){live.palms.add(handItem);handItem.scale.setScalar(1/.765)}
      visibleHand=hand;
    }
    if(handItem)handItem.visible=!state.inWater&&!state.gliding&&state.fishingPhase==='idle'&&!state.sittingSpot&&!state.sailing&&!state.trainRiding&&!state.balloonRiding&&!state.ferrisRiding&&!state.lanternHeld&&!state.emote&&!islandFete.active;
  }
  function tick(t,dt){
    elapsed=t;props(t,dt);
    if(open&&current&&!near(current,4.2))close();
    const d=(state.pos.x-108)**2+(state.pos.z+42)**2;
    if(state.inHouse||d>104*104){if(root.parent)scene.remove(root);return}
    if(!root.parent)scene.add(root);
    if(shops.length<stalls.length)booth(shops.length);
    for(const s of shops){
      const n=s.seller,dist=Math.hypot(n.x-state.pos.x,n.z-state.pos.z);
      if(dist>25&&t-(s.t||0)<.2)continue;
      const step=Math.min(.2,t-(s.t||0));s.t=t;
      n.motion.update(n,dist,t,step);
      s.give=Math.max(0,(s.give||0)-step);s.tool.visible=!s.give&&dist>3;
      if(s.k===0)s.tool.rotation.x=.39*sin(t*3.7);
      if(s.k===2)s.tool.rotation.x=.72+.55*sin(t*3.7+n.homeX);
    }
  }
  for(const [x,z,yaw] of stalls)boxWall('bay-stall',x,z,1.7,1,yaw,6.1,9.2,true);
  overlay.addEventListener('click',e=>{if(e.target===overlay)close()});
  by('bay-back').addEventListener('click',close);
  by('bay-bag').addEventListener('click',bag);
  window.addEventListener('keydown',e=>{if(open&&e.key==='Escape')close()});
  return {tick,shops,prompt,bring,bag,close,flower,complete,get open(){return open},
    get holding(){return !!handItem?.visible},get receiving(){return take},get eating(){return chew}};
})();
