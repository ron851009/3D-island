'use strict';
playerShadow.rotation.x = -Math.PI / 2;
scene.add(playerShadow);
const state = {
        started: false,
        victoryShown: false,
        lighthouseLit: false,
        shardsCollected: 0,
        pos: new THREE.Vector3(0, getWalkableHeight(0, 32), 32),
        vel: new THREE.Vector3(),
        facing: Math.PI, // Facing north toward lighthouse
        grounded: true,
        airTime: 0,
        runPhase: 0,
        inWater: false,
        gliding: false,
        jumpsLeft: 2,
        camYaw: -0.05,
        camPitch: 0.088,
        camDist: 11.2,
        camZoom: 1,
        targetSkyMix: 0,
        currentSkyMix: 0,
        skyMode: 'auto', // 'auto' | 'sunset' | 'dusk' | 'night'
        cinematicTimer: 0,
        cinematicBurstDone: false,
        dustTimer: 0,
        trailTimer: 0,
        wasInWater: false,
        befriendedSpecies: { rabbit: false, fox: false, deer: false, crab: false, turtle: false, cat: false },
        nearestAnimal: null,
        nearestInteract: null,
        emote: null,
        emoteTimer: 0,
        lanternHeld: false,
        sittingSpot: null,
        sailing: false,
        whisperTimer: 0,
        whisperTitle: '',
        whisperText: '',
        hasRustyKey: false,
        chestOpened: false,
        hasWindCharm: false,
        fishingPhase: 'idle', // 'idle' | 'waiting' | 'biting'
        fishingTimer: 0,
        bobberPos: new THREE.Vector3(),
        fishCaught: 0,
        bottlesRead: 0,
        weatherMode: 'clear', // 'clear' | 'rain' | 'firefly' | 'meteor'
        fishLog: {}, // { id: { count, maxCm } }
        bottlesLog: [], // array of story indices
        stampsLog: { village: true }, // { id: true }
        shellsCollected: 0,
        lanternsLaunched: 0,
        outfitId: 'denim',
        shoeId: 'canvas',
        ribbonId: 'red',
        lampId: 'amber',
        charmId: 'none',
        hatId: 'none',
        fireworksLaunched: 0,
        achievements: {},
        balloonRiding: false,
        balloonDir: 1,
        ferrisRiding: false,
        ferrisGondolaIdx: 0,
        ferrisRidden: false,
        trainRiding: false,
        buildMode: false,
        selectedBuildId: 'lantern',
        placedCount: 0,
        personalBuilds: null,
        wishes: { day: todayKeyStr, built: 0, done: [] },
        shellCoins: 50,
        ownedShopItems: {},
        questState: {},
        trainRidden: false,
        photosTaken: 0,
        animalsFed: 0,
        inHouse: false,
        squashY: 1.0,
        squashXZ: 1.0,
        wasGrounded: true,
        footprintTimer: 0,
        footprintSide: 1,
        windStreakTimer: 0,
        market:{stock:{},work:{},stamps:{},family:{},hair:'',hand:''},
        dishBag: {},
        npcAffinity: {},
        friendMemories: {},
        friendNotes:null,
        dishesCooked: 0,
        giftsGiven: 0,
        activeBuff: null,
        dailyChestDate: ''
      };
const input = {
        joyX: 0,
        joyY: 0,
        keys: {},

        jumpHeld: false,
        jumpAt: 0
      };
const startScreen = document.getElementById('start-screen');
const victoryScreen = document.getElementById('victory-screen');
const hudEl = document.getElementById('hud');
const shardCountEl = document.getElementById('shard-count');
const coinCountEl = document.getElementById('coin-count');
const shopBtn = document.getElementById('shop-btn');
const shopModal = document.getElementById('shop-modal');
const closeShopBtn = document.getElementById('close-shop-btn');
const shopCoinBalEl = document.getElementById('shop-coin-bal');
const shopTabsEl = document.getElementById('shop-tabs');
const shopBodyEl = document.getElementById('shop-body');
const giftBtn = document.getElementById('gift-btn');
const buffChipEl = document.getElementById('buff-chip');
const cookModal = document.getElementById('cook-modal');
const closeCookBtn = document.getElementById('close-cook-btn');
const cookSnackBalEl = document.getElementById('cook-snack-bal');
const cookCoinBalEl = document.getElementById('cook-coin-bal');
const cookTabsEl = document.getElementById('cook-tabs');
const cookBodyEl = document.getElementById('cook-body');
const pianoModal = document.getElementById('piano-modal');
const closePianoBtn = document.getElementById('close-piano-btn');
const pianoAutoBtn = document.getElementById('piano-auto-btn');
const pianoKeysEl = document.getElementById('piano-keys');
const merchantModal = document.getElementById('merchant-modal');
const closeMerchantBtn = document.getElementById('close-merchant-btn');
const merchCoinBalEl = document.getElementById('merch-coin-bal');
const merchantBodyEl = document.getElementById('merchant-body');
const petPromptEl = document.getElementById('pet-prompt');
const petBtn = document.getElementById('pet-btn');
const fishBtn = document.getElementById('fish-btn');
const compassTicksEl = document.getElementById('compass-ticks');
const compassTargetEl = document.getElementById('compass-target');
const compassDistEl = document.getElementById('compass-dist');
const toastEl = document.getElementById('toast');
const statusChipEl = document.getElementById('status-chip');
const actionPromptEl = document.getElementById('action-prompt');
const rekindleBtn = document.getElementById('rekindle-btn');
const audioBtn = document.getElementById('audio-btn');
const qualityBtn = document.getElementById('quality-btn');
const skyBtn = document.getElementById('sky-btn');
const flashOverlay = document.getElementById('flash-overlay');
const glideHudEl = document.getElementById('glide-hud');
const glideRingsTextEl = document.getElementById('glide-rings-text');
const glideTimeTextEl = document.getElementById('glide-time-text');
const photoBtn = document.getElementById('photo-btn');
const exitPhotoBtn = document.getElementById('exit-photo-btn');
const loreBannerEl = document.getElementById('lore-banner');
const loreTitleEl = document.getElementById('lore-title');
const loreTextEl = document.getElementById('lore-text');
const mapBtn = document.getElementById('map-btn');
const mapModal = document.getElementById('map-modal');
const closeMapBtn = document.getElementById('close-map-btn');
const mapCanvas = document.getElementById('map-canvas');
const mapCtx = mapCanvas.getContext('2d');
const skyCallDome = new THREE.Mesh(
        new THREE.SphereGeometry(1, 20, 14),
        new THREE.MeshBasicMaterial({ color: 0xffe49c, transparent: true, opacity: 0, wireframe: false, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending })
      );
skyCallDome.visible = false;
scene.add(skyCallDome);
const skyCallState = { active: false, t: 0, maxT: 1.15, maxR: 18 };
const emoteLanternOrb = new THREE.Group();
const elBall = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffe8a3 }));
const elHalo = new THREE.Sprite(new THREE.SpriteMaterial({ map: softGlowTex, color: 0xffd275, transparent: true, opacity: 0.78, depthWrite: false, blending: THREE.AdditiveBlending }));
elHalo.scale.set(1.65, 1.65, 1);
emoteLanternOrb.add(elBall, elHalo);
emoteLanternOrb.position.set(0, -0.46, 0.08);
emoteLanternOrb.visible = false;
if (typeof rightArm !== 'undefined') rightArm.add(emoteLanternOrb);
const paperPlanes = [];
const planeWings=new THREE.ConeGeometry(.24,.56,3);
const planePaper=new THREE.MeshStandardMaterial({color:0xfffaf0,emissive:0xffe4b5,emissiveIntensity:.25,roughness:.5,side:THREE.DoubleSide});
function launchPaperPlane() {
        window.islandPost?.mark('plane');
        const pg = new THREE.Group();
        const wing = new THREE.Mesh(planeWings,planePaper);
        wing.rotation.x = Math.PI / 2; wing.scale.set(1.3, 1, 0.22);
        pg.add(wing);
        const fx = Math.sin(state.facing), fz = Math.cos(state.facing);
        pg.position.set(state.pos.x + fx * 0.65, state.pos.y + 1.48, state.pos.z + fz * 0.65);
        pg.rotation.y = state.facing;
        scene.add(pg);
        paperPlanes.push({ group: pg, vx: fx * 7.8, vy: 1.45, vz: fz * 7.8, life: 4.8, trailT: 0 });
        audio.playJump(true);
        showToast('✈️ 紙飛機乘著夕陽海風向前滑翔了！', 2200);
      }
function triggerSkyCall(isDeep = false) {
        if (!state.started) return;
        audio.init();
        audio.playShardCollect(isDeep ? 6 : 3);
        skyCallState.active = true;
        window.islandPost?.mark('call');
        skyCallState.t = 0;
        skyCallState.maxT = isDeep ? 1.45 : 1.0;
        skyCallState.maxR = isDeep ? 34 : 18;
        skyCallDome.position.set(state.pos.x, state.pos.y + 1.1, state.pos.z);
        skyCallDome.visible = true;
        spawnExpandingRing(new THREE.Vector3(state.pos.x, state.pos.y + 0.35, state.pos.z), 0xffe49c, 0.5, isDeep ? 14 : 8, isDeep ? 1.1 : 0.75);
        spawnBurst(new THREE.Vector3(state.pos.x, state.pos.y + 1.6, state.pos.z), 0xfff0b3, isDeep ? 18 : 10, 3.6);

        let repliedAnimals = 0;
        if (typeof animals !== 'undefined' && Array.isArray(animals)) {
          animals.forEach((a) => {
            const d = Math.hypot(a.group.position.x - state.pos.x, a.group.position.z - state.pos.z);
            if (d < (isDeep ? 34 : 22)) {
              repliedAnimals++;
              a.happyTimer = 1.6;
              spawnHearts(a.group.position.clone().add(new THREE.Vector3(0, 1.0, 0)), 3);
            }
          });
        }
        let pinged = 0;
        if (typeof shards !== 'undefined') {
          shards.forEach((s) => {
            if (!s.collected) {
              const d = Math.hypot(s.x - state.pos.x, s.z - state.pos.z);
              if (d < (isDeep ? 58 : 38)) {
                pinged++;
                spawnExpandingRing(new THREE.Vector3(s.x, s.baseY + 0.3, s.z), 0xffd166, 0.4, 5.2, 1.0);
              }
            }
          });
        }
        if (typeof beachShells !== 'undefined') {
          beachShells.forEach((sh) => {
            if (!sh.collected && Math.hypot(sh.x - state.pos.x, sh.z - state.pos.z) < (isDeep ? 42 : 24)) {
              pinged++;
              spawnExpandingRing(new THREE.Vector3(sh.x, sh.y + 0.2, sh.z), 0x7df9ff, 0.25, 3.2, 0.85);
            }
          });
        }
        if (window.__v43Memories) {
          window.__v43Memories.list.forEach((m) => {
            if (!m.done && Math.hypot(m.x - state.pos.x, m.z - state.pos.z) < (isDeep ? 18 : 11)) {
              window.__v43Memories.relive(m);
            }
          });
        }
        if (window.__v42Shrines) {
          window.__v42Shrines.list.forEach((sh) => {
            if (!sh.lit && Math.hypot(sh.x - state.pos.x, sh.z - state.pos.z) < (isDeep ? 18 : 11)) {
              window.__v42Shrines.ignite(sh);
            }
          });
        }
        if (window.__returnGift && window.__returnGift.active) {
          const rg = window.__returnGift;
          if (Math.hypot(rg.x - state.pos.x, rg.z - state.pos.z) < 48) {
            pinged++;
            spawnExpandingRing(new THREE.Vector3(rg.x, rg.y + 0.4, rg.z), 0x7df9ff, 0.4, 4.5, 0.95);
          }
        }
        if (isDeep) {
          showToast(`✨ 發出深層星光呼喚！${repliedAnimals > 0 ? `${repliedAnimals} 隻小動物開心回應` : '金色光波迴盪在群島間'}${pinged > 0 ? `，感應到 ${pinged} 處微光` : ''}`, 2600);
        } else if (repliedAnimals > 0) {
          showToast(`✨ 輕聲呼喚！附近 ${repliedAnimals} 隻小動物跳起來回應你`, 2100);
        }
      }
const BUDDY_CATALOG = [
        { id: 'butterfly', icon: '🦋', name: '星光光蝶', perk: '夜晚自帶柔光光暈', always: true },
        { id: 'rabbit', icon: '🐰', name: '小白兔', perk: '跳躍更輕盈 (+6%)' },
        { id: 'fox', icon: '🦊', name: '小狐狸', perk: '自動感應附近貝殼' },
        { id: 'deer', icon: '🦌', name: '小鹿', perk: '奔跑速度微提升 (+10%)' },
        { id: 'cat', icon: '🐱', name: '海灣小貓', perk: '釣魚時在旁替你加油' },
        { id: 'turtle', icon: '🐢', name: '小海龜', perk: '水岸漫步帶微光水花' },
        { id: 'crab', icon: '🦀', name: '小螃蟹', perk: '沙灘尋寶好夥伴' }
      ];
const BUDDY_KEY = 'sunset_island_v41_buddy';
const companionModels = new Map([
  ['crab',()=>makeAnimalRig('crab',null,.78)],
  ['butterfly',()=>makeAnimalRig('butterfly',null,1,true,softGlowTex)]
]);
// At most one skeleton per unlocked companion, even after repeated swaps.
const companionRigs = new Map();
const companionGroup = new THREE.Group();
companionGroup.visible = false;
scene.add(companionGroup);
const companionState = { id: null, x: 0, y: 8, z: 34, yaw: 0, hopPhase: 0, pingTimer: 3.0, wl: null, wr: null };
function buildCompanionMesh(id) {
        while (companionGroup.children.length > 0) companionGroup.remove(companionGroup.children[0]);
        companionState.wl = null; companionState.wr = null;
        companionState.rig = null;
        if (!id) { companionGroup.visible = false; return; }
        companionGroup.visible = true;
        if (companionModels.has(id)) {
          try {
            const rig = companionRigs.get(id) || companionModels.get(id)();
            companionRigs.set(id,rig);
            companionGroup.add(rig.mesh);
            companionState.rig = rig;
            return;
          } catch(error) {
            console.warn('Companion fallback',id,error);
          }
        }
        if (id === 'butterfly') {
          const bm = new THREE.MeshBasicMaterial({ color: 0x8be9fd, transparent: true, opacity: 0.92, side: THREE.DoubleSide });
          const wg = new THREE.PlaneGeometry(0.28, 0.22);
          const wl = new THREE.Mesh(wg, bm); wl.position.x = -0.14;
          const wr = new THREE.Mesh(wg, bm); wr.position.x = 0.14;
          const aura = new THREE.Sprite(new THREE.SpriteMaterial({ map: softGlowTex, color: 0x8be9fd, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending }));
          aura.scale.set(1.2, 1.2, 1);
          companionGroup.add(wl, wr, aura);
          companionState.wl = wl; companionState.wr = wr;
          return;
        }
        const pal = {
          rabbit: { body: 0xfff8f0, acc: 0xffb7c5, sc: 0.32 },
          fox: { body: 0xe76f51, acc: 0xfff3e0, sc: 0.36 },
          deer: { body: 0xc98a5b, acc: 0x6b4423, sc: 0.44 },
          cat: { body: 0xf4a261, acc: 0xfff1d6, sc: 0.33 },
          turtle: { body: 0x4ea88a, acc: 0x2d6a4f, sc: 0.34 },
          crab: { body: 0xe63946, acc: 0xffb703, sc: 0.30 }
        }[id] || { body: 0xfff8f0, acc: 0xffd166, sc: 0.34 };
        const mBody = new THREE.MeshStandardMaterial({ color: pal.body, roughness: 0.72 });
        const mAcc = new THREE.MeshStandardMaterial({ color: pal.acc, roughness: 0.65 });
        const body = new THREE.Mesh(new THREE.SphereGeometry(pal.sc, 10, 8), mBody);
        body.scale.set(0.95, 0.85, 1.25); body.position.y = pal.sc * 0.95; body.castShadow = true;
        const head = new THREE.Mesh(new THREE.SphereGeometry(pal.sc * 0.72, 10, 8), mBody);
        head.position.set(0, pal.sc * 1.45, pal.sc * 0.85);
        const earL = new THREE.Mesh(new THREE.ConeGeometry(pal.sc * 0.24, pal.sc * (id === 'rabbit' ? 0.95 : 0.55), 5), mAcc);
        earL.position.set(-pal.sc * 0.35, pal.sc * 2.05, pal.sc * 0.82);
        const earR = earL.clone(); earR.position.x = pal.sc * 0.35;
        const tail = new THREE.Mesh(new THREE.SphereGeometry(pal.sc * 0.34, 7, 6), mAcc);
        tail.position.set(0, pal.sc * 1.0, -pal.sc * 1.15);
        companionGroup.add(body, head, earL, earR, tail);
      }
function setCompanion(id, silent = false) {
        if (id) {
          const cfg = BUDDY_CATALOG.find((b) => b.id === id);
          if (!cfg) return;
          if (!cfg.always && (!state.befriendedSpecies || !state.befriendedSpecies[id])) {
            if (!silent) showToast(`🐾 先在島上撫摸一次「${cfg.name}」就能邀請牠當隨行夥伴喔！`, 2500);
            return;
          }
          companionState.id = id;
          if(!silent)window.islandPost?.mark('buddy');
          buildCompanionMesh(id);
          companionState.x = state.pos.x - Math.sin(state.facing) * 1.8;
          companionState.z = state.pos.z - Math.cos(state.facing) * 1.8;
          companionState.y = state.pos.y;
          try { trialStorage.setItem(BUDDY_KEY, id); } catch (e) { warnProgress() }
          if (!silent) showToast(`${cfg.icon} 「${cfg.name}」加入隨行！（${cfg.perk}）`, 2600);
        } else {
          companionState.id = null;
          buildCompanionMesh(null);
          try { trialStorage.setItem(BUDDY_KEY, ''); } catch (e) { warnProgress() }
          if (!silent) showToast('🐾 隨行夥伴先回島上休息囉', 2000);
        }
        renderBuddyChips();
      }
window.__v41Companion = { state: companionState, set: setCompanion, call: triggerSkyCall, launchPlane: launchPaperPlane, paperPlanes };
const emoteBtn = document.getElementById('emote-btn');
const callBtn = document.getElementById('call-btn');
const emotePopover = document.getElementById('emote-popover');
const buddyRowEl = document.getElementById('v41-buddy-row');
function renderBuddyChips() {
        if (!buddyRowEl) return;
        buddyRowEl.innerHTML = '';
        BUDDY_CATALOG.forEach((b) => {
          const unlocked = b.always || (state.befriendedSpecies && state.befriendedSpecies[b.id]);
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'v41-buddy-chip' + (companionState.id === b.id ? ' active' : '') + (unlocked ? '' : ' locked');
          btn.textContent = b.icon;
          btn.title = unlocked ? `${b.name}：${b.perk}` : `撫摸${b.name}後解鎖`;
          btn.setAttribute('aria-label', btn.title);
          btn.addEventListener('click', (e) => {
            e.stopPropagation();
            setCompanion(companionState.id === b.id ? null : b.id, false);
            if (emotePopover) emotePopover.classList.remove('open');
            if (emoteBtn) emoteBtn.classList.remove('active');
          });
          buddyRowEl.appendChild(btn);
        });
      }
if (emoteBtn && emotePopover) {
        emoteBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          renderBuddyChips();
          const willOpen = !emotePopover.classList.contains('open');
          emotePopover.classList.toggle('open', willOpen);
          emoteBtn.classList.toggle('active', willOpen);
        });
        emotePopover.querySelectorAll('.v41-emote-tile').forEach((tile) => {
          tile.addEventListener('click', (e) => {
            e.stopPropagation();
            const em = tile.getAttribute('data-emote');
            emotePopover.classList.remove('open');
            emoteBtn.classList.remove('active');
            if (em === 'call') { triggerSkyCall(true); return; }
            if (em === 'plane') { state.emote = 'wave'; state.emoteTimer = 1.0; launchPaperPlane(); return; }
            if (em === 'lantern') {
              state.lanternHeld = !state.lanternHeld;
              if(state.lanternHeld)islandPost.mark('lamp');
              emoteLanternOrb.visible = state.lanternHeld;
              showToast(state.lanternHeld ? '🏮 舉起暖光星燈！夜晚也能照亮前方的路' : '🏮 收起星燈', 2000);
              return;
            }
            state.emote = (state.emote === em) ? null : em;
            if(state.emote)islandPost.mark(em);
            state.emoteTimer = em === 'sit' ? 999 : 4.2;
            const emLabels = { wave: '👋 開心地向群島揮揮手', sit: '🧘 坐下來吹海風發呆（移動即可起身）', dance: '💃 跟著海風輕快地轉圈跳舞！' };
            if (state.emote && state.emote!=='sit' && emLabels[state.emote]) showToast(emLabels[state.emote], 2200);
          });
        });
        document.addEventListener('pointerdown', (e) => {
          if (emotePopover.classList.contains('open') && !emotePopover.contains(e.target) && e.target !== emoteBtn) {
            emotePopover.classList.remove('open');
            emoteBtn.classList.remove('active');
          }
        });
      }
if (callBtn) {
        let callHoldT = null;
        let deepFired = false;
        const startCallPress = (e) => {
          e.stopPropagation();
          deepFired = false;
          callBtn.classList.add('active');
          callHoldT = setTimeout(() => { deepFired = true; triggerSkyCall(true); }, 420);
        };
        const endCallPress = (e) => {
          e.stopPropagation();
          callBtn.classList.remove('active');
          if (callHoldT) { clearTimeout(callHoldT); callHoldT = null; }
          if (!deepFired) triggerSkyCall(false);
        };
        callBtn.addEventListener('pointerdown', startCallPress);
        callBtn.addEventListener('pointerup', endCallPress);
        callBtn.addEventListener('pointercancel', () => { callBtn.classList.remove('active'); if (callHoldT) { clearTimeout(callHoldT); callHoldT = null; } });
      }
window.addEventListener('keydown', (e) => {
        if ((e.key === 'c' || e.key === 'C') && state.started && !e.repeat) triggerSkyCall(false);
      });
let toastTimer = null;
let toastGapTimer = null;
let toastActive = false;
let toastCurrentMsg = '';
const toastQueue = [];
function pumpToastQueue() {
        if (toastActive || toastQueue.length === 0) return;
        if (typeof state !== 'undefined' && state.whisperTimer > 0) return;
        if (document.body.classList.contains('photo-mode')) return;
        const item = toastQueue.shift();
        toastActive = true;
        toastCurrentMsg = item.msg;
        toastEl.textContent = item.msg;
        toastEl.classList.add('show');
        const dur = toastQueue.length > 0 ? Math.min(item.ms, 2300) : item.ms;
        if (toastTimer) clearTimeout(toastTimer);
        toastTimer = setTimeout(() => {
          toastEl.classList.remove('show');
          if (toastGapTimer) clearTimeout(toastGapTimer);
          toastGapTimer = setTimeout(() => {
            toastActive = false;
            toastCurrentMsg = '';
            pumpToastQueue();
          }, 220);
        }, dur);
      }
function showToast(msg, ms = 2600) {
        if (!msg) return;
        const lastQueued = toastQueue.length > 0 ? toastQueue[toastQueue.length - 1].msg : '';
        if (msg === toastCurrentMsg || msg === lastQueued) return;
        if (toastQueue.length >= 6) toastQueue.shift();
        toastQueue.push({ msg, ms: Math.min(3400, Math.max(1500, ms)) });
        pumpToastQueue();
      }
function triggerScreenFlash(intensity = 0.75) {
        flashOverlay.style.opacity = String(intensity);
        setTimeout(() => { flashOverlay.style.opacity = '0'; }, 140);
      }
function triggerJump() {
        if (!state.started) return;
        if (state.ferrisRiding || state.balloonRiding || state.sailing || state.trainRiding) return;
        if (state.sittingSpot) IslandRail.stand();
        audio.init();
        // Just off a ledge still counts as standing on it.
        const ledge = !state.grounded && state.jumpsLeft === 2 && state.airTime < .12 && state.vel.y <= 0;
        input.jumpAt = 0;
        if (state.grounded || state.inWater || ledge) {
          state.vel.y = 10.6;
          state.grounded = false;
          state.jumpsLeft = 1;
          state.squashY = 1.18;
          state.squashXZ = 0.90;
          audio.playJump(false);
          if (!state.inWater && !state.inHouse) {
            spawnBurst(new THREE.Vector3(state.pos.x, state.pos.y + 0.12, state.pos.z), 0xf0dcb8, 6, 2.1);
          }
        } else if (state.jumpsLeft > 0) {
          state.vel.y = 9.8;
          state.jumpsLeft = 0;
          state.squashY = 1.15;
          state.squashXZ = 0.92;
          audio.playJump(true);
          spawnExpandingRing(new THREE.Vector3(state.pos.x, state.pos.y + 0.15, state.pos.z), 0xe6f8ff, 0.5, 2.8, 0.48);
        } else if (!state.gliding) input.jumpAt = performance.now();
      }
// A tap a moment before the feet touch down jumps on landing.
function landJump() {
        const early = input.jumpAt && performance.now() - input.jumpAt < 150;
        input.jumpAt = 0;
        if (early) triggerJump();
      }
function windCharmActive(){
        return state.hasWindCharm && state.charmId === 'wind';
      }
function free55(){
        return state.started && !state.buildMode && !state.gliding && !state.sittingSpot &&
          !state.trainRiding && !state.balloonRiding && !state.ferrisRiding && !state.sailing &&
          !(state.cinematicTimer>0) && !document.body.classList.contains('photo-mode');
      }
function clearLine55(x,y,z){
        const p=state.pos,dx=x-p.x,dz=z-p.z,dy=y-p.y;
        const ox=p.x,oy=p.y+1.04,oz=p.z;
        if(!state.inHouse){
          for(const c of colliders){
            if(!c.solidCam)continue;
            const t=(c.type==='box'?intersectRayOBB3D:intersectRayCylinder3D)(ox,oy,oz,dx,dy,dz,c,0);
            if(t!==null && t<.999)return false;
          }
        }
        for(const b of (state.inHouse?indoorBuilds:placedBuilds)){
          if(!['bookshelf','fireplace','camp'].includes(b.type)||Math.hypot(b.x-x,b.z-z)<.01)continue;
          for(const box of furniture54([b])){
            const t=intersectRayOBB3D(ox,oy,oz,dx,dy,dz,box,0);
            if(t!==null && t<.999)return false;
          }
        }
        return true;
      }
function reach55(obj,r,height=2.3,kind='land'){
        if(!obj||!free55())return false;
        const p=state.pos,x=obj.x,z=obj.z;
        if(!(Math.hypot(x-p.x,z-p.z)<r))return false;
        if(kind!=='water' && (!state.grounded||state.inWater))return false;
        if(kind==='water'&&!state.inWater&&!state.grounded)return false;
        const y=Number.isFinite(obj.y)?obj.y:getTerrainHeight(x,z);
        return Math.abs(y-p.y)<=height && clearLine55(x,y,z);
      }
function altar55(){
        if(state.inHouse||state.lighthouseLit||state.shardsCollected<TOTAL_SHARDS)return false;
        const x=LIGHTHOUSE_POS.x,z=LIGHTHOUSE_POS.z+5.4;
        return reach55({x,z,y:treeGround(x,z)},4.5,2.2) &&
          Math.abs(state.pos.y-treeGround(state.pos.x,state.pos.z))<.56;
      }
function train55(){
        const car=window.__trainCarriage;
        return !!car && reach55(car.position,9.2,3.5) &&
          (Math.hypot(car.position.x-state.pos.x,car.position.z-state.pos.z)<6.5 ||
           (window.__trainStations||[]).some(st=>Math.hypot(st.x-state.pos.x,st.z-state.pos.z)<5.2));
      }
function animal55(a){
        return a && reach55(a.obj.group.position,a.species==='deer'?4.7:a.species==='turtle'?4.5:4.2,2);
      }
function fish55(){
        return state.started&&!state.inHouse&&!state.buildMode&&!state.sittingSpot&&!state.ferrisRiding&&!state.trainRiding&&!state.balloonRiding&&
          !state.gliding&&!state.inWater&&!(state.cinematicTimer>0)&&!document.body.classList.contains('photo-mode')&&
          (state.sailing||(state.grounded&&state.pos.y<4.5))&&findFishingWaterPoint()!==null;
      }
function clearTravel55(resetAll=false){
        window.IslandFriends?.travel();
        waterMotion.reset();
        if(window.DreamMarket?.open)DreamMarket.close();
        if(state.sittingSpot?.star)StarRides.leave(false,true);
        if(state.sittingSpot?.villa) IslandRail.stand();
        if(state.sailing) VillaLife.dock();
        if(state.fishingPhase!=='idle')stopFishing(true);
        state.sailing=state.trainRiding=state.ferrisRiding=state.balloonRiding=false;
        if(state.emote==='sit')state.emote=null;
        state.sittingSpot=state.nearestInteract=state.nearestAnimal=null;
        state.gliding=state.inWater=input.jumpHeld=false;
        state.grounded=true;state.airTime=0;state.jumpsLeft=2;
        state._smoothCamTarget=null;state.vel.set(0,0,0);
        playerGroup.visible=true;gliderGroup.visible=false;
        input.keys={};cancelIslandTouches();
        window.npcActions?.update(null);
        for(const el of [petBtn,giftBtn,fishBtn,actionPromptEl])if(el)el.style.display='none';
        if(resetAll){
          state.cinematicTimer=0;state.cinematicBurstDone=false;
          document.body.classList.remove('cinematic');
          cineOrbs.forEach(o=>o.visible=false);
          if(state.buildMode)setBuildMode(false);
          if(document.body.classList.contains('photo-mode'))setPhotoMode(false);
          balloonState.atSky=false;balloonState.y=balloonState.targetY=balloonGroundY;
          positionBalloon(balloonGroundY);
          mapModal.classList.remove('open');journalModal.classList.remove('open');
        }
      }
function resetGame() {
        clearTravel55(true);
        state.inHouse = false;
        isInsideHouseFlag = false;
        if (window.__interiorRoom) { if (window.__interiorRoom.group) window.__interiorRoom.group.visible = false; if (window.__interiorRoom.light) window.__interiorRoom.light.intensity = 0; } indoorBuilds.forEach((b) => { if (b.mesh) b.mesh.visible = false; });
        state.shardsCollected = 0;
        state.lighthouseLit = false;
        state.victoryShown = false;
        state.pos.set(0, getTerrainHeight(0, 32), 32);
        state.vel.set(0, 0, 0);
        state.facing = Math.PI;
        state.camYaw = -0.05;
        state.camPitch = 0.088;
        state.camDist = 11.2;
        state.camZoom = 1;
        state.gliding = false;
        state.targetSkyMix = 0;
        shardCountEl.textContent = `0/${TOTAL_SHARDS}`;
        beamMat.opacity = 0;
        beaconLight.intensity = 0.5;
        lanternCoreMat.emissiveIntensity = 0.35;
        audio.shards = 0;
        audio.lighthouseLit = false;
        for (const s of shards) {
          s.collected=false;
          s.group.visible=true;
        }
        saveJournalProgress();
        victoryScreen.style.display = 'none';
        showToast(`收集 ${TOTAL_SHARDS} 塊太陽碎片，重新點亮山頂燈塔`);
      }
