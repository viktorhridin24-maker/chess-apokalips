// Рояль, надписи, лента побед, адская машинка с обратным отсчётом и вердикт.
(() => {
  const CA = (globalThis.CA ??= {});
  const D = ['01110100011000110001100011000101110', '00100011000010000100001000010001110', '01110100010000100110010001000011111', '11110000010000101110000010000111110', '00010001100101010010111110001000010', '11111100001111000001000011000101110', '01110100001000011110100011000101110', '11111000010001000100010000100001000', '01110100011000101110100011000101110', '01110100011000101111000010000101110'];
  let root, piano, count, bomb, feed, verdict, lastN = null;

  // ——— рояль ———
  const isBlack = m => [1, 3, 6, 8, 10].includes(m % 12);
  const KEYS = {}; ['KeyZ','KeyS','KeyX','KeyD','KeyC','KeyV','KeyG','KeyB','KeyH','KeyN','KeyJ','KeyM'].forEach((k, i) => KEYS[k] = 48 + i);
  ['KeyQ','Digit2','KeyW','Digit3','KeyE','KeyR','Digit5','KeyT','Digit6','KeyY','Digit7','KeyU','KeyI','Digit9','KeyO','Digit0','KeyP'].forEach((k, i) => KEYS[k] = 60 + i);
  const LABEL = Object.fromEntries(Object.entries(KEYS).map(([k, m]) => [m, k.replace(/Key|Digit/, '')]));
  function buildPiano() {
    const keys = piano.querySelector('.keys'); let w = 0; const total = 42;
    for (let m = 36; m <= 107; m++) { const b = document.createElement('b'); b.dataset.m = m; if (isBlack(m)) { b.className = 'bk'; b.style.left = `calc(${w / total * 100}% - 1%)`; } else { b.style.left = w / total * 100 + '%'; b.textContent = LABEL[m] ?? ''; w++; } keys.append(b); }
    const press = m => { const b = keys.querySelector(`[data-m="${m}"]`); if (!b) return; CA.audio.note(m); b.classList.add('on'); setTimeout(() => b.classList.remove('on'), 160); };
    let held = false;
    keys.addEventListener('pointerdown', e => { held = true; if (e.target.dataset.m) press(+e.target.dataset.m); });
    keys.addEventListener('pointerover', e => { if (held && e.target.dataset.m) press(+e.target.dataset.m); });
    addEventListener('pointerup', () => held = false);
    piano.querySelector('.x').onclick = () => toggle(false);
    drag(piano.querySelector('.bar'), piano);
    addEventListener('keydown', e => {
      if (!piano.classList.contains('show') || e.ctrlKey || e.metaKey || e.altKey || typing(e)) return;
      if (e.key === 'Escape') return toggle(false);
      const m = KEYS[e.code]; if (m == null) return;
      e.preventDefault(); e.stopImmediatePropagation(); if (!e.repeat) press(m);
    }, true);
  }
  const typing = e => { const t = e.composedPath()[0]; return t?.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t?.tagName); };
  const toggle = v => piano.classList.toggle('show', v);
  function drag(handle, node) {
    let s = null, x = 0, y = 0;
    handle.addEventListener('pointerdown', e => { if (e.target.closest('button')) return; s = [e.clientX - x, e.clientY - y]; handle.setPointerCapture(e.pointerId); });
    handle.addEventListener('pointermove', e => { if (s) { x = e.clientX - s[0]; y = e.clientY - s[1]; node.style.translate = `${x}px ${y}px`; } });
    handle.addEventListener('pointerup', () => s = null); handle.addEventListener('pointercancel', () => s = null);
  }

  // ——— надписи ———
  function note() {
    const n = document.createElement('div'); n.className = 'note';
    const t = document.createElement('span'); t.contentEditable = 'true'; t.spellcheck = false;
    const x = document.createElement('button'); x.textContent = '×'; x.setAttribute('aria-label', 'Убрать надпись'); x.onclick = () => n.remove();
    const h = document.createElement('i'); h.title = 'Перетащить'; n.append(h, t, x); drag(h, n);
    t.addEventListener('keydown', e => { if (e.key === 'Escape' || (e.key === 'Enter' && !e.shiftKey)) { e.preventDefault(); t.blur(); } });
    t.addEventListener('blur', () => { if (!t.textContent.trim()) n.remove(); });
    t.addEventListener('paste', e => { e.preventDefault(); document.execCommand('insertText', false, e.clipboardData.getData('text/plain')); });
    root.querySelector('#notes').append(n); t.focus();
  }

  // ——— лента ———
  function kill(d) {
    const { NAMES, svg, title } = CA.skins, S = CA.store;
    const row = document.createElement('div'); row.className = 'kill ' + (d.byMe ? 'me' : 'foe');
    const who = document.createElement('b'); who.textContent = CA.board.name(d.byMe);
    const im = (code, my) => { const i = document.createElement('img'); i.src = svg(code[1], my && S.settings.skins ? S.skinFor(code[1]) : null, code[0]); i.alt = NAMES[code[1]]; return i; };
    const sw = document.createElement('span'); sw.className = 'sw'; sw.textContent = '⚔';
    const what = document.createElement('em'); what.textContent = title(d.code[1], !d.byMe && S.settings.skins ? S.skinFor(d.code[1]) : null);
    row.append(who, im(d.by, d.byMe), sw, im(d.code, !d.byMe), what); feed.prepend(row);
    while (feed.children.length > 5) feed.lastChild.remove();
    setTimeout(() => row.classList.add('bye'), 6500); setTimeout(() => row.remove(), 7000);
  }

  // ——— отсчёт ———
  function digits(sec) {
    const n = Math.max(0, Math.floor(sec)); if (n === lastN) return; lastN = n;
    const g = count.getContext('2d'), s = String(n), px = 21; count.width = s.length * 6 * px + px; count.height = 9 * px;
    for (const [c, o] of [['#4a0508', px * .8], ['#ff5a1f', px * .3], ['#fff8ec', 0]]) { g.fillStyle = c; [...s].forEach((ch, k) => [...D[+ch]].forEach((b, i) => { if (b === '1') g.fillRect((k * 6 + i % 5) * px + o, ((i / 5) | 0) * px + o, px, px); })); }
    count.setAttribute('aria-label', n + ' секунд');
  }
  function placeDoom() {
    const b = CA.board.box(), x = b && b.right + 250 < innerWidth ? b.right + 24 : innerWidth - 190, top = b ? Math.max(8, b.top) : 60;
    count.style.left = x + 'px'; count.style.top = top + 'px'; bomb.style.left = x + 'px'; bomb.style.top = Math.min(innerHeight - 170, b ? b.bottom - 130 : innerHeight - 180) + 'px';
  }
  let bT = 0, secs = 99, armed = false;
  function pulse() { if (!armed) return; CA.audio.beep(); bomb.classList.add('lit'); setTimeout(() => bomb.classList.remove('lit'), 90); bT = setTimeout(pulse, Math.max(160, secs * 75)); }
  const doom = {
    get on() { return armed; },
    set(sec) { secs = sec; if (!armed) { armed = true; lastN = null; root.classList.add('doom'); placeDoom(); CA.audio.startLoop(); pulse(); } digits(sec); },
    off() { armed = false; clearTimeout(bT); root.classList.remove('doom'); CA.audio.stopLoop(); }
  };

  function judge(kind, mate) {
    const T = {
      win: ['Спецназ победил', mate ? 'Король соперника рассыпался' : 'Соперник повержен'],
      loss: ['Террористы победили', mate ? 'Ваш король рассыпался' : 'Апокалипсис состоялся'],
      draw: ['Ничья', 'Апокалипсис перенесён'], unknown: ['Партия окончена', 'Пепел оседает']
    }[kind];
    if (!T) return;
    const line = (tag, text) => Object.assign(document.createElement(tag), { textContent: text });
    verdict.className = 'show ' + kind; verdict.replaceChildren(line('strong', T[0]), line('span', T[1]));
    if (kind === 'win' || kind === 'loss') {
      const me = kind === 'win', side = me ? CA.board.mine() : CA.board.mine() === 'w' ? 'b' : 'w', mvp = document.createElement('div'), who = document.createElement('p'), pic = document.createElement('img');
      pic.src = CA.skins.svg('k', me && CA.store.settings.skins ? CA.store.skinFor('k') : null, side); pic.alt = '';
      who.append(line('small', mate ? 'Лучший игрок: поставил мат' : 'Лучший игрок партии'), line('b', CA.board.name(me))); mvp.className = 'mvp'; mvp.append(pic, who); verdict.append(mvp);
    }
    clearTimeout(judge.t); judge.t = setTimeout(() => verdict.className = '', 5000);
  }

  CA.toys = {
    init(r) { root = r; piano = r.querySelector('#piano'); count = r.querySelector('#count'); bomb = r.querySelector('#bomb'); feed = r.querySelector('#feed'); verdict = r.querySelector('#verdict'); buildPiano(); addEventListener('resize', placeDoom); },
    piano: () => toggle(), note, kill, doom, judge, typing
  };
})();
