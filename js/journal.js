'use strict';
const JOURNAL_SAVE_KEY = 'sunset_island_journal_v2';
loadJournalProgress();
if (window.__dailyChest && state.dailyChestDate === window.__dailyChest.todayKey) {
        window.__dailyChest.group.visible = false;
      }
const OUTFITS = [
        { id: 'denim', name: '原裝牛仔藍', jacket: 0x608ab2, tunic: 0xfaf3e1, trim: 0xc69850 },
        { id: 'regatta', name: '海風水手裙', cut:'regatta', jacket:0x305388, tunic:0xfff4da, trim:0xcb3940, note:'水手領、紅領結與雙白線百褶裙。' },
        { id: 'harvest', name: '果園吊帶褲', cut:'harvest', jacket:0x297f78, tunic:0xffdf91, trim:0xffc262, note:'交叉背帶、嫩芽口袋與反摺褲腳。' },
        { id: 'blossom', name: '莓果花瓣洋裝', cut:'blossom', jacket:0xdf6881, tunic:0xffb3af, trim:0x9a355e, note:'花瓣領、澎袖與繡花荷葉裙。轉身看背後的蝴蝶結。' },
        { id: 'postman', name: '森林郵差外套', cut:'postman', jacket:0x387861, tunic:0xffbd41, trim:0x914527, note:'短披肩、木扣大衣與斜背郵差包。' },
        { id:'parkdress',name:'星潮遊園裙',cut:'parkdress',reward:true,jacket:0x1c8586,tunic:0xffedc7,trim:0xffac54,note:'星星刺繡、貝殼波浪裙襬與金橙蝴蝶結。' },
        { id: 'sunset', name: '經典夕陽黃', jacket: 0xf0ad38, tunic: 0x2d7b8c, trim: 0xf4c056 },
        { id: 'sakura', name: '櫻花和風粉', jacket: 0xf7a8c4, tunic: 0x9c3d54, trim: 0xfff1e6 },
        { id: 'sailor', name: '海風水手藍', jacket: 0x3a86c8, tunic: 0xf5efe6, trim: 0xffd166 },
        { id: 'forest', name: '森林精靈綠', jacket: 0x52995a, tunic: 0x6b4f3a, trim: 0xe6b85c },
        { id: 'starlight', name: '星夜占星紫', jacket: 0x5e4b9e, tunic: 0x22294d, trim: 0xd9e8ff },
        { id: 'coral', name: '🌺 珊瑚祭典浴衣', jacket: 0xf27059, tunic: 0xfff1d6, trim: 0xffd166, shopId: 'outfit_coral' },
        { id: 'aurora', name: '🌌 極光星辰斗篷', jacket: 0x2ec4b6, tunic: 0x3b2868, trim: 0x9ef0f0, shopId: 'outfit_aurora' },
        { id: 'sunsetsilk', name: '🌅 晚霞流金長袍', jacket: 0xff7b54, tunic: 0x6a2c70, trim: 0xffe082, shopId: 'outfit_sunsetsilk' }
      ];
const HATS = [
        { id: 'none', name: '不戴頭飾' },
        { id: 'straw', name: '🌾 農莊草帽' },
        { id: 'beret', name: '🎨 紅色貝雷帽' },
        { id: 'crown', name: '🌸 櫻花花環' },
        { id: 'captain', name: '⚓ 黃金船長帽', shopId: 'hat_captain' },
        { id: 'halo', name: '✨ 夕陽星光光環', shopId: 'hat_halo' },
        { id: 'starcrown', name: '👑 群星黃金王冠', shopId: 'hat_starcrown' }
      ];
function updateCoinUI() {
        const val = Math.max(0, Math.floor(state.shellCoins || 0));
        if (coinCountEl) coinCountEl.textContent = `🪙 ${val}`;
        if (shopCoinBalEl) shopCoinBalEl.textContent = String(val);
        if (merchCoinBalEl) merchCoinBalEl.textContent = String(val);
        if (cookCoinBalEl) cookCoinBalEl.textContent = String(val);
      }
function awardShellCoins(amount, reasonText) {
        if (!amount || amount <= 0) return;
        state.shellCoins = Math.floor((state.shellCoins || 0) + amount);
        updateCoinUI();
        if (coinCountEl) {
          coinCountEl.classList.remove('pop');
          setTimeout(() => { if (coinCountEl) coinCountEl.classList.add('pop'); }, 10);
          setTimeout(() => { if (coinCountEl) coinCountEl.classList.remove('pop'); }, 320);
        }
        saveJournalProgress();
        if (reasonText) {
          showToast(`🪙 獲得 +${amount} 貝殼幣（${reasonText}）`, 2600);
        }
      }
updateCoinUI();
const ACHIEVEMENTS_LIST = [
        { id: 'first_fish', icon: '🎣', title: '海濱初釣', desc: '釣起第一尾夕陽海魚' },
        { id: 'shell_hunter', icon: '🐚', title: '拾貝旅人', desc: '收集 5 枚以上沙灘發光貝殼' },
        { id: 'sky_wish', icon: '🏮', title: '星空祈願', desc: '放飛至少 1 盞許願天燈' },
        { id: 'treasure', icon: '🗝️', title: '沉船秘寶', desc: '打開東岸沉船金色寶箱獲得海風護符' },
        { id: 'whale_friend', icon: '🐋', title: '鯨歌同行', desc: '在外海遇見巨型星光大鯨' },
        { id: 'cloud_walker', icon: '🎈', title: '雲端漫步者', desc: '搭熱氣球登上雲端浮空島' },
        { id: 'world_traveler', icon: '🗺️', title: '群島探索家', desc: '收集 6 個以上景點印章' },
        { id: 'firework_night', icon: '🎆', title: '夕陽煙火師', desc: '在島上施放璀璨夕陽煙火' }
      ];
function unlockAchievement(id) {
        if (state.achievements[id]) return;
        const a = ACHIEVEMENTS_LIST.find((x) => x.id === id);
        if (!a) return;
        state.achievements[id] = true;
        saveJournalProgress();
        audio.playShardCollect(3);
        showToast(`🏆 達成成就「${a.icon} ${a.title}」— ${a.desc}`, 3800);
      }
function applyAppearance() {
        window.islandGear?.apply();
        const o = OUTFITS.find((x) => x.id === state.outfitId) || OUTFITS[0];
        jacketTop.material.color.setHex(o.jacket);
        sleeveMat.color.setHex(o.jacket);
        tunic.material.color.setHex(o.tunic);
        hemTrim.material.color.setHex(o.trim);
        strawHatG.visible = state.hatId === 'straw';
        beretHatG.visible = state.hatId === 'beret';
        crownHatG.visible = state.hatId === 'crown';
        captainHatG.visible = state.hatId === 'captain';
        haloHatG.visible = state.hatId === 'halo';
        starCrownHatG.visible = state.hatId === 'starcrown';
      }
applyAppearance();
const fireworkRockets = [];
const fwColors = [0xff6b8b, 0xffd166, 0x6be8ff, 0xb388ff, 0x80ffdb, 0xff9f1c];
const rocketShape=new THREE.SphereGeometry(.24,8,8);
const rocketPaint=fwColors.map(color=>new THREE.MeshBasicMaterial({color}));
// Match the original 60 Hz launch and trail even on 30/120 Hz displays.
function advanceRocket(fw,dt) {
        const span=Math.min(dt,fw.timer);
        fw.timer-=span;
        // Integrate the exponential drag at the real frame time. Sample
        // the trail on the old 60 Hz clock without quantising the mesh.
        const step=fw.vy/(60*(1-.97)), y=fw.mesh.position.y;
        for(fw.trail+=span;fw.trail>=1/60-1e-9;){
          fw.trail-=1/60;
          if(Math.random()>=.65)continue;
          const p=fw.mesh.position.clone();
          p.y=y+step*(1-Math.pow(.97,60*(span-fw.trail)));
          spawnParticle(p,new THREE.Vector3(0,-1.2,0),fw.color,.25,.35);
        }
        const drag=Math.pow(.97,60*span);
        fw.mesh.position.y=y+step*(1-drag);
        fw.vy*=drag;
      }
function launchFireworksSalvo(celebration=false,announce=true) {
        const fxBase = state.pos.x + Math.sin(state.facing) * 14;
        const fzBase = state.pos.z + Math.cos(state.facing) * 14;
        for (let k = 0; k < 3; k++) {
          setTimeout(() => {
            const colorIndex=Math.floor(Math.random()*fwColors.length);
            const col=fwColors[colorIndex];
            const orb=new THREE.Mesh(rocketShape,rocketPaint[colorIndex]);
            orb.position.set(fxBase + (k - 1) * 5.5, state.pos.y + 1.5, fzBase + (Math.random() - 0.5) * 4);
            scene.add(orb);
            fireworkRockets.push({ mesh: orb, trail:0, vy: 21 + Math.random() * 6, timer: 1.05 + k * 0.18, color: col });
            audio.playJump(true);
          }, k * 280);
        }
        // Automatic celebrations are visual effects, not player actions.
        if (celebration) return;
        state.fireworksLaunched++;
        recordWish('skyshow');
        unlockAchievement('firework_night');
        saveJournalProgress();
        if(announce)showToast('🎆 璀璨夕陽煙火升空囉！', 2600);
      }
const journalBtn = document.getElementById('journal-btn');
const journalModal = document.getElementById('journal-modal');
const closeJournalBtn = document.getElementById('close-journal-btn');
const journalTabsEl = document.getElementById('journal-tabs');
const journalBodyEl = document.getElementById('journal-body');
let currentJournalTab = 'stamps';
const MUSIC_LIST = [
        { id: 'auto', label: '🔀 自動依場景輪播（預設）' },
        { id: 'sunset', label: '🌇 0. 夕陽微風（原曲・F Lydian）' },
        { id: 'village', label: '🏡 1. 海灣村落・晨光吉他' },
        { id: 'ruins', label: '🌸 2. 櫻花遺跡・古風音樂盒' },
        { id: 'night', label: '🌌 4. 星夜燈塔・靜謐搖籃曲' },
        { id: 'rainpiano', label: '🌧️ 5. 細雨窗邊・溫柔鋼琴小品' }
      ];
function renderJournal() {
        if(currentJournalTab==='quests'){islandOffice.open(true);return}
        islandOffice.hide();
        journalBodyEl.innerHTML = '';
        if (currentJournalTab === 'stamps') {
          const stampedCount = ISLAND_STAMPS.filter(st=>state.stampsLog[st.id]).length;
          const summary = document.createElement('div');
          summary.className = 'j-item';
          summary.innerHTML = `<div class="j-item-title">✨ 旅人足跡總覽</div><div class="j-item-sub">景點印章 ${stampedCount}/${ISLAND_STAMPS.length}・海釣 ${state.fishCaught} 尾・漂流瓶 ${state.bottlesLog.length}/${BOTTLE_STORIES.length}・貝殼 ${state.shellsCollected} 枚・天燈 ${state.lanternsLaunched} 盞・點心 ${cropSnacks} 份${windCharmActive() ? '・✨已裝備海風護符' : ''}</div>`;
          journalBodyEl.appendChild(summary);
          const grid = document.createElement('div');
          grid.className = 'j-grid';
          ISLAND_STAMPS.forEach((st) => {
            const got = !!state.stampsLog[st.id];
            const card = document.createElement('div');
            card.className = 'j-item' + (got ? '' : ' locked');
            card.innerHTML = `<div class="j-item-title">${st.icon} ${st.name}</div><div class="j-item-sub">${got ? st.poem : '尚未踏足此處，乘船或滑翔去探索吧！'}</div>`;
            if (got) {
              const tpBtn = document.createElement('button');
              tpBtn.type = 'button';
              tpBtn.style.cssText = 'margin-top:6px;padding:4px 10px;border-radius:999px;border:1px solid rgba(255,214,135,0.45);background:rgba(255,209,102,0.16);color:#ffe4a8;font-size:0.74rem;font-weight:700;cursor:pointer;';
              tpBtn.textContent = '✨ 快速傳送';
              tpBtn.addEventListener('click', () => {
                audio.init();
                teleportToSpot(st.name,st.x,st.z,st.fixedY,st.id);
                journalModal.classList.remove('open');
              });
              card.appendChild(tpBtn);
            }
            grid.appendChild(card);
          });
          journalBodyEl.appendChild(grid);
        } else if (currentJournalTab === 'fish') {
          const species=[...FISH_CATCHES,festivalCatch,...Object.values(WEATHER_LEGENDS).filter(f=>state.fishLog[f.id])];
          const gotSpecies = species.filter(f=>state.fishLog[f.id]).length;
          const summary = document.createElement('div');
          summary.className = 'j-item';
          summary.innerHTML = `<div class="j-item-title">🎣 海釣圖鑑（已收集 ${gotSpecies}/${species.length} 種）</div><div class="j-item-sub">靠近水邊或停船於海面即可拋竿，釣起的魚會打包成小點心餵食花貓與動物。</div>`;
          journalBodyEl.appendChild(summary);
          const grid = document.createElement('div');
          grid.className = 'j-grid';
          species.forEach((f) => {
            const rec = state.fishLog[f.id];
            const card = document.createElement('div');
            card.className = 'j-item' + (rec ? '' : ' locked');
            card.innerHTML = `<div class="j-item-title">${f.icon} ${rec ? f.name : '？？？'}</div><div class="j-item-sub">${rec ? `最長 ${rec.maxCm} cm（${rec.count} 尾）<br>${f.desc}` : f===festivalCatch?'在島上活動參加海灣釣魚祭。':'在夕陽海域拋竿試試手氣吧！'}</div>`;
            grid.appendChild(card);
          });
          journalBodyEl.appendChild(grid);
        } else if (currentJournalTab === 'bottles') {
          const summary = document.createElement('div');
          summary.className = 'j-item';
          summary.innerHTML = `<div class="j-item-title">🍾 漂流瓶故事集（已撈起 ${state.bottlesLog.length}/${BOTTLE_STORIES.length} 封）</div><div class="j-item-sub">海釣時有機會撈起寫著群島秘密的玻璃瓶。</div>`;
          journalBodyEl.appendChild(summary);
          BOTTLE_STORIES.forEach((txt, idx) => {
            const got = state.bottlesLog.includes(idx);
            const card = document.createElement('div');
            card.className = 'j-item' + (got ? '' : ' locked');
            card.innerHTML = `<div class="j-item-title">第 ${idx + 1} 封漂流瓶</div><div class="j-item-sub">${got ? txt : '（尚未撈起，正在海浪間漂流中…）'}</div>`;
            journalBodyEl.appendChild(card);
          });
        } else if (currentJournalTab === 'music') {
          MUSIC_LIST.forEach((m) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'j-music-btn' + (audio.lockedTrack === m.id ? ' active' : '');
            btn.innerHTML = `<span>${m.label}</span><span>${audio.lockedTrack === m.id ? '播放中 ♪' : '選擇'}</span>`;
            btn.addEventListener('click', () => {
              audio.init();
              audio.setTrackLock(m.id);
              if(m.id!=='auto')islandPost.mark('track');
              renderJournal();
              showToast(`🎵 配樂切換：${m.label}`, 2200);
            });
            journalBodyEl.appendChild(btn);
          });
          const row = document.createElement('div');
          row.className = 'j-action-row';
          const lanternBtn = document.createElement('button');
          lanternBtn.type = 'button';
          lanternBtn.className = 'j-action-btn';
          lanternBtn.textContent = '🏮 放飛一盞許願天燈';
          lanternBtn.addEventListener('click', () => {
            audio.init();
            journalModal.classList.remove('open');
            launchSkyLantern(state.pos.x, state.pos.y, state.pos.z);
          });
          const wBtn = document.createElement('button');
          wBtn.type = 'button';
          wBtn.className = 'j-action-btn';
          wBtn.textContent = '🌦️ 切換島嶼天氣';
          wBtn.addEventListener('click', () => {
            cycleWeather();
          });
          const fwBtn = document.createElement('button');
          fwBtn.type = 'button';
          fwBtn.className = 'j-action-btn';
          fwBtn.textContent = '🎆 施放夕陽煙火';
          fwBtn.addEventListener('click', () => {
            audio.init();
            journalModal.classList.remove('open');
            launchFireworksSalvo();
          });
          const picnicBtn = document.createElement('button');
          picnicBtn.type = 'button';
          picnicBtn.className = 'j-action-btn';
          picnicBtn.textContent = '🧺 原地鋪野餐墊休息';
          picnicBtn.addEventListener('click', () => {
            audio.init();
            if (state.inWater || state.sailing || state.balloonRiding || !state.grounded) {
              showToast('🧺 請先站在平穩的草地或沙灘上再鋪野餐墊喔！', 2400);
              return;
            }
            journalModal.classList.remove('open');
            picnicGroup.position.set(state.pos.x, state.pos.y, state.pos.z);
            picnicGroup.rotation.y = state.facing;
            picnicGroup.visible = true;
            islandPost.mark('picnic');
            state.sittingSpot = { name: '夕陽野餐墊', x: state.pos.x, y: state.pos.y + 0.42, z: state.pos.z, facing: state.facing };
            state.vel.set(0, 0, 0);
            audio.playAnimalSound('farm');
            state.whisperTitle = '🧺 夕陽野餐時光';
            state.whisperText = '「鋪開紅白格紋野餐墊，配著海風與夕陽慢慢發呆吧…」';
            state.whisperTimer = 5.0;
          });
          row.appendChild(lanternBtn);
          row.appendChild(fwBtn);
          row.appendChild(picnicBtn);
          row.appendChild(wBtn);
          journalBodyEl.appendChild(row);
        } else if (currentJournalTab === 'wardrobe') {
          const gearLink = document.createElement('button');
          gearLink.type = 'button';
          gearLink.className = 'j-music-btn gear-link';
          gearLink.textContent = '🎒 開啟裝備欄 · 全身試穿';
          gearLink.addEventListener('click', () => window.islandGear.open(true));
          journalBodyEl.appendChild(gearLink);
          const sec1 = document.createElement('div');
          sec1.className = 'j-item';
          sec1.innerHTML = '<div class="j-item-title">👗 旅人服裝</div><div class="j-item-sub">點擊即可即時更換角色穿搭</div>';
          journalBodyEl.appendChild(sec1);
          const oRow = document.createElement('div');
          oRow.className = 'j-action-row';
          OUTFITS.forEach((o) => {
            const unlocked = o.reward?!!state.market.stock.parkdress:!o.shopId || !!state.ownedShopItems[o.shopId];
            const b = document.createElement('button');
            b.type = 'button';
            b.className = 'j-music-btn' + (state.outfitId === o.id ? ' active' : '');
            b.style.width = 'auto';
            b.style.flex = '1 1 135px';
            if (!unlocked) b.style.opacity = '0.58';
            b.textContent = !unlocked ? `🔒 ${o.name}（${o.reward?'遊園護照三章':o.id==='sunsetsilk'?'商船':'小店'}）` : ((state.outfitId === o.id ? '✓ ' : '') + o.name);
            b.addEventListener('click', () => {
              if (!unlocked) {
                window.islandGear.open(true,'outfitId',o.id);
                return;
              }
              state.outfitId = o.id;
              if(o.id!=='denim')islandPost.mark('dress');
              applyAppearance();
              saveJournalProgress();
              renderJournal();
              showToast(`👗 已換上「${o.name}」！`, 2000);
            });
            oRow.appendChild(b);
          });
          journalBodyEl.appendChild(oRow);

          const sec2 = document.createElement('div');
          sec2.className = 'j-item';
          sec2.innerHTML = '<div class="j-item-title">👒 可愛頭飾</div>';
          journalBodyEl.appendChild(sec2);
          const hRow = document.createElement('div');
          hRow.className = 'j-action-row';
          HATS.forEach((h) => {
            const unlocked = !h.shopId || !!state.ownedShopItems[h.shopId];
            const b = document.createElement('button');
            b.type = 'button';
            b.className = 'j-music-btn' + (state.hatId === h.id ? ' active' : '');
            b.style.width = 'auto';
            b.style.flex = '1 1 115px';
            if (!unlocked) b.style.opacity = '0.58';
            b.textContent = !unlocked ? `🔒 ${h.name}（${h.id==='starcrown'?'商船':'小店'}）` : ((state.hatId === h.id ? '✓ ' : '') + h.name);
            b.addEventListener('click', () => {
              if (!unlocked) {
                window.islandGear.open(true,'hatId',h.id);
                return;
              }
              state.market.hair='';state.hatId = h.id;
              if(h.id!=='none')islandPost.mark('dress');
              applyAppearance();
              saveJournalProgress();
              renderJournal();
              showToast(`👒 頭飾切換：${h.name}`, 2000);
            });
            hRow.appendChild(b);
          });
          journalBodyEl.appendChild(hRow);

          const sec3 = document.createElement('div');
          sec3.className = 'j-item';
          const gotAch = Object.keys(state.achievements).length;
          sec3.innerHTML = `<div class="j-item-title">🏆 島嶼成就徽章（${gotAch}/${ACHIEVEMENTS_LIST.length}）</div>`;
          journalBodyEl.appendChild(sec3);
          const aGrid = document.createElement('div');
          aGrid.className = 'j-grid';
          ACHIEVEMENTS_LIST.forEach((a) => {
            const ok = !!state.achievements[a.id];
            const card = document.createElement('div');
            card.className = 'j-item' + (ok ? '' : ' locked');
            card.innerHTML = `<div class="j-item-title">${a.icon} ${a.title}</div><div class="j-item-sub">${a.desc}</div>`;
            aGrid.appendChild(card);
          });
          journalBodyEl.appendChild(aGrid);
        }
      }
journalBtn.addEventListener('click', () => {
        audio.init();
        mapModal.classList.remove('open');
        renderJournal();
        journalModal.classList.add('open');
      });
closeJournalBtn.addEventListener('click', () => journalModal.classList.remove('open'));
journalModal.addEventListener('click', (e) => {
        if (e.target === journalModal) journalModal.classList.remove('open');
      });
journalTabsEl.querySelectorAll('.j-tab').forEach((tabBtn) => {
        tabBtn.addEventListener('click', () => {
          currentJournalTab = tabBtn.dataset.tab;
          journalTabsEl.querySelectorAll('.j-tab').forEach((b) => b.classList.toggle('active', b === tabBtn));
          renderJournal();
        });
      });
photoBtn.addEventListener('click', () => setPhotoMode(true));
exitPhotoBtn.addEventListener('click', () => setPhotoMode(false));
let mapAnimRaf = 0;
function closeMapModal() {
        mapModal.classList.remove('open');
        if (mapAnimRaf) {
          cancelAnimationFrame(mapAnimRaf);
          mapAnimRaf = 0;
        }
      }
let mapDrawTime=-Infinity;
function runMapAnimLoop(now) {
        if (!mapModal.classList.contains('open')) {
          mapAnimRaf = 0;
          return;
        }
        if (!document.hidden && now-mapDrawTime>=65) {
          mapDrawTime=now;
          drawMinimap();
        }
        mapAnimRaf = requestAnimationFrame(runMapAnimLoop);
      }
// A preview from another letter must never switch the player's pinned task.
let mapGuide=null,mapPreview=null;
const mapCaption=document.getElementById('map-destination');
const guideButton=document.getElementById('map-guidance');
function refreshMapGuide(preview){
        mapPreview=preview||null;
        const P=window.islandPost,q=preview||P?.pin();
        const tracked=!preview&&q&&P.status(q)==='active';
        const possible=tracked||preview?P.destination(q):null;
        mapGuide=preview?possible:P?.route();
        guideButton.hidden=!(tracked&&possible);
        guideButton.textContent=mapGuide?(shards.some(s=>!s.collected)?'看碎片':'看燈塔'):'看委託';
        mapCaption.textContent=mapGuide?(preview?'預覽 · ':'⚑ ')+mapGuide.label:
          tracked&&possible?'羅盤指向'+(shards.some(s=>!s.collected)?'碎片':'燈塔'):
          tracked&&q.plan?'活動地點請看委託板「看活動」':'⚡ 點選地點快速傳送';
        let focus;
        for(const btn of mapTpGridEl.children){
          const on=!!mapGuide?.spot&&btn.dataset.destination===mapGuide.spot;
          btn.classList.toggle('map-suggest',on);
          if(on)focus=btn;
        }
        if(focus)mapTpGridEl.scrollTop=Math.max(0,focus.offsetTop-(mapTpGridEl.clientHeight-focus.offsetHeight)/2);
      }
guideButton.addEventListener('click',()=>{
        islandPost.switchGuide();refreshMapGuide();drawMinimap();updateCompass();
      });
function toggleMap(event,preview) {
        const willOpen = !mapModal.classList.contains('open');
        if (willOpen) {
          mapModal.classList.add('open');
          refreshMapGuide(preview);
          drawMinimap();
          if (!mapAnimRaf) mapAnimRaf = requestAnimationFrame(runMapAnimLoop);
        } else {
          closeMapModal();
        }
      }
mapBtn.addEventListener('click', toggleMap);
closeMapBtn.addEventListener('click', closeMapModal);
mapModal.addEventListener('click', (e) => {
        if (e.target === mapModal) closeMapModal();
      });
const BUILD_SAVE_KEY = 'sunset_island_builds_v1';
const INDOOR_SAVE_KEY = 'sunset_island_indoor_v1';
const INDOOR_BUILD_CATALOG = [
        { id: 'sofa', icon: '🛋️', name: '暖陽布藝沙發' },
        { id: 'coffeetable', icon: '☕', name: '原木茶几點心組' },
        { id: 'bookshelf', icon: '📚', name: '海島藏書木櫃' },
        { id: 'fireplace', icon: '🔥', name: '暖心磚砌壁爐' },
        { id: 'gramophone', icon: '📻', name: '復古黃銅留聲機' },
        { id: 'bed', icon: '🛏️', name: '海風雲朵單人床' },
        { id: 'plant', icon: '🪴', name: '龜背芋盆栽' },
        { id: 'floorlamp', icon: '💡', name: '暖光落地立燈' },
        { id: 'piano', icon: '🎹', name: '夕陽三角鋼琴' }
      ];
const indoorBuilds = [];
const BUILD_CATALOG = [
        { id: 'lantern', icon: '🏮', name: '暖光石燈籠' },
        { id: 'sakura', icon: '🌸', name: '粉紅櫻花樹' },
        { id: 'camp', icon: '🏕️', name: '露營帳篷組' },
        { id: 'bench', icon: '🪑', name: '觀海木長椅' },
        { id: 'tulips', icon: '🌺', name: '鬱金香花圃' },
        { id: 'pinwheel', icon: '🎡', name: '旋轉風車柱' },
        { id: 'chime', icon: '🎹', name: '音階水晶琴' },
        { id: 'umbrella', icon: '⛱️', name: '海灘陽傘組' },
        { id: 'fountain', icon: '⛲', name: '星光海螺噴泉', shopId: 'furn_fountain' },
        { id: 'swing', icon: '🌿', name: '夕陽花藤鞦韆', shopId: 'furn_swing' },
        { id: 'telescope', icon: '🔭', name: '觀星黃銅望遠鏡', shopId: 'furn_telescope' },
        { id: 'hammock', icon: '🏖️', name: '椰影海風吊床', shopId: 'furn_hammock' },
        { id: 'musicbox', icon: '🎶', name: '貝殼風鈴拱門', shopId: 'furn_musicbox' },
        { id: 'piano', icon: '🎹', name: '夕陽三角鋼琴', shopId: 'furn_piano' },
        { id: 'carousel', icon: '🎠', name: '星光音樂木馬', shopId: 'furn_carousel' }
      ];
const placedBuilds = [];
const bldBtn = document.getElementById('build-btn');
const bldItemsEl = document.getElementById('bld-items');
const bldCountEl = document.getElementById('bld-count');
const bldPlaceBtn = document.getElementById('bld-place-btn');
const bldDelBtn = document.getElementById('bld-del-btn');
const bldCloseBtn = document.getElementById('bld-close-btn');
const bldRotBtn = document.getElementById('bld-rot-btn');
const bldEditRow = document.getElementById('bld-edit-row');
const bldMoveBtn = document.getElementById('bld-move-btn');
const bldSelRotBtn = document.getElementById('bld-sel-rot-btn');
const bldSelDelBtn = document.getElementById('bld-sel-del-btn');
const bldSelCancelBtn = document.getElementById('bld-sel-cancel-btn');
const furnPopupEl = document.getElementById('furn-popup');
const fpTitleEl = document.getElementById('fp-title');
const fpMoveBtn = document.getElementById('fp-move-btn');
const fpRotBtn = document.getElementById('fp-rot-btn');
const fpDelBtn = document.getElementById('fp-del-btn');
const fpCloseBtn = document.getElementById('fp-close-btn');
const bldLocLabelEl = document.getElementById('bld-loc-label');
let selectedBuildEntry = null;
let buildMoveMode = false;
let buildRotOffset = 0;

for(const [id,,name,,kind] of MarketCraft.menu)if(kind==='home'){
  const item={id,icon:'🎁',name,market:true};
  INDOOR_BUILD_CATALOG.push(item);BUILD_CATALOG.push(item);
}
