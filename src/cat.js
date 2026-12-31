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
      } else {
        const h = home(), k = Math.min(1, dt * 5), d = Math.hypot(h.x - c.x, h.y - c.y);
        c.x += (h.x - c.x) * k; c.y += (h.y - c.y) * k; c.a += -c.a * k; c.vx = c.vy = 0;
        if (d > .5 || Math.abs(c.a) > .01) moving = true;
      }
      c.e.style.transform = `translate(${c.x.toFixed(1)}px,${c.y.toFixed(1)}px) rotate(${c.a.toFixed(3)}rad)`;
    }
    const m = main(); if (m) place(m);
    raf = moving && cats.length ? requestAnimationFrame(tick) : 0;
  }
  const main = () => cats.find(c => c.main);
  function place(m) {
    const w = bubble.offsetWidth || 180;
    bubble.style.transform = `translate(${Math.max(6, Math.min(innerWidth - w - 6, m.x + CW / 2 - w / 2))}px,${Math.max(6, m.y - bubble.offsetHeight - 12)}px)`;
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
  // Фигура подпрыгивает, летит к коту и вылетает за пределы доски: там её встречают лучи.
  let flyers = [], fraf = 0, flast = 0;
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
    launch,
    init(r) {
      root = r.querySelector('#cats'); bubble = r.querySelector('#bubble');
      addEventListener('resize', wake); addEventListener('scroll', wake, { passive: true });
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
