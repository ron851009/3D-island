'use strict';
// The patterns and their mesh outlines move together in object space.
function reefTone(shader,kind){
  tuneTree(shader,'prop');
  const whale=kind==='whale'||kind==='stars';
  const jelly=kind==='bell'||kind==='veil'||kind==='heart';
  if(whale||jelly){
    shader.uniforms.reefClock=oceanUniforms.uTime;
    shader.vertexShader='uniform float reefClock;\n'+shader.vertexShader;
    if(whale){
      shader.vertexShader=shader.vertexShader.replace('#include <beginnormal_vertex>',`
        float tail=smoothstep(2.1,8.3,-position.z);
        float fin=smoothstep(2.15,4.9,abs(position.x))*(1.-smoothstep(3.,6.,-position.z));
        float bend=.265*tail*sin(reefClock*2.4+position.z*.115);
        float flap=.125*fin*sign(position.x)*sin(reefClock*1.2-.58);
        mat2 curl=mat2(cos(bend),sin(bend),-sin(bend),cos(bend));
        mat2 sweep=mat2(cos(flap),sin(flap),-sin(flap),cos(flap));
        #include <beginnormal_vertex>
        objectNormal.yz=curl*objectNormal.yz;
        objectNormal.xy=sweep*objectNormal.xy;
      `).replace('#include <begin_vertex>',`
        #include <begin_vertex>
        vec2 hinge=vec2(sign(position.x)*1.95,-.52);
        transformed.xy=sweep*(transformed.xy-hinge)+hinge;
        transformed.yz=curl*(transformed.yz+vec2(0.,3.6))-vec2(0.,3.6);
      `);
    }else if(kind==='veil'){
      shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        float current=reefClock*1.65+modelMatrix[3].x*.56+modelMatrix[3].z*.19+position.y*2.45;
        transformed.xz+=smoothstep(.02,1.62,-position.y)*vec2(.18*sin(current),.12*cos(current*.92));
      `);
    }
  }
  const finish={
    whale:`vec3 coat=swatch*stepLight*mix(vec3(1.),vec3(.61,.77,1.),treeNight);
           gl_FragColor.rgb=mix(gl_FragColor.rgb,coat*(1.-.26*mark),.72);`,
    stars:`gl_FragColor.rgb=mix(swatch,vec3(1.,.887,.596),.39+.44*treeNight);`,
    shell:`gl_FragColor.rgb=mix(gl_FragColor.rgb,swatch*(1.-.16*mark),.54);
           gl_FragColor.rgb+=vec3(.10,.073,.045)*pow(1.-facing,2.)+.046*treeNight;`,
    heart:`gl_FragColor.rgb=mix(swatch,vec3(1.,.856,.555),.15)+vec3(.081,.06,.046)*treeNight;`,
    bell:`float pearl=dot(originalTexel.rgb,weights);
          float light=smoothstep(.89,.992,pearl);
          vec3 glaze=originalTexel.rgb*(.34+.66*diffuse);
          gl_FragColor.rgb=mix(glaze,originalTexel.rgb,.17+.68*light)+.045*treeNight;
          gl_FragColor.a=mix(diffuseColor.a,1.,1.-smoothstep(.06,.48,facing));`,
    veil:`gl_FragColor.rgb=originalTexel.rgb*(vec3(.6)+.42*diffuse)*(.94+.07*stepLight-.17*mark);
          gl_FragColor.rgb+=vec3(.036,.03,.05)*treeNight;`
  }[kind];
  shader.fragmentShader=shader.fragmentShader.replace('#include <fog_fragment>',
    finish+'\n gl_FragColor.rgb=clamp(gl_FragColor.rgb,0.,1.);\n #include <fog_fragment>');
}
function whaleTone(shader){reefTone(shader,'whale')}
function whaleLightTone(shader){reefTone(shader,'stars')}
function pearlTone(shader){reefTone(shader,'shell')}
function heartTone(shader){reefTone(shader,'heart')}
function veilTone(shader){reefTone(shader,'veil')}
function bellTone(shader){reefTone(shader,'bell')}

// Preserve the native scenery and whichever gameplay state is active on arrival.
function loadReefArt(name,required,mount){
  const file=name+'.glb';
  modelFiles.add(file);
  const fail=()=>console.warn('Keeping native reef scenery',file);
  loadGlbSmart(new THREE.GLTFLoader(),file,asset=>{
    const parts=[];
    asset.scene.traverse(m=>{if(m.isMesh)parts.push(m)});
    if(required.some(n=>!parts.some(m=>m.material.name===n))||!parts.every(m=>{
      const g=m.geometry;
      g.computeBoundingSphere();
      return m.material.map&&g.attributes.uv&&g.boundingSphere?.radius>0&&Number.isFinite(g.boundingSphere.radius);
    })){
      releaseDetail(asset.scene,true);
      return fail();
    }
    asset.scene.name=name;
    mount(asset.scene,parts);
  },undefined,fail);
}
function reefHeight(x,z,r,shell=false){
  let y=WATER_LEVEL+.22;
  for(const a of [-r,0,r])for(const b of [-r,0,r]){
    y=Math.max(y,treeGround(x+a,z+b),shell?getWalkableHeight(x+a,z+b):getTerrainHeight(x+a,z+b));
  }
  return y;
}

// Use the rendered seabed at the bow, keel and both gunwales, including a turning sweep.
function hullNearPoint(x,z,yaw,u,v,r){
  const dx=u-x,dz=v-z,f=Math.sin(yaw),c=Math.cos(yaw);
  const fore=Math.max(0,Math.abs(dx*f+dz*c)-1.72);
  return fore*fore+(dx*c-dz*f)**2<r*r;
}
function openHull(x,z,yaw){
  if(x*x+z*z>=330*330||!clearOfPier(x,z,yaw)||!clearOfRocks(x,z)||getTerrainHeight(x,z)>=-.25)return false;
  const td=window.__v42Tide;
  // The exposed shoal stays navigable for a vessel already above it until it clears.
  if(td?.isLow && hullNearPoint(x,z,yaw,td.x,td.z,7.1) &&
      !hullNearPoint(boatState.x,boatState.z,boatState.yaw,td.x,td.z,7.1))return false;
  if(Math.abs(z-teaDeck.z)<38&&Math.abs(x-teaDeck.x)<38){
    // Include the full drift envelope so a lantern never drifts into a moored hull.
    for(const lamp of waterLanterns){
      if(hullNearPoint(x,z,yaw,lamp.baseX,lamp.baseZ,2.08))return false;
    }
  }
  const f=Math.sin(yaw),c=Math.cos(yaw);
  for(let i=-2;i<=2;i++){
    const a=x+1.27*i*f,b=z+1.27*i*c;
    if(treeGround(a,b)>(Math.abs(i)===2?-.22:-.52))return false;
    if(Math.abs(i)<2){
      const w=i===0?1.04:.89;
      if(treeGround(a+w*c,b-w*f)>-.19||treeGround(a-w*c,b+w*f)>-.19)return false;
    }
  }
  return true;
}
function steerHull(turn,dt,steering){
  const b=boatState,travel=dt*b.speed;
  const n=Math.max(1,Math.ceil((travel+Math.abs(turn)*2.7)/.43));
  for(let i=0;i<n;i++){
    const yaw=b.yaw+turn/n;
    const x=b.x+Math.sin(yaw)*travel/n,z=b.z+Math.cos(yaw)*travel/n;
    if(openHull(x,z,yaw)){b.x=x;b.z=z;b.yaw=yaw;continue}
    b.speed*=.2;
    if(!steering)break;
    if(turn&&openHull(b.x,b.z,yaw)){b.yaw=yaw;continue}
    // Back out of a tight berth when there is no room to turn in place.
    if(turn){
      const retreat=dt*3.5;
      for(const offset of [Math.PI,Math.sign(turn)*Math.PI/2,-Math.sign(turn)*Math.PI/2,0]){
        const u=b.x+Math.sin(b.yaw+offset)*retreat,v=b.z+Math.cos(b.yaw+offset)*retreat;
        if(openHull(u,v,b.yaw)){b.x=u;b.z=v;break}
      }
    }
    break;
  }
}
function landingPoint(){
  const {x,z,yaw}=boatState;
  const pier=harborPier,f=Math.sin(pier.yaw),c=Math.cos(pier.yaw);
  const u=pier.x+f*(pier.halfLength-.62),v=pier.z+c*(pier.halfLength-.62);
  if(Math.hypot(x-u,z-v)<4.95){
    const berth=new THREE.Vector3(u,pier.top+.35,v);
    resolveOutdoorCollisions3D(berth,null);
    if(Math.hypot(berth.x-u,berth.z-v)<.05)return berth;
  }
  let water=null;
  for(const d of [2.4,3.15,1.95,3.65])for(const a of [1,-1])for(const offset of [0,.39,-.39,1.18,-1.18,Math.PI/2]){
    if(d<3.5 && Math.abs(offset)>1)continue;
    const angle=yaw+a*Math.PI/2+offset,u=x+Math.sin(angle)*d,v=z+Math.cos(angle)*d;
    const h=getWalkableHeight(u,v);
    if(h>1.45||treeGround(u,v)>h+.55)continue;
    const q=new THREE.Vector3(u,Math.max(.2,h+.35),v);
    resolveOutdoorCollisions3D(q,null);
    if(Math.hypot(q.x-u,q.z-v)>.05)continue;
    if(h>.02)return q;
    if(!water)water=q;
  }
  return water||new THREE.Vector3(x+Math.cos(yaw)*2.4,.2,z-Math.sin(yaw)*2.4);
}
// Dive in advance of the hull or a swimmer, even while the boat is moored.
function swimmingRoom(x,z,span){
  const boat=Math.hypot(x-boatState.x,z-boatState.z)-2.7;
  const player=Math.hypot(x-state.pos.x,z-state.pos.z)-.52;
  return smoothstep(span,span+3.6,Math.min(boat,player));
}
// Follow the same triangular wave surface as the ocean vertex shader.
function baySurface(x,z,t){
  const u=(x/1400+.5)*144,v=(z/1400+.5)*144,i=Math.floor(u),j=Math.floor(v);
  const a=u-i,b=v-j,k=145*j+i;
  const y=n=>(Math.sin(oPosAttr.getX(n)*.09+t*1.3)*.12+Math.cos(oPosAttr.getZ(n)*.11+t*1.1)*.10)*smoothstep(.2,-1.8,shoreAttr[n]);
  return a+b<=1?y(k)*(1-a-b)+y(k+1)*a+y(k+145)*b:
    y(k+146)*(a+b-1)+y(k+1)*(1-b)+y(k+145)*(1-a);
}

function swimWhale(a){
  const {r,dr,c,s}=whaleRoute(a);
  const x=r*c,z=r*s;
  const phase=9*(a-.756),wave=.5+.5*Math.cos(phase);
  const dist=Math.hypot(x-state.pos.x,z-state.pos.z);
  const room=Math.min(Math.hypot(x-boatState.x,z-boatState.z),dist);
  const rise=smoothstep(13,36,room);
  whaleGroup.position.set(x,-6.5+rise*(4.65+5.85*wave**3),z);
  whaleGroup.rotation.set(.42*Math.sin(phase)*wave**2*rise,Math.atan2(dr*c-r*s,dr*s+r*c),0,'YXZ');
  return dist;
}

const whaleGroup = new THREE.Group();
const whaleState = { angle: 0.45, songCooldown: 0, whispered: false };
let whaleTailPivot = null;
{
        const whaleBodyMat = new THREE.MeshStandardMaterial({
          color: 0x3b78b8,
          emissive: 0x163c6b,
          emissiveIntensity: 0.45,
          roughness: 0.32,
          metalness: 0.15
        });
        const whaleBellyMat = new THREE.MeshStandardMaterial({
          color: 0xb8ecff,
          emissive: 0x3c91b8,
          emissiveIntensity: 0.5,
          roughness: 0.4
        });
        const whaleGlowMat = new THREE.MeshBasicMaterial({ color: 0xffe89e });

        // Sculpted majestic 15m whale body
        const torso = new THREE.Mesh(new THREE.SphereGeometry(2.6, 16, 12), whaleBodyMat);
        torso.scale.set(0.95, 0.85, 2.5);
        const belly = new THREE.Mesh(new THREE.SphereGeometry(2.35, 14, 10), whaleBellyMat);
        belly.scale.set(0.88, 0.55, 2.25);
        belly.position.set(0, -0.58, 0.25);
        const dorsal = new THREE.Mesh(new THREE.ConeGeometry(0.65, 1.8, 5), whaleBodyMat);
        dorsal.position.set(0, 2.05, -1.2);
        dorsal.rotation.x = -0.55;

        // Sweeping pectoral fins
        [-1, 1].forEach((side) => {
          const fin = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.24, 1.35), whaleBodyMat);
          fin.position.set(side * 3.1, -0.35, 1.4);
          fin.rotation.y = side * -0.45;
          fin.rotation.z = side * -0.18;
          whaleGroup.add(fin);
        });

        // Articulated tail fluke pivot
        whaleTailPivot = new THREE.Group();
        whaleTailPivot.position.set(0, 0.1, -5.6);
        const tailStem = new THREE.Mesh(new THREE.ConeGeometry(1.15, 3.4, 8), whaleBodyMat);
        tailStem.rotation.x = -Math.PI / 2;
        tailStem.position.z = -1.3;
        const fluke = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.22, 1.55), whaleBellyMat);
        fluke.position.set(0, 0, -3.0);
        whaleTailPivot.add(tailStem, fluke);

        // Glowing star spots along the whale's back
        for (let s = 0; s < 8; s++) {
          const sp = new THREE.Mesh(new THREE.SphereGeometry(0.16, 6, 6), whaleGlowMat);
          sp.position.set((s % 2 === 0 ? -1 : 1) * (0.7 + (s % 3) * 0.35), 1.45 - s * 0.08, 3.5 - s * 1.1);
          whaleGroup.add(sp);
        }

        whaleGroup.add(torso, belly, dorsal, whaleTailPivot);
        scene.add(whaleGroup);
      }
const beachShells = [];
{
        const shellColors = [0xffcad4, 0xffe5b4, 0xd8f3dc, 0xcde8ff, 0xfff3b0];
        const shellGeo = new THREE.ConeGeometry(0.28, 0.42, 6);
        shellGeo.rotateX(Math.PI * 0.42);
        const shellCandidates = [
          [20, 29], [28, 19], [14.5, 48], [26, 56], [34, 62],
          [-26, 28], [-38, 18], [-64, 24], [-82.2, 17.8], [43, -6],
          [82, 48], [94, 46], [129, 27], [136, 30], [146, 22],
          [-138, 134], [-145, 126], [-142, -118], [138, -130], [-6, 158]
        ];
        shellCandidates.forEach(([sx, sz], idx) => {
          const sy = reefHeight(sx,sz,.20,true);
          if (sy > 0.25) {
            const sMat = new THREE.MeshStandardMaterial({
              color: shellColors[idx % shellColors.length],
              emissive: shellColors[idx % shellColors.length],
              emissiveIntensity: 0.38,
              roughness: 0.35
            });
            const sm = new THREE.Mesh(shellGeo, sMat);
            sm.position.set(sx, sy + 0.45, sz);
            sm.rotation.y = idx * 1.1;
            scene.add(sm);
            beachShells.push({ mesh: sm, x: sx, y: sy + 0.45, z: sz, collected: false, phase: idx * 0.7 });
          }
        });
      }
const balloonBaseX = -38.0, balloonBaseZ = 38.0;
const balloonGroundY = Math.max(2.0, treeGround(balloonBaseX, balloonBaseZ));
const balloonState = { y: balloonGroundY, targetY: balloonGroundY, atSky: false };
const hotAirBalloon = new THREE.Group();
function positionBalloon(level,hover=0) {
        const outward = smoothstep(balloonGroundY,23,level);
        const approach = smoothstep(34,43.9,level);
        const offset = 12*outward*(1-approach);
        const altitude = level < 34 ? balloonGroundY + (level-balloonGroundY) *
          (45.8-balloonGroundY)/(34-balloonGroundY) : 45.8-1.8*smoothstep(39,44,level);
        hotAirBalloon.position.set(balloonBaseX+offset*.8575,altitude+hover,balloonBaseZ-offset*.5145);
      }
const chimeStones = [];
const jellyfishList = [];
loadReefArt('star-whale',['Moonwater','Starlight'],(art,parts)=>{
  for(const p of parts)p.geometry.boundingSphere.radius+=1.7;
  releaseDetail(whaleGroup);
  whaleGroup.clear();
  whaleTailPivot=null;
  whaleGroup.add(art);
  scene.add(whaleGroup);
});
loadReefArt('pearl-shell',['Nacre'],(art,[src])=>{
  const trash=new Set();
  for(const sh of beachShells){
    const m=sh.mesh;
    trash.add(m.geometry);
    trash.add(m.material);
    m.name=art.name;
    m.geometry=src.geometry;
    m.material=src.material;
    m.rotation.set(-.48,m.rotation.y,-.34,'YXZ');
  }
  trash.forEach(v=>v.dispose());
});
const jfPalette=[0xff85c0,0x70e4ff,0xc77dff,0x80ffdb];
const jellyArt=[];
function mountJelly(jf,j){
  const host=jf.group;
  if(host.children.length){
    releaseDetail(host);
    host.clear();
  }
  host.add(jellyArt[j]);
}
loadReefArt('jellyfish',['Bell','Heart','Veil'],(art,parts)=>{
  for(const m of parts){
    if(m.material.name==='Bell'){
      m.material.transparent=true;
      m.material.depthWrite=false;
      m.material.side=THREE.FrontSide;
    }
    if(m.material.name==='Veil')m.geometry.boundingSphere.radius+=.28;
  }
  // One set of geometry and textures. The twelve swimmers share four palettes.
  const variations=jfPalette.map(col=>{
    const template=art.clone(true);
    template.traverse(m=>{
      if(!m.isMesh||m.material.name==='Heart')return;
      const src=m.material;
      m.material=src.clone();
      m.material.onBeforeCompile=src.onBeforeCompile;
      m.material.color.setHex(col);
    });
    return template;
  });
  for(let j=0;j<12;j++)jellyArt.push(variations[j%4].clone(true));
  jellyfishList.forEach(mountJelly);
});

{
        // --- 1. Giant Red & Cream Hot Air Balloon ---
        hotAirBalloon.position.set(balloonBaseX, balloonGroundY, balloonBaseZ);
        const wickerMat = new THREE.MeshStandardMaterial({ color: 0x9c6b3b, map: woodGrainTex, roughness: 0.9 });
        const ropeMat = new THREE.MeshStandardMaterial({ color: 0xd9c29c, roughness: 0.85 });
        const envRedMat = new THREE.MeshStandardMaterial({ color: 0xd9534f, roughness: 0.72 });
        const envCreamMat = new THREE.MeshStandardMaterial({ color: 0xfff3de, roughness: 0.75 });
        const burnerMat = new THREE.MeshBasicMaterial({ color: 0xffb84d });

        // V23.1: Real Hollow 4-Wall Wicker Passenger Cabin with Padded Leather Rim & Floor
        const leatherRimMat = new THREE.MeshStandardMaterial({ color: 0x5c3621, roughness: 0.65 });
        const bFloor = new THREE.Mesh(new THREE.BoxGeometry(2.04, 0.14, 2.04), wickerMat);
        bFloor.position.y = 0.08;
        bFloor.receiveShadow = true;
        hotAirBalloon.add(bFloor);
        const wallH = 1.02, wallT = 0.13, halfW = 0.96;
        [
          [0, 0.62, halfW, 2.04, wallH, wallT],
          [0, 0.62, -halfW, 2.04, wallH, wallT],
          [halfW, 0.62, 0, wallT, wallH, 1.82],
          [-halfW, 0.62, 0, wallT, wallH, 1.82]
        ].forEach(([wx, wy, wz, sx, sy, sz]) => {
          const wall = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), wickerMat);
          wall.position.set(wx, wy, wz);
          wall.castShadow = true;
          hotAirBalloon.add(wall);
        });
        [
          [0, 1.14, halfW, 2.12, 0.11, 0.18],
          [0, 1.14, -halfW, 2.12, 0.11, 0.18],
          [halfW, 1.14, 0, 0.18, 0.11, 2.12],
          [-halfW, 1.14, 0, 0.18, 0.11, 2.12]
        ].forEach(([rx, ry, rz, sx, sy, sz]) => {
          const rim = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), leatherRimMat);
          rim.position.set(rx, ry, rz);
          hotAirBalloon.add(rim);
        });
        const bStepBench = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.09, 0.36), leatherRimMat);
        bStepBench.position.set(0, 0.42, -0.68);
        hotAirBalloon.add(bStepBench);
        [[-0.92, -0.92], [0.92, -0.92], [-0.92, 0.92], [0.92, 0.92]].forEach(([rx, rz]) => {
          const cornerTrim = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.14, 0.16), leatherRimMat);
          cornerTrim.position.set(rx, 0.6, rz);
          hotAirBalloon.add(cornerTrim);
          const rp = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 2.95, 5), ropeMat);
          rp.position.set(rx * 0.96, 2.55, rz * 0.96);
          hotAirBalloon.add(rp);
        });
        const balloonSeatAnchor = new THREE.Object3D();
        balloonSeatAnchor.position.set(0, 0.16, 0.05);
        hotAirBalloon.add(balloonSeatAnchor);
        hotAirBalloon.userData.seatAnchor = balloonSeatAnchor;
        const burnerFlame = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.85, 7), burnerMat);
        burnerFlame.position.y = 3.55;
        hotAirBalloon.add(burnerFlame);

        // Striped balloon envelope
        const envMain = new THREE.Mesh(new THREE.SphereGeometry(3.8, 16, 12), envCreamMat);
        envMain.scale.set(1.0, 1.22, 1.0);
        envMain.position.y = 7.8;
        envMain.castShadow = true;
        hotAirBalloon.add(envMain);
        for (let s = 0; s < 6; s++) {
          const stripe = new THREE.Mesh(new THREE.TorusGeometry(3.72, 0.24, 6, 20), envRedMat);
          stripe.position.y = 7.8;
          stripe.rotation.y = (s / 6) * Math.PI;
          stripe.scale.set(1.0, 1.22, 1.0);
          hotAirBalloon.add(stripe);
        }
        scene.add(hotAirBalloon);
        // Match the basket to the player while retaining the envelope proportions.
        const fallbackParts = hotAirBalloon.children.filter(part =>
          part !== balloonSeatAnchor && part !== burnerFlame);
        loadGlbSmart(new THREE.GLTFLoader(), 'balloon.glb', gltf => {
          const model = gltf.scene;
          model.traverse(part => {
            if (!part.isMesh) return;
            const geometry = part.geometry;
            const vertices = geometry.attributes.position;
            for (let i=0; i<vertices.count; i++) {
              const height = vertices.getY(i) + .5;
              // Shallow wicker walls, extra clearance below the burner.
              const y = height < .23 ? height*6.6 : height < .29
                ? 1.518+(height-.23)*23 : 2.898+(height-.29)*12.2;
              vertices.setY(i,y);
            }
            vertices.needsUpdate = true;
            geometry.scale(12.2,1,12.2);
            geometry.computeVertexNormals();
            geometry.computeBoundingBox();
            geometry.computeBoundingSphere();
            part.castShadow = part.receiveShadow = true;
          });
          fallbackParts.forEach(part=>part.visible=false);
          model.name = 'BalloonGLB';
          hotAirBalloon.add(model);
          balloonSeatAnchor.position.set(0,.42,.16);
          burnerFlame.position.y = 3.92;
          burnerFlame.scale.set(.55,.72,.55);
        },undefined,()=>console.warn('Using built-in balloon'));


        // --- 2. Floating Sky Sanctuary Island (-24, 44, 36) ---
        const skyG = new THREE.Group();
        skyG.position.set(SKY_ISLAND_X, SKY_ISLAND_Y, SKY_ISLAND_Z);
        const skyGrassMat = new THREE.MeshStandardMaterial({ color: 0x62ab52, roughness: 0.82 });
        const skyRockMat = new THREE.MeshStandardMaterial({ color: 0x6e657a, map: terrainDetailTex, roughness: 0.9, flatShading: true });
        const skyCloudMat = new THREE.MeshStandardMaterial({ color: 0xfff8f0, emissive: 0x44323e, emissiveIntensity: 0.2, roughness: 0.95 });

        const topDisk = new THREE.Mesh(new THREE.CylinderGeometry(13.8, 12.2, 1.4, 24), skyGrassMat);
        topDisk.position.y = -0.7;
        topDisk.receiveShadow = true;
        // Preserve the original walkable disk. Only the cliffs below it are sculpted.
        const skyCliff=new THREE.LatheGeometry([
          [0,-12.65],[1.63,-12.36],[2.28,-10.32],[4.69,-9.93],[5.22,-8.09],
          [7.79,-7.47],[8.8,-5.08],[10.65,-4.63],[11.78,-2.1],[12.05,-1.2]
        ].map(p=>new THREE.Vector2(...p)),32);
        {
          const p=skyCliff.attributes.position, tones=[];
          for(let i=0;i<p.count;i++){
            const x=p.getX(i), y=p.getY(i), z=p.getZ(i);
            const angle=Math.atan2(x,z), taper=Math.min(1,(-y-1.2)*.52);
            const ledge=1+taper*(.084*Math.cos(5*angle+y*.19)+.061*Math.sin(9*angle));
            p.setXYZ(i,x*ledge+.12*(y+1.2),y+taper*Math.sin(4*angle+y*.4)*.44,z*ledge);
            const l=1+.034*y+.07*Math.cos(3*angle+y);
            tones.push(l,l,.95*l+.12);
          }
          skyCliff.computeVertexNormals();
          skyRockMat.vertexColors=true;
          skyCliff.setAttribute('color',new THREE.Float32BufferAttribute(tones,3));
        }
        const underCone = new THREE.Mesh(skyCliff, skyRockMat);
        skyG.add(topDisk, underCone);

detailZone(SKY_ISLAND_X,SKY_ISLAND_Z,root=>{
root.position.copy(skyG.position);const cloud=skyCloudMat.clone();
        // Fluffy glowing clouds hugging the floating island
        for (let c = 0; c < 10; c++) {
          const a = (c / 10) * Math.PI * 2;
          const cl = new THREE.Mesh(new THREE.DodecahedronGeometry(2.6 + (c % 3) * 0.65, 1), cloud);
          cl.scale.set(1.35, 0.55, 1.2);
          cl.position.set(Math.cos(a) * 14.2, -1.8 + (c % 2) * 0.9, Math.sin(a) * 14.2);
          root.add(cl);
        }
});

        // Golden Sky Harp Monument at center
        const skyGoldMat = new THREE.MeshStandardMaterial({ color: 0xffd166, metalness: 0.10, roughness: 0.89, emissive: 0x664400, emissiveIntensity: 0.3 });
        skyGoldMat.onBeforeCompile=propTone;
        const harpArch = new THREE.Mesh(new THREE.TorusGeometry(2.6, 0.22, 8, 22, Math.PI), skyGoldMat);
        harpArch.position.set(0, 0.8, -5.2);
        skyG.add(harpArch);
        for(const side of [-2.6,2.6]){
          const post=new THREE.Mesh(new THREE.CylinderGeometry(.22,.31,.84,10),skyGoldMat);
          post.position.set(side,.39,-5.2);
          skyG.add(post);
          colliders.push({x:SKY_ISLAND_X+side,z:SKY_ISLAND_Z-5.2,r:.32,minY:SKY_ISLAND_Y-.08,maxY:SKY_ISLAND_Y+1.84});
        }

        // 5 Interactive Pentatonic Chime Stones (Do-Re-Mi-Sol-La) arranged in an arc!
        const chimeNotes = [
          { freq: 523.25, col: 0xff8fab },
          { freq: 587.33, col: 0xffc857 },
          { freq: 659.25, col: 0x80ed99 },
          { freq: 783.99, col: 0x6be8ff },
          { freq: 880.00, col: 0xc77dff }
        ];
        chimeNotes.forEach((cn, idx) => {
          const lx=skyPads[idx].x-SKY_ISLAND_X, lz=skyPads[idx].z-SKY_ISLAND_Z;
          const cm = new THREE.MeshStandardMaterial({ color: cn.col, emissive: cn.col, emissiveIntensity: 0.35, roughness: 0.25 });
          const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.1, 0.24, 8), cm);
          pad.position.set(lx, 0.12, lz);
          skyG.add(pad);
          chimeStones.push({
            x: SKY_ISLAND_X + lx,
            y: SKY_ISLAND_Y,
            z: SKY_ISLAND_Z + lz,
            freq: cn.freq,
            mat: cm,
            cd: 0
          });
        });
        scene.add(skyG);

        // --- 3. Far Southeast Bioluminescent Jellyfish Reef (142, 134) ---
        const jfX = 142, jfZ = 134, jfY = 3.8;
        const jfGroup = new THREE.Group();
        jfGroup.position.set(jfX, jfY, jfZ-3.5);
        function gateBox(x,hx,hz,low,high){
          colliders.push({type:'box',tag:'tide-gate',solidCam:true,rot:0,
            x:jfX+x,z:jfZ-3.5,hx,hz,minY:jfY+low,maxY:jfY+high});
        }
        const ruinStoneMat = new THREE.MeshStandardMaterial({ color: 0x7c8294, map: stoneBrickTex, roughness: 0.88 });
        // Sunken sea-god stone gateway pillars
        [-4.2, 4.2].forEach((px) => {
          const col = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 1.05, 7.2, 10), ruinStoneMat);
          col.position.set(px, 3.2, 0);
          col.castShadow = true;
          jfGroup.add(col);
          gateBox(px,1.60,1.54,-1.26,1.57);
          gateBox(px,1.10,1.06,1.57,5.81);
          gateBox(px,2.16,.81,4.61,6.2);
        });
        const lintel = new THREE.Mesh(new THREE.BoxGeometry(10.6, 1.1, 1.8), ruinStoneMat);
        lintel.position.set(0, 6.8, 0);
        gateBox(0,6.07,1.26,6.14,8.76);
        jfGroup.add(lintel);
        scene.add(jfGroup);
        treasureModel('tide-gate',jfGroup,jfGroup.children.slice());
        addScenicBench(137, 134, 0.65, '水母灣觀海長椅');

detailZone(jfX,jfZ,root=>{

        // 12 Animated Bioluminescent Floating Jellyfish
        for (let j = 0; j < 12; j++) {
          const ang = (j / 12) * Math.PI * 2;
          const rad = 11.5 + (j % 3) * 5.2;
          const jx = j===3 ? jfX+4 : jfX + Math.cos(ang) * rad;
          const jz = jfZ + Math.sin(ang) * rad;
          const jy = reefHeight(jx,jz,1) + 2.95 + (j%4)*.46;
          const jg = new THREE.Group();
          jg.position.set(jx, jy, jz);
          if(jellyArt[j])jg.add(jellyArt[j]);
          else{
            const jCol = jfPalette[j % jfPalette.length];
            const jMat = new THREE.MeshStandardMaterial({
              color: jCol,
              emissive: jCol,
              emissiveIntensity: 0.65,
              transparent: true,
              opacity: 0.78,
              roughness: 0.2,
              side: THREE.DoubleSide
            });
            const bell = new THREE.Mesh(new THREE.SphereGeometry(0.72, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.58), jMat);
            jg.add(bell);
            for (let t = 0; t < 4; t++) {
              const ta = (t / 4) * Math.PI * 2;
              const tent = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.015, 1.35, 5), jMat);
              tent.position.set(Math.cos(ta) * 0.32, -0.68, Math.sin(ta) * 0.32);
              jg.add(tent);
            }
          }
          root.add(jg);
          jellyfishList.push({ group: jg, baseY: jy, phase: j * 0.9 });
        }
},()=>{
  // Detach the cached models before the regional proxy resources are freed.
  jellyfishList.forEach((jf,j)=>{if(jellyArt[j])jf.group.remove(jellyArt[j])});
  jellyfishList.length=0;
});
      }
const picnicGroup = new THREE.Group();
{
        const blankMat = new THREE.MeshStandardMaterial({ color: 0xe66a6a, roughness: 0.9 });
        const stripeMat = new THREE.MeshStandardMaterial({ color: 0xfff7ea, roughness: 0.9 });
        const blanket = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.05, 2.2), blankMat);
        blanket.position.y = 0.03;
        blanket.receiveShadow = true;
        const st1 = new THREE.Mesh(new THREE.BoxGeometry(2.62, 0.055, 0.42), stripeMat);
        st1.position.set(0, 0.032, -0.55);
        const st2 = new THREE.Mesh(new THREE.BoxGeometry(2.62, 0.055, 0.42), stripeMat);
        st2.position.set(0, 0.032, 0.55);
        const baskMat = new THREE.MeshStandardMaterial({ color: 0xb57c45, map: woodGrainTex, roughness: 0.88 });
        const pBasket = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.42, 0.46), baskMat);
        pBasket.position.set(0.75, 0.25, -0.55);
        pBasket.castShadow = true;
        const appleMat = new THREE.MeshStandardMaterial({ color: 0xff5964, roughness: 0.45 });
        const a1 = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 6), appleMat);
        a1.position.set(-0.65, 0.14, 0.45);
        const a2 = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 6), new THREE.MeshStandardMaterial({ color: 0xffd166, roughness: 0.45 }));
        a2.position.set(-0.42, 0.14, 0.52);
        picnicGroup.add(blanket, st1, st2, pBasket, a1, a2);
        picnicGroup.visible = false;
        scene.add(picnicGroup);
      }
const flyingFishList = [];
{
        const ffMat = new THREE.MeshStandardMaterial({ color: 0x9cecff, emissive: 0x266d8c, emissiveIntensity: 0.35, roughness: 0.25, metalness: 0.3 });
        const ffGeo = new THREE.ConeGeometry(0.16, 0.85, 6);
        ffGeo.rotateX(Math.PI / 2);
        [
          [53.25, 30, 2.5], [85, -15, 9], [-76, 49, 7.5], [-84, -59, 17], [83, 92, 16], [28, 128, 18]
        ].forEach(([cx, cz, rad], idx) => {
          const fg = new THREE.Group();
          const body = new THREE.Mesh(ffGeo, ffMat);
          const wing = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.03, 0.26), ffMat);
          fg.add(body, wing);
          scene.add(fg);
          flyingFishList.push({ group: fg, cx, cz, rad, phase: idx * 1.4 });
        });
      }
const songbirdsList = [];
{
        const birdColors = [0xff7b9c, 0xffd166, 0x6be8ff, 0x9bf6ff, 0xffad60];
        [
          [0, 12, 18, 14], [-150, 15, -124, 18], [-74, 15, 12, 14], [142, 14, 14, 16], [-146, 16, 138, 16]
        ].forEach(([cx, cy, cz, rad], idx) => {
          const bMat = new THREE.MeshStandardMaterial({ color: birdColors[idx % birdColors.length], roughness: 0.65 });
          const bg = new THREE.Group();
          const body = new THREE.Mesh(new THREE.SphereGeometry(0.18, 7, 6), bMat);
          body.scale.set(0.8, 0.8, 1.4);
          const wL = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.04, 0.22), bMat);
          wL.position.x = -0.24;
          const wR = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.04, 0.22), bMat);
          wR.position.x = 0.24;
          bg.add(body, wL, wR);
          scene.add(bg);
          songbirdsList.push({ group: bg, wL, wR, cx, cy, cz, rad, phase: idx * 1.7 });
        });
      }
