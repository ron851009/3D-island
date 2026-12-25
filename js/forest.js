'use strict';
const trunkMat = new THREE.MeshStandardMaterial({ color: 0x4e2e20, map: woodGrainTex, bumpMap: woodGrainTex, bumpScale: 0.08, roughness: 0.92 });
const pineLeafMat = new THREE.MeshStandardMaterial({ color: 0x2c5730, roughness: 0.86 });
const pineLeafLightMat = new THREE.MeshStandardMaterial({ color: 0x52823c, roughness: 0.82 });
const cypressMat = new THREE.MeshStandardMaterial({ color: 0x2a4f34, roughness: 0.88 });
const canopyZones = [];
const vistaOccluders = [];
const vistaTreeOccluders = [];
const groveMask=new Uint8Array(768*512).fill(255);
function shadeRoot(x,z,r){
        const cx=(x+192)*2-.5,cy=(z+160)*2-.5,R=r*2;
        for(let j=Math.max(0,Math.floor(cy-R));j<=cy+R&&j<512;j++)
          for(let i=Math.max(0,Math.floor(cx-R));i<=cx+R&&i<768;i++){
            const q=Math.max(0,1-((i-cx)**2+(j-cy)**2)/(R*R));
            groveMask[j*768+i]=Math.min(groveMask[j*768+i],255-88*q*q);
          }
      }
const islandTreeNight={value:0}, islandGilt={value:new THREE.Color(0)};
// Shared paper palette. Each named callback is a separate r128 shader cache key.
// Keep the engine's linear lighting, shadow, fog and alpha passes. Grade only
// the model colour between tone mapping and fog, never the background or UI.
function tuneTree(shader,profile){
  shader.uniforms.treeNight=islandTreeNight;
  shader.uniforms.gilt=islandGilt;
  const palette={
    pine:  'mix(mix(vec3(.145,.26,.205),vec3(.77,.835,.43),v),timber,bark)',
    broad: 'mix(mix(vec3(.17,.31,.22),vec3(.83,.87,.43),v),timber,bark)',
    palm:  'mix(mix(vec3(.16,.33,.22),vec3(.85,.89,.425),v),timber,bark)',
    stone: 'mix(vec3(.275,.245,.235),vec3(.985,.915,.77),v)+chroma*.75',
    plant: 'mix(vec3(.135,.27,.185),vec3(.88,.89,.53),v)',
    bloom: 'mix(vec3(.345,.152,.225),vec3(1.,.961,.91),v)+chroma*.82',
    wood:  'mix(vec3(.27,.156,.115),vec3(1.,.875,.61),v)+chroma*.37',
    mill:  'mix(vec3(.27,.17,.13),vec3(1.,.952,.822),v)+chroma*.87',
    lamp:  'mix(vec3(.29,.16,.10),vec3(1.,.89,.61),v)+chroma*.44',
    slate: 'mix(mix(vec3(.12,.145,.21),vec3(.68,.728,.75),v),timber,bark)',
    boat:  'mix(timber,mix(vec3(.47,.39,.33),vec3(1.,.966,.83),v),smoothstep(.53,.75,y))',
    animal:'mix(vec3(.18,.10,.095),vec3(1.,.927,.807),v)+chroma*.77',
    hero:  'mix(vec3(.19,.102,.125),vec3(1.,.944,.864),v)+chroma*.9',
    house: 'mix(vec3(.225,.143,.137),vec3(1.,.93,.80),v)+chroma*.90',
    fabric:'mix(vec3(.245,.127,.151),vec3(1.,.96,.81),v)+chroma*.94',
    prop:  'mix(vec3(.18,.12,.132),vec3(1.,.94,.86),v)+chroma*.86'
  };
  const leaves=['pine','palm','broad','plant','bloom'].includes(profile);
  const fixed=['hero','animal','house','fabric','prop'].includes(profile);
  const wash=profile==='hero'?'.24':leaves?'.32':profile==='animal'?'.47':'.51';
  const ink=profile==='hero'?'.22':leaves?'.17':'.39';
  const gain=fixed?'.065':profile==='slate'?'.16':profile==='bloom'?'.060':leaves?'.065':'.135';
  shader.fragmentShader='uniform float treeNight; uniform vec3 gilt;\n'+shader.fragmentShader
    .replace('#include <map_fragment>',`
      vec3 swatch=diffuseColor.rgb;
      #ifdef USE_MAP
        vec4 originalTexel=texture2D(map,vUv);
        swatch=sqrt(max(swatch,vec3(0.)))*originalTexel.rgb;
        diffuseColor*=mapTexelToLinear(originalTexel);
      #endif
    `)
    .replace('#include <fog_fragment>',`
      #if defined(USE_COLOR) && !defined(USE_MAP)
        swatch*=vColor.rgb;
      #endif
      const vec3 weights=vec3(.278,.61,.112);
      float y=dot(swatch,weights);
      vec3 chroma=swatch-vec3(y);
      float v=smoothstep(.065,.905,y);
      float bark=smoothstep(.005,.086,swatch.r-swatch.g);
      vec3 timber=mix(vec3(.257,.134,.091),vec3(.985,.812,.535),v);
      vec3 wash=${palette[profile]};
      vec3 paper=mix(swatch,wash,${wash});
      ${profile==='pine'?'paper=mix(paper,mix(paper,vec3(y*.98,y*.88,y*.825),.4)*.81,smoothstep(.142,.32,swatch.r-swatch.g));':''}
      ${profile==='plant'?'paper=mix(swatch*1.045,paper,smoothstep(.0,.105,swatch.g-swatch.r));':''}
      ${profile==='wood'?`
        float grain=smoothstep(.024,.116,swatch.r-swatch.g);
        paper+=vec3(.046,.038,.024)*smoothstep(.24,.49,y);
        paper=mix(paper,swatch*1.05,max(smoothstep(.14,.295,swatch.r-swatch.g),1.-grain));
        paper+=vec3(-.019,.015,.017)*(1.-grain);`:''}
      ${profile==='bloom'?'paper=mix(swatch*1.02,paper,smoothstep(-.025,.068,swatch.b-swatch.g+.027));':''}
      ${profile==='bloom'?'paper=mix(paper,mix(paper,vec3(.98,.842,.794),.28),smoothstep(.16,.29,swatch.r-swatch.g)*smoothstep(.46,.70,swatch.g));':''}
      paper+=vec3(1.,.895,.79)*${gain}*(1.-abs(2.*y-1.));
      // Broad, feathered shade bands. Internal lines follow texture changes
      // and creases. Fade the fine strokes on distant, subpixel detail.
      float sceneY=dot(gl_FragColor.rgb,weights);
      float exposure=(sceneY+.085)/(y+.085);
      float stepLight=.88+.106*smoothstep(.44,.84,exposure)+.083*smoothstep(1.02,1.37,exposure);
      float facing=abs(dot(normal,normalize(vViewPosition)));
      float rim=1.-smoothstep(.055,.31,facing);
      float edge=smoothstep(.09,.40,fwidth(y))+.46*smoothstep(.28,1.05,length(fwidth(normal)));
      float mark=min(1.,rim+.76*edge)*(1.-smoothstep(10.,36.,length(vViewPosition)));
      vec3 dye=mix(paper*stepLight,paper*vec3(.45,.33,.37)+vec3(.048,.027,.02),${ink}*mark);
      vec3 dusk=mix(vec3(1.),vec3(.49,.593,.836),treeNight);
      // A narrow wash along lit edges, using the existing key light and shadow.
      float key=dot(normal,mat3(viewMatrix)*vec3(-.685,.352,-.636));
      float sheen=smoothstep(.08,.84,key)*smoothstep(.34,1.15,exposure);
      vec3 painted=dye*dusk+gilt*sheen*(.34+.58*(1.-facing));
      ${leaves?`
        // Thin crowns glow when the sun stands behind them.
        float back=max(0.,dot(-normalize(vViewPosition),mat3(viewMatrix)*vec3(-.281,.199,-.938)));
        back*=back;
        painted+=paper*vec3(.36,.25,.02)*back*back*(1.-bark*.8)*smoothstep(.12,.55,y)*(1.-.75*treeNight);`:''}
      ${profile==='slate'?'painted+=vec3(.042,.052,.096)*treeNight;':''}
      ${profile==='lamp'?`
        float glow=smoothstep(.53,.865,y);
        painted=mix(painted,vec3(1.,.901,.66)+.41*(swatch-.68),glow*.96);`:''}
      gl_FragColor.rgb=clamp(mix(gl_FragColor.rgb,painted,${profile==='hero'?'.73':'.855'}),0.,1.);
      #include <fog_fragment>
    `);
}
function pineTone(shader){tuneTree(shader,'pine')}
function broadTone(shader){tuneTree(shader,'broad')}
function palmTone(shader){tuneTree(shader,'palm')}
function bloomTone(shader){tuneTree(shader,'bloom')}
function woodTone(shader){tuneTree(shader,'wood')}
function millTone(shader){tuneTree(shader,'mill')}
function lampTone(shader){tuneTree(shader,'lamp')}
function animalTone(shader){tuneTree(shader,'animal')}
function heroTone(shader){tuneTree(shader,'hero')}
function houseTone(shader){tuneTree(shader,'house')}
function fabricTone(shader){tuneTree(shader,'fabric')}
function boatTone(shader){tuneTree(shader,'boat')}
function slateTone(shader){tuneTree(shader,'slate')}
function fitPineBase(tree,group,unit,base,h,offset){
        // Share crown data; deform only the per-instance position stream.
        const original=tree.geometry, geo=new THREE.BufferGeometry();
        geo.setIndex(original.index);
        for(const [name,attr] of Object.entries(original.attributes))
          geo.setAttribute(name,name==='position'?attr.clone():attr);
        const p=geo.attributes.position,cos=Math.cos(group.rotation.y),sin=Math.sin(group.rotation.y);
        const {x,z}=group.position,center=treeGround(x,z);
        for(let i=0;i<p.count;i++){
          const f=(p.getY(i)-base)/unit;
          if(f>=.22)continue;
          const dx=(p.getX(i)/unit-offset)*h,dz=p.getZ(i)*h/unit;
          const fall=treeGround(x+dx*cos+dz*sin,z+dz*cos-dx*sin)-center;
          const weight=1-smoothstep(.035,.22,f);
          p.setY(i,p.getY(i)+Math.min(.075*h,fall)*unit/h*weight);
        }
        geo.computeBoundingSphere();
        tree.geometry=geo;
      }
function softenCrown(mesh,phase){
        const p=mesh.geometry.attributes.position;
        for(let i=0;i<p.count;i++){
          const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
          const k=1+.065*Math.sin(x*5+phase)*Math.cos(4*z-y*3);
          p.setXYZ(i,x*k,y*k,z*k);
        }
        // Smooth duplicate vertices along the rounded foliage surface.
        const normals=mesh.geometry.attributes.normal;
        for(let i=0;i<p.count;i++){
          const v=new THREE.Vector3().fromBufferAttribute(p,i).normalize();
          normals.setXYZ(i,v.x,v.y,v.z);
        }
        mesh.receiveShadow=true;
      }
function palmCrown(group,x,y,r){
        const coords=[],colors=[];
        for(let i=0;i<9;i++){
          const angle=i*2.4,span=r*(i<6?1:.72);
          const geo=new THREE.PlaneGeometry(1,1,4,12),p=geo.attributes.position;
          for(let j=0;j<p.count;j++){
            const u=p.getX(j)*2,t=.5-p.getY(j);
            const width=(.025+.36*Math.pow(Math.sin(Math.PI*t),.65))*(j%2?.87:1);
            p.setXYZ(j,u*width,span*((i<6?.46:.63)*Math.sin(t*2.8)-t*t*(i<6?.48:.12))-.13*Math.abs(u),t*span);
          }
          geo.rotateY(angle);
          const tint=.84+.078*(i%3);
          for(const n of geo.index.array){
            coords.push(p.getX(n),p.getY(n),p.getZ(n));
            colors.push(tint,tint,1);
          }
          geo.dispose();
        }
        const fan=new THREE.BufferGeometry();
        fan.setAttribute('position',new THREE.Float32BufferAttribute(coords,3));
        fan.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
        fan.computeVertexNormals();
        const leaf=new THREE.Mesh(fan,palmLeafMat);
        leaf.position.set(x,y,0);
        leaf.castShadow=leaf.receiveShadow=true;
        registerVistaOccluder(leaf,true,.24);
        leaf.material.vertexColors=true;
        group.add(leaf);
      }
const pineSites = [];
function addUmbrellaPine(tx, tz, s, kind, yaw) {
        const ty = treeGround(tx, tz);
        if (ty < 1.8) return;
        shadeRoot(tx,tz,2.55*s);
        const g = new THREE.Group();
        g.position.set(tx, ty - 0.25, tz);
        g.rotation.y = Math.random() * Math.PI * 2;
        g.scale.setScalar(s);

        // Taller graceful leaning trunk so traveler walks cleanly underneath without camera clipping
        const lowerTrunk = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.48, 3.8, 8), trunkMat);
        lowerTrunk.position.set(0, 1.1, 0);
        lowerTrunk.rotation.z = 0.08;
        lowerTrunk.castShadow = true;
        const upperTrunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, 2.8, 8), trunkMat);
        upperTrunk.position.set(-0.24, 3.85, 0.06);
        upperTrunk.rotation.z = -0.14;
        upperTrunk.castShadow = true;

        // Wide layered umbrella canopy pads raised for clear third-person sightlines
        const pad1 = new THREE.Mesh(new THREE.DodecahedronGeometry(2.15, 0), pineLeafMat);
        pad1.position.set(-0.1, 5.35, 0.1);
        pad1.scale.set(1.25, 0.42, 1.1);
        pad1.castShadow = true;
        const pad2 = new THREE.Mesh(new THREE.DodecahedronGeometry(1.55, 0), pineLeafLightMat);
        pad2.position.set(1.3, 4.8, -0.5);
        pad2.scale.set(1.15, 0.38, 1.0);
        pad2.castShadow = true;
        const pad3 = new THREE.Mesh(new THREE.DodecahedronGeometry(1.35, 0), pineLeafLightMat);
        pad3.position.set(-1.35, 5.0, 0.55);
        pad3.scale.set(1.1, 0.36, 0.95);
        {
          registerVistaOccluder(lowerTrunk,true,0.16); registerVistaOccluder(upperTrunk,true,0.16);
          registerVistaOccluder(pad1, true, 0.22);
          registerVistaOccluder(pad2, true, 0.22);
          registerVistaOccluder(pad3, true, 0.22);
        }
        g.add(lowerTrunk, upperTrunk, pad1, pad2, pad3);
        scene.add(g);
        const body = {x:tx,z:tz,r:0.7*s};
        const crown = {x:tx,y:ty+4.9*s,z:tz,r:2.9*s,halfH:1.55*s};
        colliders.push(body);
        canopyZones.push(crown);
        pineSites.push({g,tx,ty,tz,s,kind,yaw,body,crown});
      }
function addCypress(tx, tz, s) {
        const ty = treeGround(tx, tz);
        if (ty < 1.8) return;
        const g = new THREE.Group();
        shadeRoot(tx,tz,1.45*s);
        g.position.set(tx, ty - 0.35, tz);
        g.rotation.y=tx*1.45+tz;
        g.scale.setScalar(s);
        const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.24, 2.2, 5), trunkMat);
        tr.position.y = 0.5;
        // Organic 3-tier sculpted cypress foliage (no traffic-cone look!)
        const t1 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.76, 1), cypressMat);
        t1.scale.set(0.95, 2.1, 0.95);
        t1.position.y = 2.45;
        t1.castShadow = true;
        const t2 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.62, 1), cypressMat);
        t2.scale.set(0.9, 2.0, 0.9);
        t2.position.set(0.05, 4.15, -0.04);
        t2.castShadow = true;
        const t3 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.38, 1), cypressMat);
        t3.scale.set(0.85, 1.9, 0.85);
        t3.position.set(-0.03, 5.45, 0.02);
        {
          registerVistaOccluder(tr,true,0.16);
          registerVistaOccluder(t1, true, 0.22);
          registerVistaOccluder(t2, true, 0.22);
          registerVistaOccluder(t3, true, 0.22);
        }
        [t1,t2,t3].forEach((m,i)=>{
          softenCrown(m,tx+i);
          m.scale.x*=1.19;m.scale.z*=1.15;
          m.material.color.setHex([0x365b42,0x43694b,0x52784e][i]);
        });
        g.add(tr, t1, t2, t3);
        islandTrees.push({group:g,kind:islandTrees.length%3===1?"cypress-b":"cypress-a",height:6});
        scene.add(g);
        colliders.push({ x: tx, z: tz, r: 0.45 * s });
      }
const pineSpots = [
        [4.65, 19.5, 1.15], [-11, 13, 1.05], [-17.5, 6.5, 1.1], [14, 6, 1.0],
        [-24, -22, 1.2], [-16, -28, 1.1], [22, -22, 1.05], [27, -7, 1.1],
        [-5, -18, 0.95], [-34, 4, 1.1], [19, -30, 0.95], [7, -30, 0.9]
      ];
const pineLayout = [['b',0.7],['b',2.9],['b',2.2],['b',-0.5],
        ['c',0.4],['b',0.31],['a',-1.1],['b',0.2],
        ['b',2.7],['a',3.4],['d',0],['a',1.3]];
pineSpots.forEach((p,i)=>addUmbrellaPine(...p,...pineLayout[i]));
function loadIslandPines(){
        if(!THREE.GLTFLoader)return;
        const loader=new THREE.GLTFLoader();
        // Height and lower trunk center in units of total model height.
        const shape={a:[6.36,-0.35],b:[6.35,0],c:[7.5,0],d:[4.68,0.46]};
        for(const kind of Object.keys(shape)){
          loadGlbSmart(loader,'pine-'+kind+'.glb',asset=>{
            const source=asset.scene.getObjectByProperty('isMesh',true);
            if(!source || !source.material.map)return;
            const geo=source.geometry;
            geo.computeBoundingBox();
            const box=geo.boundingBox, unit=box.max.y-box.min.y;
            if(!(unit>0))return;
            const [height,offset]=shape[kind];
            for(const {g,tx,ty,tz,s,kind:k,yaw,body,crown} of pineSites){
              if(k!==kind)continue;
              const h=height*s;
              const dx=(getTerrainHeight(tx+1,tz)-getTerrainHeight(tx-1,tz))/2;
              const dz=(getTerrainHeight(tx,tz+1)-getTerrainHeight(tx,tz-1))/2;
              // D reaches along local -X, out over the falling ground.
              const angle=(kind==='d'||(kind==='c'&&Math.hypot(dx,dz)>0.32))?Math.atan2(-dz,dx):yaw;
              const tree=source.clone();
              tree.scale.setScalar(height/unit);
              tree.position.set(-offset*height,-box.min.y*height/unit,0);
              tree.castShadow=tree.receiveShadow=true;
              tree.name='IslandPine-'+kind;
              const old=g.children.slice();
              for(const part of old){
                for(const list of [vistaOccluders,vistaTreeOccluders]){
                  const ix=list.indexOf(part);
                  if(ix>=0)list.splice(ix,1);
                }
                g.remove(part);
                part.geometry.dispose();
                part.material.dispose();
              }
              g.rotation.y=angle;
              g.position.y=ty-h*.053;
              fitPineBase(tree,g,unit,box.min.y,h,offset);
              g.add(registerVistaOccluder(tree,true,0.17));
              tree.material.onBeforeCompile=pineTone;
              tree.material.roughness=1;batchFar('pine'+kind,tree);
              body.r=h*(kind==='d'?0.205:0.166);
              body.maxY=g.position.y+h*0.82;
              body.minY=ty-1.5;
              crown.y=g.position.y+h*0.7;
              crown.r=h*0.61;
              crown.halfH=h*0.31;
              crown.x=tx-offset*h*Math.cos(angle);
              crown.z=tz+offset*h*Math.sin(angle);
              // Low limbs: local center, radius and vertical interval as fractions of height.
              const limbs={
                a:[[0.23,0.11,0.31,0.49],[0.41,0.11,0.34,0.51]],
                b:[],
                c:[[-0.22,0.115,0.24,0.42],[-0.39,0.10,0.26,0.43]],
                d:[[-0.22,0.13,0.28,0.57],[-0.43,0.13,0.27,0.55],
                   [-0.64,0.13,0.28,0.57],[-0.85,0.12,0.22,0.5],
                   [-1.04,0.12,0.16,0.37],[-1.18,0.09,0.12,0.30]]
              };
              for(const [t,r,lo,hi] of limbs[kind]){
                colliders.push({x:tx+t*h*Math.cos(angle),z:tz-t*h*Math.sin(angle),
                  r:h*r,minY:g.position.y+h*lo,maxY:g.position.y+h*hi});
              }
            }
          },undefined,err=>console.warn('Keeping original pine',kind,err));
        }
      }
loadIslandPines();
const cypressSpots = [
        [17, 10, 1.1], [20, 8, 0.95], [23, 12, 1.05], [-16, 20, 1.0],
        [-13, 23, 0.85], [16, -25, 0.9], [2, -26, 0.95], [-26, -14, 1.05],
        [-32, -16, 0.9], [29, -17, 1.1], [32, -13, 0.9]
      ];
cypressSpots.forEach(([x, z, s]) => addCypress(x, z, s));
const flowerColors = [0xff5e4d, 0xffd15c, 0xfff7e6, 0xba8cff, 0xff94b4];
const stemGeo = new THREE.CylinderGeometry(0.02, 0.028, 0.52, 4);
stemGeo.translate(0, 0.2, 0);
const stemMat = new THREE.MeshStandardMaterial({ color: 0x3b6e32, roughness: 0.9 });
const petalGeo = new THREE.CylinderGeometry(0.18, 0.05, 0.06, 5);
const petalMat = new THREE.MeshStandardMaterial({ roughness: 0.65, flatShading: true });
const centerGeo = new THREE.SphereGeometry(0.055, 6, 5);
const centerMat = new THREE.MeshStandardMaterial({ color: 0xffc436, emissive: 0x553300, roughness: 0.5 });
const flowerMax = 1500;
const stemInst = new THREE.InstancedMesh(stemGeo, stemMat, flowerMax);
const petalInst = new THREE.InstancedMesh(petalGeo, petalMat, flowerMax);
const centerInst = new THREE.InstancedMesh(centerGeo, centerMat, flowerMax);
const dummy = new THREE.Object3D();
const tmpColor = new THREE.Color();
const upVec = new THREE.Vector3(0, 1, 0);
let placed = 0;
const richFlowerPalette = [0xff5834, 0xffc832, 0x7b74ff, 0xff78a8, 0xfff5dc, 0xff8c2b];
for (let patch = 0; patch < 260 && placed < flowerMax; patch++) {
        const a = Math.random() * Math.PI * 2;
        const r = 3 + Math.random() * 54;
        let cx, cz;
        if (patch < 55) {
          cx = (Math.random() - 0.5) * 32;
          cz = 8 + Math.random() * 24;
        } else if (patch < 85) {
          cx = 24 + (Math.random() - 0.5) * 24;
          cz = 68 + (Math.random() - 0.5) * 24;
        } else if (patch < 115) {
          cx = -76 + (Math.random() - 0.5) * 32;
          cz = 12 + (Math.random() - 0.5) * 32;
        } else {
          cx = Math.cos(a) * r;
          cz = Math.sin(a) * r;
        }
        const cy = treeGround(cx, cz);
        if (cy < 1.75 || cy > 18.5) continue;
        const patchHex = richFlowerPalette[patch % richFlowerPalette.length];
        const perPatch = 5 + Math.floor(Math.random() * 6);
        for (let k = 0; k < perPatch && placed < flowerMax; k++) {
          const fx = cx + (Math.random() - 0.5) * 3.0;
          const fz = cz + (Math.random() - 0.5) * 3.0;
          if (getPathDistance(fx, fz) < 1.75 || underCrossing(fx,fz)) continue; // Keep dirt trail clean
          const fy = treeGround(fx, fz);
          if (fy < 1.8 || fy > 16.0) continue;
          const norm = getTerrainNormal(fx, fz);
          if (norm.y < 0.72) continue;
          const sc = 0.75 + Math.random() * 0.55;

          dummy.position.set(fx, fy - 0.06, fz);
          dummy.quaternion.setFromUnitVectors(upVec, norm);
          dummy.rotateY(Math.random() * Math.PI * 2);
          dummy.scale.setScalar(sc);
          dummy.updateMatrix();
          stemInst.setMatrixAt(placed, dummy.matrix);

          // Blossom sits at top of stem
          const topPos = new THREE.Vector3(fx, fy - 0.06, fz).addScaledVector(norm, 0.45 * sc);
          dummy.position.copy(topPos);
          dummy.updateMatrix();
          petalInst.setMatrixAt(placed, dummy.matrix);
          tmpColor.setHex(patchHex);
          petalInst.setColorAt(placed, tmpColor);

          dummy.position.copy(topPos).addScaledVector(norm, 0.03 * sc);
          dummy.updateMatrix();
          centerInst.setMatrixAt(placed, dummy.matrix);
          placed++;
        }
      }
stemInst.count = placed;
petalInst.count = placed;
centerInst.count = placed;
scene.add(stemInst, petalInst, centerInst);
function createGrassTuftGeometry() {
        const positions = [];
        const heights = [];
        const blades = 4;
        for (let b = 0; b < blades; b++) {
          const ang = (b / blades) * Math.PI * 2 + (b % 2) * 0.4;
          const lean = 0.14 + (b % 2) * 0.08;
          const h = 0.52 + (b % 3) * 0.13;
          const w = 0.048;
          const ox = Math.cos(ang) * 0.07;
          const oz = Math.sin(ang) * 0.07;
          const px = -Math.sin(ang) * w;
          const pz = Math.cos(ang) * w;
          const tx = ox + Math.cos(ang) * lean;
          const tz = oz + Math.sin(ang) * lean;
          // Triangle blade
          positions.push(
            ox - px, -0.08, oz - pz,
            ox + px, -0.08, oz + pz,
            tx, h, tz
          );
          heights.push(0.0, 0.0, 1.0);
        }
        const geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
        geo.setAttribute('aHeight', new THREE.Float32BufferAttribute(heights, 1));
        return geo;
      }
const grassUniforms = {
        uTime: { value: 0 },
        uNightMix: { value: 0 },
        uPlayerPos: { value: new THREE.Vector3(0, 5, 25) }
      };
const grassTuftGeo = createGrassTuftGeometry();
const grassMat = new THREE.ShaderMaterial({
        uniforms: grassUniforms,
        side: THREE.DoubleSide,
        vertexShader: `
          uniform float vista; attribute float aHeight;
          uniform float uTime;
          uniform vec3 uPlayerPos;
          varying float vH;
          varying vec3 vWorldP;
          varying vec2 vAir;
          void main() {
            vH = aHeight;
            vec4 worldInst = instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
            vec3 pos = position;
            if(vista>.5 && worldInst.z>25. && worldInst.z<42. && abs(worldInst.x+clamp((32.-worldInst.z)*.33,0.,2.))<1.35){gl_Position=vec4(2.,2.,2.,1.);return;}
            float wave = sin(uTime * 2.3 + worldInst.x * 0.24 + worldInst.z * 0.19) * 0.19 * vH * vH;
            float gust = sin(uTime * 1.15 + worldInst.x * 0.075 - worldInst.z * 0.055) * 0.13 * vH * vH;
            vec2 toBlade = worldInst.xz - uPlayerPos.xz;
            float pDist = length(toBlade);
            float pushAmt = (1.0-smoothstep(0.25,1.85,pDist)) * 0.46 * vH;
            vec2 pushDir = pDist > 0.01 ? (toBlade / pDist) : vec2(1.0, 0.0);
            pos.x += wave + gust + pushDir.x * pushAmt;
            pos.z += (wave + gust) * 0.55 + pushDir.y * pushAmt;
            pos.y -= pushAmt * 0.22;
            vec4 wp = modelMatrix * instanceMatrix * vec4(pos, 1.0);
            vWorldP = wp.xyz;
            // Blades between the eye and the sun let its light through.
            vec3 away = wp.xyz - cameraPosition;
            float reach = length(away);
            float back = max(0., dot(away.xz / reach, vec2(-.287, -.958)));
            back *= back * back;
            vAir = vista * vec2(back, (.45 + .35 * back) * smoothstep(24., 120., reach));
            gl_Position = projectionMatrix * viewMatrix * wp;
          }
        `,
        fragmentShader: `
          uniform float vista; uniform float uNightMix;
          uniform vec3 uPlayerPos;
          varying float vH;
          varying vec3 vWorldP;
          varying vec2 vAir;
          void main() {
            vec3 dayBase = vec3(0.15, 0.34, 0.15);
            vec3 dayTip = mix(vec3(.51,.69,.34),vec3(.77,.81,.41),.5+.5*sin(vWorldP.x*.43+sin(vWorldP.z*.57)));
            vec3 nightBase = vec3(0.06, 0.13, 0.20);
            vec3 nightTip = vec3(0.18, 0.35, 0.42);
            vec3 base = mix(dayBase, nightBase, uNightMix);
            vec3 tip = mix(dayTip, nightTip, uNightMix);
            vec3 col = mix(base, tip, pow(vH, 0.85));
            float dLantern = length(vWorldP - uPlayerPos);
            float lanternGlow = smoothstep(8.5, 0.6, dLantern) * (0.28 + uNightMix * 0.65);
            col += vec3(.27, .19, .02) * vAir.x * vH * (1. - .8 * uNightMix);
            col = mix(col, mix(vec3(.98, .69, .52), vec3(.16, .25, .42), uNightMix), vAir.y);
            col += vec3(0.95, 0.64, 0.24) * lanternGlow * (0.35 + vH * 0.65);
            gl_FragColor = vec4(col, 1.0);
          }
        `
      });
const grassMax = 5600;
const grassInst = new THREE.InstancedMesh(grassTuftGeo, grassMat, grassMax);
let grassPlaced = 0;
for (let i = 0; i < 12000 && grassPlaced < grassMax; i++) {
        const a = Math.random() * Math.PI * 2;
        const r = 2.0 + Math.random() * 58;
        let gx, gz;
        if (i < 1800) {
          gx = (Math.random() - 0.5) * 38;
          gz = 4 + Math.random() * 28;
        } else if (i < 2600) {
          gx = 24 + (Math.random() - 0.5) * 30;
          gz = 68 + (Math.random() - 0.5) * 30;
        } else if (i < 3500) {
          gx = -76 + (Math.random() - 0.5) * 42;
          gz = 12 + (Math.random() - 0.5) * 42;
        } else {
          gx = Math.cos(a) * r;
          gz = Math.sin(a) * r;
        }
        if (getPathDistance(gx, gz) < 1.55 || underCrossing(gx,gz)) continue;
        if (Math.hypot(gx + 10.5, gz - 13.5) < 4.5) continue;
        if (Math.hypot(gx + 76, gz - 12) < 12.2) continue;
        const gy = treeGround(gx, gz);
        if (gy < 1.65 || gy > 19.5) continue;
        const norm = getTerrainNormal(gx, gz);
        if (norm.y < 0.72) continue;
        dummy.position.set(gx, gy - 0.05, gz);
        dummy.quaternion.setFromUnitVectors(upVec, norm);
        dummy.rotateY(Math.random() * Math.PI * 2);
        dummy.scale.set(0.95 + Math.random() * 0.85, 1.05 + Math.random() * 1.15, 0.95 + Math.random() * 0.85);
        dummy.updateMatrix();
        grassInst.setMatrixAt(grassPlaced, dummy.matrix);
        grassPlaced++;
      }
grassInst.count = grassPlaced;
scene.add(grassInst);
const fencePostMat = new THREE.MeshStandardMaterial({ color: 0x6b432b, roughness: 0.9 });
const ropeMat = new THREE.MeshStandardMaterial({ color: 0xd6b582, roughness: 0.85 });
function addRopeFence(points) {
        const postTops = [];
        const ropeGroup=new THREE.Group();
        scene.add(ropeGroup);
        points.forEach(([fx, fz]) => {
          const fy = treeGround(fx, fz);
          const post = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.13, 2.0, 6), fencePostMat);
          post.position.set(fx, fy + 0.1, fz);
          post.castShadow = true;
          ropeGroup.add(post);
          postTops.push(new THREE.Vector3(fx, fy + 0.88, fz));
        });
        for (let i = 0; i < postTops.length - 1; i++) {
          const a = postTops[i], b = postTops[i + 1];
          const dx=b.x-a.x,dz=b.z-a.z,len=Math.hypot(dx,dz);
          const rot=Math.atan2(-dz,dx);
          const x=(a.x+b.x)/2,z=(a.z+b.z)/2,y=(a.y+b.y)/2-.88;
          for(const t of [-.25,.25]){
            villageFixture('fence',ropeGroup,{width:len/2+.12,height:1.24,depth:.22,x:x+t*dx,z:z+t*dz,
              y:y-.12+t*(b.y-a.y),angle:rot});
          }
          colliders.push({type:'box',hx:len/2,hz:.09,rot,x,z,minY:Math.min(a.y,b.y)-1.1,maxY:Math.max(a.y,b.y)+.28});
          const segs = 5;
          let prevPt = a;
          for (let s = 1; s <= segs; s++) {
            const t = s / segs;
            const pt = a.clone().lerp(b, t);
            pt.y -= Math.sin(t * Math.PI) * 0.24;
            const segLen = prevPt.distanceTo(pt);
            const segMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, segLen + 0.03, 5), ropeMat);
            segMesh.position.copy(prevPt).lerp(pt, 0.5);
            segMesh.quaternion.setFromUnitVectors(upVec, pt.clone().sub(prevPt).normalize());
            ropeGroup.add(segMesh);
            prevPt = pt;
          }
        }
      }
addRopeFence([[6.2, 22.5], [7.8, 19.5], [9.2, 16.5]]);
addRopeFence([[-4.8, 17.5], [-6.8, 14.5], [-8.8, 11.5]]);
function addSignpost(sx, sz, rotY) {
        const sy = treeGround(sx, sz);
        const sg = new THREE.Group();
        sg.position.set(sx, sy, sz);
        sg.rotation.y = rotY;
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 2.9, 6), fencePostMat);
        pole.position.y = 0.65;
        const board1 = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.28, 0.09), fencePostMat);
        board1.position.set(0.32, 1.82, 0);
        const board2 = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.25, 0.09), fencePostMat);
        board2.position.set(-0.28, 1.44, 0);
        board2.rotation.y = 0.35;
        sg.add(pole, board1, board2);
        scene.add(sg);
        villageFixture('sign',sg,{height:2.18,y:-.09,angle:.78,pivotX:-.35,pivotZ:.30});
        colliders.push({x:sx,z:sz,r:.15,h:2.1},
          {type:'box',x:sx,z:sz,rot:rotY,hx:.75,hz:.16,minY:sy+1.04,maxY:sy+1.99});
      }
addSignpost(5.8, 11.5, -0.3);
addSignpost(14.5, -22.5, 0.5);
const lanternPosts = [],trailLanternLights = [];
// One location list for both the wooden lamps and the three night lights.
// The old trail also had five posts within 3 m of these lamps.
const lanternSpots = [
        [-3.85, 18.75,true], [3.5, 11], [7.8, -6,true], [10.8, -16], [8.5, -23.5],
        [-24.5, -8.5,true], [15.2, 15.8], [-11.5, 18.5],
        [-14.5,4], [-52,5.2]
      ];
const postMat = new THREE.MeshStandardMaterial({ color: 0x4f3526, roughness: 0.9 });
const lanternBulbMat = new THREE.MeshStandardMaterial({
        color: 0xffebb3,
        emissive: 0xffa630,
        emissiveIntensity: 0.95,
        roughness: 0.25
      });
const haloMat = new THREE.MeshBasicMaterial({
        color: 0xffcf70,
        transparent: true,
        opacity: 0.26,
        depthWrite: false,
        blending: THREE.AdditiveBlending
      });
lanternSpots.forEach(([lx, lz, lit]) => {
        const ly = treeGround(lx, lz);
        if (ly < 0.5) return;
        const lg = new THREE.Group();
        lg.position.set(lx, ly, lz);
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 3.6, 6), postMat);
        pole.position.y = 0.6;
        const arm = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.08, 0.08), postMat);
        arm.position.set(0.28, 2.32, 0);
        const bulb = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), lanternBulbMat);
        bulb.position.set(0.54, 2.08, 0);
        const halo = new THREE.Mesh(new THREE.SphereGeometry(0.62, 10, 10), haloMat);
        halo.position.copy(bulb.position);
        lg.add(pole, arm, bulb, halo);
        scene.add(lg);
        const light=lit?new THREE.PointLight(0xffb452,.95,16,1.5):null;
        if(light){
          light.position.copy(bulb.position);
          lg.add(light);
          trailLanternLights.push(light);
        }
        lanternPosts.push({ halo });
        villageFixture('lamp',lg,{height:2.95,y:-.09,angle:Math.PI,pivotX:-.24,keep:[halo,light],halo,light});
        colliders.push({x:lx,z:lz,r:.19,h:2.86});
      });
const rockGeo = new THREE.DodecahedronGeometry(1.0, 1);
const rockMat = new THREE.MeshStandardMaterial({ color: 0x7b7882, map: terrainDetailTex, bumpMap: terrainDetailTex, bumpScale: 0.08, roughness: 0.94 });
const mossCapGeo = new THREE.SphereGeometry(0.98, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.54);
const mossCapMat = new THREE.MeshStandardMaterial({ color: 0x5d8d42, map: terrainDetailTex, roughness: 0.92 });
const rockSpots = [
        [26.8, 9, 1.9], [32, 16, 1.8], [-32, 20.8, 1.8], [-36, -2, 1.9],
        [15, -33.7, 2.25], [4, -34, 2.0], [-14, -38, 2.2], [40, -6, 2.3],
        [-8, 36, 1.6], [14, 26, 1.4], [26, -26, 1.7], [-34, -24, 2.0],
        [74,22,1.25],[62,23,1.65],[59,29,2.35]
      ];
const stoneSites=[];
// Streamed pool edges reuse existing boulder textures and release their own
// instance buffers with the zone. Keep the simple rocks until the GLB arrives.
const poolStones=new Map();
function fitPoolStones(root,kind){
  const src=poolStones.get(kind);
  if(!src)return;
  const old=root.children.filter(o=>o.userData.poolStone===kind);
  if(!old.length)return;
  const mesh=new THREE.InstancedMesh(src.geometry.clone(),src.material.clone(),old.length);
  mesh.material.onBeforeCompile=stoneTone;
  mesh.castShadow=mesh.receiveShadow=true;
  mesh.name='pool-rock-'+kind;
  const tmp=new THREE.Object3D();
  old.forEach((o,i)=>{
    tmp.position.copy(o.position);
    tmp.rotation.y=i*2.4;
    tmp.scale.copy(o.userData.extent).divide(src.size);
    tmp.updateMatrix();
    mesh.setMatrixAt(i,tmp.matrix);
    root.remove(o);
    o.traverse(m=>m.geometry?.dispose());
  });
  boundFixedInstances(mesh);
  root.add(mesh);
}

const coastalBlocks=[];
function clearOfRocks(x,z){
        return coastalBlocks.every(c=>Math.hypot(x-c.x,z-c.z)>c.r+2.6);
      }
function stoneTone(shader){tuneTree(shader,'stone')}
rockSpots.forEach(([rx, rz, rs], idx) => {
        const ry = treeGround(rx, rz);
        const rg = new THREE.Group();
        // Sink boulder deeply into hillside so bottom never sticks out
        rg.position.set(rx, ry - rs * 0.22, rz);
        rg.rotation.y = idx * 1.1;
        const baseRock = new THREE.Mesh(rockGeo, rockMat);
        baseRock.scale.set(rs * 1.22, rs * 0.68, rs * 1.05);
        baseRock.receiveShadow = true;
        baseRock.castShadow = true;
        const grassCap = new THREE.Mesh(mossCapGeo, mossCapMat);
        grassCap.scale.set(rs * 1.18, rs * 0.64, rs * 1.02);
        grassCap.position.y = rs * 0.08;
        grassCap.receiveShadow = true;
        rg.add(baseRock, grassCap);
        vistaTreeOccluders.push(registerVistaOccluder(baseRock,false,0.17),registerVistaOccluder(grassCap,false,0.17));
        scene.add(rg);
        const kind='acdbbddcaabdace'[idx];
        const sea=kind==='e';
        if(sea){
          rg.position.y=1;
          baseRock.scale.set(1.85,4,1.85);
          grassCap.visible=false;
        }
        const wall={x:rx,z:rz,r:rs*.85,minY:ry-2,maxY:sea?5:ry+.56*rs};
        colliders.push(wall);
        if(idx>=12)coastalBlocks.push(wall);
        stoneSites.push({kind,rg,baseRock,grassCap,wall,rs});
      });
if(THREE.GLTFLoader)for(const kind of 'abcde'){
        loadGlbSmart(new THREE.GLTFLoader(),'rock-'+kind+'.glb',asset=>{
          let src;
          asset.scene.updateMatrixWorld(true);
          asset.scene.traverse(o=>{if(o.isMesh)src=o});
          if(!src || !src.material.map)return;
          const geo=src.geometry.clone().applyMatrix4(src.matrixWorld);
          geo.computeBoundingBox();
          const box=geo.boundingBox,mid=box.getCenter(new THREE.Vector3());
          geo.translate(-mid.x,-box.min.y,-mid.z);
          const p=geo.attributes.position;
          let radius=0;
          for(let i=0;i<p.count;i++)radius=Math.max(radius,Math.hypot(p.getX(i),p.getZ(i)));
          const h=box.max.y-box.min.y;
          if(!(radius>0 && h>0))return;
          if(kind==='d'||kind==='a'){
            const size=box.getSize(new THREE.Vector3());
            const geometry=geo.clone().translate(0,-h/2,0);
            const material=src.material.clone();
            material.roughness=1;material.metalness=0;
            if(kind==='a')material.color.setHex(0x797b87);
            poolStones.set(kind,{geometry,material,size});
            if(kind==='d')fitPoolStones(poolEdge,kind);
            else for(const zone of detailZones)if(zone.root)fitPoolStones(zone.root,kind);
          }
          for(const site of stoneSites){
            if(site.kind!==kind)continue;
            const {rg,baseRock,grassCap,wall,rs}=site;
            const sea=kind==='e',scale=wall.r/radius;
            const ground=treeGround(wall.x,wall.z);
            const height=sea?9:Math.min(h*scale,rs*(kind==='b'?1.23:1.0));
            rg.position.y=sea?-4.2:ground-height*.32;
            wall.maxY=rg.position.y+height;
            wall.minY=Math.min(wall.minY,rg.position.y);
            baseRock.geometry=geo;
            baseRock.scale.set(scale,height/h,scale);
            const mat=baseRock.material;
            mat.map=src.material.map;mat.bumpMap=null;mat.color.set(0xffffff);
            mat.roughness=1;mat.onBeforeCompile=stoneTone;mat.needsUpdate=true;
            rg.remove(grassCap);
            for(const list of [vistaOccluders,vistaTreeOccluders]){
              const k=list.indexOf(grassCap);if(k>=0)list.splice(k,1);
            }
            grassCap.material.dispose();
            rg.updateMatrixWorld(true);batchFar('rock'+kind,baseRock);
          }
        },undefined,()=>console.warn('Using fallback rock',kind));
      }
