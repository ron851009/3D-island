'use strict';
// One shared sheet with the market. Rebuilding a page retires its prior buttons.
const PlayerStall=(()=>{
  const L=MarketLedger,{spot,current,recipes,held,guide,units,capacity,places}=L;
  const {page,button:makeButton,launch,close,note,trip,panel}=DreamMarket.sheet;
  let managing=false,atWork=false;
  // Aim between the left plate and the central riser so neither fades
  // when the camera checks the shopkeeper's torso.
  const station={x:spot.x-.45,z:spot.z-.37};
  function serve(){
    if(atWork){close();return}
    const {x,z}=station;
    collectContacts7({x,y:6.2,z},false,2);
    if(!bodyClear7(x,6.2,z)){note.textContent='攤後還有東西擋著，先從旁邊繞過去吧。';return}
    close();
    state.pos.set(x,6.2,z);state.vel.set(0,0,0);
    state.facing=playerGroup.rotation.y=.08;state.emote=null;
    state.camYaw=0;state.camPitch=.114;state._smoothCamTarget=null;
    atWork=true;
    showToast('走動就能離開攤後。點攤位可補貨或回覆出價。',2200);
  }
  function near(){
    const p=state.pos;
    return free55()&&state.grounded&&!state.inHouse&&!state.inWater&&state.fishingPhase==='idle'&&
      Math.abs(p.y-6.2)<1.28&&(p.x-spot.x)**2+(p.z-spot.z)**2<3.45**2;
  }
  function button(label,fn,primary=false,disabled=false){
    return makeButton(label,()=>{if(!managing||!near()){close();return}fn()},primary,disabled);
  }
  function prompt(){
    if(near())return {type:'myStall',valid55:near,label:StallGuests.offer()?'回覆客人出價':current().open?'照看我的攤位':'我的攤位 · 開攤'};
  }
  function enter(){
    if(!near())return;
    launch();managing=true;panel.classList.add('stall-panel');home();
  }
  function visit(){
    if(near()){enter();return}
    if(trip(spot.x-.87,spot.z+2.42,'carnival')){
      state.camYaw=0;state.camPitch=.2;state.facing=Math.PI;state._smoothCamTarget=null;
    }
  }
  function act(ok,msg){
    home(ok?msg:'未能完成，已保留原本的物品和金額。');
  }
  function camp(){
    const p=window.__cookingSpot;
    if(p&&free55()){
      close();teleportToSpot('海灣營火',p.x,p.z+2.25,undefined,'village');
      state.camYaw=0;state.camPitch=.25;state.facing=Math.PI;
    }
  }
  function home(msg){
    const b=current(),n=units(b);
    const q=StallGuests.offer();
    if(q&&!msg){
      const who=StallGuests.guests[q.guest].name,dish=recipes.get(q.id).name;
      page(who+' 想議價',dish+' 標價 '+q.price+' 幣。「可以算我 '+q.offer+' 幣嗎？」只折這一份。');
      button('成交 · '+q.offer+' 幣',()=>act(StallGuests.answer(q,true),'已交貨，剩下的料理照原價賣。'),true);
      button('維持原價',()=>act(StallGuests.answer(q,false),'對方先去散步了。'));
      button('管理攤位',()=>home('變更攤位會取消這筆問價。'));
      return;
    }
    page(L.signs[b.sign]+(b.open?' · 營業中':' · 休息中'),msg||(b.open?'攤上 '+n+'／'+capacity+' 份 · '+L.shifts[b.duty]+(b.dog?'，熊熊陪伴':'')+'。'+(n?'關閉面板後開始販售。':'挑幾份料理來賣吧。'):'把營火或家裡做好的料理，帶來市集賣給旅人。'));
    if(!b.open){
      button('掛牌開攤',()=>act(L.toggle(b.revision,true),'開張了！從背包挑選料理，賣不完的收攤時退回。'),true);
      button('前往海灣營火',camp);
      return;
    }
    button(n?'商品與價格 · '+n+' 份':'從背包上架',stock,true);
    button('招牌與陳列',decor);
    button('家人幫忙',family);
    button(atWork?'繼續顧攤':'到攤後顧攤',serve);
    button('營業紀錄',report);
    button(L.order(b)?'熟客訂單 · 有新單':'熟客訂單',orders);
    button('收攤',()=>{
      page('準備收攤','收回剩餘 '+n+' 份料理，已賺的貝殼幣會保留。');
      button('確認收攤',()=>act(L.toggle(b.revision,false),'已收攤，退回 '+n+' 份料理。'),true);
      button('繼續營業',home);
    });
  }
  function family(){
    const b=current();
    const change=(id,dog)=>{
      if(!L.assign(b.revision,id,dog)){home('沒有更改顧攤安排。');return}
      family();
    };
    const busy=b.duty!=='self'&&!StallGuests.helper(b,islandFamily.companion);
    page('家人幫忙',busy?'顧攤的人正在跟隨妳。先取消同行，或改請爸媽輪班。':
      '自己顧攤請留在 7 公尺內。爸媽可代售，輪班每賣 2 份換手。跟隨、返家與同遊優先，背景和離線暫停。');
    for(const [id,name] of Object.entries(L.shifts)){
      const active=b.duty===id;
      button(name+(active?' ✓':''),()=>change(id,b.dog),active,active);
    }
    button(b.dog?'讓熊熊休息':'熊熊來陪我',()=>change(b.duty,!b.dog));
    button('回到攤位',home);
  }
  function report(){
    const b=current(),guests=StallGuests.guests;
    page(L.rewards[L.level(b)]+' · 聲望 '+b.rep,
      '售出 '+b.sold+' 份 · 營收 '+b.income+' 幣（未扣成本）。聲望越高，客人越願意多付一點。');
    button('熟客訂單',orders,true);button('回到攤位',home);
    for(const h of b.history){
      const item=document.createElement('div');
      item.className='stall-line';
      item.textContent=h.day.slice(5)+' '+guests[h.guest].name+(h.special?' 預訂':'')+' · '+recipes.get(h.id).name+'　＋'+h.paid;
      panel.appendChild(item);
    }
  }
  function orders(){
    const b=current(),q=L.order(b);
    const visits=StallGuests.guests.map((a,k)=>a.name+' '+b.regulars[k]+' 次'+(b.regulars[k]>=2?' ♡':'')).join('　');
    if(!q){
      page('熟客訂單',visits+'。'+(b.filled>=islandDateKey()?'今日已交貨。下次換日再來吧！':'同一人購買兩次就會成為熟客，從此每天有一份預訂。'));
    }else{
      const who=StallGuests.guests[q.guest].name,r=recipes.get(q.id);
      page(who+' 的預訂',r.icon+' '+r.name+' × 1，報酬 '+q.paid+' 幣、聲望 ＋3。只從背包取貨，每個遊戲日限一單。');
      button(held(q.id)?'交貨 · ＋'+q.paid+' 幣':'背包還缺 1 份',()=>{
        if(q.day!==islandDateKey()){home('已換日，請重新查看今天的訂單。');return}
        act(L.deliver(q),who+' 收到料理了，入帳 '+q.paid+' 幣。');
      },true,!held(q.id));
      button('前往海灣營火',camp);
    }
    button('回到攤位',home);
  }
  function decor(){
    const b=current();
    const use=(key,v)=>{
      if(IslandPack.busy)return;
      const buying=key==='style'&&!(b.unlocked&(1<<v));
      if(!L.decorate(b.revision,key,v)){
        home('變更失敗，未扣款。');
        if(buying)IslandPack.error('未能購買棚架，請重新查看攤位');
        return;
      }
      if(buying){
        const [name,price]=L.styles[v];
        IslandPack.receipt({name:'⛺ '+name,price,tab:'tools',ids:['style-'+v],
          detail:'新棚架已啟用，以後可免費換回。'});
      }
      decor();
    };
    page('招牌與陳列','招牌和餐架可自由調整。新棚架只需買一次，換回原款免費。');
    button('換招牌 · '+L.signs[b.sign],()=>use('sign',(b.sign+1)%L.signs.length));
    button(b.raised?'改為平鋪':'換雙層餐架',()=>use('raised',!b.raised));
    L.styles.forEach(([title,cost],i)=>{
      const owned=b.unlocked&(1<<i),active=i===b.style;
      button(title+(active?' ✓':owned?'':' · '+cost+' 幣'),()=>{
        if(owned){use('style',i);return}
        page(title,i===1?'桃色布篷，邊上開滿小花。':'靛藍垂旗，弧線上掛著一串暖燈。');
        const short=cost-state.shellCoins;
        button(short>0?'還差 '+short+' 幣':'購買 · '+cost+' 幣',()=>use('style',i),true,short>0);
        button('返回',decor);
      },active,active);
    });
    button('回到攤位',home);
  }
  function stock(){
    const b=current(),full=units(b)>=capacity||Object.keys(b.list).length>=places;
    const goods=COOK_RECIPES.filter(r=>held(r.id)||b.list[r.id]);
    page('料理陳列',!goods.length?'背包裡還沒有料理。到營火煮一杯桂花海風茶，只需 15 幣。':
      '最多 '+places+' 種、共 '+capacity+' 份。點選商品可補貨、調價或下架。');
    for(const r of goods){
      const row=b.list[r.id];
      const tag=row?'攤上 '+row.qty+' 份 · 每份 '+row.price+' 幣':'背包 '+held(r.id)+' 份';
      button(r.icon+' '+r.name+'\n'+tag,()=>editor(r),!!row,!row&&full);
    }
    button('前往海灣營火',camp,!goods.length);
    button('回到攤位',home);
  }
  // Steppers keep the iPhone keyboard off the world view.
  function counter(label,min,max,initial,change){
    let value=initial;
    const row=document.createElement('div'),out=document.createElement('output');
    row.className='stall-step';panel.appendChild(row);
    const minus=button('−',()=>set(value-1)),plus=button('＋',()=>set(value+1));
    minus.setAttribute('aria-label','減少'+label);plus.setAttribute('aria-label','增加'+label);
    row.append(minus,out,plus);
    function set(n){
      value=Math.max(min,Math.min(n,max));
      out.textContent=label+'　'+value;
      minus.disabled=value===min;plus.disabled=value===max;change(value);
    }
    set(initial);
  }
  function editor(r){
    const b=current(),old=b.list[r.id],suggest=guide(r),n=old?.qty||0;
    let qty=n||1,price=old?.price||suggest,submit;
    page(r.name,'背包 '+held(r.id)+' 份 · 攤上 '+n+' 份。每份估計成本 '+L.cost(r)+' 幣，建議售價 '+suggest+' 幣。');
    function refresh(){
      if(!submit)return;
      submit.disabled=qty===n&&old?.price===price;
      submit.textContent=(price>suggest*1.3?'偏高 · ':price<L.cost(r)?'低於成本 · ':'')+(n?'確認調整':'確認上架');
    }
    counter('攤上份數',1,Math.min(n+held(r.id),n+capacity-units(b)),qty,v=>{qty=v;refresh()});
    counter('每份售價',1,2*suggest,price,v=>{price=v;refresh()});
    submit=button('',()=>act(L.setListing(b.revision,r.id,qty,price),r.name+' × '+qty+' · 每份 '+price+' 幣。點「到攤後顧攤」或關閉面板等客人來逛。'),true);
    refresh();
    button('返回',stock);
    if(old)button('全部下架',()=>act(L.setListing(b.revision,r.id,0,old.price),'已退回 '+n+' 份'+r.name+'。'));
  }
  function tick(t,dt){
    if(atWork&&(!current().open||!near()||(state.pos.x-station.x)**2+(state.pos.z-station.z)**2>.09))atWork=false;
    if(managing&&!near())close();
    StallArt.tick();
    StallGuests.tick(dt);
  }
  return {prompt,enter,visit,tick,near,get atWork(){return atWork},reset(){managing=false;panel.classList.remove('stall-panel')}};
})();
