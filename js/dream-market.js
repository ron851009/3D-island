'use strict';
// Shopkeepers live at their workstations and don't take island quest NPCs away from home.
const DreamMarket=window.DreamMarket=(()=>{
  const {sin,cos,at,group,art,wood,honey,cream,gold,blue,rose,boxWall,tau}=TideArt;
  const stalls=[
    [100,-50,.76,'小麥烤餅','bake',0xdf6a43,0x984530,0x793f25,'剛烤好的小鯨魚，要從尾巴吃還是從頭吃？','爸爸以前總會把脆脆的尾巴留給我。','能幫我試試今天的火候嗎？吃一份市集點心就好。','taste'],
    [108.6,-28.6,-3.08,'小葵花飾','flower',0xe78099,0x7ca053,0x50302d,'今天的花剛好配妳的裙子。試戴看看吧。','我把被海風吹落的花瓣夾在車票裡，打開還有一點香。','送一束花給島上的朋友，讓我知道他們喜不喜歡。','give'],
    [112,-52.5,-.35,'阿榆木作','craft',0x399787,0x875136,0x5a3734,'聽，木頭敲起來，也有海浪的聲音。','我小時候跟爸爸搭過一次摩天輪，回家就想把它做出來。','能帶一支彩葉風車穿過海橋，到對岸試試風嗎？','wind'],
    [120,-40.2,-1.715,'今日旅人攤','braid',0xb789b3,0x775789,0x5b3544,'每次靠岸，我都把最喜歡的手作放在這裡。','週一、四是海玻璃，週二、五是布藝，週三、六是星光。週日我們一起寄賣。','替我跟另外三攤的朋友聊聊天，回來說說市集的近況吧。','visit']
  ];
  const calendar=['週日合攤','玻璃','布藝','星光','玻璃','布藝','星光'];
  let shift=calendar[new Date().getDay()],checkTime=-1;
  const visitors=[],looks=[['guest',0xe89e52,0xa54d45,0x804332],['cap',0x587f99,cream,0x482929]];
  const portraits=[...stalls.map(s=>s.slice(4,8)),...looks];
  const items=new Map(MarketCraft.menu.map(([id,shop,name,price,kind,desc,theme])=>[id,{id,shop,name,price,kind,desc,theme}]));
  const m=state.market, root=new THREE.Group();
  root.name='夢想市集商家';
  // Garlands run along the shore, never through the camera's approach to a counter.
  const decor=art('seaside-garlands',({line,ball,bloom,block,tube,ring})=>{
    for(const [a,b] of [[[-6.53,-9.41],[2.48,-11.55]],[[1.82,12],[10.68,4.7]],[[-11.26,-6.61],[-14,-2.6]],[[12.84,-1.06],[11.8,3.17]]]){
      for(const [x,z] of [a,b]){
        tube(wood,x,1.475,z,.076,3,.076,10);tube(gold,x,2.859,z,.106,.088);
        ball(cream,x,3.09,z,.124,.172,.124);
        boxWall('bay-post',108+x,-42+z,.092,.092,0,6.2,9.3);
        for(let i=0;i<5;i++){
          const xx=x+.39*sin(i*2.6),zz=z+.39*cos(i*2.6);
          ball(i%2?0x86ae62:0x6a9759,xx,.18,zz,.34,.25,.32);
          bloom(xx,.39,zz,.135,i%2?cream:rose);
        }
      }
      const count=Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/.53);
      const pos=i=>[a[0]+(b[0]-a[0])*i/count,2.89-.478*sin(i*Math.PI/count),a[1]+(b[1]-a[1])*i/count];
      const angle=Math.atan2(a[1]-b[1],b[0]-a[0]);
      for(let i=0;i<count;i++){
        line(wood,...pos(i),...pos(i+1),.027);
        const [x,y,z]=pos(i+.5);
        if(i%2)ball(0xffd791,x,y-.079,z,.079,.11,.079);
        else for(let j=0;j<5;j++)block([rose,blue,gold][i%3],x,y-.047-.055*j,z,.334-j*.063,.061,.036,0,angle);
      }
    }
    for(let i=0;i<32;i++){
      const a=tau*i/32;
      block(i%2?0xe2ae75:0xf5da98,4.18*sin(a),.078,4.18*cos(a),.14,.012,.138,0,.78+a);
    }
  });
  at(root,decor,108,6.224,-42);
  const shops=[],clock=()=>new Date(),by=id=>document.getElementById(id);
  const overlay=by('bay-sheet'),panel=by('bay-content'),title=by('bay-title'),note=by('bay-note'),coins=by('bay-coins');
  let current=null,open=false,preview=null,serial=0,chosen=null;
  let headItem,handItem,visibleHand='',visibleHair='',take=0,chew=0;
  function actor(parent,x,z,yaw,style,coat,trim,hair,worker=true){
    const stand=group(parent,x,treeGround(x,z),z,yaw);
    const male=style==='craft'||style==='cap';
    const prepared=BayWorkshop.take(style);
    const motion=prepared?rigIslandVillager(null,'market',prepared):islandPortrait616(male?'captain':'painter',{style,coat,trim,hair});
    stand.add(motion.mesh);
    const n={group:stand,homeX:x,x,z,homeZ:z,baseY:stand.position.y,yaw,curYaw:yaw,motion,duty:worker?style:null};
    motion.update(n,20,0,.016);
    return n;
  }
  function booth(k){
    const [x,z,yaw,name,style,coat,trim,hair]=stalls[k];
    const g=group(root,x,6.2,z,yaw);
    const seller=actor(root,x-.28*sin(yaw),z-.28*cos(yaw),yaw,style,coat,trim,hair);
    const {counter,tool}=MarketCraft.kiosk(k,coat,trim);
    g.add(counter);
    const samples=group(g,0,0,0);
    stockTable(samples,k);
    seller.motion.joints.hand1.add(tool);
    shops[k]={g,k,x,z,yaw,seller,name,tool,samples};
  }
  function stockTable(samples,k){
    const goods=[...items.values()].filter(v=>offered(v,k));
    samples.clear();
    goods.slice(0,4).forEach((it,i)=>{
      const x=[-1.12,1.1,-.56,.616][i];
      const o=MarketCraft.mesh(it.id);
      const s=it.kind==='home'?.68:it.id==='daisy'?.85:1.12;
      o.scale.setScalar(s);if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();
      const pos=o.geometry.boundingBox.getCenter(new THREE.Vector3());
      at(samples,o,x-pos.x*s,.935-o.geometry.boundingBox.min.y*s,.673-pos.z*s);
    });
    const emblem=MarketCraft.mesh(goods[0].id);
    emblem.scale.setScalar(k===1?.54:.73);at(samples,emblem,0,k===1?.446:.36,1.08);
    if(k===1)emblem.rotation.x=Math.PI*.5;
  }
  function offered(it,k){return it.shop===k&&(!it.theme||shift==='週日合攤'||shift===it.theme)}
  function refreshDay(){
    const next=calendar[clock().getDay()];
    if(next===shift)return;
    shift=next;
    if(shops[3])stockTable(shops[3].samples,3);
    if(current?.k===3){close();showToast('旅人攤剛換好商品，來看看吧！',2200)}
  }
  function near(s,r=3.65){
    if(!s||state.inHouse||!free55()||!state.grounded||state.inWater||Math.abs(state.pos.y-6.2)>1.35)return false;
    const dx=state.pos.x-s.x,dz=state.pos.z-s.z;
    return dx*dx+dz*dz<r*r && dx*sin(s.yaw)+dz*cos(s.yaw)>1.04;
  }
  function prompt(){
    if(!root.parent||open||state.buildMode||state.pos.x<92||state.pos.x>126)return;
    const mine=PlayerStall.prompt();
    if(mine)return mine;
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
    b.addEventListener('click',()=>{if(open&&!b.disabled&&v===serial)fn()});panel.appendChild(b);return b;
  }
  function page(heading,text){
    serial++;title.textContent=heading;note.textContent=text;coins.textContent=Math.floor(state.shellCoins||0)+' 貝殼幣';
    panel.replaceChildren();panel.scrollTop=0;preview=chosen=null;
  }
  function close(){
    PlayerStall.reset();
    serial++;current=preview=chosen=null;open=false;
    overlay.hidden=true;overlay.classList.remove('open');document.body.classList.remove('at-market');
    hideFloatingJoystick();wakeView();
  }
  function bring(s){
    if(!s||!near(s))return;
    refreshDay();
    current=s;s.seller.motion.react('talk');launch();greet();
  }
  function launch(){
    open=true;overlay.hidden=false;overlay.classList.add('open');document.body.classList.add('at-market');
    cancelIslandTouches();input.jumpHeld=false;input.joyX=input.joyY=0;
    closeMenuDropdown();
  }
  function greet(){
    const s=current,row=stalls[s.k];
    page(s.name,s.k===3?shift+' · '+row[8]:row[8]);button('看看商品',browse,true);
    button('聊聊天',()=>{
      s.seller.motion.react('talk');note.textContent=row[9];
      if(m.work.visit===1&&s.k<3)use(()=>{
        m.work.stops=(m.work.stops||0)|(1<<s.k);
        if(m.work.stops===7)complete('visit');
      });
    });
    button('需要幫忙嗎？',()=>help(s));
    if(s.k===2)button(m.stock.merry?'小摩天輪已領取':'出示護照 · 小摩天輪',()=>{
      if(!m.stamps.wheel){note.textContent='去搭一整圈夕陽摩天輪，帶著護照回來，我送妳一座會轉的小摩天輪。';return}
      if(!m.stock.merry&&near(s)&&use(()=>m.stock.merry=1)){
        renderBuildCatalog();greet();s.seller.motion.react('thanks');
        note.textContent='這座送給妳，回家從佈置清單擺出來吧。';
      }
    },!!m.stamps.wheel&&!m.stock.merry,!!m.stock.merry);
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
    if(IslandPack.busy)return;
    refreshDay();if(!current)return;
    const s=current;
    if(!near(s)||chosen!==it||!offered(it,s.k)){close();showToast('攤位已換新貨，請再看一次。',2000);return}
    if(isOne(it)&&m.stock[it.id])return IslandPack.error('這件物品已經收藏了');
    if(state.shellCoins<it.price)return IslandPack.error('還差 '+(it.price-state.shellCoins)+' 貝殼幣');
    if(!use(()=>{state.shellCoins-=it.price;m.stock[it.id]=(m.stock[it.id]||0)+1;dress(it)})){
      return IslandPack.error('無法存檔，請檢查儲存空間');
    }
    close();
    const where=it.kind==='home'?'可在「家園佈置」擺放。':'可在「遊園袋」取用。';
    IslandPack.receipt({name:it.name+' +1',price:it.price,tab:'market',ids:[it.id],
      detail:'目前持有 '+m.stock[it.id]+' 件，'+where});
    s.seller.motion.react('thanks');s.give=1.35;take=1.35;audio.playShardCollect(3);
    renderBuildCatalog();
  }
  function complete(key){if(m.work[key]===1)m.work[key]=3}
  const parkBook=[
    ['wheel','夕陽摩天輪',161,-75.5,'轉完一圈後，回夢想市集找阿榆免費領木製小摩天輪。'],
    ['balloon','雲端熱氣球',149.3,-75,'抵達浮空島或搭回遊樂島。兩端都能搭乘。'],
    ['whale','飛鯨逐浪',167.85,-65.5,'按住升高，放開下降。完成飛行收到小鯨魚玩偶。'],
    ['tea','花瓣茶杯',156,-58.1,'左右滑控制杯子轉速，結束後收到茶花髮箍。'],
    ['cruise','星燈小船',170,-50.54,'途經燈橋、螢火花園、小鯨魚，搭完全程收到許願燈。'],
    ['coaster','海岸小飛車',null,null,'坐上海鷗號，在海上兜一圈！首次搭完全程就送海鷗船長髮夾。看到「快鳴笛」時輕點一次，最多收集三顆星。']
  ];
  function registerRide(ride){
    const {id,name,gx,gz,passport}=ride;
    parkBook.push([id,name,gx,gz,passport.tip,passport]);
  }
  const total=()=>parkBook.filter(([id])=>m.stamps[id]).length;
  let message='',wheel=0;
  function stamp(id,score=0,party){
    const entry=parkBook.find(row=>row[0]===id)?.[5];
    const first=!m.stamps[id],together=party??(m.family.go||islandFamily.status.follow);
    if(!first&&(!together||m.family[id])&&score<=(m.stamps[id].score||0))return '';
    if(!use(()=>{
      m.stamps[id]={score:Math.max(m.stamps[id]?.score||0,score)};
      if(together)m.family[id]=true;
      if(first){
        if(total()===1)m.stock.skyband=1;
        if(total()===3)m.stock.parkdress=1;
        if(id==='whale')m.stock.plush=1;
        if(id==='tea')m.stock.petal=1;
        if(id==='cruise')m.stock.wishlamp=1;
        if(id==='coaster')m.stock.gullpin=1;
        if(entry?.prize)m.stock[entry.prize]=1;
      }
    }))return '儲存失敗，這次無法留章。';
    const n=total();
    if(!first)return '';
    const gift=entry?items.get(entry.prize).name:{wheel:'找阿榆領小摩天輪',balloon:'雲端旅程',whale:'小鯨魚玩偶',tea:'茶花髮箍',cruise:'許願燈',coaster:'海鷗船長髮夾'}[id];
    return '護照 '+n+'/'+parkBook.length+' · '+gift+({1:'、氣球髮箍',3:'、星潮遊園裙',5:'、星潮合照框'}[n]||'');
  }
  function wheelProgress(dt){
    wheel+=dt;
    if(!message&&wheel>=tau/.24)message=stamp('wheel')||'已完成一圈';
    return message||'集章還有 '+Math.ceil(tau/.24-wheel)+' 秒';
  }
  function trip(x,z,target='starpark'){
    if(!free55()){note.textContent='先結束目前的活動，再出發吧。';return false}
    const name=target===wishArrival.id?wishArrival.name:target==='starpark'?'星潮遊樂島':'夢想市集';
    close();teleportToSpot(name,x,z,undefined,target);return true;
  }
  function passport(){
    page('遊園護照　'+total()+'/'+parkBook.length,'集 1 章送氣球髮箍，3 章送星潮遊園裙，5 章開啟合照框。愛心代表和家人一起體驗過。');
    for(const entry of parkBook){
      const [id,name,x,z,tip,extra]=entry,v=m.stamps[id];
      button((v?'✓ ':'○ ')+name+(m.family[id]?' ♡':''),()=>{
        const rec=v&&(id==='whale'||id==='coaster'||extra?.stars)?'　最高 '+v.score+' 顆星。':v&&id==='tea'?'　最多 '+v.score+' 圈。':v&&id==='cruise'?'　最多點亮 '+v.score+' 盞。':'';
        page(name,tip+rec);
        if(id==='wheel'&&v&&!m.stock.merry)button('前往阿榆木作',()=>trip(111.1,-50.1,'carnival'),true);
        button(extra?.destination||'前往搭乘區',()=>{
          if(extra){
            if(trip(x,z,extra.island)){
              state.camYaw=extra.yaw;state.camPitch=.285;state.facing=state.camYaw+Math.PI;
              state._smoothCamTarget=null;
            }
            return;
          }
          if(id!=='coaster')return trip(x,z);
          if(trip(CoastTrack.gx,CoastTrack.gz)){
            state.camYaw=-.92;state.camPitch=.25;state.facing=Math.PI-.92;
            state._smoothCamTarget=null;
          }
        },true);
        button('回護照',passport);
      });
    }
    button('回遊園袋',bagPage);
  }
  function goFamily(){
    page('一起去星潮',m.family.go?'全家同遊已開啟。搭設施時全家集合，下來後恢復原本的同行安排。想合照時，點「去草坪拍全家福」。':'邀請爸爸、媽媽和熊熊一起搭設施。也能從家人選單單獨邀請一位同行。');
    button(m.family.go?'結束全家同遊':'邀請全家同遊',()=>{if(use(()=>m.family.go=!m.family.go))goFamily()},true);
    button('去草坪拍全家福',()=>{
      if(!free55())return;
      if(trip(160,-65.5)){
        state.camYaw=-.21;state.camPitch=.093;state.facing=-.21;state._smoothCamTarget=null;
        setPhotoMode(true,true);
      }
    });
    if(total()>=5)button(m.family.noFrame?'開啟星潮合照框':'關閉星潮合照框',()=>{if(use(()=>m.family.noFrame=!m.family.noFrame))goFamily()});
    button('回遊園袋',bagPage);
  }
  function bagPage(){
    page('我的遊園袋','買過的手作與點心都在這裡。');
    const mine=MarketLedger.current();
    button((PlayerStall.near()?'我的攤位':'前往我的攤位')+(mine.open?' · '+MarketLedger.units(mine)+' 份':''),PlayerStall.visit,true);
    button('遊園護照　'+total()+'/'+parkBook.length,passport,true);
    button(m.family.go?'全家同遊中 · 合照':'全家同遊與合照',goFamily);
    if(m.stock.parkdress)button('星潮遊園裙 · 試穿',()=>{close();window.islandGear.open(false,'outfitId','parkdress')});
    let n=0;
    for(const it of items.values())if(m.stock[it.id]>0){
      n++;
      button(it.name+(m.hand===it.id||m.hair===it.id?' · 使用中':!isOne(it)?' × '+m.stock[it.id]:''),()=>detail(it));
    }
    if(!n&&!total())note.textContent='夢想市集在主島東邊。搭上環島小火車，或從地圖傳送過去吧。';
    button('前往夢想市集',()=>trip(102,-38,'carnival'));
    button('前往星潮遊樂島',()=>trip(154,-62));
    button('前往'+wishArrival.name,()=>trip(wishArrival.x,wishArrival.z,wishArrival.id));
  }
  function bag(){current=null;launch();bagPage()}
  function flower(npc){
    if(m.hand!=='flowers'||!m.stock.flowers||!npc||!free55())return false;
    const aff=state.npcAffinity[npc.id]||0,gifts=state.giftsGiven;
    state.npcAffinity[npc.id]=aff||1;state.giftsGiven++;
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
      if(headItem)at(glbProtagonist.bones.head,headItem,0,hair==='clip'||hair==='gullpin'||hair==='starpin'||hair==='dolphinpin'||hair==='daisy'?.325:.371,0);
      visibleHair=hair;hatSlot.visible=!hair;
    }
    if(hand!==visibleHand){
      if(handItem)handItem.parent?.remove(handItem);
      handItem=hand?MarketCraft.mesh(hand):null;
      if(handItem){
        live.palms.add(handItem);handItem.scale.setScalar(1/.765);
        if(hand==='windmill'){
          handItem.geometry=MarketCraft.mesh('stem').geometry;
          at(handItem,MarketCraft.mesh('rotor'),0,.357,0);
        }
      }
      visibleHand=hand;
    }
    if(handItem&&hand==='windmill'){
      handItem.children[0].rotation.z-=dt*(Math.hypot(state.vel.x,state.vel.z)>1?7:2.2);
    }
    if(handItem)handItem.visible=!window.IslandFriends?.active?.carrying&&!state.inWater&&!state.gliding&&state.fishingPhase==='idle'&&!state.sittingSpot&&!state.sailing&&!state.trainRiding&&!state.balloonRiding&&!state.ferrisRiding&&!state.lanternHeld&&!state.emote&&!islandFete.active;
  }
  // Two shoppers follow different routes, stopping to exchange a gift and to rest.
  const routes=[
    [[103.2,-46.9,5,0],[106,-43],[110,-42.7],[113.2,-45],[120,-47.35],[139,-56.46,3],[120,-47.35],[113,-44.3],[109,-39.6],[107.46,-31.3,6,1],[107.6,-39],[104.5,-45.7]],
    [[110.24,-49.92,6,2],[108.6,-43.9],[111.7,-40.4],[117.64,-39.65,6,3],[115.6,-38.8],[113.25,-34.7],[113.25,-32.72,6,'sit'],[113.25,-34.7],[111.5,-38],[107,-43.5]]
  ];
  function arrive(k){
    const [x,z]=routes[k][0];
    const n=actor(root,x,z,Math.PI,...looks[k],false);
    n.route=routes[k];n.step=0;n.t=-1;n.wait=0;n.speed=k?.982:1.11;
    const bag=art('paper-bag',({block,ring,bloom})=>{
      ring(wood,0,-.07,0,.077,.012,14,0);
      block(k?blue:rose,0,-.204,0,.203,.214,.153);bloom(0,-.189,.084,.061,cream);
      block(cream,0,-.1,0,.22,.043,.16);
    });
    n.motion.joints.hand1.add(bag);bag.visible=false;n.bag=bag;
    visitors.push(n);
    if(k===1){
      const seat=art('guest-seat',({line,block})=>{
        for(const s of [-1,1])for(const v of [-1,1])
          line(wood,s*.62,.002,v*.147,s*.62,v<0?.409:.94,v*.147,.068);
        for(let i=-1;i<=1;i++)block(honey,0,.395,i*.148,1.57,.064,.137);
        for(let j=0;j<2;j++)block(blue,0,.698+j*.143,.184,1.57,.124,.086);
      });
      at(root,seat,113.25,6.2,-32.72);
    }
  }
  boxWall('shopper-seat',113.25,-32.72,.82,.255,0,6.2,7.2);
  function browseWalk(n,t){
    const dist=Math.hypot(n.x-state.pos.x,n.z-state.pos.z);
    if(dist>64){n.group.visible=false;return}
    if(t-n.t<(dist>25?.16:.024))return;
    const dt=Math.min(.19,t-n.t);n.t=t;
    const detour=StallGuests.destination(n);
    const [x,z,wait,action]=detour||n.route[n.step];
    let dx=x-n.x,dz=z-n.z,d=Math.hypot(dx,dz),target=n.curYaw;
    if(d>.038){
      const step=Math.min(d,dt*n.speed);
      target=Math.atan2(dx,dz);
      const fx=n.x+dx/d*step,fz=n.z+dz/d*step;
      if(dist<1.22&&Math.abs(state.pos.y-n.baseY)<1.6&&n.pause<1.1&&Math.hypot(fx-state.pos.x,fz-state.pos.z)<dist){
        n.pause+=dt;
      }else{
        n.x=fx;n.z=fz;
        if(dist<1.15&&n.pause>=1.1)n.dodge=.69;
        if(dist>1.55)n.pause=0;
      }
    }else if(detour){
      target=Math.PI;
      StallGuests.atCounter(n,dt);
    }else{
      n.wait+=dt;n.pause=0;
      if(action==='sit'){target=Math.PI;n.seated=n.wait>1.05&&n.wait<wait-.4}
      else if(action!==undefined){
        const s=shops[action];target=Math.atan2(s.x-n.x,s.z-n.z);
        if(n.wait<dt+.001){s.seller.motion.react('talk');n.bag.visible=false}
        if(n.wait>=2.63&&n.wait-dt<2.63){
          s.seller.motion.react('thanks');n.motion.react('thanks');n.bag.visible=true;s.give=1;
        }
      }
      if(!wait||n.wait>wait){n.wait=0;n.step=(n.step+1)%n.route.length}
    }
    const turn=wrapAngle(target-n.curYaw);
    n.curYaw+=Math.min(3.8*dt,Math.max(-3.8*dt,turn));
    n.group.rotation.y=n.curYaw;
    n.baseY=getWalkableHeight(n.x,n.z,n.baseY,true,.21);
    n.dodge=Math.max(0,(n.dodge||0)-dt*.48);
    n.offset=(n.offset||0)+(n.dodge-(n.offset||0))*(1-Math.exp(-dt*9));
    n.group.position.set(n.x+cos(n.curYaw)*n.offset,n.baseY,n.z-sin(n.curYaw)*n.offset);
    n.group.visible=!!detour||!(open&&dist<3.5);
    n.motion.update(n,dist,t,dt);
  }
  function tick(t,dt){
    PlayerStall.tick(t,dt);
    props(t,dt);
    if(open&&current&&!near(current,4.2))close();
    if(open&&preview&&free55())playerGroup.rotation.y=state.camYaw;
    const d=(state.pos.x-108)**2+(state.pos.z+42)**2;
    if(state.inHouse||d>104*104){if(root.parent)scene.remove(root);return}
    if(!root.parent)scene.add(root);
    if(t>checkTime){checkTime=t+3;refreshDay()}
    if(m.work.wind===1&&m.hand==='windmill'&&state.grounded&&!state.inWater&&free55()){
      if(state.pos.x>124&&state.pos.x<140&&Math.abs(state.pos.z+48+(state.pos.x-120)*11/23)<1.95)m.work.bridge=1;
      if(m.work.bridge&&state.pos.x>144&&state.pos.z<-49)use(()=>complete('wind'));
    }
    if(shops.length<stalls.length){
      if(BayWorkshop.ready(shops.length))booth(shops.length);
    }else if(visitors.length<2&&d<42*42&&BayWorkshop.ready(visitors.length+4)){
      // Keep live shoppers and worker-built models. On a browser without
      // workers, don't synchronously sculpt two new visitors on a flyover.
      if(!state.balloonRiding||TideArt.staged.has(looks[visitors.length][0]))arrive(visitors.length);
    }
    for(const v of visitors)browseWalk(v,t);

    for(const s of shops){
      const n=s.seller,dist=Math.hypot(n.x-state.pos.x,n.z-state.pos.z);
      if(n.onParade||dist>64){n.group.visible=false;continue}
      n.group.visible=true;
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
  by('family-park').addEventListener('click',()=>{islandFamily.close();current=null;launch();goFamily()});
  window.addEventListener('keydown',e=>{if(open&&e.key==='Escape')close()});
  return {sheet:{page,button,launch,close,note,trip,panel},portraits,registerRide,stamp,passport,total,wheelProgress,get wheelNote(){return message},resetWheel(){wheel=0;message=''},tick,visitors,shops,prompt,bring,bag,close,flower,complete,get open(){return open},get fitting(){return !!preview&&free55()},
    get holding(){return !!handItem?.visible},get receiving(){return take},get eating(){return chew}};
})();
