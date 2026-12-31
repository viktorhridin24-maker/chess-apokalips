// Забавы после победы: битва с ферзём, полиглот, макияж пешки и Figure Ninja.
(() => {
  const CA = (globalThis.CA ??= {});
  const R = (a, b) => a + Math.random() * (b - a);
  const pick = a => a[(Math.random() * a.length) | 0];
  const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
  const img = (type, item, side = 'b') => { const i = el('img'); i.src = CA.skins.svg(type, item, side); i.alt = ''; return i; };

  let box, reward = false, stop = null, keys = null, open = false;
  function clean() { stop?.(); stop = keys = null; box.replaceChildren(); }
  function close() { if (!open) return; clean(); open = false; reward = false; box.classList.remove('show'); }
  function leave() { const r = reward; close(); if (r && CA.store.settings.chests && CA.store.chests) CA.chest.show(true); }
  const button = (cls, text, fn) => { const b = el('button', cls, text); b.onclick = fn; return b; };
  function row(...b) { const r = el('div', 'row'); r.append(...b); return r; }

  function hub(withReward = false) {
    if (CA.chest.open) return;
    if (open) clean();
    open = true; reward = withReward; box.classList.add('show');
    const list = el('div', 'picks');
    for (const [fn, title, text, pic] of [
      [boss, 'Битва с ферзём', 'Уворачивайтесь и стреляйте', img('q', { f: 'doom', wear: 0, seed: 5 })],
      [polyglot, 'Полиглот 2.0', 'Пять слов, пять языков', img('n', CA.store.skinFor('n'))],
      [makeup, 'Макияж пешки', 'Накрасьте и выпустите на доску', img('p', CA.store.skinFor('p'))],
      [ninja, 'Figure Ninja', 'Режьте чужих, берегите своих', img('r', CA.store.skinFor('r'))]
    ]) { const b = button('pick', '', fn); b.append(pic, el('strong', '', title), el('span', '', text)); list.append(b); }
    box.append(el('h2', '', 'Мир спасён. Во что сыграем?'), el('p', 'sub', reward && CA.store.settings.chests ? 'За победу в забаве — ещё один сундук.' : 'Тренировка: сундуки дают только после выигранной партии.'), list,
      row(button('ghost', reward && CA.store.settings.chests ? 'Сразу к сундуку' : 'Закрыть', leave)));
    list.firstChild.focus();
  }
  function done(win, title, text, again) {
    clean();
    const prize = win && reward && CA.store.settings.chests;
    if (prize) { CA.store.chests++; CA.store.save('chests'); }
    win ? CA.audio.win() : CA.audio.lose();
    const b = button('go', reward ? 'Дальше' : 'К забавам', () => reward ? leave() : hub());
    box.append(el('h2', win ? 'good' : 'bad', title), el('p', 'sub', text + (prize ? ' Получен ещё один сундук!' : '')), row(...(win ? [b] : [button('go', 'Ещё раз', again), b])));
    if (!win) b.className = 'ghost';
    box.querySelector('button').focus();
  }

  // ——— битва с ферзём ———
  function boss() {
    clean();
    const W = 520, H = 600, c = el('canvas', 'arena'), g = c.getContext('2d'), lite = CA.store.settings.lite;
    c.width = W; c.height = H; c.setAttribute('aria-label', 'Битва с ферзём');
    box.append(el('h2', 'small', 'Ферзь Апокалипсиса'), c, el('p', 'sub', 'Мышь или стрелки. Огонь сам. Ловите рыбу: кот поможет лучами.'), row(button('ghost', 'Сдаться', () => done(false, 'Вы отступили', 'Ферзь злорадствует.', boss))));
    const Q = img('q', { f: 'doom', wear: 0, seed: 5 }), P = img('p', CA.store.skinFor('p'), 'w');
    const s = { hp: 95, max: 95, life: 5, x: W / 2, y: H - 70, tx: W / 2, ty: H - 70, bx: W / 2, by: 95, t: 0, next: 1.6, inv: 0, shots: [], orbs: [], lines: [], bits: [], fish: null, fishT: 7, cat: 0, flash: 0, over: false };
    CA.games.state = s;
    const held = new Set();
    keys = (e, down) => {
      const k = { ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r', ArrowUp: 'u', KeyW: 'u', ArrowDown: 'd', KeyS: 'd' }[e.code];
      if (!k) return false; down ? held.add(k) : held.delete(k); return true;
    };
    const aim = e => { const r = c.getBoundingClientRect(); s.tx = (e.clientX - r.left) / r.width * W; s.ty = (e.clientY - r.top) / r.height * H; };
    c.addEventListener('pointermove', aim); c.addEventListener('pointerdown', e => { c.setPointerCapture(e.pointerId); aim(e); });
    const bits = (x, y, n, col) => { for (let i = 0; i < (lite ? n / 3 : n); i++) s.bits.push({ x, y, vx: R(-170, 170), vy: R(-170, 170), t: R(.2, .6), col }); };
    const hurt = () => { if (s.inv > 0) return; s.life--; s.inv = 1.5; s.flash = .15; CA.audio.boom(.6); bits(s.x, s.y, 24, '#ff5a1f'); };
    const orb = (a, v) => s.orbs.push({ x: s.bx, y: s.by + 20, vx: Math.cos(a) * v, vy: Math.sin(a) * v });
    function attack() {
      const rage = 1 - s.hp / s.max, a = Math.atan2(s.y - s.by, s.x - s.bx), kind = pick(['aim', 'ring', 'line', 'line']);
      if (kind === 'aim') { const n = rage > .55 ? 3 : 2; for (let i = -n; i <= n; i++) orb(a + i * .21, 165); }
      if (kind === 'ring') { const n = rage > .55 ? 18 : 13, o = R(0, 1); for (let i = 0; i < n; i++) orb(o + i / n * 6.283, 120); }
      if (kind === 'line') { // ферзь бьёт по вертикали, горизонтали и диагоналям
        const dirs = shuffle([0, 1, 2, 3]).slice(0, rage > .4 ? 2 : 1);
        for (const d of dirs) s.lines.push({ x: s.x, y: s.y, a: d * Math.PI / 4, t: 0 });
      }
      s.next = R(1.35, 1.9) - rage * .45;
    }
    let raf = 0, last = performance.now(), gun = 0;
    function frame(now) {
      const dt = Math.min(.034, (now - last) / 1000); last = now; s.t += dt; s.inv -= dt; s.flash -= dt; s.cat -= dt;
      if (held.size) { s.tx = s.x + ((held.has('r') ? 1 : 0) - (held.has('l') ? 1 : 0)) * 60; s.ty = s.y + ((held.has('d') ? 1 : 0) - (held.has('u') ? 1 : 0)) * 60; }
      const dx = s.tx - s.x, dy = s.ty - s.y, D = Math.hypot(dx, dy), m = Math.min(D, 430 * dt); if (D > 1) { s.x += dx / D * m; s.y += dy / D * m; }
      s.x = Math.max(20, Math.min(W - 20, s.x)); s.y = Math.max(210, Math.min(H - 26, s.y));
      s.bx = W / 2 + Math.sin(s.t * .9) * 165; s.by = 95 + Math.sin(s.t * 1.7) * 20;
      if ((gun -= dt) < 0) { gun = .15; s.shots.push({ x: s.x, y: s.y - 26 }); }
      if ((s.next -= dt) < 0) attack();
      if ((s.fishT -= dt) < 0) { s.fishT = 9; s.fish = { x: R(50, W - 50), y: -20 }; }
      for (const b of s.shots) { b.y -= 620 * dt; if (Math.hypot(b.x - s.bx, (b.y - s.by) * .8) < 46) { b.dead = true; s.hp--; bits(b.x, b.y, 3, '#c8ff3d'); } }
      for (const o of s.orbs) { o.x += o.vx * dt; o.y += o.vy * dt; if (Math.hypot(o.x - s.x, o.y - s.y) < 17) { o.dead = true; hurt(); } }
      for (const l of s.lines) { l.t += dt; if (l.t > .85 && l.t < 1.15) { if (!l.snd) { l.snd = true; CA.audio.laser(); } if (Math.abs((s.x - l.x) * Math.sin(l.a) - (s.y - l.y) * Math.cos(l.a)) < 26) hurt(); } }
      if (s.fish) { s.fish.y += 120 * dt; if (Math.hypot(s.fish.x - s.x, s.fish.y - s.y) < 34) { s.fish = null; s.cat = .7; s.hp -= 14; CA.audio.meow(); CA.audio.laser(); bits(s.bx, s.by, 36, '#ff5a1f'); } else if (s.fish.y > H + 20) s.fish = null; }
      for (const b of s.bits) { b.x += b.vx * dt; b.y += b.vy * dt; b.t -= dt; }
      s.shots = s.shots.filter(b => !b.dead && b.y > -20); s.orbs = s.orbs.filter(o => !o.dead && o.x > -20 && o.x < W + 20 && o.y > -20 && o.y < H + 20);
      s.lines = s.lines.filter(l => l.t < 1.2); s.bits = s.bits.filter(b => b.t > 0);
      draw();
      if (s.hp <= 0 || s.life <= 0) { s.over = true; const w = s.hp <= 0; CA.audio.boom(1.5); return done(w, w ? 'Ферзь повержен!' : 'Ферзь вас одолел', w ? 'Корона катится по доске.' : `У неё оставалось ${Math.ceil(s.hp / s.max * 100)}% здоровья.`, boss); }
      raf = requestAnimationFrame(frame);
    }
    function draw() {
      const q = 65; for (let y = 0; y < 10; y++) for (let x = 0; x < 8; x++) { g.fillStyle = (x + y) % 2 ? '#241c18' : '#352a23'; g.fillRect(x * q, y * q, q, q); }
      for (const l of s.lines) {
        g.save(); g.translate(l.x, l.y); g.rotate(l.a); const hot = l.t > .85;
        g.fillStyle = hot ? '#ff5a1f' : `rgba(255,90,31,${.12 + .2 * l.t})`; g.fillRect(-900, -22, 1800, 44);
        if (hot) { g.fillStyle = '#fff2d8'; g.fillRect(-900, -8, 1800, 16); } else { g.strokeStyle = '#ff5a1f'; g.setLineDash([12, 9]); g.strokeRect(-900, -22, 1800, 44); } g.restore();
      }
      if (s.cat > 0) { g.strokeStyle = `rgba(255,120,40,${s.cat})`; g.lineWidth = 9; g.beginPath(); g.moveTo(20, H); g.lineTo(s.bx, s.by); g.moveTo(52, H); g.lineTo(s.bx, s.by); g.stroke(); }
      const k = 118 + Math.sin(s.t * 6) * 4; g.drawImage(Q, s.bx - k / 2, s.by - k / 2, k, k);
      g.fillStyle = '#c8ff3d'; for (const b of s.shots) g.fillRect(b.x - 2.5, b.y - 9, 5, 18);
      for (const o of s.orbs) { g.fillStyle = '#ff5a1f'; g.beginPath(); g.arc(o.x, o.y, 10, 0, 7); g.fill(); g.fillStyle = '#ffe2a8'; g.beginPath(); g.arc(o.x, o.y, 5, 0, 7); g.fill(); }
      if (s.fish) { g.save(); g.translate(s.fish.x, s.fish.y); g.fillStyle = '#3fb6e8'; g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.ellipse(0, 0, 18, 10, 0, 0, 7); g.moveTo(15, 0); g.lineTo(29, -10); g.lineTo(29, 10); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#17130f'; g.fillRect(-11, -4, 4, 4); g.restore(); }
      if (s.inv <= 0 || (s.t * 12 | 0) % 2) g.drawImage(P, s.x - 28, s.y - 32, 56, 56);
      for (const b of s.bits) { g.globalAlpha = Math.min(1, b.t * 3); g.fillStyle = b.col; g.fillRect(b.x - 3, b.y - 3, 6, 6); } g.globalAlpha = 1;
      g.fillStyle = '#0e0b09'; g.fillRect(14, 12, W - 28, 16); g.fillStyle = '#ff5a1f'; g.fillRect(16, 14, (W - 32) * Math.max(0, s.hp / s.max), 12);
      for (let i = 0; i < 5; i++) { g.globalAlpha = i < s.life ? 1 : .2; g.drawImage(P, 12 + i * 30, H - 38, 30, 30); } g.globalAlpha = 1;
      if (s.flash > 0 && !CA.fx.calm.matches) { g.fillStyle = 'rgba(255,90,31,.25)'; g.fillRect(0, 0, W, H); }
    }
    CA.audio.startLoop();
    stop = () => { cancelAnimationFrame(raf); CA.audio.stopLoop(); };
    raf = requestAnimationFrame(frame);
  }

  // ——— Figure Ninja ———
  function ninja() {
    clean();
    const W = 760, H = 540, GOAL = 100, S = 112, VAL = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 12 }, lite = CA.store.settings.lite;
    const c = el('canvas', 'arena wide'), g = c.getContext('2d'); c.width = W; c.height = H; c.setAttribute('aria-label', 'Figure Ninja');
    const mySide = CA.board.el ? CA.board.mine() : 'w', foe = mySide === 'w' ? 'b' : 'w';
    const pic = (t, my) => img(t, my ? CA.store.skinFor(t) : null, my ? mySide : foe);
    const legend = el('div', 'legend'), tag = (cls, text, my) => { const n = el('span', cls); n.append(pic('n', my), text); return n; };
    legend.append(tag('foe', 'красный круг: режьте', false), tag('own', 'голубой круг: не троньте', true));
    box.append(el('h2', 'small', 'Figure Ninja'), legend, c, el('p', 'sub', `Зажмите кнопку мыши и рубите. Наберите ${GOAL} очков за 45 секунд.`), row(button('ghost', 'Убрать клинок', () => done(false, 'Клинок в ножнах', 'Фигуры перевели дух.', ninja))));
    // Ореол печём заранее: тень на каждом кадре старому компьютеру не по силам.
    const bank = {};
    const sprite = (t, my) => {
      const key = t + my; if (bank[key]) return bank[key];
      const im = pic(t, my), k = el('canvas'); k.width = k.height = 128; const p = k.getContext('2d');
      const bake = () => { p.clearRect(0, 0, 128, 128); p.beginPath(); p.arc(64, 64, 58, 0, 7); p.fillStyle = my ? 'rgba(63,182,232,.24)' : 'rgba(255,72,32,.26)'; p.fill(); p.lineWidth = 4; p.strokeStyle = my ? '#3fb6e8' : '#ff4820'; p.stroke(); p.drawImage(im, 14, 11, 100, 100); };
      im.onload = bake; if (im.complete) bake(); return bank[key] = k;
    };
    for (const t of 'pnbrqk') { sprite(t, true); sprite(t, false); }
    const s = { score: 0, life: 3, time: 45, things: [], halves: [], bits: [], words: [], trail: [], next: .5, flash: 0, over: false, W, H };
    CA.games.state = s;
    let blade = null, combo = 0, raf = 0, last = performance.now(), beep = 6;
    const at = e => { const r = c.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * W, y: (e.clientY - r.top) / r.height * H, t: performance.now() }; };
    const word = (x, y, text, col, big) => s.words.push({ x, y, text, col, big, t: 1 });
    function cut(o, a) {
      o.dead = true; CA.audio.swish(o.my ? .5 : 1);
      for (const side of [-1, 1]) s.halves.push({ k: o.k, x: o.x, y: o.y, a: o.a, cut: a - o.a, side, vx: o.vx * .5 - Math.sin(a) * side * 75, vy: Math.min(o.vy, 0) * .4 + Math.cos(a) * side * 75 - 70, w: o.w * .4 + side * 1.1, t: 2 });
      for (let i = 0; i < (lite ? 4 : 14); i++) s.bits.push({ x: o.x, y: o.y, vx: R(-230, 230), vy: R(-260, 120), t: R(.3, .7), col: o.my ? '#3fb6e8' : pick(['#ff5a1f', '#fffaf0', '#c8ff3d']) });
      if (o.my) { s.life--; combo = 0; s.flash = .3; CA.audio.boom(.6); word(o.x, o.y, 'Это же свой!', '#ff5a1f', true); }
      else { combo++; const v = VAL[o.type]; s.score += v; CA.audio.crack(); CA.audio.note(64 + Math.min(combo, 8) * 2); word(o.x, o.y, '+' + v, '#c8ff3d', v > 4); }
    }
    function endCombo() { if (combo >= 3) { s.score += combo; const p = s.trail.at(-1) ?? { x: W / 2, y: H / 2 }; word(p.x, p.y - 34, `Серия ×${combo}: +${combo}`, '#ffd23c', true); } combo = 0; }
    c.addEventListener('pointerdown', e => { e.preventDefault(); c.setPointerCapture(e.pointerId); combo = 0; blade = at(e); s.trail = [blade]; CA.audio.swish(.35); });
    c.addEventListener('pointermove', e => {
      if (!blade || s.over) return;
      const p = at(e), dx = p.x - blade.x, dy = p.y - blade.y, L = Math.hypot(dx, dy); if (L < 5) return;
      for (const o of s.things) { if (o.dead) continue; const u = Math.max(0, Math.min(1, ((o.x - blade.x) * dx + (o.y - blade.y) * dy) / (L * L))); if (Math.hypot(blade.x + u * dx - o.x, blade.y + u * dy - o.y) < S * .4) cut(o, Math.atan2(dy, dx)); }
      blade = p; s.trail.push(p); if (s.trail.length > 24) s.trail.shift();
    });
    for (const t of ['pointerup', 'pointercancel']) c.addEventListener(t, () => { if (blade) endCombo(); blade = null; });
    function toss() {
      const hard = 1 - s.time / 45, n = pick(hard > .5 ? [2, 3, 3, 4] : [1, 2, 2, 3]);
      for (let i = 0; i < n; i++) {
        const my = Math.random() < .24 + hard * .1, type = pick([...'ppppnnnbbbrrqk']), x = 80 + (W - 160) * ((i + R(.15, .85)) / n), up = R(H * .58, H * .88);
        s.things.push({ my, type, k: sprite(type, my), x, y: H + 50 + i * 26, vx: (W / 2 - x) * R(-.05, .2), vy: -Math.sqrt(2 * 560 * up), a: R(-.5, .5), w: R(-2.2, 2.2) });
      }
      s.next = R(1.15, 1.5) - hard * .4;
    }
    const stamp = (o, clip) => { g.save(); g.translate(o.x, o.y); g.rotate(o.a); if (clip) { g.rotate(o.cut); g.beginPath(); g.rect(-S, o.side < 0 ? -S : 0, S * 2, S); g.clip(); g.rotate(-o.cut); } g.drawImage(o.k, -S / 2, -S / 2, S, S); g.restore(); };
    function frame(now) {
      const dt = Math.min(.034, (now - last) / 1000); last = now; s.time -= dt; s.flash -= dt;
      if (s.time < beep - 1 && s.time > 0) { beep--; CA.audio.beep(); }
      if ((s.next -= dt) < 0) toss();
      for (const o of [...s.things, ...s.halves]) { o.vy += 560 * dt; o.x += o.vx * dt; o.y += o.vy * dt; o.a += o.w * dt; }
      for (const h of s.halves) h.t -= dt; for (const b of s.bits) { b.vy += 500 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.t -= dt; } for (const w of s.words) { w.t -= dt; w.y -= 42 * dt; }
      s.things = s.things.filter(o => !o.dead && !(o.vy > 0 && o.y > H + 60)); s.halves = s.halves.filter(h => h.t > 0 && h.y < H + 90); s.bits = s.bits.filter(b => b.t > 0); s.words = s.words.filter(w => w.t > 0); s.trail = s.trail.filter(p => now - p.t < 130);
      draw();
      if (s.score >= GOAL || s.life <= 0 || s.time <= 0) {
        if (blade) endCombo(); blade = null; s.over = true; const w = s.life > 0 && s.score >= GOAL;
        return done(w, w ? 'Вы — мастер клинка!' : s.life <= 0 ? 'Своих не бьют!' : 'Время вышло', w ? `Набрано очков: ${s.score}. В запасе осталось ${Math.ceil(s.time)} с.` : `Набрано очков: ${s.score} из ${GOAL}.`, ninja);
      }
      raf = requestAnimationFrame(frame);
    }
    function draw() {
      const q = 95; for (let y = 0; y < 6; y++) for (let x = 0; x < 8; x++) { g.fillStyle = (x + y) % 2 ? '#241c18' : '#30261f'; g.fillRect(x * q, y * q, q, q); }
      for (const h of s.halves) { g.globalAlpha = Math.min(1, h.t * 2); stamp(h, true); } g.globalAlpha = 1;
      for (const o of s.things) stamp(o);
      for (const b of s.bits) { g.fillStyle = b.col; g.fillRect(b.x - 3, b.y - 3, 6, 6); }
      if (s.trail.length > 1) { g.lineCap = 'round'; for (const [w, col] of [[13, 'rgba(63,182,232,.45)'], [5, '#fffaf0']]) for (let i = 1; i < s.trail.length; i++) { g.strokeStyle = col; g.lineWidth = w * i / s.trail.length; g.beginPath(); g.moveTo(s.trail[i - 1].x, s.trail[i - 1].y); g.lineTo(s.trail[i].x, s.trail[i].y); g.stroke(); } }
      g.textAlign = 'center'; for (const w of s.words) { g.globalAlpha = Math.min(1, w.t * 2); g.font = `900 ${w.big ? 30 : 23}px "Trebuchet MS",sans-serif`; g.lineWidth = 6; g.strokeStyle = '#0e0b09'; const x = Math.max(100, Math.min(W - 100, w.x)); g.strokeText(w.text, x, w.y); g.fillStyle = w.col; g.fillText(w.text, x, w.y); } g.globalAlpha = 1;
      g.fillStyle = '#0e0b09'; g.fillRect(14, 12, 260, 18); g.fillStyle = '#c8ff3d'; g.fillRect(16, 14, 256 * Math.min(1, s.score / GOAL), 14);
      g.font = '900 24px "Trebuchet MS",sans-serif'; g.textAlign = 'left'; g.fillStyle = '#fffaf0'; g.fillText(`${s.score} / ${GOAL}`, 16, 56);
      g.textAlign = 'center'; g.font = '900 36px "Trebuchet MS",sans-serif'; g.fillStyle = s.time < 6 ? '#ff5a1f' : '#fffaf0'; g.fillText(Math.max(0, Math.ceil(s.time)), W / 2, 42);
      for (let i = 0; i < 3; i++) { g.globalAlpha = i < s.life ? 1 : .18; g.drawImage(sprite('p', true), W - 52 - i * 44, 10, 40, 40); } g.globalAlpha = 1;
      if (s.flash > 0 && !CA.fx.calm.matches) { g.fillStyle = 'rgba(255,72,32,.28)'; g.fillRect(0, 0, W, H); }
    }
    CA.audio.startLoop();
    stop = () => { cancelAnimationFrame(raf); CA.audio.stopLoop(); };
    raf = requestAnimationFrame(frame);
  }

  // ——— полиглот ———
  const LANGS = [['en', 'английском'], ['uk', 'украинском'], ['bg', 'болгарском'], ['es', 'испанском'], ['fr', 'французском'], ['de', 'немецком'], ['it', 'итальянском'], ['pl', 'польском'], ['tr', 'турецком'], ['kk', 'казахском']];
  // Прочерк — слово совпадает с русским, спрашивать неинтересно.
  const WORDS = `привет|hello|привіт|здравей|hola|salut|hallo|ciao|cześć|merhaba|сәлем
спасибо|thank you|дякую|благодаря|gracias|merci|danke|grazie|dziękuję|teşekkürler|рақмет
до свидания|goodbye|до побачення|довиждане|adiós|au revoir|auf Wiedersehen|arrivederci|do widzenia|hoşça kal|сау болыңыз
я тебя люблю|I love you|я тебе кохаю|обичам те|te quiero|je t’aime|ich liebe dich|ti amo|kocham cię|seni seviyorum|мен сені сүйемін
кошка|cat|кішка|котка|gato|chat|Katze|gatto|kot|kedi|мысық
собака|dog|-|куче|perro|chien|Hund|cane|pies|köpek|ит
вода|water|-|-|agua|eau|Wasser|acqua|woda|su|су
хлеб|bread|хліб|хляб|pan|pain|Brot|pane|chleb|ekmek|нан
молоко|milk|-|мляко|leche|lait|Milch|latte|mleko|süt|сүт
яблоко|apple|яблуко|ябълка|manzana|pomme|Apfel|mela|jabłko|elma|алма
солнце|sun|сонце|слънце|sol|soleil|Sonne|sole|słońce|güneş|күн
ночь|night|ніч|нощ|noche|nuit|Nacht|notte|noc|gece|түн
друг|friend|-|приятел|amigo|ami|Freund|amico|przyjaciel|arkadaş|дос
дом|house|будинок|къща|casa|maison|Haus|casa|dom|ev|үй
книга|book|-|-|libro|livre|Buch|libro|książka|kitap|кітап
огонь|fire|вогонь|огън|fuego|feu|Feuer|fuoco|ogień|ateş|от
рыба|fish|риба|риба|pez|poisson|Fisch|pesce|ryba|balık|балық
король|king|-|крал|rey|roi|König|re|król|kral|-
шахматы|chess|шахи|шахмат|ajedrez|échecs|Schach|scacchi|szachy|satranç|-
победа|victory|перемога|-|victoria|victoire|Sieg|vittoria|zwycięstwo|zafer|жеңіс`.split('\n').map(l => l.split('|'));

  function polyglot() {
    const langs = shuffle(LANGS.map((_, i) => i)).slice(0, 5), used = new Set(); let n = 0, right = 0;
    const speak = (text, lang) => { try { if (!CA.store.settings.volume) return; const u = new SpeechSynthesisUtterance(text); u.lang = lang; u.volume = CA.store.settings.volume; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch { /* голоса может не быть */ } };
    function ask() {
      clean(); if (n === 5) return done(right >= 4, right >= 4 ? 'Вы — полиглот!' : 'Языки не покорились', `Верных ответов: ${right} из 5.${right >= 4 ? '' : ' Нужно хотя бы 4.'}`, polyglot);
      const L = langs[n], pool = WORDS.filter(w => w[L + 1] !== '-'), w = pick(pool.filter(w => !used.has(w[0]))); used.add(w[0]);
      const ans = w[L + 1], opts = shuffle([ans, ...shuffle([...new Set(pool.map(x => x[L + 1]))].filter(x => x !== ans)).slice(0, 3)]);
      const q = el('div', 'ask'); q.append(img('n', CA.store.skinFor('n')), el('h2', '', `Как будет «${w[0]}» на ${LANGS[L][1]}?`));
      const list = el('div', 'opts'), say = el('p', 'sub'); say.setAttribute('role', 'status'); say.textContent = 'Можно нажимать клавиши 1–4.';
      let locked = false;
      const answer = i => {
        if (locked || !list.children[i]) return; locked = true; n++; const ok = opts[i] === ans; if (ok) right++;
        list.children[i].classList.add(ok ? 'yes' : 'no'); list.children[opts.indexOf(ans)].classList.add('yes');
        say.textContent = ok ? pick(['Верно. Кот впечатлён.', 'Именно так!', 'Блестяще!']) : `Увы: правильно «${ans}».`; ok ? CA.audio.note(76) : CA.audio.bonk(); speak(ans, LANGS[L][0]);
        const id = setTimeout(ask, ok ? 1200 : 2300); stop = () => clearTimeout(id);
      };
      opts.forEach((o, i) => { const b = button('opt', '', () => answer(i)); b.lang = LANGS[L][0]; b.append(el('i', '', i + 1), o); list.append(b); });
      const bar = el('div', 'steps'); for (let i = 0; i < 5; i++) bar.append(el('i', i < n ? 'past' : ''));
      box.append(bar, q, list, say, row(button('ghost', 'Хватит', () => done(false, 'Урок прерван', 'Кот всё запомнил.', polyglot))));
      keys = (e, down) => { const i = '1234'.indexOf(e.key); if (i < 0 || !e.key) return false; if (down && !e.repeat) answer(i); return true; };
    }
    ask();
  }

  // ——— макияж пешки ———
  const TONES = ['#f0a7a0', '#8fc7e8', '#a5d86e', '#c3a0ee', '#e8b04a'];
  const PAINTS = ['#d3183c', '#ff6fa5', '#7a2bd0', '#1f7be0', '#12b5a0', '#f7c51e', '#17130f', '#fffaf0'];
  const STAMPS = {
    lash: ['Ресницы', (g, u) => { g.lineWidth = u * .7; g.beginPath(); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { g.moveTo(s * (2 + i) * u, 0); g.lineTo(s * (2.6 + i * 1.5) * u, (-2.6 + i * .5) * u); } g.stroke(); }],
    lips: ['Губы', (g, u) => { g.beginPath(); g.moveTo(-3.4 * u, 0); g.quadraticCurveTo(-1.5 * u, -2.4 * u, 0, -.9 * u); g.quadraticCurveTo(1.5 * u, -2.4 * u, 3.4 * u, 0); g.quadraticCurveTo(0, 3.4 * u, -3.4 * u, 0); g.fill(); }],
    star: ['Звезда', (g, u) => { g.beginPath(); for (let i = 0; i < 10; i++) { const a = i * .6283 - 1.571, r = (i % 2 ? 1.1 : 2.7) * u; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fill(); }],
    heart: ['Сердце', (g, u) => { g.beginPath(); g.moveTo(0, 2.6 * u); g.bezierCurveTo(-5 * u, -1 * u, -1.6 * u, -4 * u, 0, -1.2 * u); g.bezierCurveTo(1.6 * u, -4 * u, 5 * u, -1 * u, 0, 2.6 * u); g.fill(); }],
    mous: ['Усы', (g, u) => { g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-2 * u, -2.4 * u, -5 * u, 1 * u, -6.5 * u, -1.6 * u); g.bezierCurveTo(-6 * u, 3.4 * u, -1.5 * u, 2.6 * u, 0, 1.2 * u); g.bezierCurveTo(1.5 * u, 2.6 * u, 6 * u, 3.4 * u, 6.5 * u, -1.6 * u); g.bezierCurveTo(5 * u, 1 * u, 2 * u, -2.4 * u, 0, 0); g.fill(); }],
    bow: ['Бант', (g, u) => { g.beginPath(); g.moveTo(0, 0); g.lineTo(-5.5 * u, -3 * u); g.lineTo(-5.5 * u, 3 * u); g.closePath(); g.moveTo(0, 0); g.lineTo(5.5 * u, -3 * u); g.lineTo(5.5 * u, 3 * u); g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.arc(0, 0, 1.6 * u, 0, 7); g.fill(); g.stroke(); }]
  };
  const ORDERS = ['на свидание с конём', 'на превращение в ферзя', 'на похороны ладьи', 'на бал у чёрного короля', 'на собеседование в слоны', 'на последний вечер мира'];
  const VERDICTS = ['Кот прослезился', 'Слон сделал предложение', 'Соперник отвёл взгляд', 'Король просит контакты визажиста', 'Смело. Очень смело'];

  function makeup() {
    clean();
    // Два слоя: краска обрезается по фигуре, украшения могут торчать наружу.
    const N = 470, U = N / 47, mk = () => { const c = el('canvas'); c.width = c.height = N; return c; };
    const paint = mk(), deco = mk(), view = mk(), g = view.getContext('2d'), order = pick(ORDERS);
    view.className = 'face'; view.setAttribute('aria-label', 'Пешка для макияжа');
    let tone = TONES[0], color = PAINTS[0], tool = 'brush', size = 14, hist = [], down = null, raf = 0, strokes = 0;
    const shape = new Path2D('M29 12a6.500 6.500 0 1 1-13 0a6.500 6.500 0 1 1 13 0zM15 18.500h15l-2.500 4c.5 5.500 2.500 8.500 6 11.500v6h-22v-6c3.500-3 5.500-6 6-11.500z');
    const face = c => { c.fillStyle = '#fffaf0'; c.strokeStyle = '#17130f'; c.lineWidth = .5; for (const x of [19.8, 25.2]) { c.beginPath(); c.ellipse(x, 11.5, 1.8, 2.1, 0, 0, 7); c.fill(); c.stroke(); } c.fillStyle = '#17130f'; for (const x of [20.1, 25.5]) { c.beginPath(); c.arc(x, 11.8, .85, 0, 7); c.fill(); } c.beginPath(); c.arc(22.5, 14.2, 2.1, .4, 2.74); c.stroke(); };
    function draw() {
      raf = 0; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, N, N); g.setTransform(U, 0, 0, U, U, U);
      g.lineJoin = 'round'; g.strokeStyle = '#0d0b0a'; g.lineWidth = 3; g.stroke(shape); g.save(); g.clip(shape); g.fillStyle = tone; g.fillRect(0, 0, 45, 45); g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(27, 18, 18, 27); face(g); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(paint, 0, 0); g.restore();
      g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(deco, 0, 0);
    }
    const redraw = () => { raf ||= requestAnimationFrame(draw); };
    const at = e => { const r = view.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * N, (e.clientY - r.top) / r.height * N]; };
    const save = () => { const cp = c => { const k = mk(); k.getContext('2d').drawImage(c, 0, 0); return k; }; hist.push([cp(paint), cp(deco)]); if (hist.length > 12) hist.shift(); };
    function dab(a, b) {
      if (tool !== 'wash' && (dab.t = (dab.t || 0) + 1) % 3 === 0) CA.audio.brush();
      const p = paint.getContext('2d'); p.save(); p.lineCap = 'round'; p.lineWidth = size; p.strokeStyle = p.fillStyle = color;
      if (tool === 'wash') p.globalCompositeOperation = 'destination-out';
      if (tool === 'blush') { const q = p.createRadialGradient(...b, 0, ...b, size * 1.8); q.addColorStop(0, color + '30'); q.addColorStop(1, color + '00'); p.fillStyle = q; p.beginPath(); p.arc(...b, size * 1.8, 0, 7); p.fill(); }
      else if (tool === 'glitter') { for (let i = 0; i < 5; i++) { p.fillStyle = pick([color, '#fffaf0', '#f7c51e']); const r = R(1.5, 4); p.fillRect(b[0] + R(-size, size), b[1] + R(-size, size), r, r); } }
      else { p.beginPath(); p.moveTo(...a); p.lineTo(b[0] + .01, b[1]); p.stroke(); }
      p.restore(); redraw();
    }
    view.addEventListener('pointerdown', e => {
      e.preventDefault(); save(); strokes++; const p = at(e);
      if (STAMPS[tool]) { const d = deco.getContext('2d'); d.save(); d.translate(...p); d.fillStyle = color; d.strokeStyle = tool === 'bow' ? '#17130f' : color; d.lineWidth = 3; d.lineCap = d.lineJoin = 'round'; STAMPS[tool][1](d, U * size / 14); d.restore(); CA.audio.tick(); return redraw(); }
      view.setPointerCapture(e.pointerId); down = p; dab(p, p);
    });
    view.addEventListener('pointermove', e => { if (!down) return; const p = at(e); dab(down, p); down = p; });
    for (const t of ['pointerup', 'pointercancel']) view.addEventListener(t, () => down = null);

    const group = (label, items) => { const f = el('div', 'grp'); f.append(el('span', '', label), ...items); return f; };
    const radio = (nodes, on) => nodes.forEach(([b, v]) => { b.onclick = () => { nodes.forEach(([x]) => x.setAttribute('aria-pressed', x === b)); on(v); }; b.setAttribute('aria-pressed', b === nodes[0][0]); });
    const swatch = (c, name) => { const b = el('button', 'dot'); b.style.background = c; b.setAttribute('aria-label', name); return [b, c]; };
    const tones = TONES.map((c, i) => swatch(c, 'Оттенок ' + (i + 1))), paints = PAINTS.map((c, i) => swatch(c, 'Краска ' + (i + 1)));
    const tools = [['brush', 'Помада'], ['blush', 'Румяна'], ['glitter', 'Блёстки'], ['wash', 'Смыть'], ...Object.entries(STAMPS).map(([k, v]) => [k, v[0]])].map(([k, t]) => [el('button', 'tool', t), k]);
    radio(tones, v => { tone = v; redraw(); }); radio(paints, v => { color = v; }); radio(tools, v => { tool = v; });
    const sz = el('input'); sz.type = 'range'; sz.min = 5; sz.max = 34; sz.value = size; sz.setAttribute('aria-label', 'Размер'); sz.oninput = () => size = +sz.value;
    const undo = button('tool', 'Отменить', () => { const h = hist.pop(); if (!h) return; [paint, deco].forEach((c, i) => { const p = c.getContext('2d'); p.clearRect(0, 0, N, N); p.drawImage(h[i], 0, 0); }); strokes--; redraw(); });
    const hint = el('p', 'sub'); hint.setAttribute('role', 'status');
    const finish = async () => {
      if (strokes < 1) { hint.textContent = 'Пешка ещё не накрашена. Нанесите хоть мазок!'; return; }
      const small = (f) => { const c = el('canvas'); c.width = c.height = 188; const p = c.getContext('2d'); f(p); return c.toDataURL('image/png'); };
      const body = small(p => { p.fillStyle = tone; p.fillRect(0, 0, 188, 188); p.setTransform(4, 0, 0, 4, 4, 4); face(p); p.setTransform(1, 0, 0, 1, 0, 0); p.drawImage(paint, 0, 0, 188, 188); });
      const item = { id: 'make-' + Date.now().toString(36), t: 'p', f: 'makeup', wear: 0, seed: 1, img: body, deco: small(p => p.drawImage(deco, 0, 0, 188, 188)) };
      done(true, pick(VERDICTS), `Оценка жюри: ${10 + ((Math.random() * 3) | 0)} из 10. Пешка готова ${order}.`);
      const S = CA.store; let left = 5; // храним пять последних нарядов и надетый
      const pic = img('p', item); pic.className = 'prize'; box.insertBefore(pic, box.lastChild);
      const b = button('go', 'Выпустить на доску', async () => { S.inventory = [item, ...S.inventory].filter(i => i.f !== 'makeup' || left-- > 0); S.equipped = { ...S.equipped, p: item.id }; await S.save('inventory', 'equipped'); CA.applySkins(); reward ? leave() : hub(); });
      box.lastChild.firstChild.className = 'ghost'; box.lastChild.prepend(b); b.focus();
    };
    const side = el('div', 'kit'); side.append(group('Тон', tones.map(t => t[0])), group('Краска', paints.map(t => t[0])), group('Чем', tools.map(t => t[0])), group('Размер', [sz, undo]), hint, row(button('go', 'Готово', finish), button('ghost', 'Уйти', () => done(false, 'Пешка ушла ненакрашенной', 'Она всё понимает.', makeup))));
    const desk = el('div', 'desk'); desk.append(view, side);
    box.append(el('h2', 'small', `Пешка собирается ${order}`), desk); draw();
    stop = () => cancelAnimationFrame(raf);
  }

  CA.games = {
    init(r) {
      box = r.querySelector('#games');
      const onKey = (e, down) => {
        if (!open) return;
        if (down && e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); return leave(); }
        if (keys?.(e, down)) { e.preventDefault(); e.stopImmediatePropagation(); }
      };
      addEventListener('keydown', e => onKey(e, true), true); addEventListener('keyup', e => onKey(e, false), true);
    },
    hub, close, get open() { return open; }, state: null
  };
})();
