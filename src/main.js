(async () => {
  const CA = globalThis.CA;
  if (CA.started || window.top !== window) return; CA.started = true;
  const { store, board, fx, cat, toys, chest, audio, skins } = CA;
  await store.load();

  const host = document.createElement('div');
  host.id = 'chess-apokalips';
  host.style.cssText = 'all:initial;position:fixed;inset:0;z-index:2147483000;pointer-events:none;';
  const shadow = host.attachShadow({ mode: 'open' });
  shadow.innerHTML = `<style>
    :host{--soot:#17130f;--ash:#e2d9c6;--ember:#ff5a1f;--acid:#c8ff3d;--sky:#3fb6e8}
    *{box-sizing:border-box}
    #root{position:absolute;inset:0;overflow:hidden;font:600 14px/1.3 "Trebuchet MS","Segoe UI",sans-serif;color:var(--ash)}
    canvas#fire,canvas#fx{position:absolute;inset:0;width:100%;height:100%}
    .cat{position:absolute;left:0;top:0;width:104px;height:128px;pointer-events:none;cursor:grab;touch-action:none;filter:drop-shadow(0 8px 6px #0007);will-change:transform}
    .lite .cat{filter:none}.cat:active{cursor:grabbing}.cat svg{display:block;pointer-events:none}.cat{pointer-events:auto}
    #bubble{position:absolute;left:0;top:0;max-width:220px;padding:9px 13px;background:#fffaf0;color:#17130f;border-radius:12px;font-size:15px;text-align:center;opacity:0;transition:opacity .15s}
    #bubble.show{opacity:1}#bubble:after{content:"";position:absolute;left:calc(50% - 7px);bottom:-7px;border:7px solid transparent;border-top-color:#fffaf0;border-bottom:0}
    #feed{position:absolute;top:10px;right:10px;display:flex;flex-direction:column;align-items:flex-end;gap:5px}
    .kill{display:flex;align-items:center;gap:7px;padding:3px 11px;background:#0e0b09e6;border:2px solid #3a332c;border-radius:5px;font-size:13px;transition:opacity .4s}
    .kill.me{border-color:var(--sky)}.kill.foe{border-color:var(--ember)}.kill b{color:var(--sky)}.kill.foe b{color:var(--ember)}.kill em{font-style:normal}.kill img{width:24px;height:24px}.kill.bye{opacity:0}.sw{color:#a89d8b}
    #count,#bomb{position:absolute;display:none;height:auto}#count{width:auto;max-width:260px}.doom #count,.doom #bomb{display:block}
    #bomb .lamp{fill:#4a1210}#bomb.lit .lamp{fill:#ff3b20}
    #verdict{position:absolute;left:50%;top:56px;transform:translate(-50%,-160%);padding:14px 44px 15px;text-align:center;background:#0e0b09f2;border-top:5px solid var(--ash);visibility:hidden;transition:transform .35s cubic-bezier(.2,1.3,.5,1),visibility .35s;white-space:nowrap}
    #verdict.show{visibility:visible;transform:translate(-50%,0)}#verdict strong{display:block;font:900 32px/1.15 Impact,"Arial Narrow",sans-serif;letter-spacing:.5px}#verdict.win{border-color:var(--acid)}#verdict.win strong{color:var(--acid)}#verdict.loss{border-color:var(--ember)}#verdict.loss strong{color:var(--ember)}
    #piano{position:absolute;left:50%;bottom:58px;width:min(980px,94vw);margin-left:calc(min(980px,94vw)/-2);display:none;pointer-events:auto;background:#17130f;border-radius:7px;padding:0 7px 8px;box-shadow:0 12px 30px #000a;user-select:none}
    #piano.show{display:block}.bar{display:flex;justify-content:space-between;align-items:center;height:28px;cursor:move;touch-action:none;font-size:12px}
    .keys{position:relative;height:112px;touch-action:none}.keys b{position:absolute;top:0;width:calc(100%/42);height:100%;background:#fbf6ea;border:1px solid #6b6155;border-radius:0 0 4px 4px;color:#7b7063;font-size:10px;display:flex;align-items:flex-end;justify-content:center;padding-bottom:5px}
    .keys .bk{width:1.900%;height:62%;background:#17130f;border-color:#000;z-index:1}.keys .on{background:var(--ember)}
    button{font:inherit;color:inherit;cursor:pointer;background:none;border:0}button:focus-visible{outline:3px solid var(--sky);outline-offset:2px}
    .x{font-size:19px;padding:0 7px}
    .note{position:absolute;left:24vw;top:24vh;pointer-events:auto;display:flex;align-items:flex-start;gap:5px}.note span{min-width:44px;max-width:60vw;outline:0;padding:2px 8px;color:#3f97ff;font:900 34px/1.15 "Arial Black",Verdana,sans-serif;text-shadow:-2px -2px 0 #0b1a3a,0px -3px 0 #0b1a3a,2px -2px 0 #0b1a3a,3px 0px 0 #0b1a3a,2px 2px 0 #0b1a3a,0px 3px 0 #0b1a3a,-2px 2px 0 #0b1a3a,-3px 0px 0 #0b1a3a;overflow-wrap:anywhere}
    .note span:focus{outline:2px dashed #cfe2ff}.note i{width:15px;height:15px;margin-top:9px;border-radius:50%;background:#3f97ff;border:3px solid #0b1a3a;cursor:move;touch-action:none;flex:none}.note i,.note button{opacity:0}.note:hover i,.note:hover button,.note:focus-within i,.note:focus-within button{opacity:1}.note button{background:#0b1a3a;border-radius:50%;width:24px;height:24px;line-height:20px;font-size:17px}
    #dock{position:absolute;right:10px;bottom:10px;display:flex;gap:4px;pointer-events:auto;background:#17130fe0;border-radius:9px;padding:4px;opacity:.55}#dock:hover,#dock:focus-within{opacity:1}
    #dock button{min-width:36px;height:34px;padding:0 8px;border-radius:6px;font-size:13px}#dock button:hover{background:#3a332c}
    #chest{position:absolute;inset:0;display:none;flex-direction:column;align-items:center;justify-content:center;gap:12px;background:#0e0b09f5;pointer-events:auto;overflow:hidden}
    #chest.show{display:flex}#chest>*{position:relative}h2{margin:0;font:900 clamp(26px,4vw,44px)/1.1 Impact,"Arial Narrow",sans-serif;letter-spacing:.5px;text-align:center}.sub{margin:0;color:#a89d8b}.rar{color:var(--r)}
    .lid{margin:16px}.lid:hover svg{rotate:-2deg}.row{display:flex;gap:10px;margin-top:10px}.go,.ghost{padding:12px 24px;border-radius:7px;font-size:16px}.go{background:var(--ember);color:#17130f}.ghost{border:2px solid #5a5046}
    .reel{width:min(860px,94vw);height:176px;overflow:hidden;margin:30px 0;background:#17130f}.tape{display:flex;gap:8px;width:max-content;will-change:transform}.card{width:150px;height:176px;flex:none;background:#2a2420;border-bottom:8px solid var(--r);display:grid;place-items:center}.card img{width:116px}.needle{position:absolute;left:50%;top:0;bottom:0;width:3px;margin-left:-1px;background:var(--acid)}
    #chest .glow{position:absolute;width:900px;height:900px;border-radius:50%;background:radial-gradient(circle,var(--r),transparent 62%);opacity:.42}.prize{width:min(270px,44vw,40vh)}.wear{width:280px;height:9px;background:linear-gradient(90deg,#6fce5b 7%,#c8d64a 7% 18%,#e9b93a 18% 40%,#dd7a2c 40% 70%,#b23a26 70%)}.wear i{position:absolute;top:-6px;width:3px;height:21px;margin-left:-1px;background:#fff}
    @media(max-width:700px){#dock .t{display:none}}
  </style><div id="root">
    <canvas id="fire"></canvas><canvas id="fx"></canvas>
    <canvas id="count" role="img"></canvas>
    <div id="bomb"><svg viewBox="0 0 150 130" width="150"><g stroke="#120c08" stroke-width="3"><path d="M14 74h122v18H14zM14 92h122v18H14zM22 56h106v18H22z" fill="#c4392b"/><path d="M42 54v58M108 54v58" stroke="#2a2420" stroke-width="9"/><circle cx="75" cy="58" r="38" fill="#e2d9c6"/><circle cx="50" cy="19" r="12" fill="#e0a53a"/><circle cx="100" cy="19" r="12" fill="#e0a53a"/><path d="M75 58V34M75 58l15 9" stroke-width="5" stroke-linecap="round"/></g><circle class="lamp" cx="75" cy="80" r="6"/><path d="M112 64c16-6 6-28 22-34M38 64C20 60 28 40 12 34" fill="none" stroke="#3fb6e8" stroke-width="3"/></svg></div>
    <div id="cats"></div><div id="bubble" role="status"></div><div id="notes"></div><div id="feed"></div><div id="verdict" role="status"></div>
    <div id="piano"><div class="bar"><span>Рояль последнего дня — играйте клавишами Z–M и Q–P</span><button class="x" aria-label="Закрыть рояль">×</button></div><div class="keys"></div></div>
    <div id="dock"><button data-do="piano" title="Рояль (Alt+P)">Рояль</button><button data-do="note" title="Надпись (Alt+T)">Надпись</button><button data-do="chest"></button></div>
    <div id="chest" role="dialog" aria-label="Сундук" aria-modal="true"></div>
  </div>`;
  document.documentElement.append(host);
  const root = shadow.getElementById('root'), dockChest = shadow.querySelector('[data-do=chest]');
  // Набор текста внутри надстройки не должен дёргать горячие клавиши сайта.
  for (const t of ['keydown', 'keyup', 'keypress']) host.addEventListener(t, e => e.stopPropagation());
  fx.init(root); cat.init(root); toys.init(root); chest.init(root);

  const css = document.createElement('style'); css.id = 'chess-apokalips-skins'; document.head.append(css);
  // Если сайт запретит data-картинки, лучше обычные фигуры, чем невидимые.
  const imagesOk = await new Promise(r => { const i = new Image(); i.onload = () => r(true); i.onerror = () => r(false); i.src = skins.svg('p', null, 'w'); });
  CA.applySkins = () => {
    const s = store.settings;
    if (!s.on || !s.skins || !imagesOk) { css.textContent = ''; return; }
    const rules = [];
    for (const side of 'wb') for (const t of 'pnbrqk') {
      const it = store.skinFor(t); if (!it) continue;
      const sel = b => side === 'b' ? `${b}.flipped .piece.b${t}` : `${b}:not(.flipped) .piece.w${t}`;
      rules.push(`${sel('wc-chess-board')},${sel('chess-board')}{background-image:url("${skins.svg(t, it, side)}")!important}`);
    }
    css.textContent = rules.join('\n');
  };
  const on = k => store.settings.on && store.settings[k];
  let wasLite = store.settings.lite;
  function apply() {
    root.classList.toggle('lite', store.settings.lite);
    if (wasLite !== store.settings.lite) { wasLite = store.settings.lite; fx.resize(); }
    CA.applySkins();
    host.style.display = store.settings.on && board.el ? '' : 'none';
    cat.show(!!(on('cat') && board.el));
    dockChest.textContent = `Сундук ×${store.chests}`; dockChest.style.display = store.settings.chests ? '' : 'none';
    if (!on('fire')) { fx.fire(0); toys.doom.off(); }
    if (!store.settings.on) fx.clear();
    if (!store.settings.music) audio.stopLoop();
  }

  let demo = 0;
  function capture(d) {
    if (!store.settings.on) return;
    const { code, rect, byMe } = d, x = rect.x + rect.w / 2, y = rect.y + rect.h / 2, big = 'qr'.includes(code[1]);
    if (on('feed')) toys.kill(d);
    const hit = byMe && on('cat') && cat.laser(x, y);
    if (on('destruction')) setTimeout(() => {
      fx.shatter(rect, skins.svg(code[1], !byMe && store.settings.skins ? store.skinFor(code[1]) : null, code[0])); audio.boom(big ? 1.3 : .7);
      if (big) fx.crackAt(x < innerWidth / 2 ? 8 : innerWidth - 8, y, 190);
    }, hit ? 90 : 0);
    if (!on('cat')) return;
    if (big && byMe) { cat.horde(4); cat.say('big'); }
    else if (big) { hole(); }
    else if (Math.random() < .45) cat.say(byMe ? 'kill' : 'loss');
  }
  function hole() {
    const b = board.box(); if (!b || !on('destruction')) return;
    const x = b.right + 190 < innerWidth ? Math.min(innerWidth - 100, b.right + 230) : innerWidth - 80, y = b.top + b.height * .3;
    fx.hole(x, y); audio.boom(1.4); audio.crack(); cat.den(x, y, 7600);
  }
  function endDoom() { fx.fire(0); toys.doom.off(); }
  function finish(result, reward) {
    clearInterval(demo); demo = 0; endDoom(); if (!store.settings.on || result === 'none') return;
    toys.judge(result);
    if (result === 'win') { audio.win(); cat.say('win'); }
    if (result === 'loss') { audio.lose(); cat.say('lose'); if (on('destruction')) { audio.boom(1.8); for (let i = 0; i < 6; i++) fx.crackAt(Math.random() * innerWidth, Math.random() < .5 ? 20 : innerHeight - 20, 170, 14); cat.jolt(); } }
    if (result === 'win' && reward && store.settings.chests) { store.chests++; store.save('chests'); apply(); setTimeout(() => { if (on('chests')) chest.show(); }, 3600); }
  }
  function clock(sec) { toys.doom.set(sec); fx.fire(Math.min(1, .35 + (15 - sec) / 15 * .65)); }

  board.on('board', apply);
  board.on('newgame', () => { endDoom(); fx.clear(); cat.wake(); });
  board.on('capture', capture);
  board.on('clock', ({ sec, ticking }) => {
    if (demo || !on('fire')) return;
    if (toys.doom.on ? sec > 20 : false) return endDoom();
    if (toys.doom.on || (ticking && sec <= 15)) { if (!toys.doom.on) cat.say('fire'); clock(sec); }
  });
  board.on('gameover', ({ result, played }) => { if (played) finish(result, true); else endDoom(); });

  const act = {
    piano: toys.piano, note: toys.note,
    chest: () => { if (store.chests) chest.show(); else cat.say('idle'); },
    boom: () => { const b = board.box(); if (b) capture({ code: (board.mine() === 'w' ? 'b' : 'w') + 'q', by: board.mine() + 'n', byMe: true, rect: { x: b.left + b.width * .5, y: b.top + b.height * .375, w: b.width / 8, h: b.width / 8 } }); },
    hole, fire: () => {
      if (demo) return; let s = 15; cat.say('fire');
      demo = setInterval(() => { s -= .1; if (s <= 0) { clearInterval(demo); demo = 0; endDoom(); } else clock(s); }, 100); clock(s);
    }
  };
  shadow.getElementById('dock').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { act[b.dataset.do]?.(); if (b.dataset.do === 'piano') b.blur(); } });
  addEventListener('keydown', e => {
    if (!e.altKey || e.ctrlKey || e.metaKey || !store.settings.on || !board.el || toys.typing(e)) return;
    const k = { KeyP: 'piano', KeyT: 'note' }[e.code]; if (k) { e.preventDefault(); e.stopPropagation(); act[k](); }
  }, true);
  const rt = (globalThis.browser ?? chrome).runtime;
  rt.onMessage.addListener((m, _s, reply) => { if (m?.ca && Object.hasOwn(act, m.ca)) { const ok = !!board.el && store.settings.on; if (ok) act[m.ca](); reply({ ok }); } });
  store.watch(apply);
  apply(); board.start();
})();
