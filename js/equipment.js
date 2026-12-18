'use strict';
// One catalogue for the handbooks, stores and equipment slots. An item may
// be inspected before it is acquired. Only equip() commits a selection.
window.islandGear=(()=>{
  const $=key=>document.getElementById('gear-'+key);
  const modal=$('modal'),list=$('list'),stage=$('stage'),use=$('use');
  const {sin,cos,PI,min,max}=Math;
  const products=[...SHOP_ITEMS,...MERCHANT_POOL];
  const slots=[
    ['hatId','頭飾','none',HATS],
    ['outfitId','服裝','denim',OUTFITS],
    ['shoeId','鞋子','canvas',[
      {id:'canvas',name:'原裝帆布鞋',tint:0xf8eee1},
      {id:'rose',name:'莓果紅鞋',tint:0xc54c57},
      {id:'lagoon',name:'海鹽青鞋',tint:0x32878a},
      {id:'cocoa',name:'可可棕鞋',tint:0x835544}
    ]],
    ['ribbonId','飄帶','none',[
      {id:'none',name:'不繫飄帶'}, {id:'red',name:'夕陽紅緞帶',tint:0xe63642},
      {id:'gold',name:'向日葵黃',tint:0xffb335},{id:'mist',name:'海霧藍',tint:0x56bacf},
      {id:'lilac',name:'藤花紫',tint:0xa688dc}
    ]],
    ['lampId','腰燈','none',[
      {id:'none',name:'不掛腰燈'},
      {id:'amber',name:'暖橙星燈',tint:0xffb84d,glass:0xffe296,light:0xffb454},
      {id:'mint',name:'潮汐螢燈',tint:0x4ae5d3,glass:0x9dfff4,light:0x67d8ce},
      {id:'violet',name:'紫暮月燈',tint:0xce8cfa,glass:0xf2caff,light:0xd2a1f8}
    ]],
    ['charmId','護符','none',[
      {id:'none',name:'不戴護符'}, {id:'wind',name:'海風護符',tint:0x40999d}
    ]]
  ].map(([key,title,base,items],i)=>({key,title,base,i,
    items:items.map(item=>({...item,name:item.name.split(' ').pop(),
      product:item.shopId?products.find(p=>p.id===item.shopId):null}))}));
  const byKey=Object.fromEntries(slots.map(s=>[s.key,s]));
  const owned=item=>item.reward?!!state.market.stock.parkdress:item.id==='wind'?state.hasWindCharm:!item.shopId||!!state.ownedShopItems[item.shopId];
  const get=(slot,id)=>slot.items.find(x=>x.id===id)||slot.items[0];
  const worn=slot=>get(slot,state[slot.key]);
  const select=(slot,item)=>item&&owned(item)?item.id:slot.base;
  const hats=HATS.filter(h=>h.id!=='none').map(h=>h.id);
  const propColors=()=>({fabric:{value:new THREE.Vector4()},shoe:{value:new THREE.Vector4()}});
  const colors=propColors();
  const setDye=(dst,c,enable)=>dst.value.set(((c>>16)&255)/255,((c>>8)&255)/255,(c&255)/255,enable?1:0);
  function dyes(target,look){
    setDye(target.fabric,look.outfitId.jacket,!look.outfitId.cut&&look.outfitId.id!=='denim');
    setDye(target.shoe,look.shoeId.tint,look.shoeId.id!=='canvas')
  }
  // Restrict dyes to blue denim and the shoe uppers in bind space. Preserve
  // the mapped seams, folds, buttons, painted skin, socks and facial shader.
  function tint(shader,palette,textured){
    shader.uniforms.islandCloth=palette.fabric;
    shader.uniforms.islandShoe=palette.shoe;
    const helper=`
      uniform vec4 islandCloth;
      uniform vec4 islandShoe;
      vec3 dyeFabric(vec3 c,vec3 p){
        if(islandCloth.a>.5 && p.y>.425 && p.y<1.31){
          float blue=smoothstep(.018,.085,c.b-c.r)*smoothstep(.002,.039,c.b-c.g);
          float l=dot(c,vec3(.26,.61,.13));
          vec3 tone=islandCloth.rgb*(.39+1.13*l)+vec3(.48)*max(0.,l-.59);
          c=mix(c,min(vec3(.997),tone),blue);
        }
        if(islandShoe.a>.5 && p.y<.159){
          float upper=smoothstep(.028,.047,p.y)*(1.-smoothstep(.123,.153,p.y));
          c=mix(c,c*(islandShoe.rgb+.055),upper);
        }
        return c;
      }
    `;
    if(textured){
      islandTailor.shader(shader);
      shader.fragmentShader=helper+shader.fragmentShader.replace(
        'vec4 originalTexel=texture2D(map,vUv);',
        'vec4 originalTexel=texture2D(map,vUv); originalTexel.rgb=dyeFabric(originalTexel.rgb,facePoint);')
    }else{
      shader.vertexShader=helper+shader.vertexShader.replace('#include <color_vertex>',
        '#include <color_vertex>\n#ifdef USE_COLOR\n vColor.rgb=dyeFabric(vColor.rgb,position);\n#endif\n')
    }
  }
  function fallback(material,palette){
    material.customProgramCacheKey=()=>'island-girl-gear30';
    material.onBeforeCompile=shader=>{heroTone(shader);tint(shader,palette,false)};
    material.needsUpdate=true
  }
  if(littleGirl)fallback(littleGirl.mesh.material,colors);

  // A small scallop pin follows the chest on both rigs, not the camera.
  let pin=null,liveAvatar=null;
  function makePin(){
    const shell=villagePart614('wind-pin',(oval,turn,add)=>{
      const gold=0xe3a251;
      oval(0x24646d,0,0,0,.047,.046,.012);
      for(let i=-3;i<4;i++){
        const a=i*.27;
        oval(i%2?0x88e5d8:0xffefbc,.022*sin(a),-.009+.016*cos(a),.012,.009,.029,.009,-a)
      }
      oval(gold,0,-.022,.02,.02,.014,.01);
      oval(0xfff2dd,0,-.022,.029,.009,.009,.008)
    });
    return shell
  }
  // Move the wind pin off the bow, bib, or mail strap. Keep its original
  // mount for the denim collection, including when cancelling a try-on.
  function placePin(obj,live,cut){
    const level=cut==='postman' ? .203 : cut==='harvest' ? .183 : .168;
    const x=cut ? .104 : 0;
    obj.position.set(x*(live?1:.819),live ? .122 : .234,cut?level*(live?1:.826):(live ? .191 : .185));
    obj.rotation.y=cut ? .42 : 0
  }
  function attach(obj,parent,live){
    parent.add(obj);
    placePin(obj,live,worn(byKey.outfitId).cut);
    obj.scale.setScalar(live?1:.89);
    obj.rotation.x=-.13
  }
  function mount(live){
    liveAvatar=live;
    islandTailor.retire(littleGirl?.mesh);
    islandTailor.fit(live.mesh,worn(byKey.outfitId).cut,true);
    if(pin)attach(pin,live.mesh.skeleton.bones.find(b=>b.name.endsWith('Spine2')),true);
    if(active)dirty=true
  }
  function setLamp(target,look){
    const lamp=look.lampId;
    // Keep the point-light count stable. Changing it makes Three.js
    // rebuild shaders for the whole island on the next rendered frame.
    const lit=lamp.id!=='none';
    if(target!==hipLantern)target.visible=true;
    for(const part of target.children)if(!part.isLight)part.visible=lit;
    if(lit){
      target.children[1].material.color.setHex(lamp.glass);
      target.children[2].material.color.setHex(lamp.tint);
      if(target.children[3]?.isPointLight)target.children[3].color.setHex(lamp.light)
    }
  }
  function current(slot=null,item=null){
    return Object.fromEntries(slots.map(s=>[s.key,s===slot?item:worn(s)]))
  }
  function apply(){
    for(const s of slots)state[s.key]=select(s,worn(s));
    const look=current();
    dyes(colors,look);
    islandTailor.fit(liveAvatar?.mesh||littleGirl?.mesh,look.outfitId.cut,!!liveAvatar);
    if(look.ribbonId.tint)scarfMat.color.setHex(look.ribbonId.tint);
    scarfRibbon.visible=look.ribbonId.id!=='none';
    setLamp(hipLantern,look);
    if(windCharmActive()&&!pin){
      pin=makePin();
      if(liveAvatar)mount(liveAvatar);
      else if(littleGirl)attach(pin,littleGirl.j.spine,false)
    }
    if(pin){placePin(pin,!!liveAvatar,look.outfitId.cut);pin.visible=windCharmActive()}
  }

  // Preview shares only immutable buffers and maps with the traveller.
  // A separate skeleton, material uniforms and props keep try-ons private.
  let active=false,dirty=false,preview=null,client=null,lastDraw=-Infinity,angle=0,turnTo=0,drag=null;
  let slot=null,pick=null,fromBook=false;
  function portraitBackdrop(){
    const paper=document.createElement('canvas');paper.width=800;paper.height=800;
    const c=paper.getContext('2d');
    const sky=c.createLinearGradient(0,0,0,800);
    ['#90c6d1','#ffdeb4','#ffa980','#83bcc0','#538e9c'].forEach((v,i)=>sky.addColorStop([0,.4,.57,.58,1][i],v));
    c.fillStyle=sky;c.fillRect(0,0,800,800);
    function oval(x,y,w,h,color){
      c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,0,0,PI*2);c.fill()
    }
    function island(x,y,w,h,col){
      c.fillStyle=col;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+w*.37,y-h*1.43,x+w*.66,y-h*.49);
      c.lineTo(x+w,y);c.fill()
    }
    oval(580,313,129,127,'#ffe9b345');oval(580,313,104,103,'#fff3c581');
    oval(580,313,84,83,'#fff6cd');
    for(const [x,y,d] of [[93,216,.94],[666,176,.64],[727,320,.65],[199,352,.54]]){
      c.save();c.translate(x,y);c.scale(d,d);c.fillStyle='#fff6e39c';
      c.beginPath();c.moveTo(-143,0);c.bezierCurveTo(-136,-25,-78,-21,-72,-24);
      c.bezierCurveTo(-33,-64,35,-55,54,-23);c.quadraticCurveTo(110,-22,147,0);c.fill();c.restore()
    }
    island(-70,461,522,86,'#9f8ba1');island(430,461,477,119,'#ae929c');
    island(-160,492,443,124,'#638996');island(556,483,425,101,'#697887');
    c.save();c.translate(118,419);
    c.fillStyle='#fff1d0';c.beginPath();c.moveTo(-17,0);c.lineTo(-10,-85);c.lineTo(10,-85);c.lineTo(17,0);c.fill();
    c.fillStyle='#c16d56';c.fillRect(-13,-45,26,17);c.fillRect(-15,-85,30,6);c.fillRect(-11,-108,22,23);
    c.beginPath();c.moveTo(-18,-108);c.lineTo(0,-121);c.lineTo(18,-108);c.fill();
    c.fillStyle='#ffefaa';c.fillRect(-7,-104,14,16);c.restore();
    for(let i=0;i<90;i++){
      const x=(i*257+49)%817,y=491+((i*157)%297);
      oval(x,y,9+(i%9)*4,i%4===0?2:1.1,'#fff8e458')
    }
    for(let i=0;i<18;i++)oval(572+sin(i*4.23)*44,474+9*i,62-i*2.5,2.5,'#fff2bf98');
    const tex=new THREE.CanvasTexture(paper);tex.encoding=THREE.sRGBEncoding;
    return tex
  }
  function makePortrait(){
    const scene=new THREE.Scene(),cam=new THREE.OrthographicCamera(-1,1,1,-1,.02,18);
    const actor=new THREE.Group(),sun=new THREE.DirectionalLight(0xffebd6,1.43);
    sun.position.set(-2.2,3.7,4.4);
    const rim=new THREE.DirectionalLight(0xffce9e,.59);rim.position.set(2,2,-4);
    scene.add(actor,sun,rim,new THREE.HemisphereLight(0xfffaf5,0xffdec4,1.33));
    scene.background=portraitBackdrop();
    function disk(w,y,col){
      const geo=new THREE.CylinderGeometry(w,w,.048,56);
      const o=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({color:col,roughness:.96}));
      o.position.y=y;scene.add(o)
    }
    disk(.677,-.074,0xb57546);disk(.685,-.052,0xefd19b);disk(.668,-.026,0xf9dfb7);
    const shade=new THREE.Mesh(new THREE.PlaneGeometry(1.13,.82),playerShadow.material.clone());
    shade.rotation.x=-PI/2;shade.position.y=.001;shade.material.opacity=.34;actor.add(shade);
    const cape=new THREE.Mesh(scarfGeo.clone(),scarfMat.clone());
    cape.frustumCulled=false;
    const v=cape.geometry.attributes.position;
    for(let i=0;i<SCARF_NODES;i++){
      const u=i/(SCARF_NODES-1),w=.082-.031*u;
      const x=-.242*Math.sin(u*2.1)+.05*u*u,y=.984-.76*u,z=-.12-.226*Math.sin(2.24*u)-.065*u;
      v.setXYZ(i*2,x-w,y,z+.027);v.setXYZ(i*2+1,x+w,y,z-.027)
    }
    cape.geometry.computeVertexNormals();actor.add(cape);
    const colors=propColors(),mood={value:new THREE.Vector3(0,.78,.48)};
    return {scene,cam,actor,colors,mood,cape,pin:makePin(),mesh:null}
  }
  function fitPortrait(p){
    const live=!!liveAvatar,m=live?liveAvatar.mesh:littleGirl?.mesh;
    if(!m||p.source===m)return;
    if(p.mesh){
      p.actor.remove(p.mesh);p.mesh.material.dispose();p.mesh.skeleton.dispose?.();
      p.lamp.children[1].material.dispose();p.lamp.children[2].material.dispose()
    }
    p.source=m;
    const mat=m.material.clone();
    if(live)islandTraveller.expression(mat,p.mood,p.colors);
    else fallback(mat,p.colors);
    const copy=p.mesh=new THREE.SkinnedMesh(m.geometry,mat);
    const old=m.skeleton.bones,bones=old.map(b=>{const n=new THREE.Bone();n.name=b.name;return n});
    for(let k=0;k<bones.length;k++){
      const j=old.indexOf(old[k].parent);
      (j<0?copy:bones[j]).add(bones[k])
    }
    copy.bind(new THREE.Skeleton(bones,m.skeleton.boneInverses.map(v=>v.clone())),m.bindMatrix.clone());
    copy.pose();copy.frustumCulled=false;
    copy.scale.setScalar(live ? .765 : 1);
    p.actor.add(copy);
    const b=name=>bones.find(j=>j.name.replace(/^mixamorig:?/,'')===name);
    const head=p.head=b(live?'Head':'head'),hips=b(live?'Hips':'hips');
    // pose() rebuilt the bind skeleton. Match the live traveller exactly.
    head.scale.copy(old[bones.indexOf(head)].scale);
    p.hats=hatSlot.clone(true);head.add(p.hats);
    const lamp=p.lamp=hipLantern.clone(true);
    for(const child of lamp.children.slice())if(child.isLight)lamp.remove(child);
    for(const j of [1,2])lamp.children[j].material=lamp.children[j].material.clone();
    hips.add(lamp);lamp.position.set(...(live?[.271,.082,-.288]:[.245,.092,-.205]));
    attach(p.pin,b(live?'Spine2':'spine'),live);
    if(live){
      for(const [side,sign] of [['Left',1],['Right',-1]]){
        b(side+'Arm').rotation.set(.046,-sign*.01,-sign*.14);
        b(side+'ForeArm').rotation.set(-.16,0,-sign*.079);
        b(side+'Hand').rotation.z=-sign*.18;
        b(side+'Foot').rotation.y=sign*.07
      }
    }else for(const sign of [-1,1])b('arm'+sign).rotation.z=sign*.14;
  }
  function dress(p){
    const look=current(slot,pick);
    dyes(p.colors,look);
    if(!p.mesh)return;
    islandTailor.fit(p.mesh,look.outfitId.cut,!!liveAvatar);
    p.hats.children.forEach((h,i)=>h.visible=hats[i]===look.hatId.id);
    placePin(p.pin,!!liveAvatar,look.outfitId.cut);
    p.pin.visible=look.charmId.id==='wind';
    p.cape.visible=look.ribbonId.id!=='none';
    if(p.cape.visible)p.cape.material.color.setHex(look.ribbonId.tint);
    setLamp(p.lamp,look)
  }
  function render(now){
    if(!dirty&&!drag&&now-lastDraw<32)return;
    const dt=min(.06,(now-lastDraw)/1000);lastDraw=now;
    try{
      const p=preview||(preview=makePortrait());
      if(dirty){fitPortrait(p);dress(p);client=stage.getBoundingClientRect();dirty=false}
      if(!client||!client.width||!client.height){dirty=true;return}
      const {left,top,width:w,height:h}=client,canvasBox=canvas.getBoundingClientRect();
      const cam=p.cam,aspect=w/h,half=max(.995,.714/aspect),t=now*.001;
      const v=half*aspect;
      cam.left=-v;cam.right=v;cam.top=half;cam.bottom=-half;
      cam.position.set(0,1.68,5.65);cam.lookAt(0,.807,0);cam.updateProjectionMatrix();
      if(!drag)angle+=(turnTo-angle)*(1-Math.exp(-dt*13));
      p.actor.rotation.y=angle;
      p.mood.value.x=Math.pow(max(0,cos(1.88*t)),145);
      if(p.head)p.head.rotation.set(.012+.008*sin(2.42*t),.043*sin(1.18*t),.024*sin(1.62*t));
      renderer.setViewport(left-canvasBox.left,canvasBox.height-(top-canvasBox.top)-h,w,h);
      renderer.render(p.scene,cam)
    }catch(err){
      console.warn('Equipment preview',err);
      close();showToast('暫時無法顯示試穿畫面，請稍後再試。',2100)
    }finally{
      const dim=renderer.getSize(renderSize);
      renderer.setViewport(0,0,dim.x,dim.y)
    }
  }
  const renderSize=new THREE.Vector2();

  const gold='#e9ad55';
  const symbols={
    straw:'<ellipse cx="24" cy="31" rx="21" ry="8" fill="#edbd6b"/><path d="M11 29Q11 9 19 9H29Q37 9 37 29Q24 34 11 29Z"/><path fill="#df7460" d="M11 23Q24 28 37 23L37 29Q24 34 11 29Z"/><path d="M17 17Q17 13 22 13" stroke="#fff2bb"/>',
    beret:'<path d="M24 15L21 9" stroke-width="4"/><path d="M6 24C8 12 37 6 42 22C44 32 35 32 33 36H13C11 32 3 33 6 24Z"/><path fill="#904752" d="M11 30Q23 27 36 30L34 36H13Z"/><path d="M12 23Q14 18 20 17" fill="none" stroke="#fff0ce"/>',
    crown:'<ellipse cx="24" cy="26" rx="19" ry="11" stroke="#61815e" stroke-width="4" fill="none"/>'+[8,16,25,34,41].map((x,i)=>'<circle cx="'+x+'" cy="'+[30,36,37,35,29][i]+'" r="5"/>').join(''),
    captain:'<path d="M9 28Q-2 17 14 14Q25 3 36 14Q51 18 38 28Z" fill="#fff9ef"/><rect x="10" y="25" width="28" height="7" fill="#41628a"/><path d="M10 32Q24 44 38 32Z" fill="#254460"/><circle cx="24" cy="21" r="5"/>',
    halo:'<ellipse cx="24" cy="25" rx="18" ry="10" fill="none" stroke="#d2963b" stroke-width="5"/><path d="M30 5L33 13L41 16L33 19L30 27L27 19L19 16L27 13Z" fill="#fff2a6"/>',
    starcrown:'<path d="M5 14L16 24L24 9L32 24L43 14L38 36H10Z"/><path d="M10 31H38"/><path d="M24 19L27 24L24 28L21 24Z" fill="#428e8a"/>',
    regatta:'<path d="M16 6H32L44 13L39 23L34 20L32 25L40 40Q24 45 8 40L16 25L14 20L9 23L4 13Z" fill="#fff3db"/><path d="M14 7L24 18L34 7L29 6L24 11L19 6ZM16 24H32L40 40Q24 45 8 40Z"/><path d="M11 37Q24 40 37 37" fill="none" stroke="#f7e6b5"/><path d="M18 15L24 17L30 15L29 21L24 19L19 21Z" fill="#ce4437"/>',
    harvest:'<path d="M16 7L23 11L31 7L44 15L38 24L32 19H16L10 24L4 15Z" fill="#ffdc88"/><path d="M14 8H18L19 16H29L30 8H34V25L38 39L26 41L24 30L22 41L10 39L14 25Z"/><path d="M19 21H29L28 26L24 28L20 26Z" fill="#90cca6"/><path d="M11 37L21 38M27 38L37 37" stroke="#ffda81" stroke-width="3"/>',
    blossom:'<path d="M14 8Q24 14 34 8Q46 10 42 21L34 22L31 20L32 25L42 39Q24 47 6 39L16 25L17 20L14 22L6 21Q2 10 14 8Z"/><path d="M13 8Q15 19 24 14Q33 19 35 8Q24 12 13 8Z" fill="#fff0cf"/><path d="M14 26Q24 30 34 26M10 33Q16 37 24 34Q32 37 38 33" stroke="#fff3dc" fill="none"/><path d="M16 23H32" stroke="#952c56" stroke-width="4"/>',
    postman:'<path d="M16 7H32L45 24H35L39 39H9L13 24H3Z"/><path d="M16 7L13 14L6 23Q24 28 42 23L35 14L32 7Z" fill="#5f9c73"/><path d="M15 6L32 6L34 12L23 15L13 11Z" fill="#f6b44f"/><path d="M32 14L13 31" stroke-width="3"/><rect x="7" y="26" width="16" height="11" rx="3" fill="#c77643"/><circle cx="15" cy="31" r="2" fill="#ffd17b"/>',
    outfitId:'<path d="M16 7Q24 15 32 7L44 15L38 24L33 22L34 34H14L15 22L10 24L4 15Z" fill="#fff7e8"/><path d="M15 8L19 8L20 16H28L29 8H33V25L39 39Q24 44 9 39L15 25Z"/><path d="M20 23H28V29Q24 33 20 29Z" fill="#fffcf8" fill-opacity=".45"/><path d="M17 18H18M30 18H31" stroke="#fff3ba"/>',
    shoeId:'<path d="M6 15Q15 20 24 11C31 27 42 20 43 33L40 36H5Z"/><path d="M5 32L43 31V35Q43 39 37 39H5Z" fill="#fff5de"/><path d="M24 18L19 22M29 22L24 26" stroke="#fff6dd" stroke-width="3"/>',
    ribbonId:'<path d="M22 18Q7 2 5 12L6 29Q9 34 21 24Q18 33 11 38L20 41L24 24L31 41L39 36Q32 32 27 23Q44 36 43 23V11Q42 3 25 18Z"/><rect x="20" y="15" width="8" height="11" rx="3" fill="#fff1bd"/>',
    lampId:'<path d="M17 15C15 1 33 1 31 15M24 37V44" fill="none" stroke-width="3"/><rect x="11" y="13" width="26" height="24" rx="9"/><path d="M15 12H33M15 38H33" stroke-width="4"/><path d="M24 17L26 23L32 25L26 27L24 33L22 27L16 25L22 23Z" fill="#fffce3" stroke="none"/>',
    charmId:'<path d="M5 21C1 13 11 9 14 12C16 3 32 3 34 12C42 9 46 18 42 23L29 36H18Z"/><path fill="none" stroke="#fff8d7" d="M24 9V34M13 14L21 34M35 14L27 34"/><circle cx="24" cy="36" r="5" fill="#ffe298"/>'
  };
  const ink={straw:0xffdb88,crown:0xf48d9a,beret:0xdd5b73};
  function icon(s,it){
    const id=s.i===0?(it.id==='none'?'straw':it.id):it.cut||s.key;
    const color=it.tint||it.jacket||ink[id];
    const paint=color?'#'+color.toString(16).padStart(6,'0'):gold;
    return '<svg aria-hidden="true" viewBox="0 0 48 48" fill="'+paint+'" stroke="#684534" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.65">'+symbols[id]+'</svg>'
  }
  const descriptions=[
    '跟著頭部轉動，不影響移動速度。',
    '保留吊帶與布料紋理，只更換配色。',
    '帆布鞋配色，不影響跑跳和落地。',
    '走動時隨風飄揚，進屋或下水會收起。',
    '夜間照亮身旁，與手持星燈分開。',
    '滑翔速度提升約 25%，留下金色光跡。'
  ];
  function card(s,it,title,detail,selected,click){
    const b=document.createElement('button');b.type='button';
    b.className='gear-item'+(selected?' chosen':'')+(!owned(it)?' locked':'')+(it.id==='none'?' empty':'');
    b.dataset.slot=s.key;b.dataset.item=it.id;
    const art=document.createElement('span');art.className='gear-art';art.innerHTML=icon(s,it);b.appendChild(art);
    const words=document.createElement('span');words.className='gear-words';
    const name=document.createElement('strong');name.textContent=title;
    const sub=document.createElement('small');sub.textContent=detail;
    words.appendChild(name);words.appendChild(sub);b.appendChild(words);
    if(slot)b.setAttribute('aria-pressed',String(selected));
    else b.setAttribute('aria-label',s.title+'，'+detail);
    b.addEventListener('click',click);list.appendChild(b)
  }
  function refresh(){
    const overview=!slot,rows=overview?slots:slot.items;
    const visible=(overview?slots.flatMap(s=>s.items):rows).filter(it=>it.id!=='none');
    $('heading').textContent=overview?'穿搭總覽':slot.title;
    $('count').textContent='已擁有 '+visible.filter(owned).length+' / '+visible.length;
    $('coins').textContent=Math.floor(state.shellCoins||0)+' 貝殼幣';
    $('back').hidden=overview;
    list.classList.toggle('overview',overview);
    list.replaceChildren();
    for(const r of rows){
      if(overview){
        const item=worn(r);
        card(r,item,r.title,item.id==='none'?'未裝備':item.name,false,()=>browse(r))
      }else{
        const status=pickStatus(r);
        card(slot,r,r.name,status,pick===r,()=>{
          pick=r;showPick();
          for(const n of list.children){
            const on=n.dataset.item===pick.id;
            n.classList.toggle('chosen',on);n.setAttribute('aria-pressed',String(on))
          }
        })
      }
    }
    showPick()
  }
  function pickStatus(item){
    if(!owned(item)){
      if(item.reward)return '遊園護照 · 3 章';
      if(item.id==='wind')return '沉船寶箱';
      return (MERCHANT_POOL.includes(item.product)?'商船':'小店')+' · '+item.product.price+' 幣'
    }
    if(item.id===state[slot.key])return item.id==='none'?'目前未裝備':'✓ 已裝備';
    return item.id==='none'?'卸下':'已擁有'
  }
  function showPick(){
    const trial=slot&&pick!==worn(slot);
    $('tag').textContent=trial?'試穿中':'目前穿搭';
    $('tag').classList.toggle('trial',!!trial);
    use.hidden=false;use.textContent='';
    let msg='';
    if(!slot){
      msg='點選部位試穿，確認穿上後會自動儲存。';
      use.hidden=true
    }else if(!owned(pick)){
      if(pick.reward){
        msg='搭完星潮遊樂島的三種設施可領取。查看「生活 › 遊園袋」中的護照。';use.hidden=true
      }else if(pick.id==='wind'){
        msg='向船長取得鑰匙，再到東岸開啟沉船寶箱。護符可加快滑翔。';
        use.hidden=true
      }else if(MERCHANT_POOL.includes(pick.product)){
        msg='星光商船 · '+pick.product.price+' 貝殼幣。'+
          (todayOnMerchantShip().includes(pick.product)?'今天有貨，可上船購買。':'今天沒進貨，商品每日輪替。');
        use.hidden=true
      }else{
        const cost=pick.product.price,short=cost-state.shellCoins;
        msg='貝殼小店 · '+cost+' 貝殼幣。'+(short>0?'還差 '+Math.ceil(short)+' 枚。':'試穿不扣款。');
        use.textContent='去小店'
      }
    }else{
      msg=pick.id==='none'?(slot.i===5?'卸下後恢復一般滑翔速度。':'此部位可留空。'):pick.note||descriptions[slot.i];
      if(!trial&&pick.id===slot.base){
        use.hidden=true
      }else{
        const takeOff=!trial||pick.id===slot.base;
        use.textContent=takeOff?'卸下':slot.i===1||slot.i===2?'穿上':'裝備';
        if(takeOff&&[1,2].includes(slot.i))msg='卸下後換回'+slot.items[0].name+'。'
      }
    }
    $('note').textContent=msg;
    dirty=true
  }
  function browse(s=null,item=null){
    slot=s;pick=s?item||worn(s):null;
    turnTo=!slot?-.27:slot.i===3?2.72:slot.i===4?-2.04:-.22;
    refresh();list.scrollTop=0;
    const chosen=Array.from(list.children).find(el=>el.classList.contains('chosen'));
    if(chosen&&chosen.offsetTop+chosen.offsetHeight>list.clientHeight)list.scrollTop=chosen.offsetTop-6;
  }
  function equip(){
    if(!active||!slot||use.hidden)return;
    if(!owned(pick)){
      if(SHOP_ITEMS.includes(pick.product)){fromBook=false;close();openShopModal('cosmetics')}
      return
    }
    const oldTop=list.scrollTop;
    if(slot.key==='hatId')state.market.hair='';
    state[slot.key]=pick===worn(slot)?slot.base:pick.id;
    if(state[slot.key]!==slot.base)islandPost.mark('dress');
    applyAppearance();
    const saved=saveJournalProgress();
    pick=worn(slot);refresh();list.scrollTop=oldTop;
    $('note').textContent=(pick.id==='none'?'已卸下'+slot.title:'已換上'+pick.name)+(saved?'。':'。儲存空間不足，這次變更只在本次遊戲有效。')
  }
  function open(book=false,key,id){
    if(active||!state.started||graphicsPaused)return;
    closeMenuDropdown();closeVistaPanel();
    fromBook=book;
    if(book)journalModal.classList.remove('open');
    if(typeof islandPerf!=='undefined')islandPerf.pause();
    cancelIslandTouches();input.jumpHeld=false;
    for(const k of Object.keys(input.keys))input.keys[k]=false;
    active=true;drag=null;angle=-.27;lastDraw=-Infinity;
    modal.classList.add('open');document.body.classList.add('gear-up');
    if(typeof modal.showModal==='function')modal.showModal();else modal.setAttribute('open','');
    const s=byKey[key]||null;
    browse(s,s&&id?get(s,id):null);
    $('close').focus()
  }
  function close(){
    if(!active)return;
    active=false;drag=null;dirty=false;client=null;
    if(modal.open&&typeof modal.close==='function')modal.close();else modal.removeAttribute('open');
    modal.classList.remove('open');document.body.classList.remove('gear-up');
    if(fromBook){
      journalModal.classList.add('open');renderJournal();
      journalBodyEl.querySelector('.gear-link')?.focus()
    }else menuToggleBtn?.focus();
    fromBook=false
  }
  $('btn').addEventListener('click',()=>open());
  $('back').addEventListener('click',()=>browse());
  $('close').addEventListener('click',close);
  $('use').addEventListener('click',equip);
  $('turn').addEventListener('click',()=>{turnTo+=PI/2});
  stage.addEventListener('pointerdown',e=>{
    if(e.target===$('turn')||drag)return;
    drag={id:e.pointerId,at:e.clientX,angle};
    stage.setPointerCapture?.(e.pointerId)
  });
  stage.addEventListener('pointermove',e=>{
    if(drag&&drag.id===e.pointerId)turnTo=angle=drag.angle+(e.clientX-drag.at)*5/max(120,stage.clientWidth)
  });
  for(const type of ['pointerup','pointercancel','lostpointercapture']){
    stage.addEventListener(type,e=>{if(drag?.id===e.pointerId)drag=null})
  }
  modal.addEventListener('keydown',e=>e.stopPropagation());
  modal.addEventListener('cancel',e=>{e.preventDefault();if(slot)browse();else close()});
  modal.addEventListener('close',()=>{if(active&&!modal.open)close()});
  modal.addEventListener('click',e=>{if(e.target===modal)close()});
  window.addEventListener('resize',()=>{if(active)dirty=true});
  canvas.addEventListener('webglcontextlost',close);
  $('brand').innerHTML=icon(slots[1],slots[1].items[0]);
  return {apply,mount,open,close,render,colors,tint,get active(){return active}}
})();
applyAppearance();
