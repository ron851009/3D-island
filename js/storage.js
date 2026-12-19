'use strict';
const trialStorage={getItem:k=>localStorage.getItem("vista1:"+k),setItem:(k,v)=>localStorage.setItem("vista1:"+k,v),removeItem:k=>localStorage.removeItem("vista1:"+k)};
const FARM_KEY='sunset_island_farm_v1';
function saveFarmProgress() {
        try {
          trialStorage.setItem(FARM_KEY, JSON.stringify({
            harvested: totalHarvested,
            snacks: cropSnacks,
            stages: farmPlots.map((p) => p.stage),
            variants: farmPlots.map((p) => p.variant || 'normal'),
            updatedAt: Date.now()
          }));
          return true;
        } catch (e) { return false }
      }
function saveUpgrades() {
        try { trialStorage.setItem(UPGRADE_KEY, JSON.stringify(v43Upgrades)); return true } catch (e) { return false }
      }
// Coins are stored in the journal. Restore the exact previous farm or workshop
// record if the journal write fails, including the case of a first purchase.
function savePurchase(sideKey){
  if(!sideKey)return saveJournalProgress();
  try{
    const previous=trialStorage.getItem(sideKey);
    if(!(sideKey===FARM_KEY?saveFarmProgress():saveUpgrades()))return false;
    if(saveJournalProgress())return true;
    if(previous===null)trialStorage.removeItem(sideKey);
    else trialStorage.setItem(sideKey,previous);
  }catch(e){warnProgress()}
  return false;
}
// Save the current adventure separately from lifetime postcard milestones.
// A deliberate replay can have no shards and still own the old keepsakes.
let progressWarning=false;
function warnProgress(){
        if (progressWarning || !state.started) return;
        progressWarning=true;
        showToast('⚠️ 無法儲存進度，請檢查瀏覽器的儲存空間與權限。',3400);
      }
function restoreAdventure(d) {
        const trip=d.adventure;
        const ids=new Set(Array.isArray(trip?.shards) ? trip.shards : []);
        // V6.10.38 saved the lighting ceremony, but no individual pickups.
        const lit=trip ? trip.lit===true : d.post34?.marks?.lit===1;
        state.shardsCollected=0;
        for (const s of shards) {
          s.collected=lit || ids.has(s.id);
          s.group.visible=!s.collected;
          if (s.collected) state.shardsCollected++;
        }
        state.lighthouseLit=state.victoryShown=audio.lighthouseLit=lit;
        audio.shards=state.shardsCollected;
        shardCountEl.textContent=`${state.shardsCollected}/${TOTAL_SHARDS}`;
        for (const species of Object.keys(state.befriendedSpecies)) {
          if (d.befriendedSpecies?.[species]===true) state.befriendedSpecies[species]=true;
        }
        if (Number.isSafeInteger(d.personalBuilds) && d.personalBuilds>=0) state.personalBuilds=d.personalBuilds;
        if (d.wishes?.day===todayKeyStr) {
          const {built,done}=d.wishes;
          state.wishes.built=Number.isInteger(built) ? Math.max(0,Math.min(3,built)) : 0;
          if (Array.isArray(done)) state.wishes.done=[...new Set(done)];
        }
      }
// Record experiences, not a progression score. Two distinct shrine cats share
// a species unlock, but only the one from the sundial remembers this walk.
function restoreFriends(raw){
  const result={};
  if(raw?.painter?.scene==='petalWind')result.painter={scene:'petalWind'};
  const walk=raw?.dialCat;
  if(walk?.scene==='walk'&&[walk.x,walk.z].every(Number.isFinite)&&
     Math.hypot(walk.x+76,walk.z-12)<=13){
    result.dialCat={scene:'walk',x:walk.x,z:walk.z};
  }
  return result;
}
function rememberFriend(id,moment){
  const old=state.friendMemories;
  const next=restoreFriends({...old,[id]:moment});
  if(!Object.hasOwn(next,id))return false;
  if(old[id]?.scene===moment.scene&&old[id]?.x===moment.x&&old[id]?.z===moment.z)return true;
  state.friendMemories=next;
  if(saveJournalProgress())return true;
  state.friendMemories=old;
  return false;
}
function saveJournalProgress() {
        try {
          trialStorage.setItem(JOURNAL_SAVE_KEY, JSON.stringify({
            adventure: { shards: shards.filter(s=>s.collected).map(s=>s.id), lit: state.lighthouseLit },
            befriendedSpecies: state.befriendedSpecies,
            personalBuilds: state.personalBuilds,
            wishes: state.wishes,
            fishLog: state.fishLog,
            bottlesLog: state.bottlesLog,
            stampsLog: state.stampsLog,
            shellsCollected: state.shellsCollected,
            lanternsLaunched: state.lanternsLaunched,
            outfitId: state.outfitId,
            hatId: state.hatId,
            shoeId: state.shoeId,
            ribbonId: state.ribbonId,
            lampId: state.lampId,
            charmId: state.charmId,
            fireworksLaunched: state.fireworksLaunched,
            achievements: state.achievements,
            fishCaught: state.fishCaught,
            bottlesRead: state.bottlesRead,
            hasRustyKey: state.hasRustyKey,
            chestOpened: state.chestOpened,
            hasWindCharm: state.hasWindCharm,
            shellCoins: state.shellCoins,
            ownedShopItems: state.ownedShopItems,
            questState: state.questState,
            post34: state.post34,
            trainRidden: state.trainRidden,
            photosTaken: state.photosTaken,
            animalsFed: state.animalsFed,
            market:state.market,
            dishBag: state.dishBag,
            npcAffinity: state.npcAffinity,
            friendMemories: state.friendMemories,
            friendNotes: state.friendNotes,
            dishesCooked: state.dishesCooked,
            giftsGiven: state.giftsGiven,
            dailyChestDate: state.dailyChestDate
          }));
          return true;
        } catch (e) { warnProgress(); return false }
      }
function loadJournalProgress() {
        try {
          const raw = trialStorage.getItem(JOURNAL_SAVE_KEY);
          if (!raw) return;
          const d = JSON.parse(raw);
          restoreAdventure(d);
          state.friendMemories=restoreFriends(d.friendMemories);
          if(typeof FriendNotes!=='undefined')state.friendNotes=FriendNotes.restore(d.friendNotes);
          if (d.fishLog) state.fishLog = d.fishLog;
          if (Array.isArray(d.bottlesLog)) state.bottlesLog = d.bottlesLog;
          if (d.stampsLog) state.stampsLog = Object.assign({ village: true }, d.stampsLog);
          if (typeof d.shellsCollected === 'number') state.shellsCollected = d.shellsCollected;
          if (typeof d.lanternsLaunched === 'number') state.lanternsLaunched = d.lanternsLaunched;
          if (d.outfitId) state.outfitId = d.outfitId;
          if (d.hatId) state.hatId = d.hatId;
          if (typeof d.fireworksLaunched === 'number') state.fireworksLaunched = d.fireworksLaunched;
          if (d.achievements) state.achievements = d.achievements;
          if (typeof d.fishCaught === 'number') state.fishCaught = d.fishCaught;
          if (typeof d.bottlesRead === 'number') state.bottlesRead = d.bottlesRead;
          if (d.hasRustyKey) state.hasRustyKey = true;
          if (d.chestOpened) {
            state.chestOpened = true;
            if (window.__treasureChest && window.__treasureChest.orb) window.__treasureChest.orb.visible = true;
          }
          if (d.hasWindCharm) {
            state.hasWindCharm = true;
            // Old saves always had the boost once the chest was opened.
            state.charmId = d.charmId === 'none' ? 'none' : 'wind';
          }
          for (const key of ['shoeId','ribbonId','lampId']) {
            if (typeof d[key] === 'string') state[key] = d[key];
          }
          if (typeof d.shellCoins === 'number') state.shellCoins = d.shellCoins;
          if (d.ownedShopItems && typeof d.ownedShopItems === 'object') state.ownedShopItems = d.ownedShopItems;
          if (d.questState && typeof d.questState === 'object' && !Array.isArray(d.questState)) state.questState = d.questState;
          if (d.post34 && typeof d.post34 === 'object') state.post34 = d.post34;
          if (d.trainRidden) state.trainRidden = true;
          if (typeof d.photosTaken === 'number') state.photosTaken = d.photosTaken;
          if (typeof d.animalsFed === 'number') state.animalsFed = d.animalsFed;
          if(d.market && typeof d.market==='object'){
            const m=state.market;
            m.stand=MarketLedger.restore(d.market.stand);
            for(const key of ['stock','work','stamps','family']){
              const obj=d.market[key];
              if(obj&&typeof obj==='object'&&!Array.isArray(obj))m[key]=obj;
            }
            for(const key of ['hand','hair']){
              const v=d.market[key];
              m[key]=m.stock[v]>0 && MarketCraft.menu.some(a=>a[0]===v && a[4]!=='home' && (a[4]==='hair')===(key==='hair'))?v:'';
            }
          }
          if (d.dishBag && typeof d.dishBag === 'object') state.dishBag = d.dishBag;
          if (d.npcAffinity && typeof d.npcAffinity === 'object') state.npcAffinity = d.npcAffinity;
          if (typeof d.dishesCooked === 'number') state.dishesCooked = d.dishesCooked;
          if (typeof d.giftsGiven === 'number') state.giftsGiven = d.giftsGiven;
          if (typeof d.dailyChestDate === 'string') state.dailyChestDate = d.dailyChestDate;
        } catch (e) {}
      }
function saveBuilds() {
        try {
          const data = placedBuilds.map((b) => ({
            type: b.type,
            x: Number(b.x.toFixed(2)),
            y: Number(b.y.toFixed(2)),
            z: Number(b.z.toFixed(2)),
            rotY: Number(b.rotY.toFixed(2))
          }));
          trialStorage.setItem(BUILD_SAVE_KEY, JSON.stringify(data.concat(Villa.stash[0])));
        } catch (e) { warnProgress() }
      }
function saveIndoorBuilds() {
        try {
          const data = indoorBuilds.map((b) => ({
            type: b.type,
            x: Number(b.x.toFixed(2)),
            y: Number(b.y.toFixed(2)),
            z: Number(b.z.toFixed(2)),
            rotY: Number(b.rotY.toFixed(2))
          }));
          trialStorage.setItem(INDOOR_SAVE_KEY, JSON.stringify(data.concat(Villa.stash[1])));
        } catch (e) { warnProgress() }
      }
function loadSavedBuilds() {
        // Map the original starter set by item, preserving the player's own layout.
        const starter=[
          ['sofa',0,-1.2,0,-2.17,3.12,-Math.PI/2],
          ['coffeetable',0,.5,0,-4.1,3.12,Math.PI/2],
          ['plant',-5.2,-4.4,.4,-5.32,4.64,0],
          ['floorlamp',5.1,-4.3,-.5,-2.06,4.79,0]
        ];
        const furnished=([type,,,,x,z,rotY])=>({type,x:INTERIOR_X+x,y:INTERIOR_Y,z:INTERIOR_Z+z,rotY});
        try {
          const raw = trialStorage.getItem(BUILD_SAVE_KEY);
          if (raw) {
            const arr = JSON.parse(raw);
            if (Array.isArray(arr)) {
              // Place intact layouts first. A displaced piece must not take
              // the saved position of a later piece beside the new station.
              const deferred=[];
              arr.slice(0, 60).forEach((rec) => {
                if (rec && typeof rec.x === 'number' && typeof rec.z === 'number') {
                  restore57(rec,false,deferred);
                }
              });
              deferred.forEach(rec=>restore57(rec,false));
            }
          }
        } catch (e) {}
        try {
          const rawIn = trialStorage.getItem(INDOOR_SAVE_KEY);
          if (rawIn) {
            const arrIn = JSON.parse(rawIn);
            if (Array.isArray(arrIn)) {
              let migrated = false;
              arrIn.slice(0, 40).forEach((rec) => {
                if (rec && typeof rec.x === 'number' && typeof rec.z === 'number') {
                  const original=starter.find(([type,x,z,r])=>rec.type===type&&Math.abs(rec.x+255-x)<.01&&Math.abs(rec.z-185-z)<.01&&Math.abs((rec.rotY||0)-r)<.01);
                  if(original)rec=furnished(original);
                  if (rec.y > 50) {
                    rec = {
                      type: rec.type,
                      x: (rec.x - (-320.0)) + INTERIOR_X,
                      y: INTERIOR_Y,
                      z: (rec.z - 220.0) + INTERIOR_Z,
                      rotY: rec.rotY || 0
                    };
                    migrated = true;
                  }
                  restore57(rec,true);
                }
              });
              if (migrated) saveIndoorBuilds();
            }
          } else {
            // Starter cozy interior layout so the room feels welcoming on first visit!
            starter.map(furnished).forEach(rec=>restore57(rec,true));
            saveIndoorBuilds();
          }
        } catch (e) {}
        if (state.personalBuilds===null) {
          // Old layouts have no provenance. Discount one of each starter type,
          // including relocated starter furniture, without moving any furniture.
          const freebies=new Set(starter.map(row=>row[0]));
          const inside=indoorBuilds.concat(Villa.stash[1]);
          const count=placedBuilds.length+Villa.stash[0].length+inside.filter(rec=>!freebies.delete(rec.type)).length;
          state.personalBuilds=Math.max(count,state.post34?.marks?.build===1 ? 1 : 0);
        }
      }
