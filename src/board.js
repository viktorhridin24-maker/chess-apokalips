// Наблюдатель за доской. Только смотрит: ходов не делает, позицию не оценивает и никуда не передаёт.
(() => {
  const CA = (globalThis.CA ??= {});
  const START = 'wr11wn21wb31wq41wk51wb61wn71wr81' + [1,2,3,4,5,6,7,8].map(f => 'wp' + f + '2').join('') + [1,2,3,4,5,6,7,8].map(f => 'bp' + f + '7').join('') + 'br18bn28bb38bq48bk58bb68bn78br88';
  const handlers = {};
  const on = (e, f) => (handlers[e] ??= []).push(f);
  const emit = (e, d) => (handlers[e] ?? []).forEach(f => f(d));

  let el = null, mo = null, prev = null, timer = 0, retries = 0;
  let liveMoves = 0, ended = false, lastSec = null, lastMover = null, mateSeen = 0, mated = false;

  const visible = n => { const r = n?.getBoundingClientRect(); return !!r && r.width > 1 && r.height > 1; };
  const findBoard = () => [...document.querySelectorAll('wc-chess-board, chess-board')].filter(visible)
    .sort((a, b) => b.getBoundingClientRect().width - a.getBoundingClientRect().width)[0] ?? null;

  function read() {
    const map = new Map();
    for (const p of el.querySelectorAll('.piece')) {
      const code = p.className.match?.(/\b([wb][pnbrqk])\b/)?.[1], sq = p.className.match?.(/\bsquare-([1-8][1-8])\b/)?.[1];
      if (!code || !sq) continue;
      if (map.has(sq)) return null; // идёт анимация взятия
      map.set(sq, code);
    }
    return map;
  }
  const mine = () => el?.classList.contains('flipped') ? 'b' : 'w';
  const isStart = m => m.size === 32 && [...START.matchAll(/([wb][pnbrqk])(\d\d)/g)].every(([, c, s]) => m.get(s) === c);
  const count = (m, c) => [...m.values()].filter(v => v[0] === c).length;

  function rect(sq) {
    const r = el.getBoundingClientRect(), s = r.width / 8, f = +sq[0] - 1, k = +sq[1] - 1, fl = mine() === 'b';
    return { x: r.left + (fl ? 7 - f : f) * s, y: r.top + (fl ? k : 7 - k) * s, w: s, h: s };
  }

  function settle() {
    if (!el?.isConnected) return;
    const cur = read();
    if (!cur) { if (retries++ < 12) { clearTimeout(timer); timer = setTimeout(settle, 70); } return; }
    retries = 0;
    if (cur.size < 2) return;
    const old = prev; prev = cur;
    if (isStart(cur)) {
      if (!old || !isStart(old) || ended) { liveMoves = 0; ended = mated = false; mateSeen = 0; lastSec = null; emit('newgame'); }
      return;
    }
    if (!old) return;
    const changed = [...new Set([...old.keys(), ...cur.keys()])].filter(s => old.get(s) !== cur.get(s));
    if (!changed.length) return;
    // Ход меняет 2–4 клетки; премув может склеить два хода. Больше — позицию просто перелистнули.
    if (changed.length > 7 || cur.size > old.size) return;
    if (!ended) { liveMoves++; emit('step'); const to = changed.map(s => cur.get(s)).filter(Boolean); if (to.length && to.every(c => c[0] === to[0][0])) lastMover = to[0][0]; }
    emit('move');
    for (const c of 'wb') {
      let lost = count(old, c) - count(cur, c);
      if (lost < 1 || lost > 1) continue;
      let sq = changed.find(s => old.get(s)?.[0] === c && cur.get(s) && cur.get(s)[0] !== c);
      if (!sq) { // взятие на проходе: пешка пропала, а клетка пуста
        const gone = changed.filter(s => old.get(s)?.[0] === c && !cur.get(s));
        sq = gone.find(s => old.get(s)[1] === 'p') ?? gone[0];
      }
      if (sq) emit('capture', { code: old.get(sq), by: cur.get(sq) ?? (c === 'w' ? 'b' : 'w') + 'p', byMe: c !== mine(), rect: rect(sq) });
    }
  }
  const queue = () => { clearTimeout(timer); timer = setTimeout(settle, 45); };

  function parse(t) {
    const p = (t ?? '').trim().replace(',', '.').match(/^(?:(\d+):)?(\d+):(\d+(?:\.\d+)?)$/);
    return p ? (+(p[1] ?? 0)) * 3600 + +p[2] * 60 + +p[3] : null;
  }
  function myClock() {
    const direct = document.querySelector('.clock-bottom [class*="clock-time"], [id*="player-bottom"] [class*="clock-time"], .clock-bottom');
    if (visible(direct) && parse(direct.textContent) !== null) return direct;
    const r = el.getBoundingClientRect();
    return [...document.querySelectorAll('[class*="clock-time"]')].filter(n => visible(n) && parse(n.textContent) !== null)
      .find(n => n.getBoundingClientRect().top > r.top + r.height / 2) ?? null;
  }
  function name(bottom) {
    const list = [...document.querySelectorAll('[data-test-element="user-tagline-username"], [class*="user-username"], [class*="username-component"]')].filter(visible);
    const r = el.getBoundingClientRect(), mid = r.top + r.height / 2;
    const n = list.find(n => { const q = n.getBoundingClientRect(); return q.left < r.right && q.left >= r.left - 40 && (bottom ? q.top > r.bottom - 10 : q.bottom < r.top + 10) && Math.abs(q.top - mid) < r.height; });
    return n?.textContent.trim().slice(0, 18) || (bottom ? 'Вы' : 'Соперник');
  }

  function result() {
    const modal = [...document.querySelectorAll('[class*="game-over-modal"], [class*="game-over-header"]')].find(visible);
    if (!modal) return null;
    const t = modal.textContent, me = mine();
    const side = c => c === me ? 'win' : 'loss';
    // \b в JS кириллицу не знает, поэтому без границ слов.
    if (/you won|you win|вы (победили|выиграли)|ви (перемогли|виграли)|спечелихте|победихте/i.test(t)) return 'win';
    if (/you lost|вы проиграли|ви програли|загубихте/i.test(t)) return 'loss';
    if (/abort|прерван|отменена|перервано|скасовано/i.test(t)) return 'none';
    if (/white (won|wins)|белые (победили|выиграли)|білі (перемогли|виграли)|белите (победиха|спечелиха)/i.test(t)) return side('w');
    if (/black (won|wins)|ч[её]рные (победили|выиграли)|чорні (перемогли|виграли)|черните (победиха|спечелиха)/i.test(t)) return side('b');
    if (/draw|ничья|нічия|реми/i.test(t)) return 'draw';
    const res = [...document.querySelectorAll('[class*="game-result"]')].map(n => n.textContent.trim()).find(s => /^(1-0|0-1|½-½|1\/2-1\/2)$/.test(s));
    if (res) return res === '1-0' ? side('w') : res === '0-1' ? side('b') : 'draw';
    return 'unknown';
  }

  // Мат виден по решётке в записи последнего хода; окно итога приходит позже.
  function mateSign() {
    const n = [...document.querySelectorAll('[class*="move-list"] .node, [class*="move-list"] [data-ply]')].filter(visible).at(-1);
    return !!n && n.textContent.trim().endsWith('#');
  }
  const mateText = t => /checkmate|(^|[^а-яёіїґ])мат(ом)?(?![а-яёіїґ])/i.test(t);
  function mate(loser) { if (mated) return; mated = true; const sq = [...(prev ?? [])].find(([, c]) => c === loser + 'k')?.[0]; if (sq) emit('mate', { loser, sq, rect: rect(sq) }); }
  function picture(code) {
    const p = el?.querySelector('.piece.' + code), m = p && getComputedStyle(p).backgroundImage.match(/^url\("(.+)"\)$/);
    return m?.[1] ?? null;
  }

  let overSince = 0;
  function poll() {
    const b = findBoard();
    if (b !== el) {
      mo?.disconnect(); el = b; prev = null; liveMoves = 0; ended = mated = false; mateSeen = 0; lastMover = null; lastSec = null;
      if (el) { mo = new MutationObserver(queue); mo.observe(el, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] }); settle(); }
      emit('board', el);
    }
    if (!el) return;
    const node = myClock(), sec = node && parse(node.textContent);
    if (sec !== null && sec !== undefined && !ended) {
      emit('clock', { sec, ticking: lastSec !== null && sec < lastSec && lastSec - sec < 3 });
      lastSec = sec;
    }
    if (!ended && liveMoves >= 4 && !mated && mateSign()) { mateSeen ||= Date.now(); if (lastMover && Date.now() - mateSeen > 250) mate(lastMover === 'w' ? 'b' : 'w'); }
    if (!ended) {
      const res = result();
      if (res) {
        // Модальное окно дописывает текст не сразу — подождём, если он пока неясен.
        overSince ||= Date.now();
        if (res !== 'unknown' || Date.now() - overSince > 2500) { ended = true; overSince = 0;
          const m = [...document.querySelectorAll('[class*="game-over-modal"], [class*="game-over-header"]')].find(visible);
          if (liveMoves >= 4 && /win|loss/.test(res) && m && mateText(m.textContent)) mate(res === 'win' ? (mine() === 'w' ? 'b' : 'w') : mine());
          emit('gameover', { result: res, played: liveMoves >= 4 }); }
      } else overSince = 0;
    }
  }

  // Прячем фигуры нужного вида прямо в DOM, а не только правилом стиля: так дубль не останется.
  const hidden = new Set();
  function hide(code, v) {
    for (const p of document.querySelectorAll('.piece.' + code)) p.style.setProperty('visibility', v ? 'hidden' : '', 'important');
    v ? hidden.add(code) : hidden.delete(code);
  }
  CA.board = { on, mine, name, rect, picture, hide, get hidden() { return [...hidden]; }, squareOf: code => [...(prev ?? [])].find(([, c]) => c === code)?.[0], get el() { return el; }, box: () => el?.isConnected ? el.getBoundingClientRect() : null, start() { poll(); setInterval(poll, 120); } };
})();
