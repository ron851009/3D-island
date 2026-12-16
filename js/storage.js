'use strict';
const trialStorage={getItem:k=>localStorage.getItem("vista1:"+k),setItem:(k,v)=>localStorage.setItem("vista1:"+k,v)};
function saveFarmProgress() {
        try {
          trialStorage.setItem('sunset_island_farm_v1', JSON.stringify({
            harvested: totalHarvested,
            snacks: cropSnacks,
            stages: farmPlots.map((p) => p.stage),
            variants: farmPlots.map((p) => p.variant || 'normal'),
            updatedAt: Date.now()
          }));
        } catch (e) {}
      }
function saveUpgrades() {
        try { trialStorage.setItem(UPGRADE_KEY, JSON.stringify(v43Upgrades)); } catch (e) {}
      }
function saveJournalProgress() {
        try {
          trialStorage.setItem(JOURNAL_SAVE_KEY, JSON.stringify({
            fishLog: state.fishLog,
            bottlesLog: state.bottlesLog,
            stampsLog: state.stampsLog,
            shellsCollected: state.shellsCollected,
            lanternsLaunched: state.lanternsLaunched,
            outfitId: state.outfitId,
            hatId: state.hatId,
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
            trainRidden: state.trainRidden,
            photosTaken: state.photosTaken,
            animalsFed: state.animalsFed,
            dishBag: state.dishBag,
            npcAffinity: state.npcAffinity,
            dishesCooked: state.dishesCooked,
            giftsGiven: state.giftsGiven,
            dailyChestDate: state.dailyChestDate
          }));
        } catch (e) {}
      }
function loadJournalProgress() {
        try {
          const raw = trialStorage.getItem(JOURNAL_SAVE_KEY);
          if (!raw) return;
          const d = JSON.parse(raw);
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
          if (d.hasWindCharm) state.hasWindCharm = true;
          if (typeof d.shellCoins === 'number') state.shellCoins = d.shellCoins;
          if (d.ownedShopItems && typeof d.ownedShopItems === 'object') state.ownedShopItems = d.ownedShopItems;
          if (d.questState && typeof d.questState === 'object') state.questState = d.questState;
          if (d.trainRidden) state.trainRidden = true;
          if (typeof d.photosTaken === 'number') state.photosTaken = d.photosTaken;
          if (typeof d.animalsFed === 'number') state.animalsFed = d.animalsFed;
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
          trialStorage.setItem(BUILD_SAVE_KEY, JSON.stringify(data));
        } catch (e) {}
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
          trialStorage.setItem(INDOOR_SAVE_KEY, JSON.stringify(data));
        } catch (e) {}
      }
function loadSavedBuilds() {
        try {
          const raw = trialStorage.getItem(BUILD_SAVE_KEY);
          if (raw) {
            const arr = JSON.parse(raw);
            if (Array.isArray(arr)) {
              arr.slice(0, 60).forEach((rec) => {
                if (rec && typeof rec.x === 'number' && typeof rec.z === 'number') {
                  restore57(rec,false);
                }
              });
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
            [
              { type: 'sofa', x: INTERIOR_X, y: INTERIOR_Y, z: INTERIOR_Z - 1.2, rotY: 0 },
              { type: 'coffeetable', x: INTERIOR_X, y: INTERIOR_Y, z: INTERIOR_Z + 0.5, rotY: 0 },
              { type: 'plant', x: INTERIOR_X - 5.2, y: INTERIOR_Y, z: INTERIOR_Z - 4.4, rotY: 0.4 },
              { type: 'floorlamp', x: INTERIOR_X + 5.1, y: INTERIOR_Y, z: INTERIOR_Z - 4.3, rotY: -0.5 }
            ].forEach((rec) => spawnBuildRecord(rec, false, true));
            saveIndoorBuilds();
          }
        } catch (e) {}
      }
