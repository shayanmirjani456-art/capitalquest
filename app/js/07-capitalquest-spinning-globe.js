/* 07-capitalquest-spinning-globe.js — extracted from the single-file build by tools/split.py */
/* CapitalQuest — spinning globe brand mark
   Orthographic projection of the real country outlines (COUNTRIES_GEO),
   rendered on a canvas and rotated continuously. Pure 2D canvas, no WebGL,
   very cheap: ~1.8k simplified points per frame per globe. */
(function (global) {
  'use strict';
  var D2R = Math.PI / 180;
  var cache = null;

  function simplify(ring, step) {
    var out = [];
    for (var i = 0; i < ring.length; i += step) out.push([ring[i][0] * D2R, ring[i][1] * D2R]);
    if (out.length > 2) out.push(out[0]);
    return out;
  }

  /* level 0 = detailed (large globes), level 1 = coarse (≤48px brand marks: a
     40px disc cannot show more than ~500 points, and fewer points = cheaper
     rasterisation on phones) */
  function prepare(level) {
    cache = cache || {};
    if (cache[level]) return cache[level];
    var geo = global.COUNTRIES_GEO;
    var rings = [];
    var mul = level ? 3 : 1, minLen = level ? 24 : 8;
    if (geo && geo.features) {
      geo.features.forEach(function (f) {
        var g = f.geometry; if (!g) return;
        var polys = g.type === 'Polygon' ? [g.coordinates] : (g.coordinates || []);
        polys.forEach(function (poly) {
          var outer = poly[0]; if (!outer || outer.length < minLen) return;
          var step = (outer.length > 400 ? 6 : outer.length > 120 ? 3 : outer.length > 40 ? 2 : 1) * mul;
          if (level && outer.length / step < 4) return;
          rings.push(simplify(outer, step));
        });
      });
    }
    cache[level] = rings;
    return rings;
  }

  function Globe(canvas, opts) {
    opts = opts || {};
    this.c = canvas; this.ctx = canvas.getContext('2d');
    this.size = opts.size || 42;
    this.speed = opts.speed || 0.3;          // radians per second
    this.tilt = (opts.tilt == null ? 22 : opts.tilt) * D2R;
    this.lon = opts.lon == null ? -0.6 : opts.lon;
    this.light = opts.light !== false;
    this.dpr = Math.min(2, global.devicePixelRatio || 1);
    canvas.width = canvas.height = Math.round(this.size * this.dpr);
    canvas.style.width = canvas.style.height = this.size + 'px';
    this.rings = prepare(this.size <= 48 ? 1 : 0);
    this.last = 0; this.raf = 0; this.running = false;
    var self = this;
    this.fps = opts.fps || 30;               // cap: a 40px globe needs no more
    this.tick = function (t) {
      if (!self.running) return;
      if (!self.c.isConnected) { self.stop(); return; }   // host was re-rendered -> drop this loop
      if (!self.last) self.last = t;
      var el = t - self.last;
      if (el < 1000 / self.fps - 1) { self.raf = global.requestAnimationFrame(self.tick); return; }
      var dt = Math.min(0.05, el / 1000); self.last = t;
      self.lon += self.speed * dt;
      self.draw();
      self.raf = global.requestAnimationFrame(self.tick);
    };
    this.paused = false;                     // true while off-screen / display:none
    this.grads = null;                       // cached CanvasGradients (built on first draw)
  }

  Globe.prototype.start = function () {
    if (this.running) return this;
    var rm = global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.running = !rm;
    this.draw();
    if (this.running) this.raf = global.requestAnimationFrame(this.tick);
    return this;
  };
  Globe.prototype.stop = function () { this.running = false; if (this.raf) global.cancelAnimationFrame(this.raf); this.raf = 0; this.last = 0; };

  Globe.prototype.draw = function () {
    var ctx = this.ctx, S = this.c.width, R = S / 2, r = R * 0.94;
    var cosT = Math.cos(this.tilt), sinT = Math.sin(this.tilt);
    var lon0 = this.lon;
    ctx.clearRect(0, 0, S, S);

    // ocean sphere
    // gradients are built once per globe (size never changes): creating four
    // CanvasGradient objects per frame made every commit expensive on phones
    var G = this.grads;
    if (!G) {
      G = this.grads = {};
      G.og = ctx.createRadialGradient(R - r * 0.35, R - r * 0.4, r * 0.1, R, R, r);
      G.og.addColorStop(0, '#3b82f6'); G.og.addColorStop(0.55, '#1d4ed8'); G.og.addColorStop(1, '#0f1f6b');
      G.lg = ctx.createLinearGradient(0, 0, S, S);
      G.lg.addColorStop(0, '#a7f3d0'); G.lg.addColorStop(0.5, '#34d399'); G.lg.addColorStop(1, '#059669');
      G.rim = ctx.createRadialGradient(R, R, r * 0.78, R, R, r);
      G.rim.addColorStop(0, 'rgba(0,0,0,0)'); G.rim.addColorStop(0.85, 'rgba(15,23,42,0.18)'); G.rim.addColorStop(1, 'rgba(15,23,42,0.55)');
      G.hl = ctx.createRadialGradient(R - r * 0.42, R - r * 0.48, 0, R - r * 0.42, R - r * 0.48, r * 0.9);
      G.hl.addColorStop(0, 'rgba(255,255,255,0.42)'); G.hl.addColorStop(0.35, 'rgba(255,255,255,0.10)'); G.hl.addColorStop(1, 'rgba(255,255,255,0)');
    }
    // static layers (ocean sphere / atmosphere rim / highlight / outline) are
    // pre-rendered once into offscreen canvases and blitted per frame
    if (!G.base) {
      G.base = document.createElement('canvas'); G.base.width = G.base.height = S;
      var bc = G.base.getContext('2d');
      bc.beginPath(); bc.arc(R, R, r, 0, Math.PI * 2); bc.fillStyle = G.og; bc.fill();
      G.over = document.createElement('canvas'); G.over.width = G.over.height = S;
      var oc = G.over.getContext('2d');
      oc.beginPath(); oc.arc(R, R, r, 0, Math.PI * 2); oc.fillStyle = G.rim; oc.fill();
      if (this.light) { oc.beginPath(); oc.arc(R, R, r, 0, Math.PI * 2); oc.fillStyle = G.hl; oc.fill(); }
      oc.beginPath(); oc.arc(R, R, r, 0, Math.PI * 2);
      oc.strokeStyle = 'rgba(139,92,246,0.85)'; oc.lineWidth = Math.max(1, S / 46); oc.stroke();
    }
    ctx.drawImage(G.base, 0, 0);

    // graticule (subtle)
    ctx.save(); ctx.beginPath(); ctx.arc(R, R, r, 0, Math.PI * 2); ctx.clip();
    ctx.strokeStyle = 'rgba(255,255,255,0.10)'; ctx.lineWidth = Math.max(0.6, S / 90);
    var i, j, x, y, z, lat, lon, p, started;
    ctx.beginPath();
    for (i = -60; i <= 60; i += 30) {           // parallels
      started = false;
      for (j = 0; j <= 360; j += 6) {
        p = this.project(j * D2R, i * D2R, lon0, cosT, sinT, R, r);
        if (p) { if (started) ctx.lineTo(p[0], p[1]); else { ctx.moveTo(p[0], p[1]); started = true; } } else started = false;
      }
    }
    for (i = 0; i < 360; i += 30) {             // meridians
      started = false;
      for (j = -90; j <= 90; j += 6) {
        p = this.project(i * D2R, j * D2R, lon0, cosT, sinT, R, r);
        if (p) { if (started) ctx.lineTo(p[0], p[1]); else { ctx.moveTo(p[0], p[1]); started = true; } } else started = false;
      }
    }
    ctx.stroke();

    // land
    ctx.fillStyle = G.lg; ctx.strokeStyle = 'rgba(6,78,59,0.55)'; ctx.lineWidth = Math.max(0.5, S / 120);
    // all visible land goes into ONE path -> a single fill + a single stroke per
    // frame (instead of ~300 raster ops), which is what keeps phones smooth
    var rings = this.rings, k, ring, n, m, any = false;
    ctx.beginPath();
    for (k = 0; k < rings.length; k++) {
      ring = rings[k]; n = ring.length; var path = null;
      for (m = 0; m < n; m++) {
        lon = ring[m][0]; lat = ring[m][1];
        // unit sphere coords, rotated by lon0 about the polar axis, then tilted toward the viewer
        var cl = Math.cos(lat), dl = lon - lon0;
        x = cl * Math.sin(dl); y = Math.sin(lat); z = cl * Math.cos(dl);
        var y2 = y * cosT - z * sinT, z2 = y * sinT + z * cosT;
        if (z2 < -0.02) { path = null; continue; }
        var px = R + x * r, py = R - y2 * r;
        if (!path) { ctx.moveTo(px, py); path = true; } else ctx.lineTo(px, py);
        any = true;
      }
    }
    if (any) { ctx.fill(); ctx.stroke(); }
    ctx.restore();

    // atmosphere rim + specular highlight + outline (pre-rendered)
    ctx.drawImage(G.over, 0, 0);
  };

  Globe.prototype.project = function (lon, lat, lon0, cosT, sinT, R, r) {
    var cl = Math.cos(lat), dl = lon - lon0;
    var x = cl * Math.sin(dl), y = Math.sin(lat), z = cl * Math.cos(dl);
    var y2 = y * cosT - z * sinT, z2 = y * sinT + z * cosT;
    if (z2 < 0) return null;
    return [R + x * r, R - y2 * r];
  };

  /* mount into a host element, replacing its content; returns the Globe */
  function mount(host, opts) {
    if (!host) return null;
    if (host._globe) { host._globe.stop(); }
    host.innerHTML = '';
    var cv = document.createElement('canvas'); cv.className = 'globe-canvas'; cv.setAttribute('aria-hidden', 'true');
    host.appendChild(cv);
    var g = new Globe(cv, opts); host._globe = g; g.start();
    if (io) io.observe(cv);
    return g;
  }

  /* pause globes that are not on screen (display:none gate after login, closed drawer, scrolled away) */
  var io = ('IntersectionObserver' in global) ? new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      var h = en.target.parentNode, g = h && h._globe;
      if (!g || g.c !== en.target) return;
      if (en.isIntersecting) { if (g.paused && !document.hidden) { g.paused = false; g.start(); } }
      else { g.paused = true; g.stop(); }
    });
  }) : null;

  /* pause all globes while the tab is hidden */
  var all = [];
  document.addEventListener('visibilitychange', function () {
    document.querySelectorAll('.brand-mark.is-globe').forEach(function (h) {
      if (!h._globe) return;
      if (document.hidden) h._globe.stop(); else if (!h._globe.paused) h._globe.start();
    });
  });

  global.CW_Globe = { mount: mount, Globe: Globe };
})(window);
