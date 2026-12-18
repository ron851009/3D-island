'use strict';
// The menu, handbook tab and folded wish list all lead to this one desk.
// Nothing here runs in the render loop.
const islandOffice=(()=>{
  const P=islandPost,$=id=>document.getElementById('post-'+id);
  const sheet=$('sheet'),tools=$('tools'),nav=$('nav'),pile=$('stack'),card=$('card'),notice=$('message');
  const headings={board:'委託板',letters:'島民故事',box:'收藏匣'};
  const badges={available:'可接取',active:'進行中',ready:'可回報',done:'已完成'};
  const order={ready:0,active:1,available:2,done:3};
  const shortName={dad:'爸爸',mom:'媽媽',pup:'熊熊',grandpa:'守燈塔爺爺',grandma:'農莊婆婆',captain:'海灣老船長',painter:'寫生旅人',scholar:'觀星學者',teahost:'茶屋老闆娘'};
  const actors=[...P.byOwner.keys()].map(k=>[k,P.name(k)]);
  const siteIds=Object.keys(P.keepsakes);
  const rows=P.all.map(q=>({q,id:q.id}));
  const pages=islandLetters.jobs.map(q=>({q,id:q.id}));
  const albums=Object.keys(islandLetters.album);
  const chapters=k=>pages.filter(({q})=>!q.plan&&q.who===k&&P.status(q)==='done').length;
  const secret={
    flora:'紙背沾著花粉。「給那晚陪我等第一隻螢火蟲的人，牠飛起來的時候，妳的手還緊緊牽著我。——婆婆」',
    cape:'紙背有兩個針孔。「第一串風鈴太重，爺爺替我剪短了線。剪下來的那截，後來綁在他的鑰匙上。」',
    cave:'紙背是一小段五線譜。「我在船上聽過這首歌。唱到這裡，鯨魚會停一拍，讓海浪替牠換氣。——老船長」'
  };
  // Ink drawings for the local souvenir stamps. They live in the open
  // journal only, outside the island renderer and its texture budget.
  const prints={
    house:'M5 20L22 6L39 20M10 17V37H34V17M18 37V25H26V37M30 12V7H33V15',
    tower:'M4 39Q10 34 16 38T28 38T40 38M14 34L17 17H27L30 34M14 17H30M17 17V10H27V17M14 10L22 4L30 10M5 11L12 13M32 13L39 11M16 23L28 28M16 28L28 33',
    fire:'M8 39L36 33M36 39L8 33M14 30Q5 24 14 15Q15 20 18 21Q16 8 26 4Q22 15 30 18L32 13Q39 24 30 30M20 30Q17 26 23 20Q29 26 25 30',
    fall:'M4 9H18Q22 9 21 15L17 32M40 16H35Q30 16 29 22L28 32M7 20H13L10 30M6 35Q9 30 14 35Q17 31 22 35Q27 31 32 35Q36 32 39 35M11 39H31M26 6L25 14',
    flower:'M17 16C6 4 28 1 26 14C35 2 46 21 30 22C45 31 25 40 23 28C17 42 1 29 13 23C-1 23 7 7 17 16ZM18 21A4 4 0 1 0 26 21A4 4 0 1 0 18 21M24 32L30 40M29 38Q37 38 39 32Q31 32 29 38',
    sail:'M4 31H40L34 37H11ZM21 27V5L7 27ZM25 10L36 27H25ZM8 40H18M24 40H34',
    steam:'M5 24C6 41 38 41 39 24Q22 28 5 24M8 20Q22 16 36 20M14 15C8 10 18 9 13 5M23 14C17 9 27 8 22 4M32 15C26 10 36 9 31 5',
    mill:'M12 38L17 23L22 18L27 23L32 38ZM20 38V30H24V38M22 18L9 11L13 6L22 18L29 5L34 9L22 18L36 25L32 30L22 18L15 31L10 27ZM6 38H38',
    gem:'M5 16L13 7H31L39 16L22 38ZM5 16H39M22 38L15 16L22 7L29 16L22 38M13 7L15 16M29 16L31 7',
    tea:'M6 16H32V23Q31 35 19 35Q7 35 6 23ZM32 19Q43 16 38 26L31 28M6 38H34M13 12C8 8 17 7 13 4M22 12C17 8 26 7 22 4M8 21H30',
    balloon:'M15 28C-11-3 55-3 29 28ZM19 28C9 0 35 0 25 28M16 33H28L26 39H18ZM18 28V33M26 28V33M10 16H34',
    jelly:'M6 23C5 0 39 0 38 23Q34 18 30 23Q26 18 22 23Q18 18 14 23Q10 18 6 23ZM13 17L16 12M11 26C17 31 7 32 13 36M19 27C25 32 15 34 21 39M27 26Q31 28 26 35M34 27Q38 29 32 36',
    wheel:'M22 5A15 15 0 1 0 22 35A15 15 0 1 0 22 5M22 5V20L8 15M22 20L36 15M22 20L12 39M22 20L32 39M8 39H36M19 20A3 3 0 1 0 25 20A3 3 0 1 0 19 20',
    paw:'M12 36Q8 29 17 23Q22 17 27 23Q36 29 32 36Q29 39 22 36Q15 39 12 36ZM6 14Q12 13 12 21Q6 25 6 14ZM15 6Q22 4 19 15Q13 16 15 6ZM29 6Q22 4 25 15Q31 16 29 6ZM38 14Q32 13 32 21Q38 25 38 14Z',
    bell:'M19 7A3 3 0 1 1 25 7M8 23Q9 7 22 7Q35 7 36 23ZM19 24A3 3 0 1 0 25 24M22 28L20 32M18 31L25 32L23 40L16 39Z',
    shell:'M18 36C-6 23 10 9 14 15C11 4 33 4 30 15C34 9 50 23 26 36ZM14 15L20 35M30 15L24 35M22 8V35M8 22L17 31M36 22L27 31'
  };
  let mode='board',who='',where='',phase='',collection='souvenirs',selected='',pageOpen=false,returnTo=null;
  let scroll=0,chosen=null,announceTimer=0;
  const compact=()=>window.innerWidth<660;
  const pad=n=>String(n).padStart(2,'0');
  function node(parent,tag,css,txt){
    const el=document.createElement(tag);
    el.className=css;
    if(txt!==undefined)el.textContent=txt;
    parent.appendChild(el);return el;
  }
  function btn(parent,css,label,fn){
    const el=node(parent,'button',css,label);el.type='button';
    el.addEventListener('click',fn);return el;
  }
  function pick(title,values,current,change){
    const el=node(tools,'select','po-sel');
    el.setAttribute('aria-label',title);
    for(const [id,text] of values)node(el,'option','',text).value=id;
    el.value=current;el.addEventListener('change',()=>{scroll=0;selected='';pageOpen=false;change(el.value);draw()});
    return el;
  }
  function seal(parent,kind){
    const s=node(parent,'span','po-seal');
    s.setAttribute('aria-hidden','true');
    s.innerHTML='<svg viewBox="0 0 44 44" width="44" height="44" fill="none" stroke="currentColor" stroke-width="2.15" stroke-linejoin="round" stroke-linecap="round"><path d="'+prints[kind]+'"/></svg>';
  }
  function say(text){
    clearTimeout(announceTimer);
    notice.textContent=P.warning?'進度只保留到本次遊戲結束，請檢查儲存空間。':text;
    notice.hidden=false;
    announceTimer=setTimeout(()=>{notice.hidden=true},2600);
  }
  function controls(){
    nav.replaceChildren();tools.replaceChildren();
    for(const [key,title] of Object.entries(headings)){
      const b=btn(nav,'po-tab',title,()=>{reset();mode=key;draw()});
      b.setAttribute('aria-pressed',String(mode===key));
    }
    if(mode==='box'){
      const n=siteIds.filter(P.collected).length;
      for(const [id,title] of [['souvenirs','紀念品 '+n+'/'+siteIds.length],
        ['bottles','漂流瓶 '+state.bottlesLog.length+'/'+BOTTLE_STORIES.length],
        ['photos','老照片 '+albums.filter(chapters).length+'/'+albums.length]]){
        const b=btn(tools,'po-toggle',title,()=>{collection=id;selected='';scroll=0;pageOpen=false;draw()});
        b.setAttribute('aria-pressed',String(id===collection));
      }
      return;
    }
    if(mode==='board'){
      const count=k=>P.all.filter(q=>P.status(q)===k).length;
      pick('依進度篩選',[['','全部 '+rows.length],...['ready','active','available','done'].map(k=>[k,badges[k]+' '+count(k)])],phase,v=>phase=v);
    }
    pick('依委託人篩選',[['','全部島民'],...actors],who,v=>who=v);
    if(mode==='board')pick('依地點篩選',[['','全部地點'],...P.districts],where,v=>where=v);
    else node(tools,'span','po-count','回信 '+pages.filter(r=>P.status(r.q)==='done').length+' / '+pages.length);
  }
  function entries(){
    if(mode==='box'){
      if(collection==='photos')return albums.map((owner,i)=>{
        const n=chapters(owner),[title,kind,lines]=islandLetters.album[owner];
        return {id:'photo-'+owner,owner,i,kind,got:n>0,title:n?title:'尚未收到照片',
          sub:shortName[owner]+'  ·  '+n+' / '+lines.length+' 段',lines:lines.slice(0,n),
          text:n<lines.length?(n?'下回收到這位島民的新信，就能讀到下一段。':'回報一份附有「島民回信」的委託，島民會寄來照片，親口說起這段往事。'):''};
      });
      if(collection==='bottles')return BOTTLE_STORIES.map((txt,i)=>{
        const got=state.bottlesLog.includes(i);
        return {id:'b'+i,title:'第 '+pad(i+1)+' 封漂流瓶',sub:got?'已收錄':'仍在海上',got,kind:'sail',text:got?txt:'靠近水邊或坐上帆船釣魚。撈起的瓶中信會自動收到這裡。'};
      });
      return siteIds.map((id,i)=>{
        const [title,txt,kind,site]=P.keepsakes[id],got=P.collected(id);
        return {id,title:got?title:(site?'未寄出的信':'等待蓋印'),sub:site?(got?site:'未發現的地方'):P.districts.get(id),
          got,kind:got?kind:'',text:got?txt:site?'沿著沒有路標的小徑，試著與沿途的風景互動。':'取得這裡的景點印章，就能收到紀念品。',back:got?secret[id]:''};
      });
    }
    if(mode==='letters')return pages.filter(r=>!who||r.q.who===who);
    const rank=q=>P.isFocused(q)?-1:order[P.status(q)];
    return rows.filter(({q})=>(!phase||P.status(q)===phase)&&(!who||q.who===who)&&(!where||q.places.includes(where)))
      .sort((a,b)=>rank(a.q)-rank(b.q));
  }
  function row(item){
    const q=item.q;
    const got=q?P.status(q)==='done':item.got;
    const b=btn(pile,'po-slip','',()=>{
      selected=item.id;scroll=pile.scrollTop;pageOpen=true;
      chosen?.setAttribute('aria-pressed','false');chosen=b;
      b.setAttribute('aria-pressed','true');detail(item);
    });
    if(item.id===selected){b.setAttribute('aria-pressed','true');chosen=b}
    else b.setAttribute('aria-pressed','false');
    const rail=node(b,'span','po-mark',q?P.icon(q.who):'');
    if(!q&&got)seal(rail,item.kind);
    if(!q&&!got)rail.textContent='✉';
    const words=node(b,'span','po-words');
    node(words,'strong','',q?q.title:item.title);
    const sub=node(words,'span','po-sub');
    if(!q){node(sub,'span','',item.sub);return}
    node(sub,'span','',shortName[q.who]);
    if(mode==='letters'){
      node(sub,'span','po-badge '+(got?'done':''),got?'已拆信':'未回報');return;
    }
    const status=P.status(q),p=P.stats(q);
    node(sub,'span','po-badge '+status,(P.isFocused(q)?'⚑ ':'')+(status==='active'?p.cur+'/'+p.goal:badges[status]));
  }
  function line(container,done,what){
    const row=node(container,'div','po-step'+(done?' is-done':''));
    node(row,'span','po-check',done?'✓':'○');node(row,'span','',what);
  }
  function back(){
    pageOpen=false;sheet.classList.remove('po-read');pile.scrollTop=scroll;
    chosen?.focus({preventScroll:true});
  }
  function detail(item){
    card.replaceChildren();
    sheet.classList.toggle('po-read',pageOpen);
    if(!item){node(card,'div','po-empty','換個篩選條件，再看看別的信。');return}
    const q=item.q,st=q?P.status(q):'',finished=st==='done',letters=mode==='letters';
    const paper=node(card,'div','po-paper');paper.tabIndex=0;
    const cap=node(paper,'div','po-by');
    btn(cap,'po-return','‹ 清單',back);
    if(q){
      const affinity=Math.max(0,Math.min(5,Number(state.npcAffinity[q.who])||0));
      node(cap,'span','',P.name(q.who)+(P.byOwner.get(q.who).family?'  ·  家人':'  ·  ♥ '+affinity+'/5'));
      node(cap,'span','po-state '+st,letters?(finished?'已拆信':'待回信'):badges[st]);
    }else node(cap,'span','',item.sub);
    if(!q&&item.got&&!item.owner)seal(paper,item.kind);
    node(paper,'h2','po-title',q?q.title:item.title);
    const foot=node(card,'footer','po-actions');
    if(!q){
      if(item.owner){
        if(item.got){
          const portrait=node(paper,'div','po-portrait');
          portrait.setAttribute('role','img');
          portrait.setAttribute('aria-label',P.name(item.owner)+'的老照片');
          portrait.style.backgroundPosition=(item.i%2)*100+'% '+Math.floor(item.i/2)*50+'%';
          item.lines.forEach(line=>node(paper,'p','po-prose',line));
          node(paper,'p','po-sig','—— '+P.name(item.owner));
        }
        btn(foot,'po-main','看這位島民的委託',()=>{reset();who=item.owner;draw()});
      }
      if(item.text)node(paper,'p',item.owner?'po-note':'po-prose',item.text);
      if(item.back){node(paper,'h3','po-divider','信紙背面');node(paper,'p','po-prose',item.back)}
      if(item.got&&P.stamps.has(item.id)){
        const spot=P.stamps.get(item.id);
        btn(foot,'po-main','重訪景點',()=>{close();teleportToSpot(spot.name,spot.x,spot.z,spot.fixedY,spot.id)});
      }
      btn(foot,'po-soft','打開地圖',map);
    }else if(letters){
      node(paper,'p','po-prose',finished?q.reply:'回報這份委託後，島民會寫信給妳。這封信會一直留在這裡。');
      if(finished)node(paper,'p','po-sig','—— '+P.name(q.who));
      btn(foot,'po-main','查看委託',()=>{reset();selected=q.id;pageOpen=true;draw()});
      if(q.plan)btn(foot,'po-soft','看活動',()=>{close();islandFete.openPlan(q.plan)});
      else if(finished)btn(foot,'po-soft','翻老照片',()=>{
        reset();mode='box';collection='photos';selected='photo-'+q.who;pageOpen=true;draw();
      });
    }else{
      node(paper,'p','po-route',q.places.length>5?'群島全境':q.places.map(k=>P.districts.get(k)).join('  ·  '));
      node(paper,'p','po-note',finished?q.reply:q.request);
      if(!finished){
        const steps=node(paper,'div','po-steps');
        if(q.legacy){
          const p=P.stats(q);
          line(steps,p.cur>=p.goal,q.legacy.desc+'（'+p.cur+'/'+p.goal+'）');
        }else for(const k of q.needs)line(steps,P.met(k),P.label(k));
      }
      node(paper,'div','po-pay',(finished?'已收下':'謝禮')+'　'+q.reward+' 貝殼幣'+(q.legacy?.bonusText?' ＋ '+q.legacy.bonusText:'')+(!q.legacy?' · 島民回信':''));
      if(st==='available')btn(foot,'po-main','接取委託',()=>act(q,'accept'));
      if(st==='ready')btn(foot,'po-main','回報領獎',()=>act(q,'deliver'));
      if(!finished&&st!=='available')btn(foot,st==='active'?'po-main':'po-soft',P.isFocused(q)?'取消追蹤':'追蹤',()=>act(q,'track'));
      if(!finished&&st!=='ready'){
        if(q.plan)btn(foot,'po-soft','看活動',()=>{close();islandFete.openPlan(q.plan)});
        else btn(foot,'po-soft',P.destination(q)?'地圖定位':'看地圖',()=>{
          close();toggleMap(null,P.isFocused(q)&&st==='active'?null:q);
        });
      }
      const n=npcs.find(n=>n.id===q.who);
      if(n&&(!q.plan||finished))btn(foot,'po-soft','找委託人',()=>{close();islandDay.visit(n)});
      if(finished&&!q.legacy)btn(foot,'po-main','讀回信',()=>{reset();mode='letters';selected=q.id;pageOpen=true;draw()});
    }
    if(pageOpen&&compact())paper.focus({preventScroll:true});
  }
  function act(q,action){
    if(!P[action](q.id))return;
    if(phase&&P.status(q)!==phase)phase='';
    const msg=action==='deliver'?'已回報 · 收到 '+q.reward+' 貝殼幣'+(q.legacy?.bonusText?' 和 '+q.legacy.bonusText:''):
      action==='accept'?(P.status(q)==='ready'?'進度已達成，可以回報':P.isFocused(q)?'已接取 · 可在心願欄查看進度':'已接取，可自由切換追蹤'):
      P.isFocused(q)?(P.route()?'已追蹤 · 羅盤與地圖已標記':'已追蹤 · 展開心願欄即可查看'):'已取消追蹤，進度會保留';
    selected=q.id;scroll=pile.scrollTop;pageOpen=true;draw();say(msg);
  }
  function draw(){
    P.sync();controls();
    const list=entries();
    pile.replaceChildren();chosen=null;
    const focus=list.find(x=>x.id===selected)||list[0];
    selected=focus?.id||'';
    if(!list.length){
      node(pile,'div','po-empty','這裡暫時沒有符合的委託。');
      btn(pile,'po-clear','顯示全部',()=>{reset();draw()});
    }else list.forEach(row);
    pile.scrollTop=scroll;
    if(chosen&&(chosen.offsetTop<pile.scrollTop||chosen.offsetTop+chosen.offsetHeight>pile.scrollTop+pile.clientHeight))
      pile.scrollTop=Math.max(0,chosen.offsetTop-4);
    scroll=pile.scrollTop;detail(focus);
  }
  function reset(){
    mode='board';who=where=phase=selected='';scroll=0;
    collection='souvenirs';pageOpen=false;notice.hidden=true;
  }
  function hide(){
    sheet.hidden=true;journalModal.classList.remove('po-up');
    clearTimeout(announceTimer);notice.hidden=true;
  }
  function close(){
    hide();journalModal.classList.remove('open');
    if(currentJournalTab==='quests')bookTab();
    returnTo?.focus?.({preventScroll:true});islandPower.wake();
  }
  function map(){close();if(!mapModal.classList.contains('open'))toggleMap()}
  function bookTab(){
    currentJournalTab='stamps';
    journalTabsEl.querySelectorAll('.j-tab').forEach(b=>b.classList.toggle('active',b.dataset.tab==='stamps'));
  }
  function open(book=false,focus=false,letter=''){
    if(!state.started||graphicsPaused||state.cinematicTimer>0)return;
    returnTo=book?journalBtn:menuToggleBtn;
    closeMenuDropdown();closeVistaPanel();closeMapModal();audio.init();
    cancelIslandTouches();input.keys={};input.jumpHeld=false;
    reset();selected=letter||P.pin()?.id||'';pageOpen=focus&&!!selected;
    journalModal.classList.add('po-up','open');sheet.hidden=false;
    draw();if(!pageOpen||!compact())$('close').focus({preventScroll:true});
  }
  $('btn').addEventListener('click',()=>open());
  $('pin').addEventListener('click',()=>open(false,true));
  $('close').addEventListener('click',close);
  $('book').addEventListener('click',()=>{bookTab();renderJournal();closeJournalBtn.focus()});
  journalModal.addEventListener('click',e=>{if(e.target===journalModal&&!sheet.hidden)close()});
  window.addEventListener('keydown',e=>{
    if(sheet.hidden||!journalModal.classList.contains('open'))return;
    e.stopImmediatePropagation?.();
    if(e.key==='Escape'){e.preventDefault();if(pageOpen&&compact())back();else close()}
    if(e.key==='Tab'){
      const active=[...sheet.querySelectorAll('button,select,[tabindex="0"]')].filter(x=>x.getClientRects().length);
      const i=active.indexOf(document.activeElement);
      if(i<0||i===(e.shiftKey?0:active.length-1)){
        e.preventDefault();active[e.shiftKey?active.length-1:0]?.focus();
      }
    }
  },true);
  return {open,hide,close};
})();
