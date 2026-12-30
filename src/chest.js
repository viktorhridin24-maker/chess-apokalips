// Сундук: бесплатная награда за победу. Денег, ключей и ставок не существует.
(() => {
  const CA = (globalThis.CA ??= {});
  const { svg, roll, title, wearName, FINISHES, RARITY } = CA.skins;
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
  const card = it => { const c = el('div', 'card'); c.style.setProperty('--r', RARITY[FINISHES[it.f].rarity].color); const i = el('img'); i.src = svg(it.t, it, 'b'); i.alt = title(it.t, it); c.append(i); return c; };
  let box, open = false, auto = false;
  const close = () => { if (!open) return; open = false; box.classList.remove('show'); box.replaceChildren(); };

  async function show(byItself = false) {
    if (open || CA.games.open || CA.store.chests < 1) return;
    auto = byItself === true;
    open = true; box.replaceChildren(); box.classList.add('show');
    box.append(el('h2', '', 'Сундук «Конец света»'), el('p', 'sub', `Осталось сундуков: ${CA.store.chests}`));
    const lid = el('button', 'lid'); lid.setAttribute('aria-label', 'Открыть сундук');
    lid.innerHTML = '<svg viewBox="0 0 200 130" width="300"><path d="M20 58C20 22 50 12 100 12s80 10 80 46z" fill="#7d3b14" stroke="#120c08" stroke-width="5"/><path d="M20 58h160v60H20z" fill="#9c4f1c" stroke="#120c08" stroke-width="5"/><path d="M48 18v100M152 18v100" stroke="#e0a53a" stroke-width="11"/><path d="M20 58h160" stroke="#120c08" stroke-width="5"/><path d="M84 48h32v26l-16 12-16-12z" fill="#e0a53a" stroke="#120c08" stroke-width="4"/><circle cx="100" cy="62" r="5" fill="#120c08"/><path d="M60 60l12 20-6 14 14 22M140 40l-10 14" fill="none" stroke="#ff7a2a" stroke-width="3"/></svg>';
    const row = el('div', 'row'), go = el('button', 'go', 'Открыть'), no = el('button', 'ghost', 'Потом');
    row.append(go, no); box.append(lid, row); no.onclick = close;
    go.onclick = lid.onclick = async () => {
      go.onclick = lid.onclick = null;
      if (CA.store.chests < 1) return close();
      const won = roll(), strip = Array.from({ length: 46 }, () => roll()); strip[40] = won;
      // Сохраняем сразу: закрытая вкладка не должна съесть добычу.
      CA.store.chests--;
      const worn = new Set(Object.values(CA.store.equipped));
      CA.store.inventory = [won, ...CA.store.inventory].filter((it, i) => i < 200 || worn.has(it.id));
      await CA.store.save('chests', 'inventory');
      lid.remove(); row.remove(); CA.audio.crack();
      const win = el('div', 'reel'), tape = el('div', 'tape'); win.append(tape, el('i', 'needle')); strip.forEach(i => tape.append(card(i))); box.append(win);
      const step = 158, end = 40 * step + 75 - win.clientWidth / 2 + (Math.random() - .5) * 110, T = CA.fx.calm.matches ? 900 : 5600, t0 = performance.now(); let seen = 0;
      await new Promise(done => { const f = now => { if (!box.contains(tape)) return done(); const k = Math.min(1, (now - t0) / T), x = end * (1 - (1 - k) ** 4); tape.style.transform = `translateX(${-x}px)`; const c = ((x + win.clientWidth / 2) / step) | 0; if (c !== seen) { seen = c; CA.audio.tick(); } k < 1 ? requestAnimationFrame(f) : done(); }; requestAnimationFrame(f); });
      if (!open) return;
      const F = FINISHES[won.f], Rr = RARITY[F.rarity];
      box.replaceChildren(); box.style.setProperty('--r', Rr.color); CA.audio.win();
      const im = el('img', 'prize'); im.src = svg(won.t, won, 'b'); im.alt = title(won.t, won);
      const wear = el('div', 'wear'); const mark = el('i'); mark.style.left = won.wear * 100 + '%'; wear.append(mark);
      const r2 = el('div', 'row'), put = el('button', 'go', 'Поставить на доску'), ok = el('button', 'ghost', 'В коллекцию');
      put.onclick = async () => { CA.store.equipped = { ...CA.store.equipped, [won.t]: won.id }; await CA.store.save('equipped'); CA.applySkins(); close(); }; ok.onclick = close; r2.append(put, ok);
      box.append(el('div', 'glow'), el('h2', '', title(won.t, won)), el('p', 'sub rar', Rr.name), im, wear, el('p', 'sub', `${wearName(won.wear)} · износ ${won.wear.toFixed(4)}`), r2); put.focus();
    };
    go.focus();
  }
  CA.chest = { init(r) { box = r.querySelector('#chest'); box.addEventListener('keydown', e => { if (e.key === 'Escape') close(); }); }, show, close, get open() { return open; }, get auto() { return auto; } };
})();
