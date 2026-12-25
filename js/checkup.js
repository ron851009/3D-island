'use strict';
// A one-tap stutter check whose result fits in a single screenshot. It turns
// the view slowly and leaves out one thing at a time. Nothing is sent anywhere.
const islandCheckup=(()=>{
  const size=3600,gaps=new Float32Array(size),work=new Float32Array(size);
  let n=0,last=0,run=null;
  // The first seconds on the island are kept apart, whenever the check runs.
  const opening={gaps:[],work:[],time:0};
  // The latest long frames, and what the game was doing in each.
  const hitches=[];
  let played=0,before=null,seenWork='其他';
  function census(){
    const m=renderer.info.memory;
    return [renderer.info.programs.length,m.textures,m.geometries,islandArrival.placed];
  }
  function cause(a,b,spent){
    const names=['材質','貼圖','模型網格','放入模型'];
    const found=names.filter((_,i)=>b[i]>a[i]);
    return found.length?found.join('、'):spent>20?'程式':'其他';
  }
  const original=window.animate;
  // Also remember the last minute of ordinary play, so hitches that are over
  // by the time the check starts still show up.
  window.animate=animate=function(now){
    const t=performance.now();
    const count=renderer.info.render.frame;
    before=before||census();
    original(now);
    if(!state.started||document.hidden){last=0;before=null;return}
    if(renderer.info.render.frame===count)return; // skipped to save power
    const spent=performance.now()-t;
    const after=census(),gap=now-last;
    // A longer gap than this is a phone call or another app.
    if(last&&gap<3000){
      if(run)run.step(gap,spent);
      else{
        gaps[n%size]=gap;work[n%size]=spent;n++;played+=gap;
        if(opening.time<20000){opening.time+=gap;opening.gaps.push(gap);opening.work.push(spent)}
        // The work behind a long gap was done in the previous frame.
        if(gap>34){
          hitches.push({at:played/1000,gap,why:seenWork});
          if(hitches.length>40)hitches.shift();
        }
      }
    }
    seenWork=cause(before,after,spent);
    before=after;last=now;
  };
  function sum(g,w){
    const total=g.reduce((a,b)=>a+b,0),sorted=[...g].sort((a,b)=>b-a);
    return {fps:(1000*g.length/total).toFixed(0),low:(1000/(sorted[Math.floor(g.length*.01)]||16.7)).toFixed(0),
      long:g.filter(v=>v>34).length,worst:sorted[0]?.toFixed(0)||'—',js:(w.reduce((a,b)=>a+b,0)/w.length).toFixed(1)};
  }
  function recent(){
    const g=[],w=[];let total=0,busy=0;
    for(let i=n-1;i>=Math.max(0,n-size)&&total<60000;i--){const k=i%size;g.push(gaps[k]);w.push(work[k]);total+=gaps[k];if(gaps[k]>34&&work[k]>20)busy++}
    return g.length>30?{...sum(g,w),seconds:Math.round(total/1000),busy}:null;
  }
  const phases=[
    ['目前畫面',()=>()=>{}],
    // Leave the light itself alone. Changing it rebuilds every material.
    ['不畫影子',()=>{const m=renderer.shadowMap,v=m.render;m.render=()=>{};return ()=>{m.render=v}}],
    ['光影原貌',()=>{const v=vOn.value;vOn.value=0;return ()=>{vOn.value=v}}],
    ['降低解析度',()=>{const v=highQuality;highQuality=false;applyQualitySetting();return ()=>{highQuality=v;applyQualitySetting()}}],
    ['不畫 3D',()=>{const r=renderer.render;renderer.render=()=>{renderer.info.render.frame++};return ()=>{renderer.render=r}}],
    ['再測一次',()=>()=>{}]
  ];
  const box=document.createElement('section');
  box.id='checkup';box.hidden=true;box.setAttribute('role','dialog');box.setAttribute('aria-label','卡頓檢測結果');
  document.body.append(box);
  for(const k of ['pointerdown','touchstart','mousedown','click'])box.addEventListener(k,e=>e.stopPropagation());
  function start(){
    if(run)return;
    closeMenuDropdown();cancelIslandTouches();
    const before=recent(),rows=[],yaw=state.camYaw;
    let i=-1,undo=null,g=[],w=[],age=0;
    const finish=done=>{
      undo?.();undo=null;run=null;state.camYaw=yaw;last=0;
      if(done)show(before,rows);else{box.hidden=true}
    };
    const next=()=>{
      undo?.();undo=null;
      if(g.length>5)rows.push([phases[i][0],sum(g,w)]);
      if(++i>=phases.length){finish(true);return}
      g=[];w=[];age=0;undo=phases[i][1]();
      box.hidden=false;box.className='busy';
      box.textContent='檢測中 '+(i+1)+'／'+phases.length+'：'+phases[i][0]+'，請先不要碰畫面';
    };
    run={step(gap,spent){
      islandPower.wake();
      if(document.body.classList.contains('viewing')||camTouchId!==null||joyTouchId!==null){finish(false);showToast('檢測已停止',1600);return}
      age+=gap;state.camYaw+=.6*Math.min(gap,50)/1000;
      // The first moment after a switch rebuilds materials. Leave it out.
      if(age>1500){g.push(gap);w.push(spent)}
      if(age>6000)next();
    }};
    next();
  }
  function show(before,rows){
    box.className='';box.hidden=false;box.replaceChildren();
    const add=(tag,text,to=box)=>{const e=document.createElement(tag);e.textContent=text;to.append(e);return e};
    add('h2','卡頓檢測 '+document.title.match(/V[0-9.]+/)[0]);
    const table=add('table','');
    const line=(cells,tag='td')=>{const tr=add('tr','',table);cells.forEach(c=>add(tag,c,tr))};
    line(['項目','平均 FPS','最低 1%','頓的格數','最長 ms','程式 ms'],'th');
    if(opening.gaps.length>30){
      const r=sum(opening.gaps,opening.work);
      line(['開局 '+Math.round(opening.time/1000)+' 秒',r.fps,r.low,r.long,r.worst,r.js]);
    }
    if(before)line(['剛才 '+before.seconds+' 秒',before.fps,before.low,before.long,before.worst,before.js]);
    for(const [name,r] of rows)line([name,r.fps,r.low,r.long,r.worst,r.js]);
    add('p',[innerWidth+'×'+innerHeight,'渲染 '+renderer.getPixelRatio().toFixed(2)+'×','畫質'+(highQuality?'精緻':'流暢'),
      '節能'+islandPower.mode,'位置 '+Math.round(state.pos.x)+','+Math.round(state.pos.z),
      '載入中 '+(runningLoads+modelQueue.length),before?'程式造成的頓 '+before.busy:''].filter(Boolean).join(' · '));
    if(hitches.length)add('p','最長的停頓：'+[...hitches].sort((a,b)=>b.gap-a.gap).slice(0,4)
      .map(h=>'第 '+h.at.toFixed(0)+' 秒 '+h.gap.toFixed(0)+' ms（'+h.why+'）').join('，'));
    const b=add('button','關閉');b.type='button';b.addEventListener('click',()=>{box.hidden=true});
  }
  document.getElementById('checkup-btn').addEventListener('click',start);
  return {start,get running(){return !!run}};
})();
