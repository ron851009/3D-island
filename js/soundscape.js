'use strict';
// Original mono field sounds. All cues share one decoded buffer. The clock
// below is AudioContext time, independent of display rate and game RNG.
const ISLAND_CUES={
  sand:[0.16,0.253],
  grass:[0.488,0.223],
  board:[0.786,0.272],
  room:[1.133,0.241],
  stone:[1.449,0.213],
  wet:[1.737,0.308],
  pool:[2.12,1.04],
  oar:[3.235,0.772],
  pour:[4.082,0.918],
  foam:[5.075,1.92],
  leaves:[7.07,1.55],
  insect:[8.695,0.782],
  gull:[9.552,0.82],
  embers:[10.447,0.687],
  door:[11.209,0.404],
  sizzle:[11.688,0.969],
  dish:[12.732,0.538],
  chop:[13.345,0.399],
  paw:[13.819,0.15],
  pant:[14.044,0.665],
  bark:[14.784,0.606],
  rail:[15.465,0.55],
  whistle:[16.09,1.157],
  wheel:[17.322,0.676],
  creak:[18.073,0.69],
  burner:[18.838,1.222]
};
// Only playback routing changes. Preserve cue gains, pitch and voice limits.
const footCues=new Set(['sand','grass','board','room','stone','wet','paw']);
const weatherCues=new Set(['foam','leaves','insect','gull','pool','embers']);
class IslandSoundscape {
  constructor(owner){
    this.audio=owner;
    this.ctx=owner.ctx;
    this.clips=ISLAND_CUES;
    this.voices=new Set();
    this.gates=Object.create(null);
    this.seed=0x534541;
    this.nextMix=0;
    this.nextSurvey=0;
    this.x=this.z=Infinity;
    this.doors=new Map();
    this.sea=0;this.grove=0;this.room=false;
    this.data=null;this.shift=0;this.loading=false;
    this.retries=0;this.due=this.ctx.currentTime+.85;
    this.lastDog='';this.stopped=false;
  }
  random(){
    this.seed=(Math.imul(this.seed,1664525)+1013904223)>>>0;
    return this.seed/4294967296
  }
  // Wait for gameplay. Neither loading the title nor keeping it muted
  // requests effects. Failure leaves the oscillator instruments in place.
  async load(){
    if(this.loading||this.data||this.retries>=2)return;
    this.loading=true;
    try{
      const response=await fetch('./island-sounds.mp3?v=e29efbb1f27f');
      if(!response.ok)throw Error('sound bank unavailable');
      const bytes=await response.arrayBuffer();
      const buffer=await new Promise((resolve,reject)=>this.ctx.decodeAudioData(bytes,resolve,reject));
      if(buffer.numberOfChannels!==1||buffer.duration<20.06||buffer.duration>20.5)throw Error('sound bank truncated');
      // A 3 ms sync marker, before the first playable region, accounts for
      // browsers that retain the MP3 priming samples. Never route it to output.
      const pcm=buffer.getChannelData(0),sr=buffer.sampleRate;
      let i=0;
      while(i<.14*sr && Math.abs(pcm[i])<.17)i++;
      if(i<.14*sr)this.shift=i/sr-.04;
      this.data=buffer
    }catch(e){
      this.retries++;this.due=this.ctx.currentTime+30;
      if(this.retries===1)console.warn('Using base island sounds',e)
    }finally{this.loading=false}
  }
  stop(){
    this.nextMix=this.nextSurvey=0;
    this.x=this.z=Infinity;this.doors.clear();this.lastDog='';
    for(const v of this.voices){
      v.node.onended=null;
      try{v.node.stop()}catch{}
      this.release(v)
    }
  }
  release(v){
    this.voices.delete(v);
    v.node.disconnect();v.gain.disconnect();v.pan?.disconnect()
  }
  one(key,amount,balance=0,rate=1,stepBus=this.audio.stepsGain){
    if(!this.data||!this.audio.audible()||amount<.002||this.voices.size>=6)return false;
    const a=this.audio,group=footCues.has(key)?'steps':weatherCues.has(key)?'ambience':'effects';
    if(!a.levels[group])return false;
    const output=group==='steps'?stepBus:group==='ambience'?a.ambientCues:a.sfxGain;
    const ctx=this.ctx,now=ctx.currentTime,[start,duration]=this.clips[key];
    const node=ctx.createBufferSource(),gain=ctx.createGain();
    const pan=Math.abs(balance)>.04&&ctx.createStereoPanner?ctx.createStereoPanner():null;
    node.buffer=this.data;
    node.playbackRate.value=rate;
    gain.gain.value=amount;
    node.connect(gain);
    if(pan){
      pan.pan.value=balance;
      gain.connect(pan);pan.connect(output)
    }else gain.connect(output);
    const v={node,gain,pan};
    this.voices.add(v);
    node.onended=()=>this.release(v);
    node.start(now,start+this.shift);
    node.stop(now+duration/rate);
    return true
  }
  // Four nearby events at most, reserving two slots for player feedback.
  // Each event is short. Only test its range when due.
  nearby(key,x,y,z,range,level,wait,spread,channel=key,rate=1){
    const now=this.ctx.currentTime;
    if(!this.data||this.voices.size>=4||now<this.gates[channel])return false;
    const p=state.pos,dx=x-p.x,dy=y-p.y,dz=z-p.z,r2=dx*dx+dy*dy+dz*dz;
    if(r2>=range*range)return false;
    const fall=1-Math.sqrt(r2)/range;
    const side=(dx*Math.cos(state.camYaw)-dz*Math.sin(state.camYaw))/Math.sqrt(2+r2);
    const vol=level*fall*fall*(3-2*fall);
    if(!this.one(key,vol,side*.58,rate*(.95+.10*this.random())))return false;
    this.gates[channel]=now+wait+this.random()*spread;
    return true
  }
  survey(now){
    const {x,y,z}=state.pos;
    // Probe the same terrain triangles seen at the waterline, not an
    // altitude-only approximation. No scene traversal or collision rays.
    let sea=0,trees=0;
    if(y<21){
      for(const radius of [0,3,8,15,24]){
        const n=radius?8:1;
        for(let j=0;j<n;j++){
          const a=j*Math.PI*.25;
          if(treeGround(x+radius*Math.cos(a),z+radius*Math.sin(a))<=WATER_LEVEL+.02){
            sea=1-radius/29;break
          }
        }
        if(sea)break
      }
      sea*=Math.max(0,1-Math.max(0,y-2)/20)
    }
    for(const t of pineSites){
      const dx=x-t.tx,dz=z-t.tz;
      if(dx*dx+dz*dz>22*22||Math.abs(t.ty-y)>9)continue;
      trees+=Math.max(0,1-(dx*dx+dz*dz)/484);
      if(trees>=3.25)break
    }
    this.grove=Math.min(1,trees/3.25);
    this.sea=sea;
    this.nextSurvey=now+.38
  }
  surface(p){
    const {x,y,z}=p,u=x-Villa.X,v=z-Villa.Z;
    if(Villa.inside(u,v)&&y>Villa.Y-.75&&y<Villa.U+2.85)return 'room';
    if(Villa.balcony(u,v,y))return 'board';
    if(u>=.56&&u<=3.38&&v<=-30.4&&v>=-37.38&&Math.abs(y-.8)<.46)return 'board';
    if((u>=.73&&u<=3.21&&v< -20&&v> -30.4)||
       (Math.abs(u)<2.08&&((v>5.6&&v<9)||(v< -5.6&&v> -10.81)))||
       (u>=-11.05&&u<=1.08&&v< -9.6&&v>=-27&&y>5.7))return 'stone';
    const h=harborPier,dx=x-h.x,dz=z-h.z,c=Math.cos(h.yaw),s=Math.sin(h.yaw);
    if(Math.abs(dx*c-dz*s)<=h.halfWidth+.04&&Math.abs(dx*s+dz*c)<=h.halfLength+.04&&Math.abs(y-h.top)<.55)return 'board';
    if((Math.abs(x-teaDeck.x)<=teaDeck.half&&Math.abs(z-teaDeck.z)<=teaDeck.half)||
       (Math.abs(x-springDeck.x)<2.35&&Math.abs(z-springDeck.z)<2.12))return 'board';
    for(const b of crossings){
      const dx=x-b.ax,dz=z-b.az,t=(dx*b.sin+dz*b.cos)/b.length;
      if(t<0||t>1||Math.abs(dx*b.cos-dz*b.sin)>b.halfAt(t*b.length)+.06||Math.abs(y-b.top(t))>.55)continue;
      return b.file==='harbor-arch.glb'?'stone':'board'
    }
    if(y<1.6)return 'sand';
    if(x>72&&x<155&&z< -73&&z> -119&&WishPaths.paved(x,z))return 'stone';
    return y>27||getPathDistance(x,z)<1.32?'stone':'grass'
  }
  step(wet){
    if(!this.data)return false;
    const material=wet?'wet':this.surface(state.pos);
    this.left=!this.left;
    this.one(material,(wet ? .117 : .091)*.60,this.left?-.055:.055,.928+.144*this.random(),this.audio.playerStepsGain);
    return true
  }
  gull(){
    if(this.room||state.weatherMode==='rain'||this.sea<.16)return true;
    if(!this.data)return false;
    const now=this.ctx.currentTime;
    if(this.voices.size<4&&!(now<this.gates.gull)){
      this.one('gull',(.022+.034*this.sea)*(1-state.currentSkyMix),this.random()-.5,.89+.19*this.random());
      this.gates.gull=now+12
    }
    return true
  }
  cook(){
    if(this.ctx.currentTime<this.gates.cook)return;
    this.gates.cook=this.ctx.currentTime+.9;
    this.one('sizzle',.099,.12,.92+.14*this.random())
  }
  villa(y,z,inside){
    const {X,Y,Z}=Villa,p=state.pos;
    const upstairs=y>Villa.U-.45;
    if(VillaLife.diary.fire && !upstairs){
      this.nearby('embers',X-6.23,Y+.35,Z+3.04,10,inside ? .112 :.027,.6,1.45)
    }
    if(!inside)this.nearby('pool',X-5.12,5.98,Z+Math.max(-26.55,Math.min(-12.6,z)),9,.076,1.04,1.57);
    for(const d of VillaLife.art.doors){
      if(d.s<0)continue;
      const old=this.doors.get(d.key),open=d.v>.26;
      this.doors.set(d.key,open);
      if(old!==undefined && old!==open){
        this.nearby('door',X+d.x,d.y,Z+d.z,8,open ? .125 :.092,.57,.14,'door',open?1.08:.85)
      }
    }
    for(const a of islandFamily.actors){
      if(!a.mesh.visible)continue;
      const b=a.mesh.position,dx=b.x-p.x,dy=b.y-p.y,dz=b.z-p.z;
      const sameRoom=inside===Villa.inside(b.x-X,b.z-Z);
      const g=sameRoom?1:.22;
      if(a.id==='pup')continue;
      if(dx*dx+dz*dz>144||Math.abs(dy)>2.3)continue;
      if(a.job==='stir'){
        this.nearby('sizzle',b.x,b.y,b.z,8,.065*g,1.1,1.7);
        this.nearby('chop',b.x,b.y,b.z,8,.064*g,2,3)
      }else if(a.job==='wash'||a.mode==='water'){
        this.nearby('pour',b.x,b.y,b.z,8,.077*g,1.4,1.9)
      }else if(a.mode==='eat'||VillaLife.serving){
        this.nearby('dish',b.x,b.y,b.z,8,.066*g,1.28,2.5)
      }else if(a.mode==='walk'||a.mode==='run'){
        this.nearby(this.surface(b),b.x,b.y,b.z,5,.042*g*.78,.41,.15,'family')
      }
    }
  }
  dog(inside){
    const dog=islandFamily.members.pup;
    if(!dog||!dog.mesh.visible){this.lastDog='';return}
    const {x,y,z}=dog.mesh.position,mode=dog.mode;
    const g=(inside===Villa.inside(x-Villa.X,z-Villa.Z)?1:.20);
    if(mode==='run'||mode==='walk'){
      this.nearby('paw',x,y,z,6,.088*g*.78,mode==='run' ? .14 :.25,.044)
    }
    if((mode==='play'&&this.lastDog!=='play')||(dog.job==='welcome'&&this.lastDog!=='welcome')){
      this.nearby('bark',x,y,z,10,.107*g,10,5)
    }else if(mode==='run'||mode==='sniff'||mode==='play'||mode==='idle'){
      this.nearby('pant',x,y,z,4.45,.067*g,2.3,2.75)
    }
    this.lastDog=dog.job==='welcome'?'welcome':mode
  }
  travel(){
    const train=window.__trainState,p=state.pos;
    if(train){
      const e=train.engine.position,v=train.speed;
      if(v>0.22)this.nearby('rail',e.x,e.y,e.z,36,.11,.87-Math.min(.46,v*.046),.075,'rail',.90+Math.min(.23,v*.022));
      if(this.stopped&&v>.22)this.nearby('whistle',e.x,e.y,e.z,49,.055,26,8);
      if(train.wait>0)this.stopped=true;
      else if(v>.22)this.stopped=false
    }
    const cart=StarRides.active;
    if(cart?.ride.id==='coaster'&&cart.speed>.4){
      const speed=cart.speed/14.4;
      this.nearby('rail',p.x,p.y,p.z,8,.031+.042*speed,.74-.38*speed,.038,'coast-rail',.89+.48*speed);
    }
    this.nearby('wheel',ferrisX,ferrisY+5,ferrisZ,22,.083,1.47,1.84);
    if(state.balloonRiding){
      this.nearby('burner',p.x,p.y+2,p.z,8,.098,2.94,3.6)
    }
    if(state.sailing){
      const v=Math.abs(boatState.speed);
      if(VillaLife.rowing&&v>.23)this.nearby('oar',p.x,p.y,p.z,7,.113,.87,.14);
      else if(!VillaLife.rowing&&v>.4)this.nearby('foam',p.x,p.y,p.z,7,.075,1.8,.5);
      this.nearby('creak',p.x,p.y,p.z,6,.069,2.85,3.18)
    }
  }
  mix(time,glideSpeed,altitude,rain){
    const now=this.ctx.currentTime;
    if(now<this.nextMix)return;
    this.nextMix=now+.095;
    if(!this.data && !this.loading && now>=this.due && this.retries<2)this.load();
    const p=state.pos,{x,y,z}=p,u=x-Villa.X,v=z-Villa.Z;
    const moved=(this.x-x)**2+(this.z-z)**2;
    if(moved>144&&Number.isFinite(this.x)){
      this.doors.clear();
      for(const a of this.voices)a.gain.gain.setTargetAtTime(0,now,.028)
    }
    this.x=x;this.z=z;
    const inside=state.inHouse&&Villa.inside(u,v);
    this.room=inside;
    if(now>=this.nextSurvey||moved>9)this.survey(now);
    const sea=this.sea,night=state.currentSkyMix,wood=this.grove;
    const swell=.64+.27*Math.sin(time*.74)+.09*Math.sin(time*1.37+.41);
    const a=this.audio;
    a.waveGain.gain.setTargetAtTime((.006+sea*.157)*swell*(inside ? .115 :1),now,.29);
    a.windGain.gain.setTargetAtTime((.012+Math.min(.18,glideSpeed*.012+Math.max(0,altitude-8)*.004)+wood*.012)*(inside ? .14 :1),now,.18);
    a.windFilter.frequency.setTargetAtTime(inside?310:420+glideSpeed*38,now,.15);
    a.rainGain.gain.setTargetAtTime(rain?(inside ? .042 :.095):.0001,now,.59);
    a.rainFilter.frequency.setTargetAtTime(inside?590:1150,now,.27);
    if(!this.data)return;
    if(u*u+v*v<39*39)this.villa(y,v,inside);
    this.dog(inside);
    if(inside)return;
    this.travel();
    if(!state.inWater&&!state.sailing&&sea>.24){
      this.nearby('foam',x,y,z,6,sea*(rain ? .061 :.082),2.3,3.8)
    }
    if(wood>.18){
      this.nearby('leaves',x,y,z,6,wood*.058,1.56,2.57);
      if(night>.5&&!rain)this.nearby('insect',x,y,z,6,wood*night*.028,2.9,5.7)
    }
    if(campfireFlame?.parent)this.nearby('embers',19,campfireFlame.parent.position.y,57,10,.114,.75,1.64);
    this.nearby('pool',cascadePool.x,cascadePool.y,cascadePool.z,11,.11,1.17,1.53)
  }
}
