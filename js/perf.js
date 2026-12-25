'use strict';
// Session only. B is the default. A keeps the original controls for comparison.
let islandLightFeel = true;
const islandPerf = (() => {
  const byId = id => document.getElementById('perf-' + id);
  const live = byId('live'), panel = byId('panel'), status = byId('status');
  const emotes = document.getElementById('emote-popover');
  const limit = 7200;
  const keys = ['gap','touch','queue','toRender','app','freshQueue','orbit','update','submit','collision','occlusion','models','sectors','calls','triangles','gpu'];
  const frame = {};
  let groups = {}, mode = 'B', running = false, showing = false, probe = null;
  let turning = false, previous = null, touchAt = null, startAt, renderAt, recent = 0, count = 0;
  let receivedAt,lastArrival,lastStamp,eventCount=0,settings = null, gpuAvailable = false, notice = '';

  // Bounded, lazy allocation. No sorting, layout reads or table writes while playing.
  function group() {
    const data = { n: 0, cursor: 0, duration: 0, total: 0, segments: [] };
    for (const k of keys) data[k] = new Float32Array(limit);
    return data;
  }
  // Count active time per mode, independent of the 7,200-frame detail window.
  // Keep each frame whole, including any hitch at the boundary. A bounded
  // histogram lets long sessions retain a touch P95 without sorting in play.
  // While monitoring, sample only Three's CPU-side counters, at most
  // once a second in a segment. Never query GPU memory or block on a fence.
  function sampleResources(s){
    const info=renderer.info,m=info?.memory;
    if(!Number.isFinite(m?.geometries)||!Number.isFinite(m?.textures))return;
    const r=s.resources||(s.resources={geometries:0,textures:0,programs:0});
    r.g=m.geometries;r.t=m.textures;r.p=info.programs?.length;
    r.geometries=Math.max(r.geometries,r.g);
    r.textures=Math.max(r.textures,r.t);
    if(Number.isFinite(r.p))r.programs=Math.max(r.programs,r.p);
  }
  function addSegmentFrame(g) {
    const history = g.segments;
    let s = history[history.length - 1];
    if (!s || s.ms >= 60000 - 1e-6) {
      s = { id: s ? s.id + 1 : 1, ms: 0, n: 0, slow: 0, calls: 0, triangles: 0,
        touches: 0, stale:0, batches:0, appSlow:0, sailed:0, sailSlow:0, sailMax:0, delays: new Uint32Array(502) };
      if (history.length === 20) history.shift();
      history.push(s);
    }
    g.total += frame.gap;
    s.ms += frame.gap;
    s.n++;
    if(s.n===1||s.ms>=s.nextSample){
      sampleResources(s);
      s.nextSample=s.ms+1000;
    }
    if (frame.gap > 33.3) s.slow++;
    s.calls += frame.calls;
    s.triangles += frame.triangles;
    if(frame.sailing){
      s.sailed++;
      if(frame.gap>50)s.sailSlow++;
      s.sailMax=Math.max(s.sailMax,frame.gap);
    }
    if (Number.isFinite(frame.touch)) {
      if(frame.queue>=100)s.stale++;
      if(frame.app>=100)s.appSlow++;
      if(frame.events>1)s.batches++;
      s.touches++;
      s.delays[Math.min(501, Math.ceil(frame.touch))]++;
    }
  }
  function segmentReport() {
    const lines = [];
    for (const name of ['A','B']) {
      const g = groups[name];
      if (!g?.n) continue;
      lines.push(name + ' 累計取樣 ' + (g.total / 1000).toFixed(1) + ' 秒');
      for (const s of g.segments) {
        let p95 = '—', rank = Math.ceil(s.touches * .95);
        for (let i = 0; rank > 0 && i < s.delays.length; i++) {
          rank -= s.delays[i];
          if (rank <= 0) p95 = i === 501 ? '>500' : String(i);
        }
        lines.push([name + s.id, (s.ms / 1000).toFixed(1), (1000 * s.n / s.ms).toFixed(1),
          (100 * s.slow / s.n).toFixed(1) + '%', s.touches, p95,
          Math.round(s.calls / s.n), Math.round(s.triangles / s.n)].join(' ｜ '));
        const r=s.resources;
        if(r)lines.push('　資源數量（最近／峰值） 幾何 '+r.g+'／'+r.geometries+
          '，紋理 '+r.t+'／'+r.textures+(Number.isFinite(r.p)?'，著色程式 '+r.p+'／'+r.programs:''));
        if(s.touches||s.sailed)lines.push('　同幀多次滑動 '+s.batches+' 幀，接收前 ≥100ms '+s.stale+
          ' 幀，接收後至送繪 ≥100ms '+s.appSlow+' 幀'+
          (s.sailed?'，航行 '+s.sailed+' 幀，間隔 >50ms '+s.sailSlow+' 幀，最長 '+s.sailMax.toFixed(1)+'ms':''));
      }
    }
    if (lines.length) lines.unshift('各組最近 20 段，每段約 60 秒，不含暫停，末段可不足 60 秒。',
      '資源約每秒取樣一次，為各段物件數，非記憶體用量。請在同地點、同視角比較。',
      '段次 ｜ 秒 ｜ FPS ｜ 超過 33.3 ms ｜ 觸控幀 ｜ 觸控→送繪 P95 ms（無條件進位） ｜ 每幀繪製 ｜ 每幀三角形');
    return lines;
  }
  function environment() {
    const gl = renderer.getContext();
    const w = Number(gl.drawingBufferWidth) || canvas.width;
    const h = Number(gl.drawingBufferHeight) || canvas.height;
    const aa = gl.getContextAttributes?.()?.antialias;
    const env = [
      innerWidth + '×' + innerHeight + ' → ' + w + '×' + h,
      'DPR ' + (window.devicePixelRatio || 1) + '／渲染 ' + (Number(renderer.getPixelRatio()) || w / innerWidth).toFixed(2) + '×',
      '節能模式 ' + islandPower.mode, '畫質' + (highQuality ? '精緻' : '流暢'), '光影' + (vOn.value ? '精緻' : '原貌'),
      '即時陰影' + (renderer.shadowMap.enabled ? '開' : '關'),
      '柔光' + (islandGlow.on ? '開' : '關'), '抗鋸齒' + (typeof aa === 'boolean' ? (aa ? '開' : '關') : '未知')
    ].join(' · ');
    return { width: canvas.width, height: canvas.height, w: innerWidth, h: innerHeight,
      power:islandPower.mode, quality: highQuality, light: vOn.value, sky: state.skyMode, weather: state.weatherMode, env };
  }
  function changed() {
    return settings && (settings.width !== canvas.width || settings.height !== canvas.height ||
      settings.w !== innerWidth || settings.h !== innerHeight ||
      settings.power !== islandPower.mode || settings.quality !== highQuality || settings.light !== vOn.value ||
      settings.sky !== state.skyMode || settings.weather !== state.weatherMode);
  }
  function pause() {
    previous = touchAt = null;eventCount=0;
    turning = false;
    recent = count = 0;
    probe?.reset();
    live.hidden = true;
  }
  function stop() {
    running = false;
    pause();
    probe?.dispose();
    probe = null;
    byId('btn').classList.remove('active');
  }
  function setMode(value) {
    if (value !== 'A' && value !== 'B') return;
    if (value !== mode) pause();
    mode = value;
    islandLightFeel = mode === 'B';
    if (running && !groups[mode]) groups[mode] = group();
    for (const name of ['a','b']) {
      const selected = String(name.toUpperCase() === mode);
      byId(name).setAttribute('aria-pressed', selected);
      byId('mode-' + name).setAttribute('aria-pressed', selected);
    }
    if (showing) showStatus();
  }
  function touch(stamp,horizontal=false,now=performance.now()){
    if (!running || previous === null) return;
    if (horizontal) turning = true;
    if (!Number.isFinite(stamp) || stamp <= 0) return;
    // Safari versions may use epoch timestamps. Ignore clocks we cannot translate.
    const t = stamp > 1e12 ? stamp - performance.timeOrigin : stamp;
    if (t >= 0 && t <= now) {
      // Keep even very old event timestamps. Compare the first and last
      // samples with handler-to-submit time on the same monotonic clock.
      if(touchAt===null){touchAt=t;receivedAt=now}
      lastStamp=t;lastArrival=now;eventCount++;
    }
  }
  function beginFrame(now) {
    if (!running || showing) return null;
    if (!state.started || document.hidden === true || state.cinematicTimer > 0 || state.buildMode ||
        isVistaBarBlockedByUI() || menuDropdownEl.classList.contains('open') ||
        vistaPanel.classList.contains('open') || emotes?.classList.contains('open')) {
      if (previous !== null) pause();
      return null;
    }
    // Never blend samples taken with different graphics settings or viewport sizes.
    if (changed()) {
      stop();
      notice = '環境改變，已保留數據。重新取樣將清空兩組';
      openPanel();
      return null;
    }
    if (previous === null || now <= previous) {
      previous = now;
      turning = false;
      touchAt = null;
      byId('fps').textContent = '— FPS';
      byId('ms').textContent = Math.floor(groups[mode].total / 1000) + ' 秒 · 取樣中';
      live.hidden = false;
      return null;
    }
    startAt = performance.now();
    frame.sailing=state.sailing;
    frame.gap = now - previous;
    previous = now;
    frame.collision = frame.occlusion = frame.models = frame.sectors = 0;
    return frame;
  }
  function beginRender() {
    frame.update = performance.now() - startAt;
    probe.begin();
    renderAt = performance.now();
  }
  function endFrame() {
    const submitted = performance.now();
    probe.end();
    frame.submit = submitted - renderAt;
    frame.touch = touchAt === null ? NaN : submitted - touchAt;
    frame.queue = touchAt === null ? NaN : receivedAt - touchAt;
    frame.app=touchAt===null?NaN:submitted-receivedAt;
    frame.freshQueue=touchAt===null?NaN:lastArrival-lastStamp;
    frame.events=eventCount;
    eventCount=0;
    frame.toRender = touchAt === null ? NaN : renderAt - receivedAt;
    touchAt = null;
    // Measure only the smoothing gap while dragging, before any wall correction.
    frame.orbit = turning && !state.inHouse && !state.sittingSpot && !state.ferrisRiding &&
      !state.trainRiding && !state.balloonRiding && !state.sailing
      ? Math.abs(wrapAngle(state.camYaw - state._boomYaw)) * 180 / Math.PI : NaN;
    turning = false;
    frame.calls = probe.calls;
    frame.triangles = probe.triangles;
    frame.gpu = probe.ms ?? NaN;
    gpuAvailable = probe.supported;
    const g = groups[mode], i = g.cursor;
    addSegmentFrame(g);
    const expired = g.gap[i];
    for (const key of keys) g[key][i] = frame[key];
    g.duration += g.gap[i] - expired;
    g.cursor = (i + 1) % limit;
    g.n = Math.min(limit, g.n + 1);
    recent += frame.gap;
    count++;
    if (recent >= 500) {
      byId('fps').textContent = (1000 * count / recent).toFixed(1) + ' FPS';
      byId('ms').textContent = (recent / count).toFixed(1) + ' ms · ' + Math.floor(g.total / 1000) + ' 秒';
      recent = count = 0;
    }
  }

  // Calculate percentiles only on demand. The slowest 1% use mean frame time.
  const labels = ['取樣秒數','幀數','平均 FPS','1% Low FPS','平均幀時 ms','幀時 P95 ms','超過 33.3 ms',
    '觸控幀數','觸控→送繪 P50 ms','觸控→送繪 P95 ms','觸控→接收 P95 ms','接收→繪圖前 P95 ms','接收→送繪 P95 ms','末筆滑動→接收 P95 ms',
    '轉向落差 P50 °','更新合計 ms','↳ 主角移動碰撞','↳ 鏡頭與遮擋',
    '↳ 角色與動物','↳ 場景分區與細節','繪圖提交 ms','GPU 抽樣 ms','GPU 樣本數','每幀繪製次數','每幀三角形'];
  function stats(g) {
    if (!g?.n) return labels.map(() => '—');
    const n = g.n;
    const sorted = k => g[k].slice(0,n).filter(Number.isFinite).sort();
    const gaps = sorted('gap'), touches = sorted('touch'), gpu = sorted('gpu');
    const pct = (list, p) => list.length ? list[Math.ceil(list.length * p) - 1].toFixed(1) : '—';
    const mean = list => list.reduce((s,v) => s + v, 0) / list.length;
    const avg = (k, digits = 2) => mean(g[k].subarray(0,n)).toFixed(digits);
    return [(g.duration / 1000).toFixed(1), n, (1000 / mean(gaps)).toFixed(1),
      n >= 100 ? (1000 / mean(gaps.subarray(-Math.ceil(n / 100)))).toFixed(1) : '—',
      avg('gap',1), pct(gaps,.95), (100 * gaps.filter(x => x > 33.3).length / n).toFixed(1) + '%',
      touches.length, pct(touches,.5), pct(touches,.95), pct(sorted('queue'),.95), pct(sorted('toRender'),.95),pct(sorted('app'),.95),pct(sorted('freshQueue'),.95),
      pct(sorted('orbit'),.5), avg('update'), avg('collision'), avg('occlusion'),
      avg('models'), avg('sectors'), avg('submit'), gpu.length ? mean(gpu).toFixed(2) : gpuAvailable ? '待取樣' : '不支援',
      gpu.length, avg('calls',0), avg('triangles',0)];
  }
  function showStatus() {
    status.textContent = notice || (mode === 'B' ? 'B 輕盈' : 'A 原版') +
      (running ? ' · 暫停取樣' : ' · 未監測');
  }
  function refresh() {
    const a = stats(groups.A), b = stats(groups.B);
    const hasData = !!(groups.A?.n || groups.B?.n);
    if (changed() && !running) notice = '環境改變，已保留數據。重新取樣將清空兩組';
    const config = settings || environment();
    byId('env').textContent = config.env;
    byId('rows').innerHTML = labels.map((label,i) =>
      '<tr><th scope="row">' + label + '</th><td>' + a[i] + '</td><td>' + b[i] + '</td></tr>').join('');
    byId('text').value = ['夢之島 V6.10.140 · A 原版 / B 輕盈', config.env,
      '天色 ' + config.sky + ' · 天氣 ' + config.weather, ...labels.map((label,i) => label + '  ' + a[i] + ' / ' + b[i]),
      '自動待機與省電的 30 FPS 可能計入超過 33.3 ms，測原速可在選單切換。',
      '主表各組保留最近 7,200 幀。觸控採每幀首筆滑動，接收前含事件時間戳與派送差異。另列末筆供比對。接收→送繪直接計時，不含實際顯示。各項 P95 不能相加。',
      '轉向落差為戶外橫滑時的平滑角差，受滑動速度影響。更新分項單位 ms。', ...segmentReport()].join('\n');
    byId('text').hidden = true;
    byId('copy').disabled = !hasData;
    byId('clear').disabled = !hasData && !settings;
    byId('stop').hidden = !running;
    byId('go').textContent = running ? '繼續測試' : changed() ? '重新取樣' : '開始監測';
    showStatus();
  }
  function openPanel() {
    if (showing) return;
    closeMenuDropdown();
    showing = true;
    pause();
    refresh();
    panel.showModal();
    byId('scroll').scrollTop = 0;
  }
  function closePanel() {
    showing = false;
    panel.close();
  }
  function clear() {
    groups = {};
    settings = running ? environment() : null;
    if (running) groups[mode] = group();
    notice = '';
    refresh();
  }
  function start() {
    // A resize can also occur while the modal is open. Show the old data
    // before allowing a restart in the new environment.
    if (changed() && !notice) {
      stop();
      notice = '環境改變，已保留數據。重新取樣將清空兩組';
      refresh();
      return;
    }
    if (changed()) groups = {};
    notice = '';
    settings = environment();
    if (!groups[mode]) groups[mode] = group();
    if (!probe) probe = createIslandGpuProbe(renderer);
    gpuAvailable = probe.supported;
    running = true;
    byId('btn').classList.add('active');
    closePanel();
  }
  async function copy() {
    const area = byId('text');
    try {
      await navigator.clipboard.writeText(area.value);
      status.textContent = '已複製兩組摘要';
    } catch {
      area.hidden = false;
      area.focus();
      area.select();
      area.scrollIntoView({ block:'nearest' });
      status.textContent = '請長按文字複製';
    }
  }
  const actions = { btn:openPanel, readout:openPanel, close:closePanel, go:start,
    clear, copy, stop:() => { stop(); refresh(); },
    a:() => setMode('A'), b:() => setMode('B'),
    'mode-a':() => setMode('A'), 'mode-b':() => setMode('B') };
  for (const id in actions) byId(id).addEventListener('click', actions[id]);
  setMode(mode);
  panel.addEventListener('cancel', e => { e.preventDefault(); closePanel(); });
  panel.addEventListener('keydown', e => e.stopPropagation());
  document.addEventListener('visibilitychange', pause);
  window.addEventListener('pagehide', pause);
  window.addEventListener('resize', pause);
  return { setMode, beginFrame, beginRender, endFrame, touch, pause,
    get sampling(){return running && previous!==null} };
})();
