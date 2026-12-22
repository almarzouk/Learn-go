/* Scenes for the hub and the track pages, and the first lab of every track.
   Program output shown here was copied from real runs of the code shown next to it. */
(() => {
  const L = window.GoLab.labs;
  const S = window.GoLab.scenes;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const wait = ms => new Promise(resolve => setTimeout(resolve, ms));

  /* Runs round after round, but only while the scene is on screen. */
  function loop(scene, round, pause = 1200) {
    if (still) return;
    let visible = false;
    let running = false;
    const start = async () => {
      if (running) return;
      running = true;
      while (visible && !document.hidden && scene.svg.isConnected) {
        await round(scene);
        await wait(pause);
        await scene.set(reset(scene), 350);
        await wait(250);
      }
      running = false;
    };
    new IntersectionObserver(entries => {
      visible = entries[entries.length - 1].isIntersecting;
      if (visible) start();
    }, {threshold: .4}).observe(scene.svg);
    document.addEventListener('visibilitychange', () => { if (visible && !document.hidden) start(); });
  }
  const reset = scene => Object.fromEntries(Object.entries(scene.spec.items).map(([id, item]) => [id, {hide: false, dim: false, cls: '', ...item}]));
  const mini = (items, round) => ({view: [360, 200], hint: false, items, run: scene => loop(scene, round)});
  const edge = (from, to, more = {}) => ({kind: 'edge', from, to, cls: 'muted', arrow: false, ...more});
  const tile = (x, y, top, more = {}) => ({kind: 'tile', x, y, w: 92, top, ...more});
  const dot = (x, y, more = {}) => ({kind: 'token', x, y, r: 10, text: '', ...more});

  /* ---------- Hub: the tracks as a staircase ---------- */
  const A = 66;
  const RISE = 44;
  const spot = (row, column) => ({x: 322 + (3 - row - column) * A, y: 176 + (3 - row + column) * A / 2 - row * RISE});
  const stairs = [
    {id: 'foundations', side: 'الأساسيات', tracks: [['linux', '>_', 'Linux', 'الملفات والأوامر والعمليات التي يقوم عليها كل خادم.'], ['git', 'Git', 'Git وGitHub', 'اللقطات والفروع والعمل مع الفريق.'], ['networking', 'HTTP', 'الشبكات وHTTP', 'من اسم النطاق إلى أول بايت في الصفحة.'], ['algorithms', 'O(n)', 'هياكل البيانات والخوارزميات', 'البحث والترتيب والأشجار بالحركة وبكود Go.']]},
    {id: 'languages', side: 'اللغات', tracks: [null, ['go', 'Go', 'لغة Go', '313 درساً جاهزاً بمختبر متحرك في كل درس.'], ['rust', 'Rust', 'لغة Rust', 'الملكية والاستعارة وذاكرة آمنة بلا جامع قمامة.'], null]},
    {id: 'services', side: 'الخدمات', tracks: [['rest-api', 'REST', 'واجهات REST', 'عقود واضحة وأخطاء موحدة وصلاحيات.'], ['databases', 'SQL', 'قواعد البيانات وSQL', 'الاستعلامات والفهارس وخطط التنفيذ.'], ['devops', 'Docker', 'Docker وDevOps', 'من صورة على جهازك إلى نشر مراقب.'], ['system-design', 'Scale', 'تصميم الأنظمة', 'تقدير بالأرقام ثم توسع بقدر الحاجة.']]},
    {id: 'ai', side: 'الذكاء الاصطناعي', tracks: [null, ['ai-engineering', 'AI', 'هندسة الذكاء الاصطناعي', 'أدوات ووكلاء واسترجاع وتقييم.'], ['ai-automation', 'Auto', 'الأتمتة بالذكاء الاصطناعي', 'تدفقات تعمل وحدها وتسألك حين يلزم.'], null]}
  ];
  const hub = {};
  for (let row = 3; row >= 0; row--) {
    const middle = spot(row, 1.5);
    hub['step' + row] = {kind: 'slab', x: middle.x, y: middle.y, a: A / 2, b: A * 2, d: 34 + row * RISE};
    hub['level' + row] = {kind: 'text', x: middle.x + A * 2.5 + 16, y: middle.y - A * .75 + 8, text: (row + 1) + ' · ' + stairs[row].side, anchor: 'end', tcls: 't-big t-muted'};
    stairs[row].tracks.forEach((entry, column) => {
      if (!entry) return;
      const {x, y} = spot(row, column);
      const [id, top, name, info] = entry;
      hub[id] = {kind: 'tile', x, y: y - 14, w: 104, d: 14, top, topSize: top.length > 4 ? 17 : 21, cls: id === 'go' ? 'on' : '', name, info, href: id + '/index.html'};
    });
  }
  /* The three craft tracks stand on a platform beside the staircase: they go with every step. */
  const craft = [['core-concepts', 'Core', 'مفاهيم كل مبرمج', 'ما يبقى حين تتغير اللغات: الذاكرة والنص والتزامن والأمان.'], ['clean-code', 'Clean', 'الكود النظيف', 'أسماء ودوال وأخطاء واختبارات تجعل الكود سهل التغيير.'], ['design-patterns', 'Patterns', 'أنماط التصميم', 'الأنماط الـ23 بلغة Go، ثم التزامن والمعمارية والصمود.']];
  const craftSpot = column => ({x: 676 - column * A, y: 362 + column * A / 2});
  hub.craftStep = {kind: 'slab', ...craftSpot(1), a: A / 2, b: A * 1.5, d: 20};
  hub.craftLevel = {kind: 'text', x: hub.level0.x, y: hub.level0.y + 32, text: '+ · حِرفة البرمجة', anchor: 'end', tcls: 't-big t-muted'};
  craft.forEach(([id, top, name, info], column) => {
    const {x, y} = craftSpot(column);
    hub[id] = {kind: 'tile', x, y: y - 14, w: 104, d: 14, top, topSize: 17, name, info, href: id + '/index.html'};
  });
  const at = (id, lift = 34) => ({x: hub[id].x, y: hub[id].y - lift});
  hub.walker = {kind: 'token', ...at('linux'), r: 11, text: '', hide: true};
  S.hub = {
    view: [44, 4, 700, 488],
    label: 'خمسة عشر مساراً: اثنا عشر على أربع درجات هي الأساسيات ثم اللغات ثم الخدمات ثم الذكاء الاصطناعي، وثلاثة في حِرفة البرمجة ترافق كل درجة',
    items: hub,
    async run(scene) {
      if (still) return;
      const routes = [['linux', 'go', 'rest-api', 'ai-engineering'], ['git', 'rust', 'devops', 'ai-automation'], ['networking', 'go', 'databases', 'ai-engineering'], ['algorithms', 'rust', 'system-design', 'ai-automation']];
      const shades = ['teal', 'on', 'teal', 'ok'];
      let n = 0;
      loop(scene, async () => {
        const route = routes[n++ % routes.length];
        await scene.set({walker: {...at(route[0], 90), hide: false}}, 0);
        for (const [i, id] of route.entries()) {
          if (i) {
            const from = scene.props.walker;
            const to = at(id);
            await scene.set({walker: {x: (from.x + to.x) / 2, y: Math.min(from.y, to.y) - 34}}, 330);
          }
          await scene.set({walker: at(id)}, 330);
          await scene.set({[id]: {cls: shades[i], pulse: true}}, 0);
          await wait(420);
        }
      }, 1600);
    }
  };

  /* ---------- One small scene per track, used by its card and its page ---------- */
  S.go = mini({
    e1: edge('main', 'ch'), e2: edge('ch', 'g1'), e3: edge('ch', 'g2'),
    main: tile(62, 88, 'main', {w: 88}), ch: tile(180, 88, 'chan', {cls: 'teal'}), g1: tile(298, 46, 'G1', {w: 80}), g2: tile(298, 138, 'G2', {w: 80}),
    a: dot(62, 80, {hide: true}), b: dot(62, 80, {hide: true})
  }, async scene => {
    await scene.set({a: {hide: false}, main: {cls: 'on'}}, 0);
    await scene.set({a: {x: 180}, e1: {cls: 'flow'}}, 700);
    await scene.set({b: {hide: false}}, 0);
    await Promise.all([scene.set({a: {x: 298, y: 38}, e2: {cls: 'flow'}}, 700), scene.set({b: {x: 180}}, 700)]);
    await scene.set({g1: {cls: 'on', pulse: true}}, 0);
    await scene.set({b: {x: 298, y: 130}, e3: {cls: 'flow'}}, 700);
    await scene.set({g2: {cls: 'on', pulse: true}}, 0);
  });
  S.rust = mini({
    e: edge('a', 'heap'), f: edge('b', 'heap', {hide: true}),
    a: tile(74, 48, 'a', {cls: 'on'}), b: tile(74, 140, 'b'), heap: tile(276, 88, '"book"', {w: 124, cls: 'teal'}),
    own: {kind: 'box', x: 176, y: 62, w: 64, h: 28, text: 'owner', size: 'small', shadow: false}
  }, async scene => {
    await wait(500);
    await scene.set({own: {y: 128}, e: {hide: true}, a: {dim: true, cls: ''}}, 800);
    await scene.set({f: {hide: false, cls: 'flow'}, b: {cls: 'on', pulse: true}}, 0);
  });
  S.linux = mini({
    e1: edge('g', 's', {arrow: true}), e2: edge('s', 'u', {arrow: true}),
    g: tile(66, 92, 'grep'), s: tile(180, 92, 'sort'), u: tile(294, 92, 'uniq'),
    ...Object.fromEntries([0, 1, 2, 3].map(i => ['d' + i, dot(18 + i * 26, 40, {cls: i % 2 ? 'muted' : '', r: 9})]))
  }, async scene => {
    await scene.set({g: {cls: 'on', pulse: true}}, 0);
    await scene.set({d1: {y: 160, dim: true}, d3: {y: 160, dim: true}, d0: {x: 54, y: 78}, d2: {x: 78, y: 78}}, 700);
    await scene.set({d0: {x: 168}, d2: {x: 192}, e1: {cls: 'flow'}}, 700);
    await scene.set({s: {cls: 'on', pulse: true}}, 0);
    await scene.set({d0: {x: 294}, d2: {x: 294}, e2: {cls: 'flow'}}, 700);
    await scene.set({u: {cls: 'ok', pulse: true}, d2: {hide: true}, d0: {text: '2'}}, 0);
  });
  S.git = mini({
    e1: edge('a', 'b'), e2: edge('b', 'd', {hide: true}), e3: edge('b', 'c', {hide: true, bend: 14}), e4: edge('d', 'm', {hide: true}), e5: edge('c', 'm', {hide: true, bend: 14}),
    a: dot(46, 70, {r: 16, text: 'A'}), b: dot(122, 70, {r: 16, text: 'B'}), d: dot(212, 70, {r: 16, text: 'D', hide: true}), c: dot(196, 146, {r: 16, text: 'C', cls: 'teal', hide: true}), m: dot(304, 70, {r: 16, text: 'M', cls: 'ok', hide: true}),
    main: {kind: 'box', x: 122, y: 26, w: 56, h: 26, text: 'main', size: 'small', cls: 'on', shadow: false}
  }, async scene => {
    await scene.set({c: {hide: false, pulse: true}, e3: {hide: false}}, 0); await wait(600);
    await scene.set({d: {hide: false, pulse: true}, e2: {hide: false}, main: {x: 212}}, 500); await wait(500);
    await scene.set({m: {hide: false, pulse: true}, e4: {hide: false}, e5: {hide: false}, main: {x: 304}}, 500);
  });
  S.networking = mini({
    e1: edge('you', 'net'), e2: edge('net', 'web'),
    you: tile(62, 92, 'you', {w: 88}), net: tile(180, 92, 'DNS', {w: 88}), web: tile(298, 92, 'web', {w: 88}),
    p: {kind: 'token', x: 62, y: 60, w: 58, r: 13, text: 'SYN', hide: true}
  }, async scene => {
    await scene.set({p: {hide: false, text: 'name?'}, you: {cls: 'on'}}, 0);
    await scene.set({p: {x: 180}, e1: {cls: 'flow'}}, 600);
    await scene.set({net: {cls: 'teal', pulse: true}, p: {text: 'IP', cls: 'teal'}}, 0);
    await scene.set({p: {x: 62}}, 600);
    await scene.set({p: {text: 'GET', cls: ''}, e2: {cls: 'flow'}}, 0);
    await scene.set({p: {x: 298}}, 900);
    await scene.set({web: {cls: 'ok', pulse: true}, p: {text: '200', cls: 'ok'}}, 0);
    await scene.set({p: {x: 62}}, 900);
  });
  const bars = [52, 104, 30, 82, 66];
  const barX = i => 72 + i * 54;
  S.algorithms = mini(Object.fromEntries(bars.map((h, i) => ['b' + i, {kind: 'box', x: barX(i), y: 160 - h / 2, w: 38, h, text: String(h / 2), size: 'small'}])), async scene => {
    const order = bars.map((h, i) => i);
    for (let pass = 0; pass < order.length; pass++) {
      for (let i = 0; i + 1 < order.length - pass; i++) {
        if (bars[order[i]] <= bars[order[i + 1]]) continue;
        const [p, q] = [order[i], order[i + 1]];
        await scene.set({['b' + p]: {cls: 'on', x: barX(i + 1)}, ['b' + q]: {cls: 'teal', x: barX(i)}}, 420);
        [order[i], order[i + 1]] = [q, p];
        await scene.set({['b' + p]: {cls: ''}, ['b' + q]: {cls: ''}}, 0);
      }
    }
    await scene.set(Object.fromEntries(order.map(i => ['b' + i, {cls: 'ok'}])), 0);
  });
  S['rest-api'] = mini({
    e: edge('c', 's'), c: tile(74, 96, 'client', {w: 106}), s: tile(286, 96, 'API', {w: 106}),
    p: {kind: 'token', x: 74, y: 62, w: 104, r: 14, text: 'GET /books', hide: true}
  }, async scene => {
    await scene.set({p: {hide: false}, c: {cls: 'on'}}, 0);
    await scene.set({p: {x: 276}, e: {cls: 'flow'}}, 1000);
    await scene.set({s: {cls: 'teal', pulse: true}}, 0); await wait(450);
    await scene.set({p: {text: '200 OK', cls: 'ok', w: 78}}, 0);
    await scene.set({p: {x: 74}}, 1000);
    await scene.set({c: {cls: 'ok', pulse: true}}, 0);
  });
  S.databases = mini({
    e1: edge('root', 'l'), e2: edge('root', 'r'),
    root: tile(92, 44, 'B-tree', {w: 100}), l: tile(48, 136, '1..50', {w: 78}), r: tile(140, 136, '51..', {w: 78}),
    ...Object.fromEntries([0, 1, 2, 3, 4].map(i => ['r' + i, {kind: 'box', x: 286, y: 32 + i * 34, w: 118, h: 26, text: ['12 | Lina', '31 | Omar', '64 | Sara', '73 | Noor', '88 | Adam'][i], size: 'small', shadow: false}])),
    t: dot(92, 36, {hide: true})
  }, async scene => {
    await scene.set({t: {hide: false}, root: {cls: 'on', pulse: true}}, 0); await wait(350);
    await scene.set({t: {x: 140, y: 128}, e2: {cls: 'flow'}}, 600);
    await scene.set({r: {cls: 'on', pulse: true}}, 0); await wait(250);
    await scene.set({t: {x: 216, y: 134}}, 500);
    await scene.set({r3: {cls: 'ok', pulse: true}}, 0);
  });
  S.devops = mini({
    e1: edge('code', 'img', {arrow: true}), e2: edge('img', 'run', {arrow: true}),
    code: tile(60, 100, 'git', {w: 86}), base: tile(180, 118, '', {w: 92, d: 12}), img: tile(180, 100, 'image', {w: 92, d: 12}), run: tile(300, 100, 'prod', {w: 86}),
    t: dot(60, 88, {hide: true})
  }, async scene => {
    await scene.set({t: {hide: false}, code: {cls: 'on'}}, 0);
    await scene.set({t: {x: 180}, e1: {cls: 'flow'}}, 700);
    await scene.set({t: {hide: true}, base: {cls: 'teal'}}, 0); await wait(250);
    await scene.set({img: {y: 82, cls: 'on'}}, 350);
    await scene.set({t: {hide: false, y: 72}}, 0);
    await scene.set({t: {x: 300, y: 88}, e2: {cls: 'flow'}}, 700);
    await scene.set({run: {cls: 'ok', pulse: true}, t: {hide: true}}, 0);
  });
  S['system-design'] = mini({
    e1: edge('lb', 's1'), e2: edge('lb', 's2'), e3: edge('lb', 's3'),
    lb: tile(84, 94, 'LB', {w: 104, cls: 'teal'}), s1: tile(278, 34, 'app', {w: 78}), s2: tile(278, 94, 'app', {w: 78}), s3: tile(278, 154, 'app', {w: 78}),
    a: dot(20, 60, {hide: true}), b: dot(20, 60, {hide: true}), c: dot(20, 60, {hide: true})
  }, async scene => {
    await scene.set({a: {hide: false}, b: {hide: false}, c: {hide: false}}, 0);
    await scene.set({a: {x: 84, y: 86}, b: {x: 84, y: 86}, c: {x: 84, y: 86}}, 500);
    await scene.set({a: {x: 278, y: 26}, b: {x: 278, y: 86}, c: {x: 278, y: 146}, e1: {cls: 'flow'}, e2: {cls: 'flow'}, e3: {cls: 'flow'}}, 900);
    await scene.set({s1: {cls: 'on', pulse: true}, s2: {cls: 'on', pulse: true}, s3: {cls: 'on', pulse: true}}, 0);
  });
  const said = ['Go', 'هي', 'لغة', 'سريعة'];
  S['ai-engineering'] = mini({
    e: edge('q', 'm'), q: {kind: 'box', x: 62, y: 60, w: 92, h: 36, text: 'ما هي Go؟', size: 'small'}, m: tile(210, 62, 'LLM', {w: 116, cls: 'teal'}),
    ...Object.fromEntries(said.map((word, i) => ['w' + i, {kind: 'box', x: 304 - i * 76, y: 158, w: 66, h: 32, text: word, size: 'small', hide: true}]))
  }, async scene => {
    await scene.set({q: {cls: 'on', pulse: true}, e: {cls: 'flow'}}, 0); await wait(700);
    for (const i of said.keys()) {
      await scene.set({m: {pulse: true, cls: 'on'}, ['w' + i]: {hide: false, pulse: true, cls: 'ok'}}, 0);
      await wait(420);
    }
  });
  S['ai-automation'] = mini({
    e1: edge('mail', 'ai', {arrow: true}), e2: edge('ai', 'ok', {arrow: true}), e3: edge('ok', 'done', {arrow: true}),
    mail: tile(48, 120, 'mail', {w: 80}), ai: tile(136, 70, 'AI', {w: 80}), ok: tile(224, 120, 'check', {w: 80}), done: tile(312, 70, 'done', {w: 80}),
    t: dot(48, 112, {hide: true})
  }, async scene => {
    await scene.set({t: {hide: false}, mail: {cls: 'on', pulse: true}}, 0); await wait(200);
    await scene.set({t: {x: 136, y: 62}, e1: {cls: 'flow'}}, 600);
    await scene.set({ai: {cls: 'teal', pulse: true}}, 0); await wait(350);
    await scene.set({t: {x: 224, y: 112}, e2: {cls: 'flow'}}, 600);
    await scene.set({ok: {cls: 'on', pulse: true}}, 0); await wait(350);
    await scene.set({t: {x: 312, y: 62}, e3: {cls: 'flow'}}, 600);
    await scene.set({done: {cls: 'ok', pulse: true}, t: {hide: true}}, 0);
  });

  /* ---------- Craft tracks: core concepts, clean code, design patterns ---------- */
  const letters = [['A', '01000001'], ['B', '01000010'], ['C', '01000011']];
  S['core-concepts'] = mini({
    ch: {kind: 'box', x: 180, y: 52, w: 60, h: 44, text: 'A', cls: 'on'},
    ...Object.fromEntries([...letters[0][1]].map((bit, i) => ['b' + i, {kind: 'box', x: 47 + i * 38, y: 128, w: 32, h: 40, text: bit, size: 'small', cls: bit === '1' ? 'teal' : ''}]))
  }, async scene => {
    for (const [letter, bits] of letters) {
      await scene.set({ch: {text: letter, pulse: true}, ...Object.fromEntries([...bits].map((bit, i) => ['b' + i, {text: bit, cls: bit === '1' ? 'teal' : ''}]))}, 0);
      await wait(900);
    }
  });
  S['clean-code'] = mini({
    a: {kind: 'box', x: 92, y: 60, w: 150, h: 34, text: 'd', size: 'small', cls: 'warn'},
    b: {kind: 'box', x: 258, y: 104, w: 150, h: 34, text: 'tmp2', size: 'small', cls: 'warn'},
    c: {kind: 'box', x: 130, y: 150, w: 150, h: 34, text: 'flag', size: 'small', cls: 'warn'}
  }, async scene => {
    await wait(500);
    await scene.set({a: {x: 180, y: 50, text: 'elapsedDays', cls: 'ok', pulse: true}}, 600);
    await scene.set({b: {x: 180, y: 100, text: 'orderTotal', cls: 'ok', pulse: true}}, 600);
    await scene.set({c: {x: 180, y: 150, text: 'isPaid', cls: 'ok', pulse: true}}, 600);
  });
  S['design-patterns'] = mini({
    e0: edge('ctx', 'port'), e1: edge('port', 's1'), e2: edge('port', 's2'), e3: edge('port', 's3'),
    ctx: tile(62, 90, 'ctx', {w: 84, cls: 'on'}), port: {kind: 'box', x: 178, y: 98, w: 70, h: 30, text: 'Cost()', size: 'small', shadow: false},
    s1: tile(298, 34, 'A', {w: 70}), s2: tile(298, 92, 'B', {w: 70}), s3: tile(298, 150, 'C', {w: 70}),
    t: dot(62, 82, {hide: true})
  }, async scene => {
    for (const [i, y] of [34, 92, 150].entries()) {
      await scene.set({t: {hide: false, x: 62, y: 82}, e0: {cls: 'flow'}}, 0);
      await scene.set({t: {x: 178, y: 98}}, 450);
      await scene.set({t: {x: 298, y: y - 8}, ['e' + (i + 1)]: {cls: 'flow'}}, 450);
      await scene.set({['s' + (i + 1)]: {cls: 'teal', pulse: true}}, 0);
      await wait(450);
      await scene.set({t: {hide: true}, ['s' + (i + 1)]: {cls: ''}, ['e' + (i + 1)]: {cls: 'muted'}}, 0);
    }
  });

  /* ---------- Capstone: the parts of the bookshop ---------- */
  S.capstone = {
    view: [644, 440],
    label: 'مكوّنات متجر الكتب: واجهة Go وقاعدة البيانات والذاكرة المؤقتة وأداة Rust والمساعد الذكي والأتمتة',
    items: {
      box: {kind: 'zone', x: 168, y: 20, w: 458, h: 400, title: 'docker compose'},
      e1: edge('web', 'api'), e2: edge('api', 'db'), e3: edge('api', 'cache'), e4: edge('api', 'ai'), e5: edge('rust', 'db'), e6: edge('auto', 'db'),
      web: {kind: 'tile', x: 76, y: 210, w: 110, top: 'client', label: 'العميل', info: 'متصفح أو تطبيق يرسل طلبات HTTPS. يشرحه مسار الشبكات وHTTP.'},
      api: {kind: 'tile', x: 290, y: 210, w: 128, d: 20, top: 'Go API', cls: 'on', label: 'واجهة المتجر', info: 'خدمة REST مكتوبة بـ Go. المراحل 3 و4 و6 من المشروع.'},
      db: {kind: 'tile', x: 470, y: 130, w: 104, top: 'SQL', cls: 'teal', label: 'PostgreSQL', info: 'الكتب والطلبات بقيود وفهارس ومعاملات. المرحلتان 2 و5.'},
      cache: {kind: 'tile', x: 470, y: 300, w: 104, top: 'cache', label: 'ذاكرة مؤقتة', info: 'تحفظ قراءات الفهرس المتكررة فتخفف الحمل عن القاعدة. المرحلة 6.'},
      ai: {kind: 'tile', x: 290, y: 82, w: 96, top: 'AI', label: 'المساعد', info: 'نموذج يطلب أداتين: البحث في الفهرس وحالة الطلب. المرحلة 8.'},
      rust: {kind: 'tile', x: 566, y: 222, w: 84, top: 'Rust', label: 'الاستيراد', info: 'أداة سطر أوامر تتحقق من ملف الفهرس وتحمّله. المرحلة 7.'},
      auto: {kind: 'tile', x: 290, y: 342, w: 96, top: 'auto', label: 'التوريد', info: 'تدفق يكتب مسودة طلب للمورّد وينتظر موافقتك. المرحلة 9.'},
      t: {kind: 'token', x: 76, y: 202, w: 60, r: 12, text: 'GET', hide: true}
    },
    run: scene => loop(scene, async () => {
      await scene.set({t: {hide: false}}, 0);
      await scene.set({t: {x: 290}, e1: {cls: 'flow'}}, 800);
      await scene.set({api: {pulse: true}, e3: {cls: 'flow'}}, 0);
      await scene.set({t: {x: 470, y: 292, text: 'miss', cls: 'muted'}}, 700);
      await scene.set({t: {x: 290, y: 202}}, 600);
      await scene.set({e2: {cls: 'flow'}, t: {text: 'SQL', cls: 'teal'}}, 0);
      await scene.set({t: {x: 470, y: 122}}, 700);
      await scene.set({db: {pulse: true}}, 0);
      await scene.set({t: {x: 290, y: 202, text: 'rows'}}, 700);
      await scene.set({t: {x: 76, text: '200', cls: 'ok'}}, 800);
      await scene.set({web: {cls: 'ok', pulse: true}}, 0);
    }, 1500)
  };

  /* ---------- First labs ---------- */
  const std = spec => ({view: [760, 420], mobileView: [0, 0, 440, 420], mobileHide: ['src'], ...spec});
  const src = (lines, title, y = 90) => ({kind: 'code', x: 452, y, w: 292, lines, title, hl: 0});
  const flow = {cls: 'flow'};
  const mute = {cls: 'muted'};

  L.rust = std({
    title: 'لمن هذه القيمة؟',
    items: {
      stack: {kind: 'zone', x: 18, y: 28, w: 180, h: 360, title: 'المكدس'}, heapz: {kind: 'zone', x: 232, y: 28, w: 196, h: 360, title: 'الكومة'},
      ea: {kind: 'edge', from: 'a', to: 'heap', hide: true}, eb: {kind: 'edge', from: 'b', to: 'heap', hide: true}, er: {kind: 'edge', from: 'r', to: 'b', hide: true, cls: 'teal', label: '&b'},
      a: {kind: 'box', x: 108, y: 104, w: 130, h: 46, title: 'a · String', text: 'ptr · len 4', size: 'small', hide: true},
      b: {kind: 'box', x: 108, y: 214, w: 130, h: 46, title: 'b · String', text: 'ptr · len 4', size: 'small', hide: true},
      r: {kind: 'box', x: 108, y: 322, w: 130, h: 46, sub: 'text · &String', text: 'count(&b)', size: 'small', cls: 'teal', hide: true},
      heap: {kind: 'tile', x: 330, y: 150, w: 130, top: '"book"', label: 'بيانات النص', sub: '4 بايت', hide: true},
      err: {kind: 'box', x: 222, y: 400, w: 380, h: 32, text: 'error[E0382]: borrow of moved value: `a`', size: 'small', cls: 'bad', hide: true},
      src: src(['let a = String::from("book");', 'let b = a;', 'println!("{a}");   // E0382', 'let n = count(&b);', 'println!("{b}: {n} bytes");', '}  // drop(b)'], 'main.rs')
    },
    steps: [
      {title: 'مالك واحد', learn: 'أين تعيش قيمة String', body: '<p>ينشئ <code>String::from</code> نصاً بياناته في الكومة. المتغير <code>a</code> في المكدس يحمل العنوان والطول والسعة، وهو <b>المالك</b> الوحيد.</p>', insight: 'لكل قيمة في Rust مالك واحد في كل لحظة. من هذه القاعدة تأتي بقية القواعد.', caption: ['a', 'يملك النص "book".'], frames: [{set: {src: {hl: 1}, heap: {hide: false}}, ms: 0, wait: 300}, {set: {a: {hide: false, cls: 'on', pulse: true}, ea: {hide: false}}}]},
      {title: 'الملكية تنتقل', tag: 'حركة', learn: 'النقل move', body: '<p>السطر <code>let b = a;</code> ينقل الملكية. تُنسخ البيانات الصغيرة في المكدس فقط، وتبقى بيانات الكومة في مكانها، ولا يعود <code>a</code> صالحاً.</p>', caption: ['b', 'صار المالك، وa لم يعد صالحاً.'], frames: [{set: {src: {hl: 2}, b: {hide: false}}, ms: 0, wait: 300}, {set: {ea: {hide: true}, eb: {hide: false}, a: {cls: '', dim: true}, b: {cls: 'on', pulse: true}}}]},
      {title: 'المترجم يمنع الخطأ', tag: 'تحذير', tagClass: 'warn', learn: 'خطأ قبل التشغيل', body: '<p>استخدام <code>a</code> بعد النقل يوقف الترجمة بالخطأ E0382. لو سُمح به لصار للنص مالكان، ولحُررت ذاكرته مرتين.</p>', insight: 'اقرأ الرسالة حتى نهايتها: يقترح المترجم هنا <code>a.clone()</code> إن كنت تريد نسخة مستقلة فعلاً.', caption: ['E0382', 'borrow of moved value: a'], frames: [{set: {src: {hl: 3}, a: {cls: 'bad', dim: false, pulse: true}, err: {hide: false}}}]},
      {title: 'الاستعارة', tag: 'حركة', learn: 'القراءة دون امتلاك', body: '<p>يمرر <code>count(&amp;b)</code> مرجعاً. تقرأ الدالة النص عبره ثم ينتهي المرجع، ويبقى <code>b</code> هو المالك.</p>', insight: 'يسمح المترجم بعدة مراجع للقراءة معاً، أو بمرجع واحد للتعديل، ولا يجمع بينهما.', caption: ['&b', 'قراءة مؤقتة بلا نقل للملكية.'], frames: [{set: {err: {hide: true}, a: {cls: '', dim: true}, src: {hl: 4}, r: {hide: false, pulse: true}, er: {hide: false}}}]},
      {title: 'التحرير عند نهاية النطاق', tag: 'نتيجة', tagClass: 'ok', learn: 'من يحرر الذاكرة ومتى', body: '<p>عند القوس الأخير يخرج <code>b</code> من نطاقه، فيستدعي Rust الدالة <code>drop</code> وتُحرَّر ذاكرة النص. لا جامع قمامة ولا <code>free</code> يدوي.</p>', caption: ['drop(b)', 'تحررت الذاكرة في موضع معروف.'], frames: [{set: {src: {hl: 6}, r: {hide: true}, er: {hide: true}}, wait: 400}, {set: {b: {cls: '', dim: true}, eb: {hide: true}, heap: {dim: true, cls: 'ok'}}}]},
      {kind: 'code', title: 'شغّله بنفسك', tag: 'كود', tagClass: 'code', learn: 'البرنامج كاملاً وناتجه', body: '<p>احفظ الملف باسم <code>main.rs</code> ثم ترجمه وشغّله. بدّل السطر الأخير إلى <code>println!("{a}")</code> لترى الخطأ بنفسك.</p>', language: 'rust', file: 'main.rs', command: 'rustc main.rs && ./main', output: 'book: 4 bytes', code: 'fn count(text: &String) -> usize {\n    text.len()\n}\n\nfn main() {\n    let a = String::from("book");\n    let b = a;\n    let n = count(&b);\n    println!("{b}: {n} bytes");\n}'}
    ]
  });

  const log = ['10.0.0.7 /books 200', '10.0.0.9 /cart 500', '10.0.0.7 /cart 500', '10.0.0.4 /books 200', '10.0.0.9 /pay 500', '10.0.0.4 /cart 200'];
  const ips = {1: '10.0.0.9', 2: '10.0.0.7', 4: '10.0.0.9'};
  const rowY = i => 74 + i * 46;
  L.linux = std({
    title: 'سطر واحد يحلل سجلاً',
    items: {
      ...Object.fromEntries(log.map((line, i) => ['l' + i, {kind: 'box', x: 220, y: rowY(i), w: 250, h: 34, text: line, size: 'small', shadow: false}])),
      out: {kind: 'term', x: 90, y: 150, w: 260, lines: [], title: 'report.txt', hide: true},
      src: src(["grep ' 500$' access.log \\", "  | cut -d' ' -f1 \\", '  | sort \\', '  | uniq -c \\', '  | sort -rn > report.txt'], 'terminal', 120)
    },
    steps: [
      {title: 'السجل', learn: 'السؤال قبل الأمر', body: '<p>كل سطر في <code>access.log</code> طلب واحد: عنوان العميل ثم المسار ثم رمز الحالة. نريد أن نعرف أي عميل يصيبه الخطأ 500 أكثر من غيره.</p>', caption: ['access.log', '6 طلبات.'], frames: [{set: {l0: {pulse: true}}}]},
      {title: 'grep يصفّي', tag: 'حركة', learn: 'اختيار الأسطر', body: "<p>يُبقي <code>grep ' 500$'</code> الأسطر التي تنتهي بالرقم 500. العلامة <code>$</code> تعني نهاية السطر، فلا يختلط الرمز برقم داخل المسار.</p>", caption: ['grep', 'بقيت 3 أسطر من 6.'], frames: [{set: {src: {hl: 1}, l1: {cls: 'on'}, l2: {cls: 'on'}, l4: {cls: 'on'}}, wait: 500}, {set: {l0: {hide: true}, l3: {hide: true}, l5: {hide: true}, l1: {y: 130}, l2: {y: 190}, l4: {y: 250}}, ms: 700}]},
      {title: 'cut يأخذ العمود', learn: 'اختيار الحقول', body: "<p>يقسم <code>cut -d' ' -f1</code> كل سطر عند المسافة ويمرر الحقل الأول فقط: عنوان العميل.</p>", insight: 'كل أمر يستلم أسطراً ويخرج أسطراً. هذا الاتفاق البسيط هو ما يجعل وصل الأوامر ممكناً.', caption: ['cut -f1', 'العنوان فقط.'], frames: [{set: {src: {hl: 2}, ...Object.fromEntries(Object.entries(ips).map(([i, ip]) => ['l' + i, {text: ip, w: 130, cls: 'teal', pulse: true}]))}}]},
      {title: 'sort ثم uniq -c', tag: 'حركة', learn: 'العدّ بعد الترتيب', body: '<p>يعدّ <code>uniq -c</code> الأسطر المتطابقة <b>المتجاورة</b> فقط، لذلك يسبقه <code>sort</code> ليجمع العناوين المتشابهة.</p>', caption: ['uniq -c', '10.0.0.9 تكرر مرتين.'], frames: [{set: {src: {hl: 3}, l2: {y: 130}, l1: {y: 190}}, ms: 700, wait: 500}, {set: {src: {hl: 4}, l4: {y: 190}}, ms: 500}, {set: {l4: {hide: true}, l1: {text: '2  10.0.0.9', cls: 'on', pulse: true}, l2: {text: '1  10.0.0.7'}}}]},
      {title: 'الحفظ في ملف', tag: 'نتيجة', tagClass: 'ok', learn: 'الترتيب والتوجيه', body: '<p>يرتب <code>sort -rn</code> الأعداد من الأكبر إلى الأصغر، ثم يكتب <code>&gt;</code> الناتج في <code>report.txt</code> بدل الشاشة.</p>', insight: 'يستبدل <code>&gt;</code> محتوى الملف الموجود. للإضافة في نهايته استخدم <code>&gt;&gt;</code>.', caption: ['report.txt', 'العميل 10.0.0.9 في الأعلى.'], frames: [{set: {src: {hl: 5}, l1: {y: 130}, l2: {y: 190}}, ms: 600, wait: 400}, {set: {l1: {hide: true}, l2: {hide: true}, out: {hide: false, lines: ['2 10.0.0.9', '1 10.0.0.7']}}}]},
      {kind: 'code', title: 'شغّله بنفسك', tag: 'كود', tagClass: 'code', learn: 'الأمر كاملاً وناتجه', body: '<p>أنشئ الملف <code>access.log</code> بالأسطر الستة، ثم نفّذ الأمر.</p>', language: 'text', file: 'access.log', command: "grep ' 500$' access.log | cut -d' ' -f1 | sort | uniq -c | sort -rn", output: '      2 10.0.0.9\n      1 10.0.0.7', code: log.join('\n')}
    ]
  });

  L.git = std({
    title: 'فرع ودمج',
    items: {
      e1: {kind: 'edge', from: 'b', to: 'a', hide: true}, e2: {kind: 'edge', from: 'c', to: 'b', hide: true, cls: 'teal'}, e3: {kind: 'edge', from: 'd', to: 'b', hide: true}, e4: {kind: 'edge', from: 'm', to: 'd', hide: true}, e5: {kind: 'edge', from: 'm', to: 'c', hide: true, cls: 'teal'},
      a: {kind: 'token', x: 60, y: 170, r: 22, text: 'A', hide: true}, b: {kind: 'token', x: 155, y: 170, r: 22, text: 'B', hide: true},
      c: {kind: 'token', x: 255, y: 290, r: 22, text: 'C', cls: 'teal', hide: true}, d: {kind: 'token', x: 270, y: 170, r: 22, text: 'D', hide: true}, m: {kind: 'token', x: 380, y: 170, r: 22, text: 'M', cls: 'ok', hide: true},
      main: {kind: 'box', x: 60, y: 112, w: 66, h: 30, text: 'main', size: 'small', cls: 'on', shadow: false, hide: true}, feature: {kind: 'box', x: 155, y: 348, w: 84, h: 30, text: 'feature', size: 'small', cls: 'teal', shadow: false, hide: true},
      head: {kind: 'box', x: 60, y: 70, w: 62, h: 28, text: 'HEAD', size: 'small', shadow: false, hide: true},
      src: src(['git commit -m A', 'git commit -m B', 'git switch -c feature', 'git commit -m C', 'git switch main', 'git commit -m D', 'git merge -m M feature'], 'terminal')
    },
    steps: [
      {title: 'لقطات متصلة', learn: 'ما هو commit', body: '<p>كل <code>commit</code> لقطة لملفات المشروع، ومعها إشارة إلى اللقطة السابقة. الأسهم هنا تشير إلى الأب، لأن اللقطة B هي التي تعرف A.</p>', insight: 'الفرع <code>main</code> ليس صندوقاً للقطات، بل اسم يشير إلى آخر واحدة منها.', caption: ['main', 'يتحرك مع كل لقطة جديدة.'], frames: [{set: {src: {hl: 1}, a: {hide: false, pulse: true}, main: {hide: false}, head: {hide: false}}, wait: 600}, {set: {src: {hl: 2}, b: {hide: false, pulse: true}, e1: {hide: false}, main: {x: 155}, head: {x: 155}}, ms: 600}]},
      {title: 'فرع جديد', tag: 'حركة', learn: 'الفرع مؤشر', body: '<p>ينشئ <code>git switch -c feature</code> اسماً جديداً يشير إلى B، وينقل <code>HEAD</code> إليه. لم يُنسخ أي ملف.</p>', caption: ['feature', 'يشير إلى B مثل main.'], frames: [{set: {src: {hl: 3}, feature: {hide: false, x: 155, y: 228, pulse: true}}, ms: 0, wait: 500}, {set: {head: {y: 268}}, ms: 600}]},
      {title: 'العمل على الفرع', learn: 'أي فرع يتحرك', body: '<p>اللقطة C تُضاف إلى الفرع الذي يشير إليه <code>HEAD</code>، فيتحرك <code>feature</code> وحده ويبقى <code>main</code> عند B.</p>', caption: ['C', 'على feature فقط.'], frames: [{set: {src: {hl: 4}, c: {hide: false, pulse: true}, e2: {hide: false}, feature: {x: 255, y: 338}, head: {x: 255, y: 376}}, ms: 700}]},
      {title: 'خطان متوازيان', tag: 'حركة', learn: 'التاريخ يتفرع', body: '<p>نعود إلى <code>main</code> ونضيف D. صار التاريخ خطين يبدآن من B، ولا يعرف أي منهما بالآخر.</p>', caption: ['D', 'على main بعد التفرع.'], frames: [{set: {src: {hl: 5}, head: {x: 155, y: 70}}, ms: 600, wait: 400}, {set: {src: {hl: 6}, d: {hide: false, pulse: true}, e3: {hide: false}, main: {x: 270}, head: {x: 270}}, ms: 600}]},
      {title: 'الدمج', tag: 'نتيجة', tagClass: 'ok', learn: 'لقطة لها أبوان', body: '<p>ينشئ <code>git merge feature</code> اللقطة M وأبواها D وC. لو لم توجد D لاكتفى Git بنقل <code>main</code> إلى C، وهذا هو fast-forward.</p>', insight: 'إذا عدّل الفرعان السطر نفسه يتوقف الدمج ويطلب منك أن تختار. هذا هو التعارض.', caption: ['M', 'تجمع الخطين.'], frames: [{set: {src: {hl: 7}, m: {hide: false, pulse: true}, e4: {hide: false}, e5: {hide: false}, main: {x: 380}, head: {x: 380}}, ms: 700}]},
      {kind: 'code', title: 'شاهد الرسم في الطرفية', tag: 'كود', tagClass: 'code', learn: 'قراءة git log --graph', body: '<p>بعد تنفيذ الأوامر يرسم Git التاريخ نفسه من الأحدث إلى الأقدم. قبل كل <code>commit</code> أضف ملفاً جديداً بـ <code>git add</code>.</p>', language: 'text', file: 'commands.txt', command: 'git log --graph --format=%s', output: '*   M\n|\\\n| * C\n* | D\n|/\n* B\n* A', code: 'git init -b main\necho A > A && git add . && git commit -m A\necho B > B && git add . && git commit -m B\ngit switch -c feature\necho C > C && git add . && git commit -m C\ngit switch main\necho D > D && git add . && git commit -m D\ngit merge -m M feature'}
    ]
  });

  const hop = (from, to, more) => ({p: {x: from, hide: false, ...more}});
  L.networking = std({
    title: 'رحلة طلب HTTPS',
    items: {
      e1: {kind: 'edge', from: 'you', to: 'dns', arrow: false, cls: 'muted'}, e2: {kind: 'edge', from: 'you', to: 'web', arrow: false, cls: 'muted'},
      you: {kind: 'tile', x: 80, y: 250, w: 112, top: 'you', label: 'المتصفح'}, dns: {kind: 'tile', x: 250, y: 90, w: 104, top: 'DNS', label: 'محلل الأسماء'}, web: {kind: 'tile', x: 350, y: 250, w: 118, top: 'web', label: 'shop.example', sub: '203.0.113.10'},
      p: {kind: 'token', x: 80, y: 214, w: 96, r: 14, text: '', hide: true}, clock: {kind: 'box', x: 215, y: 370, w: 180, h: 38, text: '0 ms', title: '', cls: 'warn'},
      lock: {kind: 'box', x: 215, y: 296, w: 110, h: 28, text: 'TLS 1.3', size: 'small', cls: 'ok', shadow: false, hide: true},
      src: src(['1. DNS   shop.example -> IP', '2. TCP   SYN / SYN-ACK / ACK', '3. TLS   keys + certificate', '4. HTTP  GET /books', '5. HTTP  200 OK + first byte'], 'https://shop.example/books', 120)
    },
    steps: [
      {title: 'الاسم إلى عنوان', tag: 'حركة', learn: 'دور DNS', body: '<p>يسأل جهازك محلل DNS عن <code>shop.example</code> فيعود بعنوان IP. تُحفظ الإجابة مدة TTL، فلا يتكرر السؤال مع كل طلب.</p>', caption: ['DNS', '203.0.113.10'], frames: [{set: {src: {hl: 1}, ...hop(80, 250, {y: 214, text: 'name?', cls: ''}), e1: flow}, ms: 0}, {set: {p: {x: 250, y: 56}}, ms: 800}, {set: {dns: {cls: 'teal', pulse: true}, p: {text: 'IP', cls: 'teal'}}, ms: 0, wait: 250}, {set: {p: {x: 80, y: 214}}, ms: 800}, {set: {e1: mute, p: {hide: true}}}]},
      {title: 'مصافحة TCP', tag: 'حركة', learn: 'فتح الاتصال', body: '<p>يرسل العميل SYN، ويرد الخادم SYN-ACK، ثم يؤكد العميل بـ ACK. بعد رحلة ذهاب وإياب واحدة يستطيع العميل إرسال البيانات. نفترض هنا أن الرحلة 40ms.</p>', caption: ['TCP', 'رحلة واحدة: 40ms'], frames: [{set: {src: {hl: 2}, dns: {cls: ''}, e2: flow, ...hop(80, 350, {y: 214, text: 'SYN', cls: ''})}, ms: 0}, {set: {p: {x: 350}}, ms: 700}, {set: {p: {text: 'SYN-ACK', cls: 'teal'}}, ms: 0}, {set: {p: {x: 80}}, ms: 700}, {set: {clock: {text: '40 ms', pulse: true}, p: {text: 'ACK', cls: ''}}}]},
      {title: 'مصافحة TLS', tag: 'أمان', learn: 'الهوية والتشفير', body: '<p>يتفق الطرفان على مفاتيح التشفير، ويثبت الخادم هويته بشهادة موقعة. في TLS 1.3 يكلف ذلك رحلة واحدة.</p>', insight: 'التشفير وحده لا يكفي. الشهادة هي ما يؤكد أنك تتحدث مع shop.example فعلاً.', caption: ['TLS 1.3', 'رحلة ثانية: 80ms'], frames: [{set: {src: {hl: 3}, p: {text: 'hello', cls: ''}}, ms: 0}, {set: {p: {x: 350}}, ms: 700}, {set: {p: {text: 'cert', cls: 'teal'}}, ms: 0}, {set: {p: {x: 80}}, ms: 700}, {set: {lock: {hide: false, pulse: true}, clock: {text: '80 ms', pulse: true}}}]},
      {title: 'الطلب والرد', tag: 'نتيجة', tagClass: 'ok', learn: 'أول بايت', body: '<p>الآن فقط يُرسل <code>GET /books</code>. يصل أول بايت من الرد بعد رحلة ثالثة، أي 120ms، مضافاً إليها وقت DNS ووقت المعالجة في الخادم.</p>', caption: ['200 OK', 'أول بايت بعد 120ms تقريباً.'], frames: [{set: {src: {hl: 4}, p: {text: 'GET /books', cls: ''}}, ms: 0}, {set: {p: {x: 350}}, ms: 700}, {set: {src: {hl: 5}, web: {cls: 'on', pulse: true}, p: {text: '200 OK', cls: 'ok'}}, ms: 0, wait: 250}, {set: {p: {x: 80}}, ms: 700}, {set: {clock: {text: '120 ms', pulse: true, cls: 'on'}, you: {cls: 'ok', pulse: true}}}]},
      {title: 'الطلب التالي أسرع', learn: 'إعادة استخدام الاتصال', body: '<p>الاتصال ما زال مفتوحاً والمفاتيح جاهزة، فيحتاج الطلب الثاني رحلة واحدة: 40ms بدل 120ms.</p>', insight: 'في برنامجك أعد استخدام عميل HTTP نفسه بدل إنشاء عميل لكل طلب، وإلا دفعت ثمن المصافحة كل مرة.', caption: ['keep-alive', '40ms فقط.'], frames: [{set: {web: {cls: ''}, you: {cls: ''}, clock: {text: '0 ms', cls: 'warn'}, p: {text: 'GET /cart', cls: ''}}, ms: 0}, {set: {p: {x: 350}}, ms: 600}, {set: {p: {text: '200 OK', cls: 'ok'}}, ms: 0}, {set: {p: {x: 80}}, ms: 600}, {set: {clock: {text: '40 ms', cls: 'ok', pulse: true}}}]},
      {kind: 'code', title: 'HTTP بيديك', tag: 'كود', tagClass: 'code', learn: 'HTTP نص فوق TCP', body: '<p>ضع ملفاً اسمه <code>books.txt</code> فيه السطر The Go Workshop، وشغّل <code>python3 -m http.server 8000</code> في المجلد نفسه. ثم أرسل الطلب بنفسك فوق اتصال TCP.</p>', insight: 'خادم Python البسيط يرد بالإصدار HTTP/1.0 حتى لو طلبت 1.1.', language: 'python', file: 'raw_http.py', command: 'python3 raw_http.py', output: 'HTTP/1.0 200 OK\nThe Go Workshop', code: 'import socket\n\nrequest = (\n    "GET /books.txt HTTP/1.1\\r\\n"\n    "Host: localhost\\r\\n"\n    "Connection: close\\r\\n"\n    "\\r\\n"\n)\nwith socket.create_connection(("localhost", 8000)) as conn:\n    conn.sendall(request.encode())\n    reply = b"".join(iter(lambda: conn.recv(1024), b""))\n\nhead, body = reply.split(b"\\r\\n\\r\\n", 1)\nprint(head.decode().splitlines()[0])\nprint(body.decode().strip())'}
    ]
  });

  const ids = [3, 8, 12, 17, 23, 31, 42, 56];
  const idX = i => 40 + i * 51;
  const cells = (test, change) => Object.fromEntries(ids.map((v, i) => ['n' + i, test(i) ? change : null]).filter(entry => entry[1]));
  L.algorithms = std({
    title: 'البحث الثنائي',
    items: {
      ...Object.fromEntries(ids.map((v, i) => ['n' + i, {kind: 'box', x: idX(i), y: 190, w: 46, h: 50, text: String(v), sub: '[' + i + ']'}])),
      lo: {kind: 'token', x: idX(0), y: 290, w: 40, r: 14, text: 'lo', cls: 'teal'}, hi: {kind: 'token', x: idX(7), y: 290, w: 40, r: 14, text: 'hi', cls: 'teal'}, mid: {kind: 'token', x: idX(3), y: 116, w: 48, r: 14, text: 'mid', hide: true},
      want: {kind: 'box', x: 218, y: 50, w: 150, h: 38, text: 'want = 31', cls: 'warn'}, count: {kind: 'text', x: 218, y: 370, text: '0 مقارنات', tcls: 't-big'},
      src: src(['lo, hi := 0, len(ids)-1', 'for lo <= hi {', '\tmid := lo + (hi-lo)/2', '\tswitch {', '\tcase ids[mid] == want:', '\t\treturn mid', '\tcase ids[mid] < want:', '\t\tlo = mid + 1', '\tdefault:', '\t\thi = mid - 1', '\t}', '}'], 'search.go', 60)
    },
    steps: [
      {title: 'المجال كله', learn: 'lo وhi يحددان المجال', body: '<p>القائمة مرتبة، ونبحث عن 31. يشير <code>lo</code> و<code>hi</code> إلى طرفي المجال الذي ما زال يمكن أن يحتوي الهدف.</p>', insight: 'الترتيب شرط أساسي. بدونه لا يخبرك فحص عنصر واحد بشيء عن بقية العناصر.', caption: ['lo = 0, hi = 7', '8 عناصر محتملة.'], frames: [{set: {src: {hl: 1}, lo: {pulse: true}, hi: {pulse: true}}}]},
      {title: 'افحص الوسط', tag: 'حركة', learn: 'مقارنة تستبعد النصف', body: '<p><code>mid = 0 + (7-0)/2 = 3</code> والقيمة هناك 17. هي أصغر من 31، فكل ما قبلها أصغر أيضاً ويمكن استبعاده.</p>', caption: ['ids[3] = 17', 'أصغر من 31: استبعد اليسار.'], frames: [{set: {src: {hl: 3}, mid: {hide: false}, n3: {cls: 'on', pulse: true}, count: {text: 'مقارنة واحدة'}}, wait: 700}, {set: {src: {hl: 8}, ...cells(i => i <= 3, {dim: true, cls: ''}), lo: {x: idX(4)}}, ms: 700}]},
      {title: 'مرة أخرى', tag: 'نتيجة', tagClass: 'ok', learn: 'الوصول إلى الهدف', body: '<p>المجال الآن من 4 إلى 7، والوسط <code>4 + 3/2 = 5</code>. القيمة 31 هي الهدف، فتعيد الدالة الفهرس 5 بعد مقارنتين.</p>', caption: ['ids[5] = 31', 'وُجد عند الفهرس 5.'], frames: [{set: {src: {hl: 3}, mid: {x: idX(5)}}, ms: 600}, {set: {src: {hl: 6}, n5: {cls: 'ok', pulse: true}, count: {text: 'مقارنتان'}}}]},
      {title: 'مقارنة بالبحث الخطي', learn: 'لماذا O(log n)', body: '<p>البحث من البداية يفحص 6 عناصر ليصل إلى 31. الفرق صغير هنا، لكنه يكبر مع الحجم: مليون عنصر يحتاج 20 خطوة على الأكثر بدل مليون.</p>', insight: 'كل خطوة تقسم المجال على اثنين، و2 أس 20 يتجاوز المليون.', caption: ['خطي', '6 فحوص للوصول إلى الهدف نفسه.'], frames: [{set: {mid: {hide: true}, lo: {hide: true}, hi: {hide: true}, ...cells(() => true, {dim: false, cls: ''}), count: {text: '0 فحوص'}}, ms: 0, wait: 300}, ...[0, 1, 2, 3, 4, 5].map(i => ({set: {['n' + i]: {cls: i === 5 ? 'ok' : 'on', pulse: true}, count: {text: 'الفحص ' + (i + 1)}}, ms: 0, wait: 300}))]},
      {kind: 'code', title: 'شغّله بنفسك', tag: 'كود', tagClass: 'code', learn: 'البرنامج كاملاً وناتجه', body: '<p>تطبع الدالة المجال في كل خطوة، فتقارن الناتج بما رأيته في الرسم. جرّب البحث عن 40 غير الموجودة.</p>', language: 'go', file: 'main.go', command: 'go run main.go', output: 'lo=0 hi=7 mid=3 value=17\nlo=4 hi=7 mid=5 value=31\nindex: 5', code: 'package main\n\nimport "fmt"\n\nfunc search(ids []int, want int) int {\n\tlo, hi := 0, len(ids)-1\n\tfor lo <= hi {\n\t\tmid := lo + (hi-lo)/2\n\t\tfmt.Printf("lo=%d hi=%d mid=%d value=%d\\n", lo, hi, mid, ids[mid])\n\t\tswitch {\n\t\tcase ids[mid] == want:\n\t\t\treturn mid\n\t\tcase ids[mid] < want:\n\t\t\tlo = mid + 1\n\t\tdefault:\n\t\t\thi = mid - 1\n\t\t}\n\t}\n\treturn -1\n}\n\nfunc main() {\n\tids := []int{3, 8, 12, 17, 23, 31, 42, 56}\n\tfmt.Println("index:", search(ids, 31))\n}'}
    ]
  });

  L['rest-api'] = std({
    title: 'رحلة طلب واحد',
    items: {
      e1: {kind: 'edge', from: 'client', to: 'router', arrow: false, cls: 'muted'}, e2: {kind: 'edge', from: 'router', to: 'handler', arrow: false, cls: 'muted'}, e3: {kind: 'edge', from: 'handler', to: 'store', arrow: false, cls: 'muted'},
      client: {kind: 'tile', x: 90, y: 90, w: 112, top: 'curl', label: 'العميل'}, router: {kind: 'tile', x: 330, y: 90, w: 112, top: 'mux', label: 'الموجّه'}, handler: {kind: 'tile', x: 330, y: 280, w: 124, top: 'getBook', topSize: 14, label: 'المعالج'}, store: {kind: 'tile', x: 90, y: 280, w: 112, top: 'books', label: 'البيانات'},
      p: {kind: 'token', x: 90, y: 54, w: 120, r: 14, text: 'GET /books/2', hide: true},
      src: src(['GET /books/2 HTTP/1.1', 'Host: localhost:8080', 'Accept: application/json'], 'request', 40),
      res: {kind: 'code', x: 452, y: 190, w: 292, lines: ['HTTP/1.1 200 OK', 'Content-Type: application/json', '', '{"id":"2","title":"The Go Workshop"}'], title: 'response', hl: 0, hide: true},
      bad: {kind: 'code', x: 452, y: 190, w: 292, lines: ['HTTP/1.1 404 Not Found', 'Content-Type: application/problem+json', '', '{"status":404,"title":"Book not found"}'], title: 'response', hl: 0, hide: true}
    },
    mobileHide: ['src', 'res', 'bad'],
    steps: [
      {title: 'الطلب', learn: 'ما الذي يرسله العميل', body: '<p>الطلب نص منظم: طريقة <code>GET</code>، وعنوان المورد <code>/books/2</code>، ثم ترويسات تصف ما يقبله العميل.</p>', insight: 'العنوان اسم لشيء، والطريقة هي الفعل. لذلك نكتب <code>GET /books/2</code> لا <code>/getBook?id=2</code>.', caption: ['GET /books/2', 'أريد الكتاب رقم 2.'], frames: [{set: {src: {hl: 1}, client: {cls: 'on', pulse: true}, p: {hide: false}}}]},
      {title: 'التوجيه', tag: 'حركة', learn: 'اختيار المعالج', body: '<p>يقارن الموجّه الطريقة والمسار بالأنماط المسجلة. النمط <code>GET /books/{id}</code> يطابق، فيستخرج <code>id = 2</code> ويستدعي المعالج.</p>', caption: ['GET /books/{id}', 'id = 2'], frames: [{set: {e1: flow, p: {x: 330}}, ms: 900}, {set: {router: {cls: 'on', pulse: true}, client: {cls: ''}}, wait: 300}, {set: {e2: flow, p: {y: 244, text: 'id = 2', w: 76}}, ms: 700}]},
      {title: 'المعالج والبيانات', tag: 'حركة', learn: 'من المعرّف إلى المورد', body: '<p>يبحث المعالج عن الكتاب بالمعرّف. في مثالنا <code>map</code> في الذاكرة، وفي الخدمة الحقيقية استعلام على قاعدة البيانات.</p>', caption: ['books["2"]', 'وُجد الكتاب.'], frames: [{set: {handler: {cls: 'on', pulse: true}, router: {cls: ''}, e3: flow, p: {x: 90}}, ms: 800}, {set: {store: {cls: 'teal', pulse: true}, p: {text: 'Book', cls: 'teal'}}, wait: 300}, {set: {p: {x: 330}}, ms: 800}]},
      {title: 'الرد', tag: 'نتيجة', tagClass: 'ok', learn: 'حالة وترويسات وجسم', body: '<p>يكتب المعالج نوع المحتوى ثم JSON. رمز الحالة 200 يخبر العميل بالنجاح قبل أن يقرأ الجسم.</p>', caption: ['200 OK', 'application/json'], frames: [{set: {store: {cls: ''}, p: {text: '200 OK', cls: 'ok', y: 54}}, ms: 700}, {set: {p: {x: 90}, res: {hide: false, hl: 1}}, ms: 800}, {set: {client: {cls: 'ok', pulse: true}, handler: {cls: ''}}}]},
      {title: 'حين لا يوجد المورد', tag: 'تحذير', tagClass: 'warn', learn: 'خطأ يفهمه البرنامج', body: '<p>طلب <code>/books/99</code> يمر بالطريق نفسه، لكن البحث لا يجد شيئاً. نرد 404 بجسم من نوع <code>application/problem+json</code> كما تعرّفه RFC 9457.</p>', insight: 'رد 200 يحمل رسالة خطأ يجبر كل عميل على تحليل النص. دع رمز الحالة يقول الحقيقة.', caption: ['404 Not Found', 'المسار صحيح والمورد غائب.'], frames: [{set: {res: {hide: true}, client: {cls: ''}, src: {lines: ['GET /books/99 HTTP/1.1', 'Host: localhost:8080', 'Accept: application/json'], hl: 1}, p: {text: 'GET /books/99', cls: '', x: 90, y: 54, w: 126}}, ms: 0}, {set: {p: {x: 330}}, ms: 600}, {set: {p: {y: 244}}, ms: 500}, {set: {p: {x: 90}}, ms: 600}, {set: {store: {cls: 'bad', pulse: true}, p: {text: '404', cls: 'bad', w: 56}}, wait: 300}, {set: {p: {y: 54}, bad: {hide: false, hl: 1}}, ms: 700}]},
      {kind: 'code', title: 'شغّله بنفسك', tag: 'كود', tagClass: 'code', learn: 'الخادم كاملاً وناتجه', body: '<p>شغّل الخادم في نافذة بالأمر <code>go run main.go</code>، ثم اطلب من نافذة أخرى. جرّب أيضاً <code>curl -i -X DELETE localhost:8080/books/2</code> وسترى 405 مع ترويسة <code>Allow</code>.</p>', language: 'go', file: 'main.go', command: 'curl -s localhost:8080/books/2 && curl -s localhost:8080/books/99', output: '{"id":"2","title":"The Go Workshop"}\n{"status":404,"title":"Book not found"}', code: 'package main\n\nimport (\n\t"encoding/json"\n\t"net/http"\n)\n\ntype Book struct {\n\tID    string `json:"id"`\n\tTitle string `json:"title"`\n}\n\nvar books = map[string]Book{"2": {ID: "2", Title: "The Go Workshop"}}\n\nfunc getBook(w http.ResponseWriter, r *http.Request) {\n\tbook, ok := books[r.PathValue("id")]\n\tif !ok {\n\t\tw.Header().Set("Content-Type", "application/problem+json")\n\t\tw.WriteHeader(http.StatusNotFound)\n\t\tjson.NewEncoder(w).Encode(map[string]any{"title": "Book not found", "status": 404})\n\t\treturn\n\t}\n\tw.Header().Set("Content-Type", "application/json")\n\tjson.NewEncoder(w).Encode(book)\n}\n\nfunc main() {\n\thttp.HandleFunc("GET /books/{id}", getBook)\n\thttp.ListenAndServe(":8080", nil)\n}'}
    ]
  });

  const emails = ['user12', 'user31', 'user48', 'user55', 'user73', 'user88'];
  const dbY = i => 84 + i * 50;
  const seq = [0, 1, 2, 3, 4, 5].map(i => ({set: {scan: {hide: false, y: dbY(i)}, ['r' + i]: {cls: i === 4 ? 'ok' : 'on', pulse: true}, ...(i ? {['r' + (i - 1)]: {cls: i - 1 === 4 ? 'ok' : '', dim: i - 1 !== 4}} : {}), n: {text: 'صفوف مفحوصة: ' + (i + 1)}}, ms: 260, wait: 160}));
  L.databases = std({
    title: 'الفهرس يختصر الطريق',
    items: {
      e1: {kind: 'edge', from: 'root', to: 'left', hide: true, cls: 'muted', arrow: false}, e2: {kind: 'edge', from: 'root', to: 'right', hide: true, cls: 'muted', arrow: false}, e3: {kind: 'edge', from: 'right', to: 'r4', hide: true, cls: 'muted'},
      ...Object.fromEntries(emails.map((email, i) => ['r' + i, {kind: 'box', x: 340, y: dbY(i), w: 160, h: 36, text: email + ' | ' + [12, 31, 48, 55, 73, 88][i], size: 'small', title: i ? '' : 'orders: email | total', shadow: false}])),
      scan: {kind: 'token', x: 236, y: dbY(0), r: 11, text: '', hide: true},
      root: {kind: 'tile', x: 112, y: 80, w: 100, top: 'root', sub: '< user55', hide: true, cls: 'teal'}, left: {kind: 'tile', x: 58, y: 226, w: 88, top: 'leaf', sub: 'user12..48', hide: true}, right: {kind: 'tile', x: 166, y: 226, w: 88, top: 'leaf', sub: 'user55..88', hide: true},
      n: {kind: 'text', x: 215, y: 400, text: '', tcls: 't-big'},
      src: src(['SELECT total FROM orders', "WHERE email = 'user73@shop.example';", '', 'CREATE INDEX orders_email_idx', 'ON orders (email);'], 'query.sql', 110)
    },
    steps: [
      {title: 'السؤال', learn: 'SQL تصف النتيجة', body: '<p>نطلب مجموع طلب عميل واحد. يقول الاستعلام ماذا نريد، ولا يقول كيف تصل إليه قاعدة البيانات.</p>', caption: ['WHERE email = …', 'صف واحد من بين كل الصفوف.'], frames: [{set: {src: {hl: 2}, r0: {pulse: true}}}]},
      {title: 'فحص كامل', tag: 'حركة', learn: 'Seq Scan', body: '<p>لا يوجد فهرس على <code>email</code>، فتقرأ القاعدة كل الصفوف وتطبق الشرط على كل واحد. وجدنا الصف، لكن القراءة تستمر إلى النهاية لأن أحداً لم يخبر القاعدة أن البريد لا يتكرر.</p>', caption: ['Seq Scan', 'كل الصفوف، مهما كان عددها.'], frames: seq},
      {title: 'بناء الفهرس', learn: 'شجرة B-tree', body: '<p>ينشئ <code>CREATE INDEX</code> شجرة مرتبة من قيم البريد، وفي أوراقها إشارات إلى أماكن الصفوف.</p>', insight: 'الفهرس نسخة إضافية مرتبة، لذلك يأخذ مساحة ويُحدَّث مع كل إضافة.', caption: ['CREATE INDEX', 'قيم مرتبة تشير إلى الصفوف.'], frames: [{set: {src: {hl: 4}, scan: {hide: true}, n: {text: ''}, ...Object.fromEntries(emails.map((v, i) => ['r' + i, {cls: '', dim: false}])), root: {hide: false, pulse: true}}, wait: 300}, {set: {left: {hide: false, pulse: true}, right: {hide: false, pulse: true}, e1: {hide: false}, e2: {hide: false}}}]},
      {title: 'البحث عبر الفهرس', tag: 'نتيجة', tagClass: 'ok', learn: 'Index Scan', body: '<p>تبدأ القاعدة من الجذر. القيمة user73 ليست أصغر من user55، فتنزل يميناً إلى الورقة، ثم تقفز إلى الصف مباشرة.</p>', caption: ['Index Scan', 'صف واحد مقروء.'], frames: [{set: {src: {hl: 2}, scan: {hide: false, x: 112, y: 72}, root: {cls: 'on', pulse: true}}, ms: 0, wait: 400}, {set: {scan: {x: 166, y: 218}, e2: flow}, ms: 600}, {set: {right: {cls: 'on', pulse: true}, e3: {hide: false, cls: 'flow'}}, wait: 200}, {set: {scan: {x: 250, y: dbY(4)}}, ms: 600}, {set: {r4: {cls: 'ok', pulse: true}, n: {text: 'صفوف مقروءة: 1'}}}]},
      {kind: 'code', title: 'اقرأ خطة التنفيذ', tag: 'كود', tagClass: 'code', learn: 'EXPLAIN قبل الفهرس وبعده', body: '<p>جرّبنا هذا على جدول فيه 100,000 صف. قبل الفهرس كانت الخطة <code>Seq Scan on orders</code>، وبعده صارت كما في الناتج.</p>', insight: 'استخدم <code>EXPLAIN ANALYZE</code> لترى الزمن الفعلي أيضاً. هو ينفذ الاستعلام، فانتبه مع أوامر التعديل.', language: 'sql', file: 'index.sql', command: 'psql -d shop -f index.sql', output: 'Index Scan using orders_email_idx on orders\n  Index Cond: (email = \'user73@shop.example\'::text)', code: "CREATE TABLE orders (\n  id    bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,\n  email text NOT NULL,\n  total numeric(10,2) NOT NULL\n);\nINSERT INTO orders (email, total)\nSELECT 'user' || n || '@shop.example', n % 500\nFROM generate_series(1, 100000) AS n;\nANALYZE orders;\n\nCREATE INDEX orders_email_idx ON orders (email);\n\nEXPLAIN (COSTS OFF)\nSELECT total FROM orders WHERE email = 'user73@shop.example';"}
    ]
  });

  const layerY = i => 300 - i * 46;
  const layer = (i, text, hide = true) => ({kind: 'box', x: 130, y: layerY(i), w: 200, h: 36, text, size: 'small', hide});
  L.devops = std({
    title: 'طبقات الصورة',
    items: {
      e1: {kind: 'edge', from: 'reg', to: 'c1', hide: true, cls: 'muted'}, e2: {kind: 'edge', from: 'reg', to: 'c2', hide: true, cls: 'muted'},
      l0: layer(0, 'golang:1.27'), l1: layer(1, 'COPY go.mod go.sum'), l2: layer(2, 'go mod download'), l3: layer(3, 'COPY . .'), l4: layer(4, 'go build'),
      s0: {kind: 'text', x: 262, y: layerY(0) + 5, text: '', anchor: 'start', tcls: 't-small'}, s1: {kind: 'text', x: 262, y: layerY(1) + 5, text: '', anchor: 'start', tcls: 't-small'}, s2: {kind: 'text', x: 262, y: layerY(2) + 5, text: '', anchor: 'start', tcls: 't-small'}, s3: {kind: 'text', x: 262, y: layerY(3) + 5, text: '', anchor: 'end', tcls: 't-small t-accent'}, s4: {kind: 'text', x: 262, y: layerY(4) + 5, text: '', anchor: 'end', tcls: 't-small t-accent'},
      final: {kind: 'tile', x: 110, y: 90, w: 120, top: '/app', label: 'الصورة النهائية', cls: 'teal', hide: true}, reg: {kind: 'tile', x: 320, y: 90, w: 128, top: 'registry', topSize: 14, label: 'السجل', hide: true},
      c1: {kind: 'tile', x: 220, y: 280, w: 96, top: 'run', label: 'حاوية 1', hide: true}, c2: {kind: 'tile', x: 370, y: 280, w: 96, top: 'run', label: 'حاوية 2', hide: true},
      t: {kind: 'token', x: 110, y: 90, r: 12, text: '', hide: true},
      src: src(['FROM golang:1.27 AS build', 'WORKDIR /src', 'COPY go.mod go.sum ./', 'RUN go mod download', 'COPY . .', 'RUN CGO_ENABLED=0 go build -o /app .', '', 'FROM gcr.io/distroless/static-debian13', 'COPY --from=build /app /app', 'ENTRYPOINT ["/app"]'], 'Dockerfile', 80)
    },
    steps: [
      {title: 'أول بناء', tag: 'حركة', learn: 'التعليمات تصير طبقات', body: '<p>ينفذ Docker الملف من الأعلى. كل تعليمة تغيّر الملفات تضيف طبقة فوق السابقة، وتُحفظ الطبقات على جهازك.</p>', caption: ['docker build', 'طبقة فوق طبقة.'], frames: [[0, 1], [1, 3], [2, 4], [3, 5], [4, 6]].map(([i, hl]) => ({set: {src: {hl}, ['l' + i]: {hide: false, cls: 'on', pulse: true}, ...(i ? {['l' + (i - 1)]: {cls: ''}} : {})}, ms: 0, wait: 480}))},
      {title: 'عدّلت main.go', learn: 'ما الذي يُعاد بناؤه', body: '<p>تغيّر ملف في مشروعك، فتغيّرت طبقة <code>COPY . .</code>. تُعاد هي وكل ما فوقها، وتبقى الطبقات الأدنى من الذاكرة المؤقتة.</p>', insight: 'لو نسخنا كل الكود قبل <code>go mod download</code> لأعدنا تنزيل الاعتماديات مع كل تعديل.', caption: ['CACHED', '3 طبقات محفوظة، و2 تُعادان.'], frames: [{set: {l4: {cls: ''}, src: {hl: 5}, s0: {text: 'CACHED', tcls: 't-small t-mono'}, s1: {text: 'CACHED', tcls: 't-small t-mono'}, s2: {text: 'CACHED', tcls: 't-small t-mono'}, l0: {cls: 'teal'}, l1: {cls: 'teal'}, l2: {cls: 'teal'}}, wait: 600}, {set: {l3: {cls: 'on', pulse: true}, s3: {text: 'يُعاد بناؤها'}}, ms: 0, wait: 500}, {set: {l4: {cls: 'on', pulse: true}, s4: {text: 'يُعاد بناؤها'}, src: {hl: 6}}}]},
      {title: 'صورة نهائية صغيرة', learn: 'البناء متعدد المراحل', body: '<p>تبدأ المرحلة الثانية من صورة شبه فارغة، وتنسخ الملف التنفيذي وحده. المترجم والكود المصدري لا يصلان إلى الإنتاج.</p>', caption: ['COPY --from=build', 'الملف /app فقط.'], frames: [{set: {src: {hl: 9}, ...Object.fromEntries([0, 1, 2, 3, 4].flatMap(i => [['l' + i, {hide: true}], ['s' + i, {hide: true}]])), final: {hide: false, pulse: true}}}]},
      {title: 'النشر إلى السجل', tag: 'حركة', learn: 'push ثم pull', body: '<p>يرفع <code>docker push</code> الصورة إلى السجل باسم ووسم. يسحب كل خادم الصورة نفسها بالبصمة نفسها، فلا مجال لاختلاف البيئات.</p>', caption: ['docker push', 'نسخة واحدة للجميع.'], frames: [{set: {reg: {hide: false}, t: {hide: false}}, ms: 0}, {set: {t: {x: 320}}, ms: 900}, {set: {reg: {cls: 'on', pulse: true}, t: {hide: true}}}]},
      {title: 'التشغيل', tag: 'نتيجة', tagClass: 'ok', learn: 'صورة واحدة وحاويات كثيرة', body: '<p>الحاوية عملية معزولة تعمل من الصورة. نشغّل نسختين من الصورة نفسها، ولكل واحدة طبقة كتابة مؤقتة خاصة بها.</p>', insight: 'ما تكتبه الحاوية في طبقتها يضيع بحذفها. ضع البيانات المهمة في volume.', caption: ['docker run', 'حاويتان من صورة واحدة.'], frames: [{set: {e1: {hide: false, cls: 'flow'}, e2: {hide: false, cls: 'flow'}}, ms: 0, wait: 500}, {set: {c1: {hide: false, cls: 'ok', pulse: true}, c2: {hide: false, cls: 'ok', pulse: true}, reg: {cls: ''}}}]}
    ]
  });

  L['system-design'] = std({
    title: 'النظام ينمو',
    items: {
      e6: {kind: 'edge', from: 'users', to: 's1', cls: 'muted', arrow: false}, e0: {kind: 'edge', from: 'users', to: 'lb', cls: 'muted', arrow: false, hide: true}, e1: {kind: 'edge', from: 'lb', to: 's1', cls: 'muted', arrow: false, hide: true}, e2: {kind: 'edge', from: 'lb', to: 's2', cls: 'muted', arrow: false, hide: true},
      e3: {kind: 'edge', from: 's1', to: 'db', cls: 'muted', arrow: false}, e4: {kind: 'edge', from: 's2', to: 'db', cls: 'muted', arrow: false, hide: true}, e5: {kind: 'edge', from: 's2', to: 'cache', cls: 'muted', arrow: false, hide: true}, e7: {kind: 'edge', from: 's1', to: 'cache', cls: 'muted', arrow: false, hide: true},
      users: {kind: 'tile', x: 84, y: 62, w: 104, top: 'users', label: 'المستخدمون'}, lb: {kind: 'tile', x: 272, y: 62, w: 84, top: 'LB', label: 'الموازن', cls: 'teal', hide: true},
      s1: {kind: 'tile', x: 130, y: 196, w: 92, top: 'app', label: 'خادم 1'}, s2: {kind: 'tile', x: 330, y: 196, w: 92, top: 'app', label: 'خادم 2', hide: true},
      db: {kind: 'tile', x: 130, y: 330, w: 88, top: 'DB', label: 'القاعدة'}, cache: {kind: 'tile', x: 330, y: 330, w: 88, top: 'cache', label: 'ذاكرة مؤقتة', cls: 'teal', hide: true},
      t: {kind: 'token', x: 84, y: 26, w: 76, r: 13, text: '347/s', hide: true}, u: {kind: 'token', x: 272, y: 30, w: 76, r: 13, text: '174/s', hide: true},
      src: src(['users = 1_000_000', 'requests_per_user = 10', 'peak_factor = 3', 'cache_hit = 0.90', '', 'average = 116 req/s', 'peak = 347 req/s', 'to_database = 35 req/s'], 'estimate', 100)
    },
    steps: [
      {title: 'خادم واحد', learn: 'ابدأ بالبسيط', body: '<p>مليون مستخدم، ولكل منهم 10 طلبات يومياً، يعني 116 طلباً في الثانية بالمتوسط، و347 في الذروة إذا افترضنا أنها ثلاثة أضعاف. قد يكفي خادم واحد، لكن تعطله يعني توقف كل شيء.</p>', insight: 'احسب أولاً. كثير من الأنظمة لا تحتاج أكثر من خادمين وقاعدة بيانات.', caption: ['347 طلب/ث', 'في الذروة.'], frames: [{set: {src: {hl: 7}, t: {hide: false}, e6: flow}, ms: 0}, {set: {t: {x: 130, y: 160}}, ms: 900}, {set: {s1: {cls: 'on', pulse: true}, e3: flow}}]},
      {title: 'خادمان وموازن', tag: 'حركة', learn: 'التوسع الأفقي', body: '<p>يوزع موازن الأحمال الطلبات على خادمين. يصل إلى كل منهما نحو 174 طلباً في الثانية.</p>', insight: 'ينجح هذا إذا لم يحتفظ الخادم بجلسة المستخدم في ذاكرته. ضعها في مخزن مشترك.', caption: ['LB', 'نصف الحمل لكل خادم.'], frames: [{set: {e6: {hide: true}, t: {x: 84, y: 26}, lb: {hide: false, pulse: true}, s2: {hide: false, pulse: true}, e0: {hide: false, cls: 'flow'}, e1: {hide: false}, e2: {hide: false}, e4: {hide: false}, s1: {cls: ''}}, ms: 0, wait: 400}, {set: {t: {x: 272, y: 30}}, ms: 600}, {set: {t: {text: '174/s'}, u: {hide: false}, e1: flow, e2: flow}, ms: 0}, {set: {t: {x: 130, y: 160}, u: {x: 330, y: 160}}, ms: 700}, {set: {s1: {cls: 'on', pulse: true}, s2: {cls: 'on', pulse: true}}}]},
      {title: 'القاعدة صارت العنق', tag: 'تحذير', tagClass: 'warn', learn: 'العثور على عنق الزجاجة', body: '<p>أضفنا خادماً، لكن الطلبات كلها ما زالت تصل إلى قاعدة واحدة. إضافة خوادم أخرى لن تفيد الآن.</p>', caption: ['DB', 'كل الـ 347 تصل إليها.'], frames: [{set: {e3: {cls: 'bad flow'}, e4: {cls: 'bad flow'}, t: {x: 130, y: 294}, u: {x: 130, y: 294}}, ms: 700}, {set: {u: {hide: true}, t: {text: '347/s', cls: 'bad'}, db: {cls: 'bad', pulse: true}, src: {hl: 7}}}]},
      {title: 'ذاكرة مؤقتة', tag: 'نتيجة', tagClass: 'ok', learn: 'تخفيف الحمل عن القاعدة', body: '<p>نحفظ نتائج القراءة المتكررة. يسأل الخادم الذاكرة المؤقتة أولاً، ولا يذهب إلى القاعدة إلا إذا لم يجد. إذا أجابت الذاكرة عن 90% من الطلبات يبقى للقاعدة 35 طلباً في الثانية.</p>', insight: 'الثمن بيانات قد تتأخر قليلاً. حدد مدة صلاحية، وقرر ما الذي لا يجوز تخزينه.', caption: ['90% hit', '35 طلب/ث إلى القاعدة.'], frames: [{set: {cache: {hide: false, pulse: true}, e5: {hide: false, cls: 'flow teal'}, e7: {hide: false, cls: 'flow teal'}, src: {hl: 8}}, wait: 500}, {set: {t: {text: '35/s', cls: 'ok'}, db: {cls: 'ok', pulse: true}, e3: mute, e4: mute}}]},
      {title: 'خادم يتعطل', learn: 'التكرار وفحص الصحة', body: '<p>يفحص الموازن صحة الخوادم باستمرار. حين يتوقف الخادم 1 يحوّل كل الطلبات إلى الثاني، فاحسب السعة بحيث يتحمل الباقي الذروة وحده.</p>', caption: ['health check', 'الخدمة مستمرة على خادم واحد.'], frames: [{set: {s1: {cls: 'bad', pulse: true}, e1: {cls: 'bad'}, e3: {hide: true}, e7: {hide: true}, u: {hide: false, x: 272, y: 30, text: '347/s'}}, ms: 0, wait: 600}, {set: {u: {x: 330, y: 160}, e2: flow}, ms: 800}, {set: {s2: {cls: 'ok', pulse: true}}}]},
      {kind: 'code', title: 'الحساب بالكود', tag: 'كود', tagClass: 'code', learn: 'تقدير السعة', body: '<p>غيّر الأرقام لتناسب مشروعك. الهدف رتبة صحيحة تبني عليها القرار، لا رقم دقيق.</p>', language: 'python', file: 'estimate.py', command: 'python3 estimate.py', output: 'average: 116 req/s\npeak: 347 req/s\ndatabase at peak: 35 req/s', code: 'users = 1_000_000\nrequests_per_user = 10\npeak_factor = 3\ncache_hit = 0.90\n\naverage = users * requests_per_user / 86_400\npeak = average * peak_factor\nto_database = peak * (1 - cache_hit)\n\nprint(f"average: {average:.0f} req/s")\nprint(f"peak: {peak:.0f} req/s")\nprint(f"database at peak: {to_database:.0f} req/s")'}
    ]
  });

  L['ai-engineering'] = std({
    title: 'حلقة استدعاء الأدوات',
    items: {
      e1: {kind: 'edge', from: 'user', to: 'app', arrow: false, cls: 'muted'}, e2: {kind: 'edge', from: 'app', to: 'model', arrow: false, cls: 'muted'}, e3: {kind: 'edge', from: 'app', to: 'tool', arrow: false, cls: 'muted'},
      user: {kind: 'tile', x: 76, y: 90, w: 104, top: 'user', label: 'المستخدم'}, app: {kind: 'tile', x: 220, y: 200, w: 120, top: 'app', label: 'تطبيقك'}, model: {kind: 'tile', x: 364, y: 90, w: 110, top: 'LLM', label: 'النموذج', cls: 'teal'}, tool: {kind: 'tile', x: 364, y: 310, w: 110, top: 'orders', label: 'قاعدة الطلبات'},
      p: {kind: 'token', x: 76, y: 56, w: 76, r: 14, text: 'A-17?', hide: true}, ans: {kind: 'box', x: 110, y: 340, w: 180, h: 44, text: 'الطلب A-17\nتم شحنه', size: 'small', cls: 'ok', hide: true},
      src: src(['user: Where is order A-17?', '', 'model: {"tool": "get_order",', '  "input": {"order_id": "A-17"}}', '', 'app: get_order("A-17") -> shipped', '', 'model: Order A-17 is shipped.'], 'messages', 100)
    },
    steps: [
      {title: 'السؤال', learn: 'ما الذي لا يعرفه النموذج', body: '<p>يسأل المستخدم عن طلبه. النموذج لم يرَ قاعدة بياناتك قط، فإذا أجاب مباشرة سيخمّن.</p>', caption: ['user', 'Where is order A-17?'], frames: [{set: {src: {hl: 1}, p: {hide: false}, user: {cls: 'on', pulse: true}, e1: flow}, ms: 0, wait: 300}, {set: {p: {x: 220, y: 166}}, ms: 800}, {set: {app: {cls: 'on', pulse: true}}}]},
      {title: 'النموذج يطلب أداة', tag: 'حركة', learn: 'طلب منظم لا تنفيذ', body: '<p>يرسل تطبيقك السؤال مع وصف الأدوات المتاحة. يرد النموذج باسم أداة ومدخلاتها بصيغة JSON. لم يُنفَّذ شيء بعد.</p>', insight: 'وصف الأداة جزء من التعليمات. اكتب متى تُستخدم، وما الذي تعيده.', caption: ['get_order', 'order_id = A-17'], frames: [{set: {e2: flow, p: {x: 364, y: 56}}, ms: 800}, {set: {src: {hl: 3}, model: {cls: 'on', pulse: true}, p: {text: 'get_order', cls: 'teal'}}, wait: 300}, {set: {p: {x: 220, y: 166}}, ms: 800}]},
      {title: 'تطبيقك يتحقق وينفّذ', tag: 'أمان', learn: 'القرار في كودك', body: '<p>يتحقق كودك من اسم الأداة ومن صحة المدخلات، ومن أن المستخدم يملك هذا الطلب. بعدها فقط يستعلم من القاعدة.</p>', insight: 'صلاحيات الأداة هي صلاحيات المستخدم الذي يسأل، لا صلاحيات النموذج.', caption: ['get_order("A-17")', 'shipped'], frames: [{set: {src: {hl: 6}, model: {cls: 'teal'}, e3: flow, p: {x: 364, y: 276}}, ms: 800}, {set: {tool: {cls: 'on', pulse: true}, p: {text: 'shipped', cls: 'ok'}}, wait: 300}, {set: {p: {x: 220, y: 166}}, ms: 800}]},
      {title: 'النتيجة تعود إلى النموذج', tag: 'نتيجة', tagClass: 'ok', learn: 'إغلاق الحلقة', body: '<p>نضيف نتيجة الأداة إلى المحادثة ونستدعي النموذج مرة ثانية. الآن لديه حقيقة يبني عليها الجواب، فيكتبه للمستخدم.</p>', caption: ['answer', 'Order A-17 is shipped.'], frames: [{set: {tool: {cls: ''}, p: {x: 364, y: 56}}, ms: 800}, {set: {src: {hl: 8}, model: {cls: 'on', pulse: true}, p: {text: 'answer', cls: ''}}, wait: 300}, {set: {p: {x: 220, y: 166}}, ms: 700}, {set: {p: {x: 76, y: 56}}, ms: 700}, {set: {user: {cls: 'ok', pulse: true}, p: {hide: true}, ans: {hide: false, pulse: true}}}]},
      {title: 'ضع حدوداً', tag: 'تحذير', tagClass: 'warn', learn: 'متى تتوقف الحلقة', body: '<p>قد يطلب النموذج أداة بعد أداة. حدد عدد الخطوات والوقت والتكلفة، واطلب موافقة الإنسان قبل أي فعل لا رجعة فيه مثل الدفع أو الحذف.</p>', caption: ['max steps = 5', 'ثم فشل واضح بدل الدوران.'], frames: [{set: {ans: {hide: true}, user: {cls: ''}, model: {cls: 'teal'}, app: {cls: 'on', pulse: true}, e2: {cls: 'bad flow'}, e3: {cls: 'bad flow'}}}]},
      {kind: 'code', title: 'شغّل الحلقة', tag: 'كود', tagClass: 'code', learn: 'الحلقة في 30 سطراً', body: '<p>الدالة <code>model</code> هنا بديل ثابت عن نموذج حقيقي، لتجرب الحلقة دون مفتاح أو اتصال. في تطبيقك تستبدلها باستدعاء مزود النموذج، وتبقى بقية الحلقة كما هي.</p>', language: 'python', file: 'loop.py', command: 'python3 loop.py', output: '1 tool: get_order -> shipped\n2 answer: Order A-17 is shipped.', code: 'orders = {"A-17": "shipped"}\n\ndef get_order(order_id):\n    return orders.get(order_id, "not found")\n\ntools = {"get_order": get_order}\n\n# A stand-in for a real model, so the loop runs offline.\ndef model(messages):\n    last = messages[-1]\n    if last["role"] == "user":\n        return {"tool": "get_order", "input": {"order_id": "A-17"}}\n    return {"text": f"Order A-17 is {last[\'content\']}."}\n\nmessages = [{"role": "user", "content": "Where is order A-17?"}]\nfor step in range(1, 6):\n    reply = model(messages)\n    if "text" in reply:\n        print(step, "answer:", reply["text"])\n        break\n    result = tools[reply["tool"]](**reply["input"])\n    print(step, "tool:", reply["tool"], "->", result)\n    messages.append({"role": "tool", "content": result})'}
    ]
  });

  L['ai-automation'] = std({
    title: 'فاتورة تصل بالبريد',
    items: {
      e1: {kind: 'edge', from: 'mail', to: 'ai', cls: 'muted'}, e2: {kind: 'edge', from: 'ai', to: 'rule', cls: 'muted'}, e3: {kind: 'edge', from: 'rule', to: 'pay', cls: 'muted', label: '<= 500'}, e4: {kind: 'edge', from: 'rule', to: 'human', cls: 'muted', label: '> 500'}, e5: {kind: 'edge', from: 'human', to: 'pay', cls: 'muted'},
      mail: {kind: 'tile', x: 74, y: 80, w: 104, top: 'mail', label: 'بريد جديد'}, ai: {kind: 'tile', x: 220, y: 80, w: 104, top: 'AI', label: 'استخراج', cls: 'teal'}, rule: {kind: 'tile', x: 366, y: 80, w: 104, top: 'if', label: 'القاعدة'},
      human: {kind: 'tile', x: 220, y: 290, w: 104, top: 'you', label: 'موافقتك'}, pay: {kind: 'tile', x: 366, y: 290, w: 104, top: 'pay', label: 'الدفع'},
      p: {kind: 'token', x: 74, y: 46, w: 66, r: 14, text: 'inv-1', hide: true}, seen: {kind: 'box', x: 74, y: 300, w: 116, h: 60, title: 'عولجت سابقاً', text: '', size: 'small', hide: true},
      src: src(['event: new_email', '{"id": "inv-1", "amount": 120}', 'if id in processed: skip', 'if amount > 500: ask_human()', 'else: pay()'], 'flow', 120)
    },
    steps: [
      {title: 'المشغّل', learn: 'ما الذي يبدأ التدفق', body: '<p>يبدأ التدفق عند حدث: رسالة وصلت، أو موعد حان، أو webhook من خدمة أخرى. هنا رسالة فيها فاتورة مرفقة.</p>', caption: ['new_email', 'فاتورة من مورّد.'], frames: [{set: {src: {hl: 1}, mail: {cls: 'on', pulse: true}, p: {hide: false}}}]},
      {title: 'الاستخراج', tag: 'حركة', learn: 'من نص حر إلى حقول', body: '<p>يقرأ النموذج الفاتورة ويعيد حقولاً محددة: المعرّف والمبلغ. يتحقق التدفق من وجود الحقول وأنواعها قبل المتابعة.</p>', insight: 'استخدم النموذج لما يصعب كتابته بقواعد، وهو فهم النص. واترك الحساب والمقارنة للكود.', caption: ['amount = 120', 'حقول يمكن التحقق منها.'], frames: [{set: {e1: flow, p: {x: 220}}, ms: 800}, {set: {src: {hl: 2}, ai: {cls: 'on', pulse: true}, mail: {cls: ''}}}]},
      {title: 'القاعدة', tag: 'حركة', learn: 'قرار ثابت في الكود', body: '<p>المبلغ 120 أقل من الحد 500، فيُدفع آلياً. الحد مكتوب في الكود، ويمكن اختباره وتعديله ومراجعته.</p>', caption: ['120 <= 500', 'دفع آلي.'], frames: [{set: {ai: {cls: 'teal'}, e2: flow, p: {x: 366}}, ms: 800}, {set: {rule: {cls: 'on', pulse: true}, src: {hl: 5}, e3: flow}, wait: 300}, {set: {p: {y: 254}}, ms: 800}, {set: {pay: {cls: 'ok', pulse: true}, p: {hide: true}, seen: {hide: false, text: 'inv-1'}}}]},
      {title: 'موافقة بشرية', tag: 'أمان', learn: 'متى يتوقف التدفق', body: '<p>الفاتورة inv-2 بمبلغ 900. يتوقف التدفق ويرسل لك بطاقة فيها المورّد والمبلغ والمرفق، ولا يُدفع شيء قبل ضغطة منك.</p>', insight: 'اطلب الموافقة حيث يصعب التراجع: دفع، أو حذف، أو رسالة إلى عميل.', caption: ['900 > 500', 'بانتظار موافقتك.'], frames: [{set: {pay: {cls: ''}, rule: {cls: ''}, e1: mute, e2: mute, e3: mute, p: {hide: false, x: 74, y: 46, text: 'inv-2'}}, ms: 0}, {set: {p: {x: 220}}, ms: 500}, {set: {p: {x: 366}}, ms: 500}, {set: {src: {hl: 4}, rule: {cls: 'on', pulse: true}, e4: flow}, wait: 200}, {set: {p: {x: 220, y: 254}}, ms: 800}, {set: {human: {cls: 'on', pulse: true}, seen: {text: 'inv-1\ninv-2'}}}]},
      {title: 'الحدث المكرر', tag: 'تحذير', tagClass: 'warn', learn: 'منع الدفع مرتين', body: '<p>أعاد مزود البريد إرسال حدث inv-1. يجد التدفق المعرّف في السجل فيتجاوزه، ولا يُدفع المبلغ مرة ثانية.</p>', insight: 'افترض أن كل حدث قد يصل مرتين. في الإنتاج احفظ المعرّفات في قاعدة بيانات بقيد UNIQUE.', caption: ['skipped', 'inv-1 عولجت من قبل.'], frames: [{set: {human: {cls: ''}, rule: {cls: ''}, e4: mute, p: {x: 74, y: 46, text: 'inv-1'}, mail: {cls: 'on', pulse: true}, src: {hl: 3}}, ms: 0, wait: 300}, {set: {p: {y: 236}}, ms: 800}, {set: {seen: {cls: 'warn', pulse: true}, p: {cls: 'muted', dim: true}, mail: {cls: ''}}}]},
      {kind: 'code', title: 'شغّله بنفسك', tag: 'كود', tagClass: 'code', learn: 'منطق التدفق وناتجه', body: '<p>هذا قلب التدفق دون البريد والنموذج: القاعدة ومنع التكرار. اختبره أولاً ثم صل به الخدمات.</p>', language: 'python', file: 'flow.py', command: 'python3 flow.py', output: 'inv-1 paid automatically\ninv-2 waiting for approval\ninv-1 skipped: already processed', code: 'LIMIT = 500\nprocessed = set()\n\ndef handle(event):\n    if event["id"] in processed:\n        return "skipped: already processed"\n    processed.add(event["id"])\n    if event["amount"] > LIMIT:\n        return "waiting for approval"\n    return "paid automatically"\n\nevents = [\n    {"id": "inv-1", "amount": 120},\n    {"id": "inv-2", "amount": 900},\n    {"id": "inv-1", "amount": 120},\n]\nfor event in events:\n    print(event["id"], handle(event))'}
    ]
  });

  /* ---------- First labs of the craft tracks ---------- */
  const bitX = i => 150 + i * 32;
  const bitRow = (row, bits, more = {}) => Object.fromEntries([...bits].map((bit, i) => [row + i, {kind: 'box', x: bitX(i), y: row === 'p' ? 58 : 106, w: 28, h: 36, text: bit, size: 'small', shadow: false, ...more}]));
  const bitSet = (row, bits, lead) => Object.fromEntries([...bits].map((bit, i) => [row + i, {text: bit, hide: false, dim: false, cls: i < lead ? 'teal' : bit === '1' ? 'on' : ''}]));
  const word = [['س', 'd8 b3'], ['ل', 'd9 84'], ['ا', 'd8 a7'], ['م', 'd9 85']];
  L['core-concepts'] = std({
    title: 'حرف واحد، كم بايتاً؟',
    items: {
      ch: {kind: 'box', x: 70, y: 76, w: 84, h: 64, text: 'A', cls: 'on'},
      cp: {kind: 'text', x: 70, y: 140, text: 'U+0041 · 65', tcls: 't-muted'},
      ...bitRow('p', '01000001'), ...bitRow('q', '10110011', {hide: true}),
      h1: {kind: 'text', x: 414, y: 63, text: '41', tcls: 't-mono'}, h2: {kind: 'text', x: 414, y: 111, text: 'b3', tcls: 't-mono', hide: true},
      ...Object.fromEntries(word.map(([letter, bytes], i) => ['w' + i, {kind: 'box', x: 70 + i * 98, y: 244, w: 84, h: 54, title: `[${i * 2}:${i * 2 + 2}]`, text: letter, sub: bytes, hide: true}])),
      total: {kind: 'text', x: 217, y: 334, text: 'len(word) = 8 · runes = 4', tcls: 't-big', hide: true},
      cut: {kind: 'token', x: 217, y: 378, w: 230, r: 15, text: 'word[:1] = "\\xd8"', cls: 'bad', hide: true},
      src: src(['fmt.Printf("%08b\\n", \'A\')', 'word := "سلام"', 'fmt.Println(len(word))', 'utf8.RuneCountInString(word)', 'fmt.Printf("% x\\n", word)', 'fmt.Printf("%q\\n", word[:1])'], 'main.go', 60)
    },
    steps: [
      {title: 'حرف في بايت واحد', learn: 'جدول ASCII', body: '<p>الحاسوب يخزّن أرقاماً فقط. رقم الحرف <code>A</code> هو 65، ويُكتب في ثمانية بتات: <code>01000001</code>. حروف الإنجليزية وأرقامها ورموزها كلها أقل من 128، فيكفي كل واحد منها بايت يبدأ بالبت 0.</p>', insight: 'عمر جدول ASCII أكثر من ستين سنة، وما زالت أول 128 خانة في يونيكود مطابقة له.', caption: ['A = 65', '01000001: بايت واحد.'], frames: [{set: {src: {hl: 1}, ch: {pulse: true}, ...bitSet('p', '01000001', 1)}}]},
      {title: 'حرف لا يسعه بايت', tag: 'تحذير', tagClass: 'warn', learn: 'نقطة الرمز code point', body: '<p>يعطي يونيكود كل حرف في كل لغة رقماً يسمى <b>نقطة الرمز</b>. رقم الحرف <code>س</code> هو U+0633، أي 1587 بالعشري. أكبر رقم يحمله بايت واحد هو 255، فلا يكفي.</p>', caption: ['س = U+0633', '1587 أكبر من 255.'], frames: [{set: {src: {hl: 2}, ch: {text: 'س', cls: 'warn', pulse: true}, cp: {text: 'U+0633 · 1587'}, h1: {text: '??'}, ...Object.fromEntries([0, 1, 2, 3, 4, 5, 6, 7].map(i => ['p' + i, {text: '?', cls: '', dim: true}]))}}]},
      {title: 'UTF-8 يوزّعه على بايتين', tag: 'حركة', learn: 'القالب 110xxxxx 10xxxxxx', body: '<p>يكتب UTF-8 هذا الرقم في بايتين. الأول يبدأ بـ <code>110</code> ومعناه «حرف من بايتين»، والثاني يبدأ بـ <code>10</code> ومعناه «تكملة». الخانات الباقية تحمل بتات الرقم 1587 نفسها: <code>11000</code> ثم <code>110011</code>.</p>', insight: 'من البتات الأولى يعرف القارئ أين يبدأ كل حرف، حتى لو بدأ القراءة من منتصف الملف.', caption: ['d8 b3', '11011000 10110011'], frames: [{set: {ch: {cls: 'on'}, h1: {text: 'd8'}, ...bitSet('p', '11011000', 3)}, wait: 500}, {set: {h2: {hide: false}, ...bitSet('q', '10110011', 2)}}]},
      {title: 'الطول بالبايتات', tag: 'حركة', learn: 'len تعدّ البايتات', body: '<p>كلمة «سلام» أربعة حروف، وكل حرف عربي بايتان، فمجموعها ثمانية بايتات. الدالة <code>len(word)</code> تعيد 8، والدالة <code>utf8.RuneCountInString(word)</code> تعيد 4.</p>', caption: ['len = 8', '4 حروف في 8 بايتات.'], frames: [{set: {src: {hl: 3}}, ms: 0}, ...word.map((_, i) => ({set: {['w' + i]: {hide: false, pulse: true}}, ms: 0, wait: 280})), {set: {src: {hl: 4}, total: {hide: false}}}]},
      {title: 'القص من منتصف حرف', tag: 'تحذير', tagClass: 'warn', learn: 'word[:1] ليس حرفاً', body: '<p>التعبير <code>word[:1]</code> يأخذ البايت الأول وحده: <code>d8</code>. هذا نصف حرف، وتعرضه الطرفية علامة �. القص الصحيح يقع على حدود الحروف: <code>word[:2]</code> يعطي «س».</p>', insight: 'لتأخذ أول ثلاثة حروف حوّل النص إلى <code>[]rune</code>، أو امشِ عليه بحلقة <code>range</code> فهي تتقدم حرفاً حرفاً.', caption: ['word[:1]', '"\\xd8": نصف حرف.'], frames: [{set: {src: {hl: 6}, w0: {cls: 'bad', pulse: true}, cut: {hide: false}}}]},
      {kind: 'code', title: 'شغّله بنفسك', tag: 'كود', tagClass: 'code', learn: 'البرنامج كاملاً وناتجه', body: '<p>بدّل الكلمة إلى <code>"Go 🚀"</code> وتوقّع الطول قبل التشغيل: الحروف اللاتينية بايت واحد، والرمز التعبيري أربعة.</p>', language: 'go', file: 'main.go', command: 'go run main.go', output: '01000001\n8 4\nd8 b3 d9 84 d8 a7 d9 85\nU+0633 [11011000 10110011]\n"\\xd8" "س"', code: 'package main\n\nimport (\n\t"fmt"\n\t"unicode/utf8"\n)\n\nfunc main() {\n\tfmt.Printf("%08b\\n", \'A\')\n\tword := "سلام"\n\tfmt.Println(len(word), utf8.RuneCountInString(word))\n\tfmt.Printf("% x\\n", word)\n\tfmt.Printf("%U %08b\\n", \'س\', []byte("س"))\n\tfmt.Printf("%q %q\\n", word[:1], word[:2])\n}'}
    ]
  });

  const messy = ['s := 0', 'for _, p := range l {', '\ts += p', '}', 'if t == "gold" {', '\ts = s * 80 / 100', '} else {', '\tif t == "silver" {', '\t\ts = s * 90 / 100', '\t}', '}', 'return s'];
  const named = ['total := 0', 'for _, price := range prices {', '\ttotal += price', '}', 'if tier == "gold" {', '\ttotal = total * 80 / 100', '} else {', '\tif tier == "silver" {', '\t\ttotal = total * 90 / 100', '\t}', '}', 'return total'];
  const constant = ['total := 0', 'for _, price := range prices {', '\ttotal += price', '}', 'percent := 0', 'if tier == "gold" {', '\tpercent = goldDiscountPercent', '} else {', '\tif tier == "silver" {', '\t\tpercent = silverDiscountPercent', '\t}', '}', 'return total * (100 - percent) / 100'];
  const extracted = ['// orderTotal', 'return subtotal(prices) *', '\t(100 - discountPercent(tier)) / 100', '', '// discountPercent', 'switch tier {', 'case "gold":', '\treturn goldDiscountPercent', 'case "silver":', '\treturn silverDiscountPercent', '}', 'return 0'];
  L['clean-code'] = std({
    title: 'من كود يعمل إلى كود يُقرأ',
    items: {
      fn: {kind: 'zone', x: 18, y: 26, w: 410, h: 236, title: 'calc(l, t)'},
      e1: {kind: 'edge', from: 'call', to: 'sum', hide: true}, e2: {kind: 'edge', from: 'call', to: 'disc', hide: true},
      call: {kind: 'box', x: 223, y: 88, w: 360, h: 40, text: 'subtotal × (100 − discountPercent) / 100', size: 'small', hide: true},
      sum: {kind: 'box', x: 122, y: 122, w: 170, h: 50, title: 'يجمع', text: 's += p', size: 'small'},
      disc: {kind: 'box', x: 322, y: 122, w: 170, h: 50, title: 'يخصم', text: 's * 80 / 100', size: 'small'},
      nest: {kind: 'box', x: 222, y: 212, w: 250, h: 40, text: 'if … else { if … }', size: 'small', cls: 'warn'},
      eo: {kind: 'edge', from: 'in', to: 'out'},
      in: {kind: 'box', x: 112, y: 328, w: 170, h: 44, title: 'الدخل', text: '30000 · gold', size: 'small'},
      out: {kind: 'box', x: 338, y: 328, w: 120, h: 44, title: 'الناتج', text: '24000', cls: 'ok'},
      test: {kind: 'token', x: 223, y: 392, w: 170, r: 14, text: 'PASS · 3 cases', cls: 'ok', hide: true},
      src: src(messy, 'calc(l, t)', 40)
    },
    steps: [
      {title: 'كود يعمل', learn: 'الصحيح لا يكفي', body: '<p>الدالة <code>calc</code> تعطي الناتج الصحيح: 24000 لعميل ذهبي اشترى بـ 30000. لكن ما <code>l</code> و<code>t</code> و<code>s</code>؟ وماذا يعني الرقم 80؟</p>', insight: 'الحاسوب يقبل أي اسم. الأسماء تُكتب لمن سيقرأ الكود بعدك، وغالباً هو أنت بعد ستة أشهر.', caption: ['calc(l, t)', 'تعمل، ولا تشرح نفسها.'], frames: [{set: {src: {hl: 6}, out: {pulse: true}}}]},
      {title: 'أسماء تكشف القصد', tag: 'حركة', learn: 'إعادة التسمية', body: '<p>نغيّر الأسماء وحدها: <code>l</code> تصير <code>prices</code>، و<code>t</code> تصير <code>tier</code>، و<code>s</code> تصير <code>total</code>، والدالة <code>orderTotal</code>. لم يتغير سطر واحد من المنطق.</p>', caption: ['orderTotal(prices, tier)', 'الاسم يجيب قبل أن تسأل.'], frames: [{set: {src: {lines: named, title: 'orderTotal(prices, tier)', hl: 2}, fn: {title: 'orderTotal(prices, tier)'}, sum: {text: 'total += price', cls: 'on', pulse: true}, disc: {text: 'total * 80 / 100'}}}]},
      {title: 'الرقم السحري يأخذ اسماً', tag: 'حركة', learn: 'ثابت مسمّى', body: '<p>السطر <code>total * 80 / 100</code> يعني خصم 20%، لكن القارئ يحسبها في رأسه ليعرف. نسمّي النسبة نفسها: <code>goldDiscountPercent = 20</code>.</p>', insight: 'حين تتغير نسبة الخصم ستبحث عن اسمها، لا عن كل 80 في المشروع.', caption: ['goldDiscountPercent = 20', 'المعنى صار في الاسم.'], frames: [{set: {sum: {cls: ''}, src: {lines: constant, hl: 7}, disc: {text: '100 − percent', cls: 'on', pulse: true}}}]},
      {title: 'دالة لكل مهمة', tag: 'حركة', learn: 'استخراج الدوال', body: '<p>كانت الدالة تجمع، ثم تختار النسبة، ثم تطبقها. نستخرج الجمع إلى <code>subtotal</code> واختيار النسبة إلى <code>discountPercent</code>، فيتحول <code>if</code> المتداخل إلى <code>switch</code> مسطح.</p>', insight: 'علامة الدالة التي تفعل أكثر من شيء: لا تستطيع وصفها دون كلمة «ثم».', caption: ['3 دوال', 'كل واحدة تُقرأ في نظرة.'], frames: [{set: {disc: {cls: ''}, nest: {hide: true}, src: {lines: extracted, title: 'order.go', hl: 2}}, ms: 0, wait: 200}, {set: {fn: {h: 102}, sum: {y: 204, title: '', sub: 'subtotal(prices)'}, disc: {y: 204, title: '', sub: 'discountPercent(tier)', text: 'switch tier'}, call: {hide: false}}, ms: 800}, {set: {e1: {hide: false}, e2: {hide: false}, sum: {cls: 'teal', pulse: true}, disc: {cls: 'teal', pulse: true}}}]},
      {title: 'السلوك لم يتغير', tag: 'نتيجة', tagClass: 'ok', learn: 'الاختبار يحرس التغيير', body: '<p>شغّلنا الحالات الثلاث قبل التنظيف وبعده: ذهبي 24000، وفضي 27000، وعميل جديد 30000. الناتج متطابق، فما فعلناه إعادة هيكلة لا تعديل سلوك.</p>', insight: 'اكتب الاختبار قبل أن تبدأ التنظيف. إن كتبته بعده فلن تعرف ماذا كان الكود القديم يعطي.', caption: ['PASS', 'ثلاث حالات، والناتج نفسه.'], frames: [{set: {sum: {cls: ''}, disc: {cls: ''}, in: {text: '30000 · gold'}, out: {text: '24000', pulse: true}}, ms: 0, wait: 600}, {set: {in: {text: '30000 · silver'}, out: {text: '27000', pulse: true}}, ms: 0, wait: 600}, {set: {in: {text: '30000 · new'}, out: {text: '30000', pulse: true}}, ms: 0, wait: 600}, {set: {test: {hide: false, pulse: true}}}]},
      {kind: 'code', title: 'شغّله بنفسك', tag: 'كود', tagClass: 'code', learn: 'الكود بعد التنظيف وناتجه', body: '<p>أضف فئة <code>platinum</code> بخصم 30% ولاحظ أين تعدّل: ثابت واحد وحالة واحدة في <code>discountPercent</code>، ولا شيء في <code>orderTotal</code>.</p>', language: 'go', file: 'main.go', command: 'go run main.go', output: 'gold 24000\nsilver 27000\nnew 30000', code: 'package main\n\nimport "fmt"\n\nconst (\n\tgoldDiscountPercent   = 20\n\tsilverDiscountPercent = 10\n)\n\nfunc orderTotal(prices []int, tier string) int {\n\treturn subtotal(prices) * (100 - discountPercent(tier)) / 100\n}\n\nfunc subtotal(prices []int) int {\n\ttotal := 0\n\tfor _, price := range prices {\n\t\ttotal += price\n\t}\n\treturn total\n}\n\nfunc discountPercent(tier string) int {\n\tswitch tier {\n\tcase "gold":\n\t\treturn goldDiscountPercent\n\tcase "silver":\n\t\treturn silverDiscountPercent\n\t}\n\treturn 0\n}\n\nfunc main() {\n\tprices := []int{12000, 18000}\n\tfor _, tier := range []string{"gold", "silver", "new"} {\n\t\tfmt.Println(tier, orderTotal(prices, tier))\n\t}\n}'}
    ]
  });

  const bySwitch = ['func checkout(items, grams int,', '\tmethod string) int {', '\tswitch method {', '\tcase "standard":', '\t\treturn items + 500', '\tcase "express":', '\t\treturn items + 900 + grams/100*20', '\tcase "pickup":', '\t\treturn items', '\t}', '\treturn items', '}'];
  const byInterface = ['type Shipper interface {', '\tCost(grams int) int', '}', '', 'func checkout(items, grams int,', '\ts Shipper) int {', '\treturn items + s.Cost(grams)', '}'];
  const strategies = ['type Standard struct{}', 'func (Standard) Cost(g int) int {', '\treturn 500', '}', 'type Express struct{}', 'func (Express) Cost(g int) int {', '\treturn 900 + g/100*20', '}', 'type Pickup struct{}', 'func (Pickup) Cost(g int) int {', '\treturn 0', '}'];
  const drone = ['type Drone struct{}', '', 'func (Drone) Cost(g int) int {', '\treturn 1500', '}', '', '// checkout(12000, 1500, Drone{})', '// 13500'];
  const plug = (y, top, more = {}) => ({kind: 'tile', x: 368, y, w: 120, top, topSize: 12, hide: true, ...more});
  L['design-patterns'] = std({
    title: 'Strategy: بدّل الخوارزمية',
    items: {
      e0: {kind: 'edge', from: 'co', to: 'port', arrow: false, cls: 'muted', hide: true},
      e1: {kind: 'edge', from: 'port', to: 's1', arrow: false, cls: 'muted', hide: true}, e2: {kind: 'edge', from: 'port', to: 's2', arrow: false, cls: 'muted', hide: true}, e3: {kind: 'edge', from: 'port', to: 's3', arrow: false, cls: 'muted', hide: true}, e4: {kind: 'edge', from: 'port', to: 's4', arrow: false, cls: 'muted', hide: true},
      co: {kind: 'tile', x: 80, y: 186, w: 140, top: 'checkout', topSize: 13, label: 'يحسب الطلب'},
      port: {kind: 'box', x: 224, y: 200, w: 108, h: 46, title: 'Shipper', text: 'Cost(grams)', size: 'small', cls: 'teal', hide: true},
      sw: {kind: 'box', x: 300, y: 200, w: 210, h: 124, text: 'switch method {\ncase "standard"\ncase "express"\ncase "pickup"\n}', size: 'small', cls: 'warn'},
      s1: plug(56, 'Standard'), s2: plug(148, 'Express'), s3: plug(240, 'Pickup'), s4: plug(332, 'Drone'),
      p: {kind: 'token', x: 80, y: 142, w: 90, r: 14, text: '1500 g', hide: true},
      total: {kind: 'text', x: 80, y: 300, text: '', tcls: 't-big'},
      src: src(bySwitch, 'checkout.go', 60)
    },
    steps: [
      {title: 'switch يكبر مع كل طريقة', learn: 'المشكلة قبل النمط', body: '<p>تحسب <code>checkout</code> كلفة الشحن بـ <code>switch</code> على اسم الطريقة. كل طريقة شحن جديدة تعني فتح هذه الدالة وتعديلها وإعادة اختبار ما كان يعمل.</p>', insight: 'النمط جواب عن مشكلة. إن لم تشعر بالمشكلة بعد، فلا تحتاج النمط بعد.', caption: ['switch method', 'كل إضافة تعدّل كوداً يعمل.'], frames: [{set: {src: {hl: 3}, co: {cls: 'on'}, sw: {pulse: true}}}]},
      {title: 'واجهة بدالة واحدة', tag: 'حركة', learn: 'ماذا تحتاج checkout فعلاً', body: '<p>كل ما تحتاجه <code>checkout</code> من طريقة الشحن رقم واحد: الكلفة. نكتب هذا الاحتياج واجهة اسمها <code>Shipper</code> فيها دالة <code>Cost</code>، وتستقبلها الدالة بدل اسم الطريقة.</p>', insight: 'الواجهة يكتبها من يستخدمها، وبقدر حاجته. دالة واحدة تكفي هنا.', caption: ['Shipper', 'Cost(grams int) int'], frames: [{set: {sw: {hide: true}, port: {hide: false, pulse: true}, e0: {hide: false}, src: {lines: byInterface, title: 'shipper.go', hl: 1}}}]},
      {title: 'كل خوارزمية في نوع', tag: 'حركة', learn: 'الاستراتيجيات', body: '<p>صارت كل طريقة شحن نوعاً صغيراً يحقق الواجهة: <code>Standard</code> بسعر ثابت، و<code>Express</code> بسعر يتبع الوزن، و<code>Pickup</code> مجاناً. لا يعرف أحدها الآخر.</p>', caption: ['3 أنواع', 'كلها تحقق Shipper.'], frames: [{set: {s1: {hide: false, pulse: true}, e1: {hide: false}, src: {lines: strategies, title: 'strategies.go', hl: 1}}, ms: 0, wait: 400}, {set: {s2: {hide: false, pulse: true}, e2: {hide: false}, src: {hl: 5}}, ms: 0, wait: 400}, {set: {s3: {hide: false, pulse: true}, e3: {hide: false}, src: {hl: 9}}}]},
      {title: 'التبديل أثناء التشغيل', tag: 'حركة', learn: 'checkout لا تتغير', body: '<p>نمرر <code>Express{}</code> فتسأله <code>checkout</code> عن الكلفة: 900 ثابتة و20 لكل 100 غرام، أي 1200 لطرد وزنه 1500 غرام، والمجموع 13200. لو مررنا <code>Pickup{}</code> لعاد 12000 والدالة هي نفسها.</p>', caption: ['Express', '12000 + 1200 = 13200'], frames: [{set: {src: {lines: byInterface, title: 'shipper.go', hl: 7}, p: {hide: false}, co: {cls: 'on', pulse: true}}, ms: 0, wait: 300}, {set: {p: {x: 224, y: 156}, e0: flow}, ms: 600}, {set: {p: {x: 368, y: 108}, e2: flow, s2: {cls: 'on', pulse: true}}, ms: 600}, {set: {p: {text: '1200', cls: 'ok', w: 70}}, ms: 0, wait: 400}, {set: {p: {x: 80, y: 142}}, ms: 800}, {set: {total: {text: '13200'}, co: {cls: 'ok', pulse: true}}}]},
      {title: 'نوع جديد بلا تعديل', tag: 'نتيجة', tagClass: 'ok', learn: 'مفتوح للامتداد', body: '<p>شحن بطائرة مسيّرة؟ نكتب النوع <code>Drone</code> ونمرره. لم نفتح <code>checkout</code> ولم نلمس الأنواع الثلاثة، فلا شيء مما كان يعمل معرّض للكسر.</p>', insight: 'هذا هو المبدأ المفتوح المغلق: السلوك الجديد يأتي بكود جديد، لا بتعديل كود مجرَّب.', caption: ['Drone', 'نوع رابع، وcheckout كما هي.'], frames: [{set: {p: {hide: true}, s2: {cls: ''}, co: {cls: ''}, e0: mute, e2: mute, total: {text: ''}, src: {lines: drone, title: 'drone.go', hl: 1}}, ms: 0, wait: 300}, {set: {s4: {hide: false, cls: 'ok', pulse: true}, e4: {hide: false}}}]},
      {kind: 'code', title: 'شغّله بنفسك', tag: 'كود', tagClass: 'code', learn: 'البرنامج كاملاً وناتجه', body: '<p>أضف النوع <code>Drone</code> إلى القائمة في <code>main</code> وتأكد أن السطر الرابع يطبع 13500 دون أي تعديل على <code>checkout</code>.</p>', language: 'go', file: 'main.go', command: 'go run main.go', output: 'main.Standard: 12500\nmain.Express: 13200\nmain.Pickup: 12000', code: 'package main\n\nimport "fmt"\n\ntype Shipper interface {\n\tCost(grams int) int\n}\n\ntype Standard struct{}\n\nfunc (Standard) Cost(grams int) int { return 500 }\n\ntype Express struct{}\n\nfunc (Express) Cost(grams int) int { return 900 + grams/100*20 }\n\ntype Pickup struct{}\n\nfunc (Pickup) Cost(grams int) int { return 0 }\n\nfunc checkout(items int, grams int, s Shipper) int {\n\treturn items + s.Cost(grams)\n}\n\nfunc main() {\n\tfor _, s := range []Shipper{Standard{}, Express{}, Pickup{}} {\n\t\tfmt.Printf("%T: %d\\n", s, checkout(12000, 1500, s))\n\t}\n}'}
    ]
  });
})();
