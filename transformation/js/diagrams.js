/* Mathematical Transform Methods — p5.js diagrams.
   Every figure is computed from the formula stated in its caption (no hand-drawn curves).
   Markup:  <figure class="diagram"><div class="diagram-canvas" data-diagram="NAME" role="img" aria-label="…"></div>
            <div class="diagram-controls"></div><figcaption>…</figcaption></figure>
   p5.js runs in instance mode; figures are created lazily when scrolled into view. */
(function () {
  'use strict';
  if (typeof p5 === 'undefined') return;

  var COL = {
    ink: '#3b2a26', soft: '#8a726a', axis: '#6e554d', grid: '#f3e6e9', paper: '#ffffff',
    p1: '#a8584a', p2: '#2f6f8f', p3: '#6b7d2a', p4: '#b5651d',
    f1: 'rgba(244,170,154,0.30)', f2: 'rgba(47,111,143,0.13)', f3: 'rgba(107,125,42,0.15)'
  };
  var REDUCED = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var FONT = 'Mulish';
  var REG = {};
  function def(name, factory) { REG[name] = factory; }
  window.TMMDiagrams = REG;


  // Canvas text is plain text: turn ^{…} and _{…} into Unicode super/subscripts where possible.
  var SUP = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '+': '⁺', '−': '⁻', '-': '⁻', '=': '⁼', '(': '⁽', ')': '⁾',
    a: 'ᵃ', b: 'ᵇ', c: 'ᶜ', d: 'ᵈ', e: 'ᵉ', f: 'ᶠ', g: 'ᵍ', h: 'ʰ', i: 'ⁱ', j: 'ʲ', k: 'ᵏ', l: 'ˡ', m: 'ᵐ', n: 'ⁿ', o: 'ᵒ', p: 'ᵖ', r: 'ʳ', s: 'ˢ', t: 'ᵗ', u: 'ᵘ', v: 'ᵛ', w: 'ʷ', x: 'ˣ', y: 'ʸ', z: 'ᶻ', T: 'ᵀ', 'θ': 'ᶿ', ' ': ' ' };
  var SUB = { '0': '₀', '1': '₁', '2': '₂', '3': '₃', '4': '₄', '5': '₅', '6': '₆', '7': '₇', '8': '₈', '9': '₉', a: 'ₐ', e: 'ₑ', o: 'ₒ', x: 'ₓ', h: 'ₕ', k: 'ₖ', l: 'ₗ', m: 'ₘ', n: 'ₙ', p: 'ₚ', s: 'ₛ', t: 'ₜ', '+': '₊', '−': '₋', '-': '₋' };
  function conv(str, map, mark) {
    var out = '', ok = true;
    for (var i = 0; i < str.length; i++) { if (map[str[i]]) out += map[str[i]]; else { ok = false; break; } }
    return ok ? out : mark + '(' + str + ')';
  }
  function tx(s) {
    return String(s).replace(/\^\{([^}]*)\}/g, function (m, g) { return conv(g, SUP, '^'); })
      .replace(/_\{([^}]*)\}/g, function (m, g) { return conv(g, SUB, '_'); })
      .replace(/_([A-Za-z0-9])(?![A-Za-z0-9])/g, function (m, g) { return SUB[g] || m; });
  }

  /* ---------------- small math helpers ---------------- */
  var PI = Math.PI;
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function fmt(v, d) { if (d === undefined) d = 2; var s = Number(v).toFixed(d); return s === '-0.00' || s === '-0.0' || s === '-0' ? s.slice(1) : s; }
  function niceStep(span, count) {
    var raw = span / Math.max(1, count), mag = Math.pow(10, Math.floor(Math.log10(raw))), n = raw / mag;
    return (n < 1.5 ? 1 : n < 3 ? 2 : n < 7 ? 5 : 10) * mag;
  }
  function ticks(min, max, count) {
    var st = niceStep(max - min, count || 5), out = [];
    for (var v = Math.ceil(min / st) * st; v <= max + 1e-9; v += st) out.push(Math.abs(v) < 1e-12 ? 0 : v);
    return out;
  }
  function tickLabel(v) {
    if (Math.abs(v) >= 1000) return String(Math.round(v));
    var s = String(Math.round(v * 1000) / 1000);
    return s.replace('-', '−');
  }
  // complex numbers as [re, im]
  var Cx = {
    add: function (a, b) { return [a[0] + b[0], a[1] + b[1]]; },
    sub: function (a, b) { return [a[0] - b[0], a[1] - b[1]]; },
    mul: function (a, b) { return [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]]; },
    div: function (a, b) { var d = b[0] * b[0] + b[1] * b[1]; return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]; },
    abs: function (a) { return Math.hypot(a[0], a[1]); },
    exp: function (a) { var r = Math.exp(a[0]); return [r * Math.cos(a[1]), r * Math.sin(a[1])]; },
    polar: function (r, t) { return [r * Math.cos(t), r * Math.sin(t)]; }
  };
  // deterministic pseudo-random numbers (so figures are reproducible)
  function rng(seed) { var s = seed >>> 0; return function () { s = (1664525 * s + 1013904223) >>> 0; return s / 4294967296; }; }

  /* ---------------- drawing helpers ---------------- */
  function dash(p, pat) { p.drawingContext.setLineDash(pat || []); }
  var DASH = { solid: [], dash: [7, 5], dot: [2, 4], dashdot: [8, 4, 2, 4] };

  // A rectangular plotting panel mapping data coordinates to pixels.
  function Panel(p, r, xr, yr, opt) {
    opt = opt || {};
    var pad = Object.assign({ l: 44, r: 12, t: 22, b: 32 }, opt.pad || {});
    var P = {
      p: p, x: r.x + pad.l, y: r.y + pad.t, w: r.w - pad.l - pad.r, h: r.h - pad.t - pad.b,
      xr: xr, yr: yr, opt: opt, outer: r
    };
    if (opt.equal) { // equal scaling (complex planes): shrink to keep aspect 1
      var sx = P.w / (xr[1] - xr[0]), sy = P.h / (yr[1] - yr[0]), s = Math.min(sx, sy);
      var nw = s * (xr[1] - xr[0]), nh = s * (yr[1] - yr[0]);
      P.x += (P.w - nw) / 2; P.y += (P.h - nh) / 2; P.w = nw; P.h = nh;
    }
    P.X = function (v) { return P.x + (v - xr[0]) / (xr[1] - xr[0]) * P.w; };
    P.Y = function (v) { return P.y + P.h - (v - yr[0]) / (yr[1] - yr[0]) * P.h; };
    P.invX = function (px) { return xr[0] + (px - P.x) / P.w * (xr[1] - xr[0]); };
    P.invY = function (py) { return yr[0] + (P.y + P.h - py) / P.h * (yr[1] - yr[0]); };
    P.inside = function (px, py) { return px >= P.x && px <= P.x + P.w && py >= P.y && py <= P.y + P.h; };
    P.clip = function (fn) {
      var c = p.drawingContext; c.save(); c.beginPath(); c.rect(P.x, P.y, P.w, P.h); c.clip(); fn(); c.restore();
    };
    P.frame = function (o) {
      o = o || {};
      p.push();
      p.noStroke(); p.fill(o.bg || '#fff'); p.rect(P.x, P.y, P.w, P.h);
      var xt = o.xticks || ticks(xr[0], xr[1], o.nx || Math.max(3, Math.round(P.w / 70)));
      var yt = o.yticks || ticks(yr[0], yr[1], o.ny || Math.max(3, Math.round(P.h / 45)));
      p.strokeWeight(1); p.stroke(COL.grid);
      xt.forEach(function (v) { p.line(P.X(v), P.y, P.X(v), P.y + P.h); });
      yt.forEach(function (v) { p.line(P.x, P.Y(v), P.x + P.w, P.Y(v)); });
      p.stroke(COL.axis); p.strokeWeight(1.2);
      var y0 = (yr[0] <= 0 && yr[1] >= 0) ? P.Y(0) : P.y + P.h;
      var x0 = (xr[0] <= 0 && xr[1] >= 0) ? P.X(0) : P.x;
      p.line(P.x, y0, P.x + P.w, y0);
      p.line(x0, P.y, x0, P.y + P.h);
      p.noStroke(); p.fill(COL.soft); p.textSize(10.5); p.textFont(FONT);
      p.textAlign(p.CENTER, p.TOP);
      var xl = o.xfmt || tickLabel, yl = o.yfmt || tickLabel;
      xt.forEach(function (v) { if (!(o.hideZeroX && v === 0)) p.text(xl(v), P.X(v), P.y + P.h + 4); });
      p.textAlign(p.RIGHT, p.CENTER);
      yt.forEach(function (v) { p.text(yl(v), P.x - 5, P.Y(v)); });
      p.fill(COL.ink); p.textSize(11.5); p.textStyle(p.BOLD);
      if (o.xlabel) { p.textAlign(p.RIGHT, p.TOP); p.text(o.xlabel, P.x + P.w, P.y + P.h + 17); }
      if (o.ylabel) { p.textAlign(p.LEFT, p.BOTTOM); p.text(o.ylabel, P.x - 38 > r.x ? P.x - 38 : r.x + 2, P.y - 6); }
      if (o.title) { p.textAlign(p.CENTER, p.BOTTOM); p.text(o.title, P.x + P.w / 2, P.y - 6); }
      p.textStyle(p.NORMAL);
      p.pop();
      return P;
    };
    // Plot y = f(x). Breaks the path where f is not finite or leaves the panel by far.
    P.curve = function (f, col, wt, pat, n, xa, xb) {
      n = n || Math.max(200, Math.round(P.w * 1.5));
      xa = xa === undefined ? xr[0] : xa; xb = xb === undefined ? xr[1] : xb;
      P.clip(function () {
        p.push(); p.noFill(); p.stroke(col || COL.p1); p.strokeWeight(wt || 2); dash(p, DASH[pat] || pat);
        var span = yr[1] - yr[0], open = false;
        for (var i = 0; i <= n; i++) {
          var x = xa + (xb - xa) * i / n, y = f(x);
          if (!isFinite(y) || y > yr[1] + 4 * span || y < yr[0] - 4 * span) { if (open) { p.endShape(); open = false; } continue; }
          if (!open) { p.beginShape(); open = true; }
          p.vertex(P.X(x), P.Y(y));
        }
        if (open) p.endShape();
        dash(p); p.pop();
      });
    };
    P.path = function (pts, col, wt, pat) {
      P.clip(function () {
        p.push(); p.noFill(); p.stroke(col || COL.p1); p.strokeWeight(wt || 2); dash(p, DASH[pat] || pat);
        p.beginShape(); pts.forEach(function (q) { p.vertex(P.X(q[0]), P.Y(q[1])); }); p.endShape();
        dash(p); p.pop();
      });
    };
    P.area = function (f, col, xa, xb, n) {
      n = n || 200;
      P.clip(function () {
        p.push(); p.noStroke(); p.fill(col);
        p.beginShape(); p.vertex(P.X(xa), P.Y(0));
        for (var i = 0; i <= n; i++) { var x = xa + (xb - xa) * i / n; p.vertex(P.X(x), P.Y(clamp(f(x), yr[0], yr[1]))); }
        p.vertex(P.X(xb), P.Y(0)); p.endShape(p.CLOSE); p.pop();
      });
    };
    P.stems = function (ns, vals, col, o) {
      o = o || {};
      P.clip(function () {
        p.push(); p.stroke(col || COL.p1); p.strokeWeight(o.wt || 1.6);
        var base = P.Y(clamp(0, yr[0], yr[1]));
        for (var i = 0; i < ns.length; i++) {
          var x = P.X(ns[i]), y = P.Y(clamp(vals[i], yr[0] - 1e9, yr[1] + 1e9));
          if (x < P.x - 2 || x > P.x + P.w + 2) continue;
          p.line(x, base, x, y);
          if (o.hollow) { p.fill('#fff'); } else { p.fill(col || COL.p1); }
          p.circle(x, y, o.r || 6);
        }
        p.pop();
      });
    };
    P.hline = function (y, col, pat, wt) { p.push(); p.stroke(col || COL.soft); p.strokeWeight(wt || 1); dash(p, DASH[pat || 'dash']); p.line(P.x, P.Y(y), P.x + P.w, P.Y(y)); dash(p); p.pop(); };
    P.vline = function (x, col, pat, wt) { p.push(); p.stroke(col || COL.soft); p.strokeWeight(wt || 1); dash(p, DASH[pat || 'dash']); p.line(P.X(x), P.y, P.X(x), P.y + P.h); dash(p); p.pop(); };
    P.label = function (txt, x, y, col, align, size) {
      p.push(); p.noStroke(); p.fill(col || COL.ink); p.textFont(FONT); p.textSize(size || 11.5);
      p.textAlign(align === 'right' ? p.RIGHT : align === 'center' ? p.CENTER : p.LEFT, p.CENTER);
      p.text(txt, P.X(x), P.Y(y)); p.pop();
    };
    P.legend = function (items, corner) {
      p.push(); p.textFont(FONT); p.textSize(11);
      var lw = 0; items.forEach(function (it) { lw = Math.max(lw, p.textWidth(it[0])); });
      var bw = lw + 44, bh = items.length * 16 + 8;
      var bx = corner === 'left' ? P.x + 6 : P.x + P.w - bw - 6, by = corner === 'bottom' ? P.y + P.h - bh - 6 : P.y + 6;
      p.fill(255, 255, 255, 225); p.stroke(COL.grid); p.rect(bx, by, bw, bh, 5);
      items.forEach(function (it, i) {
        var yy = by + 12 + i * 16;
        p.stroke(it[1]); p.strokeWeight(it[3] === 'stem' ? 1.6 : 2.2); dash(p, DASH[it[2]] || []);
        if (it[3] === 'stem') { p.line(bx + 16, yy + 5, bx + 16, yy - 3); p.fill(it[1]); p.circle(bx + 16, yy - 3, 5); }
        else if (it[3] === 'x') { p.strokeWeight(2.2); p.line(bx + 12, yy - 4, bx + 20, yy + 4); p.line(bx + 12, yy + 4, bx + 20, yy - 4); }
        else if (it[3] === 'o') { p.noFill(); p.circle(bx + 16, yy, 8); }
        else if (it[3] === 'fill') { p.noStroke(); p.fill(it[1]); p.rect(bx + 8, yy - 5, 18, 10); }
        else p.line(bx + 6, yy, bx + 28, yy);
        dash(p); p.noStroke(); p.fill(COL.ink); p.textAlign(p.LEFT, p.CENTER); p.text(it[0], bx + 34, yy);
      });
      p.pop();
    };
    // ---- complex-plane decorations ----
    P.unitCircle = function (col) { P.clip(function () { p.push(); p.noFill(); p.stroke(col || COL.axis); p.strokeWeight(1.3); dash(p, DASH.dash); p.ellipse(P.X(0), P.Y(0), P.X(1) - P.X(-1), P.Y(-1) - P.Y(1)); dash(p); p.pop(); }); };
    P.pole = function (re, im, col, label) {
      var x = P.X(re), y = P.Y(im); p.push(); p.stroke(col || COL.p1); p.strokeWeight(2.6);
      p.line(x - 6, y - 6, x + 6, y + 6); p.line(x - 6, y + 6, x + 6, y - 6);
      if (label) { p.noStroke(); p.fill(col || COL.p1); p.textSize(11); p.textAlign(p.LEFT, p.BOTTOM); p.text(label, x + 7, y - 4); }
      p.pop();
    };
    P.zero = function (re, im, col, label) {
      var x = P.X(re), y = P.Y(im); p.push(); p.noFill(); p.stroke(col || COL.p2); p.strokeWeight(2.4); p.circle(x, y, 12);
      if (label) { p.noStroke(); p.fill(col || COL.p2); p.textSize(11); p.textAlign(p.LEFT, p.TOP); p.text(label, x + 7, y + 4); }
      p.pop();
    };
    P.shadeX = function (a, b, col) { // vertical strip a < Re < b (±Infinity allowed)
      P.clip(function () { p.push(); p.noStroke(); p.fill(col || COL.f1);
        var xa = a === -Infinity ? P.x : P.X(a), xb = b === Infinity ? P.x + P.w : P.X(b);
        p.rect(xa, P.y, xb - xa, P.h); p.pop(); });
    };
    P.shadeAnnulus = function (r1, r2, col) { // r1 < |z| < r2
      P.clip(function () {
        var c = p.drawingContext, cx = P.X(0), cy = P.Y(0), k = P.w / (xr[1] - xr[0]);
        c.save(); c.beginPath();
        if (r2 === Infinity) c.rect(P.x, P.y, P.w, P.h); else c.arc(cx, cy, r2 * k, 0, 2 * PI);
        if (r1 > 0) { c.moveTo(cx + r1 * k, cy); c.arc(cx, cy, r1 * k, 0, 2 * PI, true); }
        c.fillStyle = col || COL.f1; c.fill('evenodd'); c.restore();
      });
    };
    return P;
  }

  // Split the canvas into panels; on narrow canvases panels stack in one column.
  function layout(W, H, n, cols, gap) {
    gap = gap === undefined ? 10 : gap;
    var rows = Math.ceil(n / cols), out = [];
    var cw = (W - gap * (cols - 1)) / cols, rh = (H - gap * (rows - 1)) / rows;
    for (var i = 0; i < n; i++) {
      var c = i % cols, r = Math.floor(i / cols);
      out.push({ x: c * (cw + gap), y: r * (rh + gap), w: cw, h: rh });
    }
    return out;
  }
  function narrow(W) { return W < 620; }

  /* ---------------- controls ---------------- */
  var uid = 0;
  function Controls(box, redraw) {
    return {
      slider: function (label, min, max, step, value, f) {
        var id = 'dg-' + (++uid), wrap = document.createElement('label');
        wrap.setAttribute('for', id);
        wrap.innerHTML = '<span>' + label + '</span>';
        var inp = document.createElement('input');
        inp.type = 'range'; inp.id = id; inp.min = min; inp.max = max; inp.step = step; inp.value = value;
        var out = document.createElement('output'); out.setAttribute('for', id);
        var show = function () { out.textContent = f ? f(+inp.value) : inp.value; };
        show();
        inp.addEventListener('input', function () { show(); redraw(); });
        wrap.appendChild(inp); wrap.appendChild(out); box.appendChild(wrap);
        var api = function () { return +inp.value; };
        api.set = function (v) { inp.value = v; show(); };
        api.el = inp;
        return api;
      },
      select: function (label, options, value) {
        var id = 'dg-' + (++uid), wrap = document.createElement('label');
        wrap.setAttribute('for', id); wrap.innerHTML = '<span>' + label + '</span>';
        var sel = document.createElement('select'); sel.id = id;
        options.forEach(function (o) { var op = document.createElement('option'); op.value = o[0]; op.textContent = o[1]; sel.appendChild(op); });
        sel.value = value; sel.addEventListener('change', redraw);
        wrap.appendChild(sel); box.appendChild(wrap);
        return function () { return sel.value; };
      },
      check: function (label, value) {
        var id = 'dg-' + (++uid), wrap = document.createElement('label');
        wrap.setAttribute('for', id);
        var c = document.createElement('input'); c.type = 'checkbox'; c.id = id; c.checked = value;
        c.addEventListener('change', redraw);
        wrap.appendChild(c); wrap.appendChild(document.createTextNode(label)); box.appendChild(wrap);
        return function () { return c.checked; };
      },
      button: function (label, onclick) {
        var b = document.createElement('button'); b.type = 'button'; b.innerHTML = label;
        b.addEventListener('click', onclick); box.appendChild(b); return b;
      }
    };
  }

  /* ---------------- mounting ---------------- */
  function mount(el) {
    var name = el.getAttribute('data-diagram'), factory = REG[name];
    if (!factory || el.getAttribute('data-mounted')) return;
    el.setAttribute('data-mounted', '1');
    var fig = el.closest('figure') || el.parentNode;
    var box = fig.querySelector('.diagram-controls');
    if (!box) { box = document.createElement('div'); box.className = 'diagram-controls'; el.after(box); }
    new p5(function (p) {
      var rawText = p.text.bind(p);
      p.text = function (s) { var a = Array.prototype.slice.call(arguments); a[0] = tx(s); return rawText.apply(null, a); };
      var rawWidth = p.textWidth.bind(p);
      p.textWidth = function (s) { return rawWidth(tx(s)); };
      var spec, playing = false, visible = true, playBtn = null;
      function redraw() { if (!p.isLooping()) p.redraw(); }
      var api = { p: p, ctl: Controls(box, function () { redraw(); }), t: 0, redraw: redraw };
      spec = factory(api) || {};
      function want() { return spec.animated && playing && visible; }
      function sync() { if (want()) p.loop(); else p.noLoop(); }
      if (spec.animated) {
        playing = !REDUCED;
        playBtn = api.ctl.button('', function () { playing = !playing; label(); sync(); });
        var label = function () {
          playBtn.innerHTML = playing ? '<i class="fa-solid fa-pause" aria-hidden="true"></i> Pause' : '<i class="fa-solid fa-play" aria-hidden="true"></i> Play';
          playBtn.setAttribute('aria-pressed', String(playing));
        };
        label();
        if ('IntersectionObserver' in window) {
          new IntersectionObserver(function (es) { visible = es[0].isIntersecting; sync(); }).observe(el);
        }
      }
      function size() {
        var W = Math.max(260, Math.floor(el.clientWidth));
        var H = spec.height ? spec.height(W) : Math.round(clamp(W * 0.5, 240, 460));
        return [W, H];
      }
      p.setup = function () {
        var s = size();
        p.pixelDensity(Math.min(2, window.devicePixelRatio || 1));
        p.createCanvas(s[0], s[1]);
        p.textFont(FONT);
        if (spec.setup) spec.setup(p);
        sync();
        if (!want()) p.redraw();
      };
      p.draw = function () {
        if (want()) api.t += Math.min(p.deltaTime, 50) / 1000;
        p.clear(); p.background(COL.paper);
        p.textFont(FONT);
        spec.draw(p, p.width, p.height, api);
      };
      p.windowResized = function () {
        var s = size();
        if (s[0] !== p.width || s[1] !== p.height) { p.resizeCanvas(s[0], s[1]); redraw(); }
      };
      if (spec.press) p.mousePressed = function () { if (spec.press(p)) { redraw(); return false; } };
      if (spec.drag) p.mouseDragged = function () { if (spec.drag(p)) { redraw(); return false; } };
      if (spec.release) p.mouseReleased = function () { spec.release(p); };
    }, el);
  }

  function boot() {
    var els = document.querySelectorAll('.diagram-canvas[data-diagram]');
    if (!('IntersectionObserver' in window)) { els.forEach(mount); return; }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { io.unobserve(e.target); mount(e.target); } });
    }, { rootMargin: '300px 0px' });
    els.forEach(function (e) { io.observe(e); });
  }

  /* =================================================================
     FOUNDATIONS
     ================================================================= */

  // Euler's formula: e^{iωt} traced on the unit circle; Re → cos, Im → sin.
  def('phasor', function (a) {
    var w = a.ctl.slider('ω (rad/s)', -3, 3, 0.25, 1, function (v) { return fmt(v, 2); });
    return {
      animated: true,
      height: function (W) { return narrow(W) ? 520 : 300; },
      draw: function (p, W, H, A) {
        var t = A.t % 12, om = w(), th = om * t;
        var nar = narrow(W), R = nar ? layout(W, H, 2, 1) : [{ x: 0, y: 0, w: W * 0.36, h: H }, { x: W * 0.36 + 10, y: 0, w: W * 0.64 - 10, h: H }];
        var C = Panel(p, R[0], [-1.35, 1.35], [-1.35, 1.35], { equal: true, pad: { l: 30, b: 28 } }).frame({ xlabel: 'Re', ylabel: 'Im', xticks: [-1, 0, 1], yticks: [-1, 0, 1] });
        C.unitCircle();
        var zx = Math.cos(th), zy = Math.sin(th);
        p.push(); p.stroke(COL.p1); p.strokeWeight(2.5); p.line(C.X(0), C.Y(0), C.X(zx), C.Y(zy));
        p.stroke(COL.p2); p.strokeWeight(1.5); dash(p, DASH.dash); p.line(C.X(zx), C.Y(zy), C.X(zx), C.Y(0));
        p.stroke(COL.p3); dash(p, DASH.dot); p.line(C.X(zx), C.Y(zy), C.X(0), C.Y(zy)); dash(p);
        p.noStroke(); p.fill(COL.p1); p.circle(C.X(zx), C.Y(zy), 9); p.pop();
        C.label('e^{iωt}', zx * 1.08, zy * 1.08 + 0.12, COL.p1, 'center');
        var T = Panel(p, R[1], [0, 12], [-1.3, 1.3]).frame({ xlabel: 't (s)', ylabel: 'value' });
        T.curve(function (x) { return Math.cos(om * x); }, COL.p2, 2.2, 'dash', 400, 0, t);
        T.curve(function (x) { return Math.sin(om * x); }, COL.p3, 2.2, 'dot', 400, 0, t);
        T.vline(t, COL.soft, 'solid');
        T.legend([['Re e^{iωt} = cos ωt', COL.p2, 'dash'], ['Im e^{iωt} = sin ωt', COL.p3, 'dot']]);
        C.label(om < 0 ? 'clockwise (ω < 0)' : om > 0 ? 'counter-clockwise (ω > 0)' : 'ω = 0: no rotation', 0, -1.25, COL.ink, 'center', 11);
      }
    };
  });

  // Partial sums of the geometric series Σ r^n with complex ratio r.
  def('geometric', function (a) {
    var rho = a.ctl.slider('|r|', 0.1, 1.1, 0.01, 0.85, function (v) { return fmt(v, 2); });
    var th = a.ctl.slider('arg r (rad)', 0, 3.14, 0.01, 0.9, function (v) { return fmt(v, 2); });
    return {
      height: function (W) { return narrow(W) ? 560 : 340; },
      draw: function (p, W, H) {
        var r = Cx.polar(rho(), th()), pts = [[0, 0]], s = [0, 0], z = [1, 0], N = 60;
        for (var n = 0; n < N; n++) { s = Cx.add(s, z); pts.push(s.slice()); z = Cx.mul(z, r); }
        var R = narrow(W) ? layout(W, H, 2, 1) : layout(W, H, 2, 2);
        var lim = Cx.div([1, 0], Cx.sub([1, 0], r));
        var span = rho() < 1 ? Math.max(2.5, Cx.abs(lim) * 1.6) : 6;
        var C = Panel(p, R[0], [-span * 0.5, span * 1.1], [-span * 0.8, span * 0.8], { equal: true }).frame({ xlabel: 'Re', ylabel: 'Im', title: 'Partial sums S_N in ℂ' });
        C.path(pts, COL.p1, 1.6);
        P_pts(p, C, pts.slice(0, 25), COL.p1);
        if (rho() < 1) { C.pole(lim[0], lim[1], COL.p2, '1/(1−r)'); }
        var B = Panel(p, R[1], [0, N], [0, Math.max(3, Math.min(40, rho() < 1 ? 2 / (1 - rho()) + 1 : 30))]).frame({ xlabel: 'N', ylabel: '|S_N|', title: '|S_N| against N' });
        B.stems(pts.map(function (q, i) { return i; }), pts.map(function (q) { return Math.hypot(q[0], q[1]); }), COL.p1, { r: 4, wt: 1 });
        if (rho() < 1) { B.hline(Cx.abs(lim), COL.p2, 'dash', 1.5); B.label('|1/(1−r)| = ' + fmt(Cx.abs(lim)), N * 0.35, Cx.abs(lim), COL.p2); }
        B.label(rho() < 1 ? 'converges (|r| < 1)' : rho() === 1 ? 'diverges: |r| = 1' : 'diverges (|r| > 1)', N * 0.35, B.yr[1] * 0.9, rho() < 1 ? COL.p3 : COL.p1);
      }
    };
  });
  function P_pts(p, P, pts, col) { p.push(); p.noStroke(); p.fill(col); pts.forEach(function (q) { if (P.inside(P.X(q[0]), P.Y(q[1]))) p.circle(P.X(q[0]), P.Y(q[1]), 4); }); p.pop(); }

  // Discrete convolution: flip and slide.
  def('convolution', function (a) {
    var x = [1, 2, 1.5, 0.5]; // x[0..3]
    var h = function (k) { return k >= 0 && k <= 8 ? Math.pow(0.7, k) : 0; };
    var xs = function (k) { return k >= 0 && k < x.length ? x[k] : 0; };
    var y = function (n) { var s = 0; for (var k = -2; k <= 14; k++) s += xs(k) * h(n - k); return s; };
    var nS = a.ctl.slider('output index n', -2, 12, 1, 3, function (v) { return String(v); });
    return {
      animated: true,
      height: function (W) { return narrow(W) ? 470 : 380; },
      draw: function (p, W, H, A) {
        var n = nS();
        if (A.t > 0.9) { A.t = 0; n = n >= 12 ? -2 : n + 1; nS.set(n); }
        var R = layout(W, H, 2, 1, 6), ks = [], i;
        for (i = -3; i <= 14; i++) ks.push(i);
        var T = Panel(p, R[0], [-3.5, 14.5], [-0.2, 2.4]).frame({ xlabel: 'k', title: 'x[k] (rose) and flipped, shifted h[n − k] (blue, hollow)' });
        T.stems(ks, ks.map(xs), COL.p1);
        T.stems(ks.map(function (k) { return k + 0.18; }), ks.map(function (k) { return h(n - k); }), COL.p2, { hollow: true });
        var B = Panel(p, R[1], [-3.5, 14.5], [-0.2, 4.4]).frame({ xlabel: 'n', title: 'y[n] = Σ_k x[k] h[n − k]' });
        var ns = [], ys = [];
        for (i = -3; i <= n; i++) { ns.push(i); ys.push(y(i)); }
        B.stems(ns, ys, COL.p3);
        B.stems([n], [y(n)], COL.p1, { r: 9 });
        B.label('y[' + n + '] = ' + fmt(y(n), 3), 6, 3.8, COL.ink);
      }
    };
  });

  // Residue theorem with a movable circular contour.
  def('residues', function (a) {
    // f(z) = 1 / ((z^2 + 1)(z − 2)): simple poles at i, −i, 2
    var poles = [[0, 1], [0, -1], [2, 0]];
    function res(k) { // residue at simple pole = 1 / Π_{j≠k}(p_k − p_j)
      var d = [1, 0]; for (var j = 0; j < 3; j++) if (j !== k) d = Cx.mul(d, Cx.sub(poles[k], poles[j]));
      return Cx.div([1, 0], d);
    }
    var cx = a.ctl.slider('centre Re z₀', -2, 3, 0.05, 0.5, function (v) { return fmt(v); });
    var cy = a.ctl.slider('centre Im z₀', -2, 2, 0.05, 0.5, function (v) { return fmt(v); });
    var rr = a.ctl.slider('radius R', 0.2, 3.5, 0.05, 1.2, function (v) { return fmt(v); });
    return {
      height: function (W) { return narrow(W) ? 420 : 380; },
      draw: function (p, W, H) {
        var P = Panel(p, { x: 0, y: 0, w: W, h: H }, [-3, 4], [-2.6, 2.6], { equal: true, pad: { b: 64 } }).frame({ xlabel: 'Re z', ylabel: 'Im z' });
        var c = [cx(), cy()], R = rr(), sum = [0, 0], inside = [];
        P.clip(function () {
          p.push(); p.stroke(COL.p2); p.strokeWeight(2.2); p.fill(COL.f2); var k = P.w / 7;
          p.circle(P.X(c[0]), P.Y(c[1]), 2 * R * k);
          // orientation arrow
          var ax = P.X(c[0] + R), ay = P.Y(c[1]); p.fill(COL.p2); p.noStroke(); p.triangle(ax - 6, ay + 4, ax + 6, ay + 4, ax, ay - 8); p.pop();
        });
        poles.forEach(function (q, i) {
          var d = Math.hypot(q[0] - c[0], q[1] - c[1]);
          var lab = ['i', '−i', '2'][i];
          var r = res(i);
          if (Math.abs(d - R) < 1e-6) lab += ' (on contour!)';
          P.pole(q[0], q[1], d < R ? COL.p1 : COL.soft, lab);
          if (d < R) { sum = Cx.add(sum, r); inside.push(lab); }
        });
        var I = Cx.mul([0, 2 * PI], sum);
        p.push(); p.noStroke(); p.fill(COL.ink); p.textSize(12.5); p.textAlign(p.LEFT, p.TOP);
        p.text('f(z) = 1 / ((z² + 1)(z − 2)).  Poles enclosed: ' + (inside.length ? inside.join(', ') : 'none'), 8, H - 40);
        p.text('∮ f dz = 2πi Σ Res = ' + fmt(I[0], 4) + (I[1] >= 0 ? ' + ' : ' − ') + fmt(Math.abs(I[1]), 4) + 'i', 8, H - 20);
        p.pop();
      }
    };
  });

  // LTI eigenfunctions: a sinusoid through a first-order low-pass comes out scaled and delayed.
  def('eigen', function (a) {
    var w = a.ctl.slider('input ω (rad/s)', 0.2, 6, 0.1, 1.5, function (v) { return fmt(v, 1); });
    return {
      animated: true,
      height: function (W) { return narrow(W) ? 300 : 280; },
      draw: function (p, W, H, A) {
        var om = w(), tau = 1, Hm = 1 / Math.sqrt(1 + om * om * tau * tau), ph = -Math.atan(om * tau);
        var t0 = A.t % 20;
        var P = Panel(p, { x: 0, y: 0, w: W, h: H }, [t0, t0 + 10], [-1.3, 1.3], { pad: { b: 46 } }).frame({ xlabel: 't (s)', ylabel: 'signal' });
        P.curve(function (t) { return Math.cos(om * t); }, COL.p2, 2, 'dash');
        P.curve(function (t) { return Hm * Math.cos(om * t + ph); }, COL.p1, 2.6);
        P.legend([['input x(t) = cos ωt', COL.p2, 'dash'], ['steady-state output y(t)', COL.p1, 'solid']]);
        p.push(); p.noStroke(); p.fill(COL.ink); p.textSize(12); p.textAlign(p.LEFT, p.TOP);
        p.text('H(iω) = 1/(1 + iωτ), τ = 1 s:   |H| = ' + fmt(Hm, 3) + ',   phase = ' + fmt(ph, 3) + ' rad', 8, H - 18);
        p.pop();
      }
    };
  });

  /* =================================================================
     FOURIER
     ================================================================= */

  // Square-wave partial sums and the Gibbs overshoot.
  def('gibbs', function (a) {
    var N = a.ctl.slider('highest harmonic N', 1, 99, 2, 9, function (v) { return String(v); });
    function S(t) { var s = 0, n = N(); for (var k = 1; k <= n; k += 2) s += Math.sin(k * t) / k; return 4 / PI * s; }
    function sq(t) { var m = ((t % (2 * PI)) + 2 * PI) % (2 * PI); return m === 0 || m === PI ? 0 : m < PI ? 1 : -1; }
    return {
      height: function (W) { return narrow(W) ? 520 : 330; },
      draw: function (p, W, H) {
        var R = narrow(W) ? layout(W, H, 2, 1) : [{ x: 0, y: 0, w: W * 0.62, h: H }, { x: W * 0.62 + 10, y: 0, w: W * 0.38 - 10, h: H }];
        var A = Panel(p, R[0], [-PI * 1.1, PI * 1.1], [-1.45, 1.45]).frame({ xlabel: 't (rad)', title: 'Square wave and partial sum S_N', xticks: [-PI, -PI / 2, 0, PI / 2, PI], xfmt: function (v) { return v === 0 ? '0' : (v < 0 ? '−' : '') + (Math.abs(v) === PI ? 'π' : 'π/2'); } });
        A.curve(sq, COL.soft, 1.6, 'dash', 2000);
        A.curve(S, COL.p1, 2.2, null, 1500);
        A.hline(1.1790, COL.p2, 'dot', 1.2);
        A.legend([['square wave', COL.soft, 'dash'], ['S_N (N = ' + N() + ')', COL.p1, 'solid'], ['1.1790 (Gibbs limit)', COL.p2, 'dot']], 'left');
        var B = Panel(p, R[1], [0, 0.8], [0.6, 1.3]).frame({ xlabel: 't (rad)', title: 'Zoom near the jump at t = 0' });
        B.curve(sq, COL.soft, 1.6, 'dash', 400);
        B.curve(S, COL.p1, 2.2, null, 800);
        B.hline(1.1790, COL.p2, 'dot', 1.2);
        // locate the first maximum numerically
        var best = 0, bt = 0; for (var i = 1; i < 2000; i++) { var t = i * 0.8 / 2000, v = S(t); if (v > best) { best = v; bt = t; } if (v < best - 0.05) break; }
        B.label('peak ≈ ' + fmt(best, 4) + ' at t ≈ ' + fmt(bt, 3), 0.05, 0.67, COL.ink);
      }
    };
  });

  // Rotating phasors adding up to a square wave (Fourier section overview).
  def('epicycles', function (a) {
    var K = a.ctl.slider('number of harmonics', 1, 12, 1, 4, function (v) { return String(v); });
    var trail = [];
    return {
      animated: true,
      height: function (W) { return narrow(W) ? 460 : 300; },
      draw: function (p, W, H, A) {
        var t = A.t * 0.9, nar = narrow(W);
        var R = nar ? layout(W, H, 2, 1) : [{ x: 0, y: 0, w: W * 0.36, h: H }, { x: W * 0.36 + 8, y: 0, w: W * 0.64 - 8, h: H }];
        var C = Panel(p, R[0], [-1.9, 1.9], [-1.9, 1.9], { equal: true, pad: { l: 26, b: 24 } }).frame({ xticks: [-1, 0, 1], yticks: [-1, 0, 1] });
        var z = [0, 0];
        p.push(); p.noFill();
        for (var k = 0; k < K(); k++) {
          var n = 2 * k + 1, amp = 4 / (PI * n), nz = Cx.add(z, Cx.polar(amp, n * t));
          p.stroke(COL.grid); p.strokeWeight(1); p.circle(C.X(z[0]), C.Y(z[1]), 2 * amp * C.w / 3.8);
          p.stroke(COL.p1); p.strokeWeight(1.8); p.line(C.X(z[0]), C.Y(z[1]), C.X(nz[0]), C.Y(nz[1]));
          z = nz;
        }
        p.pop();
        trail.unshift(z[1]); if (trail.length > 600) trail.pop();
        var T = Panel(p, R[1], [0, 10], [-1.6, 1.6], { pad: { l: 30 } }).frame({ xlabel: 'time into the past (s)', ylabel: 'Im (sum)' });
        T.curve(function (s) { var m = (((t - s) % (2 * PI)) + 2 * PI) % (2 * PI); return m < PI ? 1 : -1; }, COL.soft, 1.4, 'dash', 800);
        var pts = []; for (var i = 0; i < trail.length; i++) pts.push([i * 1 / 60, trail[i]]);
        T.path(pts, COL.p1, 2.2);
        p.push(); p.stroke(COL.p2); dash(p, DASH.dot); p.line(C.X(z[0]), C.Y(z[1]), T.X(0), T.Y(z[1])); dash(p); p.pop();
      }
    };
  });

  // Rectangular pulse ↔ 2 sin(Aω)/ω.
  def('rect-sinc', function (a) {
    var A = a.ctl.slider('half-width A (s)', 0.25, 3, 0.05, 1, function (v) { return fmt(v); });
    return {
      height: function (W) { return narrow(W) ? 520 : 300; },
      draw: function (p, W, H) {
        var R = narrow(W) ? layout(W, H, 2, 1) : layout(W, H, 2, 2, 14), a0 = A();
        var T = Panel(p, R[0], [-4, 4], [-0.3, 1.4]).frame({ xlabel: 't (s)', title: 'f(t) = 1 for |t| < A, 0 otherwise' });
        T.path([[-4, 0], [-a0, 0], [-a0, 1], [a0, 1], [a0, 0], [4, 0]], COL.p1, 2.4);
        var F = Panel(p, R[1], [-15, 15], [-1.6, 6.5]).frame({ xlabel: 'ω (rad/s)', title: 'F(ω) = 2 sin(Aω)/ω' });
        F.curve(function (w) { return w === 0 ? 2 * a0 : 2 * Math.sin(a0 * w) / w; }, COL.p2, 2.2, null, 1200);
        F.curve(function (w) { return w === 0 ? 2 * a0 : Math.abs(2 * Math.sin(a0 * w) / w); }, COL.p1, 1.2, 'dot', 1200);
        for (var k = 1; k * PI / a0 < 15; k++) { F.label('·', k * PI / a0, 0, COL.ink, 'center', 20); F.label('·', -k * PI / a0, 0, COL.ink, 'center', 20); }
        F.legend([['F(ω) (real, even)', COL.p2, 'solid'], ['|F(ω)|', COL.p1, 'dot']]);
        F.label('first zeros at ω = ±π/A = ±' + fmt(PI / a0), -14, 5.9, COL.ink);
      }
    };
  });

  // Gaussian pair: wide in time ⇔ narrow in frequency.
  def('gaussian', function (a) {
    var s = a.ctl.slider('σ (s)', 0.3, 3, 0.05, 1, function (v) { return fmt(v); });
    return {
      height: function (W) { return narrow(W) ? 520 : 300; },
      draw: function (p, W, H) {
        var R = narrow(W) ? layout(W, H, 2, 1) : layout(W, H, 2, 2, 14), sg = s();
        var T = Panel(p, R[0], [-6, 6], [-0.1, 1.2]).frame({ xlabel: 't (s)', title: 'f(t) = exp(−t²/(2σ²))' });
        T.area(function (t) { return Math.exp(-t * t / (2 * sg * sg)); }, COL.f1, -6, 6);
        T.curve(function (t) { return Math.exp(-t * t / (2 * sg * sg)); }, COL.p1, 2.4);
        T.vline(sg, COL.p1, 'dot'); T.vline(-sg, COL.p1, 'dot'); T.label('±σ', sg + 0.15, 1.08, COL.p1);
        var F = Panel(p, R[1], [-8, 8], [-0.4, 8]).frame({ xlabel: 'ω (rad/s)', title: 'F(ω) = σ√(2π) exp(−σ²ω²/2)' });
        F.area(function (w) { return sg * Math.sqrt(2 * PI) * Math.exp(-sg * sg * w * w / 2); }, COL.f2, -8, 8);
        F.curve(function (w) { return sg * Math.sqrt(2 * PI) * Math.exp(-sg * sg * w * w / 2); }, COL.p2, 2.4);
        F.vline(1 / sg, COL.p2, 'dot'); F.vline(-1 / sg, COL.p2, 'dot'); F.label('±1/σ', 1 / sg + 0.2, 7.3, COL.p2);
        F.label('peak = σ√(2π) = ' + fmt(sg * Math.sqrt(2 * PI)), -7.6, 6.3, COL.ink);
      }
    };
  });

  // Two-sided exponential ↔ Lorentzian.
  def('two-sided-exp', function (a) {
    var A = a.ctl.slider('decay rate a (1/s)', 0.3, 3, 0.05, 1, function (v) { return fmt(v); });
    return {
      height: function (W) { return narrow(W) ? 520 : 300; },
      draw: function (p, W, H) {
        var R = narrow(W) ? layout(W, H, 2, 1) : layout(W, H, 2, 2, 14), a0 = A();
        var T = Panel(p, R[0], [-5, 5], [-0.1, 1.2]).frame({ xlabel: 't (s)', title: 'f(t) = exp(−a|t|)' });
        T.curve(function (t) { return Math.exp(-a0 * Math.abs(t)); }, COL.p1, 2.4, null, 801);
        var F = Panel(p, R[1], [-8, 8], [-0.3, 7]).frame({ xlabel: 'ω (rad/s)', title: 'F(ω) = 2a/(a² + ω²)' });
        F.curve(function (w) { return 2 * a0 / (a0 * a0 + w * w); }, COL.p2, 2.4);
        F.hline(1 / a0, COL.soft, 'dot'); F.vline(a0, COL.soft, 'dot'); F.vline(-a0, COL.soft, 'dot');
        F.label('half height at ω = ±a', a0 + 0.2, 1 / a0 + 0.35, COL.ink);
        F.label('F(0) = 2/a = ' + fmt(2 / a0) + ' = ∫f dt', -7.6, 6.3, COL.ink);
      }
    };
  });

  // Heat equation with Gaussian initial data.
  def('heat', function (a) {
    var kap = a.ctl.slider('diffusivity κ (m²/s)', 0.1, 2, 0.05, 0.5, function (v) { return fmt(v); });
    return {
      animated: true,
      height: function (W) { return narrow(W) ? 540 : 320; },
      draw: function (p, W, H, A) {
        var t = A.t % 6, k = kap(), sg = 0.5, R = narrow(W) ? layout(W, H, 2, 1) : layout(W, H, 2, 2, 14);
        var u = function (x, tt) { var s2 = sg * sg + 2 * k * tt; return sg / Math.sqrt(s2) * Math.exp(-x * x / (2 * s2)); };
        var X = Panel(p, R[0], [-5, 5], [-0.05, 1.1]).frame({ xlabel: 'x (m)', title: 'u(x, t), σ = 0.5 m' });
        [0, 1, 3].forEach(function (tt, i) { X.curve(function (x) { return u(x, tt); }, COL.soft, 1.2, ['dash', 'dot', 'dashdot'][i]); });
        X.curve(function (x) { return u(x, t); }, COL.p1, 2.6);
        X.label('t = ' + fmt(t, 2) + ' s', 2.2, 0.95, COL.p1);
        X.legend([['t = 0, 1, 3 s (grey)', COL.soft, 'dash'], ['current t', COL.p1, 'solid']], 'left');
        var F = Panel(p, R[1], [-6, 6], [-0.05, 1.1]).frame({ xlabel: 'ω (rad/m)', title: 'Û(ω,t)/Û(ω,0) = exp(−κω²t)' });
        F.curve(function (w) { return Math.exp(-k * w * w * t); }, COL.p2, 2.6);
        F.curve(function (w) { return Math.exp(-sg * sg * w * w / 2) * Math.exp(-k * w * w * t); }, COL.p1, 1.6, 'dash');
        F.legend([['damping factor', COL.p2, 'solid'], ['spectrum shape of u(·,t)', COL.p1, 'dash']], 'left');
      }
    };
  });

  // Sampling and aliasing.
  def('aliasing', function (a) {
    var f = a.ctl.slider('signal frequency f (Hz)', 0, 25, 0.25, 7, function (v) { return fmt(v, 2); });
    return {
      height: function (W) { return narrow(W) ? 320 : 300; },
      draw: function (p, W, H) {
        var fs = 10, fr = f(), fa = Math.abs(fr - fs * Math.round(fr / fs));
        var P = Panel(p, { x: 0, y: 0, w: W, h: H }, [0, 1], [-1.4, 1.6], { pad: { b: 48 } }).frame({ xlabel: 't (s)' });
        P.curve(function (t) { return Math.cos(2 * PI * fr * t); }, COL.soft, 1.4, null, 1500);
        P.curve(function (t) { return Math.cos(2 * PI * fa * t); }, COL.p2, 2.2, 'dash', 800);
        var ns = [], vs = []; for (var n = 0; n <= 10; n++) { ns.push(n / fs); vs.push(Math.cos(2 * PI * fr * n / fs)); }
        P.stems(ns, vs, COL.p1, { r: 8 });
        P.legend([['cos 2πft (true signal)', COL.soft, 'solid'], ['samples at fs = 10 Hz', COL.p1, 'solid', 'stem'], ['alias cos 2πf_a t', COL.p2, 'dash']]);
        p.push(); p.noStroke(); p.textSize(12.5); p.fill(fr > fs / 2 ? COL.p1 : COL.p3); p.textAlign(p.LEFT, p.TOP);
        p.text((fr > fs / 2 ? 'ALIASED: ' : 'OK (f ≤ fs/2 = 5 Hz): ') + 'samples are identical to a ' + fmt(fa, 2) + ' Hz tone', 8, H - 18);
        p.pop();
      }
    };
  });

  // DFT leakage and windows.
  def('leakage', function (a) {
    var k0 = a.ctl.slider('tone frequency (bins)', 3, 9, 0.05, 5.5, function (v) { return fmt(v); });
    var win = a.ctl.select('window', [['rect', 'rectangular'], ['hann', 'Hann']], 'rect');
    var N = 32;
    function w(n) { return win() === 'hann' ? 0.5 - 0.5 * Math.cos(2 * PI * n / N) : 1; }
    function dtft(Om) { var re = 0, im = 0; for (var n = 0; n < N; n++) { var x = w(n) * Math.cos(2 * PI * k0() * n / N); re += x * Math.cos(Om * n); im -= x * Math.sin(Om * n); } return Math.hypot(re, im); }
    return {
      height: function (W) { return narrow(W) ? 320 : 300; },
      draw: function (p, W, H) {
        var P = Panel(p, { x: 0, y: 0, w: W, h: H }, [0, 16], [0, 17.5]).frame({ xlabel: 'k (bin) — Ω = 2πk/N, N = 32', ylabel: '|X[k]|' });
        P.curve(function (k) { return dtft(2 * PI * k / N); }, COL.p2, 1.4, 'dash', 700);
        var ks = [], vs = []; for (var k = 0; k <= 16; k++) { ks.push(k); vs.push(dtft(2 * PI * k / N)); }
        P.stems(ks, vs, COL.p1);
        P.vline(k0(), COL.p3, 'dot', 1.4);
        P.legend([['|X[k]| (DFT)', COL.p1, 'solid', 'stem'], ['|DTFT| of windowed data', COL.p2, 'dash'], ['true tone frequency', COL.p3, 'dot']]);
      }
    };
  });

  // Uncertainty: rms widths of |f|² and |F|².
  def('uncertainty', function (a) {
    var kind = a.ctl.select('signal', [['g', 'Gaussian exp(−t²/(2σ²))'], ['e', 'two-sided exp(−|t|/σ)']], 'g');
    var s = a.ctl.slider('width σ (s)', 0.4, 2.5, 0.05, 1, function (v) { return fmt(v); });
    return {
      height: function (W) { return narrow(W) ? 540 : 310; },
      draw: function (p, W, H) {
        var sg = s(), g = kind() === 'g';
        var f2 = g ? function (t) { return Math.exp(-t * t / (sg * sg)); } : function (t) { return Math.exp(-2 * Math.abs(t) / sg); };
        var F2 = g ? function (w) { return Math.exp(-sg * sg * w * w); } : function (w) { var d = 1 + sg * sg * w * w; return 1 / (d * d); };
        var dt = g ? sg / Math.SQRT2 : sg / Math.SQRT2, dw = g ? 1 / (sg * Math.SQRT2) : 1 / sg;
        var R = narrow(W) ? layout(W, H, 2, 1) : layout(W, H, 2, 2, 14);
        var T = Panel(p, R[0], [-5, 5], [0, 1.15], { pad: { b: 44 } }).frame({ xlabel: 't (s)', title: '|f(t)|² (normalised)' });
        T.shadeX(-dt, dt, COL.f1); T.curve(f2, COL.p1, 2.4, null, 801);
        var F = Panel(p, R[1], [-5, 5], [0, 1.15], { pad: { b: 44 } }).frame({ xlabel: 'ω (rad/s)', title: '|F(ω)|² (normalised)' });
        F.shadeX(-dw, dw, COL.f2); F.curve(F2, COL.p2, 2.4, null, 801);
        p.push(); p.noStroke(); p.fill(COL.ink); p.textSize(12.5); p.textAlign(p.LEFT, p.BOTTOM);
        p.text('Δt = ' + fmt(dt, 3) + ' s,  Δω = ' + fmt(dw, 3) + ' rad/s,  Δt·Δω = ' + fmt(dt * dw, 3) + (g ? '  (= ½, the minimum)' : '  (> ½)'), 6, H - 2);
        p.pop();
      }
    };
  });

  /* =================================================================
     LAPLACE
     ================================================================= */

  // ROC of e^{at}u(t): the damped integrand e^{-σt}f(t).
  def('laplace-roc', function (a) {
    var A = a.ctl.slider('growth rate a (1/s)', -1.5, 1.5, 0.05, 0.5, function (v) { return fmt(v); });
    var S = a.ctl.slider('σ = Re s (1/s)', -2, 2.5, 0.05, 1.2, function (v) { return fmt(v); });
    return {
      height: function (W) { return narrow(W) ? 560 : 320; },
      draw: function (p, W, H) {
        var a0 = A(), s0 = S(), ok = s0 > a0;
        var R = narrow(W) ? layout(W, H, 2, 1) : [{ x: 0, y: 0, w: W * 0.58, h: H }, { x: W * 0.58 + 12, y: 0, w: W * 0.42 - 12, h: H }];
        var T = Panel(p, R[0], [0, 6], [-0.1, 3]).frame({ xlabel: 't (s)', title: 'f(t) = e^{at}u(t) and the integrand size e^{−σt}f(t)' });
        T.curve(function (t) { return Math.exp(a0 * t); }, COL.soft, 1.6, 'dash');
        T.area(function (t) { return Math.exp((a0 - s0) * t); }, ok ? COL.f3 : COL.f1, 0, 6);
        T.curve(function (t) { return Math.exp((a0 - s0) * t); }, ok ? COL.p3 : COL.p1, 2.4);
        T.legend([['f(t)', COL.soft, 'dash'], ['|e^{−st} f(t)| = e^{(a−σ)t}', ok ? COL.p3 : COL.p1, 'solid']]);
        var Z = Panel(p, R[1], [-2.5, 2.8], [-2.5, 2.5], { equal: true }).frame({ xlabel: 'σ', ylabel: 'iω', title: 's-plane' });
        Z.shadeX(a0, Infinity, COL.f3);
        Z.vline(s0, COL.p2, 'dash', 1.6);
        Z.pole(a0, 0, COL.p1, 'a');
        Z.label('ROC: Re s > ' + fmt(a0), a0 + 0.1, 2.1, COL.p3);
        Z.label(ok ? '∫ converges at σ' : '∫ diverges at σ', s0 + 0.1, -2.1, ok ? COL.p3 : COL.p1);
      }
    };
  });

  // Dragging a pole pair in the s-plane changes the impulse response.
  function poleDrag(a, cfg) {
    var sx = a.ctl.slider(cfg.xLabel, cfg.xr[0], cfg.xr[1], cfg.step, cfg.x0, function (v) { return fmt(v); });
    var sy = a.ctl.slider(cfg.yLabel, cfg.yr[0], cfg.yr[1], cfg.step, cfg.y0, function (v) { return fmt(v); });
    var plane = null, dragging = false;
    return {
      sx: sx, sy: sy,
      setPlane: function (P) { plane = P; },
      press: function (p) { if (plane && plane.inside(p.mouseX, p.mouseY)) { dragging = true; return this.drag(p); } return false; },
      drag: function (p) {
        if (!dragging || !plane) return false;
        var re = cfg.fromPlane(plane.invX(p.mouseX), plane.invY(p.mouseY));
        sx.set(clamp(Math.round(re[0] / cfg.step) * cfg.step, cfg.xr[0], cfg.xr[1]));
        sy.set(clamp(Math.round(Math.abs(re[1]) / cfg.step) * cfg.step, cfg.yr[0], cfg.yr[1]));
        return true;
      },
      release: function () { dragging = false; }
    };
  }

  def('pole-response', function (a) {
    var d = poleDrag(a, { xLabel: 'Re p (1/s)', yLabel: 'Im p (rad/s)', xr: [-2, 0.6], yr: [0, 6], step: 0.05, x0: -0.4, y0: 3, fromPlane: function (x, y) { return [x, y]; } });
    return {
      height: function (W) { return narrow(W) ? 560 : 320; },
      press: function (p) { return d.press(p); }, drag: function (p) { return d.drag(p); }, release: function () { d.release(); },
      draw: function (p, W, H) {
        var s = d.sx(), w = d.sy();
        var R = narrow(W) ? layout(W, H, 2, 1) : [{ x: 0, y: 0, w: W * 0.38, h: H }, { x: W * 0.38 + 12, y: 0, w: W * 0.62 - 12, h: H }];
        var Z = Panel(p, R[0], [-2.2, 0.8], [-6.5, 6.5], { pad: { l: 34 } }).frame({ xlabel: 'σ', ylabel: 'iω', title: 'drag the pole' });
        Z.shadeX(-Infinity, 0, COL.f3);
        Z.pole(s, w, COL.p1); if (w > 0) Z.pole(s, -w, COL.p1);
        d.setPlane(Z);
        var T = Panel(p, R[1], [0, 10], [-3, 3]).frame({ xlabel: 't (s)', title: 'impulse response h(t) = e^{σt} cos(ωt)' });
        T.curve(function (t) { return Math.exp(s * t); }, COL.soft, 1.2, 'dash'); T.curve(function (t) { return -Math.exp(s * t); }, COL.soft, 1.2, 'dash');
        T.curve(function (t) { return Math.exp(s * t) * Math.cos(w * t); }, COL.p1, 2.4, null, 900);
        var msg = s < -1e-9 ? 'Re p < 0: decays (stable)' : s > 1e-9 ? 'Re p > 0: grows (unstable)' : 'Re p = 0: neither decays nor grows (marginal)';
        T.label(msg, 0.3, 2.65, s < -1e-9 ? COL.p3 : COL.p1);
      }
    };
  });

  // First shifting theorem: multiplying by e^{-at} moves poles left by a.
  def('s-shift', function (a) {
    var A = a.ctl.slider('a (1/s)', 0, 1.5, 0.05, 0.5, function (v) { return fmt(v); });
    return {
      height: function (W) { return narrow(W) ? 540 : 300; },
      draw: function (p, W, H) {
        var a0 = A(), R = narrow(W) ? layout(W, H, 2, 1) : [{ x: 0, y: 0, w: W * 0.6, h: H }, { x: W * 0.6 + 12, y: 0, w: W * 0.4 - 12, h: H }];
        var T = Panel(p, R[0], [0, 8], [-1.2, 1.2]).frame({ xlabel: 't (s)', title: 'sin 2t  and  e^{−at} sin 2t' });
        T.curve(function (t) { return Math.sin(2 * t); }, COL.soft, 1.6, 'dash');
        T.curve(function (t) { return Math.exp(-a0 * t) * Math.sin(2 * t); }, COL.p1, 2.4);
        var Z = Panel(p, R[1], [-2, 1], [-3, 3], { equal: true }).frame({ xlabel: 'σ', ylabel: 'iω', title: 'poles of 2/((s+a)²+4)' });
        Z.pole(0, 2, COL.soft); Z.pole(0, -2, COL.soft);
        Z.pole(-a0, 2, COL.p1); Z.pole(-a0, -2, COL.p1);
        Z.label('shift by −a', -a0 / 2 - 0.3, 2.6, COL.ink);
      }
    };
  });

  // Partial fractions: (s+3)/((s+1)²(s+2)) = −1/(s+1) + 2/(s+1)² + 1/(s+2).
  def('partial-fractions', function (a) {
    var show = a.ctl.check(' show individual terms', true);
    return {
      height: function (W) { return narrow(W) ? 340 : 300; },
      draw: function (p, W, H) {
        var P = Panel(p, { x: 0, y: 0, w: W, h: H }, [0, 8], [-1.1, 1.1]).frame({ xlabel: 't (s)' });
        if (show()) {
          P.curve(function (t) { return -Math.exp(-t); }, COL.p3, 1.6, 'dot');
          P.curve(function (t) { return 2 * t * Math.exp(-t); }, COL.p4, 1.6, 'dashdot');
          P.curve(function (t) { return Math.exp(-2 * t); }, COL.p2, 1.6, 'dash');
        }
        P.curve(function (t) { return -Math.exp(-t) + 2 * t * Math.exp(-t) + Math.exp(-2 * t); }, COL.p1, 2.8);
        var L = [['f(t) = −e^{−t} + 2t e^{−t} + e^{−2t}', COL.p1, 'solid']];
        if (show()) L = L.concat([['−e^{−t}  (A = −1, pole −1)', COL.p3, 'dot'], ['2t e^{−t}  (B = 2, double pole −1)', COL.p4, 'dashdot'], ['e^{−2t}  (C = 1, pole −2)', COL.p2, 'dash']]);
        P.legend(L, 'bottom');
      }
    };
  });

  // Damped oscillator m x'' + c x' + k x = 0, m = 0.5 kg, k = 10 N/m, x(0) = 0.1 m, x'(0) = 0.
  def('oscillator', function (a) {
    var cS = a.ctl.slider('damping c (N·s/m)', 0, 12, 0.1, 2, function (v) { return fmt(v, 1); });
    var m = 0.5, k = 10, wn = Math.sqrt(k / m); // √20 ≈ 4.47 rad/s
    function x(t, z) {
      var x0 = 0.1;
      if (z < 1) { var wd = wn * Math.sqrt(1 - z * z); return x0 * Math.exp(-z * wn * t) * (Math.cos(wd * t) + z * wn / wd * Math.sin(wd * t)); }
      if (Math.abs(z - 1) < 1e-9) return x0 * Math.exp(-wn * t) * (1 + wn * t);
      var r = wn * Math.sqrt(z * z - 1), s1 = -z * wn + r, s2 = -z * wn - r;
      return x0 * (s1 * Math.exp(s2 * t) - s2 * Math.exp(s1 * t)) / (s1 - s2);
    }
    return {
      height: function (W) { return narrow(W) ? 560 : 320; },
      draw: function (p, W, H) {
        var c = cS(), z = c / (2 * Math.sqrt(m * k));
        var R = narrow(W) ? layout(W, H, 2, 1) : [{ x: 0, y: 0, w: W * 0.6, h: H }, { x: W * 0.6 + 12, y: 0, w: W * 0.4 - 12, h: H }];
        var T = Panel(p, R[0], [0, 5], [-0.11, 0.11], { pad: { l: 50 } }).frame({ xlabel: 't (s)', ylabel: 'x (m)', title: 'm = 0.5 kg, k = 10 N/m, x(0) = 0.1 m' });
        if (z < 1 && z > 0) { var env = function (t) { return 0.1 * Math.exp(-z * wn * t) / Math.sqrt(1 - z * z); }; T.curve(env, COL.soft, 1.1, 'dash'); T.curve(function (t) { return -env(t); }, COL.soft, 1.1, 'dash'); }
        T.curve(function (t) { return x(t, z); }, COL.p1, 2.6, null, 900);
        T.label('ζ = ' + fmt(z, 3) + ': ' + (z === 0 ? 'undamped' : z < 1 ? 'underdamped' : Math.abs(z - 1) < 0.01 ? '≈ critically damped' : 'overdamped'), 2.2, 0.092, COL.ink);
        var S = Panel(p, R[1], [-12, 1], [-6, 6], { equal: true }).frame({ xlabel: 'σ (1/s)', ylabel: 'iω (rad/s)', title: 'poles of X(s)' });
        p.push(); p.noFill(); p.stroke(COL.grid); p.strokeWeight(1.4); dash(p, DASH.dot); p.circle(S.X(0), S.Y(0), 2 * wn * S.w / 13); dash(p); p.pop();
        if (z < 1) { var wd = wn * Math.sqrt(1 - z * z); S.pole(-z * wn, wd, COL.p1, fmt(-z * wn, 2) + ' ± ' + fmt(wd, 2) + 'i'); S.pole(-z * wn, -wd, COL.p1); }
        else { var r = wn * Math.sqrt(z * z - 1); S.pole(-z * wn + r, 0, COL.p1); S.pole(-z * wn - r, 0, COL.p1); }
      }
    };
  });

  // Series RLC: capacitor voltage after a 5 V step; L = 10 mH, C = 1 µF (as in the lesson).
  def('rlc', function (a) {
    var Rs = a.ctl.slider('resistance R (Ω)', 0, 500, 5, 100, function (v) { return v + ' Ω'; });
    var L = 0.01, C = 1e-6, V0 = 5, wn = 1 / Math.sqrt(L * C); // 10⁴ rad/s
    function v(t, R) {
      var z = R / 2 * Math.sqrt(C / L);
      if (z < 1) { var wd = wn * Math.sqrt(1 - z * z); return V0 * (1 - Math.exp(-z * wn * t) * (Math.cos(wd * t) + z * wn / wd * Math.sin(wd * t))); }
      if (Math.abs(z - 1) < 1e-9) return V0 * (1 - Math.exp(-wn * t) * (1 + wn * t));
      var r = wn * Math.sqrt(z * z - 1), s1 = -z * wn + r, s2 = -z * wn - r;
      return V0 * (1 - (s1 * Math.exp(s2 * t) - s2 * Math.exp(s1 * t)) / (s1 - s2));
    }
    return {
      height: function (W) { return narrow(W) ? 560 : 320; },
      draw: function (p, W, H) {
        var R = Rs(), z = R / 2 * Math.sqrt(C / L);
        var P = narrow(W) ? layout(W, H, 2, 1) : [{ x: 0, y: 0, w: W * 0.6, h: H }, { x: W * 0.6 + 12, y: 0, w: W * 0.4 - 12, h: H }];
        var T = Panel(p, P[0], [0, 2], [-0.5, 10.5]).frame({ xlabel: 't (ms)', ylabel: 'v (V)', title: 'L = 10 mH, C = 1 µF, 5 V step at t = 0' });
        T.hline(V0, COL.soft, 'dash');
        T.curve(function (ms) { return v(ms / 1000, R); }, COL.p1, 2.6, null, 900);
        T.label('ζ = ' + fmt(z, 3) + (z === 0 ? ' (undamped)' : z < 1 ? ' (underdamped)' : Math.abs(z - 1) < 0.005 ? ' (critical)' : ' (overdamped)'), 0.75, 9.6, COL.ink);
        var S = Panel(p, P[1], [-50, 4], [-12, 12], { equal: true }).frame({ xlabel: 'σ (10³/s)', ylabel: 'iω (10³ rad/s)', title: 'poles of H(s)' });
        S.shadeX(-Infinity, 0, COL.f3);
        var k = 1000;
        if (z < 1) { var wd = wn * Math.sqrt(1 - z * z); S.pole(-z * wn / k, wd / k, COL.p1); S.pole(-z * wn / k, -wd / k, COL.p1); }
        else { var r = wn * Math.sqrt(z * z - 1); S.pole((-z * wn + r) / k, 0, COL.p1); S.pole((-z * wn - r) / k, 0, COL.p1); }
      }
    };
  });

  // Bilateral ROC: the same H(s) = 1/((s+1)(s−2)) with three ROCs.
  def('bilateral-roc', function (a) {
    var roc = a.ctl.select('ROC', [['right', 'Re s > 2  (causal)'], ['strip', '−1 < Re s < 2  (two-sided)'], ['left', 'Re s < −1  (anti-causal)']], 'strip');
    function h(t, r) {
      var c1 = -1 / 3, c2 = 1 / 3, v = 0; // c1/(s+1) + c2/(s−2)
      var right1 = r !== 'left', right2 = r === 'right';
      v += right1 ? (t >= 0 ? c1 * Math.exp(-t) : 0) : (t < 0 ? -c1 * Math.exp(-t) : 0);
      v += right2 ? (t >= 0 ? c2 * Math.exp(2 * t) : 0) : (t < 0 ? -c2 * Math.exp(2 * t) : 0);
      return v;
    }
    return {
      height: function (W) { return narrow(W) ? 540 : 300; },
      draw: function (p, W, H) {
        var r = roc(), R = narrow(W) ? layout(W, H, 2, 1) : [{ x: 0, y: 0, w: W * 0.4, h: H }, { x: W * 0.4 + 12, y: 0, w: W * 0.6 - 12, h: H }];
        var S = Panel(p, R[0], [-3, 3.5], [-3, 3], { equal: true }).frame({ xlabel: 'σ', ylabel: 'iω', title: 'H(s) = 1/((s+1)(s−2))' });
        if (r === 'right') S.shadeX(2, Infinity, COL.f3); else if (r === 'strip') S.shadeX(-1, 2, COL.f3); else S.shadeX(-Infinity, -1, COL.f3);
        S.pole(-1, 0, COL.p1, '−1'); S.pole(2, 0, COL.p1, '2');
        S.label(r === 'strip' ? 'contains iω-axis: stable' : 'excludes iω-axis: unstable', -2.8, -2.6, r === 'strip' ? COL.p3 : COL.p1);
        var T = Panel(p, R[1], [-4, 4], [-1.6, 1.6]).frame({ xlabel: 't (s)', title: 'h(t) for the chosen ROC' });
        T.curve(function (t) { return h(t, r); }, COL.p1, 2.6, null, 1001);
      }
    };
  });

  /* =================================================================
     Z-TRANSFORM
     ================================================================= */

  def('z-roc', function (a) {
    var A = a.ctl.slider('a', 0.3, 1.6, 0.05, 0.8, function (v) { return fmt(v); });
    var side = a.ctl.select('sequence', [['right', 'x[n] = aⁿ u[n]'], ['left', 'x[n] = −aⁿ u[−n−1]']], 'right');
    return {
      height: function (W) { return narrow(W) ? 560 : 320; },
      draw: function (p, W, H) {
        var a0 = A(), r = side() === 'right';
        var R = narrow(W) ? layout(W, H, 2, 1) : [{ x: 0, y: 0, w: W * 0.58, h: H }, { x: W * 0.58 + 12, y: 0, w: W * 0.42 - 12, h: H }];
        var ns = [], vs = []; for (var n = -10; n <= 10; n++) { ns.push(n); vs.push(r ? (n >= 0 ? Math.pow(a0, n) : 0) : (n <= -1 ? -Math.pow(a0, n) : 0)); }
        var ymax = Math.min(6, Math.max(1.2, Math.max.apply(null, vs.map(Math.abs)) * 1.1));
        var T = Panel(p, R[0], [-10.5, 10.5], [-ymax, ymax]).frame({ xlabel: 'n', title: r ? 'right-sided: aⁿ u[n]' : 'left-sided: −aⁿ u[−n−1]' });
        T.stems(ns, vs, COL.p1, { r: 5 });
        var Z = Panel(p, R[1], [-2, 2], [-2, 2], { equal: true }).frame({ xlabel: 'Re z', ylabel: 'Im z', title: 'X(z) = z/(z − a) — same formula' });
        Z.shadeAnnulus(r ? a0 : 0, r ? Infinity : a0, COL.f3);
        Z.unitCircle(); Z.pole(a0, 0, COL.p1, 'a'); Z.zero(0, 0, COL.p2);
        Z.label(r ? 'ROC |z| > ' + fmt(a0) : 'ROC |z| < ' + fmt(a0), -1.9, -1.8, COL.p3);
        var stable = r ? a0 < 1 : a0 > 1;
        Z.label(stable ? 'unit circle in ROC: Σ|x| < ∞' : 'unit circle not in ROC', -1.9, 1.8, stable ? COL.p3 : COL.p1);
      }
    };
  });

  def('z-pole-response', function (a) {
    var d = poleDrag(a, { xLabel: 'radius r', yLabel: 'angle θ (rad)', xr: [0, 1.15], yr: [0, 3.1], step: 0.01, x0: 0.85, y0: 0.6, fromPlane: function (x, y) { return [Math.hypot(x, y), Math.atan2(Math.abs(y), x)]; } });
    return {
      height: function (W) { return narrow(W) ? 560 : 320; },
      press: function (p) { return d.press(p); }, drag: function (p) { return d.drag(p); }, release: function () { d.release(); },
      draw: function (p, W, H) {
        var r = d.sx(), th = d.sy();
        var R = narrow(W) ? layout(W, H, 2, 1) : [{ x: 0, y: 0, w: W * 0.38, h: H }, { x: W * 0.38 + 12, y: 0, w: W * 0.62 - 12, h: H }];
        var Z = Panel(p, R[0], [-1.3, 1.3], [-1.3, 1.3], { equal: true, pad: { l: 34 } }).frame({ xlabel: 'Re z', ylabel: 'Im z', title: 'drag the pole' });
        Z.shadeAnnulus(0, 1, COL.f3); Z.unitCircle();
        Z.pole(r * Math.cos(th), r * Math.sin(th), COL.p1); Z.pole(r * Math.cos(th), -r * Math.sin(th), COL.p1);
        d.setPlane(Z);
        var ns = [], vs = []; for (var n = 0; n <= 30; n++) { ns.push(n); vs.push(Math.pow(r, n) * Math.cos(th * n)); }
        var T = Panel(p, R[1], [-0.5, 30.5], [-2.2, 2.2]).frame({ xlabel: 'n', title: 'h[n] = rⁿ cos(θn), n ≥ 0 (causal)' });
        T.stems(ns, vs, COL.p1, { r: 4.5, wt: 1.3 });
        T.label(r < 1 - 1e-9 ? 'r < 1: decays (stable)' : r > 1 + 1e-9 ? 'r > 1: grows (unstable)' : 'r = 1: marginal', 1, 1.95, r < 1 - 1e-9 ? COL.p3 : COL.p1);
      }
    };
  });

  // Multiplying by rⁿ scales poles and the ROC radially.
  def('z-scaling', function (a) {
    var S = a.ctl.slider('scale r', 0.5, 1.4, 0.01, 1, function (v) { return fmt(v); });
    return {
      height: function (W) { return narrow(W) ? 560 : 320; },
      draw: function (p, W, H) {
        var r = S(), b = 0.8, th = PI / 4;
        var R = narrow(W) ? layout(W, H, 2, 1) : [{ x: 0, y: 0, w: W * 0.58, h: H }, { x: W * 0.58 + 12, y: 0, w: W * 0.42 - 12, h: H }];
        var ns = [], v0 = [], v1 = []; for (var n = 0; n <= 25; n++) { ns.push(n); v0.push(Math.pow(b, n) * Math.cos(th * n)); v1.push(Math.pow(r * b, n) * Math.cos(th * n)); }
        var T = Panel(p, R[0], [-0.5, 25.5], [-1.2, 1.4]).frame({ xlabel: 'n', title: 'x[n] = 0.8ⁿ cos(πn/4) u[n]  and  rⁿ x[n]' });
        T.stems(ns.map(function (n) { return n + 0.2; }), v0, COL.soft, { r: 4, wt: 1, hollow: true });
        T.stems(ns, v1, COL.p1, { r: 5 });
        var Z = Panel(p, R[1], [-1.5, 1.5], [-1.5, 1.5], { equal: true }).frame({ xlabel: 'Re z', ylabel: 'Im z', title: 'poles move from 0.8e^{±iπ/4} to r·0.8e^{±iπ/4}' });
        Z.shadeAnnulus(r * b, Infinity, COL.f3); Z.unitCircle();
        Z.pole(b * Math.cos(th), b * Math.sin(th), COL.soft); Z.pole(b * Math.cos(th), -b * Math.sin(th), COL.soft);
        Z.pole(r * b * Math.cos(th), r * b * Math.sin(th), COL.p1); Z.pole(r * b * Math.cos(th), -r * b * Math.sin(th), COL.p1);
        Z.label('ROC |z| > ' + fmt(r * b, 3), -1.45, -1.35, COL.p3);
      }
    };
  });

  // Power-series (long-division) inversion of X(z) = (1 + 2z⁻¹)/(1 − z⁻¹ + ½z⁻²), |z| > 1/√2.
  def('long-division', function (a) {
    var N = a.ctl.slider('coefficients computed', 1, 25, 1, 6, function (v) { return String(v); });
    return {
      height: function (W) { return narrow(W) ? 340 : 300; },
      draw: function (p, W, H) {
        var x = [], b = [1, 2];
        for (var n = 0; n < 25; n++) x.push((b[n] || 0) + (n >= 1 ? x[n - 1] : 0) - (n >= 2 ? 0.5 * x[n - 2] : 0));
        var P = Panel(p, { x: 0, y: 0, w: W, h: H }, [-0.5, 24.5], [-2, 3.5], { pad: { b: 46 } }).frame({ xlabel: 'n' });
        P.curve(function (t) { return Math.pow(Math.SQRT1_2, t) * (Math.cos(PI * t / 4) + 5 * Math.sin(PI * t / 4)); }, COL.p2, 1.4, 'dash');
        var ns = [], vs = []; for (var i = 0; i < N(); i++) { ns.push(i); vs.push(x[i]); }
        P.stems(ns, vs, COL.p1);
        P.legend([['x[n] from the recursion x[n] = b_n + x[n−1] − ½x[n−2]', COL.p1, 'solid', 'stem'], ['closed form (1/√2)ⁿ(cos πn/4 + 5 sin πn/4)', COL.p2, 'dash']]);
        p.push(); p.noStroke(); p.fill(COL.ink); p.textSize(12); p.textAlign(p.LEFT, p.TOP);
        p.text('X(z) = ' + x.slice(0, Math.min(N(), 5)).map(function (v, i) { return fmt(v, 3) + (i ? 'z^−' + i : ''); }).join(' + ') + (N() > 5 ? ' + …' : ''), 8, H - 18);
        p.pop();
      }
    };
  });

  // M-point moving average: impulse response, zeros on the unit circle, magnitude response.
  def('fir-ma', function (a) {
    var M = a.ctl.slider('length M', 2, 10, 1, 4, function (v) { return String(v); });
    return {
      height: function (W) { return narrow(W) ? 720 : 300; },
      draw: function (p, W, H) {
        var m = M(), R = narrow(W) ? layout(W, H, 3, 1) : [{ x: 0, y: 0, w: W * 0.3, h: H }, { x: W * 0.3 + 10, y: 0, w: W * 0.28 - 10, h: H }, { x: W * 0.58 + 10, y: 0, w: W * 0.42 - 10, h: H }];
        var ns = [], hs = []; for (var n = -1; n <= 11; n++) { ns.push(n); hs.push(n >= 0 && n < m ? 1 / m : 0); }
        var T = Panel(p, R[0], [-1.5, 11.5], [0, 0.6]).frame({ xlabel: 'n', title: 'h[n] = 1/M, 0 ≤ n < M' });
        T.stems(ns, hs, COL.p1, { r: 5 });
        var Z = Panel(p, R[1], [-1.3, 1.3], [-1.3, 1.3], { equal: true, pad: { l: 30 } }).frame({ xlabel: 'Re z', title: 'zeros & poles' });
        Z.unitCircle();
        for (var k = 1; k < m; k++) Z.zero(Math.cos(2 * PI * k / m), Math.sin(2 * PI * k / m), COL.p2);
        Z.pole(0, 0, COL.p1, (m - 1) + '×');
        var F = Panel(p, R[2], [0, PI], [0, 1.1]).frame({ xlabel: 'Ω (rad/sample)', title: '|H(e^{iΩ})|', xticks: [0, PI / 2, PI], xfmt: function (v) { return v === 0 ? '0' : v === PI ? 'π' : 'π/2'; } });
        F.curve(function (w) { return w < 1e-9 ? 1 : Math.abs(Math.sin(m * w / 2) / (m * Math.sin(w / 2))); }, COL.p1, 2.4);
        for (k = 1; 2 * PI * k / m <= PI + 1e-9; k++) F.vline(2 * PI * k / m, COL.p2, 'dot');
      }
    };
  });

  // First-order IIR low-pass y[n] = a y[n−1] + (1−a) x[n].
  def('iir', function (a) {
    var A = a.ctl.slider('pole a', 0, 0.98, 0.01, 0.9, function (v) { return fmt(v); });
    var R0 = rng(7), noise = []; for (var i = 0; i < 80; i++) noise.push((R0() - 0.5) * 0.9);
    return {
      height: function (W) { return narrow(W) ? 720 : 520; },
      draw: function (p, W, H) {
        var a0 = A(), R = narrow(W) ? layout(W, H, 3, 1) : [{ x: 0, y: 0, w: W / 2 - 6, h: H * 0.48 }, { x: W / 2 + 6, y: 0, w: W / 2 - 6, h: H * 0.48 }, { x: 0, y: H * 0.5 + 6, w: W, h: H * 0.5 - 6 }];
        var ns = [], hs = []; for (var n = 0; n <= 30; n++) { ns.push(n); hs.push((1 - a0) * Math.pow(a0, n)); }
        var T = Panel(p, R[0], [-0.5, 30.5], [0, Math.max(0.25, 1 - a0) * 1.1]).frame({ xlabel: 'n', title: 'h[n] = (1 − a) aⁿ u[n]' });
        T.stems(ns, hs, COL.p1, { r: 4, wt: 1.2 });
        var F = Panel(p, R[1], [0, PI], [0, 1.1]).frame({ xlabel: 'Ω (rad/sample)', title: '|H(e^{iΩ})| = (1−a)/|1 − a e^{−iΩ}|', xticks: [0, PI / 2, PI], xfmt: function (v) { return v === 0 ? '0' : v === PI ? 'π' : 'π/2'; } });
        F.curve(function (w) { return (1 - a0) / Math.hypot(1 - a0 * Math.cos(w), a0 * Math.sin(w)); }, COL.p2, 2.4);
        var x = [], y = [], prev = 0; for (n = 0; n < 80; n++) { x.push((n >= 10 ? 1 : 0) + noise[n]); prev = a0 * prev + (1 - a0) * x[n]; y.push(prev); }
        var S = Panel(p, R[2], [-0.5, 79.5], [-0.7, 1.7]).frame({ xlabel: 'n', title: 'noisy step in (grey dots) → filtered output (rose)' });
        S.stems(x.map(function (v, i) { return i; }), x, COL.soft, { r: 3.5, wt: 0.6, hollow: true });
        S.path(y.map(function (v, i) { return [i, v]; }), COL.p1, 2.4);
      }
    };
  });

  // The map z = e^{sT}.
  def('zmap', function (a) {
    var T = 1;
    var sg = a.ctl.slider('σ = Re s', -1.5, 0.4, 0.02, -0.3, function (v) { return fmt(v); });
    var om = a.ctl.slider('ω = Im s', -3.1, 3.1, 0.02, 1.2, function (v) { return fmt(v); });
    return {
      height: function (W) { return narrow(W) ? 600 : 330; },
      draw: function (p, W, H) {
        var R = narrow(W) ? layout(W, H, 2, 1) : layout(W, H, 2, 2, 16), s = [sg(), om()];
        var S = Panel(p, R[0], [-1.8, 0.8], [-10, 10]).frame({ xlabel: 'σ', ylabel: 'iω', title: 's-plane (T = 1 s)', yticks: [-2 * PI, -PI, 0, PI, 2 * PI], yfmt: function (v) { return v === 0 ? '0' : (v < 0 ? '−' : '') + (Math.abs(v) > 4 ? '2π' : 'π'); } });
        S.shadeX(-Infinity, 0, COL.f3);
        S.hline(PI, COL.p2, 'dash'); S.hline(-PI, COL.p2, 'dash');
        for (var k = -1; k <= 1; k++) S.pole(s[0], s[1] + 2 * PI * k, k === 0 ? COL.p1 : COL.p4);
        S.label('primary strip |ω| < π/T', -1.75, PI - 0.9, COL.p2);
        var z = Cx.exp([s[0] * T, s[1] * T]);
        var Zp = Panel(p, R[1], [-1.6, 1.6], [-1.6, 1.6], { equal: true }).frame({ xlabel: 'Re z', ylabel: 'Im z', title: 'z = e^{sT}' });
        Zp.shadeAnnulus(0, 1, COL.f3); Zp.unitCircle();
        Zp.pole(z[0], z[1], COL.p1);
        Zp.label('|z| = e^{σT} = ' + fmt(Math.exp(s[0] * T), 3), -1.55, -1.45, COL.ink);
        Zp.label('all three s-points map here', z[0] + 0.1, z[1] + 0.18, COL.p4, 'left', 11);
      }
    };
  });

  /* =================================================================
     CONNECTIONS
     ================================================================= */

  // One signal, three transforms: f(t) = e^{-at}u(t) and its samples.
  def('three-views', function (a) {
    var A = a.ctl.slider('decay rate a (1/s)', 0.2, 2, 0.05, 0.7, function (v) { return fmt(v); });
    var Ts = a.ctl.slider('sample spacing T (s)', 0.2, 1.5, 0.05, 0.5, function (v) { return fmt(v); });
    return {
      height: function (W) { return narrow(W) ? 1000 : 560; },
      draw: function (p, W, H) {
        var a0 = A(), T = Ts(), R = narrow(W) ? layout(W, H, 4, 1, 12) : layout(W, H, 4, 2, 16);
        var P1 = Panel(p, R[0], [-0.5, 6], [-0.1, 1.15]).frame({ xlabel: 't (s)', title: 'f(t) = e^{−at}u(t) and samples x[n] = f(nT)' });
        P1.curve(function (t) { return t < 0 ? 0 : Math.exp(-a0 * t); }, COL.p1, 2.4, null, 800);
        var ns = [], vs = []; for (var n = 0; n * T <= 6; n++) { ns.push(n * T); vs.push(Math.exp(-a0 * n * T)); }
        P1.stems(ns, vs, COL.p2, { r: 5, hollow: true });
        var P2 = Panel(p, R[1], [-10, 10], [0, 1.7]).frame({ xlabel: 'ω (rad/s)', title: 'Fourier: |F(ω)| = 1/√(a² + ω²) (normalised)' });
        P2.curve(function (w) { return a0 / Math.hypot(a0, w); }, COL.p1, 2.4);
        // DTFT of samples, same normalisation (scaled by T): T/|1 − q e^{−iωT}|
        var q = Math.exp(-a0 * T);
        P2.curve(function (w) { return a0 * T / Math.hypot(1 - q * Math.cos(w * T), q * Math.sin(w * T)); }, COL.p2, 1.6, 'dash', 900);
        P2.legend([['|F(ω)|·a', COL.p1, 'solid'], ['T·|X(e^{iωT})|·a (periodic!)', COL.p2, 'dash']]);
        var P3 = Panel(p, R[2], [-2.5, 1.5], [-2, 2], { equal: true }).frame({ xlabel: 'σ', ylabel: 'iω', title: 'Laplace: pole −a, ROC Re s > −a' });
        P3.shadeX(-a0, Infinity, COL.f1); P3.pole(-a0, 0, COL.p1, '−a');
        P3.label('iω-axis inside ROC ⇒ F(ω) = F_L(iω)', -2.4, -1.75, COL.ink, 'left', 10.5);
        var P4 = Panel(p, R[3], [-1.5, 1.5], [-1.5, 1.5], { equal: true }).frame({ xlabel: 'Re z', ylabel: 'Im z', title: 'Z: X(z) = z/(z − e^{−aT}), |z| > e^{−aT}' });
        P4.shadeAnnulus(q, Infinity, COL.f2); P4.unitCircle(); P4.pole(q, 0, COL.p2, fmt(q, 3)); P4.zero(0, 0, COL.p2);
      }
    };
  });

  // Spectrum of a sampled signal: periodic replicas.
  def('sampling-spectrum', function (a) {
    var ws = a.ctl.slider('sampling rate ω_s = 2π/T (rad/s)', 2, 14, 0.1, 9, function (v) { return fmt(v, 1); });
    var B = 3;
    function F(w) { return Math.max(0, 1 - Math.abs(w) / B); }
    return {
      height: function (W) { return narrow(W) ? 320 : 300; },
      draw: function (p, W, H) {
        var s = ws(), P = Panel(p, { x: 0, y: 0, w: W, h: H }, [-20, 20], [0, 2.2], { pad: { b: 46 } }).frame({ xlabel: 'ω (rad/s)' });
        for (var k = -6; k <= 6; k++) if (k !== 0) P.curve((function (kk) { return function (w) { return F(w - kk * s); }; })(k), COL.soft, 1.2, 'dash', 800);
        P.curve(F, COL.p2, 1.6, 'dash', 800);
        P.curve(function (w) { var t = 0; for (var k = -8; k <= 8; k++) t += F(w - k * s); return t; }, COL.p1, 2.4, null, 1600);
        P.vline(s / 2, COL.p3, 'dot'); P.vline(-s / 2, COL.p3, 'dot');
        P.legend([['T·X(e^{iωT}) = Σ_k F(ω − kω_s)', COL.p1, 'solid'], ['F(ω), band-limited to |ω| ≤ 3', COL.p2, 'dash'], ['±ω_s/2', COL.p3, 'dot']]);
        p.push(); p.noStroke(); p.textSize(12.5); p.textAlign(p.LEFT, p.TOP); p.fill(s >= 2 * B ? COL.p3 : COL.p1);
        p.text(s >= 2 * B ? 'ω_s ≥ 2·3: replicas do not overlap — F is recoverable' : 'ω_s < 6 rad/s: replicas overlap (aliasing)', 8, H - 18);
        p.pop();
      }
    };
  });

  // Static diagram helper: boxes and labelled arrows.
  function boxDiagram(nodes, edges, Hfun) {
    return function () {
      return {
        height: Hfun,
        draw: function (p, W, H) {
          var nar = narrow(W);
          function pos(n) { var c = nar ? n.m : n.d; return [c[0] * W, c[1] * H]; }
          p.textFont(FONT);
          edges.forEach(function (e) {
            var A = pos(nodes[e[0]]), B = pos(nodes[e[1]]);
            p.push(); p.stroke(COL.soft); p.strokeWeight(1.6); dash(p, e[3] ? DASH.dash : []);
            var dx = B[0] - A[0], dy = B[1] - A[1], L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L;
            var sA = 48, sB = 52, x1 = A[0] + ux * sA * 1.4, y1 = A[1] + uy * sA * 0.55, x2 = B[0] - ux * sB * 1.4, y2 = B[1] - uy * sB * 0.55;
            p.line(x1, y1, x2, y2); dash(p);
            p.fill(COL.soft); p.noStroke(); p.push(); p.translate(x2, y2); p.rotate(Math.atan2(uy, ux)); p.triangle(0, 0, -9, -4.5, -9, 4.5); p.pop();
            p.fill(COL.ink); p.textSize(nar ? 10.5 : 11.5); p.textAlign(p.CENTER, p.CENTER);
            var mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
            if (e[2]) {
              var tw = p.textWidth(e[2]) + 8; p.fill(255, 255, 255, 235); p.rect(mx - tw / 2, my - 9, tw, 18, 4);
              p.fill(COL.p2); p.text(e[2], mx, my);
            }
            p.pop();
          });
          Object.keys(nodes).forEach(function (k) {
            var n = nodes[k], c = pos(n);
            p.push(); p.textSize(nar ? 11.5 : 13); p.textStyle(p.BOLD);
            var lines = n.t.split('\n'), tw = 0; lines.forEach(function (l) { tw = Math.max(tw, p.textWidth(l)); });
            var bw = tw + 22, bh = lines.length * 17 + 14;
            p.stroke(n.c || COL.p1); p.strokeWeight(2); p.fill('#fffaf8'); p.rect(c[0] - bw / 2, c[1] - bh / 2, bw, bh, 8);
            p.noStroke(); p.fill(COL.ink); p.textAlign(p.CENTER, p.CENTER);
            lines.forEach(function (l, i) { if (i) p.textStyle(p.NORMAL); p.text(l, c[0], c[1] - (lines.length - 1) * 8.5 + i * 17); });
            p.pop();
          });
        }
      };
    };
  }

  def('family', boxDiagram({
    fs: { t: 'Fourier series\nperiodic f(t), c_n', d: [0.14, 0.2], m: [0.27, 0.08], c: COL.p1 },
    ft: { t: 'Fourier transform\nF(ω), ω ∈ ℝ', d: [0.5, 0.2], m: [0.73, 0.08], c: COL.p1 },
    lt: { t: 'Laplace transform\nF(s), s ∈ ℂ', d: [0.86, 0.2], m: [0.5, 0.3], c: COL.p2 },
    dtft: { t: 'DTFT\nX(e^{iΩ})', d: [0.5, 0.8], m: [0.27, 0.62], c: COL.p3 },
    zt: { t: 'Z-transform\nX(z), z ∈ ℂ', d: [0.86, 0.8], m: [0.73, 0.62], c: COL.p3 },
    dft: { t: 'DFT / FFT\nX[k], N numbers', d: [0.14, 0.8], m: [0.5, 0.9], c: COL.p4 }
  }, [
    ['fs', 'ft', 'period T → ∞ (heuristic)', true],
    ['lt', 'ft', 's = iω (if iω-axis in ROC)'],
    ['zt', 'dtft', 'z = e^{iΩ} (if |z|=1 in ROC)'],
    ['ft', 'dtft', 'sample f(nT)', true],
    ['dtft', 'dft', 'sample Ω_k = 2πk/N'],
    ['lt', 'zt', 'z = e^{sT} (impulse train)', true]
  ], function (W) { return narrow(W) ? 520 : 360; }));

  def('decision', boxDiagram({
    q1: { t: 'Is the independent variable\ncontinuous (t) or discrete (n)?', d: [0.5, 0.1], m: [0.5, 0.07], c: COL.ink },
    c: { t: 'Continuous', d: [0.25, 0.36], m: [0.27, 0.27], c: COL.p1 },
    d: { t: 'Discrete', d: [0.75, 0.36], m: [0.73, 0.27], c: COL.p3 },
    fsr: { t: 'Periodic?\n→ Fourier series', d: [0.09, 0.66], m: [0.2, 0.5], c: COL.p1 },
    ftr: { t: 'Spectrum / PDE on ℝ?\n→ Fourier transform', d: [0.29, 0.9], m: [0.25, 0.72], c: COL.p1 },
    ltr: { t: 'IVP, t ≥ 0, growth?\n→ Laplace', d: [0.45, 0.66], m: [0.25, 0.93], c: COL.p2 },
    zr: { t: 'Recurrence / filter?\n→ Z-transform', d: [0.62, 0.9], m: [0.75, 0.5], c: COL.p3 },
    dfr: { t: 'Finite data block?\n→ DFT / FFT', d: [0.9, 0.66], m: [0.75, 0.75], c: COL.p4 }
  }, [
    ['q1', 'c', 't ∈ ℝ'], ['q1', 'd', 'n ∈ ℤ'],
    ['c', 'fsr', ''], ['c', 'ftr', ''], ['c', 'ltr', ''],
    ['d', 'zr', ''], ['d', 'dfr', '']
  ], function (W) { return narrow(W) ? 620 : 380; }));

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
