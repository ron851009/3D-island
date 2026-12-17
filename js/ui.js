'use strict';
let lastWishMarkup;
function updateWishTracker() {
        if (!wishListEl || !wishProgressEl) return;
        let doneCount = 0;
        let newlyDoneLabel = '';
        let html = '';
        DAILY_WISHES.forEach((w) => {
          const isDone = w.check();
          if (isDone) {
            doneCount++;
            if (!completedWishes.has(w.id)) {
              completedWishes.add(w.id);
              if (state.started) newlyDoneLabel = w.label;
            }
          }
          html += `<div class="wish-row${isDone ? ' done' : ''}"><span>${isDone ? '✅' : '⬜'}</span><span>${w.label}</span></div>`;
        });
        if (lastWishMarkup !== html) {
          wishProgressEl.textContent = `${doneCount}/${DAILY_WISHES.length}`;
          wishListEl.innerHTML = html;
          lastWishMarkup = html;
        }
        if (newlyDoneLabel) {
          audio.playShardCollect(4);
          awardShellCoins(30);
          showToast(`🎉 完成今日心願：${newlyDoneLabel}！（+30 🪙 貝殼幣）`, 3000);
        }
        if (doneCount === DAILY_WISHES.length && !allWishesCelebrated && state.started) {
          allWishesCelebrated = true;
          awardShellCoins(80);
          setTimeout(() => {
            launchFireworksSalvo();
            showToast('🏆 今日海島心願全數達成！獎勵 +80 🪙 並綻放專屬夕陽煙火秀！', 4400);
          }, 700);
        }
      }
const SHOP_ITEMS = [
        // Furniture (unlocks into 3D Build Mode)
        { id: 'furn_fountain', tab: 'furniture', icon: '⛲', name: '星光海螺噴泉', price: 80, buildId: 'fountain', desc: '解鎖「星光海螺噴泉」3D 家具，帶動態水花與微光海螺頂飾。' },
        { id: 'furn_swing', tab: 'furniture', icon: '🌿', name: '夕陽花藤鞦韆', price: 100, buildId: 'swing', desc: '解鎖可真正坐上去看夕陽的「花藤鞦韆」，會隨海風輕輕擺盪。' },
        { id: 'furn_telescope', tab: 'furniture', icon: '🔭', name: '觀星黃銅望遠鏡', price: 75, buildId: 'telescope', desc: '解鎖精緻黃銅觀星望遠鏡，最適合擺在海景私宅露台。' },
        { id: 'furn_hammock', tab: 'furniture', icon: '🏖️', name: '椰影海風吊床', price: 90, buildId: 'hammock', desc: '解鎖可躺上去吹海風的條紋吊床，海邊度假氛圍滿分。' },
        { id: 'furn_musicbox', tab: 'furniture', icon: '🎶', name: '貝殼風鈴拱門', price: 120, buildId: 'musicbox', desc: '解鎖發光水晶風鈴拱門，走近即可彈奏清脆海風音階。' },
        // Cosmetics (unlocks into Wardrobe)
        { id: 'outfit_coral', tab: 'cosmetics', icon: '🌺', name: '珊瑚祭典浴衣', price: 70, outfitId: 'coral', desc: '解鎖吊帶裙的暖珊瑚配色，換上後立刻成為海島焦點。' },
        { id: 'outfit_aurora', tab: 'cosmetics', icon: '🌌', name: '極光星辰斗篷', price: 110, outfitId: 'aurora', desc: '解鎖吊帶裙的極光青配色，搭配夜空極光超夢幻。' },
        { id: 'hat_captain', tab: 'cosmetics', icon: '⚓', name: '黃金船長帽', price: 85, hatId: 'captain', desc: '解鎖立體 3D 黃金徽章船長帽，開帆船或搭火車都超帥氣。' },
        { id: 'hat_halo', tab: 'cosmetics', icon: '✨', name: '夕陽星光光環', price: 120, hatId: 'halo', desc: '解鎖懸浮頭頂的金色星光光環，自帶柔和夕陽光芒。' },
        // Consumable Supplies (repeatable)
        { id: 'pack_snacks', tab: 'supplies', icon: '🌻', name: '向日葵點心禮盒', price: 30, consumable: true, desc: '立刻獲得 +5 份動物小點心，讓更多小動物開心跟著你散步！' },
        { id: 'pack_fireworks', tab: 'supplies', icon: '🎆', name: '璀璨煙火慶典包', price: 40, consumable: true, desc: '立刻在前方夜空施放盛大的夕陽煙火秀！' },
        { id: 'pack_lantern', tab: 'supplies', icon: '🏮', name: '祈願星河天燈組', price: 35, consumable: true, desc: '一次放飛 3 盞閃耀的許願天燈緩緩升空！' }
      ];
let currentShopTab = 'furniture';
function renderShop() {
        if (!shopBodyEl) return;
        updateCoinUI();
        shopBodyEl.innerHTML = '';
        if (currentShopTab === 'workshop' && window.__v43Workshop) {
          const gridW = document.createElement('div');
          gridW.className = 'shop-grid';
          WORKSHOP_DEFS.forEach((u) => {
            const lv = v43Upgrades[u.id] || 0;
            const maxed = lv >= u.maxLv;
            const cost = maxed ? 0 : u.costs[lv];
            const canAfford = !maxed && (state.shellCoins || 0) >= cost;
            const card = document.createElement('div');
            card.className = 'shop-item' + (maxed ? ' owned' : '');
            card.innerHTML = `
              <div>
                <div class="shop-item-head"><span>${u.icon} ${u.name}</span><span style="font-size:0.75rem;color:#ffe08a;">Lv.${lv}/${u.maxLv}</span></div>
                <div class="shop-item-desc">${u.desc}</div>
              </div>
              <div class="shop-item-foot">
                <span class="shop-price">${maxed ? '✨ 已達滿級' : `🪙 ${cost} 貝殼幣`}</span>
              </div>
            `;
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'shop-buy-btn' + (maxed ? ' owned' : '');
            btn.textContent = maxed ? '✓ 滿級' : '🛠️ 升級';
            btn.disabled = maxed || !canAfford;
            btn.addEventListener('click', () => buyUpgrade(u.id));
            card.querySelector('.shop-item-foot').appendChild(btn);
            gridW.appendChild(card);
          });
          shopBodyEl.appendChild(gridW);
          return;
        }
        const items = SHOP_ITEMS.filter((it) => it.tab === currentShopTab);
        const grid = document.createElement('div');
        grid.className = 'shop-grid';
        items.forEach((it) => {
          const owned = !it.consumable && !!state.ownedShopItems[it.id];
          const canAfford = (state.shellCoins || 0) >= it.price;
          const card = document.createElement('div');
          card.className = 'shop-item' + (owned ? ' owned' : '');
          card.innerHTML = `
            <div>
              <div class="shop-item-head"><span>${it.icon} ${it.name}</span></div>
              <div class="shop-item-desc">${it.desc}</div>
            </div>
            <div class="shop-item-foot">
              <span class="shop-price">${owned ? '✓ 已擁有' : `🪙 ${it.price} 貝殼幣`}</span>
            </div>
          `;
          const btn = document.createElement('button');
          btn.type = 'button';
          if (owned) {
            btn.className = 'shop-buy-btn owned';
            btn.textContent = it.buildId ? '🔨 去佈置' : '👗 立即穿上';
            btn.addEventListener('click', () => {
              shopModal.classList.remove('open');
              if (it.buildId) {
                state.selectedBuildId = it.buildId;
                setBuildMode(true);
              } else if (it.outfitId) {
                state.outfitId = it.outfitId;
                applyAppearance();
                saveJournalProgress();
                showToast(`👗 已換上「${it.name}」！`, 2200);
              } else if (it.hatId) {
                state.hatId = it.hatId;
                applyAppearance();
                saveJournalProgress();
                showToast(`👒 已戴上「${it.name}」！`, 2200);
              }
            });
          } else {
            btn.className = 'shop-buy-btn' + (canAfford ? '' : ' poor');
            btn.textContent = canAfford ? '購買' : '貝殼幣不足';
            btn.addEventListener('click', () => {
              audio.init();
              if (!it.consumable && state.ownedShopItems[it.id]) return;
              if ((state.shellCoins || 0) < it.price) {
                showToast(`🪙 還差 ${it.price - (state.shellCoins || 0)} 貝殼幣！去完成島民委託、釣魚或撿貝殼就能賺幣喔`, 2800);
                return;
              }
              state.shellCoins -= it.price;
              if (!it.consumable) {
                state.ownedShopItems[it.id] = true;
              }
              updateCoinUI();
              // Save purchases and their equipped slot in the same write.
              if (it.outfitId) state.outfitId = it.outfitId;
              if (it.hatId) state.hatId = it.hatId;
              saveJournalProgress();
              audio.playShardCollect(4);
              spawnBurst(state.pos.clone().add(new THREE.Vector3(0, 1.3, 0)), 0xffd166, 20, 4.8);
              if (it.buildId) {
                state.selectedBuildId = it.buildId;
                renderBuildCatalog();
                showToast(`🎉 已解鎖家具「${it.icon} ${it.name}」！可在佈置模式中擺放`, 3200);
              } else if (it.outfitId) {
                applyAppearance();
                showToast(`👗 已購得並換上「${it.icon} ${it.name}」！`, 3000);
              } else if (it.hatId) {
                applyAppearance();
                showToast(`👒 已購得並戴上「${it.icon} ${it.name}」！`, 3000);
              } else if (it.id === 'pack_snacks') {
                cropSnacks += 5;
                saveFarmProgress();
                showToast(`🌻 獲得 5 份向日葵點心！（身上共 ${cropSnacks} 份）`, 2800);
              } else if (it.id === 'pack_fireworks') {
                shopModal.classList.remove('open');
                launchFireworksSalvo();
              } else if (it.id === 'pack_lantern') {
                shopModal.classList.remove('open');
                for (let k = 0; k < 3; k++) {
                  setTimeout(() => {
                    launchSkyLantern(state.pos.x + (k - 1) * 1.6, state.pos.y, state.pos.z + (k - 1) * 0.9);
                  }, k * 320);
                }
                showToast('🏮 3 盞祈願天燈緩緩升向夕陽星空！', 3000);
              }
              renderShop();
            });
          }
          card.querySelector('.shop-item-foot').appendChild(btn);
          grid.appendChild(card);
        });
        shopBodyEl.appendChild(grid);
      }
function openShopModal(tab) {
        if (!shopModal) return;
        audio.init();
        if (tab) currentShopTab = tab;
        if (shopTabsEl) {
          shopTabsEl.querySelectorAll('.s-tab').forEach((b) => b.classList.toggle('active', b.dataset.tab === currentShopTab));
        }
        mapModal.classList.remove('open');
        journalModal.classList.remove('open');
        renderShop();
        shopModal.classList.add('open');
      }
const COOK_RECIPES = [
        { id: 'pancake', icon: '🥞', name: '向日葵鬆餅', snacks: 1, coins: 0, buffType: 'speed', buffSec: 90, buffLabel: '🏃 輕盈疾走（跑速+25%）', desc: '蓬鬆金黃的晨光鬆餅，吃下後腳步變得輕快無比！' },
        { id: 'fishsoup', icon: '🍲', name: '夕陽鮮魚湯', snacks: 1, coins: 10, buffType: 'glide', buffSec: 90, buffLabel: '🪂 順風長翔（滑翔+25%）', desc: '鮮甜海魚熬煮的暖湯，讓滑翔翼乘風飛得更遠。' },
        { id: 'osmanthustea', icon: '🍵', name: '桂花海風茶', snacks: 0, coins: 15, buffType: 'charm', buffSec: 90, buffLabel: '🐾 動物親和（動物主動靠近）', desc: '清香茶氣能讓島上的兔子、狐狸與花貓都喜歡靠近你。' },
        { id: 'sundae', icon: '🍨', name: '海島草莓聖代', snacks: 1, coins: 15, buffType: 'speed', buffSec: 120, buffLabel: '🏃 輕盈疾走（跑速+25%）', desc: '冰涼酸甜的草莓聖代，最適合在海島跑跳探險！' },
        { id: 'grilledshell', icon: '🐚', name: '星光奶油烤扇貝', snacks: 0, coins: 20, buffType: 'glide', buffSec: 120, buffLabel: '🪂 順風長翔（滑翔+25%）', desc: '奶油焦香融合海潮氣息，御風滑翔充滿力量。' },
        { id: 'honeybread', icon: '🥐', name: '蜂蜜海鹽可頌', snacks: 1, coins: 12, buffType: 'charm', buffSec: 120, buffLabel: '🐾 動物親和（動物主動靠近）', desc: '剛出爐的酥脆可頌，連小鹿都會聞香跑來撒嬌。' },
        { id: 'bento', icon: '🍱', name: '夕陽群島野餐便當', snacks: 2, coins: 20, buffType: 'all', buffSec: 150, buffLabel: '✨ 全能海風祝福（跑速＆滑翔+22%）', desc: '集結海陸美味的豪華便當，是島民們最愛的伴手禮。' },
        { id: 'fondue', icon: '🫕', name: '極光星夜暖心鍋', snacks: 2, coins: 30, buffType: 'all', buffSec: 180, buffLabel: '✨ 全能海風祝福（跑速＆滑翔+22%）', desc: '適合在星空下享用的暖胃鍋物，全屬性祝福持續 3 分鐘！' }
      ];
const NPC_FAVORITE_DISH = {
        grandpa: 'fishsoup',
        grandma: 'pancake',
        captain: 'grilledshell',
        painter: 'sundae',
        scholar: 'fondue',
        teahost: 'osmanthustea'
      };
let currentCookTab = 'recipes';
function getTotalDishesCount() {
        return Object.values(state.dishBag || {}).reduce((s, n) => s + (n || 0), 0);
      }
function renderCookModal() {
        if (!cookBodyEl) return;
        if (cookSnackBalEl) cookSnackBalEl.textContent = String(cropSnacks);
        if (cookCoinBalEl) cookCoinBalEl.textContent = String(Math.max(0, Math.floor(state.shellCoins || 0)));
        cookBodyEl.innerHTML = '';

        if (currentCookTab === 'recipes') {
          const grid = document.createElement('div');
          grid.className = 'shop-grid';
          COOK_RECIPES.forEach((r) => {
            const ownedCount = state.dishBag[r.id] || 0;
            const okSnacks = cropSnacks >= r.snacks;
            const okCoins = (state.shellCoins || 0) >= r.coins;
            const canCook = okSnacks && okCoins;
            const costStr = [
              r.snacks > 0 ? `🌻 ${r.snacks} 點心` : '',
              r.coins > 0 ? `🪙 ${r.coins} 幣` : ''
            ].filter(Boolean).join(' ＋ ');
            const card = document.createElement('div');
            card.className = 'shop-item' + (ownedCount > 0 ? ' owned' : '');
            card.innerHTML = `
              <div>
                <div class="shop-item-head"><span>${r.icon} ${r.name}</span><span style="font-size:0.75rem;color:#ffe08a;">持有 ${ownedCount}</span></div>
                <div class="shop-item-desc">${r.desc}<br><span style="color:#9be8a8;">效果：${r.buffLabel}</span></div>
              </div>
              <div class="shop-item-foot">
                <span class="shop-price">${costStr}</span>
              </div>
            `;
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'shop-buy-btn' + (canCook ? '' : ' poor');
            btn.textContent = canCook ? '🍳 烹飪' : '材料不足';
            btn.addEventListener('click', () => {
              audio.init();
              if (cropSnacks < r.snacks || (state.shellCoins || 0) < r.coins) {
                showToast('🌻 點心或貝殼幣不足！去農場收成、釣魚或撿貝殼吧', 2600);
                return;
              }
              cropSnacks -= r.snacks;
              state.shellCoins -= r.coins;
              state.dishBag[r.id] = (state.dishBag[r.id] || 0) + 1;
              state.dishesCooked = (state.dishesCooked || 0) + 1;
              audio.field?.cook();
              updateCoinUI();
              saveFarmProgress();
              saveJournalProgress();
              audio.playShardCollect(3);
              spawnBurst(state.pos.clone().add(new THREE.Vector3(0, 1.2, 0)), 0xffd166, 16, 4.0);
              showToast(`🍳 香噴噴的「${r.icon} ${r.name}」出爐了！（可在背包享用或送給島民）`, 3000);
              renderCookModal();
            });
            card.querySelector('.shop-item-foot').appendChild(btn);
            grid.appendChild(card);
          });
          cookBodyEl.appendChild(grid);
        } else {
          const total = getTotalDishesCount();
          if (total === 0) {
            const empty = document.createElement('div');
            empty.className = 'j-item';
            empty.innerHTML = '<div class="j-item-title">🍱 料理背包還是空的</div><div class="j-item-sub">切換到「營火烹飪」做幾道料理吧！吃下去能獲得移動／滑翔／動物親和加成，還能走到島民身邊按「🎁 送料理禮物」換取好感度與回禮。</div>';
            cookBodyEl.appendChild(empty);
            return;
          }
          const grid = document.createElement('div');
          grid.className = 'shop-grid';
          COOK_RECIPES.forEach((r) => {
            const cnt = state.dishBag[r.id] || 0;
            if (cnt <= 0) return;
            const card = document.createElement('div');
            card.className = 'shop-item owned';
            card.innerHTML = `
              <div>
                <div class="shop-item-head"><span>${r.icon} ${r.name}</span><span>× ${cnt}</span></div>
                <div class="shop-item-desc">${r.buffLabel}（持續 ${r.buffSec} 秒）</div>
              </div>
              <div class="shop-item-foot">
                <span class="shop-price">可享用或送禮</span>
              </div>
            `;
            const eatBtn = document.createElement('button');
            eatBtn.type = 'button';
            eatBtn.className = 'shop-buy-btn';
            eatBtn.textContent = '😋 享用';
            eatBtn.addEventListener('click', () => {
              audio.init();
              state.dishBag[r.id] = Math.max(0, (state.dishBag[r.id] || 0) - 1);
              state.activeBuff = {
                type: r.buffType,
                label: `${r.icon} ${r.buffLabel.split('（')[0]}`,
                until: Date.now() + r.buffSec * 1000
              };
              saveJournalProgress();
              audio.playShardCollect(4);
              spawnHearts(state.pos.clone().add(new THREE.Vector3(0, 1.8, 0)), 6);
              cookModal.classList.remove('open');
              showToast(`😋 享用了「${r.name}」！獲得 ${r.buffLabel}`, 3200);
            });
            card.querySelector('.shop-item-foot').appendChild(eatBtn);
            grid.appendChild(card);
          });
          cookBodyEl.appendChild(grid);
        }
      }
function openCookModal(tab) {
        if (!cookModal) return;
        audio.init();
        if (tab) currentCookTab = tab;
        if (cookTabsEl) {
          cookTabsEl.querySelectorAll('.s-tab').forEach((b) => b.classList.toggle('active', b.dataset.tab === currentCookTab));
        }
        mapModal.classList.remove('open');
        journalModal.classList.remove('open');
        shopModal.classList.remove('open');
        renderCookModal();
        cookModal.classList.add('open');
      }
if (closeCookBtn) closeCookBtn.addEventListener('click', () => cookModal.classList.remove('open'));
if (cookModal) {
        cookModal.addEventListener('click', (e) => {
          if (e.target === cookModal) cookModal.classList.remove('open');
        });
      }
if (cookTabsEl) {
        cookTabsEl.querySelectorAll('.s-tab').forEach((tb) => {
          tb.addEventListener('click', () => {
            currentCookTab = tb.dataset.tab;
            cookTabsEl.querySelectorAll('.s-tab').forEach((b) => b.classList.toggle('active', b === tb));
            renderCookModal();
          });
        });
      }
function giftDishToNPC(npc) {
        const avail = COOK_RECIPES.filter((r) => (state.dishBag[r.id] || 0) > 0);
        if (!avail.length) {
          showToast('🍳 身上還沒有料理喔！去海灣營火做一道吧', 2400);
          return;
        }
        const favId = NPC_FAVORITE_DISH[npc.id];
        const chosen = avail.find((r) => r.id === favId) || avail[0];
        const isFav = chosen.id === favId;
        if(npc.motion) npc.motion.react('thanks');
        state.dishBag[chosen.id] = Math.max(0, (state.dishBag[chosen.id] || 0) - 1);
        state.giftsGiven = (state.giftsGiven || 0) + 1;
        state.npcAffinity[npc.id] = Math.min(5, (state.npcAffinity[npc.id] || 0) + (isFav ? 2 : 1));
        const giftCoins = isFav ? 45 : 25;
        awardShellCoins(giftCoins);
        audio.playShardCollect(isFav ? 5 : 3);
        spawnHearts(npc.group.position.clone().add(new THREE.Vector3(0, 2.0, 0)), isFav ? 8 : 5);
        spawnBurst(npc.group.position.clone().add(new THREE.Vector3(0, 1.5, 0)), 0xffa6c1, 16, 4.0);
        const aff = state.npcAffinity[npc.id];
        const hearts = '❤️'.repeat(aff) + '🤍'.repeat(5 - aff);
        state.whisperTitle = `${chosen.icon} 送禮給 ${npc.name}（${hearts}）`;
        state.whisperText = isFav
          ? `「哇！這正是我最喜歡的「${chosen.name}」！太感動了，這 ${giftCoins} 貝殼幣回禮一定要收下！」`
          : `「謝謝你親手做的「${chosen.name}」，吃起來充滿海島的陽光味道呢！這是給你的 ${giftCoins} 貝殼幣小回禮。」`;
        state.whisperTimer = 5.8;
        showToast(`🎁 送出「${chosen.name}」給 ${npc.name}！好感度提升（+${giftCoins} 🪙）`, 3400);
      }
if (giftBtn) {
        giftBtn.addEventListener('click', () => {
          audio.init();
          if (state.nearestInteract && state.nearestInteract.type === 'npc' && state.nearestInteract.valid55()) {
            giftDishToNPC(state.nearestInteract.npc);
          }
        });
      }
const PIANO_NOTES = [
        { label: 'C4', key: 'A', freq: 261.63 },
        { label: 'D4', key: 'S', freq: 293.66 },
        { label: 'E4', key: 'D', freq: 329.63 },
        { label: 'G4', key: 'F', freq: 392.00 },
        { label: 'A4', key: 'G', freq: 440.00 },
        { label: 'C5', key: 'H', freq: 523.25 },
        { label: 'D5', key: 'J', freq: 587.33 },
        { label: 'E5', key: 'K', freq: 659.25 },
        { label: 'G5', key: 'L', freq: 783.99 },
        { label: 'A5', key: ';', freq: 880.00 },
        { label: 'C6', key: "'", freq: 1046.50 },
        { label: 'D6', key: '↵', freq: 1174.66 }
      ];
let pianoAutoTimer = null;
const pianoKeyBtns = [];
function triggerPianoKey(idx) {
        const note = PIANO_NOTES[idx];
        if (!note) return;
        audio.init();
        audio.playPianoNote(note.freq);
        const btn = pianoKeyBtns[idx];
        if (btn) {
          btn.classList.add('active');
          setTimeout(() => btn.classList.remove('active'), 180);
        }
        spawnBurst(state.pos.clone().add(new THREE.Vector3((Math.random() - 0.5) * 1.4, 2.0, (Math.random() - 0.5) * 1.4)), 0xffe082, 5, 2.4);
      }
if (pianoKeysEl) {
        PIANO_NOTES.forEach((n, idx) => {
          const kBtn = document.createElement('button');
          kBtn.type = 'button';
          kBtn.className = 'p-key';
          kBtn.innerHTML = `<span>${n.label}</span><span class="p-key-sub">${n.key}</span>`;
          kBtn.addEventListener('touchstart', (e) => { e.preventDefault(); triggerPianoKey(idx); }, { passive: false });
          kBtn.addEventListener('mousedown', (e) => { e.preventDefault(); triggerPianoKey(idx); });
          pianoKeysEl.appendChild(kBtn);
          pianoKeyBtns.push(kBtn);
        });
      }
function stopPianoAuto() {
        if (pianoAutoTimer) {
          clearInterval(pianoAutoTimer);
          pianoAutoTimer = null;
        }
        if (pianoAutoBtn) pianoAutoBtn.textContent = '🎶 自動合奏小夜曲';
      }
if (pianoAutoBtn) {
        const melody = [5, 7, 8, 9, 8, 7, 5, 3, 4, 5, 7, 5, 4, 3, 2, 0];
        let mStep = 0;
        pianoAutoBtn.addEventListener('click', () => {
          audio.init();
          if (pianoAutoTimer) {
            stopPianoAuto();
            return;
          }
          pianoAutoBtn.textContent = '⏸️ 停止合奏';
          triggerPianoKey(melody[mStep % melody.length]);
          mStep++;
          pianoAutoTimer = setInterval(() => {
            if (!pianoModal || !pianoModal.classList.contains('open')) { stopPianoAuto(); return; }
            triggerPianoKey(melody[mStep % melody.length]);
            mStep++;
          }, 420);
        });
      }
function openPianoModal() {
        if (!pianoModal) return;
        audio.init();
        mapModal.classList.remove('open');
        journalModal.classList.remove('open');
        shopModal.classList.remove('open');
        cookModal.classList.remove('open');
        pianoModal.classList.add('open');
      }
if (closePianoBtn) closePianoBtn.addEventListener('click', () => { stopPianoAuto(); pianoModal.classList.remove('open'); });
if (pianoModal) {
        pianoModal.addEventListener('click', (e) => {
          if (e.target === pianoModal) { stopPianoAuto(); pianoModal.classList.remove('open'); }
        });
      }
window.addEventListener('keydown', (e) => {
        if (!pianoModal || !pianoModal.classList.contains('open')) return;
        const kMap = { KeyA:0, KeyS:1, KeyD:2, KeyF:3, KeyG:4, KeyH:5, KeyJ:6, KeyK:7, KeyL:8, Semicolon:9, Quote:10, Enter:11 };
        if (e.code in kMap) {
          e.preventDefault();
          triggerPianoKey(kMap[e.code]);
        }
      });
const MERCHANT_POOL = [
        { id: 'furn_piano', icon: '🎹', name: '夕陽三角鋼琴（隨處可彈）', price: 110, buildId: 'piano', desc: '可擺放在私宅草坪或客廳裡的白色三角鋼琴，走到旁邊就能彈奏！' },
        { id: 'furn_carousel', icon: '🎠', name: '星光音樂木馬', price: 135, buildId: 'carousel', desc: '商船限定的旋轉星光小木馬，會緩緩旋轉點亮夕陽夜晚。' },
        { id: 'outfit_sunsetsilk', icon: '🌅', name: '晚霞流金長袍', price: 95, outfitId: 'sunsetsilk', desc: '星光商船帶來的限量晚霞配色旅人裝束。' },
        { id: 'hat_starcrown', icon: '👑', name: '群星黃金王冠', price: 120, hatId: 'starcrown', desc: '閃耀金色微光的五芒星王冠頭飾。' },
        { id: 'merch_feast', icon: '🍱', name: '星光野餐補給組', price: 45, consumable: true, desc: '一次獲得 +4 份點心與 1 份「夕陽群島野餐便當」！' }
      ];
function todayOnMerchantShip() {
        const seed = window.__dailyChest ? window.__dailyChest.todayKey.split('-').reduce((a, b) => a + parseInt(b, 10), 0) : 1;
        return [
          MERCHANT_POOL[seed % 4],
          MERCHANT_POOL[(seed + 1) % 4],
          MERCHANT_POOL[4]
        ];
      }
function renderMerchantModal() {
        if (!merchantBodyEl) return;
        if (merchCoinBalEl) merchCoinBalEl.textContent = String(Math.max(0, Math.floor(state.shellCoins || 0)));
        merchantBodyEl.innerHTML = '';

        const chestInfo = document.createElement('div');
        chestInfo.className = 'j-item';
        const gotToday = window.__dailyChest && state.dailyChestDate === window.__dailyChest.todayKey;
        chestInfo.innerHTML = `<div class="j-item-title">🎁 今日黃金貝殼寶箱線索</div><div class="j-item-sub">${gotToday ? '✅ 今天的黃金寶箱（+120 🪙）已經領取完畢，明天再來尋寶！' : `船長密報：今天「${window.__dailyChest ? window.__dailyChest.spotName : '秘境離島'}」出現了發光黃金寶箱，打開可拿 +120 🪙 貝殼幣！`}</div>`;
        merchantBodyEl.appendChild(chestInfo);

        const rotated = todayOnMerchantShip();
        const grid = document.createElement('div');
        grid.className = 'shop-grid';
        rotated.forEach((it) => {
          const owned = !it.consumable && !!state.ownedShopItems[it.id];
          const canAfford = (state.shellCoins || 0) >= it.price;
          const card = document.createElement('div');
          card.className = 'shop-item' + (owned ? ' owned' : '');
          card.innerHTML = `
            <div>
              <div class="shop-item-head"><span>${it.icon} ${it.name}</span></div>
              <div class="shop-item-desc">${it.desc}</div>
            </div>
            <div class="shop-item-foot">
              <span class="shop-price">${owned ? '✓ 已擁有' : `🪙 ${it.price} 貝殼幣`}</span>
            </div>
          `;
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'shop-buy-btn' + (owned ? ' owned' : (canAfford ? '' : ' poor'));
          btn.textContent = owned ? '✓ 已珍藏' : (canAfford ? '商船購買' : '貝殼幣不足');
          btn.addEventListener('click', () => {
            audio.init();
            if (!it.consumable && state.ownedShopItems[it.id]) return;
            if ((state.shellCoins || 0) < it.price) {
              showToast(`🪙 還差 ${it.price - (state.shellCoins || 0)} 貝殼幣！`, 2400);
              return;
            }
            state.shellCoins -= it.price;
            if (!it.consumable) state.ownedShopItems[it.id] = true;
            updateCoinUI();
            audio.playShardCollect(4);
            if (it.buildId) {
              state.selectedBuildId = it.buildId;
              renderBuildCatalog();
              showToast(`🎉 從商船購得「${it.name}」！可在佈置模式中擺放`, 3200);
            } else if (it.outfitId) {
              state.outfitId = it.outfitId;
              applyAppearance();
              showToast(`🌅 已換上「${it.name}」！`, 2800);
            } else if (it.hatId) {
              state.hatId = it.hatId;
              applyAppearance();
              showToast(`👑 已戴上「${it.name}」！`, 2800);
            } else if (it.id === 'merch_feast') {
              cropSnacks += 4;
              state.dishBag['bento'] = (state.dishBag['bento'] || 0) + 1;
              saveFarmProgress();
              showToast('🍱 獲得 4 份點心與 1 份夕陽群島野餐便當！', 3000);
            }
            saveJournalProgress();
            renderMerchantModal();
          });
          card.querySelector('.shop-item-foot').appendChild(btn);
          grid.appendChild(card);
        });
        merchantBodyEl.appendChild(grid);
      }
function openMerchantModal() {
        if (!merchantModal) return;
        audio.init();
        mapModal.classList.remove('open');
        journalModal.classList.remove('open');
        shopModal.classList.remove('open');
        cookModal.classList.remove('open');
        renderMerchantModal();
        merchantModal.classList.add('open');
      }
if (closeMerchantBtn) closeMerchantBtn.addEventListener('click', () => merchantModal.classList.remove('open'));
if (merchantModal) {
        merchantModal.addEventListener('click', (e) => {
          if (e.target === merchantModal) merchantModal.classList.remove('open');
        });
      }
if (shopBtn) shopBtn.addEventListener('click', () => openShopModal());
if (closeShopBtn) closeShopBtn.addEventListener('click', () => shopModal.classList.remove('open'));
if (shopModal) {
        shopModal.addEventListener('click', (e) => {
          if (e.target === shopModal) shopModal.classList.remove('open');
        });
      }
if (shopTabsEl) {
        shopTabsEl.querySelectorAll('.s-tab').forEach((tb) => {
          tb.addEventListener('click', () => {
            currentShopTab = tb.dataset.tab;
            shopTabsEl.querySelectorAll('.s-tab').forEach((b) => b.classList.toggle('active', b === tb));
            renderShop();
          });
        });
      }
const NPC_QUESTS = [
        {
          npcId: 'grandpa', npcName: '守燈塔爺爺', icon: '🐚', title: '海風裡的貝殼風鈴', reward: 80,
          desc: '沿著沙灘收集 3 枚閃亮的夕陽貝殼。',
          askLine: '「我想幫燈塔門廊掛一串新風鈴！能幫我撿 3 枚沙灘上發光的夕陽貝殼嗎？我會送你 80 貝殼幣當謝禮喔！」',
          doneLine: '「太美了，海風一吹就會響起溫柔的聲音！這 80 貝殼幣請收下，去海濱貝殼小店挑件喜歡的吧。」',
          progress: () => ({ cur: Math.min(3, state.shellsCollected), goal: 3 })
        },
        {
          npcId: 'grandma', npcName: '農莊婆婆', icon: '🌻', title: '向日葵豐收派對', reward: 75, bonusText: '3 份點心',
          desc: '在小農莊採收 2 次作物，或餵食 1 次島上動物。',
          askLine: '「菜圃裡的向日葵跟草莓正等著收成呢！採收 2 次作物（或餵 1 隻小動物）再來找我，婆婆送你 75 貝殼幣跟點心！」',
          doneLine: '「聞到剛收成的香氣了！這 75 貝殼幣和 3 份熱騰騰的向日葵點心都送給你！」',
          progress: () => ({ cur: Math.min(2, totalHarvested + (state.animalsFed || 0) * 2), goal: 2 }),
          onComplete: () => { cropSnacks += 3; saveFarmProgress(); }
        },
        {
          npcId: 'captain', npcName: '海灣老船長', icon: '🎣', title: '夕陽海灣的鮮魚', reward: 90,
          desc: '在海邊或船上釣起 2 尾海魚（或撈起 1 封漂流瓶）。',
          askLine: '「今天的浪頭特別平靜，正適合海釣！去釣起 2 尾魚或撈 1 封漂流瓶回來，老船長給你 90 貝殼幣！」',
          doneLine: '「哈哈，好身手！這片海果然很喜歡你，90 貝殼幣拿去海濱小店好好犒賞自己吧！」',
          progress: () => ({ cur: Math.min(2, state.fishCaught + state.bottlesRead * 2), goal: 2 })
        },
        {
          npcId: 'painter', npcName: '寫生旅人少女', icon: '🎨', title: '海島家園的靈感', reward: 85,
          desc: '親手佈置 2 件家具，或開啟拍照模式留影 1 次。',
          askLine: '「我正在收集夕陽島的風景靈感！如果你親手佈置 2 件家具，或用相機拍下 1 張風景照，我送你 85 貝殼幣喔！」',
          doneLine: '「太棒了，你的佈置跟構圖讓整座島更有故事感了！這 85 貝殼幣是我的小謝禮！」',
          progress: () => ({ cur: Math.min(2, state.placedCount + (state.photosTaken || 0) * 2), goal: 2 })
        },
        {
          npcId: 'scholar', npcName: '觀星學者', icon: '🏮', title: '星光之下的祈願', reward: 100,
          desc: '放飛 1 盞許願天燈，或施放 1 次夕陽煙火。',
          askLine: '「我想記錄天燈或煙火劃過群島夜空的軌跡！幫我放飛 1 盞天燈或施放 1 次煙火，我準備了 100 貝殼幣研究謝禮。」',
          doneLine: '「真是令人屏息的光芒！這 100 貝殼幣請收下，願星光指引你的每一段航程。」',
          progress: () => ({ cur: Math.min(1, state.lanternsLaunched + state.fireworksLaunched), goal: 1 })
        },
        {
          npcId: 'teahost', npcName: '茶屋老闆娘', icon: '🚂', title: '環島慢旅的見聞', reward: 110,
          desc: '搭乘 1 次環島觀光小火車或海濱夕陽摩天輪。',
          askLine: '「聽說本島最近多了環島小火車跟嘉年華摩天輪！去搭一次回來跟我分享風景，送你 110 貝殼幣喔！」',
          doneLine: '「聽你說得我都想去搭一趟了！這 110 貝殼幣請收下，隨時歡迎回來喝杯桂花茶。」',
          progress: () => ({ cur: (state.trainRidden || state.ferrisRidden) ? 1 : 0, goal: 1 })
        }
      ];
function getQuestStatus(npcId) {
        const st = state.questState[npcId] || 'available';
        if (st === 'done') return 'done';
        const q = NPC_QUESTS.find((x) => x.npcId === npcId);
        if (!q) return 'done';
        const p = q.progress();
        if (st === 'active' && p.cur >= p.goal) return 'ready';
        return st;
      }
function teleportToSpot(name, x, z, fixedY, stampId) {
        if(state.cinematicTimer>0)return;
        islandPower.wake();
        VillaCamera.change();
        clearTravel55();
        // The map icon describes a landmark. Arrive on the approach, clear of its walls.
        if(stampId==='hometerrace'&&x===-88&&z===86){
          x=INTERIOR_X;z=INTERIOR_Z+11.75;state.camYaw=0;state.camPitch=.3;state.facing=Math.PI;
        }
        if(stampId==='village' && z===22) z=24.5;
        if(stampId==='waterfall') x=-10;
        if(stampId==='lighthouse') z=-37.5;
        if(stampId==='ruins') z=17.65;
        if(stampId==='flowerfield') z=-120.5;
        if(stampId==='teahouse') z=163.65;
        if(stampId==='jellyfish'){
          z=146;
          state.camYaw=0;
          state.facing=Math.PI;
          state.camPitch=-.07;
        }
        streamScenery(x,z,true);
        if (state.inHouse) {
          state.inHouse = false;
        isInsideHouseFlag = false;
          if (window.__interiorRoom) { if (window.__interiorRoom.group) window.__interiorRoom.group.visible = false; if (window.__interiorRoom.light) window.__interiorRoom.light.intensity = 0; } indoorBuilds.forEach((b) => { if (b.mesh) b.mesh.visible = false; });
        }
        if (state.ferrisRiding) state.ferrisRiding = false;
        if (state.trainRiding) state.trainRiding = false;
        if (state.balloonRiding) state.balloonRiding = false;
        if (state.sittingSpot) state.sittingSpot = null;
        if (state.sailing) state.sailing = false;
        if (state.fishingPhase !== 'idle') stopFishing(true);

        // Check the destination against this save's furniture, gates and moving NPCs.
        const originX=x,originZ=z,level=fixedY||0;
        let ty=getWalkableHeight(x,z,level),found=false;
        collectContacts7({x,y:ty,z},false,8);
        for(let ring=0;ring<=12&&!found;ring++){
          const n=Math.max(1,ring*6);
          for(let j=0;j<n;j++){
            const a=2*Math.PI*j/n;
            const px=originX+.55*ring*Math.sin(a),pz=originZ+.55*ring*Math.cos(a);
            const h=getWalkableHeight(px,pz,level);
            if(h<WATER_LEVEL+.12||Math.abs(h-ty)>2.25||!bodyClear7(px,h,pz))continue;
            x=px;z=pz;ty=h;found=true;break;
          }
        }
        state.pos.set(x,Math.max(WATER_LEVEL+.04,ty)+.015,z);
        if(stampId==='starship'||stampId==='shipwreck'){
          const subject=stampId==='starship'?starMooring:wreckSite;
          state.camYaw=Math.atan2(x-subject.x,z-subject.z);
          state.facing=state.camYaw+Math.PI;
          state.camPitch=stampId==='starship' ? .048 : .23;
        }
        const skyArrival55=ty>32 && Math.hypot(x-SKY_ISLAND_X,z-SKY_ISLAND_Z)<14.3;
        balloonState.atSky=skyArrival55;
        balloonState.targetY=balloonState.y=skyArrival55?SKY_ISLAND_Y:balloonGroundY;
        positionBalloon(balloonState.y);
        state.vel.set(0, 0, 0);
        state.gliding = false;
        state.grounded = true;
        if (stampId && !state.stampsLog[stampId]) {
          state.stampsLog[stampId] = true;
          saveJournalProgress();
        }
        mapModal.classList.remove('open');
        audio.playShardCollect(5);
        spawnBurst(new THREE.Vector3(x, ty + 1.2, z), 0xffe484, 24, 5.8);
        spawnExpandingRing(new THREE.Vector3(x, ty + 0.25, z), 0xffe066, 0.5, 4.2, 0.9);
        if (typeof resolveOutdoorCollisions3D === 'function' && !state.inHouse) resolveOutdoorCollisions3D(state.pos, state.vel);
        showToast(`✨ 已瞬間傳送至「${name}」！`, 2600);
        updateWishTracker();
      }
function populateMapTeleports() {
        if (!mapTpGridEl) return;
        mapTpGridEl.innerHTML = '';
        const spots = [
          { icon: '🎡', name: '夕陽摩天輪嘉年華', x: 102, z: -38, fixedY: undefined, id: 'carnival' },
          { icon: '🏡', name: '海景別墅・前庭', x: -88, z: 86, fixedY: undefined, id: 'hometerrace' },
          { icon: '🏠', name: '海景別墅・玄關', x: INTERIOR_X, z: INTERIOR_Z + 3.6, fixedY: INTERIOR_Y, id: 'homeindoor' },
          { icon: '🚢', name: '每日星光商船', x: 37, z: 55, fixedY: undefined, id: 'starship' },
          { icon: '🚂', name: '海灣小火車車站', x: window.__trainStations[0].x, z: window.__trainStations[0].z, fixedY: undefined, id: 'village' },
          ...ISLAND_STAMPS.filter((s) => s.id !== 'carnival' && s.id !== 'hometerrace')
        ];
        spots.forEach((st) => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'map-tp-btn';
          btn.textContent = `${st.icon} ${st.name}`;
          btn.addEventListener('click', () => {
            if (st.id === 'homeindoor') { enterHouse(); return; }
            teleportToSpot(st.name, st.x, st.z, st.fixedY, st.id);
          });
          mapTpGridEl.appendChild(btn);
        });
      }
loadSavedBuilds();
renderBuildCatalog();
updateWishTracker();
const footprintPool = [];
let footprintCursor = 0;
{
        const fpGeo = new THREE.CircleGeometry(0.16, 10);
        fpGeo.rotateX(-Math.PI * 0.5);
        for (let i = 0; i < 36; i++) {
          const mat = new THREE.MeshBasicMaterial({
            color: 0x8f724d,
            transparent: true,
            opacity: 0,
            depthWrite: false
          });
          const m = new THREE.Mesh(fpGeo, mat);
          m.scale.set(0.75, 1, 1.35);
          m.visible = false;
          scene.add(m);
          footprintPool.push({ mesh: m, mat, life: 0, maxLife: 5.5 });
        }
      }
function spawnFootprint(x, y, z, yaw, isSand) {
        const fp = footprintPool[footprintCursor];
        footprintCursor = (footprintCursor + 1) % footprintPool.length;
        fp.mesh.position.set(x, y + 0.045, z);
        fp.mesh.rotation.y = yaw;
        fp.mat.color.setHex(isSand ? 0x9b7a50 : 0x4b6336);
        fp.mat.opacity = isSand ? 0.52 : 0.34;
        fp.life = fp.maxLife;
        fp.mesh.visible = true;
      }
const windStreakPool = [];
let windStreakCursor = 0;
{
        const wsGeo = new THREE.BoxGeometry(0.035, 0.035, 1.85);
        for (let i = 0; i < 18; i++) {
          const mat = new THREE.MeshBasicMaterial({
            color: 0xfff3d1,
            transparent: true,
            opacity: 0,
            depthWrite: false
          });
          const m = new THREE.Mesh(wsGeo, mat);
          m.visible = false;
          scene.add(m);
          windStreakPool.push({ mesh: m, mat, vel: new THREE.Vector3(), life: 0, maxLife: 0.45 });
        }
      }
function spawnWindStreak(origin, dirX, dirZ, golden) {
        const ws = windStreakPool[windStreakCursor];
        windStreakCursor = (windStreakCursor + 1) % windStreakPool.length;
        ws.mesh.position.copy(origin);
        ws.mesh.rotation.y = Math.atan2(dirX, dirZ);
        ws.vel.set(-dirX * 14, -1.2, -dirZ * 14);
        ws.mat.color.setHex(golden ? 0xffe082 : 0xf4fbff);
        ws.mat.opacity = 0.62;
        ws.life = ws.maxLife;
        ws.mesh.visible = true;
      }
const breezeMotes = [];
{
        const moteGeo = new THREE.PlaneGeometry(0.14, 0.14);
        const moteColors = [0xffe7b8, 0xffc6d9, 0xfff8e6, 0xffe0a3];
        for (let i = 0; i < 28; i++) {
          const mat = new THREE.MeshBasicMaterial({
            color: moteColors[i % moteColors.length],
            transparent: true,
            opacity: 0.68,
            side: THREE.DoubleSide,
            depthWrite: false
          });
          const m = new THREE.Mesh(moteGeo, mat);
          scene.add(m);
          breezeMotes.push({
            mesh: m,
            offX: (Math.random() - 0.5) * 32,
            offY: 0.8 + Math.random() * 8.5,
            offZ: (Math.random() - 0.5) * 32,
            phase: Math.random() * Math.PI * 2,
            speed: 0.7 + Math.random() * 0.9
          });
        }
      }
function updateFriendCounter() {
        const total = Object.values(state.befriendedSpecies).filter(Boolean).length;
        friendCountEl.textContent = `🐾 ${total}/6`;
        return total;
      }
const FISH_CATCHES = [
        { id: 'tai', name: '夕陽鯛魚', icon: '🐟', minCm: 24, maxCm: 48, desc: '鱗片閃著晚霞般的橘金色光芒！' },
        { id: 'butterfly', name: '珊瑚蝶魚', icon: '🐠', minCm: 14, maxCm: 26, desc: '帶著珊瑚海灣的蔚藍條紋，非常有活力！' },
        { id: 'puffer', name: '圓滾小河豚', icon: '🐡', minCm: 16, maxCm: 32, desc: '氣鼓鼓地吐了個泡泡，可愛極了！' },
        { id: 'shrimp', name: '透明海蝦', icon: '🦐', minCm: 8, maxCm: 15, desc: '在夕陽光裡幾乎像水晶一樣清澈！' },
        { id: 'starfin', name: '星光藍鰭魚', icon: '🌟', minCm: 42, maxCm: 76, desc: '傳說只有在黃昏與夜色交界時才會現身！' },
        { id: 'seahorse', name: '櫻花海馬', icon: '🌸', minCm: 9, maxCm: 18, desc: '乘著櫻花遺跡飄落的海風花瓣游來。' },
        { id: 'koi', name: '黃金海錦鯉', icon: '🎏', minCm: 35, maxCm: 64, desc: '帶著暖陽祝福的稀有金鱗魚，據說看見會帶來好運！' },
        { id: 'jelly', name: '月光水母', icon: '🪼', minCm: 18, maxCm: 34, desc: '傘蓋泛著淡淡藍紫微光，放回海裡時輕輕閃了一下。' },
        { id: 'starfish', name: '琉璃海星', icon: '⭐', minCm: 12, maxCm: 24, desc: '像一塊掉進海裡的夕陽碎片，手感溫潤。' },
        { id: 'pearl', name: '深海珍珠貝', icon: '🦪', minCm: 15, maxCm: 28, desc: '打開貝殼時映出一點柔和的銀白月光！' }
      ];
const BOTTLE_STORIES = [
        '「給撿到瓶子的旅人：如果聽見燈塔鐘聲，別忘了抬頭看北峰瀑布上的晚霞。」',
        '「老船長年輕時曾在東岸海蝕拱門下躲過暴風雨，從此把海風護符藏在沉船旁。」',
        '「西岸古遺跡的花貓其實會數日晷的影子，只要給牠一點小點心就會跟著你走。」',
        '「農莊婆婆的向日葵種子，是三十年前從南方珊瑚島漂流過來的呢。」',
        '「夜晚坐在珊瑚島營火旁聽海浪聲時，連遠方山脈都像在輕輕呼吸。」',
        '「據說在西南外海的火山岩間，湧出著終年溫暖的碧綠露天溫泉…」',
        '「西北風車花田島上的紅頂風車，每轉滿一百圈就會把花香吹回主島。」',
        '「東北方的星光水晶洞窟裡，那些紫藍色晶簇其實記錄著過去百年的星圖。」',
        '「正南方的水上茶屋，每逢黃昏都會替遠航的旅人留一壺剛泡好的桂花海風茶。」',
        '「如果在外海聽見低沉溫柔的鯨歌，記得轉頭看看海面——星光大鯨正陪你同行。」'
      ];
const ISLAND_STAMPS = [
        { id: 'village', name: '海灣小村落', icon: '🏡', x: 0, z: 22, r: 24, poem: '炊煙與海風交織的溫暖起點。' },
        { id: 'lighthouse', name: '山頂燈塔岬', icon: '🗼', x: 22, z: -44, r: 18, poem: '守望整片夕陽群島的金色高塔。' },
        { id: 'coral', name: '南海珊瑚離島', icon: '🏝️', x: 24, z: 68, r: 24, poem: '吊橋彼端的白沙營火與大海龜。' },
        { id: 'waterfall', name: '北峰飛瀑懸崖', icon: '🌊', x: -8, z: -72, r: 24, poem: '雲霧與飛瀑之間最高的滑翔起飛台。' },
        { id: 'ruins', name: '西岸櫻花遺跡', icon: '🌸', x: -76, z: 12, r: 26, poem: '花瓣紛飛的古老日晷與親人花貓。' },
        { id: 'shipwreck', name: '東岸沉船秘境', icon: '⚓', x: 140, z: 16, r: 30, poem: '穿過天然海蝕拱門才能抵達的藏寶灣。' },
        { id: 'hotspring', name: '露天溫泉火山島', icon: '♨️', x: -148, z: 138, r: 34, poem: '碧綠地熱暖湯與嫋嫋白煙的療癒秘境。' },
        { id: 'flowerfield', name: '海上風車花田島', icon: '🌷', x: -154, z: -126, r: 36, poem: '紅頂風車守護著一望無際的彩色花海。' },
        { id: 'crystal', name: '星光水晶洞窟島', icon: '💎', x: 146, z: -138, r: 36, poem: '閃耀紫藍微光的星辰水晶與觀星高台。' },
        { id: 'teahouse', name: '漂浮燈籠水上茶屋', icon: '🏮', x: -12, z: 166, r: 30, poem: '荷花水燈環繞的靜謐茶亭，可放飛許願天燈。' },
        { id: 'skyisland', name: '雲端浮空島', icon: '🎈', x: -48, z: 44, r: 15, fixedY: 44.8, poem: '搭乘紅白熱氣球抵達的高空聖域，可一躍滑翔俯瞰整片群島。' },
        { id: 'jellyfish', name: '發光水母灣', icon: '🪼', x: 142, z: 134, r: 32, poem: '沉沒古老石門間飄浮著十二隻夢幻發光水母的東南秘境。' },
        { id: 'carnival', name: '夕陽嘉年華離島', icon: '🎡', x: 102, z: -38, r: 26, poem: '跨過海濱木棧橋就能抵達的摩天輪與節慶攤位半島。' },
        { id: 'hometerrace', name: '海景別墅', icon: '🏡', x: -93, z: 85, r: 29, poem: '木梯通往星光陽台，後門外是有花香的院子。' }
      ];
populateMapTeleports();
function stopFishing(silent = false) {
        state.fishingPhase = 'idle';
        state.fishingTimer = 0;
        fishingRodGroup.visible = false;
        bobberGroup.visible = false;
        fishLine.visible = false;
        fishBtn.classList.remove('biting');
        if (!silent) showToast('🎣 收起了釣竿', 1600);
      }
function findFishingWaterPoint() {
        const baseYaw = state.sailing ? (boatState.yaw + Math.PI * 0.5) : state.facing;
        const originX = state.sailing ? boatState.x : state.pos.x;
        const originZ = state.sailing ? boatState.z : state.pos.z;
        const offsets = [0, 0.5, -0.5, 1.0, -1.0, Math.PI];
        for (let i = 0; i < offsets.length; i++) {
          const ang = baseYaw + offsets[i];
          const tx = originX + Math.sin(ang) * 5.2;
          const tz = originZ + Math.cos(ang) * 5.2;
          if (getTerrainHeight(tx, tz) < -0.15 && clearLine55(tx,WATER_LEVEL,tz)) {
            return { x: tx, z: tz, yaw: ang };
          }
        }
        return null;
      }
fishBtn.addEventListener('click', () => {
        audio.init();
        if (state.fishingPhase === 'idle') {
          const waterPt = fish55()?findFishingWaterPoint():null;
          if (!waterPt) {
            showToast('🌊 再靠近水邊一點就能拋竿釣魚喔！', 2200);
            return;
          }
          if (!state.sailing) state.facing = waterPt.yaw;
          state.fishingPhase = 'waiting';
          state.fishingTimer = 2.6 + Math.random() * 2.6;
          state.bobberPos.set(waterPt.x, WATER_LEVEL, waterPt.z);
          fishingRodGroup.visible = true;
          bobberGroup.visible = true;
          fishLine.visible = true;
          bobberGroup.position.copy(state.bobberPos);
          audio.playSplash();
          spawnExpandingRing(new THREE.Vector3(waterPt.x, WATER_LEVEL + 0.08, waterPt.z), 0xffffff, 0.25, 1.8, 0.7);
          showToast('🎣 拋竿完成！等浮標下沉起水花時點擊收線', 2600);
        } else if (state.fishingPhase === 'waiting') {
          stopFishing(false);
        } else if (state.fishingPhase === 'biting') {
          const bp = state.bobberPos.clone();
          stopFishing(true);
          audio.playShardCollect(3);
          spawnBurst(new THREE.Vector3(bp.x, WATER_LEVEL + 0.5, bp.z), 0x8be9fd, 18, 4.5);
          spawnExpandingRing(new THREE.Vector3(bp.x, WATER_LEVEL + 0.08, bp.z), 0xffe066, 0.3, 2.6, 0.7);

          // 30% chance to fish up a Message in a Bottle, 70% chance for a fish (+1 treat for cats/animals!)
          if (Math.random() < 0.32) {
            const bIdx = state.bottlesRead % BOTTLE_STORIES.length;
            const story = BOTTLE_STORIES[bIdx];
            state.bottlesRead++;
            if (!state.bottlesLog.includes(bIdx)) state.bottlesLog.push(bIdx);
            saveJournalProgress();
            state.whisperTitle = `🍾 撈起漂流瓶（第 ${bIdx + 1} 封）`;
            state.whisperText = story;
            state.whisperTimer = 6.5;
            awardShellCoins(25);
            showToast('🍾 釣到一封神秘的「漂流瓶」！已收錄手冊（+25 🪙）', 3200);
          } else {
            const WEATHER_LEGENDS = {
              rain: { id: 'rainbow_koi', name: '🌈 彩虹錦鯉王', icon: '👑', minCm: 82, maxCm: 120, desc: '細雨彩虹時才現身的傳說錦鯉王，已游進海灣星光生態池！', legend: true },
              meteor: { id: 'star_whale_fry', name: '🌌 星夜幻月魚王', icon: '🌟', minCm: 90, maxCm: 135, desc: '流星雨之夜降臨的星辰魚王，已游進海灣星光生態池！', legend: true },
              firefly: { id: 'firefly_dragon', name: '✨ 螢火金龍魚', icon: '🐉', minCm: 78, maxCm: 112, desc: '伴隨漫天螢火起舞的金色魚王，已游進海灣星光生態池！', legend: true }
            };
            const leg = WEATHER_LEGENDS[state.weatherMode];
            const c = (leg && Math.random() < 0.38) ? leg : FISH_CATCHES[Math.floor(Math.random() * FISH_CATCHES.length)];
            const cm = Math.round(c.minCm + Math.random() * (c.maxCm - c.minCm));
            state.fishCaught++;
            const prev = state.fishLog[c.id] || { count: 0, maxCm: 0 };
            state.fishLog[c.id] = { count: prev.count + 1, maxCm: Math.max(prev.maxCm, cm) };
            if (window.__bayAquarium) window.__bayAquarium.sync();
            cropSnacks += 1;
            saveFarmProgress();
            saveJournalProgress();
            state.whisperTitle = `${c.icon} 釣到「${c.name}」（${cm} cm）！`;
            state.whisperText = `${c.desc}（已登錄海釣圖鑑並打包 1 份小點心）`;
            state.whisperTimer = 4.6;
            const rodLv = (typeof v43Upgrades !== 'undefined' ? (v43Upgrades.rod || 0) : 0);
            const fishCoins = Math.round((c.legend ? 85 : (cm >= 40 ? 35 : 20)) * (1 + rodLv * 0.15));
            awardShellCoins(fishCoins);
            showToast(`${c.icon} 釣到了 ${cm}cm ${c.name}！（+${fishCoins} 🪙・點心 ${cropSnacks} 份）`, 3400);
          }
        }
      });
petBtn.addEventListener('click', () => {
        audio.init();
        if (state.ferrisRiding) {
          state.ferrisRiding = false;
          if (typeof playerGroup !== 'undefined') playerGroup.visible = true;
          const ex = ferrisX + Math.sin(-0.35) * 2.2;
          const ez = ferrisZ + Math.cos(-0.35) * 2.2;
          state.pos.set(ex, ferrisY + 1.35, ez);
          state.vel.set(0, 0, 0);
          showToast('🎡 已離開摩天輪！', 1800);
          return;
        }
        if (state.trainRiding) {
          if(IslandRail.alight())return;
          state.trainRiding = false;
          const carYaw=window.__trainCarriage.rotation.y;
          let groundHere=-Infinity;
          for(const side of [1,-1]){
            const x=state.pos.x+side*2.25*Math.cos(carYaw),z=state.pos.z-side*2.25*Math.sin(carYaw);
            const h=getWalkableHeight(x,z,state.pos.y,true);
            if(h>=WATER_LEVEL+.8&&Math.abs(h-state.pos.y)<3.8){
              const target=new THREE.Vector3(x,h,z);
              resolveOutdoorCollisions3D(target,null);
              if(Math.hypot(target.x-x,target.z-z)>.35)continue;
              state.pos.copy(target);groundHere=h;break;
            }
          }
          if (groundHere >= WATER_LEVEL + 0.8) {
            state.pos.y=getWalkableHeight(state.pos.x,state.pos.z,groundHere,true);
          } else {
            const sts = window.__trainStations;
            let bestSt = sts[0], bestD = Infinity;
            sts.forEach((s) => {
              const d = Math.hypot(s.x - state.pos.x, s.z - state.pos.z);
              if (d < bestD) { bestD = d; bestSt = s; }
            });
            state.pos.set(bestSt.x,getWalkableHeight(bestSt.x,bestSt.z),bestSt.z);
          }
          state.vel.set(0, 0, 0);
          state.grounded = true;
          showToast('🚂 已下車！隨時可再搭環島觀光小火車', 2000);
          return;
        }
        if (!state.sailing && (state.sittingSpot || state.emote==='sit')) {
          IslandRail.stand();
          state.emote = null;
          state.emoteTimer = 0;
          updateView();
          return;
        }
        if (state.sailing) {
          if(state.fishingPhase!=='idle')stopFishing(true);
          state.sailing = false;boatState.speed=0;
          state.pos.copy(landingPoint());
          state.vel.set(0, 2.2, 0);
          showToast(VillaLife.dock()?'木舟已送回別墅碼頭':'⚓ 已下船！小帆船會停在原地等你回來', 2400);
          return;
        }
        const inter = state.nearestInteract;
        if(inter&&!inter.valid55())return;
        if (inter) {
          if(['boat','train','balloon','ferris'].includes(inter.type)){
            state.emote=null;
            if(state.fishingPhase!=='idle')stopFishing(true);
          }
          if(inter.type==='hideaway'){quietPlaces.visit(inter.place);return}
          if (inter.type === 'npc') {
            islandDay.release();
            const npc = inter.npc;
            audio.playAnimalSound('farm');
            const q = NPC_QUESTS.find((x) => x.npcId === npc.id);
            const qStatus = q ? getQuestStatus(npc.id) : 'done';
            if(npc.motion) npc.motion.react(qStatus==='ready'?'thanks':'talk');
            if (q && qStatus === 'available') {
              state.questState[npc.id] = 'active';
              saveJournalProgress();
              const progNow = q.progress();
              if (progNow.cur >= progNow.goal) {
                state.questState[npc.id] = 'done';
                if (q.onComplete) q.onComplete();
                awardShellCoins(q.reward);
                audio.playShardCollect(5);
                spawnBurst(npc.group.position.clone().add(new THREE.Vector3(0, 1.8, 0)), 0xffd166, 22, 4.8);
                spawnHearts(npc.group.position.clone().add(new THREE.Vector3(0, 2.1, 0)), 7);
                state.whisperTitle = `${q.icon} ${npc.name} · 委託完成！`;
                state.whisperText = q.doneLine;
                state.whisperTimer = 6.0;
                showToast(`🎉 完成委託「${q.title}」！獲得 +${q.reward} 🪙 貝殼幣`, 3800);
                return;
              }
              audio.playShardCollect(2);
              spawnHearts(npc.group.position.clone().add(new THREE.Vector3(0, 2.0, 0)), 5);
              state.whisperTitle = `📋 新委託：${q.icon} ${q.title}`;
              state.whisperText = q.askLine;
              state.whisperTimer = 6.2;
              showToast(`📋 已接取「${q.title}」（獎勵 🪙 ${q.reward} 貝殼幣）`, 3400);
              return;
            }
            if (q && qStatus === 'ready') {
              state.questState[npc.id] = 'done';
              if (q.onComplete) q.onComplete();
              awardShellCoins(q.reward);
              audio.playShardCollect(5);
              spawnBurst(npc.group.position.clone().add(new THREE.Vector3(0, 1.8, 0)), 0xffd166, 24, 5.0);
              spawnHearts(npc.group.position.clone().add(new THREE.Vector3(0, 2.1, 0)), 8);
              state.whisperTitle = `${q.icon} ${npc.name} · 委託完成！`;
              state.whisperText = q.doneLine;
              state.whisperTimer = 6.0;
              showToast(`🎉 完成委託「${q.title}」！獲得 +${q.reward} 🪙 貝殼幣`, 3800);
              return;
            }
            if (q && qStatus === 'active') {
              const p = q.progress();
              state.whisperTitle = `📋 ${npc.name} · ${q.title}（${p.cur}/${p.goal}）`;
              state.whisperText = `${q.desc} 完成後回來找我領取 🪙 ${q.reward} 貝殼幣喔！`;
              state.whisperTimer = 5.5;
              spawnHearts(npc.group.position.clone().add(new THREE.Vector3(0, 2.0, 0)), 3);
              return;
            }
            let line = '';
            if (npc.id === 'grandpa') {
              const rem = TOTAL_SHARDS - state.shardsCollected;
              line = rem > 0
                ? `「還差 ${rem} 塊太陽碎片，燈塔就能重新照亮海面了。別急，迎著山風滑翔時會看得更清楚喔。」`
                : '「十塊太陽碎片都齊了！快去山頂的燈塔祭壇，讓光束再次劃破黃昏吧！」';
            } else if (npc.id === 'grandma') {
              if (cropSnacks === 0) {
                cropSnacks += 2;
                saveFarmProgress();
                line = '「這兩份剛烤好的向日葵小點心送你！拿去餵島上的小鹿、狐狸、兔子或花貓，牠們會開心地跟著你散步喔。」';
                showToast('🌻 獲得農莊婆婆贈送的 2 份動物點心！', 2800);
              } else {
                line = `「你身上現在有 ${cropSnacks} 份動物點心（累計收成 ${totalHarvested} 份作物）！採收菜圃會再得到新點心喔。」`;
              }
            } else if (npc.id === 'captain') {
              if (!state.hasRustyKey && !state.chestOpened) {
                state.hasRustyKey = true;
                saveJournalProgress();
                audio.playShardCollect(2);
                spawnBurst(npc.group.position.clone().add(new THREE.Vector3(0, 1.5, 0)), 0xffd166, 16, 4.0);
                line = '「這把生鏽銅鑰匙交給你！開著我的帆船沿發光浮標往東穿過海蝕拱門，去打開沉船旁的金色寶箱吧。」';
                showToast('🗝️ 獲得「生鏽銅鑰匙」！快開船前往東岸沉船秘境', 3400);
              } else if (!state.chestOpened) {
                line = '「沿著海面上的紅色發光浮標往東航行，穿過海蝕拱門就能看見沉船與金色寶箱囉。」';
              } else {
                line = '「海風護符果然在寶箱裡！戴著它滑翔時，海風會推著你飛得更快，還會拖出金色的星塵喔。」';
              }
            } else if (npc.id === 'scholar') {
              line = '「這座水晶洞的晶簇會隨著星光呼吸喔！試著把天氣切到星夜流星雨，或是出海尋找外海巡游的星光大鯨吧。」';
            } else if (npc.id === 'teahost') {
              line = '「遠航辛苦啦！茶桌上泡好了桂花海風茶，坐下來喝一口吧，也能在露台放飛一盞許願天燈喔。」';
            } else {
              line = '「每次風吹過這座花樹遺跡，粉紅花瓣就會在夕陽裡旋轉，我畫了十幾張都捨不得收筆呢。」';
            }
            state.whisperTitle = `${npc.name} · 輕聲交談`;
            state.whisperText = line;
            state.whisperTimer = 5.5;
            spawnHearts(npc.group.position.clone().add(new THREE.Vector3(0, 2.0, 0)), 4);
            return;
          }
          if (inter.type === 'farm') {
            const p = inter.plot;
            audio.playAnimalSound('farm');
            if (p.stage === 0) {
              p.stage = 1;
              rebuildPlotVisual(p);
              saveFarmProgress();
              spawnBurst(new THREE.Vector3(p.x, FARM_Y + 0.4, p.z), 0x8be266, 10, 2.6);
              showToast(`🌱 播下了${cropLabels[p.cropType]}種子！記得澆水喔`, 2200);
            } else if (p.stage === 1) {
              p.stage = 2;
              p.growTimer = 6.0;
              rebuildPlotVisual(p);
              saveFarmProgress();
              spawnBurst(new THREE.Vector3(p.x, FARM_Y + 0.5, p.z), 0x70d6ff, 14, 3.2);
              showToast(`💧 澆水完成！${cropLabels[p.cropType]}正在快樂長大…`, 2400);
            } else if (p.stage === 2) {
              p.stage = 3;
              p.growTimer = 0;
              p.variant = rollBloomVariant();
              rebuildPlotVisual(p);
              saveFarmProgress();
              spawnBurst(new THREE.Vector3(p.x, FARM_Y + 0.8, p.z), p.variant !== 'normal' ? 0x7df9ff : 0xffe066, 18, 4.0);
              const vTag = VARIANT_LABELS[p.variant] || '';
              showToast(`✨ ${vTag}${cropLabels[p.cropType]}盛開了！${vTag ? '稀有的光暈吸引了發光蝴蝶！' : '可以採收囉'}`, 2600);
            } else if (p.stage === 3) {
              const isRare = p.variant && p.variant !== 'normal';
              const vTag = VARIANT_LABELS[p.variant] || '';
              const rewardCoins = isRare ? 32 : 18;
              const gainSnacks = isRare ? 3 : 2;
              p.stage = 0;
              p.variant = 'normal';
              totalHarvested++;
              cropSnacks += gainSnacks;
              rebuildPlotVisual(p);
              saveFarmProgress();
              spawnBurst(new THREE.Vector3(p.x, FARM_Y + 0.8, p.z), isRare ? 0x8be9fd : 0xffd166, 22, 4.8);
              awardShellCoins(rewardCoins);
              showToast(`🌻 採收${vTag}${cropLabels[p.cropType]}！+${rewardCoins} 🪙・獲得 ${gainSnacks} 份點心（共 ${cropSnacks} 份）`, 3000);
            }
            return;
          }
          if (inter.type === 'farmAnimal') {
            const fa = inter.animal;
            audio.playAnimalSound(fa.species);
            fa.happyTimer = 1.8;
            spawnHearts(fa.group.position.clone().add(new THREE.Vector3(0, 0.9, 0)), 6);
            spawnBurst(fa.group.position.clone().add(new THREE.Vector3(0, 0.5, 0)), 0xffe082, 10, 2.4);
            showToast(fa.species === 'sheep' ? '🐑 小綿羊開心地吃著牧草，咩咩叫著向你撒嬌！' : '🐔 小母雞開心啄著穀粒，咕咕叫著跳了起來！', 2600);
            return;
          }
          if (inter.type === 'rest') {
            state.emote=null;
            state.sittingSpot = inter.spot;
            if(inter.spot.name==='水母灣觀海長椅'){
              VillaCamera.change();state._smoothCamTarget=null;
              state.camYaw=.80-Math.PI;
              state.camPitch=.16;
            }
            state.pos.set(inter.spot.x, inter.spot.y, inter.spot.z);
            state.vel.set(0, 0, 0);
            state.facing = inter.spot.facing;
            audio.playAnimalSound('farm');
            return;
          }
          if (inter.type === 'aquarium') {
            const aq = window.__bayAquarium;
            audio.playSplash();
            aquaSwimmers.forEach((sw) => { sw.jumpTimer = 0.85; });
            spawnBurst(new THREE.Vector3(aq.x, aq.y + 0.6, aq.z), 0x70d6ff, 18, 3.8);
            if (aq.feedCd <= 0) {
              aq.feedCd = 45;
              const feedCoins = 8 + (typeof v43Upgrades !== 'undefined' ? (v43Upgrades.aquarium || 0) * 6 : 0);
              awardShellCoins(feedCoins);
              showToast(`🐠 灑下星光飼料！生態池裡 ${aquaSwimmers.length} 條魚開心躍出水面（+${feedCoins} 🪙）`, 2800);
            } else {
              showToast(`🐠 海灣星光生態池目前住著 ${aquaSwimmers.length} 條魚，釣到新魚會自動游進來喔！`, 2600);
            }
            return;
          }
          if (inter.type === 'tide_chest') {
            const td = window.__v42Tide;
            if (td && td.isLow && td.chestReady && td.chest.visible) {
              td.chestReady = false;
              td.chest.visible = false;
              audio.playShardCollect(6);
              spawnBurst(new THREE.Vector3(td.x, 1.1, td.z), 0x7df9ff, 26, 5.0);
              awardShellCoins(45);
              showToast('🐚 打開退潮祕徑寶箱！獲得海潮珍珠與 +45 🪙 貝殼幣', 3000);
            }
            return;
          }
          if (inter.type === 'memory') {
            window.__v43Memories.relive(inter.mem);
            return;
          }
          if (inter.type === 'shrine') {
            window.__v42Shrines.ignite(inter.shrine);
            return;
          }
          if (inter.type === 'return_gift') {
            const rg = window.__returnGift;
            if (rg && rg.active) {
              rg.active = false;
              rg.group.visible = false;
              audio.playShardCollect(4);
              spawnBurst(new THREE.Vector3(rg.x, rg.y + 0.6, rg.z), 0xffe066, 24, 4.5);
              cropSnacks += 1;
              saveFarmProgress();
              awardShellCoins(30);
              showToast('🎁 打開小狐狸留下的回歸驚喜禮盒！獲得 +30 🪙 貝殼幣與 1 份點心', 3000);
            }
            return;
          }
          if (inter.type === 'shop') {
            openShopModal();
            return;
          }
          if (inter.type === 'cook') {
            openCookModal('recipes');
            return;
          }
          if (inter.type === 'piano') {
            openPianoModal();
            return;
          }
          if (inter.type === 'merchant') {
            openMerchantModal();
            return;
          }
          if (inter.type === 'dailyChest' && window.__dailyChest) {
            const dc = window.__dailyChest;
            if(!dc.group.visible || state.dailyChestDate===dc.todayKey)return;
            state.dailyChestDate = dc.todayKey;
            dc.group.visible = false;
            awardShellCoins(120);
            audio.playShardCollect(5);
            spawnBurst(new THREE.Vector3(dc.x, dc.y + 1.0, dc.z), 0xffd166, 28, 5.5);
            launchFireworksSalvo();
            showToast(`🎁 打開今日「${dc.spotName}」黃金貝殼寶箱！獲得 +120 🪙 貝殼幣！`, 4200);
            return;
          }
          if(inter.type==='villa'){VillaLife.use(inter.action);return}
          if (inter.type === 'enterHouse') {
            enterHouse();
            return;
          }
          if (inter.type === 'exitHouse') {
            exitHouse();
            return;
          }
          if (inter.type === 'train') {
            state.emote=null;state.emoteTimer=0;
            state.trainRiding = true;
            state.trainRidden = true;
            saveJournalProgress();
            state.ferrisRiding = false;
            state.sailing = false;
            state.sittingSpot = null;
            if (state.buildMode) setBuildMode(false);
            audio.playShardCollect(4);
            showToast('🚂 登上夕陽環島觀光小火車！放開雙手享受海風與群島風景吧', 3200);
            return;
          }
          if (inter.type === 'ferris') {
            state.ferrisRiding = true;
            state.ferrisRidden = true;
            state.sailing = false;
            state.sittingSpot = null;
            state.gliding = false;
            // Pick the lowest gondola currently closest to the ground
            let bestG = 0, minY = Infinity;
            const wp = new THREE.Vector3();
            ferrisGondolas.forEach((gp, idx) => {
              gp.getWorldPosition(wp);
              if (wp.y < minY) { minY = wp.y; bestG = idx; }
            });
            state.ferrisGondolaIdx = bestG;
            VillaCamera.change();state._smoothCamTarget=null;
            state.emote=null;state.camYaw=ferrisGroup.rotation.y+.28;state.camPitch=.07;
            if(state.fishingPhase!=='idle')stopFishing(true);
            audio.playShardCollect(2);
            showToast('🎡 登上夕陽摩天輪！拖曳畫面欣賞 360° 海景，點擊「離開摩天輪」返回月台', 3600);
            return;
          }
          if (inter.type === 'balloon') {
            state.balloonRiding = true;
            state.sailing = false;
            state.sittingSpot = null;
            state.gliding = false;
            balloonState.targetY = balloonState.atSky ? balloonGroundY : SKY_ISLAND_Y;
            audio.playGlideOpen();
            showToast(balloonState.atSky ? '🎈 熱氣球緩緩降落返回海灣村落…' : '🎈 點燃火焰！熱氣球正帶你飛往「雲端浮空島」…', 3200);
            return;
          }
          if (inter.type === 'lanternSpot') {
            launchSkyLantern(state.pos.x, state.pos.y, state.pos.z);
            return;
          }
          if (inter.type === 'chest') {
            const tc = window.__treasureChest;
            if (!state.hasRustyKey) {
              audio.playAnimalSound('farm');
              state.whisperTitle = '沉船金色寶箱 · 上鎖中';
              state.whisperText = '「厚重的銅鎖緊緊扣著…海灣碼頭的老船長或許知道鑰匙在哪裡。」';
              state.whisperTimer = 4.8;
            } else if (!state.chestOpened) {
              state.chestOpened = true;
              state.hasWindCharm = true;
              state.charmId = 'wind';
              applyAppearance();
              saveJournalProgress();
              if (tc && tc.orb) tc.orb.visible = true;
              audio.playLighthouseRekindle();
              if (tc) {
                spawnBurst(new THREE.Vector3(tc.x, tc.y + 0.9, tc.z), 0xffe066, 32, 6.2);
                spawnExpandingRing(new THREE.Vector3(tc.x, tc.y + 0.5, tc.z), 0xffd166, 0.5, 4.8, 0.8);
              }
              triggerScreenFlash(0.45);
              state.whisperTitle = '✨ 獲得「海風護符」';
              state.whisperText = '「古老的貝殼護符散發微溫——現在展開滑翔翼時速度會更快，並會留下金色星塵軌跡！」';
              state.whisperTimer = 6.0;
              showToast('✨ 打開沉船寶箱！獲得「海風護符」（滑翔加速＋星塵軌跡）', 4000);
            }
            return;
          }
          if (inter.type === 'boat') {
            state.sailing = true;
            state.gliding = false;
            state.inWater = false;
            state.vel.set(0, 0, 0);
            audio.playSplash();
            showToast('⛵ 揚帆出航！推動搖桿自由航行群島，點擊「⚓ 下船」靠岸', 3000);
            return;
          }
        }
        const target = state.nearestAnimal;
        if (!animal55(target)) return;
        audio.playAnimalSound(target.species);
        const pos = target.obj.group.position.clone().add(new THREE.Vector3(0, target.species === 'deer' ? 1.4 : 0.7, 0));
        spawnHearts(pos, 6);

        const canFeedSpecies = ['rabbit', 'fox', 'deer', 'cat'].includes(target.species);
        let didFeed = false;
        if (canFeedSpecies && cropSnacks > 0 && !target.obj.snackFollowing) {
          cropSnacks--;
          state.animalsFed = (state.animalsFed || 0) + 1;
          saveFarmProgress();
          saveJournalProgress();
          target.obj.snackFollowing = true;
          didFeed = true;
          spawnBurst(pos, 0xffe066, 14, 3.6);
        }
        const isNewSpecies = !state.befriendedSpecies[target.species];
        state.befriendedSpecies[target.species] = true;
        if (isNewSpecies) {
          renderBuddyChips();
          showToast('🐾 已解鎖新隨行夥伴！點右下角 😊 就能邀請牠一起冒險', 2600);
        }
        target.obj.befriended = true;
        target.obj.happyTimer = didFeed ? 2.1 : 1.6;
        if (target.species === 'fox' && !didFeed) {
          target.obj.guideTimer = 6.5;
        }
        const count = updateFriendCounter();

        if (didFeed) {
          showToast(`🌻 餵食了農莊小點心（剩 ${cropSnacks} 份）！小夥伴開心地決定跟著你一起散步`, 3000);
        } else if (isNewSpecies && count === 6) {
          showToast('💖 太棒了！你已結交群島上全部 6 種動物夥伴！', 3800);
        } else if (target.species === 'cat') {
          showToast('🐱 遺跡花貓舒服地蹭蹭你的腳踝，發出呼嚕聲！', 2800);
        } else if (target.species === 'turtle') {
          showToast('🐢 大海龜開心地點頭，拍打鰭腳跟你問好！', 2800);
        } else if (target.species === 'fox') {
          showToast('🦊 小狐狸開心地搖尾巴，正往太陽碎片的方向帶路！', 3000);
        } else if (target.species === 'deer') {
          showToast('🦌 小鹿喜歡上你了，會跟著你一起散步！', 2800);
        } else if (target.species === 'crab') {
          showToast('🦀 小螃蟹揮舞大螯跟你打招呼！', 2400);
        } else {
          showToast('🐇 小白兔不再害羞，開心地在你身邊跳躍！', 2600);
        }
      });
rekindleBtn.addEventListener('click', () => {
        if (!altar55()) return;
        state.lighthouseLit = true;
        state.cinematicTimer = 4.6;
        state.cinematicBurstDone = false;
        actionPromptEl.style.display = 'none';
        document.body.classList.add('cinematic');
        audio.playLighthouseRekindle();
        cineOrbs.forEach((orb) => {
          orb.visible = true;
          orb.position.copy(state.pos).add(new THREE.Vector3(0, 1.4, 0));
        });
      });
document.getElementById('continue-btn').addEventListener('click', () => {
        victoryScreen.style.display = 'none';
      });
