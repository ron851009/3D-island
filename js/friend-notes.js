'use strict';
// Only authored replies and one landmark or meeting place survive a reload.
// No clock, invitation history, score, inventory duplication or text from a save.
const FriendNotes=(()=>{
  const talks={
    grandpa:['sea','light'],grandma:['basket'],captain:['fishing'],
    teahost:['cake','tea'],scholar:['stars','listen'],painter:['wind']
  };
  const haunts={
    rabbit:[[-6,18.9],[-10,16],[4,22],[-22,-6],[-18,12],[9,12]],
    deer:[[-9,8],[13,2],[-18,-16]],fox:[[-22,-10],[8,-14],[-14,-24]],
    turtle:[[24,65],[29,71]],crab:[[15,22],[19,21],[23,15],[12,26],[28,12]],
    cat:[[-72,15],[-79,8]]
  };
  const homes=new Map(),places={ruins:'花樹下',teahouse:'茶屋',crystal:'觀星台',coral:'珊瑚沙灘',
    village:'海灣',lighthouse:'燈塔',carnival:'市集',flowerfield:'花田'};
  for(const [kind,points] of Object.entries(haunts))points.forEach(([x,z],i)=>{
    const id=kind==='cat'?['blossomCat','dialCat'][i]:kind+i;
    homes.set(id,{x,z,kind});
  });
  const empty=()=>({friends:{},seen:[],place:''});
  function decode(id,v){
    if(!v||typeof v!=='object')return;
    if(Object.hasOwn(talks,id)){
      if(!talks[id].includes(v.event))return;
      const o={event:v.event};
      if(v.again===true)o.again=true;
      if(v.event==='fishing'&&['silver','blue'].includes(v.fish))o.fish=v.fish;
      return o;
    }
    const h=homes.get(id);
    if(!h||!['walk','pet','play','share','rest','find'].includes(v.event))return;
    const p={event:v.event};
    if(v.again===true)p.again=true;
    if(v.food==='sunflower'&&!['crab','turtle'].includes(h.kind))p.food='sunflower';
    if(Number.isFinite(v.x)&&Number.isFinite(v.z)&&Math.hypot(v.x-h.x,v.z-h.z)<13){
      p.x=Math.round(v.x*10)/10;p.z=Math.round(v.z*10)/10;
      if(v.waiting===true)p.waiting=true;
    }
    return p;
  }
  function restore(raw){
    const out=empty();
    if(!raw||typeof raw!=='object')return out;
    for(const id of [...Object.keys(talks),...homes.keys()]){
      const v=decode(id,raw.friends?.[id]);if(v)out.friends[id]=v;
    }
    for(const id of Object.keys(places)){
      if(Array.isArray(raw.seen)&&raw.seen.includes(id))out.seen.push(id);
      if(raw.place===id&&out.seen.includes(id))out.place=id;
    }
    return out;
  }
  function book(){return state.friendNotes??=empty()}
  function read(id){return book().friends[id]}
  function write(next,persist){
    const old=book();state.friendNotes=next;
    if(persist())return true;
    state.friendNotes=old;return false;
  }
  function share(id,event,point,extras={},persist=saveJournalProgress){
    const before=book(),last=before.friends[id],v={event,again:!!last,food:last?.food,...extras};
    const home=homes.get(id);
    if(home&&point&&Math.hypot(point.x-home.x,point.z-home.z)<12.9){
      const same=last?.x!==undefined&&Math.hypot(point.x-last.x,point.z-last.z)<3;
      v.x=point.x;v.z=point.z;v.waiting=!!same;
    }
    const entry=decode(id,v);
    if(!entry)return false;
    if(JSON.stringify(last)===JSON.stringify(entry)&&persist===saveJournalProgress)return true;
    return write({...before,friends:{...before.friends,[id]:entry}},persist);
  }
  // A long pause at a view on two different visits can become a conversation.
  // Passing through, opening the map and leaving a tab idle never count twice.
  let here='',still=0,noticed=false;
  function linger(dt,p){
    let match='';
    for(const stamp of ISLAND_STAMPS){
      if(Object.hasOwn(places,stamp.id)&&Math.abs(p.x-stamp.x)<17&&Math.hypot(p.x-stamp.x,p.z-stamp.z)<Math.min(17,stamp.r)){
        match=stamp.id;break;
      }
    }
    if(match!==here){here=match;still=0;noticed=false}
    if(!here||noticed)return;
    const s=book();
    if(s.place===here){noticed=true;return}
    if(state.vel.lengthSq()>.24){still=0;return}
    still+=dt;
    if(still<12)return;
    noticed=true;
    if(s.seen.includes(here))write({...s,place:here},saveJournalProgress);
    else write({...s,seen:[...s.seen,here]},saveJournalProgress);
  }
  return {share,read,restore,homes,linger,get favorite(){return places[book().place]||''}};
})();
