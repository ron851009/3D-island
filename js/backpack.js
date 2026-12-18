'use strict';
// This is a view of the existing saves. Nothing needs to be copied into a second inventory.
const IslandPack=(()=>{
  const by=id=>document.getElementById(id);
  const el=id=>by('pack-'+id),dialog=el('dialog'),list=el('list');
  const tabs=['food','market','owned','tools'];
  const hints={
    food:'點心可以餵動物或烹飪。料理可在營火享用，也能送給島民。',
    market:'到「生活 › 遊園袋」取用手作與點心。擺飾可在家園佈置中找到。',
    owned:'家具可在「家園佈置」擺放。衣服與頭飾可在「裝備欄」更換。',
    tools:'工坊升級會永久生效。買過的棚架可以在自己的攤位免費換回。'
  };
  const icons={food:'🍡',hair:'🎀',home:'🏡',flower:'💐',hand:'🧸'};
  let category='food',recent=[],readyAt=0;
  const isOpen=()=>dialog.classList.contains('open');
  function show(){
    if(isOpen())return;
    closeMenuDropdown();
    cancelIslandTouches();input.keys={};input.jumpHeld=false;
    dialog.classList.add('open');
    if(typeof dialog.showModal==='function')dialog.showModal();
    else dialog.setAttribute('open','');
  }
  function close(){
    dialog.classList.remove('open');
    if(dialog.open&&typeof dialog.close==='function')dialog.close();
    else dialog.removeAttribute('open');
    wakeView();
  }
  // A second finger or a rapid tap on the new button must not dismiss the receipt.
  function acknowledge(e){
    if(e.detail>0&&performance.now()<readyAt)return;
    if(e.currentTarget===el('view'))inventory(category,recent);
    else close();
  }
  function receipt({title='購買成功',name,detail,price=0,snacks=0,bonus=0,tab,ids=[],instant=false,error=false}){
    if(isOpen())return;
    category=tab;recent=ids;
    dialog.classList.toggle('pack-instant',instant);
    dialog.classList.toggle('pack-error',error);
    el('title').textContent=(error?'！':'✓ ')+title;
    el('inventory').hidden=el('close').hidden=el('balance').hidden=true;
    el('receipt').hidden=false;
    el('name').textContent=name;
    el('detail').textContent=detail;
    const cost=[];
    if(snacks)cost.push('點心 −'+snacks);
    if(price)cost.push('貝殼幣 −'+price);
    if(bonus)cost.push('心願 +'+bonus);
    cost.push('餘額 '+state.shellCoins+' 幣');
    el('cost').textContent=cost.join('  ·  ');
    el('view').hidden=!tab;
    el('ok').textContent=error?'知道了':'確定';
    readyAt=performance.now()+380;
    show();el('ok').focus({preventScroll:true});
  }
  function error(message){
    receipt({title:'交易未完成',name:message,detail:'沒有扣款或消耗物品。',error:true});
    return false;
  }
  function inventory(tab,ids=[]){
    category=tab;recent=ids;
    dialog.classList.remove('pack-error','pack-instant');
    el('title').textContent='🎒 我的背包';
    el('receipt').hidden=true;
    el('inventory').hidden=el('close').hidden=el('balance').hidden=false;
    render();show();el('close').focus({preventScroll:true});
  }
  function render(){
    el('balance').textContent='🪙 '+state.shellCoins+' 貝殼幣';
    for(const tab of tabs)el(tab).setAttribute('aria-pressed',String(tab===category));
    const rows=[],m=state.market,stand=MarketLedger.current();
    function row(id,icon,name,label){
      const entry=document.createElement('div');
      const symbol=document.createElement('span'),item=document.createElement('span'),value=document.createElement('b');
      symbol.textContent=icon;symbol.setAttribute('aria-hidden','true');
      item.textContent=name;value.textContent=label;
      entry.className='pack-row';entry.append(symbol,item,value);
      if(recent.includes(id))entry.classList.add('pack-new');
      rows.push(entry);
    }
    if(category==='food'){
      row('snacks','🌻','向日葵點心','× '+cropSnacks);
      for(const r of COOK_RECIPES){
        const n=MarketLedger.held(r.id),onSale=stand.list[r.id]?.qty||0;
        if(n>0)row(r.id,r.icon,r.name,'× '+n);
        if(onSale)row('stall-'+r.id,'🏷️',r.name,'攤上 × '+onSale);
      }
    }else if(category==='market'){
      for(const [id,,name,,kind] of MarketCraft.menu){
        const n=m.stock[id];
        if(n>0)row(id,icons[kind],name,(m.hair===id||m.hand===id?'使用中 ':'')+'× '+n);
      }
      if(m.stock.parkdress)row('parkdress','👗','星潮遊園裙',state.outfitId==='parkdress'?'已穿上':'已收藏');
    }else if(category==='owned'){
      // Include the entire rotating catalogue, even if the ship has changed stock.
      for(const it of [...SHOP_ITEMS,...MERCHANT_POOL]){
        if(it.consumable||!state.ownedShopItems[it.id])continue;
        const equipped=(it.hatId&&state.hatId===it.hatId&&!m.hair)||(it.outfitId&&state.outfitId===it.outfitId);
        row(it.id,it.icon,it.name,it.buildId?'可佈置':equipped?'已裝備':'已收藏');
      }
      if(state.hasWindCharm)row('wind','🪶','海風護符',state.charmId==='wind'?'已裝備':'已收藏');
    }else{
      for(const u of WORKSHOP_DEFS){
        if(v43Upgrades[u.id]>0)row(u.id,u.icon,u.name,'Lv.'+v43Upgrades[u.id]+' / '+u.maxLv);
      }
      MarketLedger.styles.forEach(([name,price],i)=>{
        if(price&&(stand.unlocked&(1<<i)))row('style-'+i,'⛺',name,stand.style===i?'使用中':'已解鎖');
      });
    }
    const hint=document.createElement('p');
    hint.textContent=hints[category];
    if(!rows.length)row('empty','🐚','這裡還沒有物品','');
    list.replaceChildren(...rows.filter(r=>r.classList.contains('pack-new')),
      ...rows.filter(r=>!r.classList.contains('pack-new')),hint);
    list.scrollTop=0;
  }
  for(const id of ['backpack-btn','merchant-pack-btn','shop-pack-btn']){
    by(id).addEventListener('click',()=>{if(!isOpen())inventory('food')});
  }
  for(const tab of tabs)el(tab).addEventListener('click',()=>{category=tab;recent=[];render()});
  el('close').addEventListener('click',close);
  el('view').addEventListener('click',acknowledge);
  el('ok').addEventListener('click',acknowledge);
  dialog.addEventListener('keydown',e=>{
    e.stopPropagation();
    if(e.key==='Escape'){e.preventDefault();close()}
  });
  dialog.addEventListener('cancel',e=>{e.preventDefault();close()});
  return {receipt,error,get busy(){return isOpen()}};
})();
