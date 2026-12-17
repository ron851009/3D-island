'use strict';
// Small, optional encounters. No map markers, inventory or save migration.
// World geometry and the collision/sightline tests share one description.
const quietPlaces=window.quietPlaces=(()=>{
  const {sin,cos,PI}=Math,turn=PI*2;
  const time=()=>grassUniforms.uTime.value;
  const places=[],walls=[],reserve=[];
  let chimes=null;
  const bellPose=new THREE.Object3D();
  const plain=new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide,
    roughness:.88,metalness:.015,flatShading:true});
  const flora={x:-35.6,z:-32.4,r:2.7};
  const cape={x:-37.7,z:-49.4,r:2.25};
  const cave={x:147.4,z:31,r:2.23};
  function site(p,label){
    p.y=treeGround(p.x,p.z);p.label=label;p.last=-100;
    p.prompt={type:'hideaway',place:p,label,valid55:()=>available(p)};
    places.push(p);
  }
  function space(p,w,d,angle=0){
    const a={x:p.x,z:p.z,c:cos(angle),t:sin(angle),w,d};
    // An older player-built scene takes precedence. Never move, hide or
    // delete old furniture to make room for a new rock or timber support.
    if(placedBuilds.some(b=>overlaps57(rect57(b),a)))return false;
    reserve.push(a);return true;
  }
  function solid(root,x,z,hx,hz,minY,maxY,rot,tag){
    const box={x,z,hx,hz,minY,maxY,rot,tag,type:'box'};
    addCameraWall(root,box);walls.push(box);
  }
  function art(){
    const xyz=[],rgb=[],ix=[];
    function point(x,y,z,c,l=1){
      xyz.push(x,y,z);
      rgb.push((c>>16)*l/255,((c>>8)&255)*l/255,(c&255)*l/255);
      return xyz.length/3-1;
    }
    function quad(a,b,c,d){ix.push(a,b,c);if(c!==d)ix.push(a,c,d)}
    function join(a,b,n){
      for(let i=0;i<n;i++){
        const j=(i+1)%n;
        quad(a+i,a+j,b+j,b+i);
      }
    }
    // Axis between two rings. Vary the taper and glaze at every course.
    function lathe(x,y,z,levels,n=10,axis=1){
      for(let k=0;k<levels.length;k++){
        const [h,r,c]=levels[k],base=xyz.length/3;
        for(let i=0;i<n;i++){
          const a=turn*i/n,u=r*cos(a),v=r*sin(a),l=.88+.09*cos(a+1.8)+.055*sin(i*7.29);
          if(axis===0)point(x+h,y+v,z+u,c,l);
          else if(axis===2)point(x+u,y+v,z+h,c,l);
          else point(x+u,y+h,z+v,c,l);
        }
        if(k)join(base-n,base,n);
        if(!k||k===levels.length-1)for(let i=2;i<n;i++)ix.push(base,base+i-1,base+i);
      }
    }
    function leaf(x,y,z,a,h,r,w,tone){
      const ux=cos(a),uz=sin(a);
      const b=point(x,y,z,0x3a6045,.64);
      point(x+ux*r*.51,y+h*.63+.04,z+uz*r*.51,tone,1.2);
      point(x+ux*r,y+h,z+uz*r,tone,1.24);
      for(let s of [-1,1]){
        const edge=point(x+ux*r*.52-uz*w*s,y+h*.54,z+uz*r*.52+ux*w*s,tone,s===1?.91:.74);
        ix.push(b,b+1,edge,b+1,b+2,edge);
      }
    }
    function mesh(name,root=scene,instances=0){
      const g=new THREE.BufferGeometry();
      g.setAttribute('position',new THREE.Float32BufferAttribute(xyz,3));
      g.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3));
      g.setIndex(ix);
      g.computeVertexNormals();g.computeBoundingSphere();
      const m=instances?new THREE.InstancedMesh(g,plain,instances):new THREE.Mesh(g,plain);
      m.name=name;m.receiveShadow=true;m.castShadow=true;
      fixedLocal(m);
      root.add(m);
      return m;
    }
    return {point,quad,join,lathe,leaf,mesh};
  }

  function swing(t,wave){
    for(let i=0;i<5;i++){
      const a=t*(1.92+.27*i)+i;
      bellPose.position.set((i-2)*.884,-.11,0);
      bellPose.rotation.set(.041*cos(a*.8)+wave*.075*cos(a*3),.26*sin(a*1.23),.077*sin(a)+wave*.21*sin(a*3));
      bellPose.scale.set(1,.905+.052*Math.abs(i-2)+.025*cos(3*i),1);
      bellPose.updateMatrix();
      chimes.setMatrixAt(i,bellPose.matrix);
    }
    chimes.instanceMatrix.needsUpdate=true;
  }
  function windArch(){
    const a=.58,c=cos(a),s=sin(a),half=2.48;
    const y=cape.y+3.57;
    const support=new THREE.Group();
    support.name='Cape cedar';support.position.set(cape.x,y,cape.z);support.rotation.y=a;
    fixedLocal(support);scene.add(support);
    const beam=art(),wood=0x935632,gold=0xf0ad4e,rope=0xd49a51,cream=0xffe38e;
    for(const sign of [-1,1]){
      const x=sign*half,X=cape.x+c*x,Z=cape.z-s*x;
      const h=treeGround(X,Z)-y;
      const post=art();
      post.lathe(x,0,0,[[h-.34,.245,0x403932],[h+.25,.246,0x705039],[h+.31,.197,wood],
        [-.29,.157,0xc07539],[.27,.181,wood],[.32,.135,0xe29950]],9);
      post.lathe(x,0,0,[[.32,.21,0x315955],[.39,.18,0x487675],[.50,.035,cream]],10);
      for(let i=0;i<5;i++){
        const b=i===4?h+.4:-.314+.054*i;
        post.lathe(x,0,0,[[b,.212,rope],[b+.016,.224,cream],[b+.048,.209,rope]],9);
      }
      for(let i=0;i<16;i++){
        const angle=i*2.4;
        post.leaf(x+cos(angle)*.16,h-.065,sin(angle)*.16,angle,.26+(i%4)*.07,.31+(i%5)*.061,.061,i%3?0x6c9047:0xa6b95a);
      }
      islandPaths.brush(X,Z,.78,0,92);
      const part=post.mesh('Cape post',support);
      solid(part,X,Z,.224,.224,y+h-.55,y+.48,a,'cape-post');
    }
    beam.lathe(0,0,0,[[-3.16,.14,0xcd9047],[-3.09,.175,wood],[-2.48,.17,wood],[0,.145,0xc47e48],
      [2.48,.16,wood],[3.09,.174,wood],[3.16,.14,0xe6ac6c]],10,0);
    for(const u of [-3.03,-2.81,2.81,3.03])
      beam.lathe(0,0,0,[[u-.04,.18,0x965735],[u,.193,cream],[u+.04,.18,gold]],10,0);
    const cross=beam.mesh('Wind rail',support);
    solid(cross,cape.x,cape.z,3.17,.19,y-.195,y+.2,a,'cape-rail');
    {
      const b=art(),L=.427,glaze=0xffece3;
      b.lathe(0,0,0,[[0,.013,rope],[-L,.013,gold]],5);
      b.lathe(0,-L,0,[[.025,.038,gold],[0,.066,cream],[-.044,.124,glaze],[-.134,.163,glaze],
        [-.177,.17,cream],[-.213,.176,glaze],[-.261,.196,glaze],[-.28,.203,gold],[-.305,.193,0xc58839]],12);
      b.lathe(0,-L,0,[[-.29,.01,gold],[-.37,.018,rope],[-.398,.046,gold],[-.429,.026,cream]],7);
      const start=-L-.42;
      for(let j=0;j<5;j++){
        const h=start-j*.092,z=.023*sin(j*1.62);
        const k=b.point(-.067,h,z,j===1||j===4?glaze:cream);
        b.point(.067,h,z,j===1||j===4?glaze:cream);
        if(j)b.quad(k-2,k-1,k+1,k);
      }
      chimes=b.mesh('Porcelain wind bells',support,5);
      chimes.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      const tones=[0x72d9dc,0xff9778,0xa3eeee,0xffad73,0x77cfcb];
      for(let i=0;i<5;i++)chimes.setColorAt(i,new THREE.Color(tones[i]));
      // One conservative sphere for all five swinging chimes.
      chimes.geometry.boundingSphere.set(new THREE.Vector3(0,-.82,0),2.64);
      swing(0,0);
    }
    solid(chimes,cape.x,cape.z,2.03,.30,y-1.535,y-.08,a,'cape-bells');
    support.updateMatrixWorld(true);
  }

  // Each bed of sandstone is lofted from a chamfered octagon. Physical
  // extents come from the same courses. The cap is level for glider landings.
  function seaCave(){
    const X=cave.x,Z=cave.z;
    const palette=[0x30364d,0x504760,0x755069,0x956d71,0x985f5e,0xda9370];
    let serial=0;
    function stone(group,x,z,w,d,bottom,top,moss=false,overhang=false){
      const g=group,seed=++serial;
      const bevel=Math.min(.56,Math.min(w,d)*.42);
      const rim=[[-w+bevel,-d],[0,-d],[w-bevel,-d],[w,-d+bevel],[w,0],[w,d-bevel],
        [w-bevel,d],[0,d],[-w+bevel,d],[-w,d-bevel],[-w,0],[-w,-d+bevel]];
      const levels=[0,.045,.145,.266,.285,.318,.412,.485,.495,.55,.719,.742,.861,.928,.954,1];
      const colors=[0,1,2,2,1,3,2,3,1,2,4,2,3,4,5,4];
      let first,prev;
      for(let k=0;k<levels.length;k++){
        const t=levels[k],r=k===0||k===15?.925:k===4||k===8||k===11?.85:1;
        let base;
        for(let j=0;j<rim.length;j++){
          const [u,v]=rim[j];
          const erosion=.5+.5*sin(22*j+seed+sin(k*1.29));
          const light=(.63+.31*erosion)*(.76+.22*t);
          const roll=.11*sin(1.24*j+seed)+.069*cos(.97*j+t*6+seed);
          const h=(t+roll*t*(1-t)*2.38)*(top-bottom);
          const color=moss&&k>12?(k===15?0x9ea255:0x647343):palette[colors[k]];
          const dx=Math.min(w,.95)*(1-r+.099*erosion),dz=Math.min(d,.95)*(1-r+.11*erosion);
          const i=g.point(X+x+u*(1-dx/w),bottom+h,Z+z+v*(1-dz/d),color,light);
          if(!j)base=i;
        }
        if(k)g.join(prev,base,12);
        else first=base;
        prev=base;
      }
      const floor=g.point(X+x,bottom,Z+z,0x46334d),cap=g.point(X+x,top,Z+z,moss?0xc4b45d:0xcf9c83);
      for(let i=0;i<12;i++){
        const j=(i+1)%12;
        g.quad(first+i,first+j,floor,floor);
        g.quad(prev+j,prev+i,cap,cap);
      }
      if(moss){
        for(let i=0;i<20;i++){
          const a=i*2.4;
          g.leaf(X+x+cos(a)*w*.78,top-.03,Z+z+sin(a)*d*.78,a,.17+.13*sin(i*1.25),.31,.074,i%3?0x789751:0xbac270);
        }
      }
      group.boxes.push([X+x,Z+z,w,d,bottom-(overhang?.25:0),top]);
      if(!overhang)islandPaths.brush(X+x,Z+z,Math.max(w,d)+1.12,0,144);
    }
    function section(name){
      const g=art();g.boxes=[];
      g.install=()=>{
        const root=g.mesh(name);
        for(const b of g.boxes)solid(root,...b,0,'grotto');
      };
      return g;
    }
    // West side entrance, southern window and an elevated rock lip.
    const left=section('Grotto · west');
    stone(left,-4.28,1.79,1.45,1.34,.12,9.29);
    stone(left,-5.51,2.28,.91,1.23,.13,5.74,true);
    stone(left,-4.42,3.17,1.06,.65,.05,3.9);
    stone(left,-3.28,1.83,1.11,1.26,7.32,9.94,false,true);
    stone(left,-5.36,.95,.89,.67,3.95,7.61,true);
    left.install();
    const right=section('Grotto · east');
    stone(right,4.16,-.71,1.41,3.36,.1,10.38);
    stone(right,4.47,2.35,1.13,1.28,.09,7.08,true);
    stone(right,5.72,-1.51,1.02,2.46,1.1,8.05,true);
    stone(right,3.18,.5,1.08,2.26,7.86,9.93,false,true);
    stone(right,3.27,2.49,.81,.62,.12,3.68);
    stone(right,5.66,1.35,.86,1.16,.21,5.9,true);
    right.install();
    const wall=section('Grotto · shell wall');
    stone(wall,-.23,-4.21,4.13,1.65,3.5,11.37,true);
    stone(wall,-4.61,-3.51,1.12,1.48,3,10.82);
    stone(wall,3.95,-4.65,1.53,1.33,3.1,10.59,true);
    // A nacre spiral emerges from the sunless wall.
    for(let i=0;i<49;i++){
      const t=i/48,r=.07+1.24*t,a=t*turn*2.12;
      const x=X-.22+cos(a)*r,y=8.15+sin(a)*r*.96;
      const color=[0xffc692,0x69caba,0xffe0b2,0xa8d8ce][i%4],s=.058+t*.088;
      wall.lathe(x,y,Z-2.56,[[-.29,s*.71,0x5e6762],[.02,s,color],[.082,s*.53,0xffebbb]],6,2);
    }
    wall.install();
    const roof=section('Grotto · tide roof');
    stone(roof,-.22,-1.83,5.16,1.74,9.71,11.88,true,true);
    stone(roof,-.18,1.23,5.07,1.78,9.19,11.14,true,true);
    stone(roof,-3.87,.82,1.83,2.15,8.69,10.96,true,true);
    stone(roof,3.94,-.13,1.65,2.83,8.74,11.54,true,true);
    // Eroded intrados on the seaward opening. Close the wedge beneath
    // the roof with curved bands and match it with narrow headroom tests.
    const spring=x=>9.29-3.56*Math.pow(Math.abs(x)/3.18,2.22);
    const ribs=16;
    let prev;
    for(let i=0;i<=ribs;i++){
      const x=6.36*i/ribs-3.18,low=spring(x);
      const high=10.05+.22*sin(x*1.4),lip=3.3+.12*sin(3*x);
      const mid=(high+low)*.5;
      const k=roof.point(X+x,low,Z+1.24,0x382e4c);
      roof.point(X+x,low+.05,Z+lip-.33,0x524059);
      roof.point(X+x,low+.24,Z+lip,0x926869);
      roof.point(X+x,mid+.04,Z+lip+.006,0xc78775);
      roof.point(X+x,mid+.14,Z+lip-.115,0x775156);
      roof.point(X+x,mid+.25,Z+lip-.004,0xa57663);
      roof.point(X+x,high,Z+lip-.075,0xe09771);
      roof.point(X+x,high+.04,Z+1.24,0x9a7562);
      if(i){
        roof.join(prev,k,8);
        const left=x-6.36/ribs;
        roof.boxes.push([X+(x+left)*.5,Z+2.35,3.18/ribs,1.15,Math.min(low,spring(left))-.12,high+.06]);
      }
      prev=k;
    }
    for(let i=0;i<21;i++){
      const x=X-4.27+i*.414;
      const n=3+Math.round(4*(.5+.5*cos(i*3.04)));
      for(let j=0;j<n;j++){
        const z=Z+2.84+.09*sin(j*.9+i)+Math.min(.40,j*.085);
        const u=x+.09*sin(i+j*.54);
        roof.leaf(u,11.06-j*.21,z,j%2?.72:2.39,-.38,.23,.126,j%3?0x617d3e:0x98b94f);
      }
    }
    roof.install();
    islandPaths.brush(X,Z-.9,5.1,0,121);
    islandPaths.brush(X,Z-1.6,3.9,2,65);
    groveTex.needsUpdate=true;
  }
  site(flora,'🦋 輕喚彩蝶');
  if(space(cape,3.36,1.24,.58)){
    site(cape,'🎐 撥動風鈴');windArch();
  }
  if(space({x:cave.x,z:cave.z-.98},6.87,5.06)){
    site(cave,'🐚 聆聽潮音');seaCave();
  }

  // Use the same wing shapes, hinge angles and colour wash as the
  // island butterflies. One draw for both wings of the entire swarm.
  const butterfly=islandJoints.butterfly(null,0xffffff,1,1);
  const wings=new THREE.InstancedMesh(butterfly.mesh.children[0].children[0].geometry,butterfly.mat,12);
  const colours=[0xffab4d,0x88e6ff,0xffdb67,0xe5a9ff,0xffb7c9,0xffd866];
  const hue=new THREE.Color();
  for(let i=0;i<12;i++)wings.setColorAt(i,hue.setHex(colours[i>>1]));
  wings.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  wings.name='Garden · butterflies';
  const dots=new THREE.BufferGeometry();
  const points=new THREE.BufferAttribute(new Float32Array(38*3),3).setUsage(THREE.DynamicDrawUsage);
  const lights=new THREE.BufferAttribute(new Float32Array(38*3),3).setUsage(THREE.DynamicDrawUsage);
  dots.setAttribute('position',points);dots.setAttribute('color',lights);
  const motes=new THREE.Points(dots,new THREE.PointsMaterial({vertexColors:true,map:softGlowTex,
    transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,size:.41}));
  motes.name='Garden · evening lights';
  for(const obj of [wings,motes]){
    fixedLocal(obj);obj.visible=false;obj.frustumCulled=false;scene.add(obj);
  }
  const halo=new THREE.Sphere(new THREE.Vector3(),6.5);
  const tune=[659.26,880,987.77,1174.66,1318.51];
  const rainy=()=>goldenHour.rain>.42||state.weatherMode==='rain';
  const nocturnal=()=>vNight.value>.55||state.weatherMode==='firefly';
  function available(p){
    return !state.inHouse&&state.fishingPhase==='idle'&&reach55(p,p.r,1.34);
  }
  function prompt(){
    if(!state.started||state.inHouse||!state.grounded)return null;
    const pos=state.pos;
    for(const p of places){
      if(Math.abs(p.x-pos.x)>p.r||Math.abs(p.z-pos.z)>p.r||!available(p))continue;
      p.prompt.label=p===flora?(nocturnal()?'✨ 喚醒流螢':rainy()?'💧 聽雨落花間':p.label):p.label;
      return p.prompt;
    }
    return null;
  }
  function visit(p){
    if(!p||!available(p)||time()-p.last<4.25)return;
    p.last=time();
    islandPost.mark(p===flora?'flora':p===cape?'cape':'cave');
    if(p===cape){
      p.note=0;
      showToast('🎐 風鈴岬　風把五個音符送往遠方',2500);
    }else if(p===cave){
      audio.playWhaleSong();
      showToast('🐚 潮音洞　石壁深處傳來了鯨歌',2600);
    }else{
      const dark=nocturnal();
      audio.playPianoNote(dark?493.88:587.33);
      showToast(dark?'✨ 月牙花庭　流螢在花間亮起':rainy()?'💧 月牙花庭　雨珠落在花瓣上':'🦋 月牙花庭　蝴蝶飛來了',2450);
    }
  }
  function flutter(t,burst){
    const light=1-smoothstep(.29,.78,vNight.value),sun=light*(1-goldenHour.rain);
    wings.visible=sun>.014;
    if(!wings.visible)return;
    for(let i=0;i<6;i++){
      const a=t*(.42+.064*i)+i*2.4,r=2.96+.58*sin(i+1.22*t);
      const x=flora.x+sin(a)*r,z=flora.z+cos(a)*r;
      const pose=butterfly.mesh;
      const u=(state.pos.x-flora.x)**2+(state.pos.z-flora.z)**2<7.8?burst:0;
      const X=x+u*(state.pos.x+1.13*sin(2*a)-x),Z=z+u*(state.pos.z+1.13*cos(2*a)-z);
      pose.position.set(X,treeGround(X,Z)+1.08+.26*sin(3.3*t+i*6.98)+.69*burst,Z);
      pose.rotation.y=a+1.56+.32*sin(2.4*t+i);
      pose.scale.setScalar((.66+.12*cos(i))*sun);
      butterfly.update({time:t,phase:i*4.7,happy:burst,rate:15.5+i*.67});
      pose.updateMatrixWorld(true);
      wings.setMatrixAt(i*2,pose.children[0].children[0].matrixWorld);
      wings.setMatrixAt(i*2+1,pose.children[1].children[0].matrixWorld);
    }
    wings.instanceMatrix.needsUpdate=true;
  }
  function glints(t,p,burst){
    const deep=p===cave,night=nocturnal(),drop=!deep&&!night&&rainy();
    const bright=deep?.48+vNight.value*.29:night?.86:drop?0:.12;
    motes.visible=bright+burst>.015;
    if(!motes.visible)return;
    const mat=motes.material;
    mat.size=deep?.52:drop?.23:night?.46:.22;
    mat.opacity=Math.min(1,bright+.68*burst);
    mat.color.setHex(deep?0x54e3ff:drop?0xbce9ff:0xffe46e);
    for(let i=0;i<points.count;i++){
      const a=i*2.4+t*.66,r=.91+2.83*(i%13)/13;
      if(deep){
        const wave=sin(t*1.95+i*.31);
        points.setXYZ(i,p.x+sin(a)*r*.59,p.y+1.12+(i%7)*.23+.29*wave+burst*1.16,
          p.z+.5+cos(a)*.84+burst*.65*wave);
      }else{
        const x=p.x+sin(a*.52)*r,z=p.z+cos(a*.65)*r;
        points.setXYZ(i,x,p.y+.91+.72*sin(a*.86+i*3)+burst*(.98+.39*sin(a+t)),z);
      }
      const l=.14+.86*Math.pow(.5+.5*sin(t*2.53+i*13.55),2);
      lights.setXYZ(i,l,l,l);
    }
    lights.needsUpdate=points.needsUpdate=true;
  }
  function update(view){
    wings.visible=motes.visible=false;
    if(state.inHouse)return;
    const pos=state.pos,t=time();
    for(const p of places){
      const r2=(pos.x-p.x)**2+(pos.z-p.z)**2;
      if(r2>32*32)continue;
      const age=t-p.last;
      halo.center.set(p.x,p.y+1.4,p.z);
      const visible=view.intersectsSphere(halo);
      const wave=smoothstep(0,.84,age)*(1-smoothstep(2.48,4.15,age));
      if(p===cape){
        if(age<1.5&&p.note<tune.length&&age>=p.note*.19)audio.playPianoNote(tune[p.note++]);
        if(!visible)continue;
        swing(t,wave);
      }else if(visible){
        if(p===flora)flutter(t,wave);
        glints(t,p,wave);
      }
    }
  }
  // Wild animals use clearTrail7. The selected companion, however,
  // normally follows a point to one side without testing walls. Slide that
  // point around the new stonework, even when following a tight turn.
  const footprint={deer:1,fox:.66,rabbit:.42,cat:.57,turtle:.72,crab:.47,butterfly:.42};
  function guide(b){
    if(!(Math.abs(b.x-cave.x)<10&&Math.abs(b.z-cave.z)<8)&&
       !(Math.abs(b.x-cape.x)<6&&Math.abs(b.z-cape.z)<6))return;
    const radius=footprint[b.id]||.58;
    const height=b.id==='butterfly'?2.22:b.id==='deer'?2.07:1.39;
    for(let pass=0;pass<5;pass++){
      let hit=false;
      for(const c of walls){
        const dx=b.x-c.x,dz=b.z-c.z,range=c.hx+c.hz+radius;
        if(Math.abs(dx)>range||Math.abs(dz)>range)continue;
        const C=cos(c.rot),S=sin(c.rot),x=dx*C-dz*S,z=dx*S+dz*C;
        let u=x-Math.max(-c.hx,Math.min(c.hx,x)),v=z-Math.max(-c.hz,Math.min(c.hz,z));
        const d2=u*u+v*v;
        if(d2>=radius*radius)continue;
        const y=treeGround(b.x,b.z);
        if(y>c.maxY||y+height<c.minY)continue;
        if(d2<1e-9){
          if(c.hx-Math.abs(x)<c.hz-Math.abs(z))u=(x<0?-1:1)*(c.hx+radius)-x;
          else v=(z<0?-1:1)*(c.hz+radius)-z;
        }else{
          const scale=(radius+.002)/Math.sqrt(d2)-1;
          u*=scale;v*=scale;
        }
        b.x+=u*C+v*S;b.z+=v*C-u*S;
        hit=true;
      }
      if(!hit)break;
    }
  }
  function reserved(a){return reserve.some(b=>overlaps57(a,b))}
  return {update,prompt,visit,reserved,guide};
})();
