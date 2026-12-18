'use strict';
const COOK_RECIPES = [
        { id: 'pancake', icon: '🥞', name: '向日葵鬆餅', snacks: 1, coins: 0, buffType: 'speed', buffSec: 90, buffLabel: '🏃 輕盈疾走（跑速+25%）', desc: '蓬鬆金黃的晨光鬆餅，吃下後腳步變得輕快無比！' },
        { id: 'fishsoup', icon: '🍲', name: '夕陽鮮魚湯', snacks: 1, coins: 10, buffType: 'glide', buffSec: 90, buffLabel: '🪂 順風長翔（滑翔+25%）', desc: '鮮甜海魚熬煮的暖湯，讓滑翔翼乘風飛得更遠。' },
        { id: 'osmanthustea', icon: '🍵', name: '桂花海風茶', snacks: 0, coins: 15, buffType: 'charm', buffSec: 90, buffLabel: '🐾 動物親和（動物主動靠近）', desc: '清香茶氣能讓島上的兔子、狐狸與花貓都喜歡靠近你。' },
        { id: 'sundae', icon: '🍨', name: '海島草莓聖代', snacks: 1, coins: 15, buffType: 'speed', buffSec: 120, buffLabel: '🏃 輕盈疾走（跑速+25%）', desc: '冰涼酸甜的草莓聖代，最適合在海島跑跳探險！' },
        { id: 'grilledshell', icon: '🐚', name: '星光奶油烤扇貝', snacks: 0, coins: 20, buffType: 'glide', buffSec: 120, buffLabel: '🪂 順風長翔（滑翔+25%）', desc: '奶油焦香融合海潮氣息，御風滑翔充滿力量。' },
        { id: 'honeybread', icon: '🥐', name: '蜂蜜海鹽可頌', snacks: 1, coins: 12, buffType: 'charm', buffSec: 120, buffLabel: '🐾 動物親和（動物主動靠近）', desc: '剛出爐的酥脆可頌，連小鹿都會聞香跑來撒嬌。' },
        { id: 'bento', icon: '🍱', name: '夕陽群島野餐便當', snacks: 2, coins: 20, buffType: 'all', buffSec: 150, buffLabel: '✨ 全能海風祝福（跑速＆滑翔+22%）', desc: '集結海陸美味的豪華便當，是島民們最愛的伴手禮。' },
        { id: 'fondue', icon: '🫕', name: '極光星夜暖心鍋', snacks: 2, coins: 30, buffType: 'all', buffSec: 180, buffLabel: '✨ 全能海風祝福（跑速＆滑翔+22%）', desc: '適合在星空下享用的暖胃鍋物，全屬性祝福持續 3 分鐘！' }
      ];
// The counter has its own reservations. No inventory is ever inferred from milestones.
const MarketLedger=(()=>{
  // Leave room for both the planter at (105.5, -51.1) and the owner.
  const spot={x:106,z:-49.4};
  const zone={x:spot.x,z:spot.z+.52,w:2.37,d:2.17,c:1,t:0};
  const current=()=>state.market.stand;
  const recipes=new Map(COOK_RECIPES.map(r=>[r.id,r]));
  const count=n=>Number.isSafeInteger(n)&&n>=0?n:0;
  const held=id=>count(state.dishBag[id]);
  const units=b=>Object.values(b.list).reduce((n,row)=>n+row.qty,0);
  const capacity=6,places=3;
  // The supply shop sells five snacks for 30 shells.
  const cost=r=>r.coins+6*r.snacks;
  const guide=r=>cost(r)+(r.snacks===2?7:5);
  const priceOK=(r,n)=>Number.isSafeInteger(n)&&n>=1&&n<=guide(r)*2;
  const signs=['日光食堂','花見小舖','星夜廚房'];
  const styles=[['海風帆布',0],['花園棚架',35],['星燈夜市',65]];
  const shifts={self:'自己顧攤',dad:'爸爸顧攤',mom:'媽媽顧攤',relay:'爸媽輪班'};
  const rewards=['初次開張','街坊好味','海灣名店','星潮招牌'];
  const level=b=>b.rep>=20?3:b.rep>=9?2:b.rep>=3?1:0;
  const isDay=v=>typeof v==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(v);
  function restore(raw){
    const v=raw||{};
    const b={open:v.open===true,revision:count(v.revision),list:{},sold:count(v.sold),income:count(v.income)};
    b.duty=b.open&&typeof v.duty==='string'&&Object.hasOwn(shifts,v.duty)?v.duty:'self';
    b.dog=b.open&&v.dog===true;b.rotation=count(v.rotation)%4;
    b.rep=count(v.rep);b.regulars=[count(v.regulars?.[0]),count(v.regulars?.[1])];
    b.filled=isDay(v.filled)?v.filled:'';
    b.history=Array.isArray(v.history)?v.history.filter(t=>t&&recipes.has(t.id)&&
      [0,1].includes(t.guest)&&count(t.paid)>0&&t.paid<=2*guide(recipes.get(t.id))&&
      isDay(t.day)).slice(0,6):[];
    b.unlocked=(count(v.unlocked)&7)|1;
    b.style=styles[count(v.style)]&&(b.unlocked&(1<<count(v.style)))?count(v.style):0;
    b.sign=signs[count(v.sign)]?count(v.sign):0;
    b.raised=v.raised===true;
    if(b.open&&v.list&&typeof v.list==='object'){
      for(const [id,row] of Object.entries(v.list)){
        const r=recipes.get(id);
        if(!r||!count(row?.qty)||row.qty>capacity-units(b)||Object.keys(b.list).length>=places)continue;
        b.list[id]={qty:row.qty,price:priceOK(r,row.price)?row.price:guide(r)};
      }
    }
    return b;
  }
  // Commit the till, reserved dishes and spendable dishes with ONE journal write.
  // Don't replace state.market, which is also held by the four other shops.
  function change(revision,edit){
    const old=current(),coins=state.shellCoins,bag=state.dishBag;
    if(old.revision!==revision||!Number.isSafeInteger(revision+1))return false;
    const next=JSON.parse(JSON.stringify(old)),draft={coins,bag:{...bag}};
    if(!edit(next,draft)||!Number.isSafeInteger(draft.coins)||draft.coins<0||
       ![next.income,next.sold,next.rep,...next.regulars].every(Number.isSafeInteger))return false;
    for(const id of recipes.keys())if(id in draft.bag&&count(draft.bag[id])!==draft.bag[id])return false;
    next.revision++;
    state.market.stand=next;state.shellCoins=draft.coins;state.dishBag=draft.bag;
    if(!saveJournalProgress()){
      state.market.stand=old;state.shellCoins=coins;state.dishBag=bag;
      return false;
    }
    updateCoinUI();
    return true;
  }
  function toggle(rev,on){
    return change(rev,(b,draft)=>{
      if(typeof on!=='boolean'||on===b.open)return false;
      if(!on){
        for(const [id,row] of Object.entries(b.list))draft.bag[id]=held(id)+row.qty;
        b.list={};b.duty='self';b.dog=false;b.rotation=0;
      }
      b.open=on;return true;
    });
  }
  function setListing(rev,id,qty,price){
    const r=recipes.get(id);
    if(!r||!priceOK(r,price)||!Number.isSafeInteger(qty)||qty<0)return false;
    return change(rev,(b,draft)=>{
      const prev=b.list[id],diff=qty-(prev?.qty||0);
      if(!b.open||(!prev&&(!qty||Object.keys(b.list).length>=places))||
         (prev&&diff===0&&price===prev.price)||diff>held(id)||units(b)+diff>capacity)return false;
      if(qty)b.list[id]={qty,price};
      else delete b.list[id];
      draft.bag[id]=held(id)-diff;
      return true;
    });
  }
  // A quote belongs to exactly one revision. Even the second customer for the
  // last plate must look again after a sale, edit, closure or restock.
  function sell(q){
    if(!q||!recipes.has(q.id)||![0,1].includes(q.guest))return false;
    return change(q.revision,(b,draft)=>{
      const row=b.list[q.id];
      if(!b.open||!row||row.qty<1||row.price!==q.price)return false;
      const paid=q.offer??q.price;
      if(!Number.isSafeInteger(paid)||paid<1||paid>q.price)return false;
      if(--row.qty===0)delete b.list[q.id];
      record(b,draft,q.id,q.guest,paid,false);
      return true;
    });
  }
  function record(b,draft,id,guest,paid,special){
    draft.coins+=paid;b.sold++;b.income+=paid;
    if(b.duty==='relay'&&!special)b.rotation=(b.rotation+1)%4;
    b.rep+=special?3:1;b.regulars[guest]++;
    b.history.unshift({day:islandDateKey(),id,guest,paid,special});
    if(b.history.length>6)b.history.length=6;
  }
  // One optional order per island day. Only hand over an unlisted dish,
  // never draw from food already promised at the counter.
  function order(b){
    const day=islandDateKey();
    if(!b.open||day<=b.filled)return null;
    const friends=[0,1].filter(k=>b.regulars[k]>=2);
    if(!friends.length)return null;
    const seed=Math.floor(Date.parse(day)/86400000);
    const guest=friends[seed%friends.length];
    const favorites=StallGuests.guests[guest].likes;
    const id=favorites[seed%favorites.length];
    return {day,guest,id,paid:guide(recipes.get(id))+8,revision:b.revision};
  }
  function deliver(request){
    if(!request)return false;
    return change(request.revision,(b,draft)=>{
      const actual=order(b);
      if(!actual||actual.day!==request.day||actual.guest!==request.guest||
         actual.id!==request.id||actual.paid!==request.paid||held(actual.id)<1)return false;
      draft.bag[actual.id]--;b.filled=actual.day;
      record(b,draft,actual.id,actual.guest,actual.paid,true);
      return true;
    });
  }
  function assign(rev,duty,dog){
    return change(rev,b=>{
      if(!b.open||typeof duty!=='string'||!Object.hasOwn(shifts,duty)||typeof dog!=='boolean'||
         (b.duty===duty&&b.dog===dog))return false;
      if(b.duty!==duty)b.rotation=0;
      b.duty=duty;b.dog=dog;
      return true;
    });
  }
  function decorate(rev,key,value){
    return change(rev,(b,draft)=>{
      if(key==='style'&&Number.isInteger(value)&&styles[value]){
        if(!(b.unlocked&(1<<value))){
          draft.coins-=styles[value][1];b.unlocked|=1<<value;
        }
      }else if(!(key==='sign'&&Number.isInteger(value)&&signs[value])&&
        !(key==='raised'&&typeof value==='boolean'))return false;
      if(value===b[key])return false;
      b[key]=value;return true;
    });
  }
  return {spot,zone,current,restore,toggle,setListing,sell,assign,shifts,decorate,styles,signs,order,deliver,rewards,level,recipes,held,units,capacity,places,cost,guide};
})();
state.market.stand=MarketLedger.restore();
