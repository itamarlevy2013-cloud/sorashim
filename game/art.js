/* Anime-style drawing kit: characters, skies, props. Everything is drawn in code. */
var Art = (function () {
  'use strict';
  var INK = '#1b1a2b', c = null, mir = false, T = Math.PI * 2;

  function use(ctx, mirrored) { c = ctx; mir = !!mirrored; }
  function fs(fill, stroke, lw) {
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw || 2.5; c.lineJoin = c.lineCap = 'round'; c.stroke(); }
  }
  function el(x, y, rx, ry, fill, stroke, lw, rot) { c.beginPath(); c.ellipse(x, y, rx, ry, rot || 0, 0, T); fs(fill, stroke, lw); }
  function box(x, y, w, h, fill, stroke, lw) { c.beginPath(); c.rect(x, y, w, h); fs(fill, stroke, lw); }
  function rr(x, y, w, h, r, fill, stroke, lw) { c.beginPath(); c.roundRect(x, y, w, h, r); fs(fill, stroke, lw); }
  function poly(p, fill, stroke, lw, open) { c.beginPath(); for (var i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); if (!open) c.closePath(); fs(fill, stroke, lw); }
  function path(d, fill, stroke, lw) { var p = new Path2D(d); if (fill) { c.fillStyle = fill; c.fill(p); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw || 2.5; c.lineJoin = c.lineCap = 'round'; c.stroke(p); } }
  function lin(x0, y0, x1, y1, st) { var g = c.createLinearGradient(x0, y0, x1, y1); st.forEach(function (s, i) { Array.isArray(s) ? g.addColorStop(s[0], s[1]) : g.addColorStop(i / (st.length - 1), s); }); return g; }
  function glow(x, y, r, col, a) { var g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(255,255,255,0)'); c.save(); c.globalAlpha *= a == null ? 1 : a; c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); c.restore(); }
  function txt(s, x, y, size, fill, stroke, lw, rot) {
    c.save(); c.translate(x, y); if (mir) c.scale(-1, 1); if (rot) c.rotate(rot);
    c.font = size + "px 'Suez One','Arial Black',sans-serif"; c.textAlign = 'center'; c.textBaseline = 'middle'; c.direction = 'rtl';
    if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw || 5; c.lineJoin = 'round'; c.strokeText(s, 0, 0); }
    c.fillStyle = fill; c.fillText(s, 0, 0); c.restore();
  }
  function shade(hex, k) { var n = parseInt(hex.slice(1), 16), f = function (v) { return Math.max(0, Math.min(255, Math.round(v * k))); }; return 'rgb(' + f(n >> 16) + ',' + f(n >> 8 & 255) + ',' + f(n & 255) + ')'; }

  /* ---------- Head: about 100 units tall, centred on 0,0, looking toward +x ---------- */
  function head(o, mood, blink) {
    var skin = o.skin || '#c98a5a', dark = shade(skin.length === 7 ? skin : '#c98a5a', .78), hair = o.hair || '#2a1b1c', hi = o.hi || '#7a4a3c', lw = 3.4;
    // back hair
    if (!o.bald) path('M-44 14C-60 -4 -56 -44 -30 -54C-10 -66 28 -64 42 -44C52 -30 48 -12 44 0L-30 22Z', hair, INK, lw);
    if (o.long) path('M-46 -14C-62 20 -56 52 -44 66L36 66C48 40 46 10 42 -10Z', hair, INK, lw);
    // face
    var face = 'M-34 -20C-37 10 -30 30 -14 42C-2 51 14 52 24 44C38 33 43 12 42 -10C40 -44 -30 -48 -34 -20Z';
    path(face, skin, INK, lw);
    c.save(); c.clip(new Path2D(face));
    path('M-40 -30C-28 -4 -30 26 2 56L-50 56Z', dark); path('M-40 -40H50V-14C20 -24 -10 -18 -36 -6Z', dark); // cel shadow, side + under fringe
    c.restore();
    // ear
    el(-32, 8, 8, 11, skin, INK, 3); path('M-35 5Q-29 6 -31 13', null, dark, 2.5);
    // eyes
    [[-6, 11], [27, 10]].forEach(function (e, i) {
      var x = e[0], w = e[1];
      if (blink || mood === 'joy') { path('M' + (x - w) + ' 8Q' + x + (mood === 'joy' ? ' -5 ' : ' 15 ') + (x + w) + ' 8', null, INK, 4.4); }
      else {
        var hurt = mood === 'hurt';
        if (hurt) { path(i ? 'M37 -1L18 7L37 14' : 'M-17 -1L4 7L-17 14', null, INK, 4.4); }
        else {
          el(x, 7, w, 13, '#fff');
          el(x + 2, 8, w * .74, 11.5, lin(0, -4, 0, 20, ['#2a1210', '#5a2a18', o.iris || '#d98a3c']));
          el(x + 2, 7, w * .36, 6, '#140a10'); el(x - 1.5, 2, 3.4, 4.2, '#fff'); el(x + 5, 14, 1.9, 2.2, 'rgba(255,255,255,.9)');
          path('M' + (x - w - 1) + ' 3Q' + (x - 2) + ' -12 ' + (x + w + 1) + ' 0', null, INK, 4.8);
        }
      }
      var by = mood === 'fight' ? (i ? 3 : -3) : 0; // brows
      path('M' + (x - w) + ' ' + (-13 + (i ? by : 0) - (i ? 0 : -by * -1)) + 'Q' + x + ' -19 ' + (x + w) + ' ' + (-14 - by), null, o.brow || hair, 4);
    });
    path('M15 17L19 22L14 23', null, dark, 2.4);
    el(-14, 24, 7, 3.6, 'rgba(235,80,70,.32)'); el(33, 23, 5, 3.4, 'rgba(235,80,70,.32)');
    // beard under the mouth
    if (o.goatee) path('M-2 39Q10 34 26 38Q26 56 17 72Q12 62 6 66Q-2 54 -2 39Z', hair, INK, 2.6);
    if (o.beard) path('M-30 14Q-26 34 -8 33Q12 25 32 33Q40 26 41 6Q48 44 26 66Q8 78 -14 60Q-32 44 -30 14Z', hair, INK, 2.8);
    // mouth
    if (mood === 'joy' || mood === 'grin') path('M3 29Q13 32 24 28Q22 42 12 42Q4 41 3 29Z', '#7d1f26', INK, 2.6);
    else if (mood === 'hurt') el(13, 34, 6, 7, '#7d1f26', INK, 2.6);
    else if (mood === 'fight') path('M5 33Q13 29 23 32', null, INK, 3);
    else path('M5 31Q13 37 23 30', null, INK, 3);
    if (o.stache || o.goatee) path('M14 25Q0 23 -7 32Q6 34 14 29Q24 34 33 30Q27 23 14 25Z', hair, INK, 2);
    // fringe: chunky curls
    if (!o.bald && !o.scarf) {
      path('M-42 0C-54 -26 -42 -58 -14 -60C6 -72 38 -62 46 -40C52 -26 49 -14 43 -8C42 -18 36 -26 28 -28C30 -20 26 -14 20 -12C20 -22 13 -29 5 -30C6 -20 0 -13 -7 -11C-7 -20 -12 -27 -19 -27C-26 -20 -24 -12 -30 -2C-33 4 -40 6 -42 0Z', hair, INK, lw);
      path('M-36 -30Q-22 -50 2 -47Q-14 -42 -20 -36Q-28 -36 -36 -30ZM12 -48Q30 -46 38 -33Q30 -38 22 -37Z', hi);
      path('M-24 -54Q-30 -64 -20 -68Q-16 -60 -8 -61M22 -60Q28 -70 36 -62', hair, INK, lw);
    }
    if (o.peot) { path('M-29 -6Q-39 8 -29 18Q-21 26 -30 36Q-36 42 -28 48', null, INK, 8.5); path('M-29 -6Q-39 8 -29 18Q-21 26 -30 36Q-36 42 -28 48', null, hair, 4.5); }
    if (o.kippa) { path('M-40 -36C-34 -66 20 -78 36 -52C20 -58 -20 -54 -40 -36Z', o.kippa, INK, lw); path('M-33 -42Q-10 -58 30 -57', null, '#FFC93C', 3); }
    if (o.scarf) { path('M-48 30C-64 -20 -42 -66 4 -66C40 -66 52 -36 46 -10C40 -34 10 -38 -28 -20C-30 0 -32 20 -48 30Z', o.scarf, INK, lw); path('M-46 4C-58 34 -50 62 -34 74C-22 62 -26 34 -28 -12Z', shade(o.scarf, .8), INK, lw); for (var d = 0; d < 7; d++) el(-40 + d * 13, -38 - Math.sin(d / 6 * 3.1) * 17, 3.6, 3.6, '#fff3cf'); path('M-30 -20Q8 -40 45 -13', null, '#FFC93C', 4); }
    if (o.cap) { path('M-46 -20C-52 -62 -20 -70 6 -70C36 -70 48 -50 46 -26Z', o.cap, INK, lw); path('M10 -28Q46 -36 66 -20Q44 -14 8 -20Z', shade(o.cap, .7), INK, lw); }
    if (o.helmet) { path('M-54 -18Q-44 -66 4 -68Q46 -66 58 -20Q0 -36 -54 -18Z', o.helmet, INK, lw); path('M-36 -36Q-20 -56 4 -57', null, 'rgba(255,255,255,.45)', 5); }
  }

  /* ---------- Full figure: feet at 0,0, about 84 units tall ---------- */
  function person(x, y, o, st) {
    st = st || {};
    var dir = st.dir || 1, t = st.t || 0, run = st.run || 0, air = st.air, coat = o.coat || '#f3ead6', dk = shade(coat, .74), s = o.h || 1;
    c.save(); c.translate(x, y); c.scale(dir * s, s);
    if (!air) { c.save(); c.globalAlpha *= .3; el(0, 1, 20, 4, INK); c.restore(); }
    var sw = run ? Math.sin(t * 15) : 0, bob = run ? Math.abs(Math.cos(t * 15)) * 3 : Math.sin(t * 2.4) * .8;
    if (st.rot) { c.translate(0, -36); c.rotate(st.rot); c.translate(0, 36); }
    c.translate(0, -bob);
    // legs
    function leg(k, col) {
      var fx = air ? (k > 0 ? 11 : -13) : sw * k * 15, fy = air ? (k > 0 ? -9 : -3) : -Math.max(0, sw * k * (run ? 1 : 0)) * 7 + bob;
      path('M' + k * 4 + ' -26Q' + (fx * .6 + 5 * (run || air ? 1 : 0)) + ' -13 ' + (fx + k * 4 * (run ? 0 : 1)) + ' ' + (fy - 4), null, INK, 12);
      path('M' + k * 4 + ' -26Q' + (fx * .6 + 5 * (run || air ? 1 : 0)) + ' -13 ' + (fx + k * 4 * (run ? 0 : 1)) + ' ' + (fy - 4), null, col, 7.5);
      path('M' + (fx + k * 4 * (run ? 0 : 1) - 5) + ' ' + fy + 'q0 -7 6 -7q8 1 9 7z', o.shoe || '#5a3826', INK, 2);
    }
    leg(-1, shade(o.pants || '#4a5a78', .75)); 
    // back arm
    var a = st.arm != null ? st.arm : run ? sw * 13 : air ? -14 : 2;
    path('M-7 -44Q-14 -36 ' + (-9 - a) + ' -28', null, INK, 11); path('M-7 -44Q-14 -36 ' + (-9 - a) + ' -28', null, dk, 6.5);
    leg(1, o.pants || '#4a5a78');
    // body
    var flare = o.robe ? 5 : 0, by = o.robe ? -13 : -22, tail = run ? sw * 2 - 4 : 0;
    var body = 'M-10 -50Q0 -54 10 -50L' + (13 + flare) + ' ' + by + 'Q0 ' + (by + 4) + ' ' + (-13 - flare + tail) + ' ' + by + 'Z';
    path(body, coat, INK, 2.6);
    c.save(); c.clip(new Path2D(body)); path('M-22 -54H-3Q-8 -34 -3 -8H-26Z', dk); c.restore();
    if (o.vest) path('M-10 -50L-2 -50L1 -23Q-6 -20 -13 -22ZM10 -50L6 -50L5 -23L13 -22Z', o.vest, INK, 1.8);
    if (o.suit) { path('M1 -51L5 -38L9 -51Z', '#fff', INK, 1.6); path('M4.5 -49L6.5 -47L5 -38L3.5 -47Z', '#8c1d22'); el(-2, -41, 3.6, 3.6, '#fff', '#E0332B', 1.8); }
    if (o.belt) path('M-12 -32Q1 -29 12 -32', null, o.belt, 4.5);
    if (o.apron) path('M-5 -42H9L12 -19H-7Z', o.apron, INK, 1.8);
    if (o.bag) { path('M-9 -50L11 -26', null, INK, 5); path('M-9 -50L11 -26', null, '#b9793c', 2.5); path('M2 -31H20V-14H2Z', '#d39a55', INK, 2.2); path('M4 -34H18V-29H4Z', '#fff', INK, 1.4); }
    // front arm
    var ex = st.arm != null ? 8 + st.arm : run ? 6 - sw * 13 : air ? 17 : 9, ey = st.arm != null ? -46 : air ? -52 : -29;
    path('M6 -45Q14 -38 ' + ex + ' ' + ey, null, INK, 11.5); path('M6 -45Q14 -38 ' + ex + ' ' + ey, null, coat, 7);
    el(ex, ey, 4, 4, o.skin || '#c98a5a', INK, 2);
    // head
    c.save(); c.translate(2, -67 + (run ? Math.sin(t * 15) : 0)); c.scale(.36, .36); head(o, st.mood, (t % 3.4) < .13); c.restore();
    c.restore();
  }

  /* ---------- Bust portrait for dialogue scenes ---------- */
  function bust(cv, o, mood) {
    var k = 2, old = c, om = mir; cv.width = 420 * k; cv.height = 440 * k; use(cv.getContext('2d')); c.scale(k, k);
    c.translate(210, 176); c.scale(2.35, 2.35);
    var coat = o.coat || '#f3ead6', dk = shade(coat, .74);
    path('M-12 36L-12 62L24 62L22 40Z', shade('#c98a5a', .78), INK, 2);
    var b = 'M-14 54C-44 60 -66 74 -70 118L84 118C82 78 60 60 28 54L8 66Z';
    path(b, coat, INK, 2.4); c.save(); c.clip(new Path2D(b)); path('M-80 50H-34Q-46 90 -34 130H-90ZM40 62Q48 90 44 130H56Q58 90 52 62Z', dk); c.restore();
    if (o.suit) { path('M-10 55L10 98L26 55L8 66Z', '#fff', INK, 1.8); path('M8 66L14 72L12 112L4 104L4 72Z', '#8c1d22', INK, 1.6); path('M-14 54L-24 70L-14 76L8 116L4 118H-30Z', dk, INK, 1.8); path('M28 54L38 70L29 76L12 116H34Z', coat, INK, 1.8); for (var i = 0; i < 6; i++) el(-34 + Math.cos(i) * 5, 86 + Math.sin(i) * 5, 5, 5, '#fff', '#E0332B', 1.5); el(-34, 86, 4, 4, '#ffd9d2'); }
    else if (o.vest) path('M-20 57C-34 62 -40 66 -42 118H-6L-4 74ZM32 57C46 62 54 68 58 118H28L22 72Z', o.vest, INK, 2);
    else { path('M-6 60L8 84L22 60', null, INK, 2); path('M-1 70H16M3 77H13', null, o.belt || '#E0332B', 2.4); }
    if (o.bag) { path('M-40 60Q10 80 50 118', null, INK, 12); path('M-40 60Q10 80 50 118', null, '#b9793c', 8); }
    head(o, mood);
    use(old, om);
  }

  /* ---------- Clouds: soft cumulus, pre-rendered ---------- */
  function mkCloud(seed, w, h, top, mid, low) {
    var cv = document.createElement('canvas'), k = 1.5; cv.width = w * k; cv.height = h * k; var g = cv.getContext('2d'); g.scale(k, k);
    var r = function () { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }, blobs = [], i;
    for (i = 0; i < 46; i++) { var u = r() * 2 - 1, env = Math.pow(1 - u * u, .8), R = h * (.07 + .13 * r()) * (.5 + env * .7); blobs.push([w / 2 + u * w * .4, Math.max(R + 2, h * .86 - R * .6 - r() * env * h * .58), R]); }
    blobs.sort(function (a, b) { return a[1] - b[1]; });
    blobs.forEach(function (b) {
      var q = g.createRadialGradient(b[0] - b[2] * .35, b[1] - b[2] * .5, b[2] * .2, b[0] - b[2] * .35, b[1] - b[2] * .5, b[2] * 1.75);
      q.addColorStop(0, top); q.addColorStop(.42, top); q.addColorStop(1, mid); g.fillStyle = q; g.beginPath(); g.arc(b[0], b[1], b[2], 0, T); g.fill();
    });
    g.globalCompositeOperation = 'source-atop'; var l = g.createLinearGradient(0, h * .35, 0, h * .9); l.addColorStop(0, 'rgba(255,255,255,0)'); l.addColorStop(1, low); g.fillStyle = l; g.fillRect(0, 0, w, h);
    g.globalCompositeOperation = 'destination-out'; l = g.createLinearGradient(0, h * .72, 0, h * .92); l.addColorStop(0, 'rgba(0,0,0,0)'); l.addColorStop(1, '#000'); g.fillStyle = l; g.fillRect(0, h * .7, w, h);
    return cv;
  }
  var clouds = {};
  function cloud(kind, i, x, y, w) {
    var key = kind + i; if (!clouds[key]) { var P = { day: ['#ffffff', '#dcebfb', 'rgba(110,150,215,.75)'], dawn: ['#fff0d2', '#ffc7a0', 'rgba(170,80,130,.8)'], night: ['#8b84c9', '#5d5aa5', 'rgba(35,30,85,.9)'] }[kind]; clouds[key] = mkCloud(97 + i * 7919, 420, 230, P[0], P[1], P[2]); }
    c.drawImage(clouds[key], x, y, w, w * 230 / 420);
  }

  function rays(x, y, R, n, a, col, rot) { c.save(); c.translate(x, y); c.rotate(rot || 0); c.globalAlpha = a; c.fillStyle = col; for (var i = 0; i < n; i++) { c.rotate(T / n); c.beginPath(); c.moveTo(0, 0); c.lineTo(R, -R * .06); c.lineTo(R, R * .06); c.fill(); } c.restore(); }

  function pot(x, y, t) { // bean cart
    c.save(); c.translate(x, y);
    el(0, 1, 52, 5, 'rgba(20,15,40,.35)');
    path('M-42 -44L42 -44L36 -14L-36 -14Z', '#c0392b', INK, 3); path('M-42 -44H-14L-18 -14H-36Z', '#8e2323'); path('M-40 -33H39', null, '#FFC93C', 4);
    [-22, 22].forEach(function (w) { el(w, -10, 11, 11, '#8a5a34', INK, 3); el(w, -10, 3, 3, INK); path('M' + (w - 9) + ' -10H' + (w + 9) + 'M' + w + ' -19V-1', null, INK, 1.8); });
    path('M-28 -62H28Q28 -44 14 -42H-14Q-28 -44 -28 -62Z', '#e08a3a', INK, 3); path('M-24 -58Q-22 -48 -12 -45', null, '#ffd08a', 3.4); el(0, -62, 28, 6, '#5a2f1a', INK, 2.6);
    for (var i = 0; i < 6; i++) el(-18 + i * 7, -62 + (i % 2) * 2, 4, 2.4, '#a5673a');
    for (i = 0; i < 3; i++) { var p = (t * .5 + i / 3) % 1; c.globalAlpha = .5 * (1 - p); path('M' + (-14 + i * 14) + ' ' + (-68 - p * 36) + 'q8 -7 0 -14q-8 -7 0 -14', null, '#fff', 5); } c.globalAlpha = 1;
    c.restore();
  }
  function sort(x, y, ch, big, t) { // a lead type letter
    c.save(); c.translate(x, y + Math.sin(t * 3 + x * .02) * 4); var s = big ? 1.7 : 1; c.scale(s, s);
    glow(0, 0, big ? 34 : 20, 'rgba(255,214,90,.8)', .7);
    rr(-10, -12, 20, 24, 3, big ? '#FFC93C' : '#eef3f8', INK, 2.4); path('M-8 8L8 -10V10H-8Z', big ? 'rgba(224,120,20,.35)' : 'rgba(90,110,140,.3)');
    txt(ch, 0, 1, 17, big ? '#c0201c' : INK); c.restore();
  }

  return { INK: INK, use: use, el: el, box: box, rr: rr, poly: poly, path: path, lin: lin, glow: glow, txt: txt, head: head, person: person, bust: bust, cloud: cloud, rays: rays, pot: pot, sort: sort, shade: shade };
})();
