// Холсты поверх страницы: осколки, трещины, лучи, пробоины и пламя. Клики проходят насквозь.
(() => {
  const CA = (globalThis.CA ??= {});
  const R = (a, b) => a + Math.random() * (b - a);
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  let fireC, fire, fxC, g, W = 0, H = 0;
  let shards = [], dust = [], beams = [], cracks = [], holes = [], raf = 0, last = 0;
  let heat = 0, heatGoal = 0, cells, fw, fh, img, small, sg, fireAt = 0;

  const PAL = (() => {
    const stops = [[0, 0, 0, 0], [70, 8, 6, 150], [150, 22, 6, 215], [222, 70, 8, 235], [250, 140, 20, 245], [255, 205, 60, 250], [255, 246, 190, 255]];
    return Array.from({ length: 37 }, (_, i) => { const t = i / 36 * (stops.length - 1), k = Math.min(t | 0, stops.length - 2), f = t - k; return stops[k].map((v, j) => v + (stops[k + 1][j] - v) * f); });
  })();

  const lite = () => CA.store.settings.lite;
  let cell = 7;
  function resize() {
    cell = lite() ? 16 : 7;
    W = innerWidth; H = innerHeight;
    const d = lite() ? 1 : Math.min(devicePixelRatio || 1, 2);
    for (const c of [fireC, fxC]) { c.width = W * d; c.height = H * d; c.getContext('2d').setTransform(d, 0, 0, d, 0, 0); }
    fw = Math.ceil(W / cell); fh = Math.ceil(H / cell);
    cells = new Uint8Array(fw * fh);
    small = new OffscreenCanvas(fw, fh); sg = small.getContext('2d'); img = sg.createImageData(fw, fh);
  }

  function wake() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } }
  const busy = () => shards.length || dust.length || beams.length || cracks.length || holes.length || heat > .01 || heatGoal > 0;

  function stepFire() {
    const base = (fh - 1) * fw;
    for (let x = 0; x < fw; x++) cells[base + x] = heat > .02 ? Math.min(36, (26 + 10 * heat) | 0) : 0;
    const cool = (3.1 - heat * 1.15) * cell / 7; // чем меньше времени, тем выше языки
    for (let y = 1; y < fh; y++) for (let x = 0; x < fw; x++) {
      const v = cells[y * fw + x], r = Math.random();
      const nx = Math.max(0, Math.min(fw - 1, x + ((r * 3) | 0) - 1));
      cells[(y - 1) * fw + nx] = Math.max(0, v - ((Math.random() * cool) | 0));
    }
    const d = img.data;
    for (let i = 0; i < cells.length; i++) { const p = PAL[cells[i]], j = i * 4; d[j] = p[0]; d[j + 1] = p[1]; d[j + 2] = p[2]; d[j + 3] = p[3]; }
    sg.putImageData(img, 0, 0);
  }
  function drawFire() {
    fire.clearRect(0, 0, W, H);
    if (heat <= .01) return;
    fire.save();
    // Доска, часы и имена остаются чистыми: пламя не должно мешать игре.
    const b = CA.board.box();
    if (b) { const p = new Path2D(); p.rect(0, 0, W, H); p.rect(b.left - 30, b.top - 58, b.width + 36, b.height + 116); fire.clip(p, 'evenodd'); }
    fire.imageSmoothingEnabled = false;
    fire.globalAlpha = calm.matches ? .45 : .85;
    fire.drawImage(small, 0, 0, fw * cell, fh * cell);
    fire.restore();
  }

  function crackAt(x, y, size = 90, life = 22) {
    const arms = [];
    for (let i = 0, n = R(5, 9) | 0; i < n; i++) {
      let a = i / n * 6.28 + R(-.4, .4), px = 0, py = 0; const pts = [[0, 0]];
      const L = size * R(.5, 1.2);
      for (let s = 0; s < 6; s++) { a += R(-.55, .55); px += Math.cos(a) * L / 6; py += Math.sin(a) * L / 6; pts.push([px, py]);
        if (Math.random() < .45) { const b = a + R(.5, 1.1) * (Math.random() < .5 ? -1 : 1), l = R(8, L / 3); arms.push({ w: .8, pts: [[px, py], [px + Math.cos(b) * l, py + Math.sin(b) * l]] }); } }
      arms.push({ w: 1.7, pts });
    }
    cracks.push({ x, y, arms, t: life });
    if (cracks.length > (lite() ? 7 : 24)) cracks.shift();
    wake();
  }
  const image = url => { const i = new Image(); i.src = url; return i; };

  function shatter(rect, url) {
    const im = image(url), n = lite() ? 5 : 9, cx = .5, cy = .55, ang = Array.from({ length: n }, (_, i) => (i + R(-.3, .3)) / n * 6.28);
    const s = rect.w, dir = rect.x + s / 2 < W / 2 ? 1 : R(-1, 1) > 0 ? 1 : -1;
    for (let i = 0; i < n; i++) {
      const a = ang[i], b = ang[(i + 1) % n] + (i === n - 1 ? 6.28 : 0), m = (a + b) / 2;
      const poly = [[cx, cy], [cx + .75 * Math.cos(a), cy + .75 * Math.sin(a)], [cx + .75 * Math.cos(b), cy + .75 * Math.sin(b)]];
      const gx = cx + .25 * Math.cos(m), gy = cy + .25 * Math.sin(m);
      shards.push({ im, poly, gx, gy, s: s * 1.25, x: rect.x + gx * s, y: rect.y + gy * s, vx: Math.cos(m) * R(150, 420) + dir * R(120, 460), vy: Math.sin(m) * 260 - R(260, 620), a: 0, w: R(-9, 9), t: R(2.6, 4), hit: false });
    }
    puff(rect.x + s / 2, rect.y + s / 2, 16, s / 3);
    wake();
  }
  // Король не разлетается, а осыпается: сперва трещит, потом куски валятся вниз.
  function crumble(rect, url) {
    const im = image(url), c = lite() ? 3 : 5, s = rect.w, P = [];
    for (let y = 0; y <= c; y++) P.push(Array.from({ length: c + 1 }, (_, x) => [(x + (x % c ? R(-.28, .28) : 0)) / c, (y + (y % c ? R(-.28, .28) : 0)) / c]));
    for (let y = 0; y < c; y++) for (let x = 0; x < c; x++) {
      const poly = [P[y][x], P[y][x + 1], P[y + 1][x + 1], P[y + 1][x]], gx = poly.reduce((a, p) => a + p[0], 0) / 4, gy = poly.reduce((a, p) => a + p[1], 0) / 4;
      shards.push({ im, poly, gx, gy, s, x: rect.x + gx * s, y: rect.y + gy * s, vx: R(-70, 70), vy: R(-60, 20), a: 0, w: R(-5, 5), t: R(5, 7), wait: .55 + y * .11 + R(0, .16), hit: Math.random() > .3 });
    }
    setTimeout(() => puff(rect.x + s / 2, rect.y + s * .8, 18, s / 3), 700);
    wake();
  }
  function puff(x, y, n = 12, size = 16) {
    if (lite()) n = n / 3 | 0;
    for (let i = 0; i < n; i++) dust.push({ x, y, vx: R(-120, 120), vy: R(-130, 60), r: R(size * .4, size), t: R(.4, 1), T: 1 });
    wake();
  }
  // Целая фигура в полёте и её разрез надвое — для кошачьего ниндзя.
  function toss(url, x, y, vx, vy, s) {
    const o = { im: image(url), poly: [[0, 0], [1, 0], [1, 1], [0, 1]], gx: .5, gy: .5, s, x, y, vx, vy, a: R(-.4, .4), w: R(-2.5, 2.5), t: 4, g: 900, hit: true, free: true };
    shards.push(o); wake(); return o;
  }
  function slice(o) {
    if (o.t <= 0) return; o.t = 0;
    const a = R(0, 3.14), c = Math.cos(a), d = Math.sin(a);
    for (const k of [-1, 1]) {
      const poly = [[.5 + c, .5 + d], [.5 + c - d * k, .5 + d + c * k], [.5 - c - d * k, .5 - d + c * k], [.5 - c, .5 - d]];
      const u = Math.cos(o.a), v = Math.sin(o.a), nx = -d * k, ny = c * k;
      shards.push({ ...o, poly, t: 1.5, vx: o.vx + (nx * u - ny * v) * 120, vy: -60 + (nx * v + ny * u) * 120, w: o.w * .4 + k * 1.5 });
    }
    puff(o.x, o.y, 6, 12);
  }
  function beam(from, to) { beams.push({ from, to, t: .42 }); wake(); }
  function hole(x, y, r = 92, life = 9) {
    const n = 13, poly = Array.from({ length: n }, (_, i) => { const a = i / n * 6.28, q = r * R(.78, 1.15); return [Math.cos(a) * q, Math.sin(a) * q]; });
    holes.push({ x, y, poly, t: life, T: life });
    crackAt(x, y, r * 2.1, life);
    for (let i = 0; i < 9; i++) shards.push({ rock: true, s: R(14, 34), x: x + R(-r, r), y: y + R(-r, r), vx: R(-350, 350), vy: R(-500, -80), a: 0, w: R(-8, 8), t: R(2, 3.4), poly: Array.from({ length: 5 }, (_, k) => [Math.cos(k * 1.256) * R(.6, 1), Math.sin(k * 1.256) * R(.6, 1)]) });
    puff(x, y, 26, 34);
  }
  const path = pts => { g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); };

  function frame(now) {
    const dt = Math.min(.04, (now - last) / 1000); last = now;
    heat += (heatGoal - heat) * Math.min(1, dt * 2.2);
    if (now - fireAt > (lite() ? 80 : 38) && (heat > .01 || heatGoal > 0)) { fireAt = now; stepFire(); drawFire(); }
    g.clearRect(0, 0, W, H); g.lineJoin = 'round'; g.lineCap = 'round';

    for (const h of holes) {
      h.t -= dt; const k = Math.min(1, (h.T - h.t) * 7, h.t * 3);
      g.save(); g.translate(h.x, h.y); g.scale(Math.max(0, k), Math.max(0, k));
      path(h.poly); g.closePath(); g.fillStyle = '#050404'; g.strokeStyle = '#d9ccb0'; g.lineWidth = 11; g.stroke(); g.fill();
      g.strokeStyle = '#6d6353'; g.lineWidth = 2; g.stroke(); g.restore();
    }
    for (const c of cracks) {
      c.t -= dt; g.save(); g.globalAlpha = Math.min(.9, c.t / 3); g.translate(c.x, c.y);
      for (const [col, o] of [['rgba(255,255,255,.35)', 1.2], ['#080706', 0]]) for (const a of c.arms) { path(a.pts.map(([x, y]) => [x + o, y + o])); g.strokeStyle = col; g.lineWidth = a.w; g.stroke(); }
      g.restore();
    }
    for (const p of dust) {
      p.t -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.r += 26 * dt;
      g.globalAlpha = Math.max(0, p.t * .45); g.fillStyle = '#cfc6b6'; g.beginPath(); g.arc(p.x, p.y, p.r, 0, 7); g.fill();
    }
    g.globalAlpha = 1;
    for (const s of shards) {
      const held = s.wait > 0; if (held) s.wait -= dt;
      else {
      s.t -= dt; s.vy += (s.g ?? 1250) * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.a += s.w * dt;
      const wall = s.x < 6 || s.x > W - 6, floor = s.y > H - 10;
      if (!s.free && (wall || floor)) {
        if (!s.hit && Math.hypot(s.vx, s.vy) > 420 && Math.random() < .35) crackAt(Math.max(4, Math.min(W - 4, s.x)), Math.min(H - 4, s.y), R(50, 110));
        s.hit = true;
        if (wall) { s.vx *= -.45; s.x = Math.max(7, Math.min(W - 7, s.x)); }
        if (floor) { s.vy *= -.35; s.vx *= .7; s.w *= .5; s.y = H - 11; }
      }
      }
      g.save(); g.globalAlpha = Math.min(1, Math.max(0, s.t * 2)); const q = held ? (s.gx - .5) * s.s * .1 * Math.max(0, .55 - s.wait) : 0; g.translate(s.x + q + (held ? R(-1, 1) : 0), s.y); g.rotate(s.a); g.scale(s.s, s.s);
      if (s.rock) { path(s.poly); g.closePath(); g.fillStyle = '#4a453e'; g.strokeStyle = '#d9ccb0'; g.lineWidth = .09; g.fill(); g.stroke(); }
      else if (s.im.complete && s.im.naturalWidth) {
        g.translate(-s.gx, -s.gy); path(s.poly); g.closePath(); g.save(); g.clip(); g.drawImage(s.im, 0, 0, 1, 1); g.restore();
      }
      g.restore();
    }
    for (const b of beams) {
      b.t -= dt; const k = Math.max(0, b.t / .42); g.save(); g.globalCompositeOperation = 'lighter';
      for (const [w, c] of [[17, 'rgba(255,60,20,.28)'], [8, 'rgba(255,120,40,.7)'], [3, '#fff2d8']]) for (const e of b.from) { g.strokeStyle = c; g.lineWidth = w * k; g.beginPath(); g.moveTo(e.x, e.y); g.lineTo(b.to.x, b.to.y); g.stroke(); }
      const q = g.createRadialGradient(b.to.x, b.to.y, 0, b.to.x, b.to.y, 60 * k + 1); q.addColorStop(0, '#fff2d8'); q.addColorStop(.3, 'rgba(255,110,30,.8)'); q.addColorStop(1, 'rgba(255,60,20,0)');
      g.fillStyle = q; g.beginPath(); g.arc(b.to.x, b.to.y, 60 * k + 1, 0, 7); g.fill(); g.restore();
    }
    const alive = p => p.t > 0;
    shards = shards.filter(alive); dust = dust.filter(alive); beams = beams.filter(alive); cracks = cracks.filter(alive); holes = holes.filter(alive);
    if (busy()) raf = requestAnimationFrame(frame);
    else { raf = 0; g.clearRect(0, 0, W, H); fire.clearRect(0, 0, W, H); cells.fill(0); }
  }

  CA.fx = {
    init(root) {
      fireC = root.querySelector('#fire'); fxC = root.querySelector('#fx'); fire = fireC.getContext('2d'); g = fxC.getContext('2d');
      resize(); addEventListener('resize', resize);
    },
    resize, toss, slice, crumble, shatter, crackAt, puff, beam, hole, calm,
    fire(v) { heatGoal = v; if (v) wake(); },
    clear() { shards = []; dust = []; beams = []; cracks = []; holes = []; heatGoal = heat = 0; wake(); }
  };
})();
