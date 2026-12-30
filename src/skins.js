// Фигуры и раскраски. Всё рисуется кодом, картинок из чужих игр здесь нет.
(() => {
  const CA = (globalThis.CA ??= {});

  const SHAPES = {
    p: '<circle cx="22.5" cy="12" r="6.5"/><path d="M15 18.500h15l-2.500 4c.5 5.500 2.500 8.500 6 11.500v6h-22v-6c3.500-3 5.500-6 6-11.500z"/>',
    r: '<path d="M10 6h6v4h4V6h5v4h4V6h6v10l-4 3.500 1 13.500 4 3v5H10v-5l4-3 1-13.500-5-3.500z"/>',
    n: '<path d="M13 41c0-9 8.500-11 8.500-17.500-3 .5-5 2-7 5l-5 1.500-3.500-4.500c1-6 5.500-9 7.500-14l-1-7 6.500 4.500c11-1 19 8 19 20.500V41z"/>',
    b: '<circle cx="22.5" cy="6.300" r="3"/><path d="M22.5 9c6 4 9 9 8 14-.6 3-2 4-4 5l1 4c5 1 8 3.500 8 9h-26c0-5.500 3-8 8-9l1-4c-2-1-3.400-2-4-5-1-5 2-10 8-14z"/>',
    q: '<circle cx="7.500" cy="13" r="2.800"/><circle cx="16" cy="8" r="2.800"/><circle cx="29" cy="8" r="2.800"/><circle cx="37.500" cy="13" r="2.800"/><path d="M8 14l6 9 2-14 6.500 12L29 9l2 14 6-9-3 18 2 9H9l2-9z"/>',
    k: '<path d="M20.500 2h4v3h3.500v4h-3.500v4h-4V9H17V5h3.500z"/><path d="M22.500 15c2-5.500 14.500-4.500 14.500 4 0 6-5 8.500-6 13.500l1 8.500H13l1-8.500c-1-5-6-7.500-6-13.500 0-8.500 12.500-9.500 14.500-4z"/>'
  };
  const DETAIL = {
    p: '<path d="M14 34.500h17"/>', r: '<path d="M14.500 19.500h16M14 33h17"/>',
    n: '<circle cx="18" cy="16" r="1.300"/><path d="M27 13c5 5 6 11 6 18"/>',
    b: '<path d="M22.500 14v8M18.500 18h8M17 32.500h11"/>',
    q: '<path d="M11.500 32c7-2.500 15-2.500 22 0"/>', k: '<path d="M14 32.500c5-2 12-2 17 0M22.500 17v10"/>'
  };
  const NAMES = { p: 'Пешка', n: 'Конь', b: 'Слон', r: 'Ладья', q: 'Ферзь', k: 'Король' };

  const rng = seed => () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const rep = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
  const base = c => `<rect width="45" height="45" fill="${c}"/>`;
  const grad = (...c) => `<linearGradient id="g" x1="0" y1="0" x2="1" y2="1">${c.map((x, i) => `<stop offset="${i / (c.length - 1)}" stop-color="${x}"/>`).join('')}</linearGradient><rect width="45" height="45" fill="url(#g)"/>`;
  const blobs = (r, n, cols, min, max) => rep(n, () => `<ellipse cx="${(r() * 45).toFixed(1)}" cy="${(r() * 45).toFixed(1)}" rx="${(min + r() * (max - min)).toFixed(1)}" ry="${(min + r() * (max - min)).toFixed(1)}" fill="${cols[(r() * cols.length) | 0]}"/>`);
  const zig = (r, n, col, w) => rep(n, () => {
    let x = r() * 45, y = -2, d = `M${x.toFixed(1)} ${y}`;
    while (y < 47) { x += r() * 12 - 6; y += 3 + r() * 5; d += `L${x.toFixed(1)} ${y.toFixed(1)}`; }
    return `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}"/>`;
  });

  // w — вес редкости при открытии сундука
  const RARITY = {
    common: { name: 'Обыкновенная', color: '#b9b2a3', w: 50 },
    rare: { name: 'Редкая', color: '#3fb6e8', w: 28 },
    epic: { name: 'Чудная', color: '#b06cff', w: 14 },
    legend: { name: 'Легендарная', color: '#ff5a1f', w: 6 },
    doom: { name: 'Апокалиптическая', color: '#c8ff3d', w: 2 }
  };
  const FINISHES = {
    ash: { name: 'Печная зола', rarity: 'common', draw: r => base('#77736d') + blobs(r, 26, ['#5d5954', '#96918a', '#48443f'], .6, 3) },
    news: { name: 'Вчерашняя газета', rarity: 'common', draw: r => base('#e2d5b4') + rep(16, i => `<rect x="${(r() * 9).toFixed(1)}" y="${i * 3}" width="${(18 + r() * 24).toFixed(1)}" height="1.300" fill="#4c4436"/>`) + '<rect x="17" y="21" width="13" height="8" fill="#a33b2b"/>' },
    rust: { name: 'Ржавый самовар', rarity: 'common', draw: r => grad('#e0a53a', '#9b5a1d') + blobs(r, 20, ['#7a3d12', '#c57a22', '#f0c25a'], .8, 4) },
    swamp: { name: 'Болотный газ', rarity: 'rare', draw: r => grad('#1fd15c', '#0a7a3c') + blobs(r, 12, ['#0b5c30', '#52f088', '#12a34c'], 1.5, 6) },
    ink: { name: 'Чернильная клякса', rarity: 'rare', draw: r => grad('#3b2fd6', '#1a1466') + blobs(r, 13, ['#120d4a', '#6a5cff', '#2b20a8'], 1, 6) },
    zebra: { name: 'Сливовая зебра', rarity: 'rare', draw: r => base('#ead7f2') + rep(9, i => `<path d="M-5 ${(i * 6 + r() * 2).toFixed(1)}q14-${(5 + r() * 5).toFixed(1)} 27 0t28 1" fill="none" stroke="#7a1f6d" stroke-width="2.700"/>`) },
    aurora: { name: 'Полярная ночь', rarity: 'epic', draw: r => grad('#062a4f', '#0fb8a5', '#8a3ff0') + rep(5, i => `<path d="M-5 ${6 + i * 9}q12-${(8 + r() * 6).toFixed(1)} 25 0t30 0" fill="none" stroke="#a9ffe6" stroke-opacity=".55" stroke-width="1.600"/>`) },
    cherry: { name: 'Вишнёвый неон', rarity: 'epic', draw: r => grad('#e0315f', '#8c1140') + zig(r, 4, '#28e0d0', 1.8) + blobs(r, 6, ['#28e0d0', '#ff7ea0'], .6, 1.8) },
    hive: { name: 'Янтарный улей', rarity: 'epic', draw: r => base('#f0a818') + rep(42, i => { const y = (i / 6) | 0, x = (i % 6) * 9 + (y % 2) * 4.5; return `<path d="M${x} ${y * 7 - 2}l4 2.300v4.600l-4 2.300-4-2.300v-4.600z" fill="${r() > .7 ? '#ffe07a' : '#d98508'}" stroke="#6b3a00" stroke-width=".8"/>`; }) },
    lava: { name: 'Лавовая корка', rarity: 'legend', draw: r => base('#1c1210') + zig(r, 6, '#ff4a12', 2.6) + zig(r, 3, '#ffc22e', 1.1) },
    malachite: { name: 'Малахитовая шкатулка', rarity: 'legend', draw: r => { const x = 10 + r() * 25, y = 8 + r() * 25; return base('#0c6b4e') + rep(11, i => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${36 - i * 3.3}" fill="${['#0c6b4e', '#2fc08c', '#084a37', '#7ee6bd'][i % 4]}"/>`); } },
    makeup: { name: 'Авторский макияж', rarity: 'epic', gift: true, draw: () => base('#f0a7a0') },
    doom: { name: 'Судный день', rarity: 'doom', draw: r => base('#3a0610') + rep(18, i => { const a = i * Math.PI / 9, b = a + .17; return `<path d="M22.500 26L${(22.5 + 50 * Math.cos(a)).toFixed(1)} ${(26 + 50 * Math.sin(a)).toFixed(1)}L${(22.5 + 50 * Math.cos(b)).toFixed(1)} ${(26 + 50 * Math.sin(b)).toFixed(1)}z" fill="${i % 2 ? '#ff7a1a' : '#c8ff3d'}"/>`; }) + '<circle cx="22.500" cy="26" r="5" fill="#fff3b0"/>' + blobs(r, 8, ['#3a0610', '#fff3b0'], .4, 1.1) }
  };

  const scratches = (wear, seed) => {
    const r = rng(seed ^ 0x5bd1);
    return rep((wear * 22) | 0, () => { const x = r() * 45, y = r() * 45; return `<path d="M${x.toFixed(1)} ${y.toFixed(1)}l${(r() * 9 - 4.5).toFixed(1)} ${(r() * 5 - 2.5).toFixed(1)}" stroke="#cfc8bb" stroke-opacity=".75" stroke-width="${(.4 + r() * .9).toFixed(1)}"/>`; });
  };

  const cache = new Map();
  // Контур светлый у белых и тёмный у чёрных, чтобы стороны никогда не путались.
  function svg(type, item, side) {
    const key = [type, item?.f, item?.wear, item?.seed, item?.img && item.id, side].join();
    if (cache.has(key)) return cache.get(key);
    const outline = side === 'w' ? '#fffaf0' : '#0d0b0a';
    const outer = side === 'w' ? '#2b2622' : '#0d0b0a';
    const pic = u => `<image x="-1" y="-1" width="47" height="47" href="${u}"/>`;
    const body = item?.img ? pic(item.img) : item
      ? FINISHES[item.f].draw(rng(item.seed)) + scratches(item.wear, item.seed)
      : base(side === 'w' ? '#f7f3ea' : '#4d4844');
    const out = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-1 -1 47 47" width="188" height="188"><defs><clipPath id="c">${SHAPES[type]}</clipPath></defs>` +
      `<g stroke-linejoin="round" fill="${outer}" stroke="${outer}" stroke-width="${side === 'w' ? 5 : 3.6}">${SHAPES[type]}</g>` +
      `<g stroke-linejoin="round" fill="${outline}" stroke="${outline}" stroke-width="${side === 'w' ? 3 : 3}">${SHAPES[type]}</g>` +
      `<g clip-path="url(#c)">${body}<path d="M22.500-2h30v50h-20z" fill="#000" fill-opacity=".16"/></g>` +
      `<g fill="none" stroke="#0d0b0a" stroke-opacity=".8" stroke-width="1.500" stroke-linecap="round">${item?.img ? '' : DETAIL[type]}</g>${item?.deco ? pic(item.deco) : ''}</svg>`;
    const url = 'data:image/svg+xml,' + encodeURIComponent(out);
    if (cache.size > 300) cache.clear();
    cache.set(key, url);
    return url;
  }

  const WEAR = [[.07, 'С иголочки'], [.18, 'Почти не горела'], [.4, 'Слегка обуглена'], [.7, 'Пережила потоп'], [1.01, 'Чудом цела']];
  const wearName = w => WEAR.find(([m]) => w < m)[1];

  function roll(rand = Math.random) {
    let t = rand() * 100, rarity = 'common';
    for (const [k, v] of Object.entries(RARITY)) { if ((t -= v.w) < 0) { rarity = k; break; } }
    const pool = Object.keys(FINISHES).filter(k => FINISHES[k].rarity === rarity && !FINISHES[k].gift);
    return { id: Date.now().toString(36) + Math.floor(rand() * 1e6).toString(36), t: 'pnbrqk'[(rand() * 6) | 0], f: pool[(rand() * pool.length) | 0], wear: +(rand() ** 1.6).toFixed(4), seed: (rand() * 1e9) | 0 };
  }
  const title = (type, item) => item ? `${NAMES[type]} | ${FINISHES[item.f].name}` : NAMES[type];

  CA.skins = { svg, roll, title, wearName, NAMES, FINISHES, RARITY };
})();
