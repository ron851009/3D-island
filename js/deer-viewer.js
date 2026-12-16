'use strict';
// Isolated preview. This page has no game loop, player state or save access.
(() => {
  const $ = id => document.getElementById(id);
  const canvas = $('stage');
  function fail(reason) {
    console.error(reason);
    $('status').textContent = '小鹿暫時無法顯示。請確認網路連線，並用支援 WebGL 的瀏覽器開啟。';
    $('retry').hidden = false;
    $('splash').hidden = false;
  }
  try {
    const renderer = new THREE.WebGLRenderer({canvas, antialias:true});
    canvas.addEventListener('webglcontextlost', fail);
    new THREE.GLTFLoader().load('./鹿_1024.glb', gltf => {
      try { start(renderer, gltf.scene.getObjectByProperty('isMesh', true)); }
      catch (e) { fail(e); }
    }, undefined, fail);
  } catch (e) { fail(e); }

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
    const meadow = makeMeadow(scene);
    const box = new THREE.Box3().setFromObject(source);
    const size = box.getSize(new THREE.Vector3());
    const scale = 1.94 / Math.max(size.x, size.y, size.z);
    // Build both once. Only the visible version is drawn. Maintain the new
    // rig's gait phase in the background for an immediate matched comparison.
    const demo = createIslandDeerRig(source);
    const original = makeOriginal(source);
    const floor = -box.min.y * scale;
    for (const deer of [demo.mesh, original]) {
      deer.scale.setScalar(scale);
      deer.position.y = floor;
      deer.castShadow = true;
      deer.material.roughness = 1;
      deer.material.metalness = 0;
      deer.material.roughnessMap = deer.material.metalnessMap = deer.material.normalMap = null;
      deer.material.onBeforeCompile = paintDeer;
      scene.add(deer);
    }
    original.visible = false;
    let mode = 'walk', paused = false, direction = -1.15;
    const actions = ['walk','trot','graze','pet'];
    const chooseRig = show => {
      demo.mesh.visible = show;
      original.visible = !show;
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
    const radius = 5.5, pitch = .095;
    // Keep the full animal between the controls, even on short landscape phones.
    function fit() {
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      renderer.setPixelRatio(Math.min(2,devicePixelRatio || 1));
      renderer.setSize(width,height,false);
      const top = $('top').getBoundingClientRect().bottom;
      const bottom = $('dock').getBoundingClientRect().top;
      const cy = (top + bottom)*.5;
      const focal = radius*Math.min((bottom-top)/2.54,width/2.48,height/2.98);
      camera.aspect = width/height;
      camera.fov = 360/Math.PI * Math.atan(height/(2*focal));
      camera.setViewOffset(width,height,0,height/2-cy,width,height);
      if (scene.background) scene.background.dispose();
      scene.background = panorama(width,height,cy - focal*Math.tan(pitch));
      resized = false;
    }
    window.addEventListener('resize',()=>{resized = dirty = true;});
    const pose = {time:0,dt:0,speed:1.1,travel:0,graze:0,happy:0,ground:null,x:0,z:0,yaw:0};
    let last, phase = 0, neck = 0, distance = 0, focus = 0;
    function animate(stamp) {
      if (resized) {
        if (!canvas.clientWidth || !canvas.clientHeight) {
          requestAnimationFrame(animate);
          return;
        }
        fit();
      }
      const dt = Math.min(.05, Math.max(0,(stamp - (last ?? stamp-16))/1000));
      last = stamp;
      if (!paused) {
        pose.time += dt;
        pose.dt = dt;
        const target = mode==='walk'?1.1:mode==='trot'?3.8:0;
        pose.speed += (target - pose.speed) * (1-Math.exp(-dt*12));
        if (Math.abs(target-pose.speed)<.01) pose.speed = target;
        pose.travel = pose.speed * dt;
        pose.graze = mode === 'graze' ? 1 : 0;
        pose.happy = mode === 'pet' ? 1 : 0;
        demo.update(pose);
        distance = (distance + pose.travel) % 12;
        meadow(distance);
        // V6.10.9 parent motion, neck driver and original morph weights.
        if (pose.speed > 0) phase += dt * (pose.speed > 2 ? 10 : 5.5);
        const goal = pose.graze ? .85 + .1*Math.sin(pose.time*3.5) : pose.happy ? .35 : 0;
        neck += (goal-neck)*Math.min(1,dt*(pose.happy?7:4));
        original.morphTargetInfluences[0] = Math.min(1, pose.speed*1.8)*Math.sin(phase);
        original.morphTargetInfluences[1] = neck;
        original.position.y = floor + (pose.speed ? Math.abs(Math.sin(phase))*.07 : 0);
        focus += ((pose.graze ? .19 : 0)-focus)*(1-Math.exp(-dt*4));
        dirty = true;
      }
      if (dirty) {
        const r = radius*Math.cos(pitch);
        camera.position.set(Math.sin(direction)*r, .95+radius*Math.sin(pitch), focus+Math.cos(direction)*r);
        camera.lookAt(0,.95,focus);
        // Move the painted horizon with the orbit.
        scene.background.offset.x = (direction+1.15)/(Math.PI*2);
        renderer.render(scene,camera);
        dirty = false;
      }
      requestAnimationFrame(animate);
    }
    animate(performance.now());
    $('splash').hidden = true;
  }

  // The original deer uses a position morph rather than skin weights. Preserve
  // its r128 material flags so the comparison reflects the shipped version.
  function makeOriginal(source) {
    const geometry = source.geometry.clone();
    const pos = geometry.getAttribute('position');
    const leg = new THREE.BufferAttribute(new Float32Array(pos.count*3),3);
    const head = leg.clone(), blend = THREE.MathUtils.smoothstep;
    for (let i=0; i<pos.count; i++) {
      const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
      leg.setZ(i,.18*Math.sign(x)*Math.sign(z)*blend(-y,.33,.81));
      const k = blend(z,.1,.52)*blend(y,-.25,.23);
      head.setXYZ(i,0,-.48*k,.28*y*k);
    }
    geometry.morphTargetsRelative = true;
    geometry.morphAttributes.position = [leg,head];
    return new THREE.Mesh(geometry, source.material.clone());
  }

  // Daylight subset of forest.js's hand-painted animal palette.
  function paintDeer(shader) {
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <map_fragment>',`
        vec4 texel=texture2D(map,vUv);
        vec3 swatch=texel.rgb;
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
