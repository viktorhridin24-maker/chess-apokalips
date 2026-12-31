// Настройки и коллекция — только в памяти браузера, наружу ничего не уходит.
(() => {
  const CA = (globalThis.CA ??= {});
  const starter = { p: 'cherry', n: 'swamp', b: 'malachite', r: 'rust', q: 'ink', k: 'ash' };
  const items = Object.entries(starter).map(([t, f], i) => ({ id: 'start-' + t, t, f, wear: .05, seed: 101 + i * 7 }));
  const DEFAULTS = {
    settings: { on: true, skins: true, cat: true, antics: true, destruction: true, fire: true, feed: true, chests: true, games: true, music: true, lite: false, volume: .5 },
    inventory: items,
    equipped: Object.fromEntries(items.map(i => [i.t, i.id])),
    chests: 3
  };
  const api = globalThis.browser?.storage ? globalThis.browser : chrome;
  const store = CA.store = {
    ...structuredClone(DEFAULTS),
    async load() {
      const got = await api.storage.local.get(Object.keys(DEFAULTS));
      for (const k in DEFAULTS) store[k] = got[k] ?? structuredClone(DEFAULTS[k]);
      store.settings = { ...DEFAULTS.settings, ...store.settings };
      return store;
    },
    save(...keys) { return api.storage.local.set(Object.fromEntries(keys.map(k => [k, store[k]]))); },
    skinFor(type) { return store.inventory.find(i => i.id === store.equipped[type] && i.t === type); },
    watch(cb) {
      api.storage.onChanged.addListener((ch, area) => {
        if (area !== 'local') return;
        for (const k in ch) if (k in DEFAULTS) store[k] = ch[k].newValue ?? structuredClone(DEFAULTS[k]);
        cb();
      });
    }
  };
})();
