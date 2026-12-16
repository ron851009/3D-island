'use strict';
// The seated sculpture has no separate hind paws. Keep its face, ears and
// ruff, and loft the standing silhouette in the same coat atlas. One draw per
// fox, with geometry and material shared but joint transforms per animal.
const islandFoxArt = new WeakMap();
function createIslandFoxRig(source) {
  const {sin,cos,hypot,atan2,PI} = Math;
  const {clamp,smoothstep:ss} = THREE.MathUtils;
  // Centre the longer standing silhouette inside the old 0.8m footprint.
  const centre=.086;
  const brushZ=z=>-.263+.878*(z+.263);
  const bones = [], bind = [];
  function joint(name,parent,x,y,z) {
    const bone = new THREE.Bone();
    const id = bones.length;
    bone.name = name;
    bone.position.set(x,y,z+centre);
    bind.push(bone.position.clone());
    if(parent!==null){
      bone.position.sub(bind[parent]);
      bones[parent].add(bone);
    }
    bones.push(bone);
    return id;
  }
  const body=joint('Spine',null,0,.422,0);
  const neck=joint('Neck',body,0,.47,.205);
  const head=joint('Head',neck,0,.663,.274);
  const ears=[-1,1].map((side,i)=>joint('Ear.'+(i?'L':'R'),head,side*.132,.875,.287));
  const tail=[];
  for(const [y,z] of [[.46,-.263],[.38,-.424],[.32,-.580],[.334,-.727]]) {
    tail.push(joint('Brush.'+tail.length,tail.length?tail[tail.length-1]:body,0,y,brushZ(z)));
  }
  const legs=[];
  for(const front of [true,false])for(const side of [-1,1]){
    const prefix=(front?'Front':'Hind')+(side>0?'.L':'.R');
    const x=side*(front ? .089 : .097);
    const rest=front
      ? [[.428,.207],[.282,.164],[.127,.215],[.043,.213]]
      : [[.432,-.215],[.271,-.153],[.147,-.254],[.043,-.224]];
    const joints=[], lengths=[], angles=[];
    for(let i=0;i<4;i++){
      const [y,z]=rest[i];
      const id=joint(prefix+['.upper','.middle',front?'.carpus':'.hock','.paw'][i],i?joints[i-1]:body,x,y,z);
      joints.push(id);
      if(i){
        const dy=rest[i-1][0]-y,dz=z-rest[i-1][1];
        lengths.push(hypot(dy,dz));
        angles.push(atan2(dz,dy));
      }
    }
    legs.push({front,side,x,rest,joints,lengths,angles,
      axis:atan2(rest[3][1]-rest[0][1],rest[0][0]-rest[3][0])});
  }
  let art=islandFoxArt.get(source.geometry);
  if(!art){
    const pos=[],uv=[],ix=[],idx=[],w=[];
    function vertex(x,y,z,u,v,b0,b1=b0,f=0){
      pos.push(x,y,z+centre);
      uv.push(u/1024,v/1024);
      idx.push(b0,b1,0,0);
      w.push(1-f,f,0,0);
    }
    const src=source.geometry, p=src.attributes.position, t=src.attributes.uv;
    const map=new Int32Array(p.count).fill(-1);
    const indices=src.index;
    for(let i=0;i<indices.count;i+=3){
      const a=indices.getX(i),b=indices.getX(i+1),c=indices.getX(i+2);
      if(Math.min(p.getY(a),p.getY(b),p.getY(c))<-.38)continue;
      map[a]=map[b]=map[c]=0;
      ix.push(a,b,c);
    }
    for(let i=0;i<p.count;i++){
      if(map[i]<0)continue;
      const y=p.getY(i);
      const x=p.getX(i)+.283,z=p.getZ(i);
      // Draw the cut edge inside the closed shoulder volume. Keep the white
      // front of the ruff longer than the fur over the shoulder blades.
      const bib=ss(z,.1,.32);
      const tuck=ss(-y,.025+.205*bib,.208+.158*bib);
      const sx=.56*(x-.045*ss(.09-y,0,.35))*(1-.86*tuck);
      const sy=.55+.56*y-.067*ss(-y,.05,.311)*bib, sz=.226+.56*z*(1-.84*tuck)*(1-.39*ss(-z,.16,.39));
      const ear=ss(Math.abs(x),.12,.221)*ss(y,.558,.73);
      map[i]=pos.length/3;
      const joints=ear>0?[head,ears[+(x>0)],ear]:
        y>.085?[neck,head,ss(y,.085,.257)]:[body,neck,ss(y,-.205,.061)];
      vertex(sx,sy,sz,t.getX(i)*1024,t.getY(i)*1024,...joints);
    }
    for(let i=0;i<ix.length;i++)ix[i]=map[ix[i]];

    // Cross sections follow each limb from shoulder to toes, or the dorsal
    // line towards the tail. Narrow strips sample warm, cream and sock fur.
    function loft(rings,n,point,reverse=false) {
      const winding=ix.length;
      const first=pos.length/3;
      for(let j=0;j<rings.length;j++){
        for(let k=0;k<n;k++){
          const a=2*PI*k/n;
          point(rings[j],cos(a),sin(a),a,j);
          if(j){
            const i=first+(j-1)*n+k,q=first+(j-1)*n+(k+1)%n;
            ix.push(i,i+n,q,q,i+n,q+n);
          }
        }
      }
      const end=first+(rings.length-1)*n;
      for(let k=1;k<n-1;k++)ix.push(first,first+k,first+k+1,end,end+k+1,end+k);
      if(reverse)for(let i=winding;i<ix.length;i+=3){
        const t=ix[i]; ix[i]=ix[i+1];ix[i+1]=t;
      }
    }
    loft([
      [.361,.45,.014,.022],[.343,.437,.073,.091],[.301,.434,.120,.143],
      [.245,.433,.159,.167],[.17,.43,.166,.177],[.094,.425,.153,.175],
      [.02,.42,.142,.157],[-.063,.425,.133,.142],[-.128,.435,.137,.14],
      [-.201,.436,.149,.143],[-.253,.428,.146,.14],[-.304,.422,.124,.121],
      [-.343,.421,.084,.088],[-.37,.417,.038,.045],[-.377,.415,.011,.016]
    ],24,([z,y,rx,ry],c,s,a)=>{
      const belly=ss(-s,.53+.046*sin(34*z),.88);
      vertex(c*rx,y+s*ry,z,386+17*s+(.355-z)*36+84*belly+83*ss(z,.27,.364)*(1-belly),493+7*c+3*sin(3*a+z*4),body);
    });
    loft([
      [-.255,.46,.035],[-.333,.431,.071],[-.392,.398,.093],[-.444,.366,.102],
      [-.494,.343,.11],[-.54,.326,.118],[-.577,.318,.124],[-.614,.314,.129],
      [-.646,.315,.13],[-.675,.321,.128],[-.698,.325,.125],[-.712,.327,.123],
      [-.726,.331,.12],[-.741,.335,.115],[-.759,.341,.108],[-.791,.355,.092],
      [-.815,.369,.076],[-.843,.39,.055],[-.868,.412,.036],[-.888,.432,.017],
      [-.905,.448,.002]
    ],28,([z,y,r],c,s,a)=>{
      const tufts=sin(11*a+5*z)+.6*sin(7*a-12*z);
      const length=-z+.021*tufts;
      const tip=ss(length,.634,.854);
      const i=z>-.424?0:z>-.58?1:2;
      const f=ss(-brushZ(z),centre-bind[tail[i]].z,centre-bind[tail[i+1]].z);
      const radius=r*(1+.021*tufts);
      vertex(c*radius,y+s*radius,brushZ(z+.014*tufts*tip*ss(r,0,.058)),
        368+65*ss(length,.24,.695)+55*ss(length,.691,.745),494+7*s+3*sin(5*a),tail[i],tail[i+1],f);
    });
    for(const l of legs) {
      const rings=l.front?[
        [.514,.192,.025,.045],[.485,.194,.059,.071],[.465,.198,.076,.079],[.424,.199,.089,.088],
        [.372,.184,.081,.075],[.32,.168,.062,.059],[.283,.164,.046,.047],
        [.248,.175,.042,.044],[.218,.188,.037,.041],[.178,.201,.033,.036],
        [.146,.211,.03,.034],[.126,.215,.029,.029],[.098,.212,.028,.028],
        [.069,.211,.03,.031],[.055,.218,.034,.039]
      ]:[
        [.528,-.213,.028,.042],[.494,-.217,.047,.07],[.47,-.219,.063,.094],[.438,-.216,.072,.102],
        [.392,-.198,.077,.107],[.342,-.17,.078,.097],[.293,-.151,.069,.074],
        [.268,-.149,.058,.064],[.229,-.178,.047,.068],[.198,-.213,.04,.057],
        [.174,-.238,.036,.045],[.149,-.255,.032,.036],[.122,-.246,.029,.033],
        [.092,-.236,.027,.029],[.069,-.228,.03,.031],[.055,-.223,.034,.036]
      ];
      const ankle=l.rest[3][1];
      rings.push([.047,ankle+.016,.041,.049],[.038,ankle+.025,.046,.061],
        [.025,ankle+.03,.049,.064],[.013,ankle+.03,.046,.061],
        [.003,ankle+.028,.038,.051],[0,ankle+.028,.025,.031]);
      loft(rings,14,([y,z,rx,rz],c,s,a)=>{
        const j=y>.210?1:y>.086?2:3;
        const f=ss(l.rest[j][0]-y,j===3?-.028:-.059,j===3 ? .008 : .047);
        const sock=ss(.234-y+.016*sin(5*a),0,.11);
        const toe=y<.041&&s>.4 ? .006*cos(13*a) : 0;
        vertex(l.x+c*rx,y,z+s*rz+toe,20+34*ss(.49-y,.025,.35)+78*sock,295+6*c+2*sin(3*a),l.joints[j-1],l.joints[j],f);
      },true);
    }
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    geo.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(idx,4));
    geo.setAttribute('skinWeight',new THREE.Float32BufferAttribute(w,4));
    geo.setIndex(ix);
    geo.computeVertexNormals();
    // Copy the original smooth normals across duplicated UV seams.
    const ns=src.attributes.normal;
    if(ns)for(let i=0;i<p.count;i++)if(map[i]>=0&&p.getY(i)>-.035){
      geo.attributes.normal.setXYZ(map[i],ns.getX(i),ns.getY(i),ns.getZ(i));
    }
    geo.computeBoundingBox();
    geo.computeBoundingSphere();
    geo.boundingSphere.radius+=.39;
    const mat=source.material.clone();
    mat.onBeforeCompile=source.material.onBeforeCompile;
    mat.skinning=true;
    mat.morphTargets=mat.morphNormals=false;
    mat.normalMap=mat.roughnessMap=mat.metalnessMap=null;
    mat.roughness=1;
    mat.metalness=0;
    art={geo,mat};
    islandFoxArt.set(src,art);
  }
  const mesh=new THREE.SkinnedMesh(art.geo,art.mat);
  mesh.name='IslandFox';
  mesh.add(bones[body]);
  mesh.castShadow=source.castShadow;
  mesh.receiveShadow=source.receiveShadow;
  mesh.bind(new THREE.Skeleton(bones));
  const spine=bones[body];
  let cycle=.27, gait=0, trot=0, affection=0, sniff=0;
  function update({time,dt,speed,travel,graze=0,happy=0,ground,yaw=0,x=0,z=0,phase=0,scale=1}){
    dt=clamp(dt,0,.25);
    const t=time+phase;
    const ease=1-Math.exp(-dt*15);
    const v=speed/scale;
    gait+=(ss(v,.035,.48)-gait)*ease;
    trot+=(ss(v,1.1,3.5)-trot)*ease;
    affection+=(happy-affection)*(1-Math.exp(-dt*7));
    const sx=sin(yaw),cz=cos(yaw);
    const base=ground?ground(x,z):0;
    x+=centre*scale*sx;
    z+=centre*scale*cz;
    const step=.24*scale;
    const rise=ground?(ground(x+step*sx,z+step*cz)-ground(x-step*sx,z-step*cz))/(step*2):0;
    const slope=clamp(-Math.atan(rise),-.63,.63);
    sniff+=(graze*(1-gait)*(1-affection)*(1-ss(slope,.035,.51))-sniff)*(1-Math.exp(-dt*5));
    const cross=ground?(ground(x+step*cz,z-step*sx)-ground(x-step*cz,z+step*sx))/(step*2):0;
    // The paw pivots above its pad. Correct its height along the slope
    // normal and allow for the width of the pad on a cross slope.
    const pawPitch=clamp(-Math.atan(rise),-.74,.74);
    const pad=.043*(1/cos(pawPitch)-1)+.029*Math.min(.77,Math.abs(cross));
    const incline=ss(Math.abs(rise),.27,.86);
    const stride=(.63+.34*trot)*cos(slope)*(1-.19*incline);
    cycle=(cycle+Math.min(travel/scale/stride,dt*4.45))%1;
    const spin=2*PI*cycle,stance=.588-.205*trot;
    const tilt=slope+.028*gait*sin(2*spin+.7)+.085*sniff;
    spine.rotation.x=tilt;
    spine.position.y=.422+clamp(centre*rise,-.075,.075)+.005*sin(t*3.4)-.022*sniff-.022*Math.abs(slope)-.021*incline+
      gait*((.01+.012*trot)*cos(2*spin-.55)-.014);
    const st=sin(tilt),ct=cos(tilt);
    for(const l of legs){
      const ph=(cycle+(l.side<0 ? .5 : 0)+(l.front ? .728-.228*trot : 0))%1;
      const foot=clamp((ph-stance)/(1-stance),0,1);
      const swing=sin(PI*foot)**2*gait;
      // When the front paw lifts, let the hind paw take its footprint.
      // Limit only the inner end of the arc to stop the toes crossing.
      const sign=l.front?1:-1;
      const extension=sign*gait*stride*(stance*.5-ph+foot*foot*(3-2*foot));
      const limit=.144-.051*incline;
      const reach=sign*(extension<-limit?-limit+.016*Math.tanh((extension+limit)/.016):extension)+sign*gait*.015;
      const target=l.rest[3][1]*cos(slope)+reach;
      const floor=ground?clamp((ground(x+scale*(l.x*cz+target*sx),z+scale*(target*cz-l.x*sx))-base)/scale+pad,-.50,.50):0;
      const [h,k,m,paw]=l.joints;
      const [a,b,c]=l.lengths, [A,B,C]=l.angles;
      const dy=spine.position.y+ct*(l.rest[0][0]-.422)-st*l.rest[0][1]-(floor+.043+swing*(.065+.024*trot));
      const dz=target-st*(l.rest[0][0]-.422)-ct*l.rest[0][1];
      // Shoulder or hip glide absorbs large ground steps without stretching shins.
      const fold=clamp(l.rest[0][0]-.043-hypot(dy,dz),0,.2);
      const u=A+atan2(dz,dy)-l.axis-sign*fold*3.05;
      const q=dz-a*sin(u),r=dy-a*cos(u);
      const shift=Math.min(0,Math.sqrt(Math.max(.0001,(b+c-.00015)**2-q*q))-r);
      const d=hypot(r+shift,q);
      const mid=atan2(q,r+shift)+sign*Math.acos(clamp((d*d+b*b-c*c)/(2*b*Math.max(.0001,d)),-1,1));
      const end=atan2(q-b*sin(mid),r+shift-b*cos(mid));
      bones[h].position.y=l.rest[0][0]-.422+ct*shift;
      bones[h].position.z=l.rest[0][1]-st*shift;
      bones[h].rotation.x=A-u-tilt;
      bones[k].rotation.x=B-mid-(A-u);
      bones[m].rotation.x=C-end-(B-mid);
      bones[paw].rotation.x=swing*(.43+.28*cos(PI*foot))-(C-end)+pawPitch;
    }
    const look=1-.78*gait;
    bones[neck].rotation.x=.405*sniff+.038*sin(t*2.1)+.024*gait*sin(2*spin-.35)-.085*affection;
    bones[head].rotation.x=.285*sniff-.18*affection+.05*affection*sin(6.2*t)-.62*slope;
    bones[head].rotation.y=look*.24*sin(1.6*t)+.042*sin(spin)*gait;
    bones[head].rotation.z=.06*look*sin(t*1.4)+affection*.223*sin(4.5*t);
    for(let i=0;i<2;i++){
      const ear=bones[ears[i]];
      const flick=Math.max(0,cos(2.7*t+i*1.56))**15;
      ear.rotation.z=(i?1:-1)*(.025*sin(3.4*t+i)-.165*flick-.14*affection);
      ear.rotation.x=-.17*gait-.22*affection;
    }
    for(let i=0;i<4;i++){
      const bone=bones[tail[i]];
      bone.rotation.y=(.123+.044*gait+.18*affection)*sin(4.38*t-.62*i+.33*sin(2*t))+.06;
      bone.rotation.x=(i===0 ? .19+.21*ss(-rise,.49,.95)+.09*ss(Math.abs(cross),.3,.85):.045)+.045*cos(3*t-.57*i)+.093*affection-.053*gait;
    }
  }
  return {mesh,update,grounded:true};
}
