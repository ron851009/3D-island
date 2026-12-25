'use strict';
vCtx.putImageData(vData,0,0);
const pathTex=new THREE.CanvasTexture(vMap);
pathTex.flipY=false;
const broadSites=[];
function plantBroadleaf(){
        const layout=[
          ['a',-10,24,7.4,.25],['a',-13,29.3,6.35,2.95],
          ['a',-25,32,7.5,-.54],['a',-24,42,6.8,3.4],
          ['a',32,24,7.1,2.68],['a',37,19,6.4,.31],
          ['a',-35,9,7.6,-.29],['a',-42.2,4.6,6.45,2.9],
          ['b',-37,-10,7.8,2.92],['b',-27,-30,7.1,-.35],
          ['b',-6,-32,7.6,.66],['b',41,-13,7.5,3.54],
          ['c',-143,-126,5.4,.2],['c',-162,-119,5.85,2.75],
          ['c',-13,53,5.2,-.28],['c',36,10,5.55,3.62]
        ];
        for(const [kind,x,z,h,angle] of layout){
          const y=treeGround(x,z);
          if(y<1||getPathDistance(x,z)<3||SHARD_LOCATIONS.some(p=>Math.hypot(p.x-x,p.z-z)<4))continue;
          if(colliders.some(c=>Math.hypot(x-c.x,z-c.z)<2.2+(c.r||Math.hypot(c.hx||0,c.hz||0))))continue;
          const g=new THREE.Group();
          g.position.set(x,y-.037*h,z);g.rotation.y=angle;
          g.name='Broadleaf-'+kind;
          shadeRoot(x,z,h*.39);
          const r=h*({a:.115,b:.103,c:.062})[kind];
          colliders.push({x,z,r,minY:y-1,maxY:y+h*.69});
          const bark=new THREE.Mesh(new THREE.CylinderGeometry(r*.6,r,h*.62,8),trunkMat);
          bark.position.y=h*.28;
          const leaves=new THREE.Mesh(new THREE.IcosahedronGeometry(h*.395,1),pineLeafLightMat);
          leaves.scale.set(1,.82,.86);leaves.position.y=h*.65;
          for(const m of [bark,leaves]){
            m.castShadow=m.receiveShadow=true;
            g.add(registerVistaOccluder(m,true,.18));
          }
          scene.add(g);broadSites.push({g,kind,h});
        }
        if(!THREE.GLTFLoader)return;
        const loader=new THREE.GLTFLoader();
        for(const k of ['a','b','c']){
          loadGlbSmart(loader,'leaf-'+k+'.glb',asset=>{
            const src=asset.scene.getObjectByProperty('isMesh',true);
            if(!src||!src.material.map)return;
            const original=src.geometry;
            original.computeBoundingBox();
            const bb=original.boundingBox,unit=bb.max.y-bb.min.y;
            if(!(unit>0))return;
            const [ox,oz,depth]={a:[.005,.01,1],b:[.02,.086,1.14],c:[.01,0,1.19]}[k];
            const centered=original.clone();
            centered.translate(-unit*ox,0,-unit*oz);
            centered.scale(1,1,depth);
            for(const {g,kind,h} of broadSites){
              if(k!==kind)continue;
              const tree=src.clone();
              tree.geometry=centered;tree.scale.setScalar(h/unit);
              tree.position.set(0,-bb.min.y*h/unit,0);
              fitPineBase(tree,g,unit,bb.min.y,h,0);
              // Raise low boughs over the player capsule, without lifting the roots.
              const pos=tree.geometry.attributes.position;
              const lift=k==='c'?1.12:k==='a'?.88:.49;
              for(let i=0;i<pos.count;i++){
                const f=(pos.getY(i)-bb.min.y)/unit;
                const t=smoothstep(.04,.245,f)*(1-smoothstep(.245,1,f)*.48);
                pos.setY(i,pos.getY(i)+lift*unit/h*t);
              }
              tree.geometry.computeBoundingSphere();
              tree.castShadow=tree.receiveShadow=true;
              for(const old of g.children.slice()){
                for(const list of [vistaOccluders,vistaTreeOccluders]){
                  const id=list.indexOf(old);if(id>=0)list.splice(id,1);
                }
                g.remove(old);old.geometry.dispose();old.material.dispose();
              }
              g.add(registerVistaOccluder(tree,true,.16));
              tree.material.onBeforeCompile=broadTone;
              tree.material.roughness=1;batchFar('leaf'+k,tree);
            }
          },undefined,()=>console.warn('Using fallback broadleaf',k));
        }
      }
plantBroadleaf();
const groveRGBA=new Uint8Array(groveMask.length*4);
for(let i=0;i<groveMask.length;i++)groveRGBA[4*i]=groveMask[i];
const groveTex=new THREE.DataTexture(groveRGBA,768,512,THREE.RGBAFormat);
groveTex.magFilter=groveTex.minFilter=THREE.LinearFilter;
groveTex.needsUpdate=true;
terrainMat.onBeforeCompile=sh=>{
 sh.uniforms.groveMap={value:groveTex};sh.uniforms.ground={value:groundTex};
 sh.uniforms.vista=vOn;sh.uniforms.night=vNight;sh.uniforms.track={value:pathTex};
 sh.vertexShader='varying vec2 vt;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vt=(position.xz-vec2(-16.,12.))/32.;');
 sh.fragmentShader='varying vec2 vt;uniform sampler2D ground;uniform sampler2D groveMap;uniform sampler2D track;uniform float vista;uniform float night;\n'+sh.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n vec2 p=texture2D(track,vt).rg; float edge=max(abs(vt.x-.5),abs(vt.y-.5)); vec3 pathCol=mix(vec3(.52,.29,.145),vec3(.30,.37,.48),night)*(.74+p.g*.48); diffuseColor.rgb=mix(diffuseColor.rgb,pathCol,vista*p.r*(1.-smoothstep(.39,.5,edge))); vec4 land=texture2D(groveMap,(vt*32.+vec2(176.,172.))/vec2(384.,256.));\n diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.54,.31,.151),vec3(.27,.32,.42),night)*(.88+.21*p.g),land.g);\n diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.125,.239,.060),vec3(.054,.12,.149),night),land.b);\n diffuseColor.rgb*=land.r;\n'+`
 // Turf on the greens, crumbs and pebbles on earth, sand and rock.
 vec2 spot=vt*32.;
 float clump=texture2D(ground,spot*.031).r;
 vec3 fine=texture2D(ground,spot*.29).rgb;
 float turf=smoothstep(.0,.07,diffuseColor.g-diffuseColor.r*1.04);
 vec3 lawn=diffuseColor.rgb*(.50+.98*fine.g)*mix(vec3(.80,.90,.86),vec3(1.22,1.10,.80),clump);
 vec3 earth=diffuseColor.rgb*(.46+1.06*fine.b)*(.84+.32*clump);
 diffuseColor.rgb=mix(diffuseColor.rgb,mix(earth,lawn,turf),vista);`);
};
function clearPlanting7(x,z,r){
  // Leave the interiors of the pasture, kitchen garden and plaza unobstructed.
  return !(Math.abs(x+26)<5.3+r&&Math.abs(z-14)<4.1+r ||
           Math.abs(x+46)<5.8+r&&Math.abs(z-20)<5.8+r ||
           Math.hypot(x+76,z-12)<12+r || Math.hypot(x+5.5,z+56.4)<5.2+r ||
           Math.hypot(x-19,z-57)<2.7+r || Math.hypot(x-19.5,z-25.5)<3.2+r ||
           Math.hypot(x+38,z-38)<2.45+r || underCrossing(x,z));
}
const gardens69=[],beds69=[];
function plantTone69(sh){tuneTree(sh,'plant')}
function seedGardens69(){
 let seed=69038;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const safe=[...SHARD_LOCATIONS,...restSpots,...lanternSpots.map(([x,z])=>({x,z})),
 {x:0,z:32},{x:-10.5,z:13.5,r:4},{x:22,z:-44,r:4},{x:-50,z:-16,r:4},{x:-5.5,z:-55,r:4}];
 const patches={
 a:[[-26,9],[-36,25],[-15,23],[20,34],[-40,-7],[31,11]],
 b:[[-20,-5],[9,-17],[26,-24],[-9,32],[37,-5],[6,20]],
 c:[[-6,29],[6,31],[-18,35],[18,22],[28,32],[0,13],[-25,24]],
 d:[[15,-40],[25,-36],[15,-29],[30,-42],[9,-34],[21,-22]],
 e:[[-43,-16],[-50,-8],[-53,-23],[-154,-118],[-145,-127],[-160,-125]],
 f:[[20,68],[30,69],[16,74],[-12,-55],[2,-55],[-11,-50],[1,-49],[70,21]]};
 for(const [kind,centres] of Object.entries(patches)){
  const sites=[],flower='cde'.includes(kind);
  for(const [cx,cz] of centres){
   let count=0;
   for(let i=0;i<90&&count<(flower?6:3);i++){
    const a=rand()*6.283,d=.55+rand()*(i<35?2.7:5);
    const x=cx+Math.sin(a)*d,z=cz+Math.cos(a)*d,y=treeGround(x,z);
    const r=({a:.92,b:1,c:.41,d:.43,e:.49,f:.73})[kind]*(.77+.46*rand());
    if(y<(kind==='f'?.47:1.55)||getPathDistance(x,z)<1.85+r||z>24&&z<43&&Math.abs(x)<3.3)continue;
    if(!clearPlanting7(x,z,r)||safe.some(p=>Math.hypot(p.x-x,p.z-z)<2.1+r+(p.r||0))||
       colliders.some(p=>Math.hypot(p.x-x,p.z-z)<r+.55+(p.r||Math.hypot(p.hx||0,p.hz||0)))||
       beds69.some(p=>Math.hypot(p.x-x,p.z-z)<.91*(p.r+r)))continue;
    const dx=(treeGround(x+r,z)-treeGround(x-r,z))/(2*r),dz=(treeGround(x,z+r)-treeGround(x,z-r))/(2*r);
    if(Math.hypot(dx,dz)>(kind==='b'?.59:kind==='f'?.78:.43))continue;
    const rec={kind,x,y,z,r,dx,dz,angle:rand()*6.283};
    sites.push(rec);beds69.push(rec);count++;
   }
  }
  if(!sites.length||!THREE.GLTFLoader)continue;
  streamGarden(kind,sites,asset=>{
   let m;asset.scene.updateMatrixWorld(true);asset.scene.traverse(o=>{if(o.isMesh)m=o});
   if(!m||!m.material.map)return;
   const geo=m.geometry.clone().applyMatrix4(m.matrixWorld);
   geo.computeBoundingBox();
   const box=geo.boundingBox,mid=box.getCenter(new THREE.Vector3()),size=box.getSize(new THREE.Vector3());
   geo.translate(-mid.x,-box.min.y,-mid.z);
   const mat=m.material.clone();mat.roughness=1;mat.metalness=0;mat.side=THREE.DoubleSide;mat.onBeforeCompile=plantTone69;
   const mesh=new THREE.InstancedMesh(geo,mat,sites.length);
   mesh.name='Garden-'+kind;mesh.frustumCulled=false;mesh.count=0;
   const tmp=new THREE.Object3D();
   for(const p of sites){
    const s=2*p.r/Math.max(size.x,size.z);
    tmp.position.set(p.x,p.y-({c:.425,d:.16,e:.22}[kind]||.115)*size.y*s,p.z);
    tmp.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),new THREE.Vector3(-p.dx,1,-p.dz).normalize());
    tmp.rotateY(p.angle);tmp.scale.setScalar(s);tmp.updateMatrix();p.matrix=tmp.matrix.clone();
   }
   // A low rosette hides flat rims and joins short flower stems to the ground.
   if(flower){
    const points=[],colors=[],indices=[];
    const bury={c:.425,d:.16,e:.22}[kind]*size.y;
    for(let j=0;j<38;j++){
     const a=j*2.39996, l=(.34+.15*Math.sin(j*7.1))*Math.max(size.x,size.z);
     const h=size.y*(kind==='d'?.52:.31)*(.7+.3*Math.cos(j*3.31));
     const start=points.length/3;
     for(let k=0;k<5;k++){
      const t=k/4,w=.083*size.x*(.01+Math.sin(t*2.78));
      for(let side=-1;side<=1;side++){
       const r=l*(.09+.91*t);
       points.push(r*Math.sin(a)+side*w*Math.cos(a),bury+h*(1.38*t-.38*t*t)-.032*size.y-(side? w*.36:0),r*Math.cos(a)-side*w*Math.sin(a));
       const light=(.52+t*.55+.09*Math.sin(j))*(side===1?.81:1);
       colors.push(.24*light,.36*light,.125*light);
       const n=points.length/3-1;
       if(k&&side>-1)indices.push(n-4,n-1,n,n-4,n,n-3);
      }
     }
    }
    const leaves=new THREE.BufferGeometry();
    leaves.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
    leaves.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
    leaves.setIndex(indices);leaves.computeVertexNormals();
    const green=new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide,roughness:1});
    
    const skirt=new THREE.InstancedMesh(leaves,green,sites.length);
    skirt.instanceMatrix=mesh.instanceMatrix;skirt.frustumCulled=false;skirt.count=0;
    mesh.add(skirt);
   }
   // Both layers use the same instance matrix. Keep even the outermost
   // leaves in the view test and never separate a flower from its base.
   const bounds=new THREE.Box3();
   mesh.traverse(o=>{
    fixedLocal(o);
    o.geometry.computeBoundingBox();
    bounds.union(o.geometry.boundingBox);
   });
   const sphere=bounds.getBoundingSphere(new THREE.Sphere());
   for(const p of sites){
    p.bound=sphere.clone().applyMatrix4(p.matrix);
    p.bound.radius+=.5;
    p.selected=p.drawn=false;
   }
   mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
   return {mesh,sites,flower,x:Infinity,z:Infinity};
  });
 }
}
function updateGardens69(x,z,high,indoors){
 mountGardens(x,z);
 for(const g of gardens69){
  const mesh=g.mesh;
  if(indoors){mesh.visible=false;continue}
  if(g.high!==high||Math.hypot(g.x-x,g.z-z)>1.3){
   g.x=x;g.z=z;g.high=high;
   const range=(g.flower?26:39)*(high?1:.7);
   for(const p of g.sites)p.selected=(x-p.x)**2+(z-p.z)**2<range*range;
  }
 }
}
// Called after the final camera pose is known, also during cinematics.
function cullGardenInstances(){
 for(const g of gardens69){
  const mesh=g.mesh;
  let changed=false;
  for(const p of g.sites){
   const draw=p.selected && (mesh.castShadow || sceneryView.intersectsSphere(p.bound));
   if(p.drawn!==draw){p.drawn=draw;changed=true}
  }
  if(changed){
   let n=0;
   for(const p of g.sites)if(p.drawn)mesh.setMatrixAt(n++,p.matrix);
   mesh.count=n;
   if(mesh.children.length)mesh.children[0].count=n;
   if(n)mesh.instanceMatrix.needsUpdate=true;
  }
  mesh.visible=mesh.count>0;
 }
}
seedGardens69();
const meadow=(()=>{
const pts=[],rgb=[],heights=[];
function vert(x,y,z,c,w){pts.push(x,y,z);rgb.push(...c);heights.push(w)}
function ground(x,z){
 const u=(x/700+.5)*208,v=(z/700+.5)*208,i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j,k=j*209+i;
 const h=t=>posAttr.getY(k+t);
 return a+b<=1?h(0)*(1-a-b)+h(1)*a+h(209)*b:h(210)*(a+b-1)+h(1)*(1-b)+h(209)*(1-a)
}
const hues=[[1,.25,.07],[1,.78,.13],[.77,.53,1],[1,.97,.87]];
for(let n=0;n<5500;n++){
 const x=vr()*22-11,z=18+vr()*23,y=ground(x,z),d=trailV(x,z);
 if(d<1.03+vr()*.6||y<1.5)continue;
 const tone=.48+.22*Math.sin(x*1.7+Math.sin(z))+.25*vr(),h=(.19+vr()*.45)*Math.min(1,d-.6);
 for(let k=0;k<6;k++){
 const a=vr()*6.28,c=Math.cos(a),s=Math.sin(a),w=.023+vr()*.03,X=x+c*.11,Z=z+s*.11;
 vert(X-w*s,y-.06,Z+w*c,[.08,.19,.09],0);vert(X+w*s,y-.06,Z-w*c,[.17,.29,.085],0);
 vert(X+c*h*.42,y+h*(.5+vr()*.66),Z+s*h*.42,[tone*.92,.52+tone*.32,.24],h);
 }
 if(vr()>.092||d>6)continue;
 const color=hues[Math.floor(3.3+1.4*Math.sin(x*2)+1.5*Math.cos(z*1.7)+vr())%4],H=h+.22;
 vert(x-.018,y,z,[.12,.32,.12],0);vert(x+.018,y,z,[.12,.32,.12],0);vert(x,y+H,z,[.63,.74,.26],H);
 for(let k=0;k<6;k++){
 const a=k*1.047,c=Math.cos(a),s=Math.sin(a);
 const petal=(r,t,b,col)=>vert(x+r*c-t*s,y+H+b-.055*(r*s+t*c)*10,z+r*s+t*c,col,H);
 for(const t of [-.047,.047]){
 petal(0,0,0,[1,.58,.08]);petal(.074,t,.035,color);petal(.134,t*.48,.07,color);
 petal(0,0,0,[1,.58,.08]);petal(.134,t*.48,.07,color);petal(.135,0,.076,color);
 }}
}
const geo=new THREE.BufferGeometry();
for(const [name,arr,size] of [['position',pts,3],['shade',rgb,3],['bend',heights,1]])geo.setAttribute(name,new THREE.Float32BufferAttribute(arr,size));
const obj=new THREE.Mesh(geo,new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:{t:grassUniforms.uTime,night:vNight,eye:grassUniforms.uPlayerPos},vertexShader:`
attribute vec3 shade;attribute float bend;uniform float t,night;uniform vec3 eye;varying vec3 tint;
void main(){
vec3 p=position;vec2 delta=p.xz-eye.xz;float dist=length(p-eye);
float wind=sin(t*1.42+p.x*.66+p.z*.54)*.17+sin(t*3.+p.z)*.064;
p.xz+=bend*(vec2(wind,wind*.3)+delta*.72*(1.-smoothstep(.25,1.45,dist)));
vec2 away=normalize(p.xz-cameraPosition.xz+.0001);
float back=max(0.,dot(away,vec2(-.287,-.958)));back*=back*back*smoothstep(0.,.35,bend)*(1.-.75*night);
tint=(shade+vec3(.24,.17,.02)*back)*mix(vec3(1.04,.98,.90),vec3(.24,.40,.64),night)+shade*vec3(.45,.27,.10)*(1.-smoothstep(.6,4.2,dist));
gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,fragmentShader:'varying vec3 tint; void main(){gl_FragColor=vec4(tint,1.);}' }));
scene.add(obj);return obj;
})();

// All scenery is registered by now. Compact related instances together before the first draw.
function trimGroundCover7(batches){
  const positions=batches[0].instanceMatrix.array;
  let kept=0;
  for(let i=0;i<batches[0].count;i++){
    const x=positions[i*16+12],y=positions[i*16+13],z=positions[i*16+14];
    if(islandPaths.inLane(x,z)||!clearPlanting7(x,z,.3)||getPathDistance(x,z)<1.5)continue;
    let blocked=false;
    for(const c of colliders){
      const range=.38+(c.type==='box'?c.hx+c.hz:c.r);
      if(Math.abs(c.x-x)>range||Math.abs(c.z-z)>range||c.minY>y+1||c.maxY<y)continue;
      if(overlapsFoot7(x,z,c,.38)){blocked=true;break}
    }
    if(blocked)continue;
    if(i!==kept)for(const b of batches){
      b.instanceMatrix.array.copyWithin(kept*16,i*16,i*16+16);
      if(b.instanceColor)b.instanceColor.array.copyWithin(kept*3,i*3,i*3+3);
    }
    kept++;
  }
  for(const b of batches)b.count=kept;
}
