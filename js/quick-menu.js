'use strict';
// Keep the original HUD buttons and their game listeners. This controller
// owns navigation and the mixer, and does no work in the frame loop.
window.islandQuick=(()=>{
  const el=id=>document.getElementById(id), box=menuDropdownEl, tabs=el('menu-tabs');
  const pages=['play','life','setup'], sheets=['volume','tools'];
  const levels=Object.keys(audio.levels);
  const weather={clear:'晴朗',rain:'細雨',firefly:'螢火',meteor:'流星雨'};
  const skies={auto:'自動',sunset:'夕陽',dusk:'紫暮',night:'月夜'};
  let page='play', dirty=false;
  function paintLevel(key){
    const input=el('mix-'+key),n=audio.levels[key],value=n+'%';
    if(input.value!==String(n))input.value=String(n);
    input.style.setProperty('--value',value);
    input.setAttribute('aria-valuetext',value);
    el('mix-'+key+'-value').textContent=value;
  }
  function master(){
    audioBtn.setAttribute('aria-checked',String(audio.enabled));
    el('mix-master').textContent=audio.enabled?'聲音':'靜音中';
    el('menu-volume-state').textContent=audio.enabled&&audio.hasVolume?'開啟':'靜音';
  }
  function settings(){
    el('menu-weather-state').textContent=weather[state.weatherMode]||weather.clear;
    el('menu-sky-state').textContent=skies[state.skyMode]||skies.auto;
    el('menu-quality-state').textContent=highQuality?'精緻':'流暢';
    master();
  }
  function commit(){
    if(!dirty)return;
    dirty=false;
    if(!audio.saveLevels())showToast('儲存空間不足，音量只會保留到離開遊戲。',2600);
  }
  function visit(key){
    if(page==='volume')commit();
    page=key;
    const nested=sheets.includes(key);
    tabs.hidden=nested;
    for(const k of pages){
      const active=k===(nested?'setup':key),tab=el('tab-'+k);
      tab.setAttribute('aria-selected',String(active));
      tab.tabIndex=active?0:-1;
      el('menu-'+k).hidden=key!==k;
    }
    for(const k of sheets){
      el('menu-'+k).hidden=key!==k;
      el(k+'-btn').setAttribute('aria-expanded',String(key===k));
    }
    if(key==='setup')settings();
    if(key==='volume'){levels.forEach(paintLevel);master()}
    box.scrollTop=0;
  }
  function back(){
    const prev=page;
    visit('setup');el(prev+'-btn').focus({preventScroll:true});
  }
  for(const k of pages)el('tab-'+k).addEventListener('click',()=>visit(k));
  for(const k of sheets){
    el(k+'-btn').addEventListener('click',()=>{
      visit(k);el('menu-'+k+'-back').focus({preventScroll:true});
    });
    el('menu-'+k+'-back').addEventListener('click',back);
  }
  for(const b of [weatherBtn,skyBtn,qualityBtn])b.addEventListener('click',settings);
  el('album-btn').addEventListener('click',()=>islandFete.open('album'));
  audioBtn.addEventListener('click',()=>{audio.toggle();master()});
  for(const key of levels){
    const slider=el('mix-'+key);
    function change(){
      const n=Number(slider.value);
      if(!Number.isFinite(n)||n===audio.levels[key])return;
      const active=audio.hasVolume;
      audio.setLevel(key,n);
      paintLevel(key);dirty=true;
      if(active!==audio.hasVolume)master();
    }
    slider.addEventListener('input',change);
    slider.addEventListener('change',()=>{change();commit()});
    slider.addEventListener('pointercancel',commit);
    slider.addEventListener('blur',commit);
  }
  el('mix-reset').addEventListener('click',()=>{
    for(const k of levels){audio.setLevel(k,100);paintLevel(k)}
    master();dirty=true;commit();
  });
  window.addEventListener('pagehide',commit);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)commit()});
  tabs.addEventListener('keydown',e=>{
    const i=pages.indexOf(page);
    const pos={ArrowLeft:(i+2)%3,ArrowRight:(i+1)%3,Home:0,End:2}[e.key];
    if(pos===undefined)return;
    e.preventDefault();visit(pages[pos]);el('tab-'+page).focus();
  });
  // Let native buttons and sliders handle Space, arrows and Tab without
  // forwarding them to jump, movement or the map shortcut.
  menuDropdownWrapEl.addEventListener('keydown',e=>{
    // A mouse click may leave focus on the closed menu or compass.
    // Release the game's movement, jump and map keys as soon as it closes.
    if(box.classList.contains('open')&&e.key!=='F9')e.stopPropagation();
  });
  window.addEventListener('keydown',e=>{
    if(!box.classList.contains('open'))return;
    if(e.key==='Escape'){
      e.preventDefault();e.stopImmediatePropagation?.();
      if(sheets.includes(page))back();
      else{closeMenuDropdown();menuToggleBtn.focus({preventScroll:true})}
    }
  },true);
  menuDropdownWrapEl.addEventListener('focusout',e=>{
    if(e.relatedTarget&&!menuDropdownWrapEl.contains(e.relatedTarget))closeMenuDropdown();
  });
  canvas.addEventListener('webglcontextlost',closeMenuDropdown);
  function hide(){
    menuDropdownWrapEl.classList.remove('mn-open');
    commit();
  }
  function show(){
    menuDropdownWrapEl.classList.add('mn-open');
    closeVistaPanel();islandFamily.close();
    emotePopover.classList.remove('open');emoteBtn.classList.remove('active');
    cancelIslandTouches();input.keys={};input.jumpHeld=false;
    islandPower.wake();islandPost.sync();visit('play');
  }
  return {show,hide};
})();
