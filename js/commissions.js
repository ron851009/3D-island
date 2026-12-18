'use strict';
// Share the journal's single save record with coins and legacy quests.
// The board and the NPC prompt use these same transitions and reward checks.
const islandPost=window.islandPost=(()=>{
  const {jobs,keepsakes,chats}=islandLetters;
  const byOwner=new Map(NPC_QUESTS.map(q=>[q.npcId,q]));
  for(const [npcId,npcName,icon] of [['dad','爸爸','🧣'],['mom','媽媽','🌼'],['pup','熊熊','🐾']])
    byOwner.set(npcId,{npcId,npcName,icon,family:true});
  const stamps=new Map(ISLAND_STAMPS.map(p=>[p.id,p]));
  const districts=new Map([...stamps].map(([k,v])=>[k,v.name]));
  districts.set('train','海灣小火車車站');districts.set('merchant','每日星光商船');
  const firstPlaces=['village lighthouse','village','village coral','ruins hometerrace','crystal teahouse','train carnival'];
  const first=NPC_QUESTS.map((q,i)=>({id:q.npcId,who:q.npcId,legacy:q,places:firstPlaces[i].split(' '),
    title:q.title,reward:q.reward,request:q.askLine,reply:q.doneLine}));
  const all=first.concat(jobs);
  const cards=new Map(all.map(q=>[q.id,q]));
  const old=state.post34||{};
  const data=state.post34={jobs:{},marks:{},pin:'',last:{},turn:{}};
  const marks=data.marks;
  for(const q of jobs)if(['active','done'].includes(old.jobs?.[q.id]))data.jobs[q.id]=old.jobs[q.id];
  for(const k of byOwner.keys()){
    const id=old.last?.[k];
    if(cards.get(id)?.who===k&&data.jobs[id]==='done')data.last[k]=id;
    data.turn[k]=Number.isSafeInteger(old.turn?.[k])?Math.abs(old.turn[k])%6:0;
  }
  const name=k=>byOwner.get(k).npcName;
  const icon=k=>byOwner.get(k).icon;
  const hasStamp=k=>state.stampsLog[k]===true;
  const stampCount=()=>ISLAND_STAMPS.filter(x=>hasStamp(x.id)).length;
  const wants={
    glide:'在空中展開滑翔翼',ring:'穿過滑翔挑戰的第一個光環',lift:'搭上一次上升氣流',stone:'踩響浮空島的音階石',lit:'找齊太陽碎片並在山頂點亮燈塔',
    memory:'拾起一段島民的光影記憶',shrine:'點亮一座共鳴光壇',call:'使用一次呼喚',lamp:'在表情選單舉起星燈',
    follow:'邀請一位家人或熊熊同行',meal:'和家人共餐一次',album:'在別墅翻開家庭相簿',
    plant:'播下一顆種子',water:'替菜圃澆水',harvest:'收成一次作物',
    stable:'餵農舍的小羊或小雞',pet:'和野生小動物互動一次',buddy:'邀請動物夥伴隨行',
    mill:'坐上花田風車長椅',picnic:'在手冊「音樂與天燈」鋪野餐墊',
    cook:'用料理鍋做一道料理',eat:'在料理背包享用料理，獲得加成',gift:'送一份料理給島民',
    rain:'切換到細雨天氣',flora:'找一處藏在花間的空地，回應花間的動靜',
    sail:'登上帆船',merchant:'拜訪星光商船，查看今日貨物',train:'搭一趟環島小火車',
    fish:'釣到一尾魚，登錄海釣圖鑑',pond:'在海灣星光生態池餵魚',upgrade:'到貝殼小店的工坊升級一項工具',
    chest:'用老船長的鑰匙打開沉船寶箱',charm:'戴上海風護符',skiff:'從別墅碼頭划木舟',swim:'下水游泳',
    whale:'在外海聽見星光大鯨的歌',tide:'打開東岸沙洲上的退潮寶箱',surprise:'開啟每日黃金寶箱或回歸禮盒',
    ruinsSeat:'在遺跡長椅坐下',photo:'開啟拍照模式',camp:'在珊瑚沙灘營火旁取暖',filter:'拍照模式中切換一次濾鏡',
    wheel:'搭乘摩天輪',dress:'在裝備欄或手冊實際換上新穿搭',dance:'在表情選單跳支舞',
    shop:'在貝殼小店買一樣物品',build:'親手放置一件室內或戶外家具',garden:'為別墅的花澆水',
    piano:'在鋼琴彈奏一個音',track:'從手冊選一首配樂',cape:'在高處找到風的樂器，輕輕撥動',
    crystalSeat:'坐上水晶觀星長椅',night:'欣賞星夜天色',jellySeat:'坐上水母灣觀海長椅',stars:'在別墅陽台用望遠鏡觀星',
    balloon:'搭乘熱氣球',plane:'在表情選單放紙飛機',meteor:'切換到流星雨天氣',lantern:'放飛許願天燈',fireworks:'施放一場煙火',
    bottle:'海釣撈起一封漂流瓶',cave:'在海岸岩壁間找到鯨歌的回音，停下聆聽',
    teaSeat:'在水上茶屋入座',wave:'在表情選單揮手',soak:'泡一次露天溫泉',sit:'在表情選單選擇坐下',
    pup:'為熊熊補飼料',ball:'陪熊熊玩完一場球',swing:'在別墅花樹下盪鞦韆',
    oven:'用別墅烤爐做披薩',hearth:'添火或熄滅壁爐',read:'讀一段睡前故事',play:'玩積木、騎木馬或抱小熊',
    portrait:'拍一張全家福並收進回憶相簿',ramble:'邀爸爸或媽媽同行，在戶外一起步行 18 公尺',afterglow:'和家人一起看夕陽，選一個回家的約定',
    flotilla:'參加星燈祭，和島民一起放天燈',salvo:'為海灣煙火大會選色並點火',sunny:'在向日葵花季帶蜜蜂飛過三叢花',
    wishStar:'在流星觀測夜選擇心願，等流星劃過',silver:'參加釣魚祭，成功釣起銀線月鯛',familyPicnic:'與家人分享野餐，替熊熊倒水',pod:'在洄游季看鯨魚浮出海面並聆聽鯨歌',
    atlas:'收齊群島十四枚印章',wish:'完成任何一項海島心願',badge:'獲得一枚成就徽章'
  };
  const check={
    silver:()=>!!state.fishLog.silver_bream?.count,
    ring:()=>Number.isFinite(glideChallenge.bestTime),lit:()=>state.lighthouseLit,memory:()=>v43Memories.some(m=>m.done),shrine:()=>v42Shrines.some(s=>s.lit),
    meal:()=>islandFamily.status.meals>0,harvest:()=>totalHarvested>0,
    buddy:()=>!!companionState.id,pet:()=>state.animalsFed>0,
    cook:()=>state.dishesCooked>0,gift:()=>state.giftsGiven>0,train:()=>state.trainRidden,
    fish:()=>state.fishCaught>0,upgrade:()=>WORKSHOP_DEFS.some(k=>v43Upgrades[k.id]>0),
    chest:()=>state.chestOpened,charm:()=>windCharmActive(),whale:()=>state.achievements.whale_friend,
    surprise:()=>!!state.dailyChestDate,photo:()=>state.photosTaken>0,wheel:()=>state.ferrisRidden,
    garden:()=>VillaLife.diary.garden>0,stars:()=>VillaLife.diary.stars>0,balloon:()=>state.achievements.cloud_walker,
    lantern:()=>state.lanternsLaunched>0,fireworks:()=>state.fireworksLaunched>0,bottle:()=>state.bottlesLog.length>0,
    ball:()=>islandFamily.status.games>0,swing:()=>VillaLife.diary.swing>0,oven:()=>VillaLife.diary.bakes>0,
    read:()=>VillaLife.diary.nights>0,atlas:()=>stampCount()===stamps.size,
    wish:()=>DAILY_WISHES.some(w=>w.check()),badge:()=>ACHIEVEMENTS_LIST.some(a=>state.achievements[a.id])
  };
  const seats={'花田風車長椅':'mill','水晶觀星長椅':'crystalSeat','水母灣觀海長椅':'jellySeat','水上茶屋':'teaSeat',
    '花樹遺跡長椅':'ruinsSeat','珊瑚沙灘營火':'camp','露天溫泉':'soak'};
  for(const k of Object.keys(wants))if(old.marks?.[k]===1)marks[k]=1;
  const collected=k=>stamps.has(k)?hasStamp(k):!!marks[k];
  const met=k=>k[0]==='@'?hasStamp(k.slice(1)):!!(marks[k]||check[k]?.());
  const label=k=>k[0]==='@'?'取得「'+districts.get(k.slice(1))+'」印章':
    k==='atlas'?wants[k]+'（'+stampCount()+' / '+stamps.size+'）':wants[k];
  function stats(q){
    if(q.legacy){
      const v=q.legacy.progress();
      // Riding the wheel was session-only before the board.
      return q.who==='teahost'&&marks.wheel?{cur:1,goal:1}:v;
    }
    return {cur:q.needs.reduce((n,k)=>n+Number(met(k)),0),goal:q.needs.length};
  }
  const book=q=>q.legacy?state.questState:data.jobs;
  function status(q){
    const x=book(q)[q.id];
    if(x==='done')return 'done';
    if(x!=='active')return 'available';
    const {cur,goal}=stats(q);
    return cur>=goal?'ready':'active';
  }
  if(cards.has(old.pin)&&status(cards.get(old.pin))!=='done')data.pin=old.pin;
  const signals=new Map();
  let lastPin='',warn=false;
  const pinEl=document.getElementById('post-pin');
  const pin=()=>cards.get(data.pin);
  const isFocused=q=>q.id===data.pin;
  // Resolve only when the board synchronises, never from the render loop.
  const atHome={
    album:['album','家庭相簿'],meal:['dinner','別墅餐桌'],hearth:['hearth','壁爐'],cook:['cook','別墅廚房'],
    read:['read','睡前故事'],play:['blocks','二樓積木'],pup:['feed','熊熊飯碗'],stars:['star','二樓陽台'],
    oven:['oven','露臺烤爐'],swing:['swing','後院鞦韆'],garden:['water','前庭花圃','hometerrace'],
    skiff:['skiff','別墅碼頭'],ball:['ball','後院玩球']
  };
  const starters={grandpa:'shell',grandma:'harvest',captain:'fish',teahost:'train'};
  function nearest(points,ok){
    let best,d=Infinity;
    for(const p of points){
      if(!ok(p))continue;
      const dist=(state.pos.x-p.x)**2+(state.pos.z-p.z)**2;
      if(dist<d){best=p;d=dist}
    }
    return best;
  }
  function destination(q){
    if(!q||q.plan||['ready','done'].includes(status(q)))return null;
    const k=q.legacy?starters[q.who]:q.needs.find(i=>!met(i));
    if(!k)return null;
    function point(p,label,spot,y){
      if(!p||!Number.isFinite(p.x)||!Number.isFinite(p.z))return null;
      return {x:p.x,z:p.z,y:y??p.fixedY??p.y,label,spot};
    }
    if(k.startsWith('@')||k==='atlas'){
      const p=k==='atlas'?nearest(stamps.values(),s=>!hasStamp(s.id)):stamps.get(k.slice(1));
      return p?point(p,p.name,p.id):null;
    }
    if(Object.hasOwn(atHome,k)){
      const [key,name,spot]=atHome[k];
      return point(VillaLife.locate(key),name,spot||'homeindoor');
    }
    switch(k){
      case 'shell':return point(nearest(beachShells,s=>!s.collected),'夕陽貝殼');
      case 'wheel':return point({x:ferrisX-2,z:ferrisZ+4},'摩天輪','starpark');
      case 'train':return point(window.__trainStations[0],'小火車站','train');
      case 'balloon':return balloonState.atSky?point(flightDock,'熱氣球','skyisland',SKY_ISLAND_Y):point({x:balloonBaseX,z:balloonBaseZ},'熱氣球','starpark');
      case 'stone':return point(skyPads[0],'音階石','skyisland',SKY_ISLAND_Y);
      case 'lift':return point(nearest(updrafts,()=>true),'上升氣流');
      case 'ring':return point(glideRings[0],'滑翔光環');
      case 'memory':return point(nearest(v43Memories,m=>!m.done),'光影記憶');
      case 'shrine':return point(nearest(v42Shrines,s=>!s.lit),'共鳴光壇');
      case 'plant':case 'water':case 'harvest':{
        const stage=k==='plant'?0:k==='water'?1:3;
        return point(farmPlots.find(p=>p.stage===stage)||farmPlots[0],'農莊菜圃','village');
      }
      case 'stable':return point(farmAnimals[0]?.group?.position,'農舍','village');
      case 'fish':case 'bottle':return point(harborPier,'海釣碼頭');
      case 'pond':return point(window.__bayAquarium,'生態池');
      case 'merchant':return point(starMooring,'星光商船','starship');
      case 'sail':return point(boatState,'帆船');
      case 'tide':return point(window.__v42Tide,'退潮沙洲');
      case 'surprise':return point(window.__dailyChest,'每日寶箱');
      case 'chest':return state.hasRustyKey?point(window.__treasureChest,'沉船寶箱','shipwreck'):
        point(npcs.find(n=>n.id==='captain')?.group?.position,'老船長');
    }
    const seat=restSpots.find(p=>seats[p.name]===k);
    if(seat)return point(seat,seat.name,({mill:'flowerfield',crystalSeat:'crystal',jellySeat:'jellyfish',teaSeat:'teahouse',ruinsSeat:'ruins',camp:'coral',soak:'hotspring'})[k]);
    // Menu actions, events and hidden trails keep their own clues.
    return null;
  }
  let target=null,pausedFor='';
  const route=()=>pausedFor?null:target;
  function switchGuide(){
    if(!target)return;
    pausedFor=pausedFor?'':data.pin;
  }
  const needsKey=k=>k==='captain'&&!state.hasRustyKey&&!state.chestOpened;
  // Any ready letter beats an unfinished starter. Keep the captain's
  // original key hand-off available even with a full board.
  const postButton=document.getElementById('post-btn');
  let hasReady=null,watchFirst=false;
  function sync(){
    signals.clear();
    let readyAny=false;
    watchFirst=false;
    for(const starter of first){
      if(state.questState[starter.id]!=='active')continue;
      watchFirst=true;
      if(status(starter)==='ready')readyAny=true;
    }
    for(const q of jobs){
      if(data.jobs[q.id]!=='active')continue;
      const prior=signals.get(q.who),ready=status(q)==='ready';
      if(ready)readyAny=true;
      if(!prior||(+ready*2+Number(isFocused(q)))>prior.rank)
        signals.set(q.who,{q,rank:+ready*2+Number(isFocused(q)),ready});
    }
    if(readyAny!==hasReady){
      hasReady=readyAny;
      postButton.setAttribute('aria-label',hasReady?'委託板，有委託可回報':'委託板');
      menuToggleBtn.setAttribute('aria-label',hasReady?'功能選單，有委託可回報':'功能選單');
      menuDropdownWrapEl.classList.toggle('mn-ready',hasReady);
    }
    const q=pin();
    if(pausedFor!==data.pin)pausedFor='';
    target=q&&status(q)==='active'?destination(q):null;
    let text='';
    if(q){
      const p=stats(q),s=status(q);
      text='⚑ '+q.title+' · '+(s==='ready'?'可回報':s==='available'?'待接取':p.cur+'/'+p.goal);
    }
    if(text!==lastPin){
      pinEl.hidden=!text;pinEl.textContent=text;lastPin=text;
    }
  }
  function signal(k){
    const a=signals.get(k);
    if(state.questState[k]==='done'){
      if(needsKey(k))return 'done';
      return a?(a.ready?'ready':'active'):'done';
    }
    return a?.ready||(k==='teahost'&&state.questState[k]==='active'&&marks.wheel)?'ready':getQuestStatus(k);
  }
  function persist(){
    warn=!saveJournalProgress();sync();
    return warn?' 儲存空間不足，本次進度只保留到關閉遊戲。':'';
  }
  function mark(k){
    if(!state.started||!Object.hasOwn(wants,k)||marks[k])return;
    marks[k]=1;persist();
  }
  function tick(){
    if(!state.started)return;
    if(!marks.night&&state.currentSkyMix>.78)mark('night');
    if(!marks.wish&&DAILY_WISHES.some(w=>w.check()))mark('wish');
    if(signals.size||watchFirst||data.pin)sync();
  }
  function track(id){
    const q=cards.get(id);
    if(!q||status(q)==='done')return;
    data.pin=data.pin===id?'':id;persist();return true;
  }
  function accept(id){
    const q=cards.get(id);
    if(!q||status(q)!=='available')return false;
    book(q)[id]='active';
    if(!data.pin)data.pin=id;
    persist();return true;
  }
  function deliver(id){
    const q=cards.get(id);
    if(!q||status(q)!=='ready')return false;
    book(q)[id]='done';
    if(data.pin===id)data.pin='';
    if(!q.legacy)data.last[q.who]=id;
    // Save the receipt and currency in one journal write. Do not grant
    // a bonus or play the reward twice on a late tap or repeated event.
    state.shellCoins=Math.floor((state.shellCoins||0)+q.reward);
    persist();updateCoinUI();q.legacy?.onComplete?.();
    audio.playShardCollect(5);
    return true;
  }
  function whisper(title,text,t=6.4){
    state.whisperTitle=title;state.whisperText=text;state.whisperTimer=t;
  }
  function speak(npc){
    const k=npc.id,base=cards.get(k);
    if(!base)return false;
    const starter=status(base);
    if(starter==='done'&&needsKey(k))return false;
    sync();
    const letter=signals.get(k);
    const q=starter==='ready'?base:letter?.ready?letter.q:starter!=='done'?base:
      letter&&isFocused(letter.q)&&!(k==='grandma'&&!cropSnacks)?letter.q:null;
    if(!q)return false;
    const fresh=status(q)==='available';
    if(fresh)accept(q.id);
    const face=npc.group.position.clone().add(new THREE.Vector3(0,2,0));
    if(deliver(q.id)){
      spawnBurst(face,0xffd166,22,4.8);spawnHearts(face,7);
      whisper(q.legacy?q.legacy.icon+' '+npc.name+' · 委託完成！':npc.name+' · '+q.title,q.reply,7.8);
      showToast('完成「'+q.title+'」 · +'+q.reward+' 貝殼幣'+(warn?'（僅本次有效）':''),3200);
    }else if(fresh){
      audio.playShardCollect(2);spawnHearts(face,5);
      whisper('新委託 · '+q.title,q.request);
      showToast('已接取「'+q.title+'」 · '+q.reward+' 貝殼幣',2800);
    }else{
      const {cur,goal}=stats(q);
      whisper(npc.name+' · '+q.title+'（'+cur+'/'+goal+'）',q.legacy?q.legacy.desc+' 完成後回來找我領謝禮喔！':label(q.needs.find(k=>!met(k))));
      spawnHearts(face,3);
    }
    return true;
  }
  function chat(k,base,special){
    if(special||!chats[k])return base;
    const n=data.turn[k];data.turn[k]=(n+1)%6;
    const phase=state.weatherMode==='rain'?3:state.currentSkyMix>.77?2:state.currentSkyMix>.31?1:0;
    const note=cards.get(data.last[k]);
    const reply=n%3===1&&note?'還記得「'+note.title+'」嗎？'+note.reply:
      n%3===2&&state.npcAffinity[k]>0?chats[k][4]:n===5?base:chats[k][phase];
    persist();return reply;
  }
  function nextBottle(){
    const total=BOTTLE_STORIES.length;
    for(let i=0;i<total;i++)if(!state.bottlesLog.includes(i))return i;
    return state.bottlesRead%total;
  }
  sync();
  return {all,first,cards,byOwner,name,icon,stamps,districts,keepsakes,collected,met,label,stats,status,signal,mark,tick,track,
    sit:spot=>mark(seats[spot.name]),destination,route,switchGuide,pin,isFocused,accept,deliver,speak,chat,nextBottle,sync,get warning(){return warn}};
})();
