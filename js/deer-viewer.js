'use strict';
// A separate stage with no access to game state or saves. Navigate to a single
// species at a time so a phone only holds one model and its texture in memory.
(() => {
  const $ = id => document.getElementById(id);
  const canvas = $('stage'), picker=$('animal');
  const requested = new URLSearchParams(location.search).get('animal');
  const kind = Object.prototype.hasOwnProperty.call(islandAnimalArt,requested)?requested:'deer';
  const file = islandAnimalArt[kind].file;
  const reef=kind==='whale'||kind==='jelly';
  const swimmer=reef||kind==='dolphin'||kind==='koi'||kind==='flyingfish';
  picker.value=kind;
  picker.onchange=()=>location.replace(location.pathname+'?animal='+picker.value);
  function fail(reason) {
    console.error(reason);
    $('status').textContent = '暫時無法顯示動物。請確認網路連線，並用支援 WebGL 的瀏覽器開啟。';
    $('retry').hidden = false;
    $('splash').hidden = false;
  }
  try {
    const renderer = new THREE.WebGLRenderer({canvas, antialias:true});
    canvas.addEventListener('webglcontextlost', fail);
    if(file){
      new THREE.GLTFLoader().load('./'+file, gltf => {
        try { start(renderer, reef?gltf.scene:gltf.scene.getObjectByProperty('isMesh', true)); }
        catch (e) { fail(e); }
      }, undefined, fail);
    }else start(renderer,null);
  } catch (e) { fail(e); }

  // Smaller wildlife uses the game's joint factories directly. Match the
  // island's flight and swimming cycles without moving the camera off target.
  function stageRig(source,above){
    if(kind==='songbird'||kind==='seabird'){
      const sky=kind==='seabird';
      const {mesh,fly}=islandJoints.bird(sky?0xfff8ef:0xff7b9c,sky);
      return {mesh,update:pose=>fly(pose.time,0,sky?6.2:12)};
    }
    if(kind==='koi'||kind==='flyingfish'){
      const flying=kind==='flyingfish';
      const {mesh,swim}=islandJoints.fish(flying?0x9cecff:0xff8c61,flying);
      return {mesh,update:pose=>swim(pose.time,0,flying?.5+.5*Math.sin(pose.time*3.1):0)};
    }
    if(reef){
      const clock={value:0};
      const parts={Moonwater:'whale',Starlight:'stars',Bell:'bell',Veil:'veil',Heart:'heart'};
      source.traverse(o=>{
        if(!o.isMesh)return;
        const m=o.material, key=parts[m.name];
        m.roughness=1;
        m.metalness=0;
        if(key==='bell'){m.transparent=true;m.opacity=.79;m.depthWrite=false;m.color.setHex(0xff85c0);}
        if(key==='veil')m.color.setHex(0xffb9dc);
        if(key==='stars'||key==='heart'){m.emissive.setHex(0xffba6c);m.emissiveIntensity=.55;}
        m.customProgramCacheKey=()=>key;
        m.onBeforeCompile=shader=>poseReefSkin(shader,key,clock);
      });
      return {mesh:source,update:pose=>{
        clock.value=pose.time;
        if(kind==='jelly'){
          const p=Math.sin(pose.time*2.2);
          source.scale.set(1+p*.12,1-p*.1,1+p*.12);
          source.rotation.y=pose.time*.35;
        }else source.rotation.x=.098*Math.sin(.9*pose.time);
      }};
    }
    return makeAnimalRig(kind,source,1,above);
  }

  function start(renderer, source) {
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(32, 1, .1, 50);
    const key = new THREE.DirectionalLight(0xffdbac, 1.45);
    key.position.set(2, 6, 3.7);
    key.castShadow = true;
    key.shadow.mapSize.set(512,512);
    Object.assign(key.shadow.camera, {left:-2.5,right:2.5,bottom:-2.5,top:2.5,near:.5,far:13});
    key.shadow.camera.updateProjectionMatrix();
    key.shadow.bias = -.0008;
    const fill = new THREE.DirectionalLight(0xfff1de,.75);
    fill.position.set(-3,2,2);
    scene.add(new THREE.HemisphereLight(0xffeeda,0xdabbb4,1.45), key, fill);
    // Aim height, frame width/height, pitch and actual game gait speeds.
    const views={
      deer:[.95,2.63,2.54,.095,1.1,3.8,['散步','小跑','吃草','撫摸']],
      fox:[.655,2.34,1.76,.14,1.4,3.4,['散步','小跑','嗅聞','撫摸']],
      cat:[.57,1.98,1.62,.17,.55,3.3,['散步','小跑','休息','撫摸']],
      rabbit:[.62,1.37,1.7,.13,1.7,3.4,['跳躍','快跳','休息','撫摸']],
      sheep:[.60,1.81,1.71,.17,.42,.83,['散步','快走','吃草','餵食']],
      hen:[.36,1.15,.99,.18,.55,.87,['散步','快走','啄食','餵食']],
      crab:[.23,1.33,.93,.38,.85,1.65,['橫走','快走','休息','舉螯']],
      turtle:[.24,1.91,1.57,.40,.55,.81,['爬行','游泳','休息','撫摸']],
      dolphin:[-.12,4.15,2.9,.14,2,2,['游泳','慢動作']],
      gull:[-.13,2.8,2.12,.17,2,2,['飛行','慢動作']],
      whale:[.0,22,14,.15,1,1,['游泳','慢動作']],
      jelly:[-.42,3.31,3.1,.16,1,1,['漂浮','慢動作']],
      songbird:[.03,1.23,1.04,.18,1,1,['飛行','慢動作']],
      seabird:[.03,2.47,1.88,.18,1,1,['飛行','慢動作']],
      koi:[0,.66,.49,.33,1,1,['游泳','慢動作']],
      flyingfish:[0,1.43,1.1,.35,1,1,['游泳','慢動作']],
      butterfly:[.38,.86,.84,.46,.48,.48,['飛舞','慢動作']]
    };
    const [aim,span,vertical,pitch,walk,fast,labels]=views[kind];
    const above=swimmer||kind==='gull'||kind==='songbird'||kind==='seabird';
    const stage=new THREE.Group();
    scene.add(stage);
    const meadow=above?()=>{}:makeMeadow(stage);
    if(source&&!reef){
      if(source.material.map)source.material.map.encoding=THREE.sRGBEncoding;
      source.material.onBeforeCompile=paintCoat;
      source.material.roughness=1;
      source.material.metalness=0;
      source.material.roughnessMap=source.material.metalnessMap=source.material.normalMap=null;
    }
    const demo=stageRig(source,above);
    const original=source&&!reef?source.clone():null;
    if(original){
      fitAnimalMesh(original,kind,1,above);
      original.visible=false;
      original.castShadow=true;
      scene.add(original);
    }else $('compare').hidden=true;
    const floor=original?.position.y||0;
    demo.mesh.traverse(o=>{if(o.isMesh)o.castShadow=true;});
    scene.add(demo.mesh);
    let mode='walk', paused=false, direction=['gull','songbird','seabird','butterfly'].includes(kind)?-.48:-1.15;
    const actions=['walk','trot','graze','pet'];
    actions.forEach((id,i)=>{
      if(labels[i])$(id).lastChild.textContent=labels[i];
      else $(id).hidden=true;
    });
    const chooseRig = show => {
      demo.mesh.visible = show;
      if(original)original.visible = !show;
      $('new').setAttribute('aria-pressed', String(show));
      $('old').setAttribute('aria-pressed', String(!show));
      dirty = true;
    };
    $('old').onclick = () => chooseRig(false);
    $('new').onclick = () => chooseRig(true);
    function pause(on) {
      paused = on;
      $('play').setAttribute('aria-label', on ? '繼續動作' : '暫停動作');
      $('symbol').setAttribute('d', on ? 'M6 4v16l13-8z' : 'M6 5h4v14H6zm8 0h4v14h-4z');
      dirty = true;
    }
    for (const name of actions) {
      $(name).onclick = () => {
        mode = name;
        for (const id of actions) $(id).setAttribute('aria-pressed',String(id === name));
        pause(false);
      };
    }
    $('play').onclick = () => pause(!paused);
    let drag = null;
    canvas.onpointerdown = e => {
      if (drag || !e.isPrimary) return;
      drag = {id:e.pointerId,x:e.clientX};
      canvas.setPointerCapture(e.pointerId);
    };
    canvas.onpointermove = e => {
      if (!drag || drag.id !== e.pointerId) return;
      direction -= (e.clientX - drag.x) * Math.PI / Math.min(500,innerWidth*.88);
      drag.x = e.clientX;
      $('hint').style.opacity = 0;
      dirty = true;
    };
    canvas.onpointerup = canvas.onlostpointercapture = canvas.onpointercancel = e => {
      if (drag && drag.id === e.pointerId) drag = null;
    };
    let dirty = true, resized = true, width, height;
    const radius = Math.max(span,vertical)*(kind==='whale'?1.72:2.23);
    let coast=null,sea=null;
    function fit() {
      width=canvas.clientWidth;
      height=canvas.clientHeight;
      renderer.setPixelRatio(Math.min(2,devicePixelRatio||1));
      renderer.setSize(width,height,false);
      const top=$('top').getBoundingClientRect().bottom, bottom=$('dock').getBoundingClientRect().top;
      const cy=(top+bottom)*.5;
      const focal=radius*Math.min(Math.max(bottom-top,60)/vertical,width/span,height/(vertical*1.1));
      camera.aspect=width/height;
      camera.fov=360/Math.PI*Math.atan(height/(2*focal));
      camera.setViewOffset(width,height,0,height/2-cy,width,height);
      if(coast)coast.dispose();
      if(!sea&&(swimmer||kind==='turtle'))sea=lagoon();
      if(!swimmer)coast=panorama(width,height,cy-focal*Math.tan(pitch));
      resized=false;
    }
    window.addEventListener('resize',()=>{resized = dirty = true;});
    const pose={time:0,dt:0,speed:walk,travel:0,graze:0,happy:0,ground:null,x:0,z:0,yaw:0,phase:0,scale:1};
    let last, phase=0, distance=0, focus=0;
    function animate(stamp) {
      if(resized){
        if(!canvas.clientWidth||!canvas.clientHeight){requestAnimationFrame(animate);return;}
        fit();
      }
      let dt=Math.min(.05,Math.max(0,(stamp-(last??stamp-16))/1000));
      last=stamp;
      if(!paused){
        if(mode==='trot'&&labels.length===2)dt*=.35;
        pose.time+=dt;
        pose.dt=dt;
        const target=mode==='walk'?walk:mode==='trot'?fast:0;
        pose.speed+=(target-pose.speed)*(1-Math.exp(-dt*12));
        if(Math.abs(target-pose.speed)<.01)pose.speed=target;
        pose.travel=pose.speed*dt;
        pose.graze=mode==='graze'?1:0;
        pose.happy=mode==='pet'?1:0;
        const swimming=kind==='turtle'&&mode==='trot';
        pose.airborne=above||swimming;
        pose.pitch=kind==='dolphin'?.19*Math.cos(1.34*pose.time):0;
        demo.update(pose);
        distance=(distance+pose.travel)%12;
        stage.visible=!pose.airborne;
        if(stage.visible)meadow(distance);
        // The comparison reproduces the former whole-model motion. Its
        // material did not enable the legacy position morphs on Three r128.
        if(pose.speed>0)phase+=dt*(pose.speed>2?10:5.5);
        const bounce=Math.abs(Math.sin(phase));
        let lift=0;
        if(kind==='turtle')lift=swimming?.24-floor:0;
        if(kind==='butterfly')lift=.38+.049*Math.sin(3.2*pose.time);
        if(kind==='dolphin')lift=.08*Math.sin(1.34*pose.time);
        demo.mesh.position.y=(demo.grounded?0:floor)+lift;
        if(kind==='dolphin')demo.mesh.rotation.x=pose.pitch;
        if(original){
          const moving=pose.speed>.02;
          let oldHop=0;
          if(kind==='deer'&&moving)oldHop=.07*bounce;
          if(kind==='rabbit'&&(moving||pose.happy))oldHop=.38*Math.abs(Math.sin(pose.time*(pose.happy?12:pose.speed>2?10:6)));
          if(kind==='fox'&&moving)oldHop=.19*bounce;
          if(kind==='cat'&&pose.happy)oldHop=.32*Math.abs(Math.sin(pose.time*11));
          if(kind==='sheep'&&pose.happy)oldHop=.35*Math.abs(Math.sin(pose.time*10));
          original.position.y=floor+lift+oldHop;
          original.rotation.x=pose.pitch;
          if(kind==='gull')original.rotation.z=-.14;
        }
        focus+=((pose.graze&&kind==='deer'?.19:kind==='fox'||kind==='cat'?-.11:0)-focus)*(1-Math.exp(-dt*4));
        dirty=true;
      }
      if(dirty){
        const r=radius*Math.cos(pitch);
        camera.position.set(Math.sin(direction)*r,aim+radius*Math.sin(pitch),focus+Math.cos(direction)*r);
        camera.lookAt(0,aim,focus);
        scene.background=sea&&pose.airborne?sea:coast;
        scene.background.offset.x=(direction+1.15)/(Math.PI*2);
        renderer.render(scene,camera);
        dirty=false;
      }
      requestAnimationFrame(animate);
    }
    animate(performance.now());
    $('splash').hidden=true;
  }

  // Pale shafts of light above a blue-green bay.
  function lagoon(){
    const c=document.createElement('canvas');
    c.width=1536;c.height=1024;
    const g=c.getContext('2d'),r=seed();
    const sky=g.createLinearGradient(0,0,0,1024);
    sky.addColorStop(0,'#b7f0dc');sky.addColorStop(.35,'#61bec2');sky.addColorStop(1,'#204966');
    g.fillStyle=sky;g.fillRect(0,0,1536,1024);
    const beam=g.createLinearGradient(0,0,0,880);
    beam.addColorStop(0,'#eeffe74a');beam.addColorStop(1,'#eaffff00');
    for(let i=0;i<26;i++){
      const x=r()*1810,w=15+r()*50;
      g.fillStyle=beam;g.beginPath();g.moveTo(x,0);g.lineTo(x+w,0);
      g.lineTo(x+w-230,880);g.lineTo(x-390,880);g.fill();
    }
    for(let i=0;i<680;i++){
      const x=1536*r(),y=1024*r();
      g.beginPath();g.ellipse(x,y,.6+2*r(),.6+2*r(),0,0,Math.PI*2);
      g.fillStyle=i%2?'#cffaff52':'#ffffff24';g.fill();
    }
    return new THREE.CanvasTexture(c);
  }
  // Daylight subset of forest.js's hand-painted animal palette.
  function paintCoat(shader) {
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <map_fragment>',`
        vec4 texel=texture2D(map,vUv);
        vec3 swatch=texel.rgb;
        #ifdef USE_COLOR
          swatch*=sqrt(max(vColor.rgb,vec3(0.)));
        #endif
        diffuseColor*=mapTexelToLinear(texel);
      `)
      .replace('#include <fog_fragment>',`
        const vec3 weights=vec3(.278,.61,.112);
        float y=dot(swatch,weights);
        vec3 wash=mix(vec3(.18,.10,.095),vec3(1.,.927,.807),smoothstep(.065,.905,y))+(swatch-y)*.77;
        vec3 paper=mix(swatch,wash,.47)+vec3(1.,.895,.79)*.065*(1.-abs(2.*y-1.));
        float exposure=(dot(gl_FragColor.rgb,weights)+.085)/(y+.085);
        float shade=.88+.106*smoothstep(.44,.84,exposure)+.083*smoothstep(1.02,1.37,exposure);
        float rim=1.-smoothstep(.055,.31,abs(dot(normal,normalize(vViewPosition))));
        float edge=smoothstep(.09,.40,fwidth(y))+.46*smoothstep(.28,1.05,length(fwidth(normal)));
        vec3 ink=paper*vec3(.45,.33,.37)+vec3(.048,.027,.02);
        vec3 painted=mix(paper*shade,ink,.39*min(1.,rim+.76*edge));
        gl_FragColor.rgb=clamp(mix(gl_FragColor.rgb,painted,.855),0.,1.);
        #include <fog_fragment>
      `);
  }

  function seed() {
    let x = 3472;
    return () => ((x = (Math.imul(1664525,x)+1013904223)>>>0) / 4294967296);
  }

  // Paint the distant coast once on resize. Unlike the field, distant forms
  // are treated as infinitely far away so only the camera angle affects them.
  function panorama(w,h,sea) {
    const c = document.createElement('canvas');
    c.width = w > 1050 ? 4096 : 2048;
    c.height = h > 700 ? 2048 : 1024;
    const g = c.getContext('2d'), random = seed();
    g.scale(c.width/(w*2),c.height/h);
    const unit = Math.min(w,h), sx = w*.807, sy = sea - unit*.114;
    const sky = g.createLinearGradient(0,0,0,h*.72);
    const water = THREE.MathUtils.clamp(sea/(h*.72),.02,.92);
    sky.addColorStop(0,'#8879a9');
    sky.addColorStop(.32*water,'#da93a7');
    sky.addColorStop(.73*water,'#ffb880');
    sky.addColorStop(water,'#ffe8a2');
    sky.addColorStop(water+.002,'#f9c79b');
    sky.addColorStop(water+.074,'#bfb6b2');
    sky.addColorStop(1,'#6c9bac');
    g.fillStyle = sky;
    g.fillRect(0,0,2*w,h);
    function ellipse(x,y,a,b,color) {
      g.fillStyle=color;
      g.beginPath(); g.ellipse(x,y,a,b,0,0,2*Math.PI); g.fill();
    }
    function polygon(color,coords) {
      g.fillStyle=color;
      g.beginPath();
      for(let i=0;i<coords.length;i+=2)g.lineTo(coords[i],coords[i+1]);
      g.closePath(); g.fill();
    }
    for(let i=0;i<24;i++){
      const x=random()*2*w, y=(.09+random()*.76)*sea, a=unit*(.04+random()*.12);
      const fill = i%2 ? '#ffddbc33' : '#ffedad33';
      ellipse(x,y,a,a*.044,fill);
      for(let j=0;j<6;j++)ellipse(x+(random()-.5)*a*1.5,y-a*.04,a*(.09+random()*.18),a*random()*.13,fill);
    }
    // Warm sun and its broken reflection on the water.
    for(const x of [sx,sx+2*w]) {
      const glow = g.createRadialGradient(x,sy,0,x,sy,.43*unit);
      glow.addColorStop(0,'#fff893'); glow.addColorStop(.26,'#ffe997ad'); glow.addColorStop(1,'#ffc58300');
      ellipse(x,sy,.43*unit,.43*unit,glow);
      ellipse(x,sy,.059*unit,.059*unit,'#fff9ca');
    }
    for(let i=0;i<900;i++) {
      const y=random()**1.4*.28, light=random()>.25;
      ellipse(random()*w*2,sea+y*unit,unit*(.003+random()*.027),.15+random()*.63,light?'#fff1ca77':'#6e739133');
    }
    for(let i=0;i<200;i++) {
      const t=random()**1.4;
      ellipse(sx+(random()-.5)*unit*(.082+t*.24),sea+t*.28*unit,unit*(.008+random()*.027),random()*.94+.28,'#fff3ad99');
    }
    function island(x, y, r, color) {
      g.beginPath();
      g.moveTo(x-r,y);
      g.bezierCurveTo(x-r*.68,y-r*.032,x-r*.45,y-r*.35,x-r*.07,y-r*.32);
      g.bezierCurveTo(x+r*.61,y-r*.24,x+r*.33,y-r*.09,x+r,y);
      g.fillStyle=color; g.fill();
      ellipse(x,y,r,.017*r,color);
    }
    for(let i=0;i<14;i++) {
      const x=(i+.5)*w/7;
      if(Math.abs(x-sx)<.15*unit)continue;
      island(x,sea+.006*unit,Math.min(.14*w,unit*(.08+random()*.24)),'#c58593aa');
    }
    // Small iconic lighthouse, cypresses and distant sailboats.
    const lx=.21*w, ly=sea+.045*unit, r=unit*.248;
    island(lx,ly,r,'#766387');
    island(lx-.28*r,ly+.009*r,r*.82,'#615b7a');
    for(let i=0;i<11;i++){
      const x=lx+(random()-.5)*r*1.15, h0=r*(.08+random()*.19);
      const y=ly-r*.28+Math.abs(x-lx)*.22;
      ellipse(x,y-h0*.37,h0*.16,h0*.66,i%2?'#6d5976':'#605b70');
    }
    g.save();
    g.translate(lx,ly-.22*r); g.scale(r,r);
    polygon('#ffdfb6',[-.09,0,-.062,-.35,.062,-.35,.09,0]);
    polygon('#d77966',[-.082,-.11,-.075,-.203,.075,-.203,.082,-.11]);
    polygon('#974e6066',[-.09,0,-.062,-.35,-.004,-.35,-.011,0]);
    g.fillStyle='#81465d';g.fillRect(-.09,-.367,.18,.034);
    g.fillStyle='#fff8b0';g.fillRect(-.055,-.452,.11,.085);
    polygon('#a44a53',[-.093,-.45,0,-.54,.093,-.45]);
    ellipse(0,-.555,.012,.03,'#61455e');
    g.restore();
    for(const x of [.62,1.32,1.72]) {
      g.save(); g.translate(x*w,sea+(.05+random()*.035)*unit); g.scale(unit*.055,unit*.055);
      polygon('#ffeeca',[-.32,-.07,.12,-.91,.12,-.1]);
      polygon('#b76c71',[.15,-.67,.4,-.1,.15,-.1]);
      polygon('#644d68',[-.48,0,.48,0,.28,.12,-.37,.12]);
      g.restore();
    }
    const skyMap = new THREE.CanvasTexture(c);
    skyMap.encoding = THREE.sRGBEncoding;
    skyMap.wrapS = THREE.RepeatWrapping;
    skyMap.repeat.x = .5;
    return skyMap;
  }

  // All ground details travel backwards at the exact speed of the gait.
  // The grass and petals are one mesh. Only a uniform changes per frame.
  function makeMeadow(scene) {
    const rand = seed();
    const c=document.createElement('canvas');
    c.width=c.height=512;
    const g=c.getContext('2d');
    const colors=g.createLinearGradient(0,0,512,0);
    colors.addColorStop(0,'#a6b46a');
    colors.addColorStop(.39,'#b4b762');
    colors.addColorStop(.5,'#d7c277');
    colors.addColorStop(.63,'#b3b966');
    colors.addColorStop(1,'#9fc379');
    g.fillStyle=colors;
    g.fillRect(0,0,512,512);
    for (let i=0;i<5700;i++) {
      const x=rand()*512,y=rand()*512,a=.55+Math.pow(rand(),6)*9;
      g.fillStyle=rand()>.4?'#fff5aa39':'#735e3a2b';
      for (const yy of [y,y+(y<256?512:-512)]) {
        g.beginPath();g.ellipse(x,yy,a, .7*a,0,0,2*Math.PI);g.fill();
      }
    }
    const tex=new THREE.CanvasTexture(c);
    tex.wrapT=THREE.RepeatWrapping;
    tex.encoding=THREE.sRGBEncoding;
    const disc=new THREE.CircleGeometry(6,80);
    function layer(material,y){
      const mesh = new THREE.Mesh(disc,material);
      mesh.rotation.x=-Math.PI/2;
      mesh.position.y=y;
      scene.add(mesh);
      return mesh;
    }
    layer(new THREE.MeshBasicMaterial({map:tex}),0);
    layer(new THREE.ShadowMaterial({color:0x2c1c39,opacity:.26,depthWrite:false}),.002).receiveShadow=true;
    // Additional ambient contact under the deer, independent of the key light.
    const soft = document.createElement('canvas');
    soft.width=soft.height=128;
    const pen=soft.getContext('2d'), falloff=pen.createRadialGradient(64,64,0,64,64,64);
    falloff.addColorStop(0,'#422c3b66');
    falloff.addColorStop(1,'#422c3b00');
    pen.fillStyle=falloff; pen.fillRect(0,0,128,128);
    const shadow=new THREE.CanvasTexture(soft);
    shadow.encoding=THREE.sRGBEncoding;
    const contact=layer(new THREE.MeshBasicMaterial({map:shadow,transparent:true,depthWrite:false}),.004);
    contact.scale.set(.092,.16,1);
    contact.position.z=-.15;
    const pos=[],anchors=[],dyes=[];
    let x,z;
    function triangle(a,b,c,color,tip=color) {
      pos.push(...a,...b,...c);
      anchors.push(x,z,x,z,x,z);
      for(const rgb of [color,color,tip]) dyes.push(rgb>>16,(rgb>>8)&255,rgb&255);
    }
    for(let i=0;i<2900;i++) {
      x=rand()*12-6;z=rand()*12-6;
      const shoulder = Math.abs(x)>.82;
      if (!shoulder && rand()>.26) continue;
      const maxHeight = shoulder ? .048+rand()*.11 : .009+rand()*.022;
      const tint=rand()>.6?0xffdc78:0xc6d977;
      for(let j=-1;j<=1;j++) {
        const angle=rand()*Math.PI*2, r=.013+rand()*.012;
        const dx=r*Math.cos(angle), dz=r*Math.sin(angle);
        triangle([-dx,0,-dz],[dx,0,dz],[j*.067,maxHeight*(.48+rand()*.52),j*.04],0x729354,tint);
      }
      if(Math.abs(x)>1.05 && rand()<.14) {
        const h=maxHeight+.036, angle=rand()*Math.PI;
        const dx=Math.sin(angle)*.05, dz=Math.cos(angle)*.05;
        const flower = rand()>.67?0xff9478:rand()>.52?0xfff3bf:0xffbd45;
        const core=[0,h,0];
        for(let k=0;k<5;k++) {
          const a=k*Math.PI*2/5;
          const petal = t=>[Math.cos(t)*.043,h+.015+.023*Math.cos(t+angle),Math.sin(t)*.043];
          triangle(petal(a-.49),petal(a+.49),core,flower,0xf9cc63);
        }
        triangle([-dz*.18,0,-dx*.18],[dz*.18,0,dx*.18],core,0x6a8b4e);
      }
    }
    const stems=new THREE.BufferGeometry();
    stems.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    stems.setAttribute('anchor',new THREE.Float32BufferAttribute(anchors,2));
    stems.setAttribute('dye',new THREE.Uint8BufferAttribute(dyes,3,true));
    const drift={value:0};
    const plants=new THREE.Mesh(stems,new THREE.ShaderMaterial({
      side:THREE.DoubleSide,
      uniforms:{drift},
      vertexShader:`
        uniform float drift;
        attribute vec2 anchor;
        attribute vec3 dye;
        varying vec3 color;
        void main() {
          vec2 root=vec2(anchor.x,mod(anchor.y+6.-drift,12.)-6.);
          vec3 p=vec3(root.x,0.,root.y)+position*(1.-smoothstep(5.0,5.9,length(root)));
          color=dye;
          gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
        }
      `,
      fragmentShader:`
        varying vec3 color;
        void main() { gl_FragColor=vec4(color,1.); }
      `
    }));
    plants.frustumCulled=false;
    scene.add(plants);
    return distance=>{
      tex.offset.y=-distance/12;
      drift.value=distance;
    };
  }
})();
