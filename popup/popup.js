(async () => {
  const { store, skins } = globalThis.CA, $ = s => document.querySelector(s), api = globalThis.browser ?? chrome;
  await store.load(); let cur = null;
  const pic = (t, it) => Object.assign(document.createElement('img'), { src: skins.svg(t, it, 'b'), alt: skins.NAMES[t] });
  function draw() {
    document.querySelectorAll('[data-k]').forEach(i => i.checked = store.settings[i.dataset.k]);
    $('#vol').value = store.settings.volume; $('#n').textContent = '×' + store.chests;
    $('#slots').replaceChildren(...[...'pnbrqk'].map(t => { const b = document.createElement('button'); b.append(pic(t, store.skinFor(t))); b.title = skins.title(t, store.skinFor(t)); b.setAttribute('aria-pressed', cur === t); b.onclick = () => { cur = cur === t ? null : t; draw(); }; return b; }));
    $('#hint').textContent = cur ? skins.title(cur, store.skinFor(cur)) : 'Нажмите на фигуру, чтобы сменить раскраску.';
    const list = cur ? [null, ...store.inventory.filter(i => i.t === cur)] : [];
    $('#items').replaceChildren(...list.map(it => {
      const b = document.createElement('button'), f = it && skins.FINISHES[it.f];
      b.style.setProperty('--r', f ? skins.RARITY[f.rarity].color : '#5a5046'); b.className = (store.skinFor(cur)?.id === it?.id) ? 'sel' : '';
      b.append(pic(cur, it), document.createElement('br'), f ? f.name : 'Без раскраски'); if (it) b.title = `${skins.wearName(it.wear)}, износ ${it.wear}`;
      b.onclick = () => { store.equipped = { ...store.equipped, [cur]: it?.id ?? null }; store.save('equipped'); draw(); }; return b;
    }));
  }
  document.querySelectorAll('[data-k]').forEach(i => i.onchange = () => { store.settings[i.dataset.k] = i.checked; store.save('settings'); });
  $('#vol').oninput = e => { store.settings.volume = +e.target.value; store.save('settings'); };
  document.querySelectorAll('[data-a]').forEach(b => b.onclick = async () => {
    try { const [tab] = await api.tabs.query({ active: true, currentWindow: true }); const r = await api.tabs.sendMessage(tab.id, { ca: b.dataset.a }); if (!r?.ok) throw 0; window.close(); }
    catch { $('#msg').textContent = 'Откройте chess.com с доской на экране и обновите страницу.'; }
  });
  $('#ver').textContent = api.runtime.getManifest().version;
  store.watch(draw); draw();
})();
