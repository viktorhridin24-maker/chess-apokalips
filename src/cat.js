// Кот Копоть: сажа, один подпалённый ус и скверный характер.
(() => {
  const CA = (globalThis.CA ??= {});
  const CW = 104, CH = 128;
  const SVG = `<svg viewBox="0 0 104 128" width="104" height="128">
    <path d="M84 104c16 2 20-16 10-24-4-3-9 1-6 5 4 6 1 10-8 8z" fill="#2a2523" stroke="#0d0b0a" stroke-width="2.500"/>
    <path d="M30 62C20 78 18 100 22 118h60c4-18 2-40-8-56z" fill="#332d2a" stroke="#0d0b0a" stroke-width="2.500"/>
    <path d="M40 82c-4 12-4 24-2 35h28c2-11 2-23-2-35z" fill="#5a504a"/>
    <path d="M16 38L12 7l22 14c11-4 25-4 36 0L85 4l1 14-7 3 8 5c3 14 0 30-10 38-14 10-36 10-49 0C17 57 14 48 16 38z" fill="#332d2a" stroke="#0d0b0a" stroke-width="2.500" stroke-linejoin="round"/>
    <path d="M18 15l10 9-9 9zM80 14l-9 10 6 2z" fill="#c4553a"/>
    <path d="M85 4l1 14-7 3" fill="none" stroke="#ff7a2a" stroke-width="2" stroke-linecap="round"/>
    <g class="eyes"><ellipse cx="36" cy="41" rx="11" ry="12" fill="#ffd23c" stroke="#0d0b0a" stroke-width="2"/><ellipse cx="67" cy="41" rx="11" ry="12" fill="#ffd23c" stroke="#0d0b0a" stroke-width="2"/>
      <g class="pupils" fill="#0d0b0a"><ellipse cx="36" cy="41" rx="4" ry="7"/><ellipse cx="67" cy="41" rx="4" ry="7"/></g></g>
    <path d="M48 53h7l-3.500 4zM51.500 57c0 5-7 6-9 2M51.500 57c0 5 7 6 9 2" fill="#c4553a" stroke="#0d0b0a" stroke-width="1.600" stroke-linecap="round"/>
    <path d="M30 54L10 50M30 58L10 60M73 54l20-4M73 58l9 3 3-3 5 5" fill="none" stroke="#cfc6b6" stroke-width="1.300"/>
    <ellipse cx="35" cy="118" rx="13" ry="8" fill="#5a504a" stroke="#0d0b0a" stroke-width="2.500"/><ellipse cx="69" cy="118" rx="13" ry="8" fill="#5a504a" stroke="#0d0b0a" stroke-width="2.500"/></svg>`;
  const LINES = {
    idle: ['я тут просто греюсь.', 'конь ходит странно. я тоже.', 'часы тикают. это не я.', 'если что, я был против.', 'у нас всё под контролем. почти.', 'доска тёплая. лягу здесь.', 'я не давлю. я сижу рядом.', 'пешки — это закуска?'],
    kill: ['минус один.', 'он сам упал.', 'пахнет палёным деревом.', 'я только посмотрел на него.', 'красиво разлетелось.'],
    loss: ['это была моя любимая.', 'мы её запомним.', 'так и было задумано. да?', 'я отвернусь.'],
    big: ['ОГО. ещё!', 'вот это бабах.', 'нас теперь много. терпи.'],
    fire: ['кто включил пожар?', 'тепло. даже слишком.', 'быстрее. хвост дымится.', 'красный провод. или синий.'],
    win: ['мы спасли мир. где рыба?', 'я всё сделал сам.', 'апокалипсис отменяется.'],
    lose: ['ну, зато тепло.', 'мир всё равно был так себе.', 'ещё одну?'],
    drag: ['поставь где росло.', 'я не фигура.', 'меня нельзя рокировать.'],
    hole: ['тут сквозняк.', 'я нашёл выход. он чёрный.'],
    hello: ['я Копоть. я слежу.']
  };
  const pick = a => a[(Math.random() * a.length) | 0];
  let root, bubble, cats = [], raf = 0, last = 0, sayT = 0, den = null, mouse = { x: 0, y: 0 }, idleT;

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
    e.className = 'cat'; e.innerHTML = SVG; root.append(e);
    const h = home(), c = { e, main, x: h.x, y: h.y, vx: 0, vy: 0, a: 0, w: 0, mode: 'perch', rest: 0, pupils: e.querySelector('.pupils') };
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
    return [-16, 15].map(ox => { const oy = 41 - CH / 2; return { x: cx + ox * k - oy * s, y: cy + ox * s + oy * k }; });
  }
  CA.cat = {
    init(r) {
      root = r.querySelector('#cats'); bubble = r.querySelector('#bubble');
      addEventListener('pointermove', e => { mouse = { x: e.clientX, y: e.clientY }; for (const c of cats) { const a = Math.atan2(mouse.y - c.y - 41, mouse.x - c.x - CW / 2) - c.a; c.pupils.setAttribute('transform', `translate(${(Math.cos(a) * 5).toFixed(1)} ${(Math.sin(a) * 4).toFixed(1)})`); } }, { passive: true });
      addEventListener('resize', wake); addEventListener('scroll', wake, { passive: true });
      idleT = setInterval(() => { if (!document.hidden && main()?.mode === 'perch' && Math.random() < .5) say('idle'); }, 26000);
    },
    show(v) { if (v && !main()) { make(true); wake(); setTimeout(() => say('hello'), 500); } else if (!v) { cats.forEach(c => c.e.remove()); cats = []; bubble.classList.remove('show'); } },
    say, wake,
    laser(x, y) { let any = false; for (const c of cats) { CA.fx.beam(eyes(c), { x, y }); any = true; } if (any) CA.audio.laser(); return any; },
    horde(n) { if (!main()) return; for (let i = 0; i < n && cats.length < (CA.store.settings.lite ? 3 : 7); i++) { const c = make(false); const h = home(); c.mode = 'free'; c.life = 7 + Math.random() * 3; c.x = Math.min(innerWidth - CW, h.x + Math.random() * 160); c.y = -CH - i * 90; c.vx = Math.random() * 300 - 150; c.w = Math.random() * 8 - 4; } wake(); },
    den(x, y, ms) { const m = main(); if (!m) return; den = { x: x - CW / 2, y: y - CH / 2, until: performance.now() + ms }; if (m.mode === 'perch') { m.x = den.x; m.y = den.y; } wake(); setTimeout(wake, ms + 50); say('hole'); },
    jolt() { const m = main(); if (m && m.mode === 'perch') { m.mode = 'free'; m.rest = 0; m.vy = -620; m.vx = Math.random() * 260 - 130; m.w = Math.random() * 10 - 5; wake(); } }
  };
})();
