'use strict';
// The old trails still define physics, footsteps and spawn exclusions.
// Paint the narrower detours into two free channels of the existing
// grove texture. Its red channel is the original canopy shade.
const islandPaths=(()=>{
  const TAU=Math.PI*2,sin=Math.sin,cos=Math.cos;
  let seed=713472;
  function rand(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
  const pick=a=>a[Math.floor(rand()*a.length)];
  const garden=[[-29,-8],[-30,-12],[-29.72,-16.5],[-30.53,-20.8],[-30.6,-25.8],
    [-31.96,-28.9],[-35.6,-32.4],[-36.5,-36.5],[-35.7,-40],[-36.1,-44],[-37.4,-49.1]];
  const coast=[[134,27],[134.7,29.1],[136.5,30.3],[138.9,30.7],[142.1,30.1],[144.7,30.1],[147.4,31]];
  function brush(x,z,r,ch,alpha){
    const u=(x+192)*2-.5,v=(z+160)*2-.5,d=2*r;
    for(let j=Math.ceil(v-d);j<=v+d;j++)for(let i=Math.ceil(u-d);i<=u+d;i++){
      const a=1-((i-u)**2+(j-v)**2)/(d*d);
      if(a<=0)continue;
      const k=(j*768+i)*4+ch;
      const value=alpha*a*a*(3-2*a);
      if(ch===0)groveRGBA[k]=Math.min(groveRGBA[k],255-value);
      else groveRGBA[k]=Math.max(groveRGBA[k],value);
    }
  }

  // Small watercolour models. Fold the petals and blades about their
  // midrib, with a separate wash on the underside and at the root.
  function model(){
    const pos=[],rgb=[],data=[],index=[];
    function v(x,y,z,hex,light=1,tint=0,bend=0){
      pos.push(x,y,z);
      rgb.push((hex>>16)*light/255,((hex>>8)&255)*light/255,(hex&255)*light/255);
      data.push(tint,bend);
      return pos.length/3-1;
    }
    function strip(x,y,z,a,len,h,w,bulge,c,tint=0,bend=0){
      const s=sin(a),b=cos(a);
      const root=v(x,y,z,c,.61,tint,bend);
      const mid=v(x+s*len*.52,y+h*.54+bulge,z+b*len*.52,c,1.06,tint,bend+h*.5);
      const tip=v(x+s*len,y+h,z+b*len,c,1.18,tint,bend+h);
      for(const side of [-1,1]){
        const rim=v(x+s*len*.6+b*w*side,y+h*.64+bulge*.48,z+b*len*.6-s*w*side,c,side>0?.94:.79,tint,bend+h*.6);
        index.push(root,mid,rim,mid,tip,rim);
      }
    }
    function stem(x,z,h,dx,dz,w){
      for(const k of [0,1]){
        const i=v(x-w*k,-.054,z-w*(1-k),0x415825);
        v(x+w*k,-.054,z+w*(1-k),0x516730);
        v(x+dx+w*k*.63,h,z+dz+w*(1-k)*.63,0xb0b751,1,0,h);
        v(x+dx-w*k*.63,h,z+dz-w*(1-k)*.63,0x759444,1,0,h);
        index.push(i,i+1,i+2,i,i+2,i+3);
      }
    }
    function finish(){
      const geo=new THREE.BufferGeometry();
      for(const [key,values,n] of [['position',pos,3],['wash',rgb,3],['flex',data,2]])
        geo.setAttribute(key,new THREE.Float32BufferAttribute(values,n));
      geo.setIndex(index);
      return geo;
    }
    return {v,strip,stem,index,finish};
  }
  function nosegay(){
    const {v,strip,stem,index,finish}=model();
    for(let k=0;k<9;k++)strip(0,-.032,0,k*2.4,.19+k%4*.04,.106+k%3*.061,.057,.043,k%2?0x8ba64d:0x689347);
    for(let k=0;k<3;k++){
      const a=k*2.094,x=sin(a)*.164,z=cos(a)*.164,h=[.56,.33,.414][k];
      stem(0,0,h,x,z,.011);
      for(let j=0;j<6;j++){
        const b=j*TAU/6+a,r=k?.106:.133;
        const tipY=.038+sin(b+a)*.046;
        strip(x,h,z,b,r,tipY,.057,-.009,0xfffafa,1,h);
        const m=v(x,h+.039,z,0xffef90,1,0,h);
        for(const a1 of [b,b+TAU/6])v(x+sin(a1)*.043,h+.012,z+cos(a1)*.043,0xffa33d,1,0,h);
        index.push(m,m+1,m+2);
      }
      strip(x*.4,h*.4,z*.4,a+1.35,.136,.096,.035,.012,0xa6b953,0,h*.4);
    }
    return finish();
  }
  function oats(){
    const {v,strip,stem,index,finish}=model();
    for(let k=0;k<9;k++)strip(0,-.048,0,k*2.4,.17+(k%4)*.058,.21+(k%3)*.137,.036,.072,k%3?0xb7b760:0x779153);
    for(let k=1;k<4;k++){
      const a=k*3.8,x=sin(a)*.21,z=cos(a)*.16,h=.40+.113*k;
      stem(0,0,h+.16,x,z,.01);
      for(let l=0;l<5;l++){
        const t=(h+l*.032)/(h+.16);
        strip(x*t,h+l*.032,z*t,a+l*2.4,.059,.111,.034,.014,0xffffe4,1,h);
      }
    }
    return finish();
  }
  function scree(){
    const {v,index,finish}=model();
    for(const [x,z,r,h] of [[0,0,.145,.075],[.178,-.058,.061,.04],[-.081,.109,.048,.024]]){
      const mid=v(x-r*.17,h,z+r*.09,0xfff5df,1,1);
      for(let i=0;i<7;i++){
        const a=i*TAU/7,s=sin(a)*r,c=cos(a)*r*.72;
        const l=.85+c*.95;
        v(x+s*.71,h*(.65+.14*cos(3*a)),z+c*.74,0xfff9f5,l,1);
        v(x+s,-h*.8,z+c,0xafa199,l*.89,1);
        const k=mid+1+i*2,j=mid+1+((i+1)%7)*2;
        index.push(mid,j,k,k,j,j+1,k,j+1,k+1);
      }
    }
    return finish();
  }
  function litter(){
    const {v,strip,index,finish}=model();
    for(const [x,z,a,r] of [[0,0,.48,.24],[.126,-.044,2.9,.15],[-.122,.061,-2,.19]]){
      strip(x,.009,z,a,r,.018,r*.275,.019,0xffdb90,1);
      const i=v(x-.006,.015,z,0x9e5528);
      v(x+.006,.015,z,0xffcb6c);
      v(x+sin(a)*r*.72,.043,z+cos(a)*r*.72,0xffeca8);
      index.push(i,i+1,i+2);
    }
    return finish();
  }
  function scallop(){
    const {v,index,finish}=model();
    const hinge=v(0,.015,-.098,0xc86a58,1,1);
    for(let j=0;j<=16;j++){
      const a=(j-8)*.155,dx=sin(a),dz=cos(a),b=j%2;
      const top=v(dx*.115,.045+.017*b,-.08+dz*.12,0xffc399,.86+.26*b,1);
      v(dx*.17,.014,-.08+dz*(.205+.011*b),0xffefda,.93+.14*b,1);
      if(j)index.push(hinge,top-2,top,top-2,top-1,top,top,top-1,top+1);
    }
    return finish();
  }

  const mat=new THREE.ShaderMaterial({
    side:THREE.DoubleSide,
    uniforms:{clock:grassUniforms.uTime,night:vNight,eye:grassUniforms.uPlayerPos},
    vertexShader:`
      uniform float clock,night;
      uniform vec3 eye;
      attribute vec3 wash;
      attribute vec2 flex;
      varying vec3 tint;
      void main(){
        vec3 origin=instanceMatrix[3].xyz;
        vec3 d=origin-eye;
        float grow=1.-smoothstep(13.,21.,length(d));
        vec3 p=(instanceMatrix*vec4(position*grow,1.)).xyz;
        if(flex.y>0.06){
          float wind=sin(clock*1.51+origin.x*.79+origin.z*.48)*.116+.036*sin(clock*2.89+origin.z);
          float push=1.-smoothstep(.24,1.19,length(d.xz));
          p.xz+=grow*flex.y*(vec2(wind,wind*.36)+d.xz*push*.72);
          p.y-=flex.y*push*.14;
        }
        tint=wash*mix(vec3(1.),instanceColor,flex.x)*mix(vec3(1.065,.95,.84),vec3(.36,.51,.75),night);
        gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
      }`,
    fragmentShader:'varying vec3 tint;void main(){gl_FragColor=vec4(tint,1.);}'
  });
  const groups=[],tiles=new Map(),temp=new THREE.Object3D(),up=new THREE.Vector3(0,1,0),normal=new THREE.Vector3(),col=new THREE.Color();
  const palettes=[
    [0xffbf50,0xff9976,0xffefbf,0xff8290,0xe1a2ff],
    [0x9495ff,0xe6bbff,0x9ddaff,0xffb0d2,0xfff6d0],
    [0xffe8af,0xffda7e,0xfff4cd],
    [0xffd3c0,0xfffbec,0xf8a689]
  ];
  function plant(kind,x,z,size,palette,angle=rand()*TAU){
    const y=treeGround(x,z);
    if(y<.56)return;
    if(placedBuilds.length&&placedBuilds.some(b=>Math.abs(b.x-x)<1.4&&Math.abs(b.z-z)<1.4))return;
    const dx=treeGround(x+.13,z)-treeGround(x-.13,z),dz=treeGround(x,z+.13)-treeGround(x,z-.13);
    normal.set(-dx,.26,-dz).normalize();
    temp.quaternion.setFromUnitVectors(up,normal);
    temp.rotateY(angle);
    if(kind===2||kind===4){
      // Do not bridge a sharp change between adjacent terrain triangles.
      const spread=kind===2?.24:.18;
      if(Math.abs(treeGround(x+spread,z)+treeGround(x-spread,z)-2*y)>.037||
         Math.abs(treeGround(x,z+spread)+treeGround(x,z-spread)-2*y)>.037)return;
    }
    temp.position.set(x,y+(kind===1?0:.004),z);
    temp.scale.setScalar(size);temp.updateMatrix();
    const code=Math.floor(x/7)*100+Math.floor(z/7);
    let tile=tiles.get(code);
    if(!tile){
      tile={bound:new THREE.Box3(),items:[],active:false};
      tiles.set(code,tile);
    }
    tile.bound.expandByPoint(temp.position);
    col.set(pick(palette)).multiplyScalar(.9+.16*rand());
    tile.items.push({kind,m:temp.matrix.clone(),c:col.clone()});
  }
  const ash=[0xd1b189,0xe7cca9,0xf1d5ad,0xba9587,0xeac299];
  const amber=[0xff9946,0xd87045,0xf5bb44,0xec8a4a,0xcc7d42];
  function walk(points,type){
    let phase=0;
    for(let j=1;j<points.length;j++){
      const [ax,az]=points[j-1],[bx,bz]=points[j];
      const l=Math.hypot(bx-ax,bz-az),dx=(bx-ax)/l,dz=(bz-az)/l;
      for(let d=0;d<l;d+=.38){
        const x=ax+dx*d,z=az+dz*d;
        phase+=.38;
        const off=.125*sin(phase*1.6)+.055*sin(phase*4.1);
        const w=(type===0?1.55:type===1?.87:1.05)+off;
        brush(x,z,w*(type?1.56:1.35),1,(type===0?55:type===1?130:96)+rand()*30);
        for(const sign of [-1,1]){
          const a=sign*(w+rand()*.52);
          const X=x+dz*a,Z=z-dx*a;
          if(!type||type===1)brush(X,Z,.63+rand()*.73,2,45+rand()*78);
          if(rand()<.39)plant(1,x+.65*dz*a,z-.65*dx*a,.48+rand()*.63,ash);
          if(type===2){
            if(rand()<.37)plant(4,X,Z,.9+rand()*.54,palettes[3]);
            continue;
          }
          if(rand()<.48)plant(2,x+dz*a*.83,z-dx*a*.83,.65+rand()*.68,amber);
          const gardenSide=type===1&&z<-27;
          if(!clearPlanting7(X,Z,.22)||Math.abs(X+37.4)<3&&Z< -46)continue;
          const seedling=.5+.33*sin(phase*1.5+sign)+.2*sin(phase*.63);
          if(rand()<seedling*.51)plant(Z< -36?3:0,X,Z,.54+rand()*.61,palettes[gardenSide?1:0]);
        }
      }
    }
  }
  for(const path of TRAIL_SEGMENTS)walk(path,0);
  walk([[0,41],[0,32],[-2,26]],0);
  walk(garden,1);walk(coast,2);
  // A small fall of leaves at the actual tree roots. Keep crops and
  // stepping areas clear and do not advance the gameplay random stream.
  for(const {g} of broadSites){
    const {x,z}=g.position;
    for(let j=0;j<7;j++){
      const a=j*2.4+rand(),r=1.13+rand()*1.08;
      const u=x+r*sin(a),v=z+r*cos(a);
      if(clearPlanting7(u,v,.17))plant(2,u,v,.72+rand()*.75,amber);
    }
  }
  // Two gaps in the crescent keep both approaches walkable. Repeat the
  // colour by clump rather than assigning a random colour to every bloom.
  for(let i=0;i<32;i++){
    const a=i*2.39996,s=sin(a),c=cos(a);
    if((c>0&&Math.abs(s-.53)<.34)||(c<0&&Math.abs(s+.18)<.31))continue;
    const r=3.45+rand()*.86;
    const x=-35.6+s*r,z=-32.4+c*r;
    brush(x,z,2.05,2,145);
    const hues=[palettes[1][i%5],palettes[1][i%5],pick(palettes[1])];
    for(let k=0;k<6;k++){
      const u=rand()*1.65-.825,v=rand()*1.65-.825;
      plant(k===5?3:0,x+u,z+v,.8+rand()*.51+.22*(s*u+c*v),hues);
    }
  }
  for(let i=0;i<53;i++){
    const a=i*2.4,r=3.2+rand()*2.65;
    const x=-37.4+sin(a)*r,z=-49.1+cos(a)*r;
    if(z> -46&&x> -38.3&&x< -34.6)continue;
    brush(x,z,1.42,2,74);
    plant(3,x,z,.64+.75*rand(),palettes[2]);
    plant(1,x+.14,z-.18,.63+rand(),ash);
  }
  // Trim the existing grass along the two narrow paths only. This is
  // used at initial compaction, never in the movement or collision loop.
  function inLane(x,z){
    let line;
    if(x< -27&&x> -41&&z< -7&&z> -52)line=garden;
    else if(x>132&&x<154&&z>25&&z<36)line=coast;
    else return false;
    if((x+35.6)**2+(z+32.4)**2<5.6||(x+37.4)**2+(z+49.1)**2<7)return true;
    for(let i=1;i<line.length;i++)if(distToSeg(x,z,...line[i-1],...line[i])<.73)return true;
    return false;
  }
  groveTex.needsUpdate=true;
  const cells=Array.from(tiles.values());
  for(const tile of cells){
    tile.bound=tile.bound.getBoundingSphere(new THREE.Sphere());
    tile.bound.radius+=2;
  }
  for(const [kind,create] of [nosegay,scree,litter,oats,scallop].entries()){
    let cap=0;
    for(const cell of cells)for(const p of cell.items)if(p.kind===kind)cap++;
    const obj=new THREE.InstancedMesh(create(),mat,cap);
    obj.name=['Wayside blossoms','Trail pebbles','Fallen leaves','Sea oats','Scallop shells'][kind];
    obj.frustumCulled=false;fixedLocal(obj);obj.visible=false;
    obj.setColorAt(0,col);obj.instanceColor.setUsage(THREE.DynamicDrawUsage);
    obj.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    groups.push({obj,n:0});scene.add(obj);
  }
  function update(view){
    const p=state.pos;
    let changed=false;
    for(const cell of cells){
      const b=cell.bound;
      const active=!state.inHouse&&p.distanceToSquared(b.center)<(b.radius+21)**2&&view.intersectsSphere(b);
      if(cell.active!==active){cell.active=active;changed=true}
    }
    if(!changed)return;
    for(const g of groups)g.n=0;
    for(const cell of cells)if(cell.active)for(const item of cell.items){
      const g=groups[item.kind],mesh=g.obj;
      mesh.setMatrixAt(g.n,item.m);mesh.setColorAt(g.n++,item.c);
    }
    for(const {obj,n} of groups){
      obj.visible=n>0;obj.count=n;
      if(n)for(const a of [obj.instanceMatrix,obj.instanceColor]){
        a.updateRange.offset=0;a.updateRange.count=n*a.itemSize;a.needsUpdate=true;
      }
    }
  }
  return {inLane,update,brush};
})();
