'use strict';
// Tiny island animals use shared artwork. Each player and wild copy has
// its own joints and gait clock, even when their geometry is identical.
const islandJoints = (()=>{
  const {sin,cos,PI,atan2,acos} = Math;
  const {clamp,smoothstep:ss} = THREE.MathUtils;
  const art = new Map();
  const bone = (name,parent,x,y,z)=>{
    const b=new THREE.Bone();
    b.name=name;
    b.position.set(x,y,z);
    parent.add(b);
    return b;
  };
  // Merge the hard parts of the shell and feathers by bone, in bind space.
  // A full crab (including its pincers and sixteen leg parts) draws once.
  function buildSkin(draw) {
    const joints=[], xyz=[], normal=[], tint=[], index=[], ids=[], weights=[];
    function joint(label,parent,x,y,z){
      const id=joints.length;
      joints.push({label,parent,x,y,z});
      return id;
    }
    function part(j,geo,color,x,y,z){
      geo.translate(x,y,z);
      const {position:p,normal:n}=geo.attributes, offset=xyz.length/3;
      const c=new THREE.Color(color);
      for(let i=0;i<p.count;i++){
        xyz.push(p.getX(i),p.getY(i),p.getZ(i));
        normal.push(n.getX(i),n.getY(i),n.getZ(i));
        tint.push(c.r,c.g,c.b);
        ids.push(j,0,0,0);
        weights.push(1,0,0,0);
      }
      for(const k of geo.index.array)index.push(k+offset);
    }
    function oval(j,col,x,y,z,w,h,d,rx=0,ry=0,rz=0,n=7){
      const g=new THREE.SphereGeometry(1,n,Math.max(4,n-2));
      g.scale(w,h,d).rotateX(rx).rotateY(ry).rotateZ(rz);
      part(j,g,col,x,y,z);
    }
    function shaft(j,col,x,y,z,sx,sy,sz,top,bottom){
      const delta=new THREE.Vector3(sx-x,sy-y,sz-z);
      const g=new THREE.CylinderGeometry(top,bottom,delta.length(),6);
      g.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(
        new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),delta.normalize())));
      part(j,g,col,(x+sx)/2,(y+sy)/2,(z+sz)/2);
    }
    draw({joint,oval,shaft});
    const geo=new THREE.BufferGeometry();
    geo.setIndex(index);
    for(const [key,list] of [['position',xyz],['normal',normal],['color',tint]])
      geo.setAttribute(key,new THREE.Float32BufferAttribute(list,3));
    geo.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(ids,4));
    geo.setAttribute('skinWeight',new THREE.Float32BufferAttribute(weights,4));
    geo.computeBoundingSphere();
    geo.boundingSphere.radius+=.26;
    const mat=new THREE.MeshStandardMaterial({vertexColors:true,skinning:true,roughness:.68});
    return {geo,mat,joints};
  }
  function skin(name,draw){
    if(!art.has(name))art.set(name,buildSkin(draw));
    const {geo,mat,joints}=art.get(name);
    const mesh=new THREE.SkinnedMesh(geo,mat), jointsByName={}, bones=[];
    for(const j of joints){
      const p=joints[j.parent], parent=p?bones[j.parent]:mesh;
      const b=bone(j.label,parent,j.x-(p?p.x:0),j.y-(p?p.y:0),j.z-(p?p.z:0));
      bones.push(b);
      jointsByName[j.label]=b;
    }
    mesh.name=name;
    mesh.bind(new THREE.Skeleton(bones));
    mesh.frustumCulled=true;
    return {mesh,b:jointsByName};
  }

  function drawCrab({joint,oval,shaft}){
    const red=0xe64833, coral=0xfa693d, cream=0xffc392;
    const shell=joint('Shell',null,0,.16,0);
    oval(shell,red,0,.168,0,.307,.122,.214,0,0,0,11);
    oval(shell,cream,0,.119,.012,.24,.075,.167,0,0,0,9);
    for(const d of [-1,1]){
      const eye=joint('Eye'+d,shell,.093*d,.242,.144);
      shaft(eye,coral,.093*d,.227,.144,.101*d,.319,.165,.018,.023);
      oval(eye,0x281b24,.101*d,.32,.165,.036,.042,.036);
      oval(eye,0xfffbe7,.101*d+.009,.333,.197,.01,.011,.009,0,0,0,5);
      oval(shell,0xfa9977,.14*d,.209,.168,.037,.012,.013,0,.47*d);
      for(let i=0;i<3;i++)
        oval(shell,coral,d*(.097+i*.046),.278-i*.011,-.018-.018*i,.016,.009,.017);
      const claw=joint('Claw'+d,shell,.216*d,.168,.143);
      shaft(claw,red,.216*d,.168,.143,.344*d,.227,.259,.039,.046);
      oval(claw,red,.338*d,.229,.267,.089,.068,.096,0,-d*.46,0,9);
      oval(claw,coral,.34*d,.235,.353,.043,.048,.084,0,-d*.54);
      const thumb=joint('Pinch'+d,claw,.304*d,.226,.294);
      oval(thumb,coral,.269*d,.229,.321,.036,.039,.073,0,-d*.93);
      for(let i=0;i<4;i++){
        const x=d*.203, z=.08-i*.082, key=d+'.'+i;
        const leg=joint('Hip'+key,shell,x,.144,z);
        const knee=joint('Knee'+key,leg,x,-.007,z);
        shaft(leg,red,x,.144,z,x,-.007,z,.017,.023);
        shaft(knee,coral,x,-.001,z,x,-.195,z,.006,.019);
      }
    }
  }
  function crab(){
    const {mesh,b}=skin('ShoreCrab',drawCrab);
    const legs=[],sides=[];
    for(const d of [-1,1]){
      sides.push({d,claw:b['Claw'+d],thumb:b['Pinch'+d],eye:b['Eye'+d]});
      for(let i=0;i<4;i++){
        const key=d+'.'+i;
        legs.push({d,hip:b['Hip'+key],knee:b['Knee'+key],offset:(i+(d>0?1:0))%2*.5,
          span:.209-.011*(i-1.5)**2});
      }
    }
    // Shore crabs sidestep along X. The companion follows its local Z axis.
    let cycle=0, lift=0, activity=0;
    function update({time,dt,speed,travel,phase=0,happy=0,scale=1,dir,ground,yaw=0,x,z}){
      const ease=1-Math.exp(-17*Math.min(.25,dt));
      lift+=(happy-lift)*ease;
      activity+=(ss(speed,.03,.52)-activity)*ease;
      const sideYaw=dir===undefined?-PI/2:0;
      cycle=(cycle+travel*(dir??1)/(.267*scale)+1)%1;
      const t=time+phase,bob=activity*.007*cos(cycle*4*PI)+.009*lift;
      b.Shell.position.y=.16+bob;
      for(const side of sides){
        const {d,claw,thumb,eye}=side;
        claw.rotation.x=-.61*lift+.12*d*sin(4*t)+d*.22*lift*sin(13*t);
        thumb.rotation.y=d*(.16*sin(5*t)+.29*lift*sin(11*t));
        eye.rotation.z=d*(.07*sin(2.35*t)+.17*lift);
      }
      // Solve two cylinders for each toe. Opposite pairs alternate, and
      // weight-bearing feet retract by exactly the body's forward travel.
      const angle=yaw+sideYaw, sx=sin(angle)*scale,cz=cos(angle)*scale;
      const baseline=ground?ground(x,z):0;
      // Fit a local frame to the shore beneath the whole shell. Solve only
      // the residual toe heights in that frame so legs keep their full reach.
      const along=ground?(ground(x+.21*sx,z+.21*cz)-ground(x-.21*sx,z-.21*cz))/(.42*scale):0;
      const across=ground?(ground(x+.37*cz,z-.37*sx)-ground(x-.37*cz,z+.37*sx))/(.74*scale):0;
      const pitch=clamp(-Math.atan(along),-.73,.73), cp=cos(pitch), sp=sin(pitch);
      const roll=clamp(Math.atan(across*cp),-.73,.73), cr=cos(roll), sr=sin(roll);
      mesh.rotation.set(pitch,sideYaw,roll,'YXZ');
      for(const leg of legs){
        const p=(cycle+leg.offset+1)%1;
        const f=clamp((p-.54)/.46,0,1);
        const reach=leg.span+leg.d*.267*(.27-p+f*f*(3-2*f))*activity;
        const fx=(.203+reach)*leg.d,fz=leg.hip.position.z;
        const dx=fx*cr, dz=fz*cp+fx*sr*sp;
        const up=ground?(ground(x+cz*dx+sx*dz,z-sx*dx+cz*dz)-baseline)/scale:0;
        const h=clamp((up-fx*sr*cp+fz*sp)*cp*cr,-.086,.124);
        const drop=.137+bob-.055*sin(PI*f)**2*activity-h;
        const knee=acos(clamp((reach*reach+drop*drop-.151**2-.188**2)/(2*.151*.188),-.999,.999));
        leg.hip.rotation.z=leg.d*(atan2(reach,drop)+atan2(.188*sin(knee),.151+.188*cos(knee)));
        leg.knee.rotation.z=-leg.d*knee;
      }
    }
    update({time:0,dt:0,speed:0,travel:0,dir:1});
    return {mesh,update,grounded:true};
  }

  function drawHen({joint,oval,shaft}){
    const white=0xfff5db, buff=0xf3d7ae, gold=0xf5a623, red=0xd93838;
    const body=joint('Body',null,0,.30,0);
    oval(body,white,0,.30,0,.208,.2,.28,0,0,0,10);
    const head=joint('Head',body,0,.46,.205);
    oval(head,white,0,.46,.205,.133,.141,.135,0,0,0,10);
    for(let i=-1;i<=1;i++)
      oval(head,red,0,.601-i*i*.01,.20+i*.055,.027,.052-.012*i*i,.041,-.2);
    oval(head,red,0,.387,.312,.024,.047,.024);
    shaft(head,gold,0,.442,.313,0,.425,.405,.003,.047);
    const tail=joint('Tail',body,0,.327,-.195);
    for(let i=-1;i<=1;i++)
      oval(tail,i?buff:white,.047*i,.384,-.247,.046,.043,i ? .111 : .138,.57,.36*i);
    for(const d of [-1,1]){
      oval(head,0x291d1a,.088*d,.476,.303,.021,.022,.017);
      oval(head,0xffffff,.092*d,.483,.316,.005,.005,.005,0,0,0,5);
      const wing=joint('Wing'+d,body,.161*d,.358,.042);
      oval(wing,buff,.192*d,.286,-.049,.052,.095,.172,-.22);
      oval(wing,0xfff0d2,.204*d,.301,-.028,.052,.083,.147,-.16);
      const x=.082*d, thigh=joint('Leg'+d,null,x,.208,0);
      shaft(thigh,gold,x,.208,0,x,.017,0,.017,.021);
      const foot=joint('Foot'+d,thigh,x,.017,0);
      for(let i=-1;i<=1;i++)
        shaft(foot,gold,x,.017,-.017,x+.047*i,.012,.081-i*i*.027,.008,.012);
    }
  }
  function hen(){
    const {mesh,b}=skin('PastureHen',drawHen);
    mesh.castShadow=true;
    const sides=[-1,1].map(d=>({d,leg:b['Leg'+d],foot:b['Foot'+d],wing:b['Wing'+d]}));
    let cycle=0, stride=0, peck=0, flap=0;
    function update({time,dt,speed,travel,happy=0,graze=0,scale=1}){
      const ease=1-Math.exp(-16*Math.min(.25,dt));
      cycle=(cycle+travel/(.309*scale))%1;
      stride+=(ss(speed,.015,.38)-stride)*ease;
      flap+=(happy-flap)*ease;
      peck+=(graze*(1-happy)*(1-stride)-peck)*ease;
      const bob=sin(cycle*4*PI)*stride;
      b.Body.position.y=.3+.01*bob+.005*sin(3*time);
      b.Body.rotation.x=.47*peck+.04*bob;
      b.Body.rotation.z=.05*stride*cos(cycle*2*PI);
      b.Head.position.set(0,.16-.146*peck+.019*bob,.205+.033*peck-.018*bob);
      b.Head.rotation.x=.69*peck+.045*bob-.17*flap;
      b.Head.rotation.y=(1-peck)*.20*sin(2.8*time);
      b.Tail.rotation.x=.12*sin(5*time)+.21*flap;
      for(const {d,leg,foot,wing} of sides){
        const p=(cycle+(d>0?0:.5))%1, f=clamp((p-.55)/.45,0,1);
        const forward=.309*(.275-p+f*f*(3-2*f))*stride;
        const angle=-Math.asin(forward/.191);
        leg.rotation.x=angle;
        leg.position.y=.017+.191*cos(angle)+.052*sin(f*PI)**2*stride;
        foot.rotation.x=-angle;
        wing.rotation.z=d*(.06+.04*bob+flap*(.60+.42*sin(21*time)));
      }
    }
    return {mesh,update,grounded:true};
  }

  // Tiny paired wings have a scalloped outline and an actual hinge along
  // their common edge. Materials stay tintable by the garden's flower type.
  function butterflyWing(){
    if(art.has('Wing'))return art.get('Wing');
    const xyz=[],colors=[],indices=[];
    function patch(shape,tone){
      const start=xyz.length/3;
      for(const [x,z] of shape){
        xyz.push(x,.052*x+.026*z,z);
        const c=new THREE.Color(tone).multiplyScalar(.78+x);
        colors.push(c.r,c.g,c.b);
      }
      for(let i=2;i<shape.length;i++)indices.push(start,start+i-1,start+i);
    }
    patch([[0,.011],[.09,.109],[.167,.136],[.261,.16],[.277,.15],[.265,.084],[.236,.025],[.192,-.012],[.115,-.034]],0xffffff);
    patch([[0,.011],[.149,-.003],[.198,-.024],[.189,-.073],[.149,-.111],[.118,-.119],[.078,-.101],[.052,-.061]],0xd0d9ff);
    patch([[0,.101],[.012,.028],[.008,-.086],[0,-.108]],0x494372);
    const geo=new THREE.BufferGeometry();
    geo.setIndex(indices);
    geo.setAttribute('position',new THREE.Float32BufferAttribute(xyz,3));
    geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
    art.set('Wing',geo);
    return geo;
  }
  function butterfly(glowTexture,color=0x8be9fd,size=1,opacity=.92){
    const mesh=new THREE.Group();
    mesh.name='FlowerButterfly';
    const mat=new THREE.MeshBasicMaterial({color,vertexColors:true,side:THREE.DoubleSide,
      transparent:opacity<1,opacity});
    const hinges=[];
    for(const d of [-1,1]){
      const pivot=bone('Wing'+d,mesh,0,0,0);
      const wing=new THREE.Mesh(butterflyWing(),mat);
      wing.scale.set(size*d,size,size);
      pivot.add(wing);
      hinges.push(pivot);
    }
    if(glowTexture){
      const aura=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTexture,color,
        transparent:true,opacity:.55,depthWrite:false,blending:THREE.AdditiveBlending}));
      aura.scale.set(1.2,1.2,1);
      mesh.add(aura);
    }
    function update({time,phase=0,happy=0,rate=18}){
      const t=time*rate+phase;
      const flap=.51+(.74+.12*happy)*sin(t)+.068*sin(t*2);
      hinges[0].rotation.z=-flap;
      hinges[1].rotation.z=flap;
      mesh.rotation.x=-.23+.11*sin(.5*t);
    }
    return {mesh,update,grounded:true,mat};
  }

  // One body and paired shoulder hinges. The tips trail each downstroke.
  const palette=new Map();
  function tintMesh(mesh,color){
    if(!palette.has(color)){
      const m=mesh.material.clone();
      m.color.setHex(color);
      palette.set(color,m);
    }
    mesh.material=palette.get(color);
  }
  function drawBird({joint,oval,shaft}){
    const body=joint('Body',null,0,0,0);
    oval(body,0xffffff,0,0,0,.113,.106,.236,0,0,0,7);
    oval(body,0xffffff,0,.055,.18,.083,.081,.095);
    shaft(body,0xffcb76,0,.048,.239,0,.043,.328,.003,.033);
    oval(body,0xdacbd2,0,.011,-.234,.084,.025,.125);
    for(const d of [-1,1]){
      oval(body,0x342737,.07*d,.067,.223,.014,.015,.014,0,0,0,5);
      const wing=joint('Shoulder'+d,body,d*.054,.037,.042);
      oval(wing,0xffffff,.176*d,.043,.014,.158,.035,.104,0,.12*d,0,7);
      const tip=joint('Tip'+d,wing,d*.264,.047,-.005);
      oval(tip,0xfbe9df,.349*d,.035,-.051,.161,.022,.072,0,.43*d,0,7);
    }
  }
  function bird(color,sky){
    const {mesh,b}=skin('Songbird',drawBird);
    tintMesh(mesh,color);
    if(sky)mesh.scale.set(1.96,1.36,1.52);
    function fly(time,phase,rate){
      const t=time*rate+phase;
      const beat=ss(sin(time*(sky?1.38:2.36)+phase),-.93,.12);
      const flap=.125+beat*sin(t)*(sky ? .52 : .79);
      const tip=-.09+beat*(.23*sin(t-.92)-.14);
      b['Shoulder-1'].rotation.z=-flap;
      b.Shoulder1.rotation.z=flap;
      b['Tip-1'].rotation.z=-tip;
      b.Tip1.rotation.z=tip;
      b.Body.rotation.z=.15+.04*sin(1.6*time+phase);
      b.Body.rotation.x=-.10*cos(time*(sky ? .9 : 1.7)+phase);
    }
    return {mesh,fly};
  }

  function drawFish({joint,oval},flying){
    const body=joint('Body',null,0,0,0);
    oval(body,0xffffff,0,0,0,.077,.088,.178,0,0,0,8);
    const tail=joint('Tail',body,0,0,-.129);
    for(const d of [-1,1]){
      oval(tail,0xf1d8ea,0,.025*d,-.197,.016,.03,.078,d*.49,0,0,6);
      oval(body,0x2d2431,.058*d,.025,.111,.011,.011,.011,0,0,0,5);
      if(flying){
        const fin=joint('Fin'+d,body,d*.059,0,.037);
        oval(fin,0xb0edff,.168*d,0,-.019,.138,.014,.06,0,d*.43);
      }
    }
  }
  function fish(color,flying=false){
    const {mesh,b}=skin(flying?'FlyingFish':'PondKoi',parts=>drawFish(parts,flying));
    const key='fish'+color;
    if(!palette.has(key)){
      const m=mesh.material.clone();
      m.color.setHex(color);
      m.emissive.setHex(flying?0x266d8c:color);
      m.emissiveIntensity=flying ? .35 : .26;
      m.roughness=.34;
      palette.set(key,m);
    }
    mesh.material=palette.get(key);
    if(flying)mesh.scale.set(1.67,1.52,1.86);
    function swim(time,phase,lift){
      const t=time*12+phase;
      b.Body.rotation.y=.13*sin(t);
      b.Tail.rotation.y=.46*sin(t-.83);
      if(flying){
        const f=.94*(1-lift)+.07*sin(t);
        b['Fin-1'].rotation.y=-f;
        b.Fin1.rotation.y=f;
        b['Fin-1'].rotation.z=-.17*lift;
        b.Fin1.rotation.z=.17*lift;
      }else b.Body.rotation.x=lift;
    }
    return {mesh,swim};
  }
  return {crab,hen,butterfly,bird,fish};
})();
function createIslandCrabRig(){return islandJoints.crab()}
function createIslandHenRig(){return islandJoints.hen()}
function createIslandButterflyRig(glowTexture){return islandJoints.butterfly(glowTexture)}
