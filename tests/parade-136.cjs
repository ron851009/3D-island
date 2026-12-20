'use strict';
const assert=require('node:assert/strict');
const {run,sandbox,root}=require('./parade-fixture.cjs')('parade-lights');
const log=[],a=sandbox.audio={on:true,levels:{effects:100},audible(){return a.on},_playTone(hz,seconds,type,gain){log.push(hz);assert(seconds<1&&type==='sine'&&gain<.04)}};
const fx=run('ParadeLights').build(root),g=fx.mesh.geometry,attr=g.attributes.position;
assert(!fx.mesh.visible&&g.drawRange.count===0&&root.children.length===1);
let highest=0,peak=0;
for(const hz of [15,30,60,120]){
  a.levels.effects=hz===15?0:100;a.on=hz!==30;log.length=0;
  fx.start();assert(fx.mesh.visible&&!fx.tap(30.9));
  let taps=0;
  for(let j=0;j<hz*46;j++){
    const t=j/hz;
    if(fx.tap(t)){assert(!fx.tap(t));taps++}
    fx.pose({t,replyAt:-1},1/hz);
    assert(g.attributes.position===attr&&g.drawRange.count<g.index.count);
    peak=Math.max(peak,g.drawRange.count/6);
    if(j%4===0){
      for(let k=0;k<g.drawRange.count/6*4;k++){
        const x=attr.getX(k),y=attr.getY(k),z=attr.getZ(k);
        assert(Math.abs(x)<13&&y<22&&y> -1&&z< -13&&z> -46);
        highest=Math.max(highest,y);
      }
    }
  }
  assert.equal(taps,7);
  assert.equal(log.length,hz<60?0:60);
  fx.stop();assert(!fx.mesh.visible&&g.drawRange.count===0);
}
assert(highest>17&&peak>320);
console.log('Staged volleys, tap cooldown, sound/mute, buffers, peak',peak,'quads, apex',highest);
