'use strict';
// Visits are voluntary. The suggested festival rotates; the other six remain
// available. Use real locations, outfits and rigs, with no second renderer.
const islandFete=window.islandFete=(()=>{
  const {sin,cos,hypot,abs,min,max,PI}=Math,P=islandPost;
  const $=id=>document.getElementById('fete-'+id);
  const book=$('book'),stage=$('stage'),actions=$('acts'),list=$('list'),detail=$('detail');
  const photoKey='family-print-1';
  const family=['photo','walk','sunset','meal','ball','picnic'];
  const festivals=['lights','sparks','bloom','stars','catch','picnic','tide'];
  const photos=['photo','meal','ball','walk','sunset','picnic'];
  // Heading, location, glyph, invitation, memento, inscription.
  const days={
    photo:['全家福','風車花田島','📷','換好喜歡的衣服，請爸爸媽媽站到妳身邊。選個姿勢，等熊熊看過來再按快門。','風車下的一家人','這次鏡頭後面沒有留下一個人。'],
    walk:['一起散步','從腳下出發','👣','帶爸爸或媽媽到戶外，並肩走 18 公尺。路線和方向都由妳決定。','鞋尖的草籽','路上撿到的草籽，媽媽說，種下去也許會長出一條小路。'],
    sunset:['晚飯前的夕陽','西岸櫻花遺跡','🌇','去西岸找個能看清夕陽的地方。爸爸有件小事想和妳約好。','把黃昏帶回家','橘子皮在桌上攤開來，跟海面上的太陽一樣圓。'],
    meal:['一桌熱飯','海景別墅','🍲','一起吃完一餐。人在別墅一樓時，也可以就近坐在室內餐桌旁。','再添一碗','碗底剩下最後幾粒米。媽媽說，慢慢吃，大家等妳。'],
    ball:['草地上的約定','海景別墅','🎾','陪熊熊丟兩回球，等牠把球叼回妳腳邊。','熊熊的戰利品','球和小花被一起撿回來，草地上還留著兩條歪歪的腳印。'],
    lights:['星燈祭','水上茶屋','🏮','守燈人和船長帶來一串親手糊的紙燈。由妳發出信號，讓它們一同升空。','雙結燈穗','兩個老朋友各打了一個結。'],
    sparks:['海灣煙火大會','夕陽嘉年華離島','🎆','寫生旅人把調色盤遞給妳。和她、船長一起決定今晚的顏色。','煙火色票','寫生旅人在背面註記，這個顏色要在海邊看。'],
    bloom:['向日葵花季','風車花田島','🌻','花田裡有一隻小蜜蜂。陪牠拜訪三叢向日葵，收下婆婆留給妳的花種。','蜂蜜色種子袋','牛皮紙的摺痕裡還沾著金黃的花粉。'],
    stars:['流星觀測夜','星光水晶洞窟島','🌠','和觀星學者等一場流星雨。選一個願望，看看哪一道星光先回應。','小指星圖','星與星的距離，剛好是伸直手臂時的一根小指。'],
    catch:['海灣釣魚祭','水上茶屋南岸','🎣','到潮線拋竿。看見浮標沉下就收線，銀線月鯛會登錄在海釣圖鑑裡。','銀線魚別針','轉動一下，魚背那條線就會閃閃發亮。'],
    picnic:['家庭野餐日','風車花田島','🧺','爸爸鋪野餐墊，媽媽拿出水果。請妳分點心，最後替熊熊倒水。','格紋野餐巾','四個角，各有一個人按住。熊熊那一角，留著一個小爪印。'],
    tide:['鯨魚洄游季','水上茶屋南岸','🐋','跟著船長的手勢看向外海，靜靜等牠浮上來換氣。','鯨歌海圖','鉛筆畫的小弧線，記下牠這次浮上海面的地方。']
  };
  const places={
    photo:[-151,-120.5,.39,'sunset'],sunset:[-79,-1,.31,'sunset'],
    picnic:[picnicSite.x,picnicSite.z,2.04,'sunset'],bloom:[-151,-119,.28,'sunset'],
    lights:[-8,178,3.10,'night','grandpa','captain'],
    sparks:[108,-35,-1.94,'night','painter','captain'],
    stars:[152,-131,-1.6,'night','scholar'],
    catch:[-4,179,PI,'sunset','captain'],tide:[-4,179,-2.36,'dusk','captain']
  };
  const verbs={lights:['一起放天燈'],sparks:['橘金色','藍紫色'],bloom:['去第一叢','去第二叢','去第三叢'],
    stars:['願家人平安','願旅人找到方向'],picnic:['分點心','替熊熊倒水'],sunset:['明天再來','回家剝橘子'],tide:['等牠換氣']};
  const times={sunset:2.4,lights:4.9,sparks:5.9,stars:4.75,bloom:1.76,picnic:2.1,tide:6.1};
  const prompts={lights:'爺爺輕聲數著，一、二……',sparks:'今晚讓哪一種顏色開在海上？',bloom:'帶小蜜蜂找三叢開得最好的花。',stars:'學者指向星空，妳想許什麼願望？',
    picnic:'媽媽把籃子打開了。妳來分點心吧！',sunset:'爸爸問，太陽下山以後呢？',tide:'船長指著海面。等一會兒，牠會唱歌。'};
  const ends={lights:'「最亮那一盞，是我們的。」',sparks:'「快看，海面上也開花了！」',bloom:'婆婆折好種子袋，輕輕放進妳的口袋。',stars:'「我看見了，剛剛那顆最亮。」',
    picnic:'熊熊喝了一大口水，滿足地瞇起眼睛。',sunset:'「說好了，勾勾手。」',tide:'白霧散去，鯨歌還在海面上迴盪。'};
  const slot=id=>P.cards.get('day-'+id), earned=id=>P.met(slot(id).needs[0]);
  const highlighted=()=>festivals[Math.floor(Date.now()/1200000)%festivals.length];
  const button=(p,label,fn,css='')=>{
    const b=add(p,'button',css,label);b.type='button';b.addEventListener('click',fn);return b;
  };
  function add(p,tag,css,text){
    const n=document.createElement(tag);n.className=css;
    if(text!=null)n.textContent=text;
    p.appendChild(n);return n;
  }
  function pauseInput(){
    cancelIslandTouches();input.keys={};input.jumpHeld=false;
    input.joyX=input.joyY=0;islandPower.wake();
  }
  let a=null,tab='fest',chosen='',print='',lastFocus=null;
  book.hidden=stage.hidden=true;
  function close(){
    book.hidden=true;book.classList.remove('open');detail.replaceChildren();
    if(!a)lastFocus?.focus?.({preventScroll:true});
    islandPower.wake();
  }
  function open(section='fest',select=''){
    if(a||!state.started||graphicsPaused||state.cinematicTimer>0||state.buildMode)return;
    if(book.hidden)lastFocus=document.activeElement;
    closeMenuDropdown();closeVistaPanel();islandFamily.close();pauseInput();
    tab=section;chosen=select||({fest:highlighted(),family:'photo',album:photos.find(earned)||'photo'})[tab];
    book.hidden=false;book.classList.add('open');drawMenu(!!select);
    $('close').focus({preventScroll:true});
  }
  function openPlan(id){open(festivals.includes(id)?'fest':'family',id)}
  function drawMenu(read){
    const tabs=$('tabs');tabs.replaceChildren();list.replaceChildren();
    for(const [k,title] of [['fest','島上活動'],['family','家庭邀約'],['album','回憶相簿']]){
      const b=button(tabs,title,()=>open(k));
      b.setAttribute('aria-pressed',String(tab===k));
    }
    const keys=tab==='fest'?festivals:tab==='family'?family:photos;
    const featured=highlighted();
    for(const id of keys){
      const [name,spot,icon,,gift]=days[id],has=earned(id);
      const b=button(list,'',()=>{chosen=id;drawDetail(true)},'ft-item');
      b.dataset.key=id;
      add(b,'span','ft-icon',icon);
      const text=add(b,'span','ft-name');add(text,'strong','',tab==='album'&&has?gift:name);
      const sub=tab==='album'?(has?'已收入相簿':'等待留影'):has?'已留念 · 可重遊':spot;
      add(text,'small','',sub);
      if(tab==='fest'&&id===featured)add(b,'span','ft-star','此刻');
      else if(has)add(b,'span','ft-check','✓');
    }
    drawDetail(read);
    const b=Array.from(list.children).find(b=>b.dataset.key===chosen);
    if(b)list.scrollTop=Math.max(0,b.offsetTop-(list.clientHeight-b.offsetHeight)/2);
  }
  function albumPhoto(el,id){
    if(id==='photo'){
      let src=print;
      if(!src)try{src=trialStorage.getItem(photoKey)}catch(_){}
      if(src&&src.startsWith('data:image/jpeg;base64,')){
        const img=add(el,'img','ft-photo');img.alt='在風車花田島拍下的全家福';img.src=src;return;
      }
    }
    // Compressed, in-engine pictures are fetched only on an unlocked page.
    const img=add(el,'img','ft-photo');img.alt=days[id][4];
    img.src='./memory-'+id+'.webp?v=39';
  }
  function drawDetail(read){
    const id=chosen,info=days[id],has=earned(id),photo=tab==='album',job=slot(id);
    book.classList.toggle('ft-read',read);
    for(const b of list.children)b.setAttribute('aria-pressed',String(b.dataset.key===id));
    detail.replaceChildren();
    const sheet=add(detail,'div','ft-paper'),foot=add(detail,'footer','ft-bottom');
    sheet.tabIndex=0;
    button(sheet,'‹ 清單',()=>{book.classList.remove('ft-read');list.focus({preventScroll:true})},'ft-back');
    add(sheet,'small','ft-location',info[1]+'  ·  '+P.name(job.who));
    add(sheet,'h2','',photo&&has?info[4]:info[0]);
    if(photo&&has)albumPhoto(sheet,id);
    add(sheet,'p','',photo&&has?info[5]:info[3]);
    if(photo&&!has)add(sheet,'p','ft-meta','完成這段回憶後，相片就會留在這裡。');
    if(photo&&has)add(sheet,'p','ft-meta',id==='photo'?'全家福只保留最近確認收藏的一張，可長按圖片保存。':'島上留影 · 重溫當時的場景');
    if(!photo){
      if(has)add(sheet,'div','ft-gift','✤  '+info[4]+'　'+info[5]);
      add(sheet,'p','ft-meta',tab==='fest'?'每 20 分鐘輪換推薦，七場都能隨時參加，沒有期限。':'隨時能離開，家人會等妳下次再來。');
    }
    if(photo&&has)button(foot,'再去一次',()=>start(id),'ft-main');
    else button(foot,id==='walk'?'一起散步':(id==='ball'||id==='meal'?info[0]:'前往活動'),()=>start(id),'ft-main');
    if(!photo&&photos.includes(id)&&has)button(foot,'相簿',()=>open('album',id));
    button(foot,P.status(job)==='ready'?'可回報':'看委託',()=>{close();islandOffice.open(false,true,job.id)});
    if(read&&innerWidth<660)sheet.focus({preventScroll:true});
  }
  $('btn').addEventListener('click',()=>open());
  $('family').addEventListener('click',()=>open('family'));
  $('photos').addEventListener('click',()=>open('album'));
  $('close').addEventListener('click',close);
  $('exit').addEventListener('click',()=>leave());
  book.addEventListener('click',e=>{if(e.target===book)close()});
  window.addEventListener('keydown',e=>{
    if(!a&&book.hidden)return;
    e.stopImmediatePropagation?.();
    if(e.key==='Escape'){
      e.preventDefault();
      if(a)leave();
      else if(innerWidth<660&&book.classList.contains('ft-read'))book.classList.remove('ft-read');
      else close();
    }else if(e.key==='Tab'){
      const focus=[...(a?stage:book).querySelectorAll('button,[tabindex="0"]')].filter(x=>x.getClientRects().length);
      const i=focus.indexOf(document.activeElement);
      if(i<0||i===(e.shiftKey?0:focus.length-1)){
        e.preventDefault();focus[e.shiftKey?focus.length-1:0]?.focus();
      }
    }
  },true);

  // Lay out the group on a single walkable patch. Test all feet against
  // the live contact grid, including items placed in the player's save.
  function at(v,x,z){
    return new THREE.Vector3(v.anchor.x+x*v.cos+z*v.sin,v.anchor.y,v.anchor.z-x*v.sin+z*v.cos);
  }
  function layout(v,id){
    const picnic=id==='picnic';
    const offsets=id==='photo'?[['dad',-1.62,-.27,.29],['mom',1.59,-.38,-.3],['pup',1.12,1.08,-.22]]:
      picnic?[['dad',-1.62,.08,1.35],['mom',1.63,-.04,-1.34],['pup',.74,1.43,PI]]:
      id==='sunset'?[['dad',-1.66,-.2,PI-.22],['mom',1.64,-.19,PI+.21],['pup',.92,1,PI+.45]]:[];
    v.relatives=offsets.map(([key,x,z,r])=>({key,p:at(v,x,z),r:v.yaw+r}));
    v.player=at(v,picnic?-.55:0,picnic?-1.15:0);
    const roles=places[id].slice(4);
    v.visitors=roles.map((key,i)=>{
      const side=i===0?-1:1, n=npcs.find(o=>o.id===key);
      return {n,p:at(v,(id==='catch'?2.24:1.94)*side,-.16),r:v.yaw+PI+side*.32,base:new THREE.Vector3()};
    });
    collectContacts7(v.anchor,false,6);
    for(const p of [v.player,...v.relatives.map(b=>b.p),...v.visitors.map(b=>b.p)]){
      const h=getWalkableHeight(p.x,p.z,v.anchor.y,true);
      if(h<=.20||abs(h-v.anchor.y)>(picnic?.075:.53)||abs(h-getTerrainHeight(p.x,p.z))>.15)return false;
      p.y=h;
      for(const c of contacts7)if(h<c.maxY&&h+2.15>c.minY&&overlapsFoot7(p.x,p.z,c,.67))return false;
    }
    if(picnic)for(const x of [-1,0,1])for(const z of [-1,0,1]){
      const p=at(v,x,z-.2);
      if(abs(getTerrainHeight(p.x,p.z)-p.y)>.042||!bodyClear7(p.x,p.y,p.z))return false;
    }
    return true;
  }
  function start(id){
    if(a||!days[id]||!state.started)return;
    close();islandFamily.close();closeMenuDropdown();closeVistaPanel();
    if(graphicsPaused||!free55()||!state.grounded||state.inWater||state.fishingPhase!=='idle'||islandFamily.busy||VillaLife.serving){
      showToast('完成眼前的活動，站穩後再出發吧。',2300);return;
    }
    pauseInput();audio.init();
    if(id==='walk'){islandFamily.stroll();return}
    if(id==='meal'||id==='ball'){islandFamily.gather(id);return}
    const [x,z,yaw,sky]=places[id];
    const v={id,zoom:camera.zoom,sky:state.skyMode,mix:state.currentSkyMix,weather:state.weatherMode,yaw,
      cos:cos(yaw),sin:sin(yaw),pose:0,choice:0,step:0,done:false,elapsed:-1,time:0,
      anchor:new THREE.Vector3(),phase:'',shutter:false};
    let ok=false;
    for(const [dx,dz] of [[0,0],[1,0],[-1,0],[0,-1],[0,1],[2,-1],[-2,1]]){
      v.anchor.set(x+dx,getTerrainHeight(x+dx,z+dz),z+dz);
      if(layout(v,id)){ok=true;break}
    }
    if(!ok){showToast('這裡暫時擺不下，等路上空一點再來。',2400);return}
    teleportToSpot(days[id][1],v.player.x,v.player.z,v.player.y);
    if(state.pos.distanceTo(v.player)>.18){showToast('附近有人經過，等一下再來吧。',1900);return}
    state.emote=null;state.emoteTimer=0;
    state.facing=yaw+(['photo','picnic'].includes(id)?0:PI);
    state.camYaw=yaw;state.camPitch=.17;state._smoothCamTarget=null;
    state.skyMode=sky;state.currentSkyMix=sky==='night'?1:sky==='dusk'?.52:0;
    state.weatherMode=id==='stars'?'meteor':'clear';
    a=v;stage.hidden=false;stage.classList.add('open');document.body.classList.add('ft-playing');
    $('title').textContent=days[id][0];$('exit').focus({preventScroll:true});
    // Hide the rotating map beacons in the shot only. Keep their save state
    // and collision/collection rules in the normal exploration loop.
    v.beacons=shards.filter(s=>s.group.visible&&hypot(s.x-x,s.z-z)<24);
    for(const s of v.beacons)s.group.visible=false;
    feteArt.show(a);
    menu();
  }
  function leave(next){
    if(!a)return;
    const v=a;
    if(v.id==='catch'&&state.fishingPhase!=='idle')stopFishing(true);
    for(const s of v.beacons)if(!s.collected)s.group.visible=true;
    v.preview?.remove();restore();feteArt.hide(v);
    camera.zoom=v.zoom;camera.updateProjectionMatrix();
    state.skyMode=v.sky;state.currentSkyMix=v.mix;state.weatherMode=v.weather;
    state._smoothCamTarget=null;state.facing=v.yaw+PI;
    for(const actor of islandFamily.actors)if(actor.trip==='outing'){
      actor.trip='';actor.path=null;actor.wait=0;actor.mesh.visible=false;
    }
    a=null;stage.hidden=true;stage.classList.remove('open');
    document.body.classList.remove('ft-playing');actions.replaceChildren();
    pauseInput();VillaCamera.change();
    if(next==='album')open('album',v.id);
    else if(next==='job')islandOffice.open(false,true,slot(v.id).id);
    else if(next==='again')openPlan(v.id);
  }
  function say(msg){$('say').textContent=msg}
  function action(text,fn,primary=true){
    const owner=a,token=a.token;
    return button(actions,text,()=>{if(a===owner&&owner.token===token)fn()},primary?'ft-main':'');
  }
  function menu(){
    const v=a,id=v.id;v.token={};actions.replaceChildren();
    if(v.done){
      say((v.note||ends[id])+(P.warning?' · 儲存空間不足':''));
      if(photos.includes(id))action('翻相簿',()=>leave('album'));
      action(P.status(slot(id))==='ready'?'去回報':'看委託',()=>leave('job'),!photos.includes(id));
      action('再玩一次',()=>{leave();start(id)},false);
    }else if(id==='photo'){
      if(v.proof){
        say(v.error||((earned(id)?'將替換上次合照。':'')+'要收進相簿嗎？'));
        action('收進相簿',keep);action('重拍',()=>{v.preview?.remove();v.preview=null;v.proof='';v.error='';menu()},false);
      }else{
        say(v.error||['大家看鏡頭。','一起揮揮手！','熊熊也想一起跳舞。'][v.pose]);
        action('按快門',()=>{if(v.time<.38||islandFamily.actors.some(m=>!m.mesh.parent)){say('等大家站好再拍吧。');return}v.shutter=true});
        action('換姿勢',()=>{v.error='';v.pose=(v.pose+1)%3;menu()},false);
      }
    }else if(id==='catch'){
      v.phase=state.fishingPhase;
      say(v.phase==='waiting'?'看著浮標，等牠咬鉤。':v.phase==='biting'?'咬鉤了，快收線！':'海面有一道銀光。');
      action(v.phase==='idle'?'拋竿':v.phase==='waiting'?'收回魚竿':'收線！',()=>{fishBtn.click();if(!v.done)menu()});
    }else if(v.elapsed<0){
      say(v.step&&id==='picnic'?'還有一位小客人，牠的小碗空了。':prompts[id]);
      const ops=verbs[id];
      if(id==='bloom'||id==='picnic')action(ops[v.step],()=>begin(0));
      else ops.forEach((text,i)=>action(text,()=>begin(i),!i));
    }else{
      say(v.line);action('離開活動',()=>leave(),false);
    }

  }
  function begin(choice){
    if(!a||a.elapsed>=0||a.done)return;
    a.choice=choice;a.elapsed=0;
    const id=a.id;
    for(const v of a.visitors)v.n.motion?.react('thanks');
    if(id==='lights'){
      a.line='三！一起放手。';const origin=at(a,0,-.82);
      launchSkyLantern(origin.x,state.pos.y+.26,origin.z);
    }else if(id==='sparks'){
      a.line=choice?'「這一筆像深海！」':'「天空像剝開的橘子！」';
      state.fireworksLaunched++;recordWish('skyshow');unlockAchievement('firework_night');saveJournalProgress();
      audio.playJump(true);
    }else if(id==='stars'){
      a.line=choice?'願每個人都能找到回家的路。':'願家人每天都能一起吃晚餐。';
      audio.playShardCollect(3);
    }else if(id==='tide'){
      a.line='白色的水氣浮起來了，聽……';audio.playWhaleSong();
    }else if(id==='bloom'){
      a.line=['第一叢，牠在花心繞了一圈。','第二叢，翅膀沾滿了花粉。','最後一叢，婆婆笑了。'][a.step];
      audio.playShardCollect(a.step+1);
    }else if(id==='sunset'){
      a.line=choice?'「好，我來剝皮，妳幫我分。」':'「明天也在這裡等妳。」';audio.playShardCollect(3);
    }else if(id==='picnic'){
      a.line=a.step?'熊熊低下頭喝水。':'爸爸選了蘋果，媽媽拿了橘子。';
      audio.playShardCollect(a.step+2);
    }
    menu();
  }
  function done(note){
    if(!a||a.done)return;
    a.done=true;
    if(note)a.note=note;
    P.mark(slot(a.id).needs[0]);
    if(a.id==='picnic')P.mark('picnic');
    menu();
  }
  function landed(cm){if(a?.id==='catch')done('釣到 '+cm+' 公分的銀線月鯛，魚別針收好了。')}
  function tick(dt){
    a.time+=dt;
    if(a.done){if(a.elapsed>=0)a.elapsed+=dt;return}
    if(a.id==='catch'){if(a.phase!==state.fishingPhase)menu();return}
    if(a.elapsed<0)return;
    const v=a,last=v.elapsed;
    v.elapsed+=dt;
    if(v.id==='sparks')for(const t of [1,1.93,2.86,3.79])if(last<t&&v.elapsed>=t)audio.playShardCollect(4);
    if(v.elapsed<times[v.id])return;
    v.step++;
    if(v.step<(v.id==='bloom'?3:v.id==='picnic'?2:1)){v.elapsed=-1;menu()}
    else done();
  }
  function pose(t,dt){
    const v=a;
    if(!v)return;
    const id=v.id,posing=id==='photo',lunch=id==='picnic',eating=lunch&&v.elapsed>=0;
    for(const person of islandFamily.actors)person.mesh.visible=false;
    for(const r of v.relatives){
      const m=islandFamily.members[r.key],dog=r.key==='pup';
      m.mesh.visible=true;m.trip='outing';m.mesh.position.copy(r.p);m.mesh.rotation.y=r.r;
      const mode=lunch?(dog?(v.done?'sleep':eating&&v.step?'eat':'sit'):(eating&&!v.step?'eat':'sit')):
        posing?(dog?(v.pose===2?'play':'sit'):['idle','wave','dance'][v.pose]):
        dog?'sit':v.elapsed>=0?'wave':'idle';
      m.mode=mode;
      familyMotion.pose(m,mode,t+m.offset,dt,0,.12*sin(t+m.offset));
    }
    if(!littleGirl)return;
    const mode=posing?['idle','wave','dance'][v.pose]:lunch?(eating&&!v.step?'eat':'sit'):
      id==='catch'&&state.fishingPhase!=='idle'?'fish':v.elapsed>=0&&!v.done?'wave':'idle';
    familyMotion.pose(littleGirl,mode,t,dt,0,0);
  }
  // The camera and subject positions are fixed in metres for the duration
  // of the shot. Only the framing changes with the device aspect ratio.
  const aim=new THREE.Vector3();
  function frame(dt){
    tick(dt);
    const v=a,id=v.id,lunch=id==='picnic',snap=id==='photo',garden=id==='bloom',sea=id==='tide'||id==='catch';
    const distance=lunch?4.82:snap?4.76:garden?5.63:sea?6.27:id==='sunset'?5.24:5.92;
    // Preserve the camera's safe viewpoint on a tall phone. Widen its vertical
    // field of view instead of backing through the windmill or a pavilion.
    // Reserve space below the group for the controls and iPhone home bar.
    const limit=snap?.968:v.sky==='night'?.89:1;
    const zoom=min(limit,(distance-(snap?.52:0))*camera.aspect/(garden?7.45:6.38));
    if(camera.zoom!==zoom){camera.zoom=zoom;camera.updateProjectionMatrix()}
    const h=lunch?.72:snap?.9:garden?1.32:id==='catch'?.70:id==='tide'?1.67:id==='sunset'?1.31:1.76;
    const dy=lunch?.61:snap?.083:garden?.245:id==='catch'?.51:id==='tide'?.24:id==='sunset'?.17:.019;
    aim.copy(v.anchor);aim.y+=h;
    camera.position.set(aim.x+distance*v.sin,aim.y+distance*dy,aim.z+distance*v.cos);
    camera.lookAt(aim);camera.updateMatrixWorld(true);
    if(v.art)v.art.draw(v);
  }
  // Villagers keep their regular schedules and physical colliders. Move the
  // live rig only between culling and the draw, then restore it even on loss.
  function guests(){
    for(const b of a.visitors){
      const n=b.n,g=n.group;
      b.base.copy(g.position);b.angle=g.rotation.y;b.visibility=g.visible;
      b.marker=n.qMarker.visible;b.shown=true;
      g.position.copy(b.p);g.rotation.y=b.r;g.visible=true;n.qMarker.visible=false;
    }
  }
  function restore(){
    for(const b of a.visitors){
      if(!b.shown)continue;
      const n=b.n,g=n.group;
      g.position.copy(b.base);g.rotation.y=b.angle;g.visible=b.visibility;n.qMarker.visible=b.marker;
      b.shown=false;g.updateMatrixWorld(true);
    }
  }
  function whaleAngle(normal){
    return a?.id==='tide'?1.454+max(-.174,min(.25,(a.elapsed-3.5)*.045)):normal;
  }
  // The drawing buffer is readable only in this render turn. One copied
  // frame per shutter, async JPEG encoding, one bounded local photo slot.
  function expose(){
    if(!a.shutter)return;
    const v=a;v.shutter=false;
    function fail(){
      if(v!==a)return;
      v.encoding=false;v.error='這張沒有拍好，請再按一次快門。';menu();
    }
    function proof(url){
      if(v!==a)return;
      if(typeof url!=='string'||url.length>1300000||!url.startsWith('data:image/jpeg;base64,')){fail();return}
      v.encoding=false;v.proof=url;
      const preview=add(stage,'img','ft-proof');preview.src=url;preview.alt='剛剛拍下的全家福';
      v.preview=preview;menu();
    }
    v.encoding=true;say('正在沖洗這張照片…');actions.replaceChildren();
    try{
      const frame=document.createElement('canvas');
      const scale=min(1,1440/max(canvas.width,canvas.height));
      frame.width=Math.round(canvas.width*scale);frame.height=Math.round(canvas.height*scale);
      frame.getContext('2d').drawImage(canvas,0,0,frame.width,frame.height);
      if(!frame.toBlob||typeof FileReader==='undefined'){proof(frame.toDataURL('image/jpeg',.86));return}
      frame.toBlob(blob=>{
        if(a!==v)return;
        if(!blob){fail();return}
        const reader=new FileReader();reader.onload=()=>proof(reader.result);reader.onerror=fail;
        reader.readAsDataURL(blob);
      },'image/jpeg',.86);
    }catch(_){fail()}
  }
  function keep(){
    if(!a?.proof||a.done)return;
    try{trialStorage.setItem(photoKey,a.proof)}
    catch(_){a.error='儲存空間不足。舊相片已保留，可長按這張另存。';menu();return}
    print=a.proof;state.photosTaken=(state.photosTaken||0)+1;saveJournalProgress();
    done('最新的全家福，已收進相簿。');
  }
  canvas.addEventListener('webglcontextlost',()=>{if(a)leave();else if(!book.hidden)close()});
  return {open,openPlan,start,leave,pose,frame,guests,restore,expose,whaleAngle,landed,
    get active(){return !!a},get fishing(){return a?.id==='catch'&&!a.done},get visit(){return a}};
})();
