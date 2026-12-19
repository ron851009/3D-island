'use strict';
// Distances are world units along the same closed, graded spline as the rails.
// The objects that hold physics and seat anchors survive delayed artwork.
const IslandRail = (() => {
  const names = ['海灣村莊車站','海景私宅庭院站','夢想市集站'];
  // Arc-length fraction: 10 m beyond the old .820 stop on the 639 m loop.
  const homeT=.83565;
  const sites = [['Village',.998,4.08],['Home',homeT,3.65],['Carnival',.2332,3.78]];
  const V = THREE.Vector3, front = new V(), rear = new V(), center = new V();
  const start = new V(), end = new V(), axis = new V(), up = new V(0,1,0);
  const wrap = t => t-Math.floor(t);
  const sample = (ts,t,out) => ts.curve.getPointAt(wrap(t),out);
  const fwd = new V(), side = new V(), rise = new V();

  // Level the two sloping approaches before the normal grade-limiting passes.
  // Keep the original path in X/Z and never lower the clearance over water.
  function platforms(points) {
    for(const [key,t] of sites){
      if(key==='Home')continue;
      const n=points.length;
      for(let i=0;i<n;i++){
        const d=Math.min(Math.abs(t-i/n),1-Math.abs(t-i/n))*n;
        if(d<=4.6)points[i].y=Math.max(points[i].y,key==='Village'?10.49:9.21);
      }
    }
  }

  function pose(ts,root,t,driver) {
    // Fit a rigid wheelbase to its contact chord. On the three-axle
    // locomotive split the chord error between its centre and outer axles.
    const half=driver?1.34:1.46, offset=driver?.20:0;
    t-=offset/ts.length;
    sample(ts,t+half/ts.length,front);
    sample(ts,t-half/ts.length,rear);
    fwd.subVectors(front,rear).normalize();
    root.rotation.set(-Math.asin(fwd.y),Math.atan2(fwd.x,fwd.z),0,'YXZ');
    root.position.addVectors(front,rear).multiplyScalar(.5);
    if(driver){
      sample(ts,t,center);
      root.position.lerp(center,.5).addScaledVector(fwd,offset);
    }
  }
  function extent(obj,sign,length) {
    side.set(1,0,0).applyQuaternion(obj.quaternion);
    rise.set(0,1,0).applyQuaternion(obj.quaternion);
    fwd.set(0,0,1).applyQuaternion(obj.quaternion);
    // Project the corners of the running boards and curved roofs on the
    // separating axis. The buffers extend farther than the roof at each end.
    const y=sign*rise.dot(axis);
    return Math.abs(side.dot(axis))*1.24+length*Math.abs(fwd.dot(axis))+
      Math.max(y*.60,y*3.68-.06);
  }
  function placePair(ts,t) {
    const {engine,car,length}=ts;
    pose(ts,engine,t,true);
    let distance=5.57;
    for(let pass=0;pass<4;pass++){
      pose(ts,car,t-distance/length,false);
      axis.subVectors(engine.position,car.position);
      const gap=axis.length();
      axis.multiplyScalar(1/gap);
      const need=extent(engine,-1,2.65)+extent(car,1,2.30)+.13-gap;
      if(need<=.001 || pass===3)break;
      distance+=need;
    }
    return distance;
  }

  function makeCoupler(){
    // Blackened telescoping shank, brass sleeves and two swivel pins.
    const g=new THREE.Group();
    g.name='Drawbar';
    const iron=new THREE.MeshStandardMaterial({color:0x4a3934,roughness:.91});
    const bronze=new THREE.MeshStandardMaterial({color:0xc38a49,roughness:.83});
    iron.onBeforeCompile=bronze.onBeforeCompile=propTone;
    const pieces=new Map([[iron,[]],[bronze,[]]]);
    const tube=(mat,y,r,h,across=false)=>{
      const geom=new THREE.CylinderGeometry(r,r,h,10);
      if(across)geom.rotateX(Math.PI/2);
      pieces.get(mat).push(geom.translate(0,y,0));
    };
    tube(iron,.5,.077,1);
    tube(bronze,.28,.106,.4);
    for(const q of [0,1]){
      tube(iron,q,.12,.18,true);
      tube(bronze,q,.08,.223,true);
      tube(iron,.5+(q-.5)*.56,.117,.061);
    }
    for(const [mat,geos] of pieces){
      const p=[],n=[];
      for(const geo of geos){
        const src=geo.toNonIndexed().attributes;
        p.push(...src.position.array);n.push(...src.normal.array);
      }
      const geo=new THREE.BufferGeometry();
      geo.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
      geo.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));
      const m=new THREE.Mesh(geo,mat);m.castShadow=m.receiveShadow=true;g.add(m);
    }
    scene.add(g);return g;
  }

  function move(ts,t,delta=0) {
    ts.t=wrap(t);
    const {engine,car,drawbar}=ts;
    const sep=placePair(ts,ts.t);
    const coachDelta=delta+(ts.separation??sep)-sep;
    ts.separation=sep;
    ts.carT=wrap(ts.t-sep/ts.length);
    ts.driveAngle=(ts.driveAngle+delta/ts.driveRadius)%(Math.PI*2);
    ts.trailerAngle=(ts.trailerAngle+coachDelta/ts.carRadius)%(Math.PI*2);
    for(const wheel of ts.drives)wheel.rotation.x=ts.driveAngle;
    for(const wheel of ts.axles)wheel.rotation.x=ts.trailerAngle;
    if(ts.rods)ts.rods.position.set(0,.49+.21*Math.cos(ts.driveAngle),-.2+.21*Math.sin(ts.driveAngle));
    start.set(0,.815,-2.698).applyQuaternion(engine.quaternion).add(engine.position);
    end.set(0,.815,2.348).applyQuaternion(car.quaternion).add(car.position);
    axis.subVectors(end,start);
    drawbar.position.copy(start);
    drawbar.scale.y=axis.length();
    drawbar.quaternion.setFromUnitVectors(up,axis.normalize());
    for(const c of ts.bodies){
      const p=c.model.position;
      const pitch=Math.sin(c.model.rotation.x);
      c.rot=c.model.rotation.y;
      const shift=pitch*1.89;
      c.x=p.x+shift*Math.sin(c.rot);c.z=p.z+shift*Math.cos(c.rot);
      c.hz=c.half+Math.abs(shift);
      c.minY=p.y-Math.abs(pitch)*c.half;
      c.maxY=p.y+3.78+Math.abs(pitch)*c.half;
    }
  }

  function update(dt){
    const ts=window.__trainState;
    const st=ts.next;
    const before=ts.t;
    if(ts.wait>0){
      ts.wait=Math.max(0,ts.wait-dt);
      if(ts.wait===0){
        ts.next=ts.stops[(ts.stops.indexOf(st)+1)%3];
        ts.docked=null;
      }
    }else{
      const left=wrap(st.stopT-before)*ts.length;
      // Brake and pull away gradually. Clamping to the exact stop keeps the
      // door and platform aligned even after low frame rates or tab switches.
      const accel=3.9;
      ts.speed=Math.min(ts.length*.0155,ts.speed+dt*accel,Math.sqrt(2*accel*left));
      const travel=Math.min(left,ts.speed*dt);
      if(left-travel<.002){
        move(ts,st.stopT,left);
        ts.wait=4.5;ts.speed=0;ts.docked=st;
      }else move(ts,before+travel/ts.length,travel);
    }
    ts.steamTimer-=dt;
    if(ts.steamTimer<=0){
      ts.steamTimer=ts.wait>0?.68:.28;
      const p=ts.stack.clone().applyQuaternion(ts.engine.quaternion).add(ts.engine.position);
      spawnBurst(p,0xfff8f0,2,1.3);
    }
  }

  function loadArt(file,names,onReady){
    modelFiles.add(file);
    const fail=()=>console.warn('Using local railway scenery',file);
    loadGlbSmart(new THREE.GLTFLoader(),file,asset=>{
      const parts=names.map(n=>asset.scene.getObjectByName(n));
      if(parts.some(p=>!p))return fail();
      let count=0,valid=true;
      asset.scene.traverse(m=>{
        if(!m.isMesh)return;
        const g=m.geometry;
        g.computeBoundingSphere();
        if(!g.attributes.uv||!m.material?.map||!(g.boundingSphere.radius>0)||
          !Number.isFinite(g.boundingSphere.radius))valid=false;
        const glass=m.material?.name?.endsWith('Glass');
        m.castShadow=!glass;m.receiveShadow=!glass;
        count++;
      });
      if(!count||!valid)return fail();
      onReady(...parts);
    },undefined,fail);
  }
  const reserved=[];
  function obstructs(rect,bottom,height){
    for(const other of reserved){
      if(bottom>other.high||bottom+height<other.low)continue;
      const range=other.w+other.d+rect.w+rect.d;
      if(Math.abs(rect.x-other.x)<range && Math.abs(rect.z-other.z)<range && overlaps57(rect,other))return true;
    }
    return false;
  }
  function init(curve,engine,car) {
    const stations=sites.map(([key,t,offset],i)=>{
      const p=curve.getPointAt(t),v=curve.getTangentAt(t);
      const yaw=Math.atan2(v.z,-v.x);
      const st={key,name:names[i],t,yaw,co:Math.cos(yaw),si:Math.sin(yaw),
        x:p.x-offset*Math.sin(yaw),y:p.y+.78,z:p.z-offset*Math.cos(yaw)};
      st.edge=offset-1.56;
      buildStation(st);
      return st;
    });
    window.__trainStations=stations;
    // Cached rectangles for the furniture preview, independent of the train
    // position. Only the track clearance and the stairs/platform are reserved.
    for(const c of colliders){
      if(c.tag!=='rail-deck'&&c.tag!=='rail-pile')continue;
      const deck=c.tag==='rail-deck';
      reserved.push({x:c.x,z:c.z,c:Math.cos(c.rot),t:Math.sin(c.rot),w:c.hx+(deck?.27:0),d:c.hz,
        low:c.minY,high:c.maxY+(deck?3.8:0)});
    }
    loadArt('island-stations.glb',['Base','Village','Home','Carnival'],(base,...skins)=>{
      stations.forEach((st,i)=>{
        const parts=base.clone(true);
        const deck=parts.getObjectByName('StationDeck');
        if(deck){st.deck=deck;st.root.add(deck)}
        st.frame.add(parts,skins[i]);
        st.root.remove(st.proxy);
        st.proxy.traverse(m=>{if(m.isMesh)m.geometry.dispose()});
        st.proxy=null;
      });
    });

    // Keep the original local train as the offline model until all animated
    // parts have been decoded. Its buffers, anchors and widths match at speed.
    const seat=car.userData.seatAnchor;
    const originalEngine=engine.children.slice(),originalCar=car.children.filter(m=>m!==seat);
    const bodies=[engine,car].map((model,i)=>{
      const c={type:'box',hx:1.263,half:i?2.353:2.878,tag:'rail-car',model};
      colliders.push(c);return c;
    });
    const ts=window.__trainState={curve,engine,car,length:curve.getLength(),bodies,
      t:0,drawbar:makeCoupler(),stack:new V(0,3.45,1.93),steamTimer:0,wait:0,
      drives:[],axles:[],driveAngle:0,trailerAngle:0,driveRadius:.49,carRadius:.41,
      stops:[stations[0],stations[2],stations[1]],next:stations[0],speed:0};
    for(const st of stations){
      let t=st.t;
      for(let i=0;i<3;i++)t=wrap(st.t+placePair(ts,t)/ts.length);
      st.stopT=t;
    }
    move(ts,ts.next.stopT);
    ts.wait=4.5;ts.docked=ts.next;
    loadArt('island-train.glb',['Engine','Carriage','Drive0','Drive1','Drive2','SideRods','Axle0','Axle1'],
      (a,b,d0,d1,d2,rods,c0,c1)=>{
        a.position.set(0,0,0);b.position.set(0,0,0);
        engine.remove(...originalEngine);car.remove(...originalCar);
        engine.add(a);car.add(b);
        ts.drives=[d0,d1,d2];ts.axles=[c0,c1];ts.rods=rods;
        ts.loaded=true;
        for(const m of [...originalEngine,...originalCar])m.geometry?.dispose();
        move(ts,ts.t);
      });
  }
  // The three grades share a deck and the upper flight. A return flight
  // meets local terrain without stretching any of the painted architecture.
  const landing=-6.52, top=-1.08, steps=13, run=.31, foot=-.92-steps*run;
  function buildStation(st){
    const root=st.root=new THREE.Group(),frame=st.frame=new THREE.Group();
    const proxy=st.proxy=new THREE.Group();
    root.name=st.name;
    root.position.set(st.x,st.y,st.z);root.rotation.y=st.yaw;
    root.add(frame,proxy);scene.add(root);
    const at=(x,z)=>({x:st.x+st.co*x+st.si*z,z:st.z-st.si*x+st.co*z});
    st.entrance=at(landing,foot);
    const ground=(x,z)=>{const p=at(x,z);return treeGround(p.x,p.z)-st.y};
    const rise=st.rise=(top-ground(landing,foot-.15))/(steps+1);
    for(const [x,z,w,d] of [[0,0,3.8,1.90],[-5.62,0,1.82,.92],[landing,-3.28,.92,2.36]]){
      reserved.push({...at(x,z),w,d,c:st.co,t:st.si,low:st.y-5,high:st.y+4.5});
    }
    if(st.key==='Home')reserved.push({...at(0,-2.2),w:3.83,d:.48,c:st.co,t:st.si,low:st.y-5,high:st.y-3});
    const wall=(x,z,w,d,lo,hi,fade=false)=>{
      const box={...at(x,z),type:'box',hx:w/2,hz:d/2,rot:st.yaw,
        minY:st.y+lo,maxY:st.y+hi,tag:'station'};
      if(fade)addCameraWall(frame,box);else colliders.push(box);
    };
    const beams=[],tmp=new THREE.Object3D();
    const wood=new THREE.MeshStandardMaterial({map:woodGrainTex,roughness:.94});
    const plank=(x,y,z,w,h,d,color=0xc19467,rx=0,rz=0)=>{
      tmp.position.set(x,y,z);tmp.scale.set(w,h,d);tmp.rotation.set(rx,0,rz);
      tmp.updateMatrix();beams.push([tmp.matrix.clone(),new THREE.Color(color)]);
    };
    const leg=(x,z,y,w=.247)=>{
      const bottom=ground(x,z)-.17;
      if(bottom>=y)return;
      plank(x,(y+bottom)/2,z,w,y-bottom,w,0x986d4a);
      wall(x,z,w,w,bottom,y);
    };
    const rail=(x,y,z,w,d,h=.93)=>{
      plank(x,y+h,z,w,.118,d,0xe0b27e);
      wall(x,z,w,d,y-.03,y+h+.06);
    };
    for(const s of [-1,1]){
      for(const x of [-3.61,-2.16,0,2.16,3.61])leg(x,s*1.70,-.90);
      for(const z of [-.84,.84])leg(s*3.67,z,-.90);
      wall(0,1.70*s,7.22,.15,-2.70,-1.02);
      wall(s*3.64,-1.28,.14,.84,0,1.07);
      for(const z of [-1.30,1.30])wall(s*3.04,z,.268,.268,0,3.24,true);
      wall(-4.7,s*.86,1.8,.126,-1.08,.96);
      for(const x of [landing-.835,landing+.835]){
        leg(x,s*.835,top-.19,.17);
        if(s===1 || x<landing)plank(x,top+.47,s*.8,.145,1,.145);
      }
      for(const x of [-2.89,-1.08,1.08,2.89]){
        const span=Math.abs(x)>2?1.45:2.16;
        const dy=Math.min(1.62,-ground(x,s*1.70)-1.32);
        if(dy>.3)plank(x,-1.05-dy*.5,s*1.70,Math.hypot(span,dy),.139,.15,
          0xae7f53,0,Math.sign(x)*Math.atan2(dy,span));
      }
      wall(0,s*1.35,7.5,1.06,3.04,3.87,true);
    }
    wall(0,0,7.5,1.64,3.65,4.48,true);
    wall(0,1.34,2.42,.14,2.34,3,true);
    wall(-3.57,1.30,.4,.4,2.02,2.77,true);
    wall(0,-1.70,7.29,.15,0,1.07);
    wall(0,-.955,2.5,.77,0,1.37);
    // Recess the underside at each nosing. The movement solver tests
    // a .45-radius capsule and the walkable top at the centre of its feet.
    wall(.24,0,7.12,3.78,-.42,-.035);
    // The inside of each bend has a different swept clearance. A short
    // cantilever meets the door while leaving space for passing steps.
    const reach=st.edge-1.9;
    for(let i=0;i<8;i++)plank((i-3.5)*.3,-.061,1.90+reach/2,.294,.122,reach,i%2?0xe5bc8b:0xdab283);
    for(const x of [-.93,0,.93])plank(x,-.193,1.89+reach/2,.16,.14,reach+.12,0x966842);
    wall(0,1.90+reach/2,2.4,reach,-.265,-.035);
    for(let i=0;i<5;i++)wall(-3.98-.36*i,0,.36,1.8,-.68-.18*i,-.56-.18*i);
    wall(landing,.24,1.84,1.36,top-.33,top-.04);
    for(let i=0;i<7;i++)plank(landing-.78+.26*i,top-.085,0,.252,.17,1.84,i%2?0xdab487:0xc89b6a);
    for(const z of [-.78,.78])plank(landing,top-.25,z,1.84,.17,.19);
    rail(landing,top,.85,1.80,.12);
    rail(landing-.86,top,0,.12,1.84);
    for(let i=1;i<=steps;i++){
      const y=top-i*rise,z=-.92-(i-.5)*run;
      plank(landing,y-.084,z,1.84,.168,run-.006,i%2?0xcaa175:0xdcb688);
      wall(landing,z,1.81,run,y-.55,y-2*rise-.087);
    }
    for(const s of [-1,1]){
      const x=landing+s*.86,mid=(foot-.92)*.5;
      const angle=-Math.atan2(rise,run),len=steps*Math.hypot(run,rise);
      plank(x,top+.88-steps*rise/2,mid,.116,.112,len+.16,0xe1b582,angle);
      plank(x-s*.135,top-.32-steps*rise/2,mid,.17,.2,len,0x976643,angle);
      for(const i of [0,4,8,12]){
        const z=-.92-(i+.5)*run,y=top-rise*(i+1);
        plank(x,y+.44,z,.127,.994,.127);
        if(i===4||i===8)leg(x-s*.135,z,y-.2,.17);
        const k=Math.min(steps-i,4);
        wall(x,z-(k-1)*run*.5,.13,k*run,y-k*rise-.28,y+1.02);
      }
    }
    const foundations=new THREE.InstancedMesh(new THREE.BoxGeometry(),wood,beams.length);
    beams.forEach(([mat,color],i)=>{foundations.setMatrixAt(i,mat);foundations.setColorAt(i,color)});
    foundations.name='Footings';
    foundations.castShadow=foundations.receiveShadow=true;
    boundFixedInstances(foundations);
    st.footings=foundations;
    root.add(foundations);
    // Stay usable before the download and if either asset fails.
    const block=(x,y,z,w,h,d)=>{
      const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),wood);
      m.position.set(x,y,z);proxy.add(m);
    };
    block(0,-.2,0,7.6,.4,3.8);
    for(let i=0;i<5;i++)block(-3.98-.36*i,-.27-.18*i,0,.36,.18,1.84);
    for(const x of [-3.04,3.04])for(const z of [-1.3,1.3])block(x,1.58,z,.24,3.16,.24);
    block(0,3.24,0,7.5,.24,3.76);
    block(0,.28,-.94,2.5,.56,.74);block(0,.95,-1.27,2.5,.82,.14);
    restSpots.push({...at(0,-.8),y:st.y+.652,facing:st.yaw,station:st,
      name:st.name+'長椅',label:'🪑 坐下候車'});
  }
  function floor(x,z,h,curY,walking,stepUp){
    for(const st of window.__trainStations){
      const dx=x-st.x,dz=z-st.z;
      if(Math.abs(dx)>10||Math.abs(dz)>10)continue;
      const u=dx*st.co-dz*st.si,v=dx*st.si+dz*st.co;
      let y=st.y;
      if(Math.abs(u)<=3.8 && v>=-1.9 && v<=(Math.abs(u)<=1.2?st.edge:1.9)){ /* deck */ }
      else if(u>=-5.6&&u< -3.8&&Math.abs(v)<=.92)y-=.18*Math.ceil((-3.8-u)/.36);
      else if(Math.abs(u-landing)<=.92001&&v<=.92&&v>=foot)
        y+=top-st.rise*Math.ceil(Math.max(0,-.92-v)/run);
      else continue;
      if(!walking||curY>=y-stepUp)h=Math.max(h,y);
    }
    return h;
  }
  // Seated origin to underside of the garment, in metres, measured on
  // [family rig, loaded traveller]. Allow a small overlap with the planks
  // for cloth motion. Recolours share the denim cut. No skin scans in play.
  const denim=[.304,.383];
  const supportByCut={
    'island-regatta':[.289,.378],
    'island-harvest':[.326,.435],
    'island-blossom':[.269,.371],
    'island-postman':[.300,.404],
    'island-parkdress':[.276,.374]
  };
  function seatRider(car,rider){
    rider.quaternion.copy(car.quaternion);
    const live=islandTraveller.live,mesh=live?.mesh||littleGirl?.mesh;
    if(!mesh){
      rider.position.set(0,-.36,.08).applyQuaternion(car.quaternion).add(state.pos);
      return;
    }
    // Use the displayed cut even during a wardrobe swap or a delayed load.
    // Place the knees ahead of the edge. Pitch with the car, not world Y.
    const support=supportByCut[mesh.geometry.name]||denim;
    const p=rider.position.copy(car.userData.seatEdge);
    p.y -= support[live ? 1 : 0];
    p.z -= live ? .145 : .089;
    p.applyQuaternion(car.quaternion).add(car.position);
  }
  function stand(){
    if(state.sittingSpot?.star){StarRides.leave();return}
    if(state.sittingSpot?.villa)VillaLife.leave(state.sittingSpot);
    if(state.sittingSpot?.friend)state.sittingSpot.standBeside();
    const st=state.sittingSpot?.station;
    if(st)state.pos.set(st.x,st.y,st.z);
    state.sittingSpot=null;
  }
  function alight(){
    const car=window.__trainCarriage.position;
    const st=window.__trainStations.find(s=>Math.hypot(s.x-car.x,s.z-car.z)<7);
    if(!st)return false;
    state.pos.set(st.x,st.y,st.z);
    state.vel.set(0,0,0);state.grounded=true;
    state.trainRiding=false;
    showToast('🚂 抵達'+st.name,1800);
    return true;
  }
  return {homeT,platforms,init,update,move,floor,seatRider,stand,alight,obstructs};
})();
