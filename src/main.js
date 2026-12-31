(async () => {
  const CA = globalThis.CA;
  if (CA.started || window.top !== window) return; CA.started = true;
  const { store, board, fx, cat, toys, chest, games, audio, skins } = CA;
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
    .cat{position:absolute;left:0;top:0;width:86px;height:168px;pointer-events:none;cursor:grab;touch-action:none;filter:drop-shadow(0 8px 6px #0007);will-change:transform}
    .lite .cat{filter:none}.cat:active{cursor:grabbing}.cat.clone{pointer-events:none}.flyer{position:absolute;left:0;top:0;pointer-events:none;will-change:transform}.flyer img{width:100%;height:100%;display:block;filter:drop-shadow(0 4px 4px #0008)}
    .cat img{display:block;width:100%;height:100%;pointer-events:none}.cat{pointer-events:auto}
    #bubble{position:absolute;left:0;top:0;max-width:220px;padding:9px 13px;background:#fffaf0;color:#17130f;border-radius:12px;font-size:15px;text-align:center;opacity:0;transition:opacity .15s}
    #bubble.show{opacity:1}#bubble:after{content:"";position:absolute;left:calc(50% - 7px);bottom:-7px;border:7px solid transparent;border-top-color:#fffaf0;border-bottom:0}
    #feed{position:absolute;top:10px;right:10px;display:flex;flex-direction:column;align-items:flex-end;gap:5px}
    .kill{display:flex;align-items:center;gap:7px;padding:3px 11px;background:#0e0b09e6;border:2px solid #3a332c;border-radius:5px;font-size:13px;transition:opacity .4s}
    .kill.me{border-color:var(--sky)}.kill.foe{border-color:var(--ember)}.kill b{color:var(--sky)}.kill.foe b{color:var(--ember)}.kill em{font-style:normal}.kill img{width:24px;height:24px}.kill.bye{opacity:0}.sw{color:#a89d8b}
    #count,#bomb{position:absolute;display:none;height:auto}#count{width:auto;max-width:260px}.doom #count,.doom #bomb{display:block}
    #bomb .lamp{fill:#4a1210}#bomb.lit .lamp{fill:#ff3b20}
    #verdict{position:absolute;left:50%;top:56px;transform:translate(-50%,-160%);padding:14px 44px 15px;text-align:center;background:#0e0b09f2;border-top:5px solid var(--ash);visibility:hidden;transition:transform .35s cubic-bezier(.2,1.3,.5,1),visibility .35s;white-space:nowrap}
    #verdict.show{visibility:visible;transform:translate(-50%,0)}#verdict strong{display:block;font:900 32px/1.15 Impact,"Arial Narrow",sans-serif;letter-spacing:.5px}#verdict.win{border-color:var(--acid)}#verdict.win strong{color:var(--acid)}#verdict.loss{border-color:var(--ember)}#verdict.loss strong{color:var(--ember)}
    #verdict{min-width:min(460px,92vw);padding:14px 0 0}#verdict strong{text-transform:uppercase}#verdict.win strong{color:var(--sky)}#verdict.win{border-color:var(--sky)}#verdict>span{display:block;padding-bottom:13px}
    .mvp{display:flex;align-items:center;gap:14px;padding:9px 24px;background:#2a2420;text-align:left}.mvp img{width:56px;height:56px}.mvp p{margin:0}.mvp small{display:block;color:#b9ae9b;font-size:13px}.mvp b{font-size:23px;line-height:1.2}
    #games{position:absolute;inset:0;display:none;flex-direction:column;align-items:center;gap:12px;padding:18px;background:#0e0b09f7;pointer-events:auto;overflow:auto}#games.show{display:flex}#games>:first-child{margin-top:auto}#games>:last-child{margin-bottom:auto}
    h2.small{font-size:28px}h2.good{color:var(--acid)}h2.bad{color:var(--ember)}
    .picks{display:flex;flex-wrap:wrap;justify-content:center;gap:14px;margin:12px 0}.pick{display:flex;flex-direction:column;align-items:center;gap:5px;width:220px;padding:20px 14px;background:#2a2420;border-radius:10px;border-bottom:6px solid var(--ember)}.pick:nth-child(2){border-color:var(--sky)}.pick:nth-child(3){border-color:#ff6fa5}.pick:hover{background:#3a332c}.pick img{width:112px}.pick strong{font-size:18px}.pick span{color:#b9ae9b;font-weight:400}
    .arena{height:min(600px,calc(100vh - 210px));min-height:300px;aspect-ratio:520/600;border:3px solid #5a5046;touch-action:none;cursor:none}
    .arena.wide{height:auto;min-height:0;width:min(760px,94vw,calc((100vh - 250px)*1.407));aspect-ratio:760/540;cursor:crosshair}.legend{display:flex;flex-wrap:wrap;gap:8px 22px;justify-content:center}.legend span{display:flex;align-items:center;gap:8px}.legend img{width:38px;height:38px;padding:4px;border-radius:50%;border:3px solid var(--ember)}.legend .own img{border-color:var(--sky)}
    .steps{display:flex;gap:7px}.steps i{width:52px;height:9px;border-radius:5px;background:#3a332c}.steps .past{background:var(--sky)}.ask{display:flex;align-items:center;gap:18px;max-width:760px}.ask img{width:92px}.ask h2{text-align:left;font-size:clamp(23px,3vw,34px)}
    .opts{display:grid;grid-template-columns:1fr 1fr;gap:10px;width:min(620px,92vw)}.opt{padding:17px;border:2px solid #5a5046;border-radius:10px;font-size:19px;text-align:left}.opt:hover{background:#2a2420}.opt i{margin-right:12px;color:#a89d8b;font-style:normal}.opt.yes{background:#3f7d1f;border-color:var(--acid)}.opt.no{background:#8c2a14;border-color:var(--ember)}.opt.yes i,.opt.no i{color:inherit}
    .desk{display:flex;flex-wrap:wrap;justify-content:center;gap:22px}.face{width:min(470px,90vw,calc(100vh - 130px));aspect-ratio:1;background:#4a3a42;border-radius:12px;touch-action:none;cursor:crosshair}.kit{width:310px;display:flex;flex-direction:column;gap:13px;justify-content:center}.grp{display:flex;flex-wrap:wrap;gap:7px;align-items:center}.grp>span{width:100%;color:#b9ae9b;font-size:13px}.grp input{flex:1;accent-color:var(--ember)}
    .dot{width:32px;height:32px;border-radius:50%;border:3px solid #17130f}.dot[aria-pressed=true]{outline:3px solid #fffaf0}.tool{padding:7px 11px;background:#332c25;border-radius:6px}.tool:hover{background:#453c32}.tool[aria-pressed=true]{background:var(--ember);color:#17130f}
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
    <div id="dock"><button data-do="piano" title="Рояль (Alt+P)">Рояль</button><button data-do="note" title="Надпись (Alt+T)">Надпись</button><button data-do="games">Забавы</button><button data-do="chest"></button></div>
    <div id="games" role="dialog" aria-label="Забавы" aria-modal="true"></div>
    <div id="chest" role="dialog" aria-label="Сундук" aria-modal="true"></div>
  </div>`;
  document.documentElement.append(host);
  const root = shadow.getElementById('root'), dockChest = shadow.querySelector('[data-do=chest]');
  // Набор текста внутри надстройки не должен дёргать горячие клавиши сайта.
  for (const t of ['keydown', 'keyup', 'keypress']) host.addEventListener(t, e => e.stopPropagation());
  fx.init(root); cat.init(root); toys.init(root); chest.init(root); games.init(root);

  const on = k => store.settings.on && store.settings[k];
  const css = document.createElement('style'); css.id = 'chess-apokalips-skins'; document.head.append(css);
  // Если сайт запретит data-картинки, лучше обычные фигуры, чем невидимые.
  const imagesOk = await new Promise(r => { const i = new Image(); i.onload = () => r(true); i.onerror = () => r(false); i.src = skins.svg('p', null, 'w'); });
  // Павшего короля прячем отдельным правилом, сами фигуры сайта не трогаем.
  const tomb = document.createElement('style'); document.head.append(tomb);
  let grave = null, demoKing = 0;
  const revive = () => { tomb.textContent = ''; grave = null; };
  // Король мёртв ровно в матовой позиции, сколько бы раз сайт ни перерисовал доску;
  // при листании партии назад он снова цел.
  function mourn() {
    if (!grave) return;
    const now = board.signature();
    if (Date.now() - grave.t < 1500) grave.sig = now; // последний ход мог ещё доезжать
    const q = `.piece.${grave.code}.square-${grave.sq}`;
    tomb.textContent = now === grave.sig ? `wc-chess-board ${q},chess-board ${q}{opacity:0!important;visibility:hidden!important}` : '';
  }
  function bury(code, sq, rect) {
    if (!on('destruction')) return;
    const url = board.picture(code) ?? skins.svg('k', null, code[0]);
    audio.crack(); fx.crumble(rect, url); grave = { code, sq, t: Date.now(), sig: '' }; mourn();
    setTimeout(() => audio.boom(1.1), 620);
  }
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
  let wasLite = store.settings.lite;
  function apply() {
    root.classList.toggle('lite', store.settings.lite);
    if (wasLite !== store.settings.lite) { wasLite = store.settings.lite; fx.resize(); }
    CA.applySkins();
    host.style.display = store.settings.on && board.el ? '' : 'none';
    cat.show(!!(on('cat') && board.el));
    dockChest.textContent = `Сундук ×${store.chests}`; dockChest.style.display = store.settings.chests ? '' : 'none';
    if (!on('fire')) { fx.fire(0); toys.doom.off(); }
    if (!store.settings.on) { fx.clear(); revive(); games.close(); chest.close(); }
    if (!store.settings.music) audio.stopLoop();
  }

  let demo = 0, after = 0;
  function capture(d) {
    if (!store.settings.on) return;
    const { code, rect, byMe } = d, x = rect.x + rect.w / 2, y = rect.y + rect.h / 2, big = 'qr'.includes(code[1]);
    if (on('feed')) toys.kill(d);
    const url = skins.svg(code[1], !byMe && store.settings.skins ? store.skinFor(code[1]) : null, code[0]);
    const blast = (bx, by, r) => { fx.shatter({ x: bx - r.w / 2, y: by - r.h / 2, w: r.w, h: r.h }, url); audio.boom(big ? 1.3 : .7); if (big) fx.crackAt(bx < innerWidth / 2 ? 8 : innerWidth - 8, by, 190); };
    if (on('destruction') && on('cat')) cat.launch(rect, url, (ex, ey) => { cat.laser(ex, ey); blast(ex, ey, rect); });
    else if (on('destruction')) setTimeout(() => blast(x, y, rect), 0);
    else if (on('cat')) cat.laser(x, y);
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
  function finish(result, reward, mate) {
    clearInterval(demo); demo = 0; endDoom(); if (!store.settings.on || result === 'none') return;
    toys.judge(result, mate);
    if (result === 'win') { audio.win(); cat.say('win'); }
    if (result === 'loss') { audio.lose(); cat.say('lose'); if (on('destruction')) { audio.boom(1.8); for (let i = 0; i < 6; i++) fx.crackAt(Math.random() * innerWidth, Math.random() < .5 ? 20 : innerHeight - 20, 170, 14); cat.jolt(); } }
    if (result === 'win' && reward) {
      if (store.settings.chests) { store.chests++; store.save('chests'); apply(); }
      clearTimeout(after); after = setTimeout(() => { if (on('games')) games.hub(true); else if (on('chests')) chest.show(true); }, 4800);
    }
  }
  function clock(sec) { toys.doom.set(sec); fx.fire(Math.min(1, .35 + (15 - sec) / 15 * .65)); }

  board.on('board', apply);
  // Новая партия важнее забав: всё, что закрывает доску, немедленно убирается.
  const clearDesk = () => { clearTimeout(after); games.close(); if (chest.auto) chest.close(); };
  board.on('position', mourn);
  board.on('mate', d => bury(d.loser + 'k', d.sq, d.rect));
  board.on('step', () => { clearDesk(); audio.move(); });
  board.on('newgame', () => { clearDesk(); clearTimeout(demoKing); revive(); chest.close(); audio.start(); endDoom(); fx.clear(); cat.wake(); });
  board.on('capture', capture);
  board.on('clock', ({ sec, ticking }) => {
    if (demo || !on('fire')) return;
    if (toys.doom.on ? sec > 20 : false) return endDoom();
    if (toys.doom.on || (ticking && sec <= 15)) { if (!toys.doom.on) cat.say('fire'); clock(sec); }
  });
  board.on('gameover', ({ result, played }) => { if (played) finish(result, true, !!grave); else endDoom(); });

  const act = {
    piano: toys.piano, note: toys.note,
    chest: () => { if (store.chests) chest.show(); else cat.say('idle'); },
    boom: () => { const b = board.box(); if (b) capture({ code: (board.mine() === 'w' ? 'b' : 'w') + 'q', by: board.mine() + 'n', byMe: true, rect: { x: b.left + b.width * .5, y: b.top + b.height * .375, w: b.width / 8, h: b.width / 8 } }); },
    games: () => games.hub(),
    king: () => { const c = (board.mine() === 'w' ? 'b' : 'w') + 'k', sq = board.squareOf(c); if (!sq || grave) return; bury(c, sq, board.rect(sq)); setTimeout(() => toys.judge('win', true), 1300); demoKing = setTimeout(revive, 6500); },
    antic: name => cat.antic(name),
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
  rt.onMessage.addListener((m, _s, reply) => { if (m?.ca && Object.hasOwn(act, m.ca)) { const ok = !!board.el && store.settings.on; if (ok) act[m.ca](m.arg); reply({ ok }); } });
  store.watch(apply);
  apply(); board.start();
})();
