'use strict';
// Test world bounds against the final camera, including zoom and cutscenes.
// Keep full sources in CPU memory and reuse the existing GPU buffers.
const islandVisibility=(()=>{
  const tests=[];
  // Once the eye is inside the solid shell, the three doorways are the
  // only sightlines into the rest of the island. Keep their full width,
  // even when closed. Cut no geometry and leave the camera lens untouched.
  const {sqrt,max,min}=Math, isArray=Array.isArray;
  const portals=[],masked=[],eye=new THREE.Vector3(),sun=new THREE.Vector3();
  const center=new THREE.Vector3(),towardHome=new THREE.Vector3();
  const home=new THREE.Vector3(Villa.X,(Villa.Y+Villa.U+3.15)/2,Villa.Z);
  function doors(){
    for(const [face,x,z,angle] of Villa.sides){
      const upper=face==='east',hole=Villa.aperture(face,upper);
      if(!hole)continue;
      const y=upper?Villa.U:Villa.Y;
      const along=new THREE.Vector3(Math.cos(angle),0,-Math.sin(angle));
      const mid=new THREE.Vector3(Villa.X+x,y+1.4,Villa.Z+z).addScaledVector(along,hole[0]);
      const corners=[],planes=[];
      // Include the door reveals and the gap above the moving leaves.
      for(const [side,up] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
        const p=mid.clone().addScaledVector(along,side*(hole[1]*.5+.22));
        p.y+=up*1.6;
        corners.push(p);planes.push(new THREE.Plane())
      }
      portals.push({mid,corners,planes,box:new THREE.Box3().setFromPoints(corners).expandByScalar(.2),
        slope:new Float64Array(4),active:false})
    }
  }
  function throughDoor(portal,r,casts){
    // A caster can be completely behind a wall yet project into the
    // visible doorway. Keep it if any point along its sun ray can enter.
    let enter=0,exit=Infinity;
    for(let i=0;i<4;i++){
      const d=portal.planes[i].distanceToPoint(center)+r;
      if(!casts){if(d<0)return false;continue}
      const rate=portal.slope[i];
      if(rate>0){if(d<0)enter=max(enter,-d/rate)}
      else if(d<0)return false;
      else if(rate<0)exit=min(exit,-d/rate);
      if(enter>exit)return false;
    }
    return true
  }
  function outside(o){
    if(!o.isMesh||!o.frustumCulled||o.isSkinnedMesh||o.isInstancedMesh||
       o.morphTargetInfluences||o.customDepthMaterial||!(o.layers.mask&1))return;
    const g=o.geometry,mat=o.material,b=g.boundingSphere;
    if(!b||isArray(mat)||!mat.depthTest||mat.isShaderMaterial||mat.displacementMap)return;
    const e=o.matrixWorld.elements;
    center.copy(b.center).applyMatrix4(o.matrixWorld);
    // The Frobenius norm bounds all directions, including shear. Reserve
    // clearance for vegetation motion, plus the PCF filter for casters.
    const casts=o.castShadow;
    const r=(casts?3:1)+b.radius*sqrt(
       e[0]*e[0]+e[1]*e[1]+e[2]*e[2]+e[4]*e[4]+e[5]*e[5]+e[6]*e[6]+e[8]*e[8]+e[9]*e[9]+e[10]*e[10]);
    towardHome.subVectors(home,center);
    const distance=casts?max(0,towardHome.dot(sun)):0;
    if(towardHome.lengthSq()-distance*distance<=(r+12)*(r+12))return;
    for(let i=0;i<portals.length;i++){
      const p=portals[i];
      if(p.active&&throughDoor(p,r,casts))return;
    }
    o.layers.disable(0);masked.push(o)
  }
  function restore(){
    for(let i=0;i<masked.length;i++)masked[i].layers.enable(0);
    masked.length=0
  }
  function indoor(renderer,world,lens){
    if(lens!==camera||!state.inHouse||state.cinematicTimer>0||islandFete.active||
       state.buildMode||!sunLight.isDirectionalLight||camera.layers.mask!==1||
       renderer.shadowMap.type!==THREE.PCFSoftShadowMap)return;
    const {X,Z,Y,U}=Villa;
    eye.copy(camera.position);
    if(Math.abs(eye.x-X)>6.38||Math.abs(eye.z-Z)>4.98||eye.y<Y+.32||eye.y>U+2.76)return;
    for(const part of VillaLife.art.sections){
      const level=part.level;
      if((level==='down'||level==='up'||level==='ceiling')&&!VillaCamera.opaque(part.o))return;
    }
    sun.subVectors(sunLight.target.position,sunLight.position).normalize();
    if(!sun.lengthSq())return;
    for(const p of portals){
      p.active=sceneryView.intersectsBox(p.box);
      if(!p.active)continue;
      for(let i=0;i<4;i++){
        const plane=p.planes[i].setFromCoplanarPoints(eye,p.corners[i],p.corners[(i+1)%4]);
        if(plane.distanceToPoint(p.mid)<0)plane.negate();
        p.slope[i]=plane.normal.dot(sun)
      }
    }
    // Three calls this hook after world transforms and before both passes.
    // Layers are per mesh: children, animations and physics remain live.
    scene.traverseVisible(outside)
  }
  // A sun shadow can enter the frame from *outside* the camera. Reject a
  // rigid mesh only when its whole swept bounding sphere misses the view.
  // Keep the original light-space test and specialize this sun alone.
  function sunVisibility(){
    const shadow=sunLight.shadow,lightView=shadow.getFrustum();
    const original=lightView.intersectsObject;
    const center=new THREE.Vector3(),lightRay=new THREE.Vector3();
    const slopes=new Float64Array(6);
    let planes=null;
    lightView.intersectsObject=function(obj){
      if(!original.call(this,obj))return false;
      const g=obj.geometry;
      // Only registered static batches have a sphere spanning every instance.
      // Keep the original light test for moving, streaming or custom batches.
      if(!planes || !obj.isMesh || (obj.isInstancedMesh && !fixedInstanceBounds.has(obj)) || obj.isSkinnedMesh ||
         obj.morphTargetInfluences || obj.customDepthMaterial || !g.boundingSphere ||
         obj.material?.displacementMap || Array.isArray(obj.material))return true;
      const world=obj.matrixWorld,ball=g.boundingSphere;
      center.copy(ball.center).applyMatrix4(world);
      // Bound the squared stretch by the largest absolute row sum of
      // A^T A. Tight for rotated orthogonal axes, conservative with shear.
      // Two world units also cover the PCF footprint and depth bias.
      const e=world.elements;
      const xy=Math.abs(e[0]*e[4]+e[1]*e[5]+e[2]*e[6]);
      const xz=Math.abs(e[0]*e[8]+e[1]*e[9]+e[2]*e[10]);
      const yz=Math.abs(e[4]*e[8]+e[5]*e[9]+e[6]*e[10]);
      const radius=2+ball.radius*Math.sqrt(Math.max(
        e[0]*e[0]+e[1]*e[1]+e[2]*e[2]+xy+xz,
        e[4]*e[4]+e[5]*e[5]+e[6]*e[6]+xy+yz,
        e[8]*e[8]+e[9]*e[9]+e[10]*e[10]+xz+yz));
      let enter=0,exit=Infinity;
      for(let k=0;k<6;k++){
        const d=planes[k].distanceToPoint(center)+radius,rate=slopes[k];
        // The same point along the ray must satisfy every inward halfspace.
        if(rate>0){if(d<0)enter=Math.max(enter,-d/rate)}
        else if(d<0)return false;
        else if(rate<0)exit=Math.min(exit,-d/rate);
        if(enter>exit)return false;
      }
      return true;
    };
    tests.push(view=>{
      planes=null;
      if(!renderer?.shadowMap.enabled || renderer.shadowMap.type!==THREE.PCFSoftShadowMap ||
         !sunLight.castShadow || !sunLight.isDirectionalLight)return;
      lightRay.subVectors(sunLight.target.position,sunLight.position).normalize();
      if(!lightRay.lengthSq())return;
      planes=view.planes;
      for(let k=0;k<6;k++)slopes[k]=lightRay.dot(planes[k].normal);
    });
  }
  // Static cells against the view. Rebuilding a buffer for every degree of a
  // turn floods the GPU with uploads, so keep a generous band of cells around
  // the frame and rebuild only when a missing one is about to be seen.
  function cellTest(tiles){
    const last=new THREE.Matrix4(),SPARE=14;
    let shadowFlag=null,drawn=0;
    function inside(planes,tile,spare){
      const lo=tile.box.min,hi=tile.box.max;
      for(let k=0;k<6;k++){
        const p=planes[k],n=p.normal;
        if(n.x*(n.x>0?hi.x:lo.x)+n.y*(n.y>0?hi.y:lo.y)+
           n.z*(n.z>0?hi.z:lo.z)+p.constant<-spare)return false;
      }
      return true;
    }
    return (view,forceAll)=>{
      if(shadowFlag===forceAll && last.equals(sceneryClip))return false;
      const first=shadowFlag!==forceAll;
      shadowFlag=forceAll;
      last.copy(sceneryClip);
      const planes=view.planes;
      let missing=first,seen=0;
      if(!forceAll)for(const tile of tiles)if(inside(planes,tile,0)){
        seen++;
        if(!tile.draw){missing=true;break}
      }
      // Also shed the surplus once the view has moved well away from it.
      if(!missing && (forceAll || drawn<=seen*2.4+12))return false;
      let dirty=first;
      drawn=0;
      for(const tile of tiles){
        const draw=forceAll||inside(planes,tile,SPARE);
        if(tile.draw!==draw){tile.draw=draw;dirty=true}
        if(draw)drawn++;
      }
      return dirty;
    };
  }
  function upload(attribute,count){
    if(!count)return;
    attribute.updateRange.offset=0;
    attribute.updateRange.count=count;
    attribute.needsUpdate=true;
  }

  // Copy runs of the original indices in row order. This preserves the fitted
  // shore diagonals, seaside wave geometry and transparent water draw order.
  // Physics uses the untouched vertices and slopeSplits.
  function grid(mesh,n,size){
    const g=mesh.geometry,idx=g.index,p=g.attributes.position;
    if(n%size || idx?.count!==6*n*n || p.count!==(n+1)**2)return;
    const source=idx.array.slice(),tiles=[],point=new THREE.Vector3();
    idx.setUsage(THREE.DynamicDrawUsage);
    mesh.updateWorldMatrix(true,false);
    for(let z=0;z<n;z+=size){
      for(let x=0;x<n;x+=size){
        const box=new THREE.Box3();
        for(let j=z;j<=z+size;j++)for(let i=x;i<=x+size;i++){
          box.expandByPoint(point.fromBufferAttribute(p,j*(n+1)+i));
        }
        // Displacement is at most .22 for the ocean. Both grids are stationary.
        box.expandByScalar(.55).applyMatrix4(mesh.matrixWorld);
        tiles.push({box});
      }
    }
    const changed=cellTest(tiles),bands=n/size,stride=size*6;
    // Reuse the source spans. Only scan the coverage mask once per band,
    // rather than visiting every tile for every line of the grid.
    const spans=new Array(n*bands);
    for(let i=0;i<spans.length;i++)spans[i]=source.subarray(i*stride,(i+1)*stride);
    const kept=new Uint16Array(bands);
    tests.push(view=>{
      if(!changed(view,mesh.castShadow))return;
      let count=0;
      for(let band=0;band<bands;band++){
        let length=0;
        for(let k=0;k<bands;k++)if(tiles[band*bands+k].draw)kept[length++]=k;
        if(!length)continue;
        for(let row=0;row<size;row++){
          const start=(band*size+row)*bands;
          for(let k=0;k<length;k++){
            idx.array.set(spans[start+kept[k]],count);
            count+=stride;
          }
        }
      }
      g.setDrawRange(0,count);
      upload(idx,count);
    });
  }

  // One tile membership per flower, shared by stem, petals and centre. Include
  // grass wind, gust and player deflection in local space BEFORE scaling.
  function cover(batches,padding){
    const count=batches[0].count;
    if(!count || batches.some(b=>b.count!==count))return;
    const byCell=new Map(),sites=[],tiles=[],channels=[];
    const m=new THREE.Matrix4(),part=new THREE.Box3();
    for(const b of batches){
      fixedLocal(b);
      b.geometry.computeBoundingBox();
      for(const a of [b.instanceMatrix,b.instanceColor]){
        if(!a)continue;
        a.setUsage(THREE.DynamicDrawUsage);
        channels.push({a,source:a.array.slice(0,count*a.itemSize)});
      }
    }
    for(let i=0;i<count;i++){
      batches[0].getMatrixAt(i,m);
      const key=Math.floor(m.elements[12]/10)+','+Math.floor(m.elements[14]/10);
      let site=byCell.get(key);
      if(!site){
        site={box:new THREE.Box3()};
        byCell.set(key,site);
        tiles.push(site);
      }
      sites.push(site);
      for(const b of batches){
        b.getMatrixAt(i,m);
        part.copy(b.geometry.boundingBox).expandByScalar(padding).applyMatrix4(m);
        site.box.union(part);
      }
    }
    const selected=new Uint32Array(count);
    const casts=b=>b.castShadow,changed=cellTest(tiles);
    tests.push(view=>{
      if(!changed(view,batches.some(casts)))return;
      let kept=0;
      for(let i=0;i<count;i++)if(sites[i].draw)selected[kept++]=i;
      for(const {a,source} of channels){
        const width=a.itemSize,dest=a.array;
        for(let i=0;i<kept;i++){
          const start=selected[i]*width;
          for(let j=0;j<width;j++)dest[i*width+j]=source[start+j];
        }
        upload(a,kept*width);
      }
      for(const b of batches)b.count=kept;
    });
  }
  // The 48 peaks only translate. Store their original local position and
  // normal, plus the exact translation previously supplied by modelMatrix.
  // Keep the original per-peak sphere test but submit one indexed draw.
  function mountains(peaks){
    let vertices=0,count=0;
    for(const p of peaks){
      vertices+=p.geo.attributes.position.count;
      count+=p.geo.index.count;
    }
    const g=new THREE.BufferGeometry();
    const pos=new Float32Array(vertices*3),normal=new Float32Array(vertices*3);
    const offset=new Float32Array(vertices*3),indices=new Uint16Array(count);
    const parts=[];
    let base=0;
    for(const {geo,translation} of peaks){
      pos.set(geo.attributes.position.array,base*3);
      normal.set(geo.attributes.normal.array,base*3);
      for(let i=0;i<geo.attributes.position.count;i++)translation.toArray(offset,(base+i)*3);
      geo.computeBoundingSphere();
      const sphere=geo.boundingSphere.clone().translate(translation);
      const span=geo.index.array.map(i=>i+base);
      parts.push({sphere,span,translation,order:parts.length});
      base+=geo.attributes.position.count;
    }
    peaks.length=0;
    g.setAttribute('position',new THREE.BufferAttribute(pos,3));
    g.setAttribute('normal',new THREE.BufferAttribute(normal,3));
    g.setAttribute('peakOffset',new THREE.BufferAttribute(offset,3));
    g.setIndex(new THREE.BufferAttribute(indices,1).setUsage(THREE.DynamicDrawUsage));
    const mesh=new THREE.Mesh(g,mountainMat);
    mesh.frustumCulled=false;
    fixedLocal(mesh);
    scene.add(mesh);
    // Three sorts opaque objects sharing a material by projected depth.
    // Maintain that order at overlapping ridges, including the original ties.
    const projected=new THREE.Vector3(),visible=[],previous=[];
    const depthOrder=(a,b)=>a.depth-b.depth || a.order-b.order;
    tests.push(view=>{
      visible.length=0;
      for(const p of parts)if(view.intersectsSphere(p.sphere)){
        p.depth=projected.copy(p.translation).applyMatrix4(sceneryClip).z;
        visible.push(p);
      }
      visible.sort(depthOrder);
      let dirty=visible.length!==previous.length;
      let n=0;
      for(let i=0;i<visible.length;i++){
        const p=visible[i];
        if(previous[i]!==p)dirty=true;
        if(dirty)indices.set(p.span,n);
        previous[i]=p;
        n+=p.span.length;
      }
      if(!dirty)return;
      previous.length=visible.length;
      mesh.visible=n>0;
      g.setDrawRange(0,n);
      upload(g.index,n);
    });
  }
  // Small, opaque repeats only. Keep the individual objects in their original
  // hierarchy for sightline queries. A fading light or pennant immediately
  // returns to its own material, without affecting its neighbours.
  function ornaments(group,host,moving=false){
    const {items}=group;
    if(items.length<2)return;
    const first=items[0],parent=first.parent;
    const paint=first.material.clone();
    paint.onBeforeCompile=first.material.onBeforeCompile;
    const batch=group.batch=new THREE.InstancedMesh(first.geometry,paint,items.length);
    batch.receiveShadow=first.receiveShadow;
    batch.frustumCulled=false;
    batch.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    fixedLocal(batch);
    if(!first.geometry.boundingSphere)first.geometry.computeBoundingSphere();
    const local=moving?null:items.map(obj=>{
      fixedLocal(obj);
      return first.geometry.boundingSphere.clone().applyMatrix4(obj.matrix);
    });
    const world=new THREE.Sphere(),drawn=[];
    (host||parent).add(batch);
    return view=>{
      if(parent!==scene)parent.updateWorldMatrix(true,false);
      if(host)batch.matrix.copy(parent.matrix);
      let n=0,dirty=false;
      for(let i=0;i<items.length;i++){
        const obj=items[i];
        if(obj.material.transparent || obj.castShadow || !obj.material.visible){
          obj.layers.enable(0);
          continue;
        }
        obj.layers.disable(0);
        if(!obj.visible)continue;
        if(moving){
          obj.updateMatrix();
          world.copy(first.geometry.boundingSphere).applyMatrix4(obj.matrix);
        }else world.copy(local[i]);
        world.applyMatrix4(parent.matrixWorld);
        if(!view.intersectsSphere(world))continue;
        // At close range use the original CPU model-view transform. r128
        // rounds instance matrices to float32 before applying the view,
        // which can move a nearby leaf edge across a pixel boundary.
        if((host||moving)&&world.center.distanceToSquared(camera.position)<9*9){
          obj.layers.enable(0);
          continue;
        }
        if(moving||drawn[n]!==obj){
          drawn[n]=obj;
          batch.setMatrixAt(n,obj.matrix);
          dirty=true;
        }
        n++;
      }
      if(n===1&&(host||moving)){
        drawn[0].layers.enable(0);
        n=0;
      }
      batch.visible=n>0&&parent.visible;
      drawn.length=batch.count=n;
      if(dirty)upload(batch.instanceMatrix,n*16);
    };
  }
  // A plot owns one set of draws per growth stage. The original children
  // keep their order for variants. The sprite and differently sized fruit
  // keep their own draws. Only these unmodified primitive shapes qualify.
  function cropDraws(plot){
    const draws=[],root=plot.cropGroup;
    let dirty=true;
    plot.clearDraws=()=>{
      for(const {batch} of draws){
        batch.parent.remove(batch);
        batch.dispose();
        batch.material.dispose();
      }
      draws.length=0;
      dirty=true;
    };
    function build(){
      dirty=false;
      const shapes=new Map();
      for(const obj of root.children){
        if(!obj.isMesh||obj.material.transparent||obj.castShadow)continue;
        const g=obj.geometry;
        const key=g.type+'/'+JSON.stringify(g.parameters)+'/'+obj.material.id;
        if(!shapes.has(key))shapes.set(key,[]);
        shapes.get(key).push(obj);
      }
      for(const items of shapes.values())if(items.length>1){
        const group={items};
        group.update=ornaments(group,root.parent);
        draws.push(group);
      }
    }
    // Only build the final stage shown by this frame, after all growth,
    // harvest and variant decisions. Never allocate render batches mid-roll.
    tests.push(view=>{
      if(dirty)build();
      for(const group of draws)group.update(view);
    });
  }
  return {
    shells(){
      // Only after all fallback shells have the same loaded geometry and
      // paint. Rotation, floating, collecting and respawning remain per shell.
      const items=beachShells.map(sh=>sh.mesh);
      if(items.length>1)tests.push(ornaments({items},null,true));
    },
    init(){
      mountains(islandPeaks);
      for(const group of ornamentBatches)if(group.items.length>1)tests.push(ornaments(group));
      for(const plot of farmPlots)cropDraws(plot);
      sunVisibility();
      doors();
      scene.onBeforeRender=(gl,world,lens)=>{speckCull.begin(lens);indoor(gl,world,lens)};
      scene.onAfterRender=()=>{speckCull.end();restore()};
      grid(terrainMesh,terrainSegs,8);
      grid(oceanMesh,144,8);
      cover([grassInst],.9);
      cover([stemInst,petalInst,centerInst],.1);
    },
    restore,
    update(view){
      for(const test of tests)test(view);
      islandPaths.update(view);
      quietPlaces.update(view);
    }
  };
})();
