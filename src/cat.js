// Маэстро Гато: рыжий, печальный и очень опасный.
(() => {
  const CA = (globalThis.CA ??= {});
  const CW = 86, CH = 168;
  // Глаза на снимке, в точках показа: отсюда бьют лучи.
  const EYES = [25.3, 55.3], EYE_Y = 47.8;
  const LINES = {
    idle: ['я тут просто греюсь.', 'конь ходит странно. я тоже.', 'часы тикают. это не я.', 'если что, я был против.', 'у нас всё под контролем. почти.', 'доска тёплая. лягу здесь.', 'я не давлю. я сижу рядом.', 'пешки — это закуска?'],
    kill: ['минус один.', 'он сам упал.', 'пахнет палёным деревом.', 'я только посмотрел на него.', 'красиво разлетелось.'],
    loss: ['это была моя любимая.', 'мы её запомним.', 'так и было задумано. да?', 'я отвернусь.'],
    big: ['ОГО. ещё!', 'вот это бабах.', 'нас теперь много. терпи.'],
    fire: ['кто включил пожар?', 'тепло. даже слишком.', 'быстрее. усы дымятся.', 'красный провод. или синий.'],
    win: ['мы спасли мир. где рыба?', 'я всё сделал сам.', 'апокалипсис отменяется.'],
    lose: ['ну, зато тепло.', 'мир всё равно был так себе.', 'ещё одну?'],
    drag: ['поставь где росло.', 'я не фигура.', 'меня нельзя рокировать.'],
    hole: ['тут сквозняк.', 'я нашёл выход. он чёрный.'],
    ninja: ['я тоже так умею.', 'фрукты? нет. фигуры.', 'вжух.'],
    cursor: ['стой. стрелка.', 'это моя мышь.', 'не дёргайся.'],
    clones: ['нас стало больше.', 'который из них я?', 'теневое копирование.'],
    jump: ['прыг.', 'я кузнечик.'], gallop: ['тыгыдык.', 'мне срочно туда. и обратно.'], flip: ['сальто. десять баллов.', 'приземлился. почти.'],
    spin: ['балет — это серьёзно.', 'у меня кружится всё.'], dance: ['это мой трек.', 'лапки вверх.'], giant: ['я ферзь.', 'смотри, какой большой.'],
    disco: ['дискотека конца света.', 'включаю светомузыку.'], nap: ['ходи тише. я сплю.', 'разбудишь при мате.'], blink: ['меня тут нет.', 'телепорт по диагонали.'],
    hello: ['я маэстро Гато. я слежу.']
  };
  const pick = a => a[(Math.random() * a.length) | 0];
  let root, bubble, cats = [], raf = 0, last = 0, sayT = 0, den = null, idleT;

  function home() {
    if (den && den.until > performance.now()) return den;
    const b = CA.board.box();
    if (!b) return { x: innerWidth - CW - 30, y: innerHeight - CH - 90 };
    // Справа от доски; если места нет — в углу окна.
    const x = b.right + 46 + CW < innerWidth ? b.right + 46 : innerWidth - CW - 8;
    return { x, y: Math.min(innerHeight - CH - 60, b.top + b.height * .58) };
  }
  function make(main) {
    const e = document.createElement('div');
    e.className = 'cat'; const pic = new Image(); pic.src = CA.catPic; pic.alt = ''; pic.draggable = false; e.append(pic); root.append(e);
    const h = home(), c = { e, main, x: h.x, y: h.y, vx: 0, vy: 0, a: 0, w: 0, mode: 'perch', rest: 0 };
    e.addEventListener('pointerdown', ev => {
      ev.preventDefault(); ev.stopPropagation(); e.setPointerCapture(ev.pointerId);
      c.mode = 'drag'; c.dx = ev.clientX - c.x; c.dy = ev.clientY - c.y; c.tx = c.x; c.ty = c.y; CA.audio.meow(); if (Math.random() < .5) say('drag'); wake();
    });
    e.addEventListener('pointermove', ev => { if (c.mode === 'drag') { c.tx = ev.clientX - c.dx; c.ty = ev.clientY - c.dy; } });
    const drop = () => { if (c.mode === 'drag') { c.mode = 'free'; c.rest = 0; c.w = c.vx / 90; wake(); } };
    e.addEventListener('pointerup', drop); e.addEventListener('pointercancel', drop);
    cats.push(c); return c;
  }
  function wake() { if (!raf && cats.length) { last = performance.now(); raf = requestAnimationFrame(tick); } }
  function tick(now) {
    const dt = Math.min(.033, (now - last) / 1000); last = now; let moving = false;
    for (const c of [...cats]) {
      if (c.mode === 'drag') {
        const px = c.x, py = c.y; c.x += (c.tx - c.x) * Math.min(1, dt * 18); c.y += (c.ty - c.y) * Math.min(1, dt * 18);
        c.vx = c.vx * .7 + (c.x - px) / dt * .3; c.vy = c.vy * .7 + (c.y - py) / dt * .3;
        c.a += (Math.max(-.9, Math.min(.9, c.vx / 1300)) - c.a) * Math.min(1, dt * 9); moving = true;
      } else if (c.mode === 'free') {
        c.vy += 1700 * dt; c.x += c.vx * dt; c.y += c.vy * dt; c.a += c.w * dt;
        const R = innerWidth - CW, B = innerHeight - CH + 6;
        const hit = v => { if (Math.abs(v) > 650) { CA.audio.bonk(); if (CA.store.settings.destruction) CA.fx.crackAt(c.x + CW / 2, c.y + CH * .8, 80); } };
        if (c.x < 0 || c.x > R) { hit(c.vx); c.x = Math.max(0, Math.min(R, c.x)); c.vx *= -.55; c.w *= -.6; }
        if (c.y > B) { hit(c.vy); c.y = B; c.vy *= -.42; c.vx *= .82; c.w *= .7; if (Math.abs(c.vy) < 60) c.vy = 0; }
        if (c.y >= B - 1 && Math.abs(c.vx) < 25) c.rest += dt;
        if (c.main ? c.rest > .9 : (c.life -= dt) < 0) { if (c.main) { c.mode = 'perch'; c.a = Math.atan2(Math.sin(c.a), Math.cos(c.a)); } else { CA.fx.puff(c.x + CW / 2, c.y + CH / 2, 10, 24); c.e.remove(); cats.splice(cats.indexOf(c), 1); } }
        moving = true;
      } else if (c.mode === 'act') {
        c.t += dt; const h = home(), p = Math.min(1, c.t / c.dur), o = c.act(p, h);
        c.x = h.x + (c.off ?? 0) + (o.x ?? 0); c.y = h.y + (o.y ?? 0); c.a = o.a ?? 0; c.sx = o.sx ?? 1; c.sy = o.sy ?? 1; moving = true;
        if (p === 1) {
          c.a = 0; c.mode = 'perch'; c.sx = c.sy = 1;
          if (!c.main) { CA.fx.puff(c.x + CW / 2, c.y + CH / 2, 8, 22); c.e.remove(); cats.splice(cats.indexOf(c), 1); continue; }
        }
      } else {
        const h = home(), k = Math.min(1, dt * 5), d = Math.hypot(h.x - c.x, h.y - c.y);
        c.x += (h.x - c.x) * k; c.y += (h.y - c.y) * k; c.a += -c.a * k; c.vx = c.vy = 0;
        if (d > .5 || Math.abs(c.a) > .01) moving = true;
      }
      c.e.style.transform = `translate(${c.x.toFixed(1)}px,${c.y.toFixed(1)}px) rotate(${c.a.toFixed(3)}rad)` + (c.mode === 'act' ? ` translateY(${(CH * (1 - c.sy) / 2).toFixed(1)}px) scale(${c.sx.toFixed(3)},${c.sy.toFixed(3)})` : '');
    }
    const m = main(); if (m) place(m);
    raf = moving && cats.length ? requestAnimationFrame(tick) : 0;
  }
  const main = () => cats.find(c => c.main);
  function place(m) {
    const w = bubble.offsetWidth || 180;
    bubble.style.transform = `translate(${Math.max(6, Math.min(innerWidth - w - 6, m.x + CW / 2 - w / 2))}px,${Math.max(6, m.y - bubble.offsetHeight - 12 - (m.mode === 'act' ? CH * Math.max(0, m.sy - 1) : 0))}px)`;
  }
  function say(kind) {
    const m = main(); if (!m || !LINES[kind]) return;
    bubble.textContent = pick(LINES[kind]); bubble.classList.add('show'); place(m);
    clearTimeout(sayT); sayT = setTimeout(() => bubble.classList.remove('show'), 3400);
  }
  function eyes(c) {
    const cx = c.x + CW / 2, cy = c.y + CH / 2, s = Math.sin(c.a), k = Math.cos(c.a);
    return EYES.map(ex => { const ox = ex - CW / 2, oy = EYE_Y - CH / 2; return { x: cx + ox * k - oy * s, y: cy + ox * s + oy * k }; });
  }
  // Взятая фигура подпрыгивает, летит к коту и вылетает за пределы доски: там её встречают лучи.
  let flyers = [], fraf = 0, flast = 0;
  // ——— Выходки: каждые пять секунд маэстро чем-нибудь да занят ———
  const TAU = Math.PI * 2, up = p => Math.sin(Math.PI * p);
  // Кривая получает долю времени 0…1 и возвращает сдвиг, поворот и растяжение; в 0 и 1 всё на месте.
  const MOVES = {
    jump: [2.1, p => { const h = Math.abs(Math.sin(p * 3 * Math.PI)), q = h < .25 ? (.25 - h) * up(p) : 0; return { y: -150 * h, sx: 1 + q * 1.3, sy: 1 - q * 1.5 }; }],
    gallop: [2.6, (p, h) => { const room = Math.min(300, innerWidth - h.x - CW - 12), d = room > 80 ? room : -Math.min(300, h.x - 12); return { x: d * up(p), y: -34 * Math.abs(Math.sin(p * 7 * Math.PI)), a: .2 * Math.cos(p * Math.PI) * Math.sign(d) * up(Math.min(1, p * 2) / 2) * up(p) ** .3 }; }],
    flip: [1.2, p => ({ y: -210 * up(p), a: TAU * p })],
    spin: [2, p => ({ y: -26 * up(p), sx: Math.cos(TAU * 5 * p * p * (3 - 2 * p)) })],
    dance: [2.8, p => ({ x: 20 * Math.sin(p * 4 * TAU) * up(p), y: -22 * Math.abs(Math.sin(p * 8 * Math.PI)), a: .3 * Math.sin(p * 4 * TAU) * up(p) ** .5 })],
    giant: [2.2, p => { const k = 1 + .75 * Math.min(1, up(p) * 1.6); return { sx: k, sy: k }; }],
    disco: [2.8, p => ({ y: -110 * Math.min(1, up(p) * 1.8) + 8 * Math.sin(p * 6 * TAU) * up(p), a: .1 * Math.sin(p * 3 * TAU) * up(p) })],
    nap: [3.6, p => { const k = Math.min(1, up(p) * 4); return { y: 42 * k, a: -1.5 * k, sy: 1 + .035 * Math.sin(p * 4 * TAU) * k }; }],
    blink: [2.4, (p, h) => { const away = p > .22 && p < .78, e = Math.min(Math.abs(p - .22), Math.abs(p - .78)) / .1; return { x: away ? (innerWidth - h.x - CW > 170 ? 150 : -150) : 0, y: away ? -170 : 0, sx: Math.min(1, e), sy: Math.min(1, e) }; }]
  };
  const START = {
    flip: () => CA.audio.swish(.6), jump: () => CA.audio.bonk(), spin: () => CA.audio.swish(.4), giant: () => CA.audio.meow(), nap: () => CA.audio.purr(),
    blink: c => { for (const at of [.22, .78]) later(at * 2400, () => { CA.fx.puff(c.x + CW / 2, c.y + CH / 2, 9, 20); CA.audio.swish(.5); }); },
    disco: () => { for (let i = 0; i < 9; i++) later(400 + i * 220, () => { const m = main(), a = i * .7 - 1.2, x = m.x + CW / 2, y = m.y + 50; CA.fx.beam(eyes(m), { x: x + Math.cos(a) * 420, y: y + Math.sin(a) * 420 }); CA.audio.zap(); }); }
  };
  const later = (ms, f) => setTimeout(() => { if (main() && CA.store.settings.on) f(); }, ms);
  function perform(c, name) { c.mode = 'act'; c.act = MOVES[name][1]; c.dur = MOVES[name][0]; c.t = 0; START[name]?.(c); wake(); }
  let mouse = null, bag = [];
  const SPECIAL = {
    // Фигуры взлетают сбоку от доски, чтобы не закрывать партию.
    ninja() {
      const b = CA.board.box(), H = innerHeight, l = b && innerWidth - b.right > 300 ? b.right + 150 : 60, r = innerWidth - 50, n = CA.store.settings.lite ? 3 : 6;
      const foe = CA.board.mine() === 'w' ? 'b' : 'w';
      for (let i = 0; i < n; i++) later(i * 150, () => {
        const x = l + (r - l) * (i * 2.6 % n + .5) / n, o = CA.fx.toss(CA.skins.svg(pick([...'pnbrq']), { f: pick(['cherry', 'swamp', 'hive', 'aurora', 'zebra']), wear: 0, seed: 7 + i }, foe), x, H + 30, Math.random() * 60 - 30, -Math.sqrt(1800 * H * (.45 + Math.random() * .25)), 64);
        later(760, () => { CA.fx.beam(eyes(main()), { x: o.x, y: o.y }); CA.audio.zap(); CA.fx.slice(o); });
      });
    },
    cursor() {
      for (let i = 0; i < 5; i++) later(i * 330, () => {
        if (!mouse) return; const x = mouse.x + Math.random() * 16 - 8, y = mouse.y + Math.random() * 16 - 8;
        CA.fx.beam(eyes(main()), { x, y }); CA.audio.zap(); CA.fx.puff(x, y, 4, 8);
      });
    },
    clones() {
      const h = home(), n = CA.store.settings.lite ? 1 : 4, name = pick(['dance', 'jump', 'flip']); let placed = 0;
      for (const k of [1, 2, 3, 4, -1, -2]) {
        const x = h.x + k * (CW + 6); if (placed === n || x < 4 || x + CW > innerWidth - 4) continue;
        const c = make(false); c.e.classList.add('clone'); c.off = k * (CW + 6); placed++; perform(c, name); CA.fx.puff(x + CW / 2, h.y + CH / 2, 6, 18);
      }
      perform(main(), name); CA.audio.meow();
    }
  };
  const NAMES = [...Object.keys(SPECIAL), ...Object.keys(MOVES)];
  function antic(name) {
    const m = main(); if (!m || m.mode !== 'perch') return false;
    if (!NAMES.includes(name)) {
      if (!bag.length) bag = NAMES.map(n => [Math.random(), n]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
      name = bag.pop(); if (name === 'cursor' && !mouse) name = 'jump';
    }
    SPECIAL[name] ? SPECIAL[name]() : perform(m, name);
    if (Math.random() < .5) say(name);
    CA.cat.lastAntic = name; return true;
  }
  function bored() {
    const s = CA.store.settings;
    if (s.on && s.cat && s.antics && !document.hidden && !CA.fx.calm.matches && !CA.games.open && !CA.chest.open && !(den && den.until > performance.now())) antic();
  }
  function launch(rect, url, onExit) {
    const e = document.createElement('div'); e.className = 'flyer';
    const im = new Image(); im.src = url; im.alt = ''; e.append(im); root.append(e);
    const s = rect.w;
    flyers.push({ e, s, x: rect.x + s / 2, y: rect.y + s / 2, vx: 0, vy: -560, t: 0, onExit, url });
    if (!fraf) { flast = performance.now(); fraf = requestAnimationFrame(flyTick); }
  }
  function flyTick(now) {
    const dt = Math.min(.033, (now - flast) / 1000); flast = now;
    const m = main(), box = CA.board.box();
    const tx = m ? m.x + CW / 2 : innerWidth - 60, ty = m ? m.y + 56 : innerHeight - 90;
    for (const f of flyers) {
      f.t += dt;
      if (f.t < .26) { f.vy += 1500 * dt; f.x += f.vx * dt; f.y += f.vy * dt; }
      else {
        const dx = tx - f.x, dy = ty - f.y, d = Math.hypot(dx, dy) || 1, sp = Math.min(1150, 320 + f.t * 900), k = Math.min(1, dt * 7);
        f.vx += (dx / d * sp - f.vx) * k; f.vy += (dy / d * sp - f.vy) * k; f.x += f.vx * dt; f.y += f.vy * dt;
      }
      f.e.style.transform = `translate(${(f.x - f.s / 2).toFixed(1)}px,${(f.y - f.s / 2).toFixed(1)}px)`;
      f.e.style.width = f.e.style.height = f.s + 'px';
      // Выход за границу доски — момент выстрела. Если доски нет, смотрим на край окна.
      const out = box ? (f.x < box.left || f.x > box.right || f.y < box.top || f.y > box.bottom) : (f.y < 0);
      if (out || f.t > 2.6) { f.dead = true; f.e.remove(); f.onExit(f.x, f.y); }
    }
    flyers = flyers.filter(f => !f.dead);
    fraf = flyers.length ? requestAnimationFrame(flyTick) : 0;
  }
  CA.cat = {
    launch, antic,
    init(r) {
      root = r.querySelector('#cats'); bubble = r.querySelector('#bubble');
      addEventListener('resize', wake); addEventListener('scroll', wake, { passive: true });
      addEventListener('pointermove', e => { mouse = e.pointerType === 'touch' ? null : { x: e.clientX, y: e.clientY }; }, { passive: true, capture: true });
      document.documentElement.addEventListener('pointerleave', () => { mouse = null; });
      setInterval(bored, 5000);
      idleT = setInterval(() => { if (!document.hidden && main()?.mode === 'perch' && Math.random() < .5) { say('idle'); if (CA.store.settings.music && Math.random() < .6) CA.audio.purr(); } }, 26000);
    },
    show(v) { if (v && !main()) { make(true); wake(); setTimeout(() => say('hello'), 500); } else if (!v) { cats.forEach(c => c.e.remove()); cats = []; bubble.classList.remove('show'); } },
    say, wake,
    laser(x, y) { let any = false; for (const c of cats) { CA.fx.beam(eyes(c), { x, y }); any = true; } if (any) CA.audio.laser(); return any; },
    horde(n) { if (!main()) return; for (let i = 0; i < n && cats.length < (CA.store.settings.lite ? 3 : 7); i++) { const c = make(false); const h = home(); c.mode = 'free'; c.life = 7 + Math.random() * 3; c.x = Math.min(innerWidth - CW, h.x + Math.random() * 160); c.y = -CH - i * 90; c.vx = Math.random() * 300 - 150; c.w = Math.random() * 8 - 4; } wake(); },
    den(x, y, ms) { const m = main(); if (!m) return; den = { x: x - CW / 2, y: y - CH / 2, until: performance.now() + ms }; if (m.mode === 'perch') { m.x = den.x; m.y = den.y; } wake(); setTimeout(wake, ms + 50); say('hole'); },
    jolt() { const m = main(); if (m && m.mode === 'perch') { m.mode = 'free'; m.rest = 0; m.vy = -620; m.vx = Math.random() * 260 - 130; m.w = Math.random() * 10 - 5; wake(); } }
  };
})();
