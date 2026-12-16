    // Auto-bypass GitHub Pages / Safari 10-min HTTP cache on new deployments (zero extra files, <1 KB HEAD check)
    (function () {
      try {
        if (!/^https?:$/.test(location.protocol)) return;
        const VER_KEY = 'sunset_island_html_ver';
        const GUARD_KEY = 'sunset_island_reloaded_ver';
        const baseUrl = location.origin + location.pathname;
        // Clean up any stale Service Worker scoped strictly to this game path
        if ('serviceWorker' in navigator) {
          navigator.serviceWorker.getRegistrations().then(function (regs) {
            regs.forEach(function (reg) {
              if (reg.scope && reg.scope.indexOf(location.pathname.replace(/index\.html$/, '')) !== -1) {
                reg.unregister();
              }
            });
          }).catch(function () {});
        }
        fetch(baseUrl + '?__cb=' + Date.now(), { method: 'HEAD', cache: 'no-store' })
          .then(function (res) {
            if (!res || !res.ok) return;
            const rawVer = res.headers.get('etag') || res.headers.get('last-modified') || '';
            const ver = rawVer.replace(/[^a-zA-Z0-9._-]/g, '');
            if (!ver) return;
            const prev = localStorage.getItem(VER_KEY);
            if (!prev) {
              localStorage.setItem(VER_KEY, ver);
              return;
            }
            if (prev !== ver && sessionStorage.getItem(GUARD_KEY) !== ver) {
              localStorage.setItem(VER_KEY, ver);
              sessionStorage.setItem(GUARD_KEY, ver);
              const url = new URL(location.href);
              url.searchParams.set('v', ver.slice(0, 16));
              location.replace(url.toString());
            }
          })
          .catch(function () {});
      } catch (e) {}
    })();