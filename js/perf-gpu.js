// One outstanding query at most. Poll on later frames, never wait for the GPU.
function createIslandGpuProbe(renderer) {
  const probe = { begin, end, reset, dispose, supported: false, calls: 0, triangles: 0, ms: null };
  const canvas = renderer.domElement;
  let timer = null, pending = null, open = false, frame = 0, age = 0, disposed = false;
  let info = null, originalReset = null, calls = 0, triangles = 0;

  function connect() {
    if (disposed) return;
    try {
      const gl = renderer.getContext?.();
      if (!gl || gl.isContextLost?.() === true) return;
      const v2 = typeof gl.createQuery === 'function';
      const ext = gl.getExtension(v2 ? 'EXT_disjoint_timer_query_webgl2' : 'EXT_disjoint_timer_query');
      if (!Number.isFinite(ext?.TIME_ELAPSED_EXT) || !Number.isFinite(ext.GPU_DISJOINT_EXT)) return;
      const target = ext.TIME_ELAPSED_EXT;
      timer = {
        create: () => v2 ? gl.createQuery() : ext.createQueryEXT(),
        start: q => v2 ? gl.beginQuery(target, q) : ext.beginQueryEXT(target, q),
        stop: () => v2 ? gl.endQuery(target) : ext.endQueryEXT(target),
        ready: q => v2 ? gl.getQueryParameter(q, gl.QUERY_RESULT_AVAILABLE) : ext.getQueryObjectEXT(q, ext.QUERY_RESULT_AVAILABLE_EXT),
        read: q => v2 ? gl.getQueryParameter(q, gl.QUERY_RESULT) : ext.getQueryObjectEXT(q, ext.QUERY_RESULT_EXT),
        disjoint: () => gl.getParameter(ext.GPU_DISJOINT_EXT),
        free: q => v2 ? gl.deleteQuery(q) : ext.deleteQueryEXT(q)
      };
      probe.supported = true;
    } catch { disconnect(); }
  }

  function release() {
    if (pending) {
      try { if (open) timer.stop(); } catch { probe.supported = false; }
      try { timer.free(pending); } catch { probe.supported = false; }
    }
    pending = null;
    open = false;
  }

  function disconnect() {
    release();
    timer = null;
    probe.supported = false;
    probe.ms = null;
  }

  // Three r128 resets counters between the shadow pass and main pass.
  // Capture that delta without moving the reset or changing the frame ID.
  function captureShadows() {
    probe.calls += info.render.calls - calls;
    probe.triangles += info.render.triangles - triangles;
    originalReset.call(info);
    calls = triangles = 0;
  }

  function finishCounts() {
    if (!info) return;
    if (originalReset) info.reset = originalReset;
    probe.calls += info.render.calls - calls;
    probe.triangles += info.render.triangles - triangles;
    info = originalReset = null;
  }

  function begin() {
    if (disposed) return;
    if (info || open) reset();
    probe.calls = probe.triangles = 0;
    probe.ms = null;
    const i = renderer.info;
    if (Number.isFinite(i?.render?.calls) && Number.isFinite(i.render.triangles)) {
      info = i;
      calls = i.render.calls;
      triangles = i.render.triangles;
      if (i.autoReset === true && typeof i.reset === 'function') {
        originalReset = i.reset;
        i.reset = captureShadows;
      }
    }
    if (!probe.supported || frame++ % 12 || pending) return;
    try {
      pending = timer.create();
      if (!pending) return disconnect();
      timer.start(pending);
      open = true;
      age = 0;
    } catch { disconnect(); }
  }

  function end() {
    finishCounts();
    probe.ms = null;
    if (!pending) return;
    try {
      if (open) {
        timer.stop();
        open = false;
      } else if (timer.ready(pending)) {
        if (!timer.disjoint()) {
          const ns = timer.read(pending);
          if (Number.isFinite(ns) && ns > 0) probe.ms = ns / 1e6;
        }
        release();
      } else if (++age >= 90) release();
    } catch { disconnect(); }
  }

  function reset() {
    finishCounts();
    release();
    frame = 0;
    probe.calls = probe.triangles = 0;
    probe.ms = null;
  }

  function dispose() {
    if (disposed) return;
    disposed = true;
    reset();
    disconnect();
    canvas?.removeEventListener?.('webglcontextlost', disconnect);
    canvas?.removeEventListener?.('webglcontextrestored', connect);
  }

  canvas?.addEventListener?.('webglcontextlost', disconnect);
  canvas?.addEventListener?.('webglcontextrestored', connect);
  connect();
  return probe;
}
