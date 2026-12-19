const assert=require('node:assert/strict');
const load=require('./coast-fixture.cjs');
function setup(old){
  const m={stamps:{},family:{},work:{},stock:{},hair:'',hand:''};
  if(old){
    for(const id of ['wheel','balloon','whale','tea','cruise'])m.stamps[id]={score:1};
    Object.assign(m.stock,{skyband:1,parkdress:1,plush:1,wishlamp:1,petal:1});
  }
  const state={market:m,shellCoins:1122};
  let saves=0,ok=true;
  const {sandbox,run}=load(['market-craft'],{state,islandFamily:{status:{}},updateCoinUI(){},
    saveJournalProgress(){saves++;return ok}});
  const elements={};sandbox.window=sandbox;sandbox.addEventListener=()=>{};
  sandbox.document={getElementById:id=>elements[id]??={addEventListener(){}}};
  for(const script of ['dream-market','park-family']){
    run(require('node:fs').readFileSync(require('node:path').join(__dirname,'../js/'+script+'.js'),'utf8'));
  }
  const D=sandbox.DreamMarket;
  if(old){
    assert.equal(D.total(),5);sandbox.ParkFamily.frame(true,true);
    assert(!elements['star-picture'].hidden);
  }
  const original=JSON.stringify(m);
  ok=false;assert.match(D.stamp('coaster',2),/儲存失敗/);
  assert.equal(JSON.stringify(m),original);
  ok=true;const award=D.stamp('coaster',0);
  assert.match(award,/海鷗船長髮夾/);assert(award.includes(old?'6/6':'1/6'));
  assert.equal(m.stock.skyband,1);assert.equal(m.stock.gullpin,1);assert(!m.family.coaster);
  assert.equal(D.stamp('coaster',0),'');assert.equal(saves,2);
  m.family.go=true;D.stamp('coaster',3);D.stamp('coaster',1);
  assert(m.family.coaster);assert.equal(m.stamps.coaster.score,3);
  assert.equal(saves,3);assert.equal(state.shellCoins,1122);assert.equal(m.stock.gullpin,1);
  if(!old){
    for(const id of ['wheel','balloon','tea','cruise','whale'])D.stamp(id);
  }
  assert.equal(m.stock.parkdress,1);assert.equal(D.total(),6);
  sandbox.ParkFamily.frame(true,true);assert(!elements['star-picture'].hidden);
  m.family.noFrame=true;sandbox.ParkFamily.frame(true,true);assert(elements['star-picture'].hidden);
  const craft=run('MarketCraft');
  assert.equal(craft.menu.filter(e=>e[0]==='gullpin'&&e[1]===-1&&e[4]==='hair').length,1);
  const g=craft.mesh('gullpin').geometry;assert(g.index.count>0&&g.attributes.position.array.every(Number.isFinite));
}
setup(false);setup(true);
console.log('PASS 85 old and new passports, save rollback, frame, one pin, best score, family heart');
