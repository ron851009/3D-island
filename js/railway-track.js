'use strict';

// The atlas belongs to the entire loop. Leave a gutter on each strip to
// keep the end grain and metalwork separate at oblique viewing angles.
function paintIslandRailway(){
  const sheet=document.createElement('canvas');
  sheet.width=1024;sheet.height=512;
  const c=sheet.getContext('2d'), uv={};
  function swatch(name,x,y,w,h,color){
    c.fillStyle=color;c.fillRect(x,y,w,h);
    uv[name]=[(x+4)/1024,1-(y+h-4)/512,(x+w-4)/1024,1-(y+4)/512];
  }
  let seed=2731;
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  for(const [i,name] of ['honey','cedar','oak','lintel','sleeper'].entries()){
    const y=i*100;
    swatch(name,0,y,768,100,['#d19b66','#b37b4e','#a16b48','#926142','#d6a675'][i]);
    c.save();c.translate(0,y);c.beginPath();c.rect(0,0,768,100);c.clip();
    const g=c.createLinearGradient(0,0,0,100);
    for(const [u,color] of [[0,'#492d24'],[.05,'#67402a'],[.08,'#ffda98a8'],[.21,'#ffdda822'],[.62,'#fff4ca17'],[.92,'#623c3045'],[.97,'#623322'],[1,'#61372b']])g.addColorStop(u,color);
    c.fillStyle=g;c.fillRect(0,0,768,100);
    // Wide washes and fine brush lines bend around the same knot.
    const k=224+318*rand(),v=38+22*rand();
    c.lineCap='round';
    for(let j=0;j<63;j++){
      const x=rand()*930-380,w=80+rand()*650,b=rand()*103,t=rand()*8-4;
      c.lineWidth=j<9?9+9*rand():1+2*rand();
      c.strokeStyle=j%3===0?'#ffecb245':j%3===1?'#522d2326':'#71442435';
      c.beginPath();
      for(let a=x;a<x+w;a+=8){
        const d=Math.exp(-(((a-k)/70)**2));
        c.lineTo(a,b+Math.sin(a*.018+i)*2+Math.cos(a*.009)*t+Math.sign(b-v)*d*12);
      }
      c.stroke();
    }
    c.lineWidth=2;
    for(let j=0;j<3;j++){
      c.strokeStyle=j===1?'#efd09293':'#62372385';c.beginPath();
      c.ellipse(k,v,12+j*11,2.7+j*2.4,-.04,0,Math.PI*2);c.stroke();
    }
    for(const x of [4,764]){
      c.fillStyle='#52281585';c.fillRect(x-3,0,6,100);
      const s=x<384?1:-1;
      for(let j=0;j<3;j++){
        const b=14+j*28+rand()*10;c.beginPath();c.moveTo(x,b-4);
        c.lineTo(x+s*35,b);c.lineTo(x+s*(42+58*rand()),b+5);c.lineTo(x,b+3);c.fill();
      }
    }
    c.restore();
  }
  swatch('end',780,0,128,128,'#ba8256');
  c.save();c.beginPath();c.rect(780,0,128,128);c.clip();
  c.strokeStyle='#73402680';c.lineWidth=2;
  for(let j=1;j<12;j++){
    c.beginPath();c.ellipse(824,72,j*10,j*9,-.4,0,Math.PI*2);c.stroke();
  }
  c.strokeStyle='#71452c';c.lineWidth=5;c.strokeRect(785,5,118,118);c.restore();
  swatch('strap',780,134,128,96,'#574539');
  c.fillStyle='#8e7460';c.fillRect(788,142,112,80);
  c.fillStyle='#cbac86';c.fillRect(788,142,112,4);
  for(const x of [800,888])for(const y of [161,204]){
    for(const [r,col,off] of [[10,'#452f26',0],[7,'#b09876',-1],[3,'#ebd5a7',-3]]){
      c.fillStyle=col;c.beginPath();c.arc(x+off,y+off,r,0,Math.PI*2);c.fill();
    }
  }
  for(const [i,col] of ['#52423d','#706159','#a9957c','#716054','#625047','#a69886'].entries()){
    const y=i*80;swatch('iron'+i,928,y,96,80,col);
    if(i===5){
      // A burnished strip along the running surface, dark beside the web.
      const steel=c.createLinearGradient(0,y,0,y+80);
      for(const [v,tint] of [[0,'#605148'],[.08,'#91867b'],[.13,'#e1d5bd'],
        [.31,'#beb4a8'],[.69,'#a6998b'],[.88,'#98887f'],[1,'#57483d']]){
        steel.addColorStop(v,tint);
      }
      c.fillStyle=steel;c.fillRect(928,y,96,80);
    }
  }
  const map=new THREE.CanvasTexture(sheet);
  map.encoding=THREE.sRGBEncoding;
  map.anisotropy=4;
  return {map,uv};
}

function buildIslandRailway(curve){
  const {map,uv}=paintIslandRailway();
  const mat=new THREE.MeshStandardMaterial({map,roughness:1,metalness:0});
  mat.onBeforeCompile=woodTone;
  const sides=[-1,1], V=THREE.Vector3, Y=new V(0,1,0);
  const sectors=30, perSector=24, count=sectors*perSector;
  const frames=[];
  for(let i=0;i<count;i++){
    const p=curve.getPointAt(i/count), z=curve.getTangentAt(i/count);
    const x=new V(z.z,0,-z.x).normalize(), y=new V().crossVectors(z,x);
    frames.push({p,x,y,z});
  }
  function at(f,x,y,z=0){
    return f.p.clone().addScaledVector(f.x,x).addScaledVector(f.y,y).addScaledVector(f.z,z);
  }
  // The rail heads follow the original spline, including changes in grade.
  // Traverse each cross-section counter-clockwise in local X/Y.
  const rail=[[-.116,-.16],[.116,-.16],[.116,-.133],[.035,-.118],[.035,-.06],
    [.098,-.053],[.098,0],[-.098,0],[-.098,-.053],[-.035,-.06],[-.035,-.118],[-.116,-.133]];
  const steel=[0,1,2,0,0,3,5,3,0,0,2,1].map(n=>'iron'+n);
  const distant=[[-.098,-.16],[.098,-.16],[.098,0],[-.098,0]];
  const girder=[[-.154,-.59],[.154,-.59],[.154,-.34],[-.154,-.34]];
  let positions,texcoords,indices;
  function panel(a,b,c,d,name,from=0,to=1){
    const i=positions.length/3;
    positions.push(a.x,a.y,a.z,b.x,b.y,b.z,c.x,c.y,c.z,d.x,d.y,d.z);
    const [a0,v,a1,t]=uv[name],u=a0+(a1-a0)*from,s=a0+(a1-a0)*to;
    texcoords.push(u,v,s,v,s,t,u,t);
    indices.push(i,i+1,i+2,i,i+2,i+3);
  }
  function join(start,end,skins,from,to){
    for(let j=0;j<start.length;j++){
      const k=(j+1)%start.length;
      panel(start[k],end[k],end[j],start[j],skins[j],from,to);
    }
  }
  // Shared timber extrusion. The end grain and bolt heads use their own UVs.
  function bar(a,b,across,width,height,wood,top=wood,end='end'){
    const dir=b.clone().sub(a).normalize();
    const v=new V().crossVectors(dir,across).normalize();
    const u=new V().crossVectors(v,dir).multiplyScalar(width*.5);
    v.multiplyScalar(height*.5);
    const corners=p=>[p.clone().sub(u).sub(v),p.clone().add(u).sub(v),
      p.clone().add(u).add(v),p.clone().sub(u).add(v)];
    const A=corners(a),B=corners(b);
    join(A,B,[top,wood,wood,wood]);
    panel(A[3],A[2],A[1],A[0],end);
    panel(B[0],B[1],B[2],B[3],end);
  }
  function track(start,near){
    const step=near?1:2;
    for(const s of sides){
      let previous,base;
      for(let i=start;i<=start+perSector;i+=step){
        const f=frames[i%count];
        const head=(near?rail:distant).map(([u,v])=>at(f,s*.95+u,v));
        const foot=girder.map(([u,v])=>at(f,s*.95+u,v));
        if(previous){
          join(previous,head,near?steel:['iron0','iron1','iron5','iron1']);
          // Keep a single grain over six ties, including across curved spans.
          const from=(i-step)%6/6;
          join(base,foot,['lintel','oak','cedar','oak'],from,from+step/6);
        }
        previous=head;base=foot;
      }
    }
    for(let i=start;i<start+perSector;i++){
      const f=frames[i],w=1.236-.014*Math.sin(i*36.2);
      // Alternate the cut ends so the knots do not form a line down the track.
      const sign=(i*13)%7<3?-1:1;
      bar(at(f,-sign*w,-.26),at(f,sign*w,-.26),f.z.clone().multiplyScalar(sign),
        .34,.16,i%3?'cedar':'oak',i%2?'sleeper':'honey');
      if(near)for(const s of sides){
        const a=s*.95;
        bar(at(f,a-.207,-.17),at(f,a+.207,-.17),f.z,.256,.02,'iron1','strap','iron0');
      }
    }
  }

  // Reserve a clear span in front of each platform and around the existing
  // abutments, buoys and gates. Place a bent in the nearest clear bay.
  function bentSite(start){
    // Centre the span on the platform. Keep the outlying bents in their
    // existing bays beside the villa jetty and the navigation buoys.
    const home=IslandRail.homeT*count,mid=start+perSector/2;
    const approach=Math.floor(home/perSector)-1;
    const offset=Math.round(14*Math.max(0,1-Math.abs(start/perSector-approach)/4));
    const center=Math.abs(mid-home)<perSector
      ? Math.round(home)+Math.sign(mid-home)*perSector/2 : mid+offset;
    for(let k=0;k<perSector;k++){
      const i=center+(k%2?(k+1)/2:-k/2);
      const f=frames[i%count],t=i/count;
      if((t>.983||t<.014)||Math.abs(t-IslandRail.homeT)<.015||(t>.218&&t<.249))continue;
      const near=colliders.some(c=>{
        const dx=f.p.x-c.x,dz=f.p.z-c.z;
        if(Math.abs(dx)>10||Math.abs(dz)>10)return false;
        if(c.type!=='box')return dx*dx+dz*dz<(c.r+1.92)**2;
        const a=Math.cos(c.rot||0),b=Math.sin(c.rot||0);
        return Math.hypot(Math.max(0,Math.abs(dx*a-dz*b)-c.hx),
          Math.max(0,Math.abs(dx*b+dz*a)-c.hz))<1.92;
      });
      if(!near)return f;
    }
  }
  function bent(f,near){
    const x=f.x,z=new V(-x.z,0,x.x),grade=f.z.y/f.y.y;
    const point=(u,h,w)=>new V(f.p.x+x.x*u+z.x*w,h,f.p.z+x.z*u+z.z*w);
    const top=f.p.y-.59/f.y.y;
    let low=Infinity,ground=-Infinity;
    const legs=[];
    for(const j of sides){
      const w=.52*j, h=top+w*grade;
      bar(point(-1.21,h-.127,w),point(1.21,h-.127,w),f.z,.30,.26,'honey');
      for(const i of sides){
        let y=Infinity;
        for(const a of [-.14,0,.14])for(const b of [-.14,0,.14]){
          const q=point(i*1.025+a,0,j*.748+b),g=treeGround(q.x,q.z);
          ground=Math.max(ground,g);y=Math.min(y,g);
        }
        low=Math.min(low,y-.12);
        const a=point(i*1.025,y-.12,j*.748),b=point(i*.887,h-.234,w);
        legs.push({i,j,a,b});
        bar(a,b,z,.215,.22,'cedar');
        if(near)bar(point(i*.865-.086,h-.127,w),point(i*.865+.086,h-.127,w),f.z,.316,.273,'strap');
      }
    }
    const bottom=Math.min(top-.89,Math.max(-.25,ground)+.19);
    // Use the face of the actual leg at each elevation. Cross-braces pass
    // one another on different planes instead of flickering at the joint.
    function leg(i,j,y,dx=0,dz=0){
      const {a,b}=legs.find(p=>p.i===i&&p.j===j);
      const q=a.clone().lerp(b,(y-a.y)/(b.y-a.y));
      return q.addScaledVector(x,dx).addScaledVector(z,dz);
    }
    const upper=top-.47-.53*Math.abs(grade);
    const floors=Math.max(1,Math.round((upper-bottom)/3.1));
    for(const side of sides){
      for(let level=0;level<floors;level++){
        const h=bottom+(upper-bottom)*level/floors;
        const high=h+(upper-bottom)/floors;
        const lip=level?0:.186;
        bar(leg(-1,side,h,-lip),leg(1,side,h,lip),z,.18,.179,'oak');
        bar(leg(side,-1,h,0,-lip),leg(side,1,h,0,lip),x,.186,.19,'oak');
        for(const s of sides){
          const d=s>0?.151:.043;
          bar(leg(s,side,h,0,side*d),leg(-s,side,high,0,side*d),z,.092,.15,'honey');
          bar(leg(side,s,h,side*d),leg(side,-s,high,side*d),x,.092,.148,'cedar');
          if(near){
            bar(leg(s,side,h-.084,0,side*.15),leg(s,side,h+.111,0,side*.15),z,.116,.17,'strap','strap','iron0');
            bar(leg(side,s,h-.084,side*.15),leg(side,s,h+.111,side*.15),x,.116,.17,'strap','strap','iron0');
          }
        }
      }
    }
    if(near){
      const box={type:'box',tag:'rail-pile',x:f.p.x,z:f.p.z,hx:1.25,hz:.96,
        rot:Math.atan2(z.x,z.z),minY:low,maxY:top+.125};
      colliders.push(box);
      if(low<WATER_LEVEL+1)marineWalls.push({...box,cos:z.z,sin:z.x});
    }
  }
  // A shallow solid band follows the rails. Split again on steep or tight
  // sections so a long box never closes the space beneath the high end.
  function span(i,j){
    const a=frames[i].p,b=frames[j%count].p;
    const dx=b.x-a.x,dz=b.z-a.z,length=Math.hypot(dx,dz);
    let hi=-Infinity,lo=Infinity,bend=0;
    for(let k=i;k<=j;k++){
      const p=frames[k%count].p;
      hi=Math.max(hi,p.y);lo=Math.min(lo,p.y);
      bend=Math.max(bend,Math.abs((p.x-a.x)*dz-(p.z-a.z)*dx)/length);
    }
    if(j-i>1&&(hi-lo>.22||bend>.085)){
      const mid=(i+j)>>1;span(i,mid);span(mid,j);return;
    }
    colliders.push({type:'box',tag:'rail-deck',x:(a.x+b.x)*.5,z:(a.z+b.z)*.5,
      rot:Math.atan2(dx,dz),hx:1.25,hz:length*.5+.09,minY:lo-.62,maxY:hi});
  }
  // A tall trestle and 21 m of rails share one draw. Small world-space
  // bounds reject sightlines below the deck without testing every triangle.
  // Each quad has four consecutive vertices, so a boundary never cuts a face.
  function boundSightlines(mesh,origin){
    const p=mesh.geometry.attributes.position,boxes=[],tmp=new V();
    for(let start=0;start<p.count;start+=128){
      const box=new THREE.Box3(),end=Math.min(start+128,p.count);
      for(let i=start;i<end;i++)box.expandByPoint(tmp.fromBufferAttribute(p,i));
      boxes.push(box.translate(origin).expandByScalar(.001));
    }
    const exact=mesh.raycast;
    mesh.raycast=function(raycaster,hits){
      const {ray,far}=raycaster;
      for(const box of boxes){
        if(box.containsPoint(ray.origin)||
           (ray.intersectBox(box,tmp)&&tmp.distanceToSquared(ray.origin)<=far*far)){
          return exact.call(this,raycaster,hits);
        }
      }
    };
  }
  // Each 21 m sector owns one contiguous mesh per level with a shared
  // texture. Bounds are in sector space for both the camera and shadow pass.
  for(let i=0;i<count;i+=perSector){
    const mid=frames[i+perSector/2].p,site=bentSite(i);
    const group=new THREE.LOD();
    group.name='coastal-track';group.position.copy(mid);
    for(const near of [true,false]){
      positions=[];texcoords=[];indices=[];
      track(i,near);
      if(site)bent(site,near);
      const geo=new THREE.BufferGeometry();
      geo.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
      geo.setAttribute('uv',new THREE.Float32BufferAttribute(texcoords,2));
      geo.setIndex(indices);geo.translate(-mid.x,-mid.y,-mid.z);
      geo.computeVertexNormals();geo.computeBoundingBox();geo.computeBoundingSphere();
      const mesh=new THREE.Mesh(geo,mat);
      mesh.castShadow=mesh.receiveShadow=true;
      mesh.name=near?'near-track':'far-track';
      if(near){
        boundSightlines(mesh,mid);
        registerVistaOccluder(mesh,false,.18);
      }
      fixedLocal(mesh);group.addLevel(mesh,near?0:78);
    }
    fixedLocal(group);scene.add(group);
  }
  for(let i=0;i<count;i+=6)span(i,i+6);
}
