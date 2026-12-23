/* =========================================================
   מוסא אל-פול: a pixel / anime game about משה לוי נחום (מל״ן)
   Everything on the canvas is drawn by code at a low resolution
   and scaled up by a whole number, so every pixel stays crisp.

   1. Helpers & canvas     5. Input
   2. Pixel drawing        6. Chapters (road, cart, press, roofs)
   3. Characters           7. Screens & HUD
   4. Sound                8. Main loop
   ========================================================= */
(function () {
  'use strict';

  /* ---------- 1. Helpers & canvas ---------- */
  var $ = function (id) { return document.getElementById(id); };
  var cv = $('cv'), main = cv.getContext('2d'), g = main;
  var W = 480, H = 270, G = 220;       // view size and ground line, in game pixels
  var calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  var touch = matchMedia('(pointer:coarse)').matches;
  var rnd = function (a, b) { return a + Math.random() * (b - a); };
  var pick = function (a) { return a[Math.random() * a.length | 0]; };
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var hash = function (n) { n = Math.sin(n * 127.1) * 43758.5453; return n - Math.floor(n); };
  var OUT = '#1a1430', RED = '#e8362b', GOLD = '#ffd34d', PAPER = '#fff6e6';

  function canvas(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  function paint(w, h, fn) {           // draw into an off-screen canvas
    var c = canvas(w, h), old = g; g = c.getContext('2d'); fn(c); g = old; return c;
  }

  function resize() {
    var d = window.devicePixelRatio || 1, dw = innerWidth * d, dh = innerHeight * d;
    var s = Math.max(1, Math.round(Math.min(dh / 270, dw / 290)));
    W = cv.width = Math.ceil(dw / s); H = cv.height = Math.ceil(dh / s);
    cv.style.width = W * s / d + 'px'; cv.style.height = H * s / d + 'px';
    pxScale = s / d;
    layoutGround(); layers = {};
  }
  var pxScale = 3, layers = {};
  function layoutGround() {
    G = H - (touch ? Math.max(62, H * 0.24 | 0) : 44);
    if (scene && scene.kind === 'press') G = H - Math.ceil($('panel').offsetHeight / pxScale) - 14;
  }

  /* ---------- 2. Pixel drawing ---------- */
  function R(x, y, w, h, c) { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }
  function ell(cx, cy, rx, ry, c) {
    g.fillStyle = c;
    for (var y = -Math.floor(ry); y <= ry; y++) {
      var w = Math.round(rx * Math.sqrt(Math.max(0, 1 - y * y / (ry * ry + ry * .6))));
      g.fillRect(Math.round(cx) - w, Math.round(cy) + y, w * 2 + 1, 1);
    }
  }
  function poly(p, c) {                // flat array x,y,x,y… filled without anti-aliasing
    g.fillStyle = c;
    var lo = 1e9, hi = -1e9, i, n = p.length;
    for (i = 1; i < n; i += 2) { lo = Math.min(lo, p[i]); hi = Math.max(hi, p[i]); }
    for (var y = Math.floor(lo); y <= hi; y++) {
      var xs = [], yy = y + .5;
      for (i = 0; i < n; i += 2) {
        var x1 = p[i], y1 = p[i + 1], x2 = p[(i + 2) % n], y2 = p[(i + 3) % n];
        if ((y1 <= yy) !== (y2 <= yy)) xs.push(x1 + (yy - y1) / (y2 - y1) * (x2 - x1));
      }
      xs.sort(function (a, b) { return a - b; });
      for (i = 0; i + 1 < xs.length; i += 2) {
        var a = Math.round(xs[i]), b = Math.round(xs[i + 1]);
        if (b > a) g.fillRect(a, y, b - a, 1);
      }
    }
  }
  function blob(p, c) {                // smooth closed curve through the points
    var o = [], n = p.length / 2;
    for (var i = 0; i < n; i++) {
      var P = function (k, d) { return p[((k + n) % n) * 2 + d]; };
      for (var t = 0; t < 1; t += .125) for (var d = 0; d < 2; d++) {
        var a = P(i - 1, d), b = P(i, d), e = P(i + 1, d), f = P(i + 2, d);
        o.push(.5 * (2 * b + (e - a) * t + (2 * a - 5 * b + 4 * e - f) * t * t + (3 * b - a - 3 * e + f) * t * t * t));
      }
    }
    poly(o, c);
  }
  function outline(c, col) {           // 1px dark contour round a sprite
    var x = c.getContext('2d'), im = x.getImageData(0, 0, c.width, c.height), d = im.data, w = c.width, h = c.height, add = [];
    var on = function (i, j) { return i >= 0 && j >= 0 && i < w && j < h && d[(j * w + i) * 4 + 3] > 0; };
    for (var j = 0; j < h; j++) for (var i = 0; i < w; i++)
      if (!on(i, j) && (on(i - 1, j) || on(i + 1, j) || on(i, j - 1) || on(i, j + 1))) add.push(i, j);
    x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = col || OUT;
    for (i = 0; i < add.length; i += 2) x.fillRect(add[i], add[i + 1], 1, 1);
    return c;
  }
  var cache = {};
  function sprite(key, w, h, ox, oy, fn) {
    if (!cache[key]) { cache[key] = outline(paint(w, h, function () { g.translate(ox, oy); fn(); })); cache[key].ox = ox; cache[key].oy = oy; }
    return cache[key];
  }
  function put(s, x, y, flip) {
    x = Math.round(x); y = Math.round(y);
    if (!flip) return g.drawImage(s, x - s.ox, y - s.oy);
    g.save(); g.translate(x, 0); g.scale(-1, 1); g.drawImage(s, -s.ox, y - s.oy); g.restore();
  }
  /* pixel text: rasterised small, then every pixel is forced fully on or off */
  var mirrored = false;
  function txt(s, x, y, size, col, edge) {
    var k = 't' + s + size + col + (edge || '');
    if (!cache[k]) {
      var f = '900 ' + size + 'px Rubik, Arial'; main.font = f;
      var w = Math.ceil(main.measureText(s).width) + 6, h = Math.ceil(size * 1.5);
      cache[k] = paint(w, h, function (c) {
        g.font = f; g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = 'rtl'; g.fillStyle = col; g.fillText(s, w / 2, h / 2);
        var im = g.getImageData(0, 0, w, h), d = im.data, n = parseInt(col.slice(1), 16);
        for (var i = 0; i < d.length; i += 4) { d[i + 3] = d[i + 3] > 115 ? 255 : 0; d[i] = n >> 16; d[i + 1] = n >> 8 & 255; d[i + 2] = n & 255; }
        g.putImageData(im, 0, 0); if (edge) outline(c, edge);
      });
      cache[k].ox = w / 2 | 0; cache[k].oy = h / 2 | 0;
    }
    put(cache[k], x, y, mirrored);     // the road runs right-to-left, letters must not be mirrored
  }

  var BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function sky(cols) {                 // dithered gradient between flat colours
    return paint(W, H, function () {
      var im = g.createImageData(W, H), d = im.data;
      var c = cols.map(function (s) { var n = parseInt(s.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; });
      for (var y = 0; y < H; y++) for (var x = 0; x < W; x++) {
        var v = clamp(y / G, 0, .999) * (c.length - 1);
        var q = c[Math.min(c.length - 1, Math.floor(v + (BAYER[(y & 3) * 4 + (x & 3)] + .5) / 16))], i = (y * W + x) * 4;
        d[i] = q[0]; d[i + 1] = q[1]; d[i + 2] = q[2]; d[i + 3] = 255;
      }
      g.putImageData(im, 0, 0);
    });
  }
  function cloud(x, y, s, seed, c) {   // towering anime cumulus: shadow, body, light
    var i, puffs = [];
    for (i = 0; i < 16; i++) { var u = hash(seed + i) * 2 - 1, h = hash(seed + i * 3.7) * (1 - Math.abs(u)); puffs.push([x + u * s * 1.7, y - h * s * 1.5, s * (.28 + .3 * hash(seed + i * 9))]); }
    [[0, 0, 1], [-2, -3, .86], [-4, -5, .6]].forEach(function (o, k) {
      puffs.forEach(function (p) { ell(p[0] + o[0], p[1] + o[1], p[2] * o[2], p[2] * o[2], c[k]); });
    });
  }
  function layer(name, w, fn) {        // tileable parallax strip, painted once
    if (!layers[name]) layers[name] = paint(w, H, fn);
    return layers[name];
  }
  function scroll(img, off) {
    off = Math.round(off) % img.width; if (off < 0) off += img.width;
    for (var x = -off; x < W; x += img.width) g.drawImage(img, x, 0);
  }

  /* ---------- 3. Characters ---------- */
  var SKIN = '#c98557', SKIN2 = '#a3603f';
  var MOSHE = {
    kid: { id: 'kid', hair: '#3a2230', hi: '#7a4a58', coat: '#f7ead0', coat2: '#d9c09c', pants: '#e2cda8', peot: 1, kippa: '#f47b20', sash: '#f47b20', ninja: 1 },
    foul: { id: 'foul', hair: '#3a2230', hi: '#7a4a58', coat: '#f47b20', coat2: '#c4551a', pants: '#2b3a67', peot: 1, kippa: '#fff6e6', apron: '#fff6e6', ninja: 1 },
    man: { id: 'man', hair: '#33222e', hi: '#76566a', coat: '#28305e', coat2: '#1d2247', pants: '#28305e', beard: 1, flower: 1, ninja: 1 },
    post: { id: 'post', hair: '#33222e', hi: '#76566a', coat: '#28305e', coat2: '#1d2247', pants: '#28305e', beard: 1, flower: 1, ninja: 1, bag: 1 }
  };
  /* chibi: feet at 0,0 and facing +x. frame: 0-3 run, 4 idle, 5 blink, 6 jump, 7 happy */
  function chibi(o, f) {
    return sprite('c' + o.id + f, 56, 60, 26, 54, function () {
      var L = [[-5, 4], [-1, 1], [4, -5], [1, -1]][f] || [-3, 2], up = [[0, 2], [3, 0], [2, 0], [0, 3]][f] || [0, 0];
      var b = f === 1 || f === 3 ? -1 : 0; if (f === 6) { L = [-6, 4]; up = [3, 5]; }
      if (o.ninja && f < 4) { L = [[-10, 6], [-4, 2], [6, -9], [2, -4]][f]; up = [[4, 1], [4, 0], [1, 4], [0, 4]][f]; }
      var run = o.ninja && f < 4, shoe = o.ninja ? '#2f55a4' : '#4a2c33', sk = o.skin || SKIN, sk2 = o.skin2 || SKIN2;
      [0, 1].forEach(function (i) { R(L[i] - 1, -9 + b, 4, 8 - up[i] - b, o.pants); if (o.ninja) { R(L[i] - 1, -5 - up[i], 4, 1, '#fff'); } R(L[i] - 1, -2 - up[i], 6, 2, shoe); });
      if (run) g.translate(4, 1);          // lean into the run
      if (o.bag) { R(-13, -17 + b, 9, 11, '#a8623a'); R(-13, -17 + b, 9, 4, '#7e4430'); R(-11, -20 + b, 5, 4, PAPER); }
      poly([-6, -20 + b, 6, -20 + b, 8, -6 + b, -8, -6 + b], o.coat); poly([-6, -20 + b, -2, -20 + b, -4, -6 + b, -8, -6 + b], o.coat2);
      if (o.sash) R(-7, -11 + b, 15, 2, o.sash);
      if (o.apron) { R(-1, -16 + b, 8, 10, o.apron); R(1, -20 + b, 1, 4, o.apron); }
      if (o.beard || o.suit) { poly([1, -20 + b, 7, -20 + b, 5, -12 + b], PAPER); R(4, -19 + b, 2, 6, RED); }
      if (o.flower) { ell(-1, -16 + b, 1.6, 1.6, '#ff9db5'); R(-1, -16 + b, 1, 1, GOLD); }
      var ay = f === 7 || f === 6 ? -23 : -18 + b, ax = [6, 1, -7, 1][f]; if (ax === undefined) ax = f === 6 ? 7 : 2;
      if (run) { var k = f % 2; poly([-5, -19 + b, 0, -17 + b, -13, -11 + b + k, -15, -14 + b + k], o.coat); R(-17, -14 + b + k, 4, 3, sk); poly([-3, -16 + b, 1, -14 + b, -10, -7 + b - k, -12, -10 + b - k], o.coat2); R(-14, -10 + b - k, 3, 3, sk); }
      else if (f === 7) { R(7, -26, 3, 9, o.coat); R(7, -29, 3, 3, sk); R(-10, -26, 3, 9, o.coat2); R(-10, -29, 3, 3, sk); }
      else { poly([-3, -18 + b, 1, -18 + b, ax + 2, ay + 8, ax - 2, ay + 8], o.coat2); R(ax - 2, ay + 8, 4, 3, sk); }
      /* head */
      var y = -30 + b;
      if (!o.bald) { ell(-2, y - 2, 12, 11, o.hair); poly([-13, y - 4, -17, y - 9, -10, y - 11], o.hair); poly([-12, y + 2, -17, y + 1, -9, y + 9], o.hair); }
      ell(1, y + 1, 10, 9, sk); poly([-8, y + 4, 6, y + 9, -3, y + 11, -7, y + 8], sk2);
      ell(-7, y + 2, 2, 3, sk); R(-7, y + 2, 1, 2, sk2);
      if (f === 5 || f === 7) { R(0, y + 2, 4, 1, OUT); R(7, y + 2, 3, 1, OUT); if (f === 7) { R(1, y + 1, 2, 1, OUT); R(8, y + 1, 1, 1, OUT); } }
      else {
        R(0, y - 2, 4, 7, OUT); R(1, y + 2, 2, 2, o.eye || '#b5652b'); R(1, y - 1, 2, 2, '#fff');
        R(7, y - 2, 3, 7, OUT); R(7, y + 2, 2, 2, o.eye || '#b5652b'); R(7, y - 1, 1, 2, '#fff');
      }
      R(-1, y + 6, 3, 1, '#e8776a');
      if (o.beard) { R(3, y + 6, 6, 1, o.hair); poly([2, y + 9, 9, y + 8, 7, y + 15, 4, y + 14], o.hair); R(6, y + 12, 1, 3, '#a89aa5'); }
      else R(4, y + 7, f === 7 ? 4 : 2, f === 7 ? 2 : 1, '#7a2b33');
      if (!o.bald && !o.scarf) {
        poly([-11, y, -10, y - 10, 0, y - 14, 9, y - 10, 12, y - 2, 9, y - 5, 7, y - 1, 4, y - 5, 1, y - 1, -2, y - 5, -5, y + 1, -8, y - 3], o.hair);
        R(-7, y - 9, 5, 2, o.hi); R(-1, y - 10, 6, 2, o.hi); R(6, y - 8, 2, 1, o.hi);
      }
      if (o.ninja) {
        var fl = run ? f % 2 * 3 : 0, dr = run || f === 6 ? 0 : 5;
        poly([-11, y - 6, -11, y - 3, -21, y - 3 + dr + fl, -22, y - 6 + dr + fl], '#2f55a4'); poly([-11, y - 4, -10, y - 1, -18, y + 3 + dr - fl, -20, y + dr - fl], '#1f3d7d');
        poly([-12, y - 7, 0, y - 9, 11, y - 7, 11, y - 3, 0, y - 5, -12, y - 3], '#2f55a4'); R(-1, y - 9, 9, 5, '#8c95ab'); R(-1, y - 9, 9, 4, '#e3e8f2'); R(2, y - 8, 3, 1, OUT); R(4, y - 8, 1, 3, OUT); R(2, y - 7, 1, 2, OUT);
      }
      if (o.scarf) { ell(0, y - 5, 12, 8, o.scarf); ell(1, y + 1, 9, 6, sk); R(0, y - 2, 3, 6, OUT); R(7, y - 2, 2, 6, OUT); R(0, y - 1, 1, 2, '#fff'); R(7, y - 1, 1, 2, '#fff'); R(4, y + 5, 2, 1, '#7a2b33'); poly([-12, y - 2, -7, y - 2, -7, y + 11, -13, y + 9], o.scarf); }
      if (o.peot) { R(-6, y + 4, 2, 3, o.hair); R(-5, y + 7, 2, 3, o.hair); R(-6, y + 10, 2, 3, o.hair); }
      if (o.kippa) { ell(-3, y - 11, 6, 2, o.kippa); R(-6, y - 12, 5, 1, '#ff8a7a'); }
      if (o.cap) { ell(-1, y - 9, 12, 5, o.cap); R(4, y - 7, 11, 2, OUT); R(-8, y - 13, 8, 1, '#bd8459'); }
      if (o.hat) { R(-9, y - 15, 19, 8, o.hat); R(-14, y - 7, 29, 2, o.hat); R(-9, y - 9, 19, 2, o.band || OUT); }
    });
  }
  function folk(id, o) { o.id = id; return o; }
  var NPC = [
    folk('n1', { hair: '#54304a', hi: '#8f5c7c', coat: '#e07a3f', coat2: '#b8562d', pants: '#54406e' }),
    folk('n2', { hair: '#222', hi: '#555', scarf: '#ff9db5', coat: '#7a4fa3', coat2: '#5a3880', pants: '#5a3880' }),
    folk('n3', { hair: '#8a8397', hi: '#c5c0cf', coat: '#4e8f6b', coat2: '#386b50', pants: '#3b3357', beard: 1 }),
    folk('n4', { hair: '#7a3f2a', hi: '#c0714a', coat: '#f0c04a', coat2: '#c48f2c', pants: '#3f5b8c', peot: 1, kippa: '#3f7fc4' }),
    folk('n5', { hair: '#2b2338', hi: '#5c4d73', coat: '#fff6e6', coat2: '#cfc4dd', pants: '#2b2338', suit: 1, hat: '#2b2338' })
  ];

  /* big anime face for the dialogue windows, 96x96. age: 0 boy, 1 young, 2 man */
  function face(cvs, age, mood) {
    cvs.width = cvs.height = 96; var old = g; g = cvs.getContext('2d');
    var bg = [['#f47b20', '#ffb04a'], ['#2f55a4', '#4f7fd0'], ['#d93a1e', '#f47b20']][age], i;
    R(0, 0, 96, 96, bg[0]);
    for (i = 0; i < 22; i++) { var a = i * .2856, b = a + .06 + .09 * hash(i); poly([48, 50, 48 + 90 * Math.cos(a), 50 + 90 * Math.sin(a), 48 + 90 * Math.cos(b), 50 + 90 * Math.sin(b)], bg[1]); }
    var hair = age === 2 ? '#33222e' : '#3a2230', hi = '#7d5064', coat = ['#f7ead0', '#f47b20', '#28305e'][age], c2 = ['#d9c09c', '#c4551a', '#1d2247'][age];
    /* back hair with loose spikes */
    blob([16, 44, 18, 22, 34, 9, 52, 6, 72, 13, 81, 30, 80, 50, 70, 64, 28, 64], hair);
    [[18, 30, 6, 24, 24, 18], [15, 44, 6, 46, 20, 56], [78, 26, 91, 22, 74, 14], [80, 42, 90, 48, 78, 56], [40, 10, 38, 0, 54, 8], [60, 10, 70, 2, 72, 16]].forEach(function (p) { poly(p, hair); });
    /* shoulders */
    poly([8, 97, 14, 84, 36, 76, 60, 76, 82, 84, 88, 97], coat); poly([8, 97, 14, 84, 36, 76, 30, 97], c2);
    R(40, 66, 16, 13, SKIN2);
    if (age === 0) { poly([38, 76, 58, 76, 48, 90], SKIN); poly([14, 90, 30, 78, 34, 78, 18, 97, 12, 97], '#f47b20'); }
    if (age === 1) { poly([40, 76, 56, 76, 48, 84], SKIN); R(32, 84, 32, 13, PAPER); R(34, 77, 3, 8, PAPER); R(59, 77, 3, 8, PAPER); }
    if (age === 2) { poly([38, 75, 58, 75, 48, 97], PAPER); poly([45, 80, 51, 80, 53, 97, 43, 97], RED); poly([38, 75, 34, 82, 46, 97, 40, 97, 28, 80], '#3b4680'); poly([58, 75, 62, 82, 50, 97, 56, 97, 68, 80], '#3b4680');
      [[0, -3], [3, 0], [0, 3], [-3, 0]].forEach(function (d) { ell(72 + d[0], 87 + d[1], 3, 3, '#ff9db5'); }); ell(72, 87, 1.6, 1.6, GOLD); }
    /* face */
    ell(21, 51, 4, 6, SKIN); ell(75, 51, 4, 6, SKIN); R(20, 50, 2, 4, SKIN2); R(75, 50, 2, 4, SKIN2);
    blob([22, 36, 34, 22, 62, 22, 74, 36, 73, 54, 62, 68, 48, 75, 34, 68, 23, 54], SKIN);
    poly([23, 54, 34, 68, 48, 75, 62, 68, 60, 66, 48, 71, 36, 65, 27, 54], SKIN2);
    R(47, 57, 2, 3, SKIN2);
    /* eyes */
    [36, 60].forEach(function (x, k) {
      var s = k ? 1 : -1, ey = 48;
      if (mood === 'happy') { for (var q = -6; q <= 6; q++) R(x + q, ey + Math.round(q * q / 9), 1, 2, OUT); }
      else {
        ell(x, ey + 1, 6, age === 2 ? 6 : 8, '#fff'); ell(x, ey + 2, 4, age === 2 ? 5 : 7, '#6b3520'); ell(x, ey + 4, 3, 3, '#d98238'); ell(x, ey + 1, 2, 3, OUT);
        R(x - 3, ey - 3, 3, 4, '#fff'); R(x + 2, ey + 5, 2, 2, '#fff');
        var t = ey - (age === 2 ? 6 : 8); R(x - 6, t, 13, 2, OUT); R(x + s * 6 - 1, t + 1, 3, 4, OUT); R(x - 6 + (k ? 0 : 0), t + 1, 2, 2, OUT);
      }
      poly(age === 2 ? [x - 7 * s, 40, x + 7 * s, 35, x + 8 * s, 38, x - 7 * s, 43] : [x - 6 * s, 37, x + 6 * s, 35, x + 7 * s, 37, x - 6 * s, 39], hair);
      if (age < 2) { R(x + s * 5 - 3, 59, 6, 2, '#e8776a'); R(x + s * 5 - 1, 58, 1, 4, '#ffb09a'); }
    });
    /* mouth or beard */
    if (age === 2) {
      poly([40, 72, 56, 72, 54, 90, 49, 84, 46, 92, 42, 84], hair); R(46, 84, 1, 6, '#a89aa5'); R(51, 80, 1, 6, '#a89aa5'); R(43, 78, 1, 4, '#a89aa5');
      poly([35, 65, 44, 61, 48, 62, 52, 61, 61, 65, 55, 66, 48, 65, 41, 66], hair); R(45, 68, 7, 2, mood === 'happy' ? '#fff' : '#7a2b33');
    } else if (mood === 'sad') { R(44, 67, 8, 1, '#7a2b33'); R(43, 68, 1, 1, '#7a2b33'); R(52, 68, 1, 1, '#7a2b33'); poly([79, 28, 83, 36, 79, 39, 75, 36], '#8fd8ff'); }
    else { poly([41, 63, 55, 63, 52, 70, 44, 70], '#7a2b33'); R(43, 63, 10, 2, '#fff'); R(46, 68, 4, 2, '#ff8a7a'); }
    /* fringe */
    poly([20, 44, 20, 24, 36, 12, 58, 11, 74, 22, 77, 44, 71, 34, 66, 40, 60, 28, 53, 38, 47, 27, 40, 39, 34, 29, 28, 41, 25, 33], hair);
    poly([28, 26, 36, 18, 50, 16, 46, 20, 36, 23, 32, 29], hi); poly([54, 17, 66, 20, 71, 27, 62, 23], hi);
    if (age === 2) for (i = 0; i < 9; i++) { ell(22 + i * 6.5, 17 - Math.sin(i / 8 * 3.14) * 9, 5, 5, hair); R(20 + i * 6.5, 14 - Math.sin(i / 8 * 3.14) * 9, 4, 1, hi); }
    if (age < 2) [22, 72].forEach(function (x) { for (var j = 0; j < 7; j++) R(x + (j % 2 ? 2 : 0), 56 + j * 3, 3, 4, j % 3 ? hair : hi); });
    if (age === 0) { ell(48, 9, 20, 5, '#f47b20'); R(34, 6, 22, 1, '#ffc08a'); R(30, 11, 37, 2, '#a8431a'); }
    if (age === 1) { ell(48, 9, 18, 4, PAPER); R(32, 11, 33, 2, '#cfc4dd'); }
    /* the headband */
    poly([15, 29, 3, 40, 6, 46, 18, 36], '#1f3d7d'); poly([15, 27, 0, 30, 2, 37, 18, 34], '#2f55a4');
    poly([15, 26, 48, 20, 81, 26, 82, 36, 48, 31, 14, 36], '#2f55a4'); poly([15, 34, 48, 29, 81, 34, 82, 36, 48, 31, 14, 36], '#1f3d7d');
    poly([30, 21, 48, 18, 66, 21, 67, 34, 48, 32, 29, 34], OUT); poly([31, 22, 48, 19, 65, 22, 66, 33, 48, 31, 30, 33], '#e3e8f2'); poly([31, 30, 48, 28, 65, 30, 66, 33, 48, 31, 30, 33], '#9aa3ba');
    [33, 62].forEach(function (x) { R(x, 26, 2, 2, OUT); }); txt('מ', 48, 26, 13, OUT);
    g = old;
  }

  /* ---------- 4. Sound: tiny chiptune in a hijaz scale ---------- */
  var AC = null, muted = store('mute') === '1', step = 0, nextNote = 0;
  var SCALE = [0, 1, 4, 5, 7, 8, 10, 12, 13, 16];
  var TUNES = { road: [0, 2, 3, 2, 4, -1, 3, 2, 1, -1, 2, 1, 0, -1, 0, -1, 4, 5, 6, 5, 4, -1, 3, 4, 2, -1, 3, 2, 1, 0, 0, -1],
    cart: [7, -1, 6, 5, 4, -1, -1, 5, 4, 3, 2, -1, 1, 2, 0, -1], press: [0, -1, 0, 4, -1, 3, 2, -1, 1, -1, 1, 5, -1, 4, 2, -1],
    roofs: [4, 5, 7, 4, 7, 8, 7, -1, 5, 4, 5, 7, 4, -1, 2, -1, 3, 4, 5, 3, 7, 5, 4, -1, 3, 2, 1, 2, 0, -1, 0, -1] };
  function store(k, v) { try { if (v === undefined) return localStorage.getItem('malan-game-' + k); localStorage.setItem('malan-game-' + k, v); } catch (e) { return null; } }
  function beep(f, len, type, vol, slide, at) {
    if (!AC || muted) return;
    var t = at || AC.currentTime, o = AC.createOscillator(), a = AC.createGain();
    o.type = type || 'square'; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + len);
    a.gain.setValueAtTime(vol || .05, t); a.gain.exponentialRampToValueAtTime(.0001, t + len);
    o.connect(a); a.connect(AC.destination); o.start(t); o.stop(t + len);
  }
  var sfx = {
    jump: function () { beep(260, .16, 'square', .04, 560); }, get: function () { beep(880, .07); setTimeout(function () { beep(1320, .1); }, 60); },
    big: function () { [523, 659, 784, 1046].forEach(function (f, i) { setTimeout(function () { beep(f, .18, 'square', .06); }, i * 80); }); },
    hurt: function () { beep(220, .3, 'sawtooth', .07, 60); }, thr: function () { beep(500, .12, 'triangle', .09, 200); },
    press: function () { beep(90, .3, 'sawtooth', .12, 40); beep(1500, .05, 'square', .03); }, tap: function () { beep(620, .05, 'square', .04); }, bad: function () { beep(150, .16, 'square', .05); }
  };
  function wake() { if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; } } if (AC.state === 'suspended') AC.resume(); }
  function music() {
    if (!AC || muted || !running || !scene) return;
    var tune = TUNES[scene.kind], len = scene.kind === 'roofs' ? .15 : .19;
    if (nextNote < AC.currentTime) nextNote = AC.currentTime + .05;
    while (nextNote < AC.currentTime + .15) {
      var n = tune[step % tune.length];
      if (n >= 0) beep(293.7 * Math.pow(2, SCALE[n] / 12), len * 1.5, 'square', .018, 0, nextNote);
      if (step % 4 === 0) beep(step % 16 < 8 ? 73.4 : 87.3, len * 2.4, 'triangle', .07, 0, nextNote);
      step++; nextNote += len;
    }
  }

  /* ---------- 5. Input ---------- */
  var key = { L: 0, R: 0, J: 0, T: 0 }, hit = {};
  var MAP = { ArrowLeft: 'L', KeyA: 'L', ArrowRight: 'R', KeyD: 'R', ArrowUp: 'J', KeyW: 'J', Space: 'J', KeyX: 'T', ArrowDown: 'T', KeyS: 'T', Enter: 'T' };
  var HEB = { KeyT: 'א', KeyC: 'ב', KeyD: 'ג', KeyS: 'ד', KeyV: 'ה', KeyU: 'ו', KeyZ: 'ז', KeyJ: 'ח', KeyY: 'ט', KeyH: 'י', KeyF: 'כ', KeyL: 'ך', KeyK: 'ל', KeyN: 'מ', KeyO: 'ם', KeyB: 'נ', KeyI: 'ן', KeyX: 'ס', KeyG: 'ע', KeyP: 'פ', Semicolon: 'ף', KeyM: 'צ', Period: 'ץ', KeyE: 'ק', KeyR: 'ר', KeyA: 'ש', Comma: 'ת' };
  function press(k, on) { if (on && !key[k]) hit[k] = 1; key[k] = on ? 1 : 0; }
  addEventListener('keydown', function (e) {
    wake(); if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.code === 'Escape' && scene) return togglePause();
    if (!running) return;
    if (scene.kind === 'press') { if (HEB[e.code] && !e.repeat) scene.type(HEB[e.code]); return; }
    if (e.target.tagName === 'BUTTON' && (e.code === 'Enter' || e.code === 'Space')) return;
    if (MAP[e.code]) { e.preventDefault(); if (!e.repeat) press(MAP[e.code], true); }
  });
  addEventListener('keyup', function (e) { if (MAP[e.code]) press(MAP[e.code], false); });
  [].forEach.call(document.querySelectorAll('#touch button'), function (b) {
    var k = b.getAttribute('data-k');
    b.addEventListener('pointerdown', function (e) { e.preventDefault(); wake(); press(k, true); b.classList.add('on'); try { b.setPointerCapture(e.pointerId); } catch (x) { /* already released */ } });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (n) { b.addEventListener(n, function () { press(k, false); b.classList.remove('on'); }); });
    b.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  });
  addEventListener('pointerdown', function (e) { if (e.pointerType === 'touch' && !touch) { touch = true; resize(); if (scene) hud(); } });

  /* ---------- 6. Chapters ---------- */
  var scene = null, running = false, T = 0, parts = [], shake = 0, cut = 0;
  function burst(x, y, cols, n) { for (var i = 0; i < n; i++) parts.push({ x: x, y: y, vx: rnd(-70, 70), vy: rnd(-110, 10), l: rnd(.3, .7), c: pick(cols) }); }
  function puff(x, y, n, big) { for (var i = 0; i < n; i++) parts.push({ x: x + rnd(-6, 6) * (big || 1), y: y - rnd(0, 8) * (big || 1), vx: rnd(-46, 46), vy: rnd(-22, 4), l: rnd(.25, .55), r: rnd(3, 6) * (big ? 1.5 : 1), up: 1 }); }
  function bump(n) { if (!calm) shake = n; }

  /* ----- 6a. shared by the two running chapters (the road and the roofs) ----- */
  function Runner(kind, lv, look) {
    var s = { kind: kind, hp: 3, pts: 0, rank: [0, 0, 0] };
    var p = s.p = { x: 105, y: 0, vx: 0, vy: 0, f: 1, on: true, coy: 0, buf: 0, inv: 0, dj: 1, spin: 0, safe: 105, sy: 0, joy: 0 };
    var cam = 0, bits = [], papers = [];
    s.lv = lv; s.mail = 0;
    lv.bits.forEach(function (a) { for (var i = 0; i < a[2]; i++) bits.push({ x: a[0] + i * 17, y: a[1] - (a[3] ? Math.sin((i + .5) / a[2] * Math.PI) * a[3] : 0), c: 'אבגדהוזחטיכלמנסעפצקרשת'[(a[0] + i * 7) % 22] }); });
    lv.big.forEach(function (b, i) { bits.push({ x: b[0], y: b[1], big: i + 1, c: 'מלן'[i] }); });

    function hurt(fall) {
      if (p.inv > 0 && !fall) return;
      s.hp--; sfx.hurt(); bump(5); p.inv = 1.6;
      if (fall) { p.x = p.safe; p.y = p.sy; p.vx = p.vy = 0; } else { p.vy = -190; p.vx = -p.f * 130; }
      hud(); if (s.hp <= 0) fail();
    }
    s.throwPaper = function () {
      var best = null;
      lv.mail.forEach(function (m) { var d = (m.x - p.x) * p.f; if (!m.done && !m.wait && d > -25 && d < 190 && (!best || d < best.d)) best = { m: m, d: d }; });
      var t = .5, q = { x: p.x, y: p.y - 24, t: 0, vx: p.f * 230, vy: -130 };
      if (best) { best.m.wait = 1; q.to = best.m; q.vx = (best.m.x - q.x) / t; q.vy = (best.m.y - 26 - q.y - 225 * t * t) / t; }
      papers.push(q); sfx.thr();
    };
    s.update = function (dt) {
      var mv = key.L - key.R;            // forward is left, like reading Hebrew
      if (mv) p.f = mv;
      p.vx += clamp(mv * 135 - p.vx, -900 * dt, 900 * dt);
      p.buf = hit.J ? .13 : p.buf - dt; p.coy = p.on ? .1 : p.coy - dt; p.inv -= dt; p.joy -= dt;
      if (p.buf > 0 && p.coy > 0) { p.vy = -335; p.buf = p.coy = 0; p.on = false; p.dj = 1; sfx.jump(); puff(p.x, p.y, 4); }
      else if (hit.J && p.dj && !p.on) { p.vy = -285; p.dj = 0; p.buf = 0; p.spin = .35; sfx.jump(); puff(p.x, p.y, 8); }  // double jump in a cloud of smoke
      p.spin -= dt; if (p.on) p.dj = 1;
      if (!key.J && p.vy < -130 && !p.spring) p.vy = -130;
      if (p.vy >= 0) p.spring = 0;
      if (hit.T && lv.mail) s.throwPaper();
      hit = {};
      p.vy = Math.min(420, p.vy + 900 * dt);
      var oy = p.y; p.x = clamp(p.x + p.vx * dt, 14, lv.len - 14); p.y += p.vy * dt; p.on = false;
      lv.ground.forEach(function (a) {
        if (p.x < a[0] - 5 || p.x > a[1] + 5) return;
        if (oy <= a[2] + 5 && p.y >= a[2] && p.vy >= 0) { p.y = a[2]; p.vy = 0; p.on = true; if (p.x > a[0] + 14 && p.x < a[1] - 14 && p.inv < 0) { p.safe = clamp(p.x, a[0] + 22, a[1] - 22); p.sy = a[2]; } }
        else if (p.y > a[2] + 5) { p.x = p.x < (a[0] + a[1]) / 2 ? a[0] - 6 : a[1] + 6; p.vx = 0; }
      });
      lv.plats.forEach(function (a) {
        if (p.x > a[0] - 4 && p.x < a[0] + a[2] + 4 && oy <= a[1] + 2 && p.y >= a[1] && p.vy >= 0) {
          p.y = a[1];
          if (a[3]) { p.vy = -430; p.spring = 1; p.dj = 1; a[4] = T; sfx.jump(); burst(p.x, p.y, ['#fff', GOLD], 6); } else { p.vy = 0; p.on = true; }
        }
      });
      if (p.y > 130) hurt(true);
      bits = bits.filter(function (b) {
        if (Math.abs(b.x - p.x) > (b.big ? 15 : 12) || Math.abs(b.y - (p.y - 20)) > (b.big ? 26 : 23)) return true;
        if (b.big) { s.rank[b.big - 1] = 1; s.pts += 10; sfx.big(); toast('האות ' + b.c + '!'); p.joy = .7; } else { s.pts++; sfx.get(); }
        burst(b.x, b.y, [GOLD, '#fff', '#ff9db5'], b.big ? 18 : 5); hud(); return false;
      });
      lv.haz.forEach(function (h) {
        if (h.v) { h.x += h.v * h.d * dt; if (h.x > h.b) h.d = -1; if (h.x < h.a) h.d = 1; }
        var hy = h.y + (h.fly ? Math.sin(T * 3 + h.a) * 9 : 0);
        if (Math.abs(h.x - p.x) < 12 && p.y > hy - (h.fly ? 9 : 10) && p.y - 34 < hy) hurt();
      });
      papers = papers.filter(function (q) {
        q.t += dt; q.vy += 450 * dt; q.x += q.vx * dt; q.y += q.vy * dt;
        if (q.to && q.t >= .5) { q.to.done = T; s.mail++; s.pts += 3; sfx.big(); burst(q.to.x, q.to.y - 30, [GOLD, '#fff', '#ff9db5'], 14); hud(); if (s.mail === lv.need) toast('מספיק עיתונים! רוצו לסוף'); return false; }
        return q.t < 1.3;
      });
      cam += (p.x - W * .36 + p.f * 14 - cam) * Math.min(1, dt * 6); cam = clamp(cam, 0, Math.max(0, lv.len - W));
      if (p.x > lv.goal) {
        if (lv.mail && s.mail < lv.need) { if (!(s.nag > T)) { s.nag = T + 3; toast('עוד ' + (lv.need - s.mail) + ' עיתונים! חזרו אחורה'); } p.x = lv.goal; }
        else win();
      }
    };
    s.draw = function () {
      var c = Math.round(cam), i;
      g.save(); g.translate(W, 0); g.scale(-1, 1); mirrored = true;
      look.back(c); g.translate(-c, G);
      look.front(c, lv);
      lv.haz.forEach(function (h) { if (h.x > c - 30 && h.x < c + W + 30) look.haz(h); });
      if (lv.mail) lv.mail.forEach(function (m) {
        if (m.x < c - 60 || m.x > c + W + 60) return;
        look.balcony(m);
        put(chibi(NPC[m.n], m.done ? 7 : 4), m.x, m.y - (m.done ? Math.abs(Math.sin(T * 7)) * 4 : 0), m.x > p.x);
        if (!m.done) { var by = m.y - 60 + Math.sin(T * 4) * 2; R(m.x - 11, by - 9, 22, 18, OUT); R(m.x - 10, by - 8, 20, 16, '#fff'); R(m.x - 1, by + 9, 3, 3, '#fff'); news(m.x, by); }
        else txt('תודה!', m.x, m.y - 60, 12, RED, '#ffffff');
      });
      bits.forEach(function (b) {
        if (b.x < c - 20 || b.x > c + W + 20) return;
        var y = b.y + Math.sin(T * 4 + b.x) * 2;
        if (b.big) { for (var k = 0; k < 4; k++) { var a = T * 2 + k * 1.57; R(b.x + Math.cos(a) * 15 - 1, y + Math.sin(a) * 15 - 1, 3, 3, '#fff'); } R(b.x - 10, y - 11, 20, 22, OUT); R(b.x - 9, y - 10, 18, 20, GOLD); R(b.x - 9, y + 6, 18, 4, '#e09a2b'); txt(b.c, b.x, y, 17, RED); }
        else { R(b.x - 6, y - 7, 12, 14, OUT); R(b.x - 5, y - 6, 10, 12, '#eef0fa'); R(b.x - 5, y + 4, 10, 2, '#9da3c4'); txt(b.c, b.x, y - 1, 10, OUT); }
      });
      papers.forEach(function (q) { star(q.x, q.y, T * 22 & 1); });
      if (p.inv <= 0 || Math.floor(T * 14) % 2) {
        var f = p.joy > 0 ? 7 : !p.on ? 6 : Math.abs(p.vx) > 20 ? Math.floor(T * 11) % 4 : T % 3 < .15 ? 5 : 4;
        if (Math.abs(p.vx) > 110) for (var z = 0; z < 4; z++) R(p.x - p.f * (20 + hash(z + Math.floor(T * 14)) * 22), p.y - 8 - z * 9, 12, 1, '#fff');
        if (p.spin > 0 && !calm) { g.save(); g.imageSmoothingEnabled = false; g.translate(Math.round(p.x), Math.round(p.y - 20)); g.rotate(-p.f * Math.floor(p.spin / .35 * 8) * Math.PI / 4); put(chibi(look.hero, 6), 0, 20, p.f < 0); g.restore(); }
        else put(chibi(look.hero, f), p.x, p.y, p.f < 0);
      }
      drawParts(); g.restore(); mirrored = false;
      if (!calm) petals(look.petal, cam);
    };
    s.goal = function () { return lv.mail ? 'עיתונים ' + s.mail + '/' + lv.need : 'מלן'.split('').map(function (c, i) { return '<b class="' + (s.rank[i] ? 'on' : '') + '">' + c + '</b>'; }).join(''); };
    return s;
  }
  function news(x, y) { x = Math.round(x); y = Math.round(y); R(x - 7, y - 5, 14, 10, OUT); R(x - 6, y - 4, 12, 8, PAPER); R(x - 5, y - 3, 10, 2, RED); R(x - 5, y, 4, 1, '#8a8397'); R(x - 5, y + 2, 4, 1, '#8a8397'); R(x + 1, y, 4, 3, '#8a8397'); }
  function star(x, y, k) { x = Math.round(x); y = Math.round(y); [OUT, PAPER].forEach(function (c, i) { var a = 9 - i * 2, b = 3 - i; poly(k ? [x, y - a, x + b, y - b, x + a, y, x + b, y + b, x, y + a, x - b, y + b, x - a, y, x - b, y - b] : [x - a * .75, y - a * .75, x, y - b, x + a * .75, y - a * .75, x + b, y, x + a * .75, y + a * .75, x, y + b, x - a * .75, y + a * .75, x - b, y], c); }); R(x - 1, y - 1, 3, 3, RED); }
  function petals(cols, cam) { for (var i = 0; i < 26; i++) { var x = (hash(i) * 900 + T * (14 + i) + cam * .7) % (W + 20) - 10, y = (hash(i + 50) * 700 + T * (12 + i % 7 * 3)) % H; R(x + Math.sin(T * 2 + i) * 5, y, i % 3 ? 2 : 3, 2, cols[i % cols.length]); } }
  function drawParts() { parts.forEach(function (q) { if (!q.r) return R(q.x, q.y, 2, 2, q.c); var k = q.r * Math.min(1, q.l * 4); ell(q.x, q.y, k, k, '#c9cbd6'); ell(q.x - 1, q.y - 1, k - 1, k - 1, '#fff'); }); }
  function haz(x, y) { return { x: x, y: y, a: x }; }
  function walker(a, b, y, v, fly) { return { x: a, a: a, b: b, y: y, v: v, d: 1, fly: fly }; }

  function Road() {
    var lv = {
      len: 3800, goal: 3640,
      ground: [[-200, 420, 0], [480, 800, 0], [860, 1100, 0], [1155, 1500, -24], [1560, 1900, 0], [1960, 2200, -20], [2260, 2700, 0], [2760, 3000, 0], [3055, 4300, 0]],
      plats: [[300, -40, 50], [520, -42, 48], [600, -80, 48], [900, -44, 56], [985, -86, 50], [1240, -68, 56], [1330, -106, 44], [1620, -42, 48], [1700, -82, 56], [1800, -44, 40], [2320, -42, 50], [2400, -82, 50], [2490, -120, 56], [2810, -44, 50], [2890, -86, 50], [3150, -42, 56], [3240, -82, 56]],
      bits: [[140, -24, 5], [303, -62, 3], [418, -40, 5, 34], [605, -102, 3], [798, -40, 5, 34], [1100, -48, 4, 34], [1245, -90, 3], [1336, -130, 3], [1500, -56, 4, 30], [1704, -104, 3], [1898, -44, 5, 34], [2325, -64, 3], [2405, -104, 3], [2700, -40, 5, 34], [2895, -108, 3], [3000, -40, 4, 34], [3370, -24, 6]],
      big: [[1010, -116], [2518, -150], [3268, -112]],
      haz: [haz(250, 0), haz(710, 0), haz(955, 0), haz(1400, -24), haz(2080, -20), haz(2600, 0), haz(2900, 0), haz(3330, 0), walker(560, 680, 0, 32), walker(1210, 1380, -24, 38), walker(1640, 1840, 0, 42), walker(2320, 2560, 0, 46), walker(3120, 3280, 0, 46)]
    };
    function tower(x, y, w, h, seed, c) {     // Yemeni stone tower house with white window trims
      R(x, y - h, w, h, c[0]); R(x, y - h, 4, h, c[1]);
      for (var j = 0; j * 13 < h - 10; j++) { R(x, y - h + j * 13 + 11, w, 1, c[2]); for (var i = 5; i < w - 6; i += 9) { R(x + i, y - h + j * 13 + 3, 5, 6, c[2]); R(x + i + 1, y - h + j * 13 + 4, 3, 5, hash(seed + i + j * 3) > .5 ? c[3] : c[1]); } }
      for (var k = 0; k < w; k += 5) R(x + k, y - h - 3, 3, 3, c[2]);
    }
    return Runner('road', lv, {
      hero: MOSHE.kid, petal: ['#8fc24a', '#5f9a3c', '#c5e06a'],
      back: function (c) {
        g.drawImage(layer('sky', W, function () {
          g.drawImage(sky(['#2b5876', '#4f8a94', '#c9a868', '#f58a35', '#fbb24e', '#ffe6a0']), 0, 0);
          for (var i = 0; i < 40; i++) R(hash(i) * W, hash(i + 90) * G * .5, 6 + hash(i) * 16, 1, '#7fb3ad');
          var sx = W * .62, sy = G - 62; ell(sx, sy, 48, 48, '#ffd08a'); ell(sx, sy, 41, 41, '#ffe9b0'); ell(sx, sy, 35, 35, '#fffbe0');
        }), 0, 0);
        scroll(layer('cl', 760, function () { [[90, 95, 34], [330, 120, 46], [560, 80, 26], [660, 130, 38]].forEach(function (a, i) { cloud(a[0], G - a[1], a[2], i * 31 + 2, ['#c9713a', '#fbb468', '#fff0cc']); }); }), c * .08 + T * 2);
        scroll(layer('m1', 640, function () { for (var x = 0; x < 640; x++) { var u = x / 640 * 6.283, h = 58 + 22 * Math.sin(u * 2) + 13 * Math.sin(u * 5 + 1) + 5 * Math.sin(u * 13); h = Math.round(h / 2) * 2; R(x, G - h, 1, H, '#a3673f'); if (Math.sin(u * 5 + 2.4) > 0) R(x, G - h, 1, 6 + h * .25, '#c98a4f'); } }), c * .2);
        scroll(layer('m2', 760, function () {
          for (var x = 0; x < 760; x++) { var u = x / 760 * 6.283, h = 34 + 14 * Math.sin(u * 3) + 6 * Math.sin(u * 7); h = Math.round(h / 7) * 7; R(x, G - h, 1, H, '#3f6b4a'); R(x, G - h, 1, 2, '#a6cc5a'); for (var y = 7; y < h; y += 7) R(x, G - h + y, 1, 1, '#4f7f55'); }
          [[70, 26, 60], [100, 20, 44], [330, 24, 70], [358, 30, 50], [590, 26, 58]].forEach(function (a, i) { tower(a[0], G - 22, a[1], a[2], i * 7, ['#b5703f', '#8a4f30', '#ffe6bd', '#ffd34d']); });
        }), c * .42);
        /* giant trees */
        scroll(layer('tree', 980, function () { [[180, 30], [520, 22], [800, 36]].forEach(function (t, n) {
          var x = t[0], w = t[1], i, top = G - 190; poly([x - w * .5, 0, x + w * .5, 0, x + w * .6, G - 30, x + w * 1.1, G + 4, x - w * 1.1, G + 4, x - w * .6, G - 30], '#4a3526'); poly([x + w * .1, 0, x + w * .5, 0, x + w * .6, G - 30, x + w * 1.1, G + 4, x + w * .3, G + 4], '#35261d');
          for (i = 0; i < 26; i++) R(x - w * .4 + hash(i + n) * w * .7, hash(i * 3 + n) * G, 1, 9, '#6b4a34');
          for (i = 0; i < 22; i++) ell(x + (hash(i + n * 9) - .5) * 210, top - hash(i * 5 + n) * 60, 17 + hash(i) * 12, 11 + hash(i) * 6, ['#2c5238', '#3a6b42', '#548a45'][i / 8 | 0]);
          for (i = 0; i < top; i += 18) for (var k = -4; k < 5; k++) ell(x + k * 24 + hash(i + k) * 10, i - 24, 17, 13, hash(i * k) > .5 ? '#2c5238' : '#33603d');
        }); }), c * .7);
      },
      front: function (c, lv) {
        lv.ground.forEach(function (a) { stone(a[0], a[2], a[1] - a[0], H, c); });
        lv.plats.forEach(function (a) { R(a[0] - 1, a[1] - 1, a[2] + 2, 13, OUT); R(a[0], a[1], a[2], 11, '#a8703f'); R(a[0], a[1], a[2], 3, '#e8b870'); R(a[0], a[1] + 7, a[2], 1, '#7a4c2c'); [6, a[2] - 12].forEach(function (i) { R(a[0] + i, a[1] - 1, 6, 13, '#f3e2b8'); R(a[0] + i, a[1] + 3, 6, 1, '#a8905c'); R(a[0] + i, a[1] + 7, 6, 1, '#a8905c'); }); });
        /* goal: signpost and palms */
        palm(lv.goal + 60, 0); palm(lv.goal - 60, 0);
        R(lv.goal - 2, -46, 5, 46, '#7e4430'); R(lv.goal - 42, -62, 86, 22, OUT); R(lv.goal - 41, -61, 84, 20, '#e0a060'); R(lv.goal - 41, -61, 84, 3, '#ffd08a'); txt('ארץ ישראל', lv.goal, -50, 13, OUT);
      },
      haz: function (h) {
        if (!h.v) return put(sprite('thorn', 30, 24, 15, 20, function () { ell(-4, -6, 4, 6, '#3f8f5f'); ell(4, -9, 4, 7, '#4fb06f'); ell(0, -3, 4, 3, '#3f8f5f'); R(3, -13, 2, 3, '#8fe08f'); R(4, -18, 3, 3, RED); R(-6, -13, 2, 2, GOLD); [[-9, -7], [9, -8], [-1, -11], [8, -14]].forEach(function (d) { R(d[0], d[1], 1, 1, '#fff'); }); }), h.x, h.y);
        put(sprite('scorp' + (T * 6 & 1), 34, 28, 16, 22, function () { var k = T * 6 & 1; ell(0, -4, 7, 3, '#3b2b6b'); R(-3, -6, 7, 1, '#7a5fc0'); for (var i = -5; i < 7; i += 4) R(i + k, -2, 1, 2, '#3b2b6b'); R(-9, -8, 3, 5, '#3b2b6b'); R(-10, -13, 3, 6, '#3b2b6b'); R(-8, -16, 5, 3, '#3b2b6b'); R(-4, -16, 3, 3, RED); R(8, -7, 5, 4, '#5a45a0'); R(5, -6, 1, 1, '#fff'); }), h.x, h.y, h.d < 0);
      }
    });
  }
  function stone(x, y, w, h, c) {
    var a = Math.max(x, c - 4), b = Math.min(x + w, c + W + 4); if (b <= a) return;
    R(a, y, b - a, h, '#5f4230');
    for (var i = Math.floor((a - x) / 22); x + i * 22 < b; i++) for (var j = 0; j < 9; j++) { var bx = x + i * 22 + (j & 1 ? 11 : 0), v = hash(i * 3 + j * 17 + x); if (v > .35 && bx > a && bx + 20 < b) R(bx + 1, y + 8 + j * 13, 20, 11, v > .7 ? '#80593c' : '#704c34'); }
    R(a, y, b - a, 7, '#6fa03c'); R(a, y, b - a, 3, '#c5e06a');
    for (i = Math.floor(a / 9); i * 9 < b; i++) { var q = hash(i); if (i * 9 < a || i * 9 + 6 > b) continue; R(i * 9, y + 7, 5, q * 5, '#6fa03c'); if (q > .72) { R(i * 9, y - 3, 1, 3, '#7fb35a'); R(i * 9 + 2, y - 5, 1, 5, '#a6d46a'); R(i * 9 + 4, y - 2, 1, 2, '#7fb35a'); } }
    if (x > c - 4) R(x, y, 1, h, OUT); if (x + w < c + W + 4) R(x + w - 1, y, 1, h, OUT);
  }
  function palm(x, y) {
    put(sprite('palm', 90, 90, 45, 84, function () {
      for (var i = 0; i < 12; i++) R(-2 + Math.sin(i / 5) * 3, -5 - i * 5, 5, 6, i & 1 ? '#8a4f45' : '#a8623a');
      [[-1, .1], [-1, -.5], [1, .1], [1, -.5], [-.5, -.9], [.5, -.9], [-.8, .7], [.8, .7]].forEach(function (d, k) { for (var j = 0; j < 14; j++) ell(d[0] * j * 2.4, -64 + d[1] * j * 1.7 + j * j * .11, 2.6 - j * .12, 2, k & 1 ? '#4fb06f' : '#3a8a66'); });
      ell(-3, -58, 2, 3, '#e07a3f'); ell(3, -58, 2, 3, '#e07a3f');
    }), x, y);
  }

  function Roofs() {
    var M = function (x, y, n, b) { return { x: x, y: y, n: n, bal: b }; };
    var lv = {
      len: 3900, goal: 3740, need: 6,
      ground: [[-200, 360, 0], [410, 700, -26], [755, 1040, 0], [1095, 1400, -34], [1455, 1700, -8], [1755, 2100, -38], [2155, 2450, 0], [2505, 2800, -30], [2855, 3150, 0], [3205, 4400, 0]],
      plats: [[500, -62, 40, 1], [840, -34, 40, 1], [900, -92, 60], [1190, -72, 44], [1520, -42, 40, 1], [1590, -104, 60], [1860, -80, 50], [2230, -34, 40, 1], [2300, -96, 60], [2590, -70, 50], [2920, -34, 40, 1], [2990, -98, 60], [3320, -40, 50]],
      bits: [[120, -24, 5], [357, -44, 4, 34], [505, -110, 3], [700, -46, 4, 34], [908, -112, 4], [1040, -56, 4, 34], [1196, -94, 3], [1400, -60, 4, 30], [1600, -126, 3], [1700, -62, 4, 34], [1868, -102, 3], [2100, -62, 4, 34], [2310, -118, 3], [2450, -52, 4, 34], [2598, -92, 3], [2800, -56, 4, 34], [3000, -120, 3], [3325, -62, 3], [3420, -24, 6]],
      big: [],
      haz: [haz(240, 0), haz(640, -26), haz(960, 0), haz(1310, -34), haz(2015, -38), haz(2715, -30), haz(3480, 0), walker(560, 630, -26, 48), walker(1120, 1290, -34, 56), walker(1800, 2000, -38, 60), walker(2540, 2700, -30, 60), walker(3240, 3420, 0, 62), walker(1470, 1680, -76, 44, 1), walker(2170, 2420, -66, 50, 1), walker(2870, 3130, -68, 54, 1)],
      mail: [M(230, -52, 1, 1), M(590, -80, 0, 1), M(925, -92, 2), M(1290, -92, 3, 1), M(1620, -104, 1), M(1960, -94, 4, 1), M(2330, -96, 0), M(2690, -84, 2, 1), M(3020, -98, 3)]
    };
    var s = Runner('roofs', lv, {
      hero: MOSHE.post, petal: ['#fff', '#ffe1ea', '#ffd34d'],
      back: function (c) {
        g.drawImage(layer('sky', W, function () { g.drawImage(sky(['#2f7fc0', '#5aa5d6', '#8fc9e0', '#c5e3d8', '#f7ecc4']), 0, 0); }), 0, 0);
        scroll(layer('cl', 900, function () { [[140, 78, 58], [420, 110, 34], [640, 74, 66], [820, 130, 28]].forEach(function (a, i) { cloud(a[0], G - a[1], a[2], i * 17 + 5, ['#8fbdf0', '#dff0ff', '#ffffff']); }); }), c * .07 + T * 2.5);
        R(0, G - 34, W, H, '#2a7fcf'); for (var i = 0; i < 26; i++) R((hash(i) * 700 + T * 5 + c * .1) % W, G - 32 + i % 8 * 3, 8 + i % 5 * 3, 1, '#a5e2ff');
        scroll(layer('cliff', 900, function () {
          for (var x = 0; x < 900; x++) { var u = Math.min(1, Math.max(0, Math.sin(x / 900 * 3.1416) * 2.2 - .5)), h = Math.round((u * 96 + 5 * Math.sin(x / 13) + 4 * Math.sin(x / 5.3)) / 3) * 3; if (u <= 0) continue;
            R(x, G - h, 1, H, x % 47 < 9 ? '#b5804a' : x % 31 < 5 ? '#e0b070' : '#cf9a5c'); for (var y = 20; y < h; y += 23) R(x, G - h + y + Math.round(3 * Math.sin(x / 17)), 1, 2, '#a8733f'); if (hash(x) > .8) ell(x, G - h, 6, 5, hash(x + 1) > .5 ? '#4f8a45' : '#6fa84f'); }
        }), c * .13);
        scroll(layer('b1', 700, function () { town(14, 34, 700, 26, ['#e8d3a8', '#cfae7f', '#a3805a'], '#6b5a54'); }), c * .22);
        scroll(layer('b2', 800, function () { town(3, 24, 800, 38, ['#f7e3b8', '#e0b98a', '#a8744f'], '#54453f'); }), c * .45);
      },
      front: function (c, lv) {
        lv.mail.forEach(function (m) {   // the taller houses that carry the balconies
          if (!m.bal || m.x < c - 60 || m.x > c + W + 60) return;
          R(m.x - 35, m.y - 60, 70, H, OUT); R(m.x - 34, m.y - 59, 68, H, '#e8c48c'); R(m.x + 24, m.y - 59, 10, H, '#c99a66'); R(m.x - 38, m.y - 63, 76, 6, OUT); R(m.x - 37, m.y - 62, 74, 4, '#e0724a');
        });
        lv.ground.forEach(function (a) { house(a[0], a[2], a[1] - a[0], c); });
        lv.plats.forEach(function (a) {
          if (a[3]) { var q = T - (a[4] || -9) < .15 ? 3 : 0; R(a[0] - 1, a[1] - 1 + q, a[2] + 2, 10, OUT); for (var i = 0; i < a[2]; i += 8) { R(a[0] + i, a[1] + q, 8, 8, i / 8 & 1 ? '#fff' : RED); } R(a[0] + 2, a[1] + 9, 2, 26, '#8a4f45'); R(a[0] + a[2] - 4, a[1] + 9, 2, 26, '#8a4f45'); }
          else { R(a[0] - 1, a[1] - 1, a[2] + 2, 9, OUT); R(a[0], a[1], a[2], 7, '#a8623a'); R(a[0], a[1], a[2], 2, '#e0a060'); R(a[0] + 6, a[1] + 8, 2, 22, 'rgba(26,20,48,.35)'); R(a[0] + a[2] - 8, a[1] + 8, 2, 22, 'rgba(26,20,48,.35)'); }
        });
        R(lv.goal - 1, -58, 4, 58, '#6b7196'); R(lv.goal - 36, -76, 74, 26, OUT); R(lv.goal - 35, -75, 72, 24, '#fff'); R(lv.goal - 33, -73, 68, 20, '#1d4fa3'); txt('כרם התימנים', lv.goal + 1, -63, 11, '#ffffff');
      },
      balcony: function (m) { if (!m.bal) return; R(m.x - 17, m.y - 46, 34, 46, OUT); R(m.x - 16, m.y - 45, 32, 45, '#5a7fb8'); R(m.x - 16, m.y - 45, 4, 45, '#3f7fc4'); R(m.x + 12, m.y - 45, 4, 45, '#3f7fc4'); R(m.x - 23, m.y - 1, 46, 7, OUT); R(m.x - 22, m.y, 44, 5, '#fff'); R(m.x - 22, m.y + 3, 44, 2, '#cfc4dd'); },
      haz: function (h) {
        if (h.fly) return put(sprite('bird' + (T * 8 & 1), 30, 28, 14, 16, function () { var k = T * 8 & 1; ell(0, 0, 6, 4, '#8a93bd'); ell(6, -4, 3, 3, '#6b7196'); R(7, -5, 1, 1, '#fff'); R(9, -4, 3, 2, GOLD); R(-10, -1, 5, 2, '#6b7196'); poly(k ? [-4, -1, 3, -1, -4, -12] : [-4, 0, 3, 0, -4, 9], '#c5cbe8'); }), h.x, h.y + Math.sin(T * 3 + h.a) * 9, h.d < 0);
        if (h.v) return put(sprite('cat' + (T * 8 & 3), 38, 30, 18, 25, function () { var k = [0, 2, 0, -2][T * 8 & 3]; ell(-1, -8, 8, 4, '#f0963f'); R(-6 + k, -5, 2, 5, '#f0963f'); R(-2 - k, -5, 2, 5, '#c96f2c'); R(3 + k, -5, 2, 5, '#f0963f'); R(-5, -11, 2, 4, '#c96f2c'); R(-1, -12, 2, 4, '#c96f2c'); ell(8, -13, 5, 4, '#f0963f'); poly([4, -15, 5, -21, 9, -16], '#f0963f'); poly([9, -16, 13, -21, 13, -14], '#f0963f'); R(8, -14, 1, 3, OUT); R(11, -14, 1, 3, OUT); R(-10, -13, 2, 5, '#f0963f'); R(-12, -18, 2, 6, '#f0963f'); }), h.x, h.y, h.d < 0);
        put(sprite('pot', 30, 30, 15, 26, function () { poly([-7, -8, 7, -8, 5, 0, -5, 0], '#c4553a'); R(-8, -9, 16, 3, '#e8775a'); ell(-3, -14, 3, 5, '#3f8f5f'); ell(3, -17, 3, 5, '#4fb06f'); R(3, -23, 2, 2, RED); R(-7, -15, 1, 1, '#fff'); R(7, -18, 1, 1, '#fff'); }), h.x, h.y);
      }
    });
    return s;
  }
  function town(seed, base, w, maxh, c, win) {
    for (var x = 0, i = 0; x < w; i++) {
      var bw = 34 + hash(seed + i) * 34 | 0; if (x + bw > w - 30) bw = w - x; var h = base + hash(seed + i * 5) * maxh | 0;
      R(x, G - h, bw, H, c[0]); R(x + bw - 6, G - h, 6, H, c[1]); R(x, G - h, bw, 2, '#fff'); R(x + bw - 1, G - h, 1, H, c[2]);
      for (var y = 8; y < h + 20; y += 15) for (var k = 6; k < bw - 12; k += 13) { R(x + k, G - h + y, 6, 8, win); R(x + k, G - h + y, 6, 1, c[2]); }
      var kind = hash(seed + i * 4), rc = ['#d9532c', '#3f8a7a', '#e08a2e', '#b53a2c'][i % 4], mx = x + bw / 2;   // cone, dome or flat roof
      if (kind > .62) { poly([x - 3, G - h + 2, x + bw + 3, G - h + 2, mx + 4, G - h - 15, mx - 4, G - h - 15], rc); R(x - 3, G - h + 1, bw + 6, 2, OUT); R(mx - 1, G - h - 22, 2, 8, '#6b4a34'); }
      else if (kind > .35) { ell(mx, G - h, bw / 2, 12, rc); ell(mx - 5, G - h - 4, bw / 4, 4, '#ffb870'); R(x, G - h, bw, 14, c[0]); R(x, G - h, bw, 2, OUT); ell(mx, G - h + 10, 5, 5, OUT); ell(mx, G - h + 10, 3, 3, '#e0b98a'); }
      else if (hash(seed + i * 9) > .5) { ell(x + 15, G - h - 13, 8, 5, '#6b8a96'); R(x + 7, G - h - 13, 17, 8, '#6b8a96'); R(x + 9, G - h - 13, 3, 8, '#a3c4c9'); R(x + 9, G - h - 5, 2, 5, OUT); R(x + 20, G - h - 5, 2, 5, OUT); }
      x += bw;
    }
  }
  function house(x, y, w, c) {
    var a = Math.max(x, c - 4), b = Math.min(x + w, c + W + 4); if (b <= a) return;
    R(a, y, b - a, H, '#ffeed6');
    for (var i = Math.floor((a - x) / 46); x + i * 46 < b; i++) {
      var bx = x + i * 46 + 14; if (bx + 22 > x + w) break;
      for (var j = 0; j < 4; j++) { var wy = y + 22 + j * 44, sh = hash(i + x) > .5 ? '#3f7fc4' : '#3a9a86'; R(bx - 1, wy - 1, 20, 24, '#d9a98c'); R(bx, wy, 18, 22, '#3b4680'); R(bx + 2, wy + 2, 5, 8, '#8fd8ff'); R(bx - 6, wy, 6, 22, sh); R(bx + 18, wy, 6, 22, sh); for (var k = 3; k < 22; k += 4) { R(bx - 5, wy + k, 4, 1, OUT); R(bx + 19, wy + k, 4, 1, OUT); } R(bx - 7, wy + 23, 32, 3, '#fff'); }
    }
    R(a, y, b - a, 9, '#e0724a'); R(a, y, b - a, 3, '#ffb07a'); for (i = Math.ceil(a / 10); i * 10 < b; i++) R(i * 10, y + 3, 1, 6, '#a8443a'); R(a, y + 9, b - a, 3, '#d9a98c');
    /* wooden pole with wires and a paper lantern */
    if (w < 900) { var px = x + 26; R(px, y - 74, 4, 74, '#6b4a34'); R(px, y - 74, 1, 74, '#a3764f'); R(px - 10, y - 68, 24, 3, '#6b4a34'); for (i = 0; i < 60; i++) R(px + i * 4, y - 66 + Math.round(Math.sin(i / 59 * 3.14) * 9), 4, 1, OUT); ell(px + 11, y - 56, 5, 6, RED); R(px + 7, y - 63, 9, 2, OUT); R(px + 7, y - 50, 9, 2, OUT); R(px + 10, y - 59, 1, 7, '#ffb04a'); }
    /* laundry line */
    if (w > 260 && w < 900) { var lx = x + w * .5; R(lx - 34, y - 30, 2, 30, '#6b7196'); R(lx + 34, y - 30, 2, 30, '#6b7196'); R(lx - 34, y - 29, 70, 1, OUT); [['#fff', 12], ['#ff9db5', 10], ['#8fd8ff', 14], [GOLD, 9]].forEach(function (q, n) { var sw = Math.round(Math.sin(T * 3 + n) * 1.5); R(lx - 28 + n * 16, y - 28, 11, q[1], q[0]); R(lx - 28 + n * 16 + sw, y - 28 + q[1], 11, 3, q[0]); }); }
    if (x > c - 4) R(x, y, 1, H, OUT); if (x + w < c + W + 4) R(x + w - 1, y, 1, H, OUT);
  }

  /* ----- 6b. the cart under the yeshiva window ----- */
  function Cart() {
    var s = { kind: 'cart', hp: 3, pts: 0, rank: [0, 0, 0] }, WORDS = ['ספר', 'תורה', 'לימוד', 'חכמה'];
    var x = 0, vx = 0, f = 1, wi = 0, got = [], drops = [], next = .8, guests = [null, null], gt = 1.5, joy = 0, served = 0;
    function missing() { return WORDS[wi].split('').filter(function (c, i) { return !got[i]; }); }
    s.update = function (dt) {
      hit = {}; var mv = key.R - key.L; if (mv) f = mv;
      vx += clamp(mv * 165 - vx, -1100 * dt, 1100 * dt); x = clamp(x + vx * dt, -112, 112); joy -= dt;
      next -= dt;
      if (next < 0) { next = rnd(.75, 1.15); var m = missing(); drops.push({ x: rnd(-88, 88), y: -150, c: Math.random() < .58 ? pick(m) : pick('אבגדהזטכנסעפצקשת'.split('')), v: rnd(44, 56) + wi * 6, p: rnd(0, 6) }); }
      drops = drops.filter(function (d) {
        d.y += d.v * dt; var dx = d.x + Math.sin(T * 2 + d.p) * 6;
        if (d.y > -34 && d.y < -14 && Math.abs(dx - x) < 24) {
          var w = WORDS[wi], i = -1; for (var k = 0; k < w.length; k++) if (w[k] === d.c && !got[k]) { i = k; break; }
          if (i < 0) { sfx.bad(); burst(dx, d.y, ['#8a93bd'], 5); return false; }
          got[i] = 1; s.pts += 2; sfx.get(); burst(dx, d.y, [GOLD, '#fff'], 9); hud();
          if (!missing().length) { sfx.big(); joy = 1; toast(w + '!'); got = []; wi++; hud(); if (wi >= WORDS.length) { s.rank = [1, s.hp > 1 ? 1 : 0, s.hp > 2 ? 1 : 0]; win(); return false; } drops = []; }
          return false;
        }
        return d.y < 4;
      });
      if (wi >= WORDS.length) return;
      gt -= dt; if (gt < 0) { gt = rnd(5, 7) - wi * .6; var e = guests[0] ? 1 : guests[1] ? 0 : Math.random() * 2 | 0; if (!guests[e]) guests[e] = { n: Math.random() * 5 | 0, t: 11 - wi, m: 11 - wi, s: 0, inx: 60 }; }
      guests.forEach(function (q, i) {
        if (!q) return; q.inx = Math.max(q.ok || q.sad ? q.inx : 0, q.inx - 90 * dt);
        if (q.ok || q.sad) { q.inx += 60 * dt; if (q.inx > 80) guests[i] = null; return; }
        q.t -= dt;
        if (Math.abs(x - (i ? 1 : -1) * 112) < 44) { q.s += dt * 2.2; if (q.s >= 1) { q.ok = 1; served++; s.pts += 3; sfx.big(); burst((i ? 1 : -1) * 112, -40, [GOLD, '#fff', '#ff9db5'], 12); hud(); } }
        if (q.t <= 0) { q.sad = 1; s.hp--; sfx.hurt(); bump(4); hud(); if (s.hp <= 0) fail(); }
      });
    };
    s.draw = function () {
      g.drawImage(layer('night', W, function () {
        g.drawImage(sky(['#0d1038', '#1a1f5c', '#2c3a8c', '#4a5fb8', '#7f86d0']), 0, 0);
        for (var i = 0; i < 150; i++) { var v = hash(i * 2.3); R(hash(i) * W, hash(i + 77) * G * .9, v > .93 ? 2 : 1, v > .93 ? 2 : 1, v > .6 ? '#fff' : '#8f9ae8'); }
        ell(W * .15, G - 178, 17, 17, '#fff3c4'); ell(W * .15 - 4, G - 182, 5, 4, '#f0d890'); ell(W * .15 + 6, G - 172, 3, 3, '#f0d890');
        cloud(W * .9, G - 95, 40, 8, ['#2a3580', '#4a5bb0', '#8b97dc']); cloud(W * .02, G - 80, 34, 21, ['#2a3580', '#4a5bb0', '#8b97dc']);
        var c = W / 2 | 0, i2;
        /* yeshiva */
        R(c - 95, G - 186, 190, 186, OUT); R(c - 94, G - 185, 188, 185, '#4c4a94'); R(c + 74, G - 185, 20, 185, '#3a3778'); R(c - 98, G - 190, 196, 7, '#7a78c8');
        for (i2 = 0; i2 < 90; i2++) R(c - 92 + hash(i2) * 170, G - 180 + hash(i2 + 9) * 172, 9, 1, '#5b59a8');
        R(c - 40, G - 184, 80, 15, OUT); R(c - 39, G - 183, 78, 13, '#ffe9b0'); txt('הישיבה', c, G - 176, 12, OUT);
        [-78, 54].forEach(function (d) { R(c + d, G - 140, 24, 34, OUT); R(c + d + 1, G - 139, 22, 32, '#2a2860'); R(c + d + 11, G - 139, 1, 32, OUT); });
        for (i2 = -3; i2 < 4; i2++) if (i2) { ell(c + i2 * 26, G - 88 + Math.abs(i2) * -2, 5, 6, RED); R(c + i2 * 26 - 1, G - 91 - Math.abs(i2) * 2, 2, 6, '#ffb04a'); R(c + i2 * 26 - 3, G - 95 - Math.abs(i2) * 2, 7, 1, OUT); }
        /* lit window */
        ell(c, G - 128, 48, 36, '#6b62a8'); R(c - 37, G - 160, 74, 58, OUT); R(c - 35, G - 158, 70, 54, '#ffd76a'); R(c - 35, G - 158, 70, 16, '#fff0b0');
        R(c - 40, G - 103, 80, 5, '#fff'); R(c - 40, G - 99, 80, 2, '#8f9ae8');
        R(0, G, W, H, '#2a2558'); R(0, G, W, 3, '#8f8ad8'); for (var j = 0; j * 9 < H - G; j++) for (i2 = -1; i2 < W / 18; i2++) R(i2 * 18 + (j & 1 ? 9 : 0), G + 5 + j * 9, 16, 7, hash(i2 + j * 40) > .5 ? '#3d3678' : '#353069');
      }), 0, 0);
      var c = W / 2 | 0;
      /* lesson in the window */
      g.save(); g.beginPath(); g.rect(c - 35, G - 158, 70, 54); g.clip();
      put(chibi(NPC[2], T % 4 < .2 ? 5 : 4), c + 18, G - 92 + Math.sin(T * 3), true); put(chibi(NPC[3], 4), c - 20, G - 84); put(chibi(NPC[0], T % 5 < .2 ? 5 : 4), c - 2, G - 80);
      g.restore(); R(c - 1, G - 158, 2, 14, '#8a5a3c');
      g.save(); g.translate(c, G);
      guests.forEach(function (q, i) {
        if (!q) return; var d = i ? 1 : -1, gx = d * (Math.min(134, W / 2 - 18) + q.inx);
        put(chibi(NPC[q.n], q.ok ? 7 : q.inx > 1 ? Math.floor(T * 9) % 4 : 4), gx, 0, q.ok || q.sad ? d < 0 : d > 0);
        if (q.ok || q.sad) return;
        var by = -62; R(gx - 13, by - 11, 26, 22, OUT); R(gx - 12, by - 10, 24, 20, '#fff'); bowl(gx, by); R(gx - 12, by + 13, 24, 4, OUT); R(gx - 11, by + 14, 22 * q.t / q.m, 2, q.t < 3 ? RED : '#48c774'); if (q.s > 0) R(gx - 11, by + 6, 22 * q.s, 3, GOLD);
      });
      /* Moshe and the cart */
      put(chibi(MOSHE.foul, joy > 0 ? 7 : Math.abs(vx) > 20 ? Math.floor(T * 10) % 4 : T % 3 < .15 ? 5 : 4), x - f * 24, 0, f < 0);
      put(sprite('lamp', 24, 54, 6, 46, function () { R(0, -42, 2, 26, '#8a5a3c'); R(0, -42, 9, 2, '#8a5a3c'); ell(8, -34, 4, 5, RED); R(7, -37, 1, 6, '#ffb04a'); R(6, -40, 5, 1, OUT); }), x + f * 17, 0, f < 0);
      put(sprite('cart', 70, 50, 35, 44, function () {
        R(-20, -20, 40, 11, '#c4553a'); R(-20, -20, 40, 3, '#ff8a5a'); R(-20, -12, 40, 3, '#8a3335'); txt('פול', 0, -14, 10, '#fff6e6');
        ell(0, -25, 13, 7, '#8a93bd'); ell(0, -29, 13, 3, '#c5cbe8'); ell(0, -29, 10, 2, '#7a4a2a'); R(-5, -30, 3, 1, '#c98a4a'); R(2, -29, 3, 1, '#c98a4a'); R(-8, -24, 3, 5, '#dfe4f8');
        for (var n = 0; n < 4; n++) R(-19 + n * 10, -9, 8, 4, n % 2 ? '#fff6e6' : '#f47b20');
        [-12, 12].forEach(function (w) { ell(w, -5, 5, 5, '#54303a'); ell(w, -5, 3, 3, '#c98a4a'); R(w, -5, 1, 1, OUT); });
      }), x, 0);
      for (var i = 0; i < 5; i++) { var h = (T * 14 + i * 7) % 34; R(x - 8 + i * 4 + Math.sin(T * 3 + i) * 3, -34 - h, h > 20 ? 2 : 3, 3, h > 22 ? '#8f9ae8' : '#fff'); }
      drops.forEach(function (d) {
        var need = wi < WORDS.length && missing().indexOf(d.c) >= 0, dx = d.x + Math.sin(T * 2 + d.p) * 6;
        R(dx - 8, d.y - 9, 16, 18, OUT); R(dx - 7, d.y - 8, 14, 16, need ? GOLD : '#8a93bd'); R(dx - 7, d.y + 5, 14, 3, need ? '#e09a2b' : '#6b7196'); txt(d.c, dx, d.y - 1, 13, OUT);
      });
      drawParts(); g.restore();
    };
    s.goal = function () { return wi < WORDS.length ? WORDS[wi].split('').map(function (c, i) { return '<b class="' + (got[i] ? 'on' : 'next') + '">' + c + '</b>'; }).join('') + '&nbsp;' + (wi + 1) + '/4' : ''; };
    return s;
  }
  function bowl(x, y) { R(x - 7, y - 2, 14, 2, '#7a4a2a'); R(x - 5, y - 4, 3, 2, '#c98a4a'); R(x + 1, y - 4, 3, 2, '#c98a4a'); R(x - 7, y, 14, 3, '#3f7fc4'); R(x - 5, y + 3, 10, 2, '#2d5a99'); }

  /* ----- 6c. the print shop ----- */
  var ORDERS = [
    { w: 'הזמנה', who: 'תושבת כרם התימנים', n: 1, c: '#6b2e8f', t: 'תושבי השכונה הדפיסו אצל משה הזמנות ומודעות שכונתיות.' },
    { w: 'שירים', who: 'משורר', n: 0, c: '#1e7a4c', t: 'סופרים ומשוררים הדפיסו כאן את הספרים והכתבים שלהם.' },
    { w: 'כרוז', who: 'איש מחתרת', n: 5, c: '#c2271d', t: 'נציגי האצ״ל והלח״י הדפיסו חומרי הסברה וכרוזים נגד המנדט הבריטי.' },
    { w: 'מסמך', who: 'פקיד בריטי', n: 6, c: '#1f4e9c', t: 'באופן מפתיע, גם נציגי השלטון הבריטי הדפיסו אצלו.' },
    { w: 'הסברה', who: 'איש ההגנה', n: 7, c: '#b8600b', t: 'ההגנה הייתה יריבה פוליטית של המחתרות, ובכל זאת השתמשה בשירותי הדפוס.' },
    { w: 'המזרח', who: 'משה בעצמו', n: 8, c: '#c2271d', t: '״המזרח״ הוא העיתון שמשה ייסד כדי לתת במה לבני העדה התימנית.' }
  ];
  NPC[5] = folk('n6', { hair: '#5a3528', hi: '#9c6446', coat: '#8a6a45', coat2: '#6b4f35', pants: '#4a3f58', cap: '#54406e' });
  NPC[6] = folk('n7', { hair: '#d9963f', hi: '#ffd08a', skin: '#ffd2ad', skin2: '#e8a585', eye: '#3f7fc4', coat: '#c9ad72', coat2: '#a0834f', pants: '#c9ad72', suit: 1, hat: '#a0834f', band: RED });
  NPC[7] = folk('n8', { hair: '#2b2338', hi: '#5c4d73', coat: '#5a8fc4', coat2: '#416f9e', pants: '#a0834f' });
  NPC[8] = MOSHE.post;
  function Press() {
    var s = { kind: 'press', hp: 3, pts: 0, rank: [0, 0, 0] }, P = $('panel');
    var n = 0, o = ORDERS[0], fill = 0, phase = '', left, max, tiles, mt = 0, slam = 0, crisp = 0, clones = 0;
    function head() { return '<p class="ask">' + o.who + (n === 5 ? ' מדפיס: ' : ' מזמין/ה: ').replace('מזמין/ה', o.n === 1 ? 'מזמינה' : 'מזמין') + '<em>״' + o.w + '״</em></p>'; }
    function start() {
      o = ORDERS[n]; fill = 0; phase = 'set'; max = left = 26 - n * 1.6; hud();
      var pool = 'אבגדהוזחטילמנסעפצקרשת'.split('').filter(function (c) { return o.w.indexOf(c) < 0; }), l = o.w.split('');
      while (l.length < 10) l.push(pool.splice(Math.random() * pool.length | 0, 1)[0]);
      l.sort(function () { return Math.random() - .5; });
      P.innerHTML = '<div class="in ' + (n > 1 ? 'mir' : '') + '">' + head() + '<div class="time"><i></i></div><div class="slots">' + o.w.split('').map(function () { return '<div class="slot"></div>'; }).join('') + '</div><div class="tiles">' + l.map(function (c) { return '<button class="tile" data-c="' + c + '" aria-label="' + c + '"><span>' + c + '</span></button>'; }).join('') + '</div></div>';
      tiles = [].slice.call(P.querySelectorAll('.tile')); tiles.forEach(function (b) { b.onclick = function () { wake(); choose(b); }; });
      mark(); layoutGround(); layers = {};
      if (n === 2) toast('עופרת אמיתית: האותיות הפוכות!');
    }
    function mark() { [].forEach.call(P.querySelectorAll('.slot'), function (e, i) { e.className = 'slot' + (i < fill ? ' on' : i === fill ? ' cur' : ''); e.textContent = i < fill ? o.w[i] : ''; }); }
    function choose(b) {
      if (phase !== 'set' || !running) return;
      if (b.getAttribute('data-c') !== o.w[fill]) { left -= 1.5; sfx.bad(); bump(2); b.classList.add('bad'); setTimeout(function () { b.classList.remove('bad'); }, 250); return; }
      b.disabled = true; fill++; sfx.tap(); s.pts++; mark(); hud();
      if (fill === o.w.length) {
        phase = 'pull'; mt = 0;
        P.innerHTML = '<div class="in">' + head() + '<p class="how">עצרו את הסמן באזור הירוק כדי לקבל הדפסה חדה.</p><div class="meter" dir="ltr"><i></i></div><div class="row" style="justify-content:center;margin:0"><button class="btn" id="pull">משוך בידית!</button></div></div>';
        $('pull').onclick = pull; $('pull').focus({ preventScroll: true }); layoutGround(); layers = {};
      }
    }
    s.type = function (c) { if (phase !== 'set') return; var b = tiles.filter(function (t) { return !t.disabled && t.getAttribute('data-c') === c; })[0]; if (b) choose(b); };
    function pos() { return .5 - .48 * Math.cos(mt * (2.3 + n * .3)); }
    function pull() {
      if (phase !== 'pull' || !running) return;
      var d = Math.abs(pos() - .5), q = d < .12 ? 2 : d < .28 ? 1 : 0; phase = 'done'; slam = 1; sfx.press(); bump(6);
      if (q === 2) { crisp++; clones = 2.6; toast('טכניקת השכפול: כרוז!'); [-128, -96, 92, 124].forEach(function (x) { puff(x, -18, 9, 1.6); }); if (!calm) cut = 1; setTimeout(sfx.big, 200); }
      s.pts += q * 5; hud(); burst(0, -46, [o.c, '#fff', GOLD], 20);
      P.innerHTML = '<div class="in res"><div class="pos ' + (q ? '' : 'smudge') + '" style="--c:' + o.c + '">' + o.w + '</div><div><p class="ask"><em>' + ['קצת מרוח, אבל קריא.', 'הדפסה טובה!', 'הדפסה מושלמת!'][q] + '</em></p><p style="margin:0">' + o.t + '</p><button class="btn" id="nx">' + (n < 5 ? 'הלקוח הבא' : 'סיימנו!') + '</button></div></div>';
      $('nx').onclick = function () { n++; if (n < 6) start(); else { P.hidden = true; s.rank = [1, s.hp === 3 ? 1 : 0, crisp >= 3 ? 1 : 0]; win(); } };
      $('nx').focus({ preventScroll: true }); layoutGround(); layers = {};
    }
    s.update = function (dt) {
      hit = {}; slam = Math.max(0, slam - dt * 1.6);
      if (clones > 0 && (clones -= dt) <= 0) [-128, -96, 92, 124].forEach(function (x) { puff(x, -18, 9, 1.6); });
      if (phase === 'set') { left -= dt; P.querySelector('.time i').style.width = clamp(left / max * 100, 0, 100) + '%'; if (left <= 0) { s.hp--; sfx.hurt(); hud(); if (s.hp <= 0) return fail(); toast('נגמר הזמן, מנסים שוב'); start(); } }
      if (phase === 'pull') { mt += dt; P.querySelector('.meter i').style.left = pos() * 100 + '%'; }
    };
    s.enter = function () { P.hidden = false; start(); };
    s.draw = function () {
      g.drawImage(layer('shop', W, function () {
        var c = W / 2 | 0, i, j;
        R(0, 0, W, H, '#7a4a58'); for (i = 0; i < W; i += 14) R(i, 0, 1, G, '#6b3f50'); R(0, G - 40, W, 40, '#54303f'); R(0, G - 41, W, 2, '#a8687a');
        /* window with sunset */
        [c - 128, c + 74].forEach(function (x) { R(x, G - 132, 54, 62, OUT); R(x + 3, G - 129, 48, 56, '#ff9d7a'); R(x + 3, G - 105, 48, 32, '#ffc98a'); ell(x + 27, G - 92, 9, 9, '#fff3c4'); R(x + 3, G - 82, 48, 9, '#b85c7c'); R(x + 26, G - 129, 2, 56, OUT); R(x + 3, G - 102, 48, 2, OUT); R(x - 3, G - 71, 60, 4, '#e0a080'); });
        /* posters drying on a line */
        R(0, G - 146, W, 1, OUT); for (i = 0; i < W / 30; i++) { R(i * 30 + 6, G - 147, 17, 22, OUT); R(i * 30 + 7, G - 146, 15, 20, PAPER); R(i * 30 + 9, G - 143, 11, 5, [RED, '#1f4e9c', '#1e7a4c', '#b8600b'][i % 4]); for (j = 0; j < 4; j++) R(i * 30 + 9, G - 135 + j * 2, 11 - j % 2 * 3, 1, '#8a8397'); }
        R(c - 58, G - 122, 116, 24, OUT); R(c - 57, G - 121, 114, 22, PAPER); txt('דפוס מל״ן', c + 1, G - 109, 17, OUT); txt('דפוס מל״ן', c, G - 110, 17, RED);
        /* type cases */
        [0, W - 58].forEach(function (x) { R(x, G - 56, 58, 56, OUT); R(x + 1, G - 55, 56, 55, '#a8623a'); for (i = 0; i < 6; i++) for (j = 0; j < 5; j++) { R(x + 3 + i * 9, G - 52 + j * 10, 8, 8, '#54303a'); if (hash(i + j * 7 + x) > .3) R(x + 5 + i * 9, G - 49 + j * 10, 4, 4, '#c5cbe8'); } });
        R(0, G, W, H, '#8a5a4a'); R(0, G, W, 2, '#d99a78'); for (i = 0; i < 9; i++) R(0, G + 7 + i * i * 2, W, 1, '#6b4038');
        g.globalAlpha = .13; [c - 128, c + 74].forEach(function (x) { poly([x + 3, G - 129, x + 51, G - 129, x - 10, G, x - 80, G], '#ffe9b0'); }); g.globalAlpha = 1;
      }), 0, 0);
      var c = W / 2 | 0, k, dn = Math.round((slam > .5 ? 1 : slam * 2) * 13);
      for (k = 0; k < 18; k++) R((hash(k) * 600 + T * 5) % W, G - 20 - (hash(k + 5) * 200 + T * 4) % 130, 1, 1, '#ffe9b0');
      g.save(); g.translate(c, G);
      /* the hand press */
      R(-31, -78, 62, 8, OUT); R(-30, -77, 60, 6, '#3b4680'); R(-30, -77, 60, 2, '#8a93bd'); [-30, 23].forEach(function (x) { R(x - 1, -72, 9, 72, OUT); R(x, -71, 7, 71, '#28305e'); R(x + 1, -71, 2, 71, '#6b7ab8'); });
      R(-3, -72, 6, 18 + dn, '#c5cbe8'); R(-21, -56 + dn, 42, 10, OUT); R(-20, -55 + dn, 40, 8, '#6b7ab8'); R(-20, -55 + dn, 40, 2, '#c5cbe8');
      R(-25, -31, 50, 9, OUT); R(-24, -30, 48, 7, '#8a93bd'); R(-18, -33, 36, 3, phase === 'done' ? PAPER : '#c5cbe8'); R(-36, -6, 72, 6, OUT); ell(0, -78, 7, 6, GOLD); txt('מ', 0, -78, 9, RED);
      var hy = -58 + dn * 1.6; poly([24, -62, 26, -66, 48, hy, 46, hy + 4], '#c5cbe8'); ell(48, hy + 1, 3, 3, RED);
      put(chibi(MOSHE.man, phase === 'done' ? (slam > .4 ? 6 : 7) : phase === 'set' ? (T * 5 & 1 ? 4 : 1) : 4), 58, 0, true);
      if (clones > 0 && clones < 2.45) [-128, -96, 92, 124].forEach(function (x, i) { put(chibi(MOSHE.man, 7), x, -Math.abs(Math.sin(T * 8 + i)) * 5, x > 0); R(x - 8, -52, 16, 9, OUT); R(x - 7, -51, 14, 7, PAPER); R(x - 5, -49, 10, 3, o.c); });
      if (n < 5) { put(chibi(NPC[o.n], phase === 'done' ? 7 : T % 4 < .2 ? 5 : 4), -62, phase === 'done' ? -Math.abs(Math.sin(T * 7)) * 4 : 0); if (phase === 'set' && left < 8) txt('!', -62, -60 - Math.abs(Math.sin(T * 8)) * 3, 15, RED, '#ffffff'); }
      drawParts(); g.restore();
      if (cut > 0) cutIn();
    };
    s.goal = function () { return 'הזמנה ' + Math.min(6, n + 1) + '/6'; };
    return s;
  }
  var cutFace = null;
  function cutIn() {                   // anime "special move" strip after a perfect print
    if (!cutFace) { cutFace = canvas(96, 96); face(cutFace, 2); }
    var k = Math.min(1, (1 - cut) * 7, cut * 7), h = Math.round(46 * k), y = Math.round(Math.max(64, G * .45)); if (h < 2) return;
    R(0, y - h / 2 - 2, W, h + 4, OUT); R(0, y - h / 2, W, h, '#f47b20');
    for (var i = 0; i < 30; i++) R((hash(i) * 900 + T * 700) % (W + 120) - 120, y - h / 2 + hash(i + 3) * h, 60 + hash(i) * 60, 1, i % 3 ? '#ffc070' : '#fff');
    g.save(); g.beginPath(); g.rect(0, y - h / 2, W, h); g.clip(); g.imageSmoothingEnabled = false; g.drawImage(cutFace, 14, 31, 68, 23, (W / 2 - 68) | 0, y - 23, 136, 46); g.restore();
  }

  /* ---------- 7. Screens & HUD ---------- */
  var CH = [
    { name: 'לבד בדרך', year: 'תימן', make: Road, age: 0,
      story: 'משה לוי נחום נולד ב-14 בדצמבר 1890. סיפור חייו מתחיל בתימן: יתום שעלה לארץ לבד.', task: 'הגיעו לשלט ״ארץ ישראל״. בדרך מסתתרות שלוש אותיות זהב: מ, ל, ן.',
      keys: 'רצים <b>שמאלה</b>, כמו שקוראים עברית: <kbd>חיצים</kbd> לתנועה, <kbd>רווח</kbd> לקפיצה, ועוד פעם באוויר לקפיצה כפולה.', tkeys: 'רצים <b>שמאלה</b>, כמו שקוראים עברית. החצים לתנועה, ״קפוץ״ לקפיצה, ועוד פעם באוויר לקפיצה כפולה.' },
    { name: 'מוסא אל-פול', year: 'תל אביב, בצעירותו', make: Cart, age: 1,
      story: 'משה מכר פול חם לתלמידי ישיבת הרב קוק. לא היה לו כסף ללימודים, אז הוא עמד עם העגלה מתחת לחלון והקשיב לשיעורים.', task: 'תפסו בסיר את אותיות הזהב שיוצאות מהחלון והשלימו 4 מילים. כשמגיע לקוח רעב, עמדו לידו לפני שייגמר לו הזמן.',
      keys: '<kbd>חיצים</kbd> ימינה ושמאלה. ההגשה אוטומטית.', tkeys: 'החצים מזיזים את העגלה. ההגשה אוטומטית.' },
    { name: 'דפוס מל״ן', year: '1936, הלל הזקן 6', make: Press, age: 2,
      story: 'משה פתח בית דפוס ברחוב הלל הזקן 6. הדפיסו אצלו גם גופים יריבים: האצ״ל, הלח״י, ההגנה ואפילו הממשל הבריטי.', task: 'סדרו את אותיות העופרת לפי ההזמנה, ואז משכו בידית ברגע הנכון.',
      keys: 'לחצו על האותיות או הקלידו אותן ב<kbd>מקלדת</kbd>.', tkeys: 'הקישו על האותיות לפי הסדר.' },
    { name: 'מחלקים את ״המזרח״', year: 'כרם התימנים', make: Roofs, age: 2,
      story: 'משה ייסד את העיתון ״המזרח״, ששיקף את חיי בני העדה התימנית בארץ ושימש להם במה.', task: 'רוצו על הגגות וזרקו עיתון לשכנים שמחכים לו. צריך לפחות 6 מתוך 9. סוככים מפוספסים מקפיצים גבוה!',
      keys: '<kbd>חיצים</kbd> לתנועה, <kbd>רווח</kbd> לקפיצה, <kbd>X</kbd> לזריקת עיתון.', tkeys: 'החצים לתנועה, ״קפוץ״ לקפיצה ו״זרוק״ לזריקת עיתון.' }
  ];
  var ov = $('ov'), cur = 0, ended = false;
  var save = { open: 0, best: [null, null, null, null] };
  try { var j = JSON.parse(store('save')); if (j && j.best && j.best.length === 4) save = { open: clamp(j.open | 0, 0, 4), best: j.best }; } catch (e) { /* first visit */ }

  /* headings are drawn as pixel letters; the title sits on an ink brush stroke */
  function logo(e) {
    var big = e.tagName === 'H1', s = e.textContent, k = big ? 24 : 17;
    txt(s, -999, 0, k, big ? '#ffffff' : '#b5341f');
    var A = cache['t' + s + k + (big ? '#ffffff' : '#b5341f')], m = big ? 14 : 0, c = canvas(A.width + m * 2, A.height + (big ? 6 : 0)), old = g; g = c.getContext('2d');
    if (big) {
      for (var i = 0; i < c.height; i++) { var e1 = Math.abs(i / c.height - .5) * 2, a = hash(i) * 14 + e1 * e1 * 16, z = hash(i + 40) * 20 + e1 * e1 * 16; R(a, i, c.width - a - z, 1, OUT); if (hash(i + 9) > .6) R(c.width - z - 26, i, 12, 1, 'rgba(255,255,255,.12)'); }
      [[-2, 0], [2, 0], [0, -2], [0, 2], [-1, -1], [1, 1], [-1, 1], [1, -1]].forEach(function (d) { g.drawImage(A, m + d[0], 3 + d[1]); });
      var F = paint(A.width, A.height, function () { g.drawImage(cache['t' + s + k + '#ffffff'], 0, 0); g.globalCompositeOperation = 'source-in'; var gr = ['#ffe14d', '#ffc22e', '#ff9d1f', '#f47b20', '#e0561a'], q = g.createLinearGradient(0, A.height * .25, 0, A.height * .75); gr.forEach(function (v, n) { q.addColorStop(n / 5, v); q.addColorStop((n + 1) / 5, v); }); g.fillStyle = q; g.fillRect(0, 0, A.width, A.height); });
      g.drawImage(F, m, 3);
    } else g.drawImage(A, 0, 0);
    g = old;
    c.className = 'px'; c.style.width = c.width * (big ? 1 : 2) + 'px'; c.setAttribute('role', 'img'); c.setAttribute('aria-label', s);
    e.textContent = ''; e.appendChild(c);
  }
  function show(html, dim) {
    ov.innerHTML = html; [].forEach.call(ov.querySelectorAll('h1,h2'), logo); ov.className = 'on' + (dim ? ' dim' : ''); ov.scrollTop = 0; key.L = key.R = key.J = key.T = 0;
    var f = ov.querySelector('.face'); if (f) face(f, +f.getAttribute('data-a'), f.getAttribute('data-m'));
    var b = ov.querySelector('[data-first]'); if (b) b.focus({ preventScroll: true });
  }
  function on(id, fn) { var e = $(id); if (e) e.onclick = function () { wake(); sfx.tap(); fn(); }; }
  function rankHTML(r) { return '<div class="rank" role="img" aria-label="' + r.filter(Boolean).length + ' אותיות מתוך 3">' + 'מלן'.split('').map(function (c, i) { return '<b class="' + (r[i] ? 'on' : '') + '">' + c + '</b>'; }).join('') + '</div>'; }
  function faceTag(age, mood) { return '<canvas class="face" data-a="' + age + '" data-m="' + (mood || '') + '" role="img" aria-label="משה בסגנון אנימה"></canvas>'; }
  function count(r) { return r ? r.filter(Boolean).length : 0; }

  function hud() {
    $('hud').hidden = !scene; $('touch').hidden = !scene || !touch || scene.kind === 'press' || !running;
    if (!scene) return;
    $('hearts').innerHTML = [0, 1, 2].map(function (i) { return '<i class="' + (i < scene.hp ? 'on' : '') + '"></i>'; }).join('');
    $('goal').innerHTML = scene.goal(); $('pts').textContent = scene.pts;
    $('tThrow').hidden = scene.kind !== 'roofs'; $('tJump').hidden = scene.kind === 'cart';
  }
  var toastT = 0;
  function toast(s) { $('toast').textContent = s; $('toast').className = 'on'; toastT = 1.5; }

  function title() {
    scene = null; running = false; parts = []; cut = 0; $('panel').hidden = true; demo = Road(); layers = {}; hud(); layoutGround();
    show('<div class="title"><h1>מוסא אל-פול</h1><p>הסיפור של משה לוי נחום, מייסד דפוס מל״ן</p>' +
      '<button class="btn" id="go" data-first>' + (save.open > 0 && save.open < 4 ? 'להמשיך לפרק ' + (save.open + 1) : 'התחל לשחק') + '</button>' +
      '<div class="chaps">' + CH.map(function (c, i) { var o = i <= save.open; return '<button class="btn" id="ch' + i + '"' + (o ? '' : ' disabled') + '>' + c.name + '<small>' + (save.best[i] ? count(save.best[i]) + '/3 אותיות' : o ? 'פתוח' : 'נעול') + '</small></button>'; }).join('') + '</div>' +
      '<div class="row" style="justify-content:center"><a class="btn alt" id="site" href="../index.html">לאתר עבודת השורשים</a></div></div>');
    on('go', function () { intro(save.open % 4); }); CH.forEach(function (c, i) { on('ch' + i, function () { intro(i); }); });
  }
  function intro(i) {
    cur = i; var c = CH[i]; scene = null; running = false; demo = c.make(); layers = {}; parts = []; cut = 0; $('panel').hidden = true; layoutGround(); hud();
    show('<div class="win talk">' + faceTag(c.age) + '<div><p class="yr">פרק ' + (i + 1) + ' מתוך 4 · ' + c.year + '</p><h2>' + c.name + '</h2><p>' + c.story + '</p><p><b>המשימה:</b> ' + c.task + '</p><p class="how">' + (touch ? c.tkeys : c.keys) + '</p><div class="row"><button class="btn" id="go" data-first>קדימה!</button><button class="btn alt" id="home">לתפריט</button></div></div></div>', true);
    on('go', begin); on('home', title);
  }
  function begin() {
    ov.className = ''; ov.innerHTML = ''; if (document.activeElement) document.activeElement.blur();
    parts = []; hit = {}; cut = 0; step = 0; ended = false; layers = {}; toastT = 0; $('toast').className = '';
    demo = null; scene = CH[cur].make(); running = true; if (scene.enter) scene.enter(); layoutGround(); hud();
  }
  function fail() {
    if (ended) return; ended = true; running = false; hud(); $('panel').hidden = true;
    show('<div class="win talk">' + faceTag(CH[cur].age, 'sad') + '<div><h2>לא מוותרים!</h2><p>משה בנה הכול מאפס. גם אתם יכולים לנסות שוב.</p><div class="row"><button class="btn" id="go" data-first>לנסות שוב</button><button class="btn alt" id="home">לתפריט</button></div></div></div>', true);
    on('go', begin); on('home', title);
  }
  function win() {
    if (ended) return; ended = true; running = false; sfx.big();
    if (scene.kind === 'roofs') scene.rank = [1, scene.mail >= 8 ? 1 : 0, scene.mail >= 9 ? 1 : 0];
    if (count(scene.rank) >= count(save.best[cur])) save.best[cur] = scene.rank;
    save.open = Math.max(save.open, cur + 1); store('save', JSON.stringify(save)); hud();
    var tip = ['האותיות מסתתרות על המדפים הגבוהים.', 'כל לקוח שהולך רעב עולה באות.', 'ל-3 אותיות: בלי לאבד לב, ולפחות 3 הדפסות מושלמות.', 'ל-3 אותיות: עיתון לכל 9 השכנים.'][cur];
    show('<div class="win talk">' + faceTag(CH[cur].age, 'happy') + '<div><p class="yr">פרק ' + (cur + 1) + ' הושלם</p><h2>' + CH[cur].name + '</h2>' + rankHTML(scene.rank) + '<p>אספתם ' + scene.pts + ' אותיות עופרת. ' + (count(scene.rank) < 3 ? tip : 'מל״ן מלא!') + '</p><div class="row"><button class="btn" id="go" data-first>' + (cur < 3 ? 'לפרק הבא' : 'לסוף הסיפור') + '</button><button class="btn alt" id="re">שוב</button></div></div></div>', true);
    on('go', function () { if (cur < 3) intro(cur + 1); else epilogue(); }); on('re', begin);
  }
  function epilogue() {
    scene = null; demo = Roofs(); layers = {}; layoutGround(); hud(); var sum = save.best.reduce(function (a, r) { return a + count(r); }, 0);
    show('<div class="win"><p class="yr">2003, כרם התימנים</p><h2>רחוב על שמו</h2><p>הדפוס פעל 67 שנים. ב-2003 הבניין נהרס והדפוס נסגר, ובאותה שנה עיריית תל אביב-יפו קראה רחוב על שמו של משה.</p>' +
      '<div class="sign" id="sign"><span>רחוב מל״ן</span><small>משה לוי נחום, 1890–1985</small><button id="veil">הסירו את הלוט</button></div>' +
      '<div class="pics"><figure><img src="img/moshe-portrait.jpg" alt="משה לוי נחום"><figcaption>משה לוי נחום</figcaption></figure><figure><img src="img/street-sign-ceremony.jpg" alt="טקס חשיפת רחוב מל״ן"><figcaption>טקס חשיפת רחוב מל״ן</figcaption></figure></div>' +
      '<p>אספתם <b>' + sum + ' מתוך 12</b> אותיות זהב. המשחק מבוסס על עבודת השורשים של איתמר לוי, כיתה ח1, תיכון מגידו. דמויות הלקוחות והשכנים, המכשולים וסגנון הנינג׳ה הומצאו בשביל המשחק.</p><div class="row"><button class="btn" id="home">לתפריט</button></div></div>', true);
    on('veil', function () { $('sign').classList.add('open'); $('veil').disabled = true; sfx.big(); }); on('home', title);
  }
  function togglePause() {
    if (ended) return;
    if (running) { running = false; hud(); show('<div class="win" style="max-width:420px"><h2>הפסקה</h2><div class="row"><button class="btn" id="go" data-first>להמשיך</button><button class="btn alt" id="re">מהתחלה</button><button class="btn alt" id="home">לתפריט</button></div></div>', true); on('go', togglePause); on('re', begin); on('home', title); }
    else { ov.className = ''; ov.innerHTML = ''; running = true; hud(); }
  }
  $('bPause').onclick = togglePause;
  $('bMute').onclick = function () { muted = !muted; store('mute', muted ? '1' : '0'); this.setAttribute('aria-pressed', muted); this.blur(); };
  $('bMute').setAttribute('aria-pressed', muted);
  document.addEventListener('visibilitychange', function () { if (document.hidden && running) togglePause(); });
  addEventListener('blur', function () { key.L = key.R = key.J = key.T = 0; });

  /* ---------- 8. Main loop ---------- */
  var demo = null, last = 0;
  function frame(now) {
    var dt = Math.min(.05, (now - last) / 1000 || 0); last = now;
    if (running || !scene) T += dt;
    for (var n = Math.ceil(dt * 120), i = 0; i < n && running; i++) scene.update(dt / n);
    if (running) {
      parts = parts.filter(function (q) { q.l -= dt; q.vy += (q.up ? -30 : 260) * dt; q.x += q.vx * dt; q.y += q.vy * dt; return q.l > 0; });
      shake = Math.max(0, shake - dt * 14); cut = Math.max(0, cut - dt * .9);
    }
    if (toastT > 0 && (toastT -= dt) <= 0) $('toast').className = '';
    var s = scene || demo;
    if (s) { g.save(); if (shake > 0) g.translate(Math.round(rnd(-shake, shake) / 2), Math.round(rnd(-shake, shake) / 2)); s.draw(); g.restore(); }
    music(); requestAnimationFrame(frame);
  }
  addEventListener('resize', resize);
  var booted = false;
  function boot() { if (booted) return; booted = true; cache = {}; resize(); title(); requestAnimationFrame(frame); }
  /* wait for the font (the pixel letters are made from it), but never for long */
  if (document.fonts && document.fonts.load) { document.fonts.load('900 16px Rubik', 'מלן').then(boot, boot); setTimeout(boot, 2500); } else boot();
})();
