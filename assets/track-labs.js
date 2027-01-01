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
  /* More tracks stand on platforms in front of the staircase: languages and frameworks, design concepts, and systems engineering. */
  const platforms = [
    {id: 'stack', label: '+ · لغات وأطر', x: 392, y: 492, lx: 366, ly: 574, tracks: [['typescript', 'TS', 'لغة TypeScript', 'JavaScript مع أنواع يفحصها المترجم قبل التشغيل.'], ['python', 'Py', 'لغة Python', 'لغة سهلة القراءة للواجهات والبيانات والأتمتة.'], ['fastapi', 'FastAPI', 'إطار FastAPI', 'واجهات Python سريعة: تحقق ووثائق من تلميحات الأنواع.']]},
    {id: 'design', label: '+ · مفاهيم التصميم', x: 676, y: 492, lx: 596, ly: 574, tracks: [['dependency-injection', 'DI', 'حقن الاعتماديات', 'من يصنع الكائنات ومن يستخدمها، ولماذا نفصل بينهما.'], ['database-design', 'Schema', 'تصميم قواعد البيانات', 'كيانات ومفاتيح وتطبيع: مخطط يحمي البيانات.'], ['api-design', 'API', 'تصميم واجهات API', 'الموارد والأخطاء والقوائم والإصدارات: قرارات تسبق الكود.']]},
    {id: 'systems', label: '+ · هندسة الأنظمة', x: 392, y: 624, lx: 366, ly: 706, tracks: [['concurrency', 'Sync', 'هندسة التزامن', 'سباقات وأقفال وجمود، تعيد إنتاجها ثم تصلحها.'], ['distributed-systems', 'Nodes', 'الأنظمة الموزعة', 'نسخ وإجماع وفشل جزئي حين يكبر النظام عن جهاز واحد.'], ['concepts', 'Map', 'خارطة المفاهيم', '164 مفهوماً في سبع محطات، ولكل مفهوم درسه.']]},
    {id: 'library1', label: '+ · مكتبة المهندس', x: 676, y: 624, lx: 596, ly: 706, tracks: [['data-systems', 'LSM', 'الأنظمة كثيفة البيانات', 'ما تحت قاعدة البيانات وما بعدها: تخزين وترميز ودفعات وتدفق.'], ['domain-driven-design', 'DDD', 'التصميم الموجَّه بالمجال', 'كود يتكلم لغة العمل، وحدود تفصل كل نموذج عن جاره.'], ['software-architecture', 'C4', 'معمارية البرمجيات', 'قرارات يصعب التراجع عنها: كيف تقيسها وتختار بينها وتحرس ما اخترت.']]},
    {id: 'library2', label: '', x: 392, y: 756, lx: 366, ly: 838, tracks: [['refactoring', 'LEGACY', 'إعادة الهيكلة والكود القديم', 'تغيير الكود القديم بأمان، خطوة خطوة.'], ['sre', 'SLO', 'هندسة الموثوقية SRE', 'تشغيل الخدمة بميزان: وعد يُقاس وميزانية تُنفَق.'], ['software-design', 'Deep', 'تصميم البرمجيات والتعقيد', 'تصميم يُقاس عند أول طلب تغيير: كم ملفاً تفتح، وكم يجب أن تعرف.']]}
  ];
  for (const platform of platforms) {
    const place = column => ({x: platform.x - column * A, y: platform.y + column * A / 2});
    hub[platform.id + 'Step'] = {kind: 'slab', ...place(1), a: A / 2, b: A * 1.5, d: 20};
    hub[platform.id + 'Level'] = {kind: 'text', x: platform.lx, y: platform.ly, text: platform.label, anchor: 'end', tcls: 't-big t-muted'};
    platform.tracks.forEach(([id, top, name, info], column) => {
      const {x, y} = place(column);
      hub[id] = {kind: 'tile', x, y: y - 14, w: 104, d: 14, top, topSize: top.length > 6 ? 14 : top.length > 4 ? 17 : 21, name, info, href: id + '/index.html'};
    });
  }
  const at = (id, lift = 34) => ({x: hub[id].x, y: hub[id].y - lift});
  hub.walker = {kind: 'token', ...at('linux'), r: 11, text: '', hide: true};
  S.hub = {
    view: [44, 4, 700, 874],
    label: 'مسارات الأكاديمية: اثنا عشر على أربع درجات هي الأساسيات ثم اللغات ثم الخدمات ثم الذكاء الاصطناعي، وثلاثة في حِرفة البرمجة ترافق كل درجة، وستة على منصتين أمام الدرج: لغات وأطر، ومفاهيم التصميم، ثم مساران وخارطة مفاهيم في هندسة الأنظمة، ثم ستة مسارات في مكتبة المهندس.',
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
  /* stack:typescript:scene:begin */
  /* TypeScript: a value with the wrong shape is stopped by tsc before the program runs; the fixed value passes. */
  S.typescript = mini({
  e1: edge('file', 'tsc'), e2: edge('tsc', 'node'),
  file: tile(62, 104, '.ts', {w: 88}), tsc: tile(180, 104, 'tsc', {w: 88}), node: tile(298, 104, 'node', {w: 88}),
  p: {kind: 'token', x: 62, y: 66, w: 98, r: 14, text: 'price: "20"', hide: true}
  }, async scene => {
  await scene.set({p: {hide: false}, file: {cls: 'on'}}, 0);
  await scene.set({p: {x: 180}, e1: {cls: 'flow'}}, 800);
  await scene.set({tsc: {cls: 'bad', pulse: true}, p: {cls: 'bad'}, node: {dim: true}}, 0); await wait(1000);
  await scene.set({p: {hide: true}}, 0); await wait(450);
  await scene.set({p: {x: 62, text: 'price: 20', cls: '', w: 86, hide: false}, tsc: {cls: ''}}, 0); await wait(350);
  await scene.set({p: {x: 180}}, 800);
  await scene.set({tsc: {cls: 'ok', pulse: true}, e2: {cls: 'flow'}, node: {dim: false}}, 0); await wait(300);
  await scene.set({p: {x: 298}}, 800);
  await scene.set({node: {cls: 'ok', pulse: true}, p: {cls: 'ok'}}, 0); await wait(900);
  await scene.set({p: {hide: true}}, 0);
  });
  /* stack:typescript:scene:end */
  /* stack:python:scene:begin */
  /* Python: two names on one list. A change through b shows at a, then b moves to a list of its own.
   An edge is redrawn only when its own props change, so each arrow is shown after its name tag has stopped moving,
   and the round puts b back itself before the loop resets the scene. */
  S['python'] = mini({
  ea: edge('a', 'l1', {arrow: true, cls: ''}), eb: edge('b', 'l1', {arrow: true, cls: 'teal'}), en: edge('b', 'l2', {arrow: true, cls: 'teal', hide: true}),
  l1: {kind: 'box', x: 240, y: 70, w: 160, h: 44, text: '[1, 2]'},
  l2: {kind: 'box', x: 240, y: 156, w: 160, h: 44, text: '[1, 2, 3, 4]', hide: true},
  a: {kind: 'box', x: 56, y: 46, w: 52, h: 32, text: 'a', cls: 'on', shadow: false},
  b: {kind: 'box', x: 56, y: 94, w: 52, h: 32, text: 'b', cls: 'teal', shadow: false},
  v: {kind: 'token', x: 98, y: 89, r: 12, text: '3', cls: 'teal', hide: true}
  }, async scene => {
  await scene.set({v: {hide: false}, b: {pulse: true}}, 0); await wait(300);
  await scene.set({v: {x: 267, y: 70}}, 700);
  await scene.set({v: {hide: true}, l1: {text: '[1, 2, 3]', cls: 'warn', pulse: true}, a: {pulse: true}}, 0); await wait(1000);
  await scene.set({l1: {cls: ''}, l2: {hide: false, pulse: true}}, 0); await wait(400);
  await scene.set({b: {y: 156}, eb: {hide: true}}, 600);
  await scene.set({en: {hide: false}}, 0); await wait(1400);
  await scene.set({en: {hide: true}, l2: {hide: true}}, 0);
  await scene.set({b: {y: 94}}, 450);
  await scene.set({eb: {hide: false}, l1: {text: '[1, 2]'}}, 0);
  });
  /* stack:python:scene:end */
  /* stack:fastapi:scene:begin */
  S.fastapi = mini({
  e1: edge('c', 'g'), e2: edge('g', 'f'),
  c: tile(54, 108, 'curl', {w: 84}),
  g: {kind: 'box', x: 180, y: 112, w: 92, h: 44, text: 'TaskIn', sub: 'priority: int', cls: 'teal'},
  f: tile(306, 108, 'def', {w: 84}),
  p: {kind: 'token', x: 54, y: 72, w: 66, r: 13, text: '"high"', hide: true}
  }, async scene => {
  await scene.set({p: {hide: false}, c: {cls: 'on'}}, 0);
  await scene.set({p: {x: 180}, e1: {cls: 'flow'}}, 700);
  await scene.set({g: {cls: 'bad', pulse: true}, p: {text: '422', cls: 'bad'}}, 0); await wait(400);
  await scene.set({p: {x: 54}}, 700); await wait(450);
  await scene.set({p: {text: '"3"', cls: ''}, g: {cls: 'teal'}}, 0); await wait(250);
  await scene.set({p: {x: 180}}, 700);
  await scene.set({g: {cls: 'ok', pulse: true}, p: {text: '3'}}, 0); await wait(350);
  await scene.set({p: {x: 306}, e2: {cls: 'flow'}}, 700);
  await scene.set({f: {cls: 'on', pulse: true}, p: {text: '201', cls: 'ok'}}, 0); await wait(350);
  await scene.set({p: {x: 54}}, 1000);
  await scene.set({c: {cls: 'ok', pulse: true}}, 0);
  });
  /* stack:fastapi:scene:end */
  /* stack:dependency-injection:scene:begin */
  /* The mailer starts inside the class, moves out and is injected, then a fake of another colour takes its place. */
  S['dependency-injection'] = mini({
  cls: {kind: 'zone', x: 14, y: 22, w: 170, h: 156},
  name: {kind: 'text', x: 99, y: 50, text: 'class Signup', tcls: 't-small t-mono t-muted'},
  inj: edge('smtp', 'slot', {arrow: true, cls: '', hide: true}),
  slot: {kind: 'box', x: 99, y: 112, w: 116, h: 42, text: 'Mailer', size: 'small', shadow: false, hide: true},
  smtp: {kind: 'box', x: 99, y: 112, w: 116, h: 42, text: 'SmtpMailer', size: 'small', cls: 'on'},
  fake: {kind: 'box', x: 284, y: 168, w: 116, h: 42, text: 'FakeMailer', size: 'small', cls: 'teal', hide: true}
  }, async scene => {
  await wait(800);
  await scene.set({smtp: {x: 284}, slot: {hide: false}}, 800);
  await scene.set({inj: {hide: false, cls: 'flow'}, slot: {cls: 'on', pulse: true}}, 0); await wait(1100);
  await scene.set({inj: {hide: true}, slot: {cls: ''}, smtp: {y: 50, dim: true}, fake: {hide: false, y: 112}}, 600);
  await scene.set({inj: {from: 'fake', hide: false, cls: 'teal flow'}, slot: {cls: 'teal', pulse: true}}, 0);
  });
  /* stack:dependency-injection:scene:end */
  /* stack:database-design:scene:begin */
  /* Database design: two wide rows repeat the customer. The repeated cells merge into one row, and both orders point to it.
   An edge is redrawn only when its own props change, so the arrows are shown after the boxes have stopped,
   and the round hides them and puts the boxes back itself before the loop resets the scene. */
  const ddMiniRow = [66, 134];
  const ddMiniBox = (x, row, text, more = {}) => ({kind: 'box', x, y: ddMiniRow[row], w: 112, h: 40, text, ...more});
  S['database-design'] = mini({
  e0: edge('o0', 'c0', {arrow: true, cls: 'teal', hide: true}), e1: edge('o1', 'c0', {arrow: true, cls: 'teal', hide: true}),
  o0: ddMiniBox(122, 0, 'laptop'), o1: ddMiniBox(122, 1, 'screen'),
  c1: ddMiniBox(238, 1, 'Lina', {cls: 'warn'}), c0: ddMiniBox(238, 0, 'Lina', {cls: 'warn'})
  }, async scene => {
  await wait(500);
  await scene.set({c0: {pulse: true}, c1: {pulse: true}}, 0); await wait(900);
  await scene.set({o0: {x: 78}, o1: {x: 78}, c0: {x: 276, y: 100}, c1: {x: 276, y: 100}}, 800);
  await scene.set({c1: {hide: true}, c0: {cls: 'ok', pulse: true}}, 0); await wait(350);
  await scene.set({e0: {hide: false}, e1: {hide: false}}, 0); await wait(1900);
  await scene.set({e0: {hide: true}, e1: {hide: true}}, 0); await wait(300);
  await scene.set({c1: {hide: false}, c0: {cls: 'warn'}}, 0);
  await scene.set({o0: {x: 122}, o1: {x: 122}, c0: {x: 238, y: ddMiniRow[0]}, c1: {x: 238, y: ddMiniRow[1]}}, 500);
  });
  /* stack:database-design:scene:end */
  /* stack:api-design:scene:begin */
  /* API design: a page window that counts positions. A new item pushes in, and the next window repeats one (labelled «مكرر»). */
  const adMiniX = i => 40 + i * 56;
  const adMiniWin = from => ({x1: adMiniX(from) - 27, x2: adMiniX(from + 2) + 27});
  S['api-design'] = mini({
  win: {kind: 'span', ...adMiniWin(0), y: 146, text: 'offset=0'},
  ...Object.fromEntries([5, 4, 3, 2, 1].map((id, i) => ['n' + id, {kind: 'box', x: adMiniX(i), y: 104, w: 44, h: 42, text: String(id), title: ''}])),
  n6: {kind: 'box', x: adMiniX(0), y: 42, w: 44, h: 42, text: '6', cls: 'on', hide: true}
  }, async scene => {
  await scene.set({n5: {cls: 'teal'}, n4: {cls: 'teal'}, n3: {cls: 'teal'}}, 0); await wait(800);
  await scene.set({n6: {hide: false, pulse: true}}, 0); await wait(450);
  await scene.set(Object.fromEntries([5, 4, 3, 2, 1].map((id, i) => ['n' + id, {x: adMiniX(i + 1)}])), 600);
  await scene.set({n6: {y: 104}}, 350); await wait(350);
  await scene.set({win: {...adMiniWin(3), text: 'offset=3'}}, 800);
  await scene.set({n3: {cls: 'bad', pulse: true, title: 'مكرر'}, n2: {cls: 'teal'}, n1: {cls: 'teal'}}, 0); await wait(500);
  });
  /* stack:api-design:scene:end */
  /* depth:concurrency:scene:begin */
  /* Concurrency: two requests reach the last item together and both win, so the stock drops to -1. Then a lock lets one in at a time. */
  S.concurrency = mini({
  z: {kind: 'zone', x: 108, y: 26, w: 144, h: 158, hide: true},
  stock: {kind: 'tile', x: 180, y: 106, w: 108, top: '1', label: 'stock = 1'},
  a: {kind: 'token', x: 40, y: 62, r: 17, text: 'A'}, b: {kind: 'token', x: 320, y: 62, r: 17, text: 'B', cls: 'teal'},
  lock: {kind: 'token', x: 180, y: 26, w: 62, r: 13, text: 'lock', cls: 'muted', hide: true}
  }, async scene => {
  await wait(500);
  await scene.set({a: {x: 146}, b: {x: 214}}, 750);
  await scene.set({a: {cls: 'ok', pulse: true}, b: {cls: 'ok', pulse: true}}, 0); await wait(350);
  await scene.set({stock: {top: '-1', label: 'stock = -1', cls: 'bad', pulse: true}}, 0); await wait(1600);
  await scene.set({a: {x: 40, cls: ''}, b: {x: 320, cls: 'teal'}, stock: {top: '1', label: 'stock = 1', cls: ''}}, 500);
  await scene.set({z: {hide: false}, lock: {hide: false, pulse: true}}, 0); await wait(500);
  await scene.set({a: {x: 146}, b: {x: 278}, z: {cls: 'on'}, lock: {cls: ''}}, 750);
  await scene.set({a: {cls: 'ok', pulse: true}, b: {cls: 'muted'}, stock: {top: '0', label: 'stock = 0', cls: 'ok', pulse: true}}, 0);
  await wait(1200);
  });
  /* depth:concurrency:scene:end */
  /* depth:distributed-systems:scene:begin */
  /* Distributed systems: the link to one node is cut. Alone it refuses a write, the pair accepts one, and the value reaches the lone node when the link returns. */
  const dsmNode = (x, y) => tile(x, y, 'x=1', {w: 88, topSize: 17});
  S['distributed-systems'] = mini({
  e1: edge('a', 'b'), e2: edge('a', 'c'), e3: edge('b', 'c'),
  cut: {kind: 'edge', from: [172, 14], to: [172, 186], cls: 'bad', arrow: false, hide: true},
  a: dsmNode(76, 108), b: dsmNode(262, 50), c: dsmNode(262, 146),
  w2: {kind: 'token', x: 76, y: 24, w: 46, r: 12, text: 'x=2', hide: true},
  w3: {kind: 'token', x: 330, y: 24, w: 46, r: 12, text: 'x=3', cls: 'teal', hide: true},
  v: {kind: 'token', x: 262, y: 44, w: 46, r: 12, text: 'x=3', cls: 'teal', hide: true}
  }, async scene => {
  await wait(600);
  await scene.set({cut: {hide: false, pulse: true}, e1: {hide: true}, e2: {hide: true}}, 0); await wait(700);
  await scene.set({w2: {hide: false}}, 0); await wait(250);
  await scene.set({w2: {y: 84}}, 550);
  await scene.set({w2: {cls: 'bad'}, a: {cls: 'bad', pulse: true}}, 0);
  await scene.set({w2: {y: 24}}, 400); await wait(350);
  await scene.set({w3: {hide: false}}, 0); await wait(250);
  await scene.set({w3: {x: 262, y: 44}}, 550);
  await scene.set({w3: {hide: true}, b: {top: 'x=3', cls: 'ok', pulse: true}, c: {top: 'x=3', cls: 'ok', pulse: true}}, 0); await wait(1000);
  await scene.set({cut: {hide: true}, w2: {hide: true}, a: {cls: ''}, e1: {hide: false, cls: 'flow'}, e2: {hide: false}}, 0); await wait(450);
  await scene.set({v: {hide: false}}, 0);
  await scene.set({v: {x: 76, y: 102}}, 850);
  await scene.set({v: {hide: true}, e1: {cls: 'muted'}, a: {top: 'x=3', cls: 'ok', pulse: true}}, 0);
  await wait(700);
  });
  /* depth:distributed-systems:scene:end */
  /* depth:concepts:scene:begin */
  /* Concepts map: one page, two ways to ask. Six small queries climb the counter to 6, then one query carries every row and it stays at 1. */
  S.concepts = mini({
  e: edge('page', 'db'),
  page: tile(66, 104, 'page', {w: 104}), db: tile(294, 104, 'SQL', {w: 104, cls: 'teal'}),
  n: {kind: 'box', x: 180, y: 34, w: 124, h: 34, text: 'queries: 0', shadow: false},
  t: {kind: 'token', x: 66, y: 96, w: 58, r: 13, text: 'posts', hide: true},
  ...Object.fromEntries([0, 1, 2, 3, 4].map(i => ['q' + i, dot(66, 96, {r: 8, hide: true})]))
  }, async scene => {
  await wait(300);
  await scene.set({t: {hide: false}, page: {cls: 'on'}, e: {cls: 'flow'}}, 0);
  await scene.set({t: {x: 294}}, 650);
  await scene.set({t: {hide: true}, n: {text: 'queries: 1'}, db: {pulse: true}}, 0); await wait(350);
  await Promise.all([0, 1, 2, 3, 4].map(async i => {
    await wait(i * 260);
    await scene.set({['q' + i]: {hide: false}}, 0);
    await scene.set({['q' + i]: {x: 294}}, 600);
    await scene.set({['q' + i]: {hide: true}, n: {text: 'queries: ' + (i + 2), cls: 'warn'}, db: {pulse: true}}, 0);
  }));
  await scene.set({n: {cls: 'bad', pulse: true}, page: {pulse: true}, e: {cls: 'muted'}}, 0); await wait(1500);
  await scene.set({n: {text: 'queries: 0', cls: ''}, t: {x: 66, text: 'JOIN', cls: 'ok'}}, 0); await wait(500);
  await scene.set({t: {hide: false}, e: {cls: 'flow'}}, 0);
  await scene.set({t: {x: 294}}, 650);
  await scene.set({n: {text: 'queries: 1', cls: 'ok', pulse: true}, db: {pulse: true}, t: {text: '5 rows', w: 66}}, 0); await wait(300);
  await scene.set({t: {x: 66}}, 650);
  await scene.set({page: {cls: 'ok', pulse: true}, e: {cls: 'muted'}}, 0);
  await wait(1200);
  });
  /* depth:concepts:scene:end */
  /* books:data-systems:scene:begin */
  /* Data systems: every write is appended to the end of one file, and an index entry jumps to the newest record of its key. */
  const dtmRec = text => ({kind: 'box', x: 318, y: 34, w: 70, h: 32, text, size: 'small', shadow: false, hide: true});
  const dtmAt = [58, 139, 220, 301];
  S['data-systems'] = mini({
  f: {kind: 'zone', x: 14, y: 92, w: 332, h: 72},
  e: {kind: 'edge', from: 'ix', to: 'r1', hide: true},
  ix: {kind: 'token', x: 110, y: 34, w: 92, r: 14, text: 'index[A7]'},
  r1: dtmRec('A7,5'), r2: dtmRec('B2,9'), r3: dtmRec('A7,4'), r4: dtmRec('A7,3')
  }, async scene => {
  await wait(400);
  await scene.set({r1: {hide: false}}, 0); await scene.set({r1: {x: dtmAt[0], y: 128}}, 450);
  await scene.set({r1: {cls: 'on', pulse: true}, e: {hide: false}}, 0); await wait(700);
  await scene.set({r2: {hide: false}}, 0); await scene.set({r2: {x: dtmAt[1], y: 128}}, 450); await wait(500);
  await scene.set({r3: {hide: false}}, 0); await scene.set({r3: {x: dtmAt[2], y: 128}}, 450);
  await scene.set({r3: {cls: 'on', pulse: true}, r1: {cls: '', dim: true}, e: {to: 'r3'}}, 0); await wait(800);
  await scene.set({r4: {hide: false}}, 0); await scene.set({r4: {x: dtmAt[3], y: 128}}, 450);
  await scene.set({r4: {cls: 'on', pulse: true}, r3: {cls: '', dim: true}, e: {to: 'r4'}}, 0); await wait(1300);
  });
  /* books:data-systems:scene:end */
  /* books:domain-driven-design:scene:begin */
  /* Domain-driven design: one word, Product, means two things. The shared box splits into one model per context,
   and only the SKU crosses the line between them. */
  const dmnmHalf = (text, more) => ({kind: 'box', x: 180, y: 112, w: 124, h: 40, text, size: 'small', shadow: false, hide: true, ...more});
  S['domain-driven-design'] = mini({
  za: {kind: 'zone', x: 14, y: 34, w: 160, h: 140, title: 'الكتالوج'},
  zb: {kind: 'zone', x: 186, y: 34, w: 160, h: 140, title: 'الشحن'},
  k: {kind: 'edge', from: 'a', to: 'b', cls: 'muted', arrow: false, label: 'SKU', hide: true},
  p: {kind: 'box', x: 180, y: 112, w: 130, h: 44, text: 'Product', shadow: false},
  a: dmnmHalf('name · price'), b: dmnmHalf('weight')
  }, async scene => {
  await wait(500);
  await scene.set({p: {pulse: true}}, 0); await wait(900);
  await scene.set({p: {cls: 'bad'}}, 0); await wait(700);
  await scene.set({p: {hide: true, dim: false}, a: {hide: false}, b: {hide: false}}, 0);
  await scene.set({a: {x: 88}, b: {x: 272}}, 550);
  await scene.set({a: {cls: 'on', pulse: true}, b: {cls: 'teal', pulse: true}, k: {hide: false}}, 0); await wait(1700);
  });
  /* books:domain-driven-design:scene:end */
  /* books:software-architecture:scene:begin */
  /* Software architecture: the drawing allows three arrows. A fourth one, domain -> store, slips into the code,
   and the check that reads the imports turns from ok to FAIL. */
  const sarmBox = (x, y, text) => ({kind: 'box', x, y, w: 86, h: 34, text, size: 'small', shadow: false});
  S['software-architecture'] = mini({
  e1: {kind: 'edge', from: 'a', to: 'b'},
  e2: {kind: 'edge', from: 'b', to: 'c'},
  e3: {kind: 'edge', from: 'b', to: 'd'},
  x: {kind: 'edge', from: 'c', to: 'd', cls: 'muted', hide: true},
  a: sarmBox(58, 62, 'httpapi'), b: sarmBox(180, 62, 'app'), c: sarmBox(302, 62, 'domain'), d: sarmBox(241, 152, 'store'),
  chk: {kind: 'token', x: 84, y: 152, w: 104, r: 12, text: 'ok', cls: 'ok'}
  }, async scene => {
  await wait(700);
  await scene.set({c: {pulse: true}}, 0); await wait(500);
  await scene.set({x: {hide: false}}, 0); await wait(1000);
  await scene.set({chk: {pulse: true}}, 0); await wait(400);
  await scene.set({x: {cls: 'bad'}, c: {cls: 'bad'}, chk: {text: 'FAIL', cls: 'bad', pulse: true}}, 0); await wait(1800);
  });
  /* books:software-architecture:scene:end */
  /* books:refactoring:scene:begin */
  /* Refactoring: one edit at the top of a legacy function. The single case checked by hand turns green,
   then a whole row that nobody asked to change turns red. */
  const rfmSix = [0, 1, 2, 3, 4, 5];
  const rfmCell = (i, row) => ({kind: 'box', x: 60 + i * 48, y: 118 + row * 36, w: 40, h: 24, text: '', size: 'small', shadow: false});
  S['refactoring'] = mini({
  f: {kind: 'box', x: 180, y: 52, w: 150, h: 38, text: 'rate := 300', shadow: false},
  ...Object.fromEntries(rfmSix.flatMap(i => [['a' + i, rfmCell(i, 0)], ['b' + i, rfmCell(i, 1)]]))
  }, async scene => {
  await wait(600);
  await scene.set({f: {text: 'rate = 200', cls: 'on', pulse: true}}, 0); await wait(900);
  await scene.set({a2: {cls: 'ok', pulse: true}}, 0); await wait(1000);
  await scene.set(Object.fromEntries(rfmSix.map(i => ['b' + i, {cls: 'bad'}])), 0); await wait(300);
  await scene.set({b2: {pulse: true}}, 0); await wait(1700);
  });
  /* books:refactoring:scene:end */
  /* books:sre:scene:begin */
  /* Site reliability: errors arrive minute by minute. A short blip leaves the phone quiet; a bad release that keeps burning
   the budget makes it ring. */
  const srmTen = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
  S['sre'] = mini({
  slo: {kind: 'token', x: 98, y: 44, w: 128, r: 13, text: 'SLO 99.9%', cls: 'teal'},
  ...Object.fromEntries(srmTen.map(i => ['m' + i, {kind: 'box', x: 36 + i * 32, y: 98, w: 26, h: 26, text: '', size: 'small', shadow: false}])),
  ph: {kind: 'box', x: 180, y: 160, w: 170, h: 40, text: 'on-call: quiet', shadow: false}
  }, async scene => {
  await wait(600);
  await scene.set({m2: {cls: 'warn', pulse: true}}, 0); await wait(900);
  await scene.set({m5: {cls: 'bad'}}, 0); await wait(350);
  await scene.set({m6: {cls: 'bad'}}, 0); await wait(350);
  await scene.set({m7: {cls: 'bad'}, ph: {text: 'on-call: RING', cls: 'bad', pulse: true}}, 0); await wait(1700);
  });
  /* books:sre:scene:end */
  /* books:software-design:scene:begin */
  /* Software design: three small functions wait for a caller to combine them in the right order; then they move behind one door. */
  const sfmFn = (y, text) => ({kind: 'box', x: 232, y, w: 112, h: 32, text, size: 'small', shadow: false});
  S['software-design'] = mini({
  z: {kind: 'zone', x: 158, y: 20, w: 192, h: 172, title: 'search'},
  e1: {kind: 'edge', from: 'c', to: 'a1', cls: 'muted'}, e2: {kind: 'edge', from: 'c', to: 'a2', cls: 'muted'}, e3: {kind: 'edge', from: 'c', to: 'a3', cls: 'muted'},
  e: {kind: 'edge', from: 'c', to: 'd', cls: 'flow teal', hide: true},
  c: {kind: 'box', x: 62, y: 108, w: 90, h: 40, text: 'caller', shadow: false},
  a1: sfmFn(62, 'Normalize'), a2: sfmFn(108, 'Build'), a3: sfmFn(154, 'Lookup'),
  d: {kind: 'box', x: 206, y: 108, w: 82, h: 44, text: 'Search', cls: 'teal', shadow: false, hide: true}
  }, async scene => {
  await wait(600);
  await scene.set({a1: {pulse: true}}, 0); await wait(350);
  await scene.set({a2: {pulse: true}}, 0); await wait(350);
  await scene.set({a3: {pulse: true}}, 0); await wait(700);
  await scene.set({e1: {hide: true}, e2: {hide: true}, e3: {hide: true}}, 0);
  await scene.set({a1: {x: 300, w: 88, cls: 'ghost'}, a2: {x: 300, w: 88, cls: 'ghost'}, a3: {x: 300, w: 88, cls: 'ghost'}}, 600);
  await scene.set({d: {hide: false, pulse: true}, e: {hide: false}}, 0); await wait(1700);
  });
  /* books:software-design:scene:end */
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
  /* stack:typescript:lab:begin */
  /* TypeScript: the same cart total, first as JavaScript that prints 1020, then typed so that tsc stops the mistake.
   Every output below was copied from real runs (Node 22.24, TypeScript 7.1.2). */
  const tsJs = ['function total(items) {', '  let sum = 0;', '  for (const item of items) {', '    sum += item.price;', '  }', '  return sum;', '}', '', 'const cart = [', '  { name: "book", price: 10 },', '  { name: "pen", price: "20" },', '];', 'console.log("total:", total(cart));'];
  const tsBad = ['type Item = {', '  name: string;', '  price: number;', '};', '', 'function total(items: Item[]): number {', '  let sum = 0;', '  for (const item of items) {', '    sum += item.price;', '  }', '  return sum;', '}', '', 'const cart: Item[] = [', '  { name: "book", price: 10 },', '  { name: "pen", price: "20" },', '];', 'console.log("total:", total(cart));'];
  const tsGood = tsBad.map(line => line.replace('"20"', '20'));
  const tsError = ['main.ts(16,18): error TS2322:', "Type 'string' is not assignable to type 'number'."];
  /* The two prices leave from where they are written, stop above the type at the gate, and end in the sum. */
  const tsHome = {t1: {x: 151, y: 77}, t2: {x: 351, y: 77}};
  const tsGate = {t1: {x: 174, y: 140}, t2: {x: 307, y: 140}};
  const tsSum = {x: 220, y: 264};
  const tsLabel = 't-small t-mono t-muted', tsLabelOn = 't-small t-mono t-accent';
  L.typescript = std({
  title: 'الخطأ يظهر قبل التشغيل',
  items: {
    cart: {kind: 'zone', x: 20, y: 10, w: 400, h: 94}, cartT: {kind: 'text', x: 220, y: 32, text: 'cart', tcls: tsLabel},
    fn: {kind: 'zone', x: 20, y: 206, w: 400, h: 92}, fnT: {kind: 'text', x: 220, y: 228, text: 'total(items)', tcls: tsLabel},
    i1: {kind: 'box', x: 120, y: 68, w: 170, h: 46, text: 'name: "book"\nprice: 10'},
    i2: {kind: 'box', x: 320, y: 68, w: 170, h: 46, text: 'name: "pen"\nprice: "20"'},
    shape: {kind: 'box', x: 220, y: 172, w: 400, h: 32, text: 'شكل البيانات: غير مكتوب', cls: 'ghost', shadow: false},
    tsc: {kind: 'token', x: 46, y: 172, w: 48, r: 14, text: 'tsc', hide: true},
    sum: {kind: 'box', ...tsSum, w: 230, h: 40, text: 'sum = 0'},
    t1: {kind: 'token', ...tsHome.t1, w: 40, r: 13, text: '10', hide: true},
    t2: {kind: 'token', ...tsHome.t2, w: 48, r: 13, text: '"20"', hide: true},
    out: {kind: 'term', x: 20, y: 314, w: 400, h: 97, lines: ['$'], title: 'terminal'},
    src: src(tsJs, 'main.js', 18)
  },
  steps: [
    {title: 'دالة تجمع الأسعار', learn: 'ما تتوقعه الدالة غير مكتوب', body: '<p>تجمع الدالة <code>total</code> أسعار السلة. هي تتوقع أن يكون كل <code>price</code> عدداً، لكن لا شيء في الملف يقول ذلك. وسعر القلم كُتب نصاً: <code>"20"</code>.</p>', insight: 'ما تتوقعه الدالة من بياناتها موجود في رأس من كتبها فقط. JavaScript لا تعرفه.', caption: ['price: "20"', 'نص بين علامتي تنصيص، لا عدد.'], frames: [
      {set: {src: {hl: 4}, sum: {pulse: true}}, ms: 0, wait: 600},
      {set: {shape: {pulse: true}}, ms: 0, wait: 600},
      {set: {src: {hl: 11}, i2: {cls: 'warn', pulse: true}}}
    ]},
    {title: 'JavaScript لا تعترض', tag: 'تحذير', tagClass: 'warn', learn: 'خطأ يمر بلا رسالة', body: '<p>شغّل الملف بالأمر <code>node main.js</code>. حين يصل الجمع إلى النص <code>"20"</code> تحوّل JavaScript العدد 10 إلى نص وتلصقهما: <code>"1020"</code>. يطبع البرنامج 1020 بدل 30.</p>', insight: 'لم يتوقف البرنامج ولم يحذّر، فأول من يرى الخطأ هو المستخدم أمام فاتورته.', caption: ['total: 1020', 'المتوقع 30، ولا رسالة خطأ.'], frames: [
      {set: {src: {hl: 13}, out: {lines: []}}, ms: 0, wait: 0},
      {set: {out: {lines: ['$ node main.js']}, t1: {hide: false}}, ms: 0, wait: 450},
      {set: {src: {hl: 4}, t1: tsSum}, ms: 650, wait: 80},
      {set: {t1: {hide: true}, sum: {text: '0 + 10 = 10', pulse: true}}, ms: 0, wait: 450},
      {set: {t2: {hide: false}}, ms: 0, wait: 300},
      {set: {t2: tsSum}, ms: 650, wait: 80},
      {set: {t2: {hide: true}, sum: {text: '10 + "20" = "1020"', cls: 'bad', pulse: true}}, ms: 0, wait: 450},
      {set: {src: {hl: 13}, out: {lines: ['$ node main.js', 'total: 1020']}}}
    ]},
    {title: 'صف شكل البيانات', tag: 'حركة', learn: 'النوع يصف الشكل', body: '<p>غيّر امتداد الملف إلى <code>.ts</code> واكتب الوصف: النوع <code>Item</code> يقول إن <code>price</code> عدد. ثم اكتب بعد <code>items</code> و<code>cart</code> نقطتين والنوع <code>Item[]</code>، أي مصفوفة عناصرها بهذا الشكل. أما <code>: number</code> بعد قوسي الدالة فهو نوع ما تعيده.</p>', insight: 'لم يتغير سطر واحد من منطق الدالة. أضفنا وصفاً فقط، وهذا ما تضيفه TypeScript إلى JavaScript.', caption: ['type Item', 'السعر يجب أن يكون عدداً.'], frames: [
      {set: {src: {lines: tsBad, title: 'main.ts', hl: 3}, out: {lines: ['$']}, sum: {text: 'sum = 0', cls: ''}, ...tsHome, shape: {text: 'type Item = { name: string; price: number }', size: 'small', cls: 'teal', pulse: true}}, ms: 0, wait: 800},
      {set: {src: {hl: 6}, fn: {cls: 'on'}, fnT: {text: 'total(items: Item[]): number', tcls: tsLabelOn}}, ms: 0, wait: 800},
      {set: {src: {hl: 14}, fn: {cls: ''}, fnT: {tcls: tsLabel}, cart: {cls: 'on'}, cartT: {text: 'cart: Item[]', tcls: tsLabelOn}}}
    ]},
    {title: 'tsc يوقف الخطأ', tag: 'حركة', learn: 'قراءة رسالة المترجم', body: '<p>الأمر <code>npx tsc</code> يقرأ الملف ويقارن كل قيمة بوصفها، ولا يشغّل شيئاً. الكتاب يطابق الوصف، والقلم لا يطابقه: الخطأ TS2322 في السطر 16 والعمود 18، حيث كُتب <code>price</code>.</p>', insight: 'اقرأ الرسالة من اليسار: اسم الملف، ثم السطر والعمود بين قوسين، ثم رمز الخطأ، ثم السبب. في طرفية تعرض الألوان يكتب tsc الموضع بصيغة <code>main.ts:16:18</code> ويعرض تحته السطر نفسه.', caption: ['TS2322', 'نص في موضع عدد، ولم يعمل أي سطر.'], frames: [
      {set: {src: {hl: 14}, cart: {cls: ''}, cartT: {tcls: tsLabel}, out: {lines: []}, shape: {x: 249, w: 342}}, ms: 350, wait: 0},
      {set: {tsc: {hide: false, pulse: true}, out: {lines: ['$ npx tsc']}}, ms: 0, wait: 350},
      {set: {t1: {hide: false, ...tsGate.t1}, t2: {hide: false, ...tsGate.t2}}, ms: 650, wait: 150},
      {set: {src: {hl: 15}, t1: {cls: 'ok'}, i1: {cls: 'ok'}}, ms: 0, wait: 400},
      {set: {src: {hl: 16}, t2: {cls: 'bad'}, i2: {cls: 'bad', pulse: true}, tsc: {cls: 'bad', pulse: true}, fn: {dim: true}, fnT: {dim: true}, sum: {dim: true}, out: {lines: ['$ npx tsc', ...tsError]}}}
    ]},
    {title: 'أصلح ثم شغّل', tag: 'نتيجة', tagClass: 'ok', learn: 'الفحص أولاً ثم التشغيل', body: '<p>احذف علامتي التنصيص ليصير السعر <code>20</code>. الآن لا يطبع <code>npx tsc</code> شيئاً، وصمته يعني أن الفحص نجح. بعدها يحذف Node الأنواع ويشغّل ما بقي، فيطبع <code>node main.ts</code> المجموع الصحيح 30.</p>', insight: 'Node لا يفحص الأنواع: لو شغّلت الملف الخاطئ بالأمر <code>node main.ts</code> لطبع 1020 من جديد.', caption: ['total: 30', 'فحص صامت، ثم تشغيل صحيح.'], frames: [
      {set: {src: {lines: tsGood, hl: 16}, i2: {text: 'name: "pen"\nprice: 20', cls: 'ok', pulse: true}, t2: {text: '20', cls: 'ok', w: 40}, tsc: {cls: ''}, out: {lines: []}}, ms: 0, wait: 450},
      {set: {out: {lines: ['$ npx tsc']}}, ms: 0, wait: 500},
      {set: {tsc: {cls: 'ok', pulse: true}, fn: {dim: false}, fnT: {dim: false}, sum: {dim: false}}, ms: 0, wait: 450},
      {set: {src: {hl: 18}, out: {lines: ['$ npx tsc', '$ node main.ts']}, shape: {dim: true}, cartT: {text: 'cart'}, fnT: {text: 'total(items)'}, t1: tsSum}, ms: 650, wait: 80},
      {set: {t1: {hide: true}, sum: {text: '0 + 10 = 10', pulse: true}}, ms: 0, wait: 350},
      {set: {t2: tsSum}, ms: 650, wait: 80},
      {set: {t2: {hide: true}, sum: {text: '10 + 20 = 30', cls: 'ok', pulse: true}, out: {lines: ['$ npx tsc', '$ node main.ts', 'total: 30']}}}
    ]},
    {kind: 'code', title: 'شغّله بنفسك', tag: 'كود', tagClass: 'code', learn: 'البرنامج كاملاً وناتجه', body: '<p>في مجلد جديد نفّذ <code>npm install -D typescript</code> واحفظ البرنامج باسم <code>main.ts</code>، ثم نفّذ الأمر. تشغيل ملف <code>.ts</code> مباشرة يحتاج Node 22.18 أو أحدث. أعد علامتي التنصيص حول 20 لترى الخطأ بنفسك.</p>', insight: 'الخيار <code>--noEmit</code> يعني: افحص ولا تكتب ملفات. في دروس المسار نضعه في ملف <code>tsconfig.json</code>، فيكفي <code>npx tsc</code> وحده كما في الخطوات السابقة.', language: 'typescript', file: 'main.ts', command: 'npx tsc --noEmit main.ts && node main.ts', output: 'total: 30', code: tsGood.join('\n')}
  ]
  });
  /* stack:typescript:lab:end */
  /* stack:python:lab:begin */
  /* Python: names are labels on objects. Every output line below was copied from a run of labels.py on Python 3.14.6.
   An edge is redrawn only when its own props change, so each arrow is shown after its name tag has stopped moving.
   The two zone titles are text items, because a zone's own title inherits the dashed stroke of the zone. */
  const pyFile = ['a = [1, 2]', 'b = a', 'print("a is b:", a is b)', '', 'b.append(3)', 'print("a:", a)', '', 'b = b + [4]', 'print("a:", a, "b:", b)', 'print("a is b:", a is b)', '', 'c = a.copy()', 'print("a == c:", a == c)', 'print("a is c:", a is c)', '', 'c.append(99)', 'print("a:", a, "c:", c)'];
  const pyRow = [92, 170, 248];
  const pyName = (text, y, cls) => ({kind: 'box', x: 74, y, w: 54, h: 34, text, cls, shadow: false, hide: true});
  const pyList = (text, y, more = {}) => ({kind: 'box', x: 290, y, w: 190, h: 44, text, title: 'list', hide: true, ...more});
  L['python'] = std({
  title: 'الاسم ملصق وليس صندوقاً',
  items: {
    names: {kind: 'zone', x: 18, y: 14, w: 112, h: 282}, objects: {kind: 'zone', x: 150, y: 14, w: 278, h: 282},
    tn: {kind: 'text', x: 74, y: 36, text: 'الأسماء', tcls: 'zone-title'}, to: {kind: 'text', x: 289, y: 36, text: 'الكائنات', tcls: 'zone-title'},
    ea: {kind: 'edge', from: 'a', to: 'l1', hide: true}, eb: {kind: 'edge', from: 'b', to: 'l1', cls: 'teal', hide: true}, en: {kind: 'edge', from: 'b', to: 'l2', cls: 'teal', hide: true}, ec: {kind: 'edge', from: 'c', to: 'l3', hide: true},
    l1: pyList('[1, 2]', pyRow[0]), ghost: pyList('[1, 2]', pyRow[1], {title: 'نسخة؟', cls: 'ghost'}), l2: pyList('[1, 2, 3, 4]', pyRow[1]), l3: pyList('[1, 2, 3]', pyRow[0]),
    a: pyName('a', pyRow[0], 'on'), b: pyName('b', pyRow[1], 'teal'), c: pyName('c', pyRow[2], 'ok'),
    v: {kind: 'token', x: 118, y: 127, r: 13, text: '3', cls: 'teal', hide: true},
    out: {kind: 'term', x: 20, y: 316, w: 410, h: 97, lines: [], title: 'python labels.py', hide: true},
    src: src(pyFile, 'labels.py', 28)
  },
  steps: [
    {title: 'كائن ثم اسم', learn: 'الاسم يشير إلى كائن', body: '<p>يحسب Python الطرف الأيمن أولاً، فينشئ في الذاكرة كائناً من النوع <code>list</code>. بعدها يلصق عليه الاسم <code>a</code>. الاسم لا يحتوي القائمة، بل يشير إليها.</p>', insight: 'لو كان المتغير صندوقاً لكانت قيمته له وحده، لكنه ملصق، والكائن الواحد يقبل أكثر من ملصق.', caption: ['a = [1, 2]', 'أولاً ينشأ الكائن.'], frames: [{set: {src: {hl: 1}, l1: {hide: false, pulse: true}}, ms: 0, wait: 800}, {set: {a: {hide: false, pulse: true}, ea: {hide: false}}, caption: ['a = [1, 2]', 'قائمة واحدة وعليها ملصق واحد.']}]},
    {title: 'اسم ثانٍ لا نسخة', tag: 'حركة', learn: 'الإسناد لا ينسخ', body: '<p>قد تتوقع أن ينشئ <code>b = a</code> قائمة ثانية. لا يحدث ذلك: الإسناد يلصق الاسم <code>b</code> على الكائن الذي يشير إليه <code>a</code>. لذلك تعطي <code>a is b</code> القيمة <code>True</code>.</p>', insight: 'العامل <code>is</code> يسأل هل هذان كائن واحد، أما <code>==</code> فيسأل هل المحتوى متساوٍ.', caption: ['b = a', 'هل تظهر قائمة ثانية؟'], frames: [{set: {src: {hl: 2}, b: {hide: false, pulse: true}, ghost: {hide: false}}, ms: 0, wait: 1000}, {set: {ghost: {hide: true}, b: {y: 136}}, ms: 600, wait: 100}, {set: {eb: {hide: false}, l1: {pulse: true}}, ms: 0, wait: 500, caption: ['b = a', 'لا نسخة: اسمان لكائن واحد.']}, {set: {src: {hl: 3}, out: {hide: false, lines: ['a is b: True']}}}]},
    {title: 'تغيير يظهر عند الاسمين', tag: 'تحذير', tagClass: 'warn', learn: 'تغيير الكائن في مكانه', body: '<p>الاستدعاء <code>b.append(3)</code> لا يغيّر الاسم <code>b</code>، بل يغيّر الكائن الذي يشير إليه. والاسم <code>a</code> يشير إلى الكائن نفسه. لذلك يطبع السطر التالي القائمة وفيها 3، مع أننا لم نكتب <code>a.append</code>.</p>', insight: 'يحدث الأمر نفسه حين تمرّر قائمة إلى دالة: المعامل اسم آخر للكائن نفسه، وما تضيفه الدالة يظهر في قائمتك.', caption: ['b.append(3)', 'نضيف 3 عبر الاسم b.'], frames: [{set: {src: {hl: 5}, out: {lines: []}, v: {hide: false}, eb: {cls: 'teal flow'}}, ms: 0, wait: 350}, {set: {v: {x: 318, y: 92}}, ms: 700, wait: 0}, {set: {v: {hide: true}, l1: {text: '[1, 2, 3]', cls: 'warn', pulse: true}, eb: {cls: 'teal'}}, ms: 0, wait: 700}, {set: {src: {hl: 6}, a: {pulse: true}, ea: {cls: 'flow'}, out: {lines: ['a: [1, 2, 3]']}}, caption: ['print("a:", a)', 'ظهر 3 عند a أيضاً: الكائن واحد.']}]},
    {title: 'الإسناد ينقل الملصق', tag: 'حركة', learn: 'إعادة الربط rebinding', body: '<p>التعبير <code>b + [4]</code> يبني قائمة <b>جديدة</b>، ثم ينقل الإسناد الملصق <code>b</code> إليها. القائمة الأولى لم تُمسّ، فيبقى <code>a</code> كما هو: <code>[1, 2, 3]</code>.</p>', insight: 'لو كتبت <code>b += [4]</code> لاختلف الناتج: مع القوائم يعدّل <code>+=</code> الكائن نفسه، فيظهر الرقم 4 عند <code>a</code> أيضاً وتعطي <code>a is b</code> القيمة <code>True</code>.', caption: ['b = b + [4]', 'الطرف الأيمن يبني قائمة جديدة.'], frames: [{set: {src: {hl: 8}, out: {lines: []}, l1: {cls: ''}, ea: {cls: ''}, l2: {hide: false, cls: 'teal', title: 'b + [4]', pulse: true}}, ms: 0, wait: 900}, {set: {b: {y: 170}, eb: {hide: true}}, ms: 700, wait: 100}, {set: {en: {hide: false}, b: {pulse: true}, l2: {title: 'list'}}, ms: 0, wait: 500, caption: ['b = b + [4]', 'انتقل b إليها، وبقي a في مكانه.']}, {set: {src: {hl: 9}, l2: {cls: ''}, out: {lines: ['a: [1, 2, 3] b: [1, 2, 3, 4]']}}, ms: 0, wait: 750}, {set: {src: {hl: 10}, out: {lines: ['a: [1, 2, 3] b: [1, 2, 3, 4]', 'a is b: False']}}}]},
    {title: 'نسخة مستقلة حين تطلبها', tag: 'نتيجة', tagClass: 'ok', learn: 'النسخ والفرق بين == و is', body: '<p>ينشئ <code>a.copy()</code> قائمة جديدة فيها العناصر نفسها. المحتوى متساوٍ فتعطي <code>==</code> القيمة <code>True</code>، والكائنان مختلفان فتعطي <code>is</code> القيمة <code>False</code>. بعدها يغيّر <code>c.append(99)</code> النسخة وحدها.</p>', insight: 'ينسخ <code>list(a)</code> و<code>a[:]</code> بالطريقة نفسها، والنسخ سطحي: القوائم التي داخل القائمة تبقى مشتركة إلا إذا استخدمت <code>copy.deepcopy</code>.', caption: ['c = a.copy()', 'المحتوى نفسه في كائن جديد.'], frames: [{set: {src: {hl: 12}, out: {lines: []}, b: {dim: true}, l2: {dim: true}, en: {dim: true}, l3: {hide: false, cls: 'ok'}}, ms: 0, wait: 200}, {set: {l3: {y: 248}}, ms: 600, wait: 100}, {set: {c: {hide: false, pulse: true}, ec: {hide: false}}, ms: 0, wait: 250}, {set: {src: {hl: 13}, out: {lines: ['a == c: True']}}, ms: 0, wait: 500}, {set: {src: {hl: 14}, out: {lines: ['a == c: True', 'a is c: False']}}, ms: 0, wait: 600}, {set: {src: {hl: 16}, v: {hide: false, x: 118, y: 248, text: '99', cls: 'ok'}}, ms: 0, wait: 200, caption: ['c.append(99)', 'تغيّرت النسخة وحدها، وبقي a كما هو.']}, {set: {v: {x: 330}}, ms: 550, wait: 0}, {set: {src: {hl: 17}, v: {hide: true}, l3: {text: '[1, 2, 3, 99]', pulse: true}, out: {lines: ['a == c: True', 'a is c: False', 'a: [1, 2, 3] c: [1, 2, 3, 99]']}}}]},
    {kind: 'code', title: 'شغّله بنفسك', tag: 'كود', tagClass: 'code', learn: 'البرنامج كاملاً وناتجه', body: '<p>احفظ الملف باسم <code>labels.py</code> وشغّله، وإن لم يجد نظامك الأمر <code>python</code> فاكتب <code>python3</code>. ثم غيّر السطر <code>b = b + [4]</code> إلى <code>b += [4]</code>، وتوقّع الناتج قبل أن تشغّله مرة ثانية.</p>', language: 'python', file: 'labels.py', command: 'python labels.py', output: 'a is b: True\na: [1, 2, 3]\na: [1, 2, 3] b: [1, 2, 3, 4]\na is b: False\na == c: True\na is c: False\na: [1, 2, 3] c: [1, 2, 3, 99]', code: pyFile.join('\n')}
  ]
  });
  /* stack:python:lab:end */
  /* stack:fastapi:lab:begin */
  /* FastAPI: a bad request is answered with 422 before the function runs, and the response is shaped by a model too.
   Every status, body and log line shown here was copied from real runs of the main.py in step 6
   (Python 3.14, FastAPI 0.168, Pydantic 2.14, uvicorn 0.58, curl 8.5; the server ran as `uvicorn main:app` on port 8000
   inside a private network namespace). The log panel on the stage is an excerpt of the server window: it leaves out the
   four startup lines and the start of each access line ("INFO:     127.0.0.1:51284 - "), and marks that cut with three dots. */
  const faHead = (x, y, text) => ({kind: 'text', x, y, text, tcls: 't-small t-mono', hide: true});
  const faSlot = (x, y, w) => ({kind: 'box', x, y, w, h: 26, text: '', cls: 'ghost', shadow: false, hide: true});
  const faChip = (x, y, text, w, more = {}) => ({kind: 'token', x, y, w, r: 12, text, hide: true, ...more});
  const faAll = (ids, change) => Object.fromEntries(ids.map(id => [id, change]));
  const faIn = ['class TaskIn(BaseModel):', '    title: str', '    priority: int = 1', '', '@app.post("/tasks", status_code=201,', '          response_model=TaskOut)', 'def add_task(task: TaskIn):', '    print("add_task called:", task)'];
  const faOut = ['@app.post("/tasks", status_code=201,', '          response_model=TaskOut)', 'def add_task(task: TaskIn):', '    print("add_task called:", task)', '    row = {', '        "id": len(tasks) + 1,', '        "title": task.title,', '        "priority": task.priority,', '        "owner_token": "s3cr3t",', '    }', '    tasks.append(row)', '    return row'];
  const faLog = ['$ uvicorn main:app', '... "POST /tasks HTTP/1.1" 422 Unprocessable Content', "add_task called: title='Buy milk' priority=3", '... "POST /tasks HTTP/1.1" 201 Created'];
  const faBody = value => '"title": "Buy milk"\n"priority": ' + value;
  const faFrom = {a1: {x: 134, y: 186}, a2: {x: 145, y: 209}};
  const faCurl = value => "curl -i -X POST localhost:8000/tasks -H 'Content-Type: application/json' -d '{\"title\": \"Buy milk\", \"priority\": \"" + value + "\"}'";
  L.fastapi = std({
  title: 'طلب خاطئ لا يصل إلى دالتك',
  mobileHide: ['src', 'out'],
  items: {
    zin: {kind: 'zone', x: 114, y: 16, w: 218, h: 92, title: 'TaskIn', hide: true},
    zout: {kind: 'zone', x: 20, y: 152, w: 290, h: 92, title: 'TaskOut', hide: true},
    e0: {kind: 'edge', from: 'client', to: 'fn', cls: 'muted', hide: true},
    client: {kind: 'tile', x: 62, y: 62, w: 84, top: 'curl', label: 'العميل'},
    fn: {kind: 'tile', x: 384, y: 62, w: 84, top: 'def', label: 'add_task', sub: 'دالتك'},
    h1: faHead(170, 60, 'title: str'), h2: faHead(276, 60, 'priority: int'),
    s1: faSlot(170, 82, 94), s2: faSlot(276, 82, 94),
    req: {kind: 'box', x: 100, y: 197, w: 160, h: 46, title: 'POST /tasks', text: faBody('"high"'), size: 'small', hide: true},
    resp: {kind: 'box', x: 318, y: 205, w: 212, h: 62, title: '422 Unprocessable Content', text: '"type":"int_parsing"\n"loc":["body","priority"]\n"input":"high"', size: 'small', cls: 'bad', hide: true},
    o1: faHead(58, 196, 'id: int'), o2: faHead(146, 196, 'title: str'), o3: faHead(254, 196, 'priority: int'), o4: faHead(374, 196, 'owner_token'),
    t1: faSlot(58, 218, 60), t2: faSlot(146, 218, 94), t3: faSlot(254, 218, 94),
    log: {kind: 'term', x: 20, y: 288, w: 410, h: 116, lines: faLog.slice(0, 1), title: 'server'},
    a1: faChip(134, 186, '"Buy milk"', 88), a2: faChip(145, 209, '"high"', 60),
    b1: faChip(384, 62, '1', 34), b2: faChip(384, 62, '"Buy milk"', 88), b3: faChip(384, 62, '3', 34), b4: faChip(384, 62, '"s3cr3t"', 74),
    tk: faChip(300, 36, 'task', 50, {cls: 'teal'}),
    st: faChip(132, 36, '422', 50, {cls: 'bad'}),
    src: src(faIn, 'main.py', 90),
    out: {kind: 'code', x: 452, y: 298, w: 292, lines: ['HTTP/1.1 201 Created', '{"id":1,"title":"Buy milk","priority":3}'], title: 'response', hl: 0, hide: true}
  },
  steps: [
    {title: 'طلب بقيمة خاطئة', learn: 'طلب POST وجسمه JSON', body: '<p>يرسل العميل <code>POST /tasks</code> ليضيف مهمة، ويضع بياناتها في جسم الطلب بصيغة JSON. الدالة <code>add_task</code> تنتظر الأولوية عدداً صحيحاً، لكن العميل أرسلها نصاً: <code>"high"</code>.</p>', insight: 'لو وصلت هذه القيمة إلى دالتك لكان عليك أن تفحصها بنفسك، في هذه الدالة وفي كل دالة تستقبل بيانات.', caption: ['POST /tasks', 'الأولوية في الجسم نص، والدالة تنتظر عدداً.'], frames: [
      {set: {src: {hl: 5}, client: {cls: 'on', pulse: true}, req: {hide: false, pulse: true}}, ms: 0, wait: 600},
      {set: {e0: {hide: false, cls: 'flow'}, fn: {pulse: true}}}
    ]},
    {title: 'FastAPI يقرأ تلميحات الأنواع', learn: 'تلميح النوع يحدد شكل الجسم', body: '<p>عند تشغيل الخادم يقرأ FastAPI توقيع الدالة. المعامل <code>task</code> نوعه <code>TaskIn</code>، وهو نموذج Pydantic، فيفهم الإطار أن جسم الطلب يجب أن يطابق هذا النموذج: <code>title</code> نص، و<code>priority</code> عدد صحيح.</p>', insight: 'لم تكتب سطراً يقرأ JSON أو يفحصه: وصفت الشكل بالأنواع، والإطار يتولى القراءة والتحقق.', caption: ['task: TaskIn', 'يقف النموذج بين الطلب ودالتك.'], frames: [
      {set: {src: {hl: 7}, client: {cls: ''}, fn: {cls: 'teal', pulse: true}}, ms: 0, wait: 700},
      {set: {src: {hl: 1}, e0: {hide: true}, zin: {hide: false, cls: 'on'}, ...faAll(['h1', 'h2', 's1', 's2'], {hide: false})}, ms: 0, wait: 600},
      {set: {src: {hl: 2}, s1: {pulse: true}}, ms: 0, wait: 450},
      {set: {src: {hl: 3}, s2: {pulse: true}}, ms: 0, wait: 450},
      {set: {src: {hl: 7}, fn: {pulse: true}}}
    ]},
    {title: 'التحقق يوقف الطلب', tag: 'تحذير', tagClass: 'warn', learn: 'رد 422 يسمّي الحقل الخاطئ', body: '<p>يقارن Pydantic كل قيمة بنوع حقلها. قيمة <code>title</code> نص فتُقبل، أما <code>"high"</code> فلا تتحول إلى عدد صحيح. يرد FastAPI برمز الحالة <code>422</code>، وفي جسم الرد قائمة <code>detail</code> تحدد مكان الخطأ: <code>"loc":["body","priority"]</code>.</p>', insight: 'انظر إلى نافذة الخادم: فيها سطر 422 وليس فيها السطر الذي تطبعه <code>add_task</code>، فالدالة لم تُستدعَ.', caption: ['422 Unprocessable Content', 'رُدّ الطلب عند النموذج، ولم تُستدعَ الدالة.'], frames: [
      {set: {src: {hl: 3}, fn: {cls: ''}, a1: {hide: false}, a2: {hide: false}}, ms: 0, wait: 300},
      {set: {a1: {x: 170, y: 82}, a2: {x: 276, y: 82}}, ms: 700, wait: 200},
      {set: {a1: {cls: 'ok', pulse: true}, s1: {cls: 'ok'}}, ms: 0, wait: 400},
      {set: {a2: {cls: 'bad', pulse: true}, s2: {cls: 'bad'}}, ms: 0, wait: 500},
      {set: {st: {hide: false}, fn: {dim: true}, log: {lines: faLog.slice(0, 2)}}, ms: 0, wait: 300},
      {set: {st: {x: 62, y: 26}}, ms: 600, wait: 250},
      {set: {client: {cls: 'bad', pulse: true}, resp: {hide: false, pulse: true}}}
    ]},
    {title: 'طلب صحيح يصل إلى الدالة', tag: 'حركة', learn: 'التحويل ثم استدعاء الدالة', body: '<p>يصحح العميل الطلب ويرسل <code>"priority": "3"</code>. القيمة ما زالت نصاً، لكنه نص رقمي، فيحوّله Pydantic إلى العدد <code>3</code>. الآن تُستدعى <code>add_task</code>، وتطبع في نافذة الخادم <code>priority=3</code> بلا علامتي تنصيص.</p>', insight: 'ما يصل إلى دالتك كائن <code>TaskIn</code> أنواعه مضمونة، وللتحويل حدود: النص <code>"3.5"</code> يُرفض برمز الحالة 422.', caption: ['"3" → 3', 'نص رقمي صار عدداً، ثم استُدعيت الدالة.'], frames: [
      {set: {...faAll(['a1', 'a2', 'st', 'resp'], {hide: true}), client: {cls: ''}, fn: {dim: false}, s1: {cls: 'ghost'}, s2: {cls: 'ghost'}}, ms: 0, wait: 250},
      {set: {a1: {...faFrom.a1, cls: ''}, a2: {...faFrom.a2, cls: '', text: '"3"', w: 44}, st: {x: 132, y: 36}, src: {hl: 5}, client: {cls: 'on', pulse: true}, req: {text: faBody('"3"'), pulse: true}}, ms: 0, wait: 400},
      {set: {a1: {hide: false}, a2: {hide: false}}, ms: 0, wait: 200},
      {set: {a1: {x: 170, y: 82}, a2: {x: 276, y: 82}}, ms: 600, wait: 150},
      {set: {a1: {cls: 'ok', pulse: true}, s1: {cls: 'ok'}}, ms: 0, wait: 250},
      {set: {src: {hl: 3}, a2: {text: '3', w: 34, cls: 'ok', pulse: true}, s2: {cls: 'ok'}}, ms: 300, wait: 400},
      {set: {tk: {hide: false}, src: {hl: 7}}, ms: 0, wait: 200},
      {set: {tk: {x: 384, y: 26}}, ms: 500, wait: 50},
      {set: {src: {hl: 8}, fn: {cls: 'on', pulse: true}, log: {lines: faLog.slice(0, 3)}}}
    ]},
    {title: 'الرد يمرّ بنموذج أيضاً', tag: 'نتيجة', tagClass: 'ok', learn: 'response_model يحدد حقول الرد', body: '<p>تعيد الدالة قاموساً فيه أربعة مفاتيح، ورابعها <code>owner_token</code> يحمل قيمة داخلية. يمرّر FastAPI هذا القاموس على <code>response_model=TaskOut</code>، فيخرج في الرد ما أعلنه النموذج فقط: <code>id</code> و<code>title</code> و<code>priority</code>. أما رمز الحالة <code>201</code> فمصدره <code>status_code=201</code>.</p>', insight: 'حين حذفنا <code>response_model</code> وأعدنا الطلب ظهر <code>"owner_token":"s3cr3t"</code> في الرد، فالنموذج هو ما يمنع تسرّب الحقول الداخلية.', caption: ['201 Created', 'خرجت الحقول الثلاثة المعلنة، وبقي <code>owner_token</code> خارج الرد.'], frames: [
      {set: {client: {cls: ''}, req: {hide: true}, tk: {hide: true}, zin: {dim: true, cls: ''}, ...faAll(['h1', 'h2', 's1', 's2', 'a1', 'a2'], {dim: true}), st: {text: '201', cls: 'ok', x: 40, y: 150}, src: {lines: faOut, y: 14, hl: 9}, zout: {hide: false, cls: 'on'}, ...faAll(['o1', 'o2', 'o3', 't1', 't2', 't3'], {hide: false})}, ms: 400, wait: 200},
      {set: {...faAll(['b1', 'b2', 'b3', 'b4'], {hide: false}), fn: {pulse: true}}, ms: 0, wait: 300},
      {set: {b1: {x: 58, y: 218}, b2: {x: 146, y: 218}, b3: {x: 254, y: 218}, b4: {x: 374, y: 218}}, ms: 700, wait: 150},
      {set: {src: {hl: 2}, ...faAll(['b1', 'b2', 'b3'], {cls: 'ok', pulse: true}), ...faAll(['t1', 't2', 't3'], {cls: 'ok'})}, ms: 0, wait: 350},
      {set: {b4: {cls: 'muted', pulse: true}, o4: {hide: false}}, ms: 0, wait: 350},
      {set: {st: {hide: false}, fn: {cls: ''}}, ms: 0, wait: 150},
      {set: {st: {x: 62, y: 26}}, ms: 600, wait: 50},
      {set: {client: {cls: 'ok', pulse: true}, log: {lines: faLog}, out: {hide: false, hl: 1}}}
    ]},
    {kind: 'code', title: 'شغّله بنفسك', tag: 'كود', tagClass: 'code', learn: 'الخادم كاملاً والطلبان وردّاهما', body: '<p>ثبّت الحزمتين بالأمر <code>pip install fastapi uvicorn</code>، واحفظ الملف باسم <code>main.py</code>، ثم شغّل الخادم في نافذة بالأمر <code>uvicorn main:app</code>. أرسل الطلبين من نافذة أخرى وراقب نافذة الخادم: يظهر سطر <code>add_task called</code> مع الطلب الثاني فقط. ثم افتح <code>localhost:8000/docs</code> في المتصفح لترى الوثائق التي بناها FastAPI من النموذجين.</p>', insight: 'جرّب طلباً بلا <code>title</code> فيعود 422 ومعه <code>"loc":["body","title"]</code> والرسالة <code>Field required</code>، وجرّب طلباً بلا <code>priority</code> فيُقبل وتأخذ الأولوية قيمتها الافتراضية 1.', language: 'python', file: 'main.py', session: [
      {prompt: true, text: faCurl('high')},
      {text: 'HTTP/1.1 422 Unprocessable Content'}, {text: 'date: Wed, 23 Dec 2026 02:30:52 GMT'}, {text: 'server: uvicorn'}, {text: 'content-length: 154'}, {text: 'content-type: application/json'}, {text: ''},
      {text: '{"detail":[{"type":"int_parsing","loc":["body","priority"],"msg":"Input should be a valid integer, unable to parse string as an integer","input":"high"}]}'},
      {prompt: true, text: faCurl('3')},
      {text: 'HTTP/1.1 201 Created'}, {text: 'date: Wed, 23 Dec 2026 02:30:52 GMT'}, {text: 'server: uvicorn'}, {text: 'content-length: 40'}, {text: 'content-type: application/json'}, {text: ''},
      {text: '{"id":1,"title":"Buy milk","priority":3}'}
    ], code: 'from fastapi import FastAPI\nfrom pydantic import BaseModel\n\napp = FastAPI()\ntasks = []\n\n\nclass TaskIn(BaseModel):\n    title: str\n    priority: int = 1\n\n\nclass TaskOut(BaseModel):\n    id: int\n    title: str\n    priority: int\n\n\n@app.post("/tasks", status_code=201,\n          response_model=TaskOut)\ndef add_task(task: TaskIn):\n    print("add_task called:", task)\n    row = {\n        "id": len(tasks) + 1,\n        "title": task.title,\n        "priority": task.priority,\n        "owner_token": "s3cr3t",\n    }\n    tasks.append(row)\n    return row'}
  ]
  });
  /* stack:fastapi:lab:end */
  /* stack:dependency-injection:lab:begin */
  /* Dependency injection: Signup first builds its own mailer, so a test sends real mail and nobody can swap it; then it asks for a Mailer.
   Outputs were copied from real runs (Node 22.24, TypeScript 7.1.2): `node main.ts` on the first and the last version, `npx tsc` for the two TS2554 errors. */
  const diOwn = ['class Signup {', '  private mailer = new SmtpMailer();', '  register(email: string): void {', '    this.mailer.send(email);', '  }', '}', ''];
  const diMain0 = ['function main(): void {', '  const signup = new Signup();', '  signup.register("lina@example.com");', '}'];
  const diBefore = [...diOwn, ...diMain0, '', 'function test(): void {', '  const signup = new Signup();', '  signup.register("test@example.com");', '}'];
  const diSwap = [...diOwn, ...diMain0, '', 'function test(): void {', '  const fake = new FakeMailer();', '  const signup = new Signup(fake);', '  signup.register("test@example.com");', '}'];
  const diAsks = ['interface Mailer {', '  send(to: string): void;', '}', '', 'class Signup {', '  private mailer: Mailer;', '  constructor(mailer: Mailer) {', '    this.mailer = mailer;', '  }', '  register(email: string): void {', '    this.mailer.send(email);', '  }', '}', ''];
  const diRoot = [...diAsks, 'function main(): void {', '  const mailer = new SmtpMailer();', '  const signup = new Signup(mailer);', '  signup.register("lina@example.com");', '}'];
  const diTest = ['class FakeMailer implements Mailer {', '  sent: string[] = [];', '  send(to: string): void {', '    this.sent.push(to);', '  }', '}', '', 'function test(): void {', '  const fake = new FakeMailer();', '  const signup = new Signup(fake);', '  signup.register("test@example.com");', '  assert.deepEqual(fake.sent,', '    ["test@example.com"]);', '  console.log("fake.sent =", fake.sent);', '  console.log("test passed");', '}'];
  const diRun = '$ node main.ts';
  const diLina = 'SMTP: sending to lina@example.com';
  const diBox = (x, y, text, more = {}) => ({kind: 'box', x, y, w: 156, h: y < 120 ? 38 : 52, text, size: 'small', ...more});
  const diName = (x, text) => ({kind: 'text', x, y: 42, text, tcls: 't-small t-mono t-muted'});
  const diHere = {tcls: 't-small t-mono t-accent'};
  const diAway = {tcls: 't-small t-mono t-muted'};
  L['dependency-injection'] = std({
  title: 'من يصنع الاعتمادية؟',
  items: {
    cls: {kind: 'zone', x: 20, y: 18, w: 186, h: 238}, who: {kind: 'zone', x: 244, y: 18, w: 186, h: 238},
    clsT: diName(113, 'class Signup'), whoT: diName(337, 'main()'),
    e0: {kind: 'edge', from: 'call', to: 'reg', cls: 'muted'}, e1: {kind: 'edge', from: 'reg', to: 'mail', cls: 'muted'}, e2: {kind: 'edge', from: 'reg', to: 'slot', cls: 'muted', hide: true},
    inj: {kind: 'edge', from: 'mail', to: 'slot', hide: true}, injf: {kind: 'edge', from: 'fake', to: 'slot', cls: 'teal', hide: true}, tryf: {kind: 'edge', from: 'fake', to: 'mail', cls: 'bad', hide: true},
    reg: diBox(113, 88, 'register(email)'),
    slot: diBox(113, 182, 'mailer: Mailer', {hide: true}),
    mail: diBox(113, 182, 'private mailer =\nnew SmtpMailer()', {cls: 'on'}),
    call: diBox(337, 88, 'new Signup()'),
    fake: diBox(337, 182, 'const fake =\nnew FakeMailer()', {cls: 'teal', hide: true}),
    t: {kind: 'token', x: 337, y: 132, w: 136, r: 13, text: 'lina@example.com', hide: true},
    err: {kind: 'box', x: 225, y: 276, w: 400, h: 28, text: 'error TS2554: Expected 0 arguments, but got 1.', size: 'small', cls: 'bad', shadow: false, hide: true},
    out: {kind: 'term', x: 20, y: 298, w: 410, h: 116, lines: [], title: 'terminal'},
    src: src(diBefore, 'main.ts', 10)
  },
  steps: [
    {title: 'الصنف يصنع مرسله بنفسه', learn: 'اعتمادية تُصنع في الداخل', body: '<p>يحتاج <code>Signup</code> إلى مرسل بريد، فيصنعه في داخله: <code>private mailer = new SmtpMailer()</code>. تستدعي <code>main</code> الدالة <code>register</code>، فيخرج بريد عبر SMTP. في مثالنا يطبع المرسل سطراً بدل أن يرسل فعلاً.</p>', insight: 'كلمة <code>new</code> هنا قرار: أي مرسل، وأي خادم بريد. اتخذه الصنف وحده، ولم يسأل أحداً.', caption: ['new SmtpMailer()', 'المرسل يُصنع داخل الصنف، والبريد يخرج.'], frames: [
      {set: {src: {hl: 2}, cls: {cls: 'on'}, clsT: diHere, mail: {pulse: true}}, ms: 0, wait: 500},
      {set: {src: {hl: 10}, call: {cls: 'on'}, t: {hide: false}, out: {lines: [diRun]}}, ms: 0, wait: 300},
      {set: {t: {x: 113}, e0: flow}, ms: 600, wait: 100},
      {set: {src: {hl: 4}, t: {y: 276}, e1: flow, reg: {pulse: true}}, ms: 600, wait: 0},
      {set: {t: {hide: true}, mail: {pulse: true}, out: {lines: [diRun, diLina]}}}
    ]},
    {title: 'الاختبار يرسل بريداً حقيقياً', tag: 'تحذير', tagClass: 'warn', learn: 'اعتمادية مخفية لا تُستبدل', body: '<p>تريد <code>test</code> أن تفحص التسجيل وحده، لكن <code>Signup</code> يصنع مرسله، فيخرج بريد حقيقي إلى <code>test@example.com</code>. تحاول أن تمرر بديلاً لا يرسل: <code>new Signup(fake)</code>. يرفضه <code>npx tsc</code>، فالمُنشئ لا يقبل أي وسيط.</p>', insight: 'الاستدعاء <code>new Signup()</code> لا يذكر البريد أبداً. هذه اعتمادية مخفية: لا يراها إلا من يفتح الصنف ويقرؤه.', caption: ['test()', 'بريد حقيقي يخرج، ولا مدخل لمرسل بديل.'], frames: [
      {set: {whoT: {text: 'test()'}, src: {hl: 15}, e0: mute, e1: mute, call: {pulse: true}, t: {x: 337, y: 132, text: 'test@example.com', hide: false}}, ms: 0, wait: 300},
      {set: {t: {x: 113}, e0: flow}, ms: 600, wait: 100},
      {set: {src: {hl: 4}, t: {y: 276}, e1: flow, reg: {pulse: true}}, ms: 600, wait: 0},
      {set: {t: {hide: true}, mail: {cls: 'warn', pulse: true}, out: {lines: [diRun, diLina, 'SMTP: sending to test@example.com']}}, wait: 1000},
      {set: {src: {lines: diSwap, hl: 15}, e0: mute, e1: mute, call: {text: 'new Signup(fake)', cls: ''}, fake: {hide: false, pulse: true}}, ms: 0, wait: 600},
      {set: {tryf: {hide: false}, call: {cls: 'bad'}, err: {hide: false, pulse: true}}}
    ]},
    {title: 'اطلب ولا تصنع', tag: 'حركة', learn: 'الحقن عبر المُنشئ', body: '<p>نحذف <code>new SmtpMailer()</code> من الصنف. صار المُنشئ يطلب معاملاً من النوع <code>Mailer</code>، وهي واجهة فيها دالة واحدة: <code>send</code>. هذا هو حقن الاعتماديات عبر المُنشئ (constructor&nbsp;injection): اعتمادية تصل من الخارج عبر معامل، بلا مكتبة ولا حاوية.</p>', insight: 'انعكس الخطأ TS2554: يرفض <code>npx tsc</code> الآن <code>new Signup()</code> لأنها بلا مرسل. صارت الاعتمادية ظاهرة في توقيع المُنشئ، ومن نسيها أوقفه المترجم.', caption: ['mailer: Mailer', 'الصنف يطلب، ولا يصنع.'], frames: [
      {set: {src: {lines: [...diAsks, ...diMain0], hl: 6}, err: {hide: true}, tryf: {hide: true}, fake: {hide: true}, e1: {hide: true}, whoT: {text: 'خارج الصنف', tcls: 't-small t-muted'}, call: {text: 'new Signup()', cls: ''}, mail: {cls: 'on'}, out: {lines: [], hide: true}}, ms: 0, wait: 500},
      {set: {src: {hl: 7}, mail: {x: 337, text: 'new SmtpMailer()'}, slot: {hide: false}}, ms: 900, wait: 200},
      {set: {cls: {cls: ''}, clsT: diAway, who: {cls: 'on'}, whoT: {tcls: 't-small t-accent'}, slot: {pulse: true}, e2: {hide: false}}, ms: 0, wait: 800},
      {set: {src: {hl: 16}, call: {cls: 'bad', pulse: true}, mail: {dim: true}, err: {text: 'error TS2554: Expected 1 arguments, but got 0.', hide: false, pulse: true}}, caption: ['TS2554', 'لا يُنشأ Signup الآن دون مرسل.']}
    ]},
    {title: 'القرار ينتقل إلى main', tag: 'حركة', learn: 'جذر التركيب composition root', body: '<p>تلبّي <code>main</code> طلب الصنف: تنشئ <code>SmtpMailer</code> وتمرره إلى <code>new Signup(mailer)</code>. المكان الذي تُصنع فيه الكائنات وتُربط يسمى جذر التركيب (composition&nbsp;root). سلوك الإنتاج لم يتغير: يُطبع السطر نفسه.</p>', insight: 'القرار لم يختفِ، بل انتقل إلى مكان واحد تراه. إذا تغيّر خادم البريد عدّلت <code>main</code> وحدها.', caption: ['main()', 'تصنع المرسل وتحقنه، والناتج كما كان.'], frames: [
      {set: {src: {lines: diRoot, hl: 16}, err: {hide: true}, whoT: {text: 'main()', ...diHere}, call: {text: 'new Signup(mailer)', cls: ''}, mail: {text: 'const mailer =\nnew SmtpMailer()', dim: false, pulse: true}}, ms: 0, wait: 450},
      {set: {src: {hl: 17}, inj: {hide: false, cls: 'flow'}, slot: {cls: 'on', pulse: true}, call: {cls: 'on'}}, ms: 0, wait: 500},
      {set: {src: {hl: 18}, inj: {cls: ''}, t: {x: 337, y: 132, text: 'lina@example.com', hide: false}, out: {hide: false, lines: [diRun]}}, ms: 0, wait: 150},
      {set: {t: {x: 113}, e0: flow}, ms: 550, wait: 80},
      {set: {src: {hl: 11}, t: {y: 182}, e2: flow}, ms: 350, wait: 80},
      {set: {t: {x: 337}}, ms: 550, wait: 80},
      {set: {t: {y: 276}}, ms: 350, wait: 0},
      {set: {src: {hl: 17}, t: {hide: true}, mail: {pulse: true}, out: {lines: [diRun, diLina]}}}
    ]},
    {title: 'الاختبار يحقن بديلاً', tag: 'نتيجة', tagClass: 'ok', learn: 'بديل الاختبار FakeMailer', body: '<p>تمرر <code>test</code> كائناً من <code>FakeMailer</code>: يحقق الواجهة نفسها، ويحفظ كل عنوان في <code>sent</code> بدل أن يرسل. يفحص الاختبار <code>fake.sent</code> فيجد العنوان، ولا يخرج من الاختبار أي بريد.</p>', insight: 'لم يتغير حرف في <code>Signup</code> بين الإنتاج والاختبار. الذي تغيّر هو ما يُمرَّر إليه.', caption: ['fake.sent', 'سُجّل العنوان، ولم يُرسل شيء.'], frames: [
      {set: {src: {lines: diTest, hl: 9}, whoT: {text: 'test()'}, inj: {hide: true}, mail: {hide: true}, slot: {cls: ''}, e0: mute, e2: mute, call: {text: 'new Signup(fake)', cls: ''}, fake: {hide: false, pulse: true}}, ms: 0, wait: 350},
      {set: {src: {hl: 10}, injf: {hide: false, cls: 'teal flow'}, slot: {cls: 'teal', pulse: true}, call: {cls: 'on'}}, ms: 0, wait: 450},
      {set: {src: {hl: 11}, injf: {cls: 'teal'}, t: {x: 337, y: 132, text: 'test@example.com', cls: '', hide: false}}, ms: 0, wait: 150},
      {set: {t: {x: 113}, e0: flow}, ms: 550, wait: 80},
      {set: {t: {y: 182}, e2: flow}, ms: 350, wait: 80},
      {set: {t: {x: 337}}, ms: 550, wait: 80},
      {set: {src: {hl: 4}, t: {y: 233, cls: 'ok'}, fake: {pulse: true}}, ms: 300, wait: 250},
      {set: {src: {hl: 12}, out: {lines: [diRun, diLina, "fake.sent = [ 'test@example.com' ]", 'test passed']}}}
    ]},
    {kind: 'code', title: 'شغّله بنفسك', tag: 'كود', tagClass: 'code', learn: 'البرنامج كاملاً وناتجه', body: '<p>احفظ الملف باسم <code>main.ts</code> وشغّله. السطر الأول من الناتج يأتي من <code>main</code>، والسطران بعده من <code>test</code>. ثم ضع <code>new SmtpMailer()</code> مكان <code>fake</code> في السطر 38: يظهر سطر SMTP ثانٍ، ويتوقف البرنامج بخطأ <code>AssertionError</code> لأن <code>fake.sent</code> بقيت فارغة.</p>', insight: 'تشغيل ملف <code>.ts</code> مباشرة يحتاج Node 22.18 أو أحدث. يحذف Node الأنواع ولا يفحصها، والفحص عمل <code>npx tsc</code>: هو الذي أخرج الخطأ TS2554 في الخطوتين الثانية والثالثة.', language: 'typescript', file: 'main.ts', command: 'node main.ts', output: 'SMTP: sending to lina@example.com\nfake.sent = [ \'test@example.com\' ]\ntest passed', code: 'import assert from "node:assert/strict";\n\ninterface Mailer {\n  send(to: string): void;\n}\n\nclass SmtpMailer implements Mailer {\n  send(to: string): void {\n    console.log("SMTP: sending to " + to);\n  }\n}\n\nclass FakeMailer implements Mailer {\n  sent: string[] = [];\n  send(to: string): void {\n    this.sent.push(to);\n  }\n}\n\nclass Signup {\n  private mailer: Mailer;\n  constructor(mailer: Mailer) {\n    this.mailer = mailer;\n  }\n  register(email: string): void {\n    this.mailer.send(email);\n  }\n}\n\nfunction main(): void {\n  const mailer = new SmtpMailer();\n  const signup = new Signup(mailer);\n  signup.register("lina@example.com");\n}\n\nfunction test(): void {\n  const fake = new FakeMailer();\n  const signup = new Signup(fake);\n  signup.register("test@example.com");\n  assert.deepEqual(fake.sent, ["test@example.com"]);\n  console.log("fake.sent =", fake.sent);\n  console.log("test passed");\n}\n\nmain();\ntest();'}
  ]
  });
  /* stack:dependency-injection:lab:end */
  /* stack:database-design:lab:begin */
  /* Database design: one wide table and its three anomalies, then two tables joined by a foreign key.
   Every psql reply shown here was copied from real runs on PostgreSQL 18.7; long error lines are wrapped, not reworded.
   An edge is redrawn only when its own props change, so the key edges join cells that never move. */
  const ddY = [74, 102, 130, 158];
  const ddCell = (x, w, row, text, more = {}) => ({kind: 'box', x, y: ddY[row], w, h: 24, text, size: 'small', shadow: false, ...more});
  const ddHead = (x, text, more = {}) => ({kind: 'text', x, y: 54, text, tcls: 't-small t-mono t-muted', ...more});
  const ddRows = [['1', 'laptop', 'Lina', 'lina@old.example'], ['2', 'screen', 'Lina', 'lina@old.example'], ['3', 'mouse', 'Omar', 'omar@web.example']];
  const ddSql = lines => ({text: lines.join('\n'), h: 10 + lines.length * 17, y: 187 + lines.length * 8.5});
  const ddAsk = (lines, more = {}) => ({sql: {hide: false, cls: 'on', pulse: true, ...ddSql(lines)}, out: {hide: false, lines: []}, ...more});
  const ddPaint = (ids, change) => Object.fromEntries(ids.map(id => [id, change]));
  /* The terminal types new lines one by one and a frame's caption does not wait for it. A query's result table is shown at once
   instead, as psql prints it: the frame that asks the query makes room with empty lines, and the next frame fills them. */
  const ddRoom = n => ({out: {hide: false, lines: Array(n).fill('')}});
  const ddQ = {
  all: ['SELECT * FROM orders ORDER BY order_id;'],
  update: ['UPDATE orders', "SET customer_email = 'lina@new.example'", 'WHERE order_id = 2;'],
  lina: ['SELECT customer_email FROM orders', "WHERE customer_name = 'Lina' ORDER BY order_id;"],
  remove: ['DELETE FROM orders WHERE order_id = 3;'],
  omar: ['SELECT customer_email FROM orders', "WHERE customer_name = 'Omar';"],
  sara: ['INSERT INTO orders (customer_name, customer_email)', "VALUES ('Sara', 'sara@web.example');"],
  once: ["UPDATE customers SET email = 'lina@new.example'", 'WHERE customer_id = 1;'],
  cable: ['INSERT INTO orders (product, customer_id)', "VALUES ('cable', 99);"]
  };
  const ddR = {
  all: [' order_id | product | customer_name |  customer_email  ', '----------+---------+---------------+------------------', '        1 | laptop  | Lina          | lina@old.example', '        2 | screen  | Lina          | lina@old.example', '        3 | mouse   | Omar          | omar@web.example', '(3 rows)'],
  lina: ['  customer_email  ', '------------------', ' lina@old.example', ' lina@new.example', '(2 rows)'],
  omar: [' customer_email ', '----------------', '(0 rows)'],
  notNull: ['ERROR:  null value in column "product" of relation', '"orders" violates not-null constraint', 'DETAIL:  Failing row contains', '(4, null, Sara, sara@web.example).'],
  fk: ['ERROR:  insert or update on table "orders" violates', 'foreign key constraint "orders_customer_id_fkey"', 'DETAIL:  Key (customer_id)=(99) is not present in', 'table "customers".']
  };
  const ddWide = ['CREATE TABLE orders (', '  order_id bigint GENERATED ALWAYS', '    AS IDENTITY PRIMARY KEY,', '  product        text NOT NULL,', '  customer_name  text NOT NULL,', '  customer_email text NOT NULL', ');', 'INSERT INTO orders (product,', '  customer_name, customer_email)', 'VALUES', "('laptop', 'Lina', 'lina@old.example'),", "('screen', 'Lina', 'lina@old.example'),", "('mouse', 'Omar', 'omar@web.example');"];
  const ddSplit = ['CREATE TABLE customers (', '  customer_id bigint GENERATED ALWAYS', '    AS IDENTITY PRIMARY KEY,', '  name  text NOT NULL,', '  email text NOT NULL UNIQUE', ');', 'CREATE TABLE orders (', '  order_id bigint GENERATED ALWAYS', '    AS IDENTITY PRIMARY KEY,', '  product text NOT NULL,', '  customer_id bigint NOT NULL', '    REFERENCES customers (customer_id)', ');'];
  L['database-design'] = std({
  title: 'جدول واحد وثلاثة عيوب',
  items: {
    e0: {kind: 'edge', from: 'k0', to: 'p0', cls: 'teal', hide: true}, e1: {kind: 'edge', from: 'k1', to: 'p0', cls: 'teal', hide: true}, e2: {kind: 'edge', from: 'k2', to: 'p1', cls: 'teal', hide: true},
    ex: {kind: 'edge', from: 'xk', to: 'xp', cls: 'bad', hide: true},
    key: {kind: 'span', x1: 164, x2: 232, y: 50, up: true, text: 'customer_id', hide: true},
    so: {kind: 'span', x1: 20, x2: 146, y: 151, text: 'حقائق عن الطلب', hide: true}, sc: {kind: 'span', x1: 150, x2: 386, y: 151, text: 'حقائق عن العميل', hide: true},
    to: {kind: 'text', x: 20, y: 28, text: 'orders', anchor: 'start', tcls: 't-big t-mono'}, tc: {kind: 'text', x: 218, y: 28, text: 'customers', anchor: 'start', tcls: 't-big t-mono', hide: true},
    ha: ddHead(51, 'order_id'), hb: ddHead(116, 'product'), hc: ddHead(200, 'customer_name'), hd: ddHead(320, 'customer_email'),
    ...Object.fromEntries(ddRows.flatMap(([id, product, name, email], i) => [['a' + i, ddCell(51, 62, i, id)], ['b' + i, ddCell(116, 60, i, product)], ['c' + i, ddCell(200, 100, i, name)], ['d' + i, ddCell(320, 132, i, email)]])),
    na: ddCell(51, 62, 2, '4', {hide: true}), nb: ddCell(116, 60, 2, 'null', {hide: true}), nc: ddCell(200, 100, 2, 'Sara', {hide: true}), nd: ddCell(320, 132, 2, 'sara@web.example', {hide: true}),
    k0: ddCell(164, 28, 0, '1', {cls: 'teal', hide: true}), k1: ddCell(164, 28, 1, '1', {cls: 'teal', hide: true}), k2: ddCell(164, 28, 2, '2', {cls: 'teal', hide: true}),
    p0: ddCell(232, 28, 0, '1', {cls: 'teal', hide: true}), p1: ddCell(232, 28, 1, '2', {cls: 'teal', hide: true}), p2: ddCell(232, 28, 2, '3', {cls: 'teal', hide: true}),
    xa: ddCell(51, 62, 3, '4', {hide: true}), xb: ddCell(116, 60, 3, 'cable', {hide: true}), xk: ddCell(164, 28, 3, '99', {hide: true}), xp: ddCell(232, 28, 3, '99', {cls: 'ghost', hide: true}),
    sql: {kind: 'box', x: 225, w: 410, size: 'small', shadow: false, hide: true, ...ddSql(ddQ.all)},
    out: {kind: 'term', x: 20, y: 252, w: 410, lines: ['', '', '', '', '', ''], title: 'psql', hide: true},
    src: src(ddWide, 'shop.sql', 20)
  },
  steps: [
    {title: 'جدول واحد يحمل كل شيء', learn: 'حقائق العميل مكررة في كل طلب', body: '<p>يحفظ المتجر كل شيء في جدول واحد اسمه <code>orders</code>. كل صف طلب، وفيه أيضاً اسم العميل وبريده. طلبت لينا مرتين، فكُتب بريدها في صفّين.</p>', insight: 'البريد حقيقة عن العميل لا عن الطلب. حين تُكتب حقيقة واحدة في صفّين، يستطيع كل صف أن يقول شيئاً مختلفاً.', caption: ['orders', 'ثلاثة طلبات في جدول واحد.'], frames: [
      {set: {src: {hl: 1}, sql: {hide: false, cls: 'on', pulse: true}}, ms: 0, wait: 600},
      {set: {out: {hide: false, lines: ddR.all}}, ms: 0, wait: 1500},
      {set: {so: {hide: false}, sc: {hide: false}}, ms: 0, wait: 1800, caption: ['orders', 'في كل صف نوعان من الحقائق: الطلب والعميل.']},
      {set: {src: {hl: 12}, ...ddPaint(['c0', 'd0', 'c1', 'd1'], {cls: 'warn', pulse: true})}, caption: ['Lina', 'عميلة واحدة، واسمها وبريدها مكتوبان مرتين.']}
    ]},
    {title: 'تحديث يصل إلى صف واحد', tag: 'تحذير', tagClass: 'warn', learn: 'شذوذ التحديث update anomaly', body: '<p>غيّرت لينا بريدها، فحدّث التطبيق الصف الذي أمامه: الطلب 2. ردّ PostgreSQL بـ <code>UPDATE 1</code> ولم يعترض، فالأمر صحيح. لكن الطلب 1 ما زال يحمل البريد القديم، فصار للعميلة الواحدة بريدان.</p>', insight: 'هذا شذوذ التحديث update anomaly. القاعدة لا تعرف أن الصفّين يتحدثان عن شخص واحد، ولا أيّ البريدين هو الصحيح.', caption: ['UPDATE', 'لينا غيّرت بريدها، والتطبيق يحدّث الطلب 2.'], frames: [
      {set: ddAsk(ddQ.update, {src: {hl: 6}, ...ddPaint(['c0', 'd0', 'c1'], {cls: ''}), d1: {cls: 'on'}}), ms: 0, wait: 1200},
      {set: {d1: {text: 'lina@new.example', cls: 'ok', pulse: true}, out: {lines: ['UPDATE 1']}}, ms: 0, wait: 1300, caption: ['UPDATE 1', 'تغيّر صف واحد، والطلب 1 بقي على البريد القديم.']},
      {set: ddAsk(ddQ.lina, ddRoom(ddR.lina.length)), ms: 0, wait: 800},
      {set: {out: {lines: ddR.lina}, d0: {cls: 'bad', pulse: true}}, caption: ['(2 rows)', 'عميلة واحدة، وللقاعدة عنها بريدان.']}
    ]},
    {title: 'حذف طلب يمحو عميلاً', tag: 'تحذير', tagClass: 'warn', learn: 'شذوذ الحذف delete anomaly', body: '<p>ألغى عمر طلبه الوحيد، فحذف التطبيق الصف 3. اسم عمر وبريده لم يكونا مكتوبين في أي مكان آخر، فاختفيا مع الطلب. الاستعلام عن بريده يعود الآن بلا صفوف.</p>', insight: 'هذا شذوذ الحذف delete anomaly: أردت حذف حقيقة واحدة هي الطلب، فحذفت معها حقيقة لم تقصدها، وهي أن عمر عميل عندك.', caption: ['DELETE', 'عمر ألغى طلبه الوحيد: الطلب 3.'], frames: [
      {set: ddAsk(ddQ.remove, {src: {hl: 13}, ...ddPaint(['d0', 'd1'], {cls: ''}), ...ddPaint(['a2', 'b2'], {cls: 'bad', pulse: true})}), ms: 0, wait: 1000},
      {set: ddPaint(['c2', 'd2'], {cls: 'warn', pulse: true}), ms: 0, wait: 1500, caption: ['الصف 3', 'فيه الطلب، وفيه كل ما تعرفه القاعدة عن عمر.']},
      {set: {...ddPaint(['a2', 'b2', 'c2', 'd2'], {hide: true}), out: {lines: ['DELETE 1']}}, ms: 0, wait: 1100, caption: ['DELETE 1', 'ذهب الطلب، وذهب معه اسم عمر وبريده.']},
      {set: ddAsk(ddQ.omar, ddRoom(ddR.omar.length)), ms: 0, wait: 700},
      {set: {out: {lines: ddR.omar}}, caption: ['(0 rows)', 'لم يبقَ في القاعدة أثر لبريد عمر.']}
    ]},
    {title: 'عميلة بلا طلب لا تُحفظ', tag: 'تحذير', tagClass: 'warn', learn: 'شذوذ الإدخال insert anomaly', body: '<p>سجّلت سارة حساباً ولم تطلب شيئاً بعد. الجدول لا يعرف العميل إلا داخل طلب، والعمود <code>product</code> لا يقبل <code>NULL</code>. يرفض PostgreSQL الصف كله، ولا تُحفظ سارة.</p>', insight: 'هذا شذوذ الإدخال insert anomaly. لو سمحت بـ <code>NULL</code> في <code>product</code> لقُبل الصف، ولصار في جدول الطلبات طلب رقمه 4 بلا منتج.', caption: ['INSERT', 'سارة سجّلت حساباً، ولم تطلب شيئاً بعد.'], frames: [
      {set: ddAsk(ddQ.sara, {src: {hl: 4}}), ms: 0, wait: 1000},
      {set: ddPaint(['na', 'nb', 'nc', 'nd'], {hide: false, pulse: true}), ms: 0, wait: 900, caption: ['product', 'لا قيمة له في هذا الصف.']},
      {set: {nb: {cls: 'bad', pulse: true}, out: {lines: ddR.notNull}}, ms: 0, wait: 2300},
      {set: ddPaint(['na', 'nb', 'nc', 'nd'], {dim: true}), caption: ['ERROR', 'الصف مرفوض، وسارة لم تُحفظ.']}
    ]},
    {title: 'جدولان ومفتاح أجنبي', tag: 'نتيجة', tagClass: 'ok', learn: 'كل حقيقة في مكان واحد', body: '<p>نقسم الجدول إلى جدولين: <code>customers</code> فيه صف لكل عميل، و<code>orders</code> يشير إليه بالمفتاح الأجنبي <code>customer_id</code>. بريد لينا الآن في خانة واحدة، فيصل تحديث واحد إلى طلبيها معاً. وإذا أشار طلب إلى العميل 99 رفضه PostgreSQL، لأن <code>customers</code> ليس فيه صف بهذا الرقم.</p>', insight: 'سارة محفوظة الآن بلا أي طلب، وحذف طلب عمر لا يمسّ صفّه في <code>customers</code>. اسم هذه الفكرة التطبيع normalization: تُكتب كل حقيقة مرة واحدة، وما عداها يشير إليها.', caption: ['من جديد', 'الصفوف الثلاثة كما كانت في البداية.'], frames: [
      {set: {src: {hl: 0}, sql: {hide: true}, out: {hide: true, lines: []}, ...ddPaint(['na', 'nb'], {hide: true, dim: false}), nc: {hide: true, dim: false, x: 272, w: 44}, nd: {hide: true, dim: false, x: 364}, d1: {text: 'lina@old.example', cls: ''}, ...ddPaint(['a2', 'b2', 'c2', 'd2'], {hide: false, cls: ''})}, ms: 0, wait: 800},
      {set: {so: {hide: true}, sc: {hide: true}, tc: {hide: false}, src: {lines: ddSplit, hl: 1}}, ms: 0, wait: 400, caption: ['customers', 'حقائق العميل تنتقل إلى جدولها، وصفّا لينا يصيران صفاً واحداً.']},
      {set: {hc: {text: 'name', x: 272}, hd: {text: 'email', x: 364}, c0: {x: 272, w: 44}, d0: {x: 364}, c1: {x: 272, w: 44, y: ddY[0]}, d1: {x: 364, y: ddY[0]}, c2: {x: 272, w: 44, y: ddY[1]}, d2: {x: 364, y: ddY[1]}}, ms: 850, wait: 700},
      {set: {...ddPaint(['c1', 'd1'], {hide: true}), ...ddPaint(['k0', 'k1', 'k2', 'p0', 'p1', 'key', 'e0', 'e1', 'e2'], {hide: false}), src: {hl: 12}}, ms: 0, wait: 1300, caption: ['customer_id', 'كل طلب يشير إلى صف عميله برقمه.']},
      {set: ddPaint(['p2', 'nc', 'nd'], {hide: false, pulse: true}), ms: 0, wait: 1300, caption: ['Sara', 'عميلة بلا طلب، ولها صف في customers.']},
      {set: {sql: {hide: false, cls: 'on', pulse: true, ...ddSql(ddQ.once)}, d0: {text: 'lina@new.example', cls: 'ok', pulse: true}, k0: {pulse: true}, k1: {pulse: true}, out: {hide: false, lines: ['UPDATE 1']}}, ms: 0, wait: 1500, caption: ['UPDATE 1', 'خانة واحدة تغيّرت، والطلبان يريان البريد الجديد.']},
      {set: {sql: {pulse: true, ...ddSql(ddQ.cable)}, out: {lines: ['', '', '', '']}, ...ddPaint(['xa', 'xb', 'xk'], {hide: false, pulse: true})}, ms: 0, wait: 1200, caption: ['INSERT', 'طلب جديد يشير إلى العميل رقم 99.']},
      {set: {xk: {cls: 'bad', pulse: true}, xp: {hide: false}, ex: {hide: false}, out: {lines: ddR.fk}}, ms: 0, wait: 500, caption: ['ERROR', 'لا عميل رقمه 99، فيرفض المفتاح الأجنبي الطلب.']},
      {set: ddPaint(['xa', 'xb'], {dim: true})}
    ]},
    {kind: 'code', title: 'شغّله بنفسك', tag: 'كود', tagClass: 'code', learn: 'الملف كاملاً وناتجه', body: '<p>أنشئ قاعدة فارغة بالأمر <code>createdb shop</code>، واحفظ الملف باسم <code>shop.sql</code> ثم شغّله. الخيار <code>-q</code> يخفي رسائل النجاح مثل <code>CREATE TABLE</code> و<code>UPDATE 1</code>، فيبقى الخطآن المتوقعان ونتيجتا الاستعلامين. في الجدول الأخير: للينا بريد واحد، وعمر وسارة محفوظان بلا طلبات.</p>', insight: 'بعد التشغيل افتح <code>psql -d shop</code> ونفّذ <code>DELETE FROM customers WHERE customer_id = 1;</code> وسترى أن المفتاح الأجنبي نفسه يرفضه، لأن طلبين ما زالا يشيران إلى لينا.', language: 'sql', file: 'shop.sql', command: 'psql -q -d shop -f shop.sql', output: "psql:shop.sql:17: ERROR:  null value in column \"product\" of relation \"orders\" violates not-null constraint\nDETAIL:  Failing row contains (4, null, Sara, sara@web.example).\n customer_name |  customer_email  \n---------------+------------------\n Lina          | lina@old.example\n Lina          | lina@new.example\n(2 rows)\n\npsql:shop.sql:42: ERROR:  insert or update on table \"orders\" violates foreign key constraint \"orders_customer_id_fkey\"\nDETAIL:  Key (customer_id)=(99) is not present in table \"customers\".\n name |      email       | orders \n------+------------------+--------\n Lina | lina@new.example |      2\n Omar | omar@web.example |      0\n Sara | sara@web.example |      0\n(3 rows)", code: "-- 1) One wide table: customer facts repeat in every order row.\nCREATE TABLE orders (\n  order_id       bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,\n  product        text NOT NULL,\n  customer_name  text NOT NULL,\n  customer_email text NOT NULL\n);\nINSERT INTO orders (product, customer_name, customer_email) VALUES\n  ('laptop', 'Lina', 'lina@old.example'),\n  ('screen', 'Lina', 'lina@old.example'),\n  ('mouse',  'Omar', 'omar@web.example');\n\nUPDATE orders SET customer_email = 'lina@new.example'\nWHERE order_id = 2;\nDELETE FROM orders WHERE order_id = 3;\nINSERT INTO orders (customer_name, customer_email)\nVALUES ('Sara', 'sara@web.example');\nSELECT customer_name, customer_email FROM orders ORDER BY order_id;\n\n-- 2) Two tables: each fact is stored once, and a key points to it.\nDROP TABLE orders;\nCREATE TABLE customers (\n  customer_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,\n  name        text NOT NULL,\n  email       text NOT NULL UNIQUE\n);\nCREATE TABLE orders (\n  order_id    bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,\n  product     text NOT NULL,\n  customer_id bigint NOT NULL REFERENCES customers (customer_id)\n);\nINSERT INTO customers (name, email) VALUES\n  ('Lina', 'lina@old.example'),\n  ('Omar', 'omar@web.example'),\n  ('Sara', 'sara@web.example');\nINSERT INTO orders (product, customer_id) VALUES\n  ('laptop', 1), ('screen', 1), ('mouse', 2);\n\nUPDATE customers SET email = 'lina@new.example'\nWHERE customer_id = 1;\nDELETE FROM orders WHERE order_id = 3;\nINSERT INTO orders (product, customer_id) VALUES ('cable', 99);\nSELECT name, email, count(order_id) AS orders\nFROM customers LEFT JOIN orders USING (customer_id)\nGROUP BY name, email ORDER BY name;"}
  ]
  });
  /* stack:database-design:lab:end */
  /* stack:api-design:lab:begin */
  /* API design: offset pagination repeats an item after an insert, a cursor does not.
   Every response shown here was copied from real runs of the main.py in step 6 (FastAPI 0.168, uvicorn, curl). */
  const adSlot = i => 40 + i * 46;
  const adIds = [10, 9, 8, 7, 6, 5, 4];
  const adJoin = (...parts) => parts.reduce((all, part) => { for (const [id, change] of Object.entries(part)) all[id] = {...all[id], ...change}; return all; }, {});
  const adShift = by => Object.fromEntries([...adIds.map((id, i) => ['p' + id, {x: adSlot(i + by)}]), ['more', {x: adSlot(7 + by)}]]);
  const adMarks = on => Object.fromEntries([0, 1, 2, 3, 4, 5, 6, 7].map(i => ['i' + i, {tcls: 't-small t-mono ' + (on.includes(i) ? 't-accent' : 't-muted')}]));
  const adWin = from => ({x1: adSlot(from) - 22, x2: adSlot(from + 2) + 22});
  const adCopies = (key, ids, slot, title) => Object.fromEntries(ids.map((id, i) => [key + i, {kind: 'box', x: adSlot(slot + i), y: 100, w: 40, h: 40, text: String(id), cls: 'teal', hide: true, ...(i === 1 ? {title} : {})}]));
  const adLand = (key, x) => Object.fromEntries([0, 1, 2].map(i => [key + i, {hide: false, x: x + i * 46, y: 314}]));
  const adPaint = (ids, change) => Object.fromEntries(ids.map(id => [id, change]));
  const adReply = (request, ids, cursor) => [request, '{"items":[' + ids.map(id => '{"id":' + id + '}').join(',') + '],', '"next_cursor":' + cursor + '}'];
  const adPost = ['POST /posts', 'HTTP/1.1 201 Created', '{"id":11}'];
  const adCode = ['# GET /posts', 'if after is None:', '    rest = posts[offset:]', 'else:', '    rest = [p for p in posts', '            if p["id"] < after]', 'page = rest[:limit]', '', '# POST /posts', 'posts.insert(0, post)'];
  L['api-design'] = std({
  title: 'صفحة ثانية تكرر عنصراً',
  mobileHide: ['src', 'res'],
  items: {
    zs: {kind: 'zone', x: 14, y: 8, w: 420, h: 176}, zst: {kind: 'text', x: 224, y: 30, text: 'القائمة في الخادم · الأحدث أولاً', tcls: 'zone-title'},
    zc: {kind: 'zone', x: 14, y: 236, w: 420, h: 176}, zct: {kind: 'text', x: 224, y: 258, text: 'ما استلمه العميل', tcls: 'zone-title'},
    win: {kind: 'span', ...adWin(0), y: 156, text: 'offset=0 · limit=3', hide: true},
    ...Object.fromEntries([0, 1, 2, 3, 4, 5, 6, 7].map(i => ['i' + i, {kind: 'text', x: adSlot(i), y: 143, text: '[' + i + ']', tcls: 't-small t-mono t-muted'}])),
    more: {kind: 'text', x: adSlot(7), y: 105, text: '…', tcls: 't-big t-muted'},
    ...Object.fromEntries(adIds.map((id, i) => ['p' + id, {kind: 'box', x: adSlot(i), y: 100, w: 40, h: 40, text: String(id)}])),
    p11: {kind: 'box', x: adSlot(0), y: 54, w: 40, h: 40, text: '11', title: 'جديد', cls: 'on', hide: true},
    pin: {kind: 'token', x: adSlot(2), y: 62, w: 64, r: 11, text: 'after=8', cls: 'teal', hide: true},
    req: {kind: 'box', x: 224, y: 210, w: 250, h: 30, text: 'GET /posts?limit=3&offset=0', size: 'small', shadow: false, hide: true},
    ...adCopies('a', [10, 9, 8], 0, 'الصفحة 1'), ...adCopies('b', [8, 7, 6], 3, 'الصفحة 2'), ...adCopies('c', [7, 6, 5], 4, 'الصفحة 2'),
    note: {kind: 'box', x: 224, y: 380, w: 230, h: 30, text: '', size: 'small', shadow: false, hide: true},
    src: src(adCode, 'main.py', 20),
    res: {kind: 'code', x: 452, y: 268, w: 292, lines: adReply('GET /posts?limit=3&offset=0', [10, 9, 8], 8), title: 'request / response', hl: 0, hide: true}
  },
  steps: [
    {title: 'أحدث ثلاثة منشورات', learn: 'limit وoffset يقسمان القائمة', body: '<p>تعيد نقطة النهاية <code>GET /posts</code> المنشورات من الأحدث إلى الأقدم. الطلب <code>?limit=3&amp;offset=0</code> يقول للخادم: أعطني 3 عناصر، ولا تتخطَّ قبلها أي موضع. يستلم العميل العناصر 10 و9 و8.</p>', insight: 'الأرقام بين القوسين تحت العناصر مواضع في القائمة، وليست معرّفات. و<code>offset</code> يعدّ هذه المواضع.', caption: ['offset=0', 'المواضع 0 و1 و2 فيها العناصر 10 و9 و8.'], frames: [
      {set: {req: {hide: false, cls: 'on', pulse: true}, src: {hl: 3}}, ms: 0, wait: 500},
      {set: {win: {hide: false}, ...adMarks([0, 1, 2]), ...adPaint(['p10', 'p9', 'p8'], {cls: 'teal'})}, ms: 0, wait: 600},
      {set: {...adLand('a', 86), res: {hide: false}}, ms: 800}
    ]},
    {title: 'منشور جديد في الأعلى', tag: 'حركة', learn: 'الإضافة تغيّر موضع كل عنصر', body: '<p>العميل ما زال يقرأ الصفحة الأولى، وفي هذه اللحظة ينشر مستخدم آخر منشوراً بالطلب <code>POST /posts</code>. يأخذ المنشور الجديد، وهو العنصر 11، الموضع 0، وينزاح كل ما بعده موضعاً واحداً: العنصر 8 كان في الموضع 2 وصار في الموضع 3.</p>', caption: ['POST /posts', 'العنصر 11 في الموضع 0، والبقية انزاحت موضعاً.'], frames: [
      {set: {req: {dim: true, cls: ''}, src: {hl: 10}, res: {lines: adPost}, p11: {hide: false, pulse: true}}, ms: 0, wait: 700},
      {set: adShift(1), ms: 700},
      {set: {p11: {y: 100}}, ms: 400, wait: 300},
      {set: {p8: {pulse: true}}, ms: 0}
    ]},
    {title: 'الصفحة الثانية تكرر 8', tag: 'تحذير', tagClass: 'warn', learn: 'offset يعدّ مواضع لا عناصر', body: '<p>يطلب العميل الصفحة التالية: <code>?limit=3&amp;offset=3</code>. يتخطى الخادم 3 مواضع كما طُلب منه، لكن الموضع 3 صار للعنصر 8. يعود الرد بالعناصر 8 و7 و6، فيستلم العميل العنصر 8 مرتين.</p>', insight: 'الحذف يعطي الخطأ المعاكس. لو حُذف العنصر 10 بين الصفحتين بدل إضافة العنصر 11 لعادت الصفحة الثانية بالعناصر 6 و5 و4، ولما رأى العميل العنصر 7 أبداً.', caption: ['offset=3', 'الرد 8 و7 و6: العنصر 8 وصل مرتين.'], frames: [
      {set: {req: {dim: false, cls: 'on', text: 'GET /posts?limit=3&offset=3', pulse: true}, src: {hl: 3}, res: {hide: true}}, ms: 0, wait: 500},
      {set: {win: {...adWin(3), text: 'offset=3 · limit=3'}, ...adMarks([3, 4, 5])}, ms: 800, wait: 300},
      {set: {p8: {cls: 'bad', pulse: true}, p7: {cls: 'teal'}, p6: {cls: 'teal'}}, ms: 0, wait: 500},
      {set: {...adJoin(adLand('b', 270), {b0: {cls: 'bad'}}), res: {hide: false, lines: adReply('GET /posts?limit=3&offset=3', [8, 7, 6], 6)}}, ms: 800},
      {set: {a2: {cls: 'bad', pulse: true}, b0: {pulse: true}, note: {hide: false, text: 'العنصر 8 وصل مرتين', cls: 'bad', pulse: true}}}
    ]},
    {title: 'مؤشر يسمّي عنصراً', learn: 'المؤشر cursor: آخر عنصر استلمته', body: '<p>نعيد المشهد إلى ما بعد الصفحة الأولى ونطلب الصفحة الثانية بطريقة أخرى. في رد الصفحة الأولى حقل <code>next_cursor</code> وقيمته 8، وهي معرّف آخر عنصر استلمه العميل. هذه القيمة هي المؤشر cursor، ويعيدها العميل في طلبه التالي: <code>?limit=3&amp;after=8</code>، أي «أعطني 3 عناصر أقدم من العنصر 8».</p>', insight: 'العميل لا يحسب المؤشر ولا يفسّره: يأخذه من الرد ويعيده في الطلب التالي. لهذا ترسله واجهات كثيرة نصاً مرمّزاً لا يُفهم من شكله، ويسمى opaque cursor.', caption: ['after=8', 'المؤشر يسمّي العنصر 8 نفسه، لا موضعاً في القائمة.'], frames: [
      {set: {...adPaint(['note', 'b0', 'b1', 'b2', 'p11', 'win', 'res'], {hide: true}), a2: {cls: 'teal'}, req: {dim: true, cls: ''}, src: {hl: 0}, ...adMarks([])}, ms: 0, wait: 550},
      {set: adJoin(adShift(0), {p11: {y: 54}, p8: {cls: 'teal'}, p7: {cls: ''}, p6: {cls: ''}}), ms: 600, wait: 300},
      {set: {pin: {hide: false, pulse: true}, p8: {pulse: true}, a2: {pulse: true}, note: {hide: false, text: 'next_cursor: 8', cls: 'teal', pulse: true}, res: {hide: false, lines: adReply('GET /posts?limit=3&offset=0', [10, 9, 8], 8), hl: 3}}, ms: 0, wait: 800},
      {set: {req: {dim: false, cls: 'on', text: 'GET /posts?limit=3&after=8', pulse: true}, src: {hl: 6}, win: {hide: false, text: 'after=8 · limit=3'}}}
    ]},
    {title: 'الإضافة نفسها بلا تكرار', tag: 'نتيجة', tagClass: 'ok', learn: 'لماذا يصمد المؤشر أمام الإضافة', body: '<p>يُنشر العنصر 11 كما حدث من قبل، وتنزاح العناصر موضعاً واحداً. لكن الخادم لا يعدّ مواضع هذه المرة: يأخذ العناصر التي معرّفها أصغر من 8. يعود الرد بالعناصر 7 و6 و5، ومعه <code>next_cursor</code> بقيمة 5 للصفحة التالية.</p>', insight: 'للمؤشر ثمن: لا يقفز العميل إلى صفحة بعيدة مباشرة، بل يمشي صفحة بعد صفحة. إن كانت القائمة قليلة التغيّر وأردت أرقام صفحات، فقد يكون <code>offset</code> هو الخيار الأنسب.', caption: ['after=8', 'تحرّك المؤشر مع العنصر 8، فجاء الرد 7 و6 و5.'], frames: [
      {set: {req: {dim: true, cls: ''}, src: {hl: 10}, res: {lines: adPost, hl: 0}, p11: {hide: false, pulse: true}}, ms: 0, wait: 700},
      {set: {...adShift(1), pin: {x: adSlot(3)}, win: adWin(4)}, ms: 700},
      {set: {p11: {y: 100}}, ms: 400, wait: 400},
      {set: {req: {dim: false, cls: 'on', pulse: true}, src: {hl: 6}, ...adPaint(['p7', 'p6', 'p5'], {cls: 'teal'})}, ms: 0, wait: 500},
      {set: {...adLand('c', 270), res: {lines: adReply('GET /posts?limit=3&after=8', [7, 6, 5], 5)}}, ms: 800},
      {set: {...adPaint(['a0', 'a1', 'a2', 'c0', 'c1', 'c2'], {cls: 'ok', pulse: true}), note: {text: 'next_cursor: 5', cls: 'ok', pulse: true}, res: {hl: 3}}}
    ]},
    {kind: 'code', title: 'شغّله بنفسك', tag: 'كود', tagClass: 'code', learn: 'الخادم كاملاً والطلبات وردودها', body: '<p>ثبّت المكتبتين بالأمر <code>pip install fastapi uvicorn</code>، واحفظ الملف باسم <code>main.py</code>، ثم شغّل الخادم في نافذة بالأمر <code>uvicorn main:app</code>. نفّذ الطلبات الأربعة من نافذة أخرى بهذا الترتيب.</p>', insight: 'أعد تشغيل الخادم وجرّب الحذف: اطلب الصفحة الأولى، ثم نفّذ <code>curl -X DELETE localhost:8000/posts/10</code>، ثم اطلب <code>offset=3</code>. سترى 6 و5 و4 وقد سقط العنصر 7، أما <code>after=8</code> فيعيد 7 و6 و5.', language: 'python', file: 'main.py', session: [
      {prompt: true, text: "curl -s 'localhost:8000/posts?limit=3&offset=0'"}, {text: '{"items":[{"id":10},{"id":9},{"id":8}],"next_cursor":8}'},
      {prompt: true, text: 'curl -s -X POST localhost:8000/posts'}, {text: '{"id":11}'},
      {prompt: true, text: "curl -s 'localhost:8000/posts?limit=3&offset=3'"}, {text: '{"items":[{"id":8},{"id":7},{"id":6}],"next_cursor":6}'},
      {prompt: true, text: "curl -s 'localhost:8000/posts?limit=3&after=8'"}, {text: '{"items":[{"id":7},{"id":6},{"id":5}],"next_cursor":5}'}
    ], code: 'from itertools import count\n\nfrom fastapi import FastAPI\n\napp = FastAPI()\nposts = [{"id": n} for n in range(10, 0, -1)]  # newest first\nnew_ids = count(11)\n\n\n@app.get("/posts")\ndef list_posts(\n    limit: int = 3, offset: int = 0, after: int | None = None\n):\n    if after is None:\n        rest = posts[offset:]  # offset: skip N positions\n    else:  # cursor: only the posts older than this id\n        rest = [p for p in posts if p["id"] < after]\n    page = rest[:limit]\n    cursor = None\n    if page and len(rest) > limit:  # older posts remain\n        cursor = page[-1]["id"]  # the last id on this page\n    return {"items": page, "next_cursor": cursor}\n\n\n@app.post("/posts", status_code=201)\ndef create_post():\n    post = {"id": next(new_ids)}\n    posts.insert(0, post)  # the new post takes position 0\n    return post\n\n\n@app.delete("/posts/{post_id}", status_code=204)\ndef delete_post(post_id: int):\n    posts[:] = [p for p in posts if p["id"] != post_id]'}
  ]
  });
  /* stack:api-design:lab:end */
  /* depth:concurrency:lab:begin */
  /* Concurrency: one item left and two requests. Both read 1 before either writes, so both are confirmed. A mutex joins the two steps.
   Program and output copied from real runs (Go 1.27.5); the broken half prints the same result in every run because gap() waits for both reads. */
  const ccBuy = ['func buy(gap func()) {', '\tleft := stock.Load()', '\tif left < 1 {', '\t\tfmt.Println("read", left, "sold out")', '\t\treturn', '\t}', '\tgap() // read done, write not yet', '\tstock.Add(-1)', '\tfmt.Println("read", left, "confirmed")', '}'];
  const ccSafe = ['func safeBuy(gap func()) {', '\tmu.Lock()', '\tdefer mu.Unlock()', '\tbuy(gap)', '}'];
  const ccBroken = ['broken:', 'read 1 confirmed', 'read 1 confirmed', 'stock: -1'];
  const ccFixed = ['fixed:', 'read 1 confirmed', 'read 0 sold out', 'stock: 0'];
  /* Each request walks down its own lane: read, gap, write, answer. */
  const ccY = {start: 62, door: 80, read: 152, gap: 232, write: 302, end: 358};
  const ccBox = (x, y, text, more = {}) => ({kind: 'box', x, y, w: 128, h: 32, text, size: 'small', shadow: false, ...more});
  const ccMine = (x, cls) => ccBox(x, ccY.gap, 'left = 1\nمتاحة', {w: 96, h: 46, cls, hide: true});
  /* A caption gets a frame of its own (ms: 0), so a reader who leaves a step early never carries its caption into the next step. */
  const ccCopy = text => ({kind: 'token', x: 220, y: 50, r: 12, text, cls: 'muted', hide: true});
  L.concurrency = std({
  title: 'قطعة واحدة وطلبان مؤكدان',
  items: {
    zone: {kind: 'zone', x: 20, y: 178, w: 400, h: 100, hide: true}, zt: {kind: 'text', x: 220, y: 199, text: 'الفجوة بين القراءة والكتابة', tcls: 't-small t-accent', hide: true},
    ea: {kind: 'edge', from: 'ra', to: 'wa', cls: 'muted'}, eb: {kind: 'edge', from: 'rb', to: 'wb', cls: 'muted'},
    val: {kind: 'text', x: 220, y: 20, text: 'stock = 1', tcls: 't-big t-mono'},
    stock: {kind: 'tile', x: 220, y: 54, w: 108, d: 14, top: '1'},
    ra: ccBox(130, ccY.read, 'stock.Load()'), rb: ccBox(310, ccY.read, 'stock.Load()'),
    wa: ccBox(130, ccY.write, 'stock.Add(-1)'), wb: ccBox(310, ccY.write, 'stock.Add(-1)'),
    ma: ccMine(130, 'on'), mb: ccMine(310, 'teal'),
    ca: ccBox(130, ccY.end, 'confirmed', {cls: 'ok', hide: true}), cb: ccBox(310, ccY.end, 'confirmed', {cls: 'ok', hide: true}),
    a: {kind: 'token', x: 42, y: ccY.start, r: 17, text: 'A'}, b: {kind: 'token', x: 398, y: ccY.start, r: 17, text: 'B', cls: 'teal'},
    la: {kind: 'text', x: 100, y: 67, text: 'الطلب A', tcls: 't-small'}, lb: {kind: 'text', x: 340, y: 67, text: 'الطلب B', tcls: 't-small'},
    na: ccCopy('1'), nb: ccCopy('1'),
    sum: {kind: 'text', x: 220, y: 406, text: '', tcls: 't-big'},
    src: src(ccBuy, 'main.go · buy', 20),
    out: {kind: 'code', x: 452, y: 274, w: 292, lines: ccBroken, title: 'go run main.go', hl: 0, hide: true}
  },
  mobileHide: ['src', 'out'],
  steps: [
    {title: 'قطعة واحدة وطلبان', learn: 'طلبان في اللحظة نفسها', body: '<p>في المتجر قطعة أخيرة، والمخزون <code>stock</code> يساوي 1. ضغط عميلان على زر الشراء في اللحظة نفسها، فشغّل الخادم لكل طلب goroutine، أي دالة تعمل بالتزامن مع غيرها. ينفذ الطلبان A وB الدالة نفسها: قراءة المخزون، ثم الكتابة فيه بخصم قطعة.</p>', insight: 'النتيجة الصحيحة معروفة قبل التشغيل: طلب مؤكد، وطلب يعرف أن القطعة نفدت، ومخزون يساوي 0.', caption: ['stock = 1', 'طلبان ينفذان الدالة نفسها.'], frames: [
      {set: {stock: {pulse: true}, src: {hl: 1}}, ms: 0, wait: 600},
      {set: {a: {pulse: true}, b: {pulse: true}}, ms: 0}
    ]},
    {title: 'الطلب A يقرأ ويقرر', tag: 'حركة', learn: 'القراءة نسخة من القيمة', body: '<p>يقرأ A المخزون فيجد 1، ويحفظه في المتغير <code>left</code>. الشرط <code>left &lt; 1</code> لا يتحقق، فيقرر أن القطعة متاحة. لم يكتب A شيئاً بعد.</p>', insight: 'ما في يد A نسخة من لحظة القراءة. إن تغيّر المخزون بعدها فلن يعرف A.', caption: ['stock.Load()', 'A يقرأ المخزون.'], frames: [
      {set: {src: {hl: 2}, a: {y: ccY.read}, la: {hide: true}, ra: {cls: 'on'}}, ms: 600, wait: 200},
      {set: {na: {hide: false}, stock: {pulse: true}}, ms: 0, wait: 200},
      {set: {na: {x: 130, y: ccY.gap - 8}, a: {y: ccY.gap}}, ms: 750, wait: 0},
      {set: {na: {hide: true}, ma: {hide: false, pulse: true}, ra: {cls: ''}, src: {hl: 3}}, ms: 0, wait: 800, caption: ['left = 1', 'A قرر أن القطعة متاحة، ولم يخصمها بعد.']},
      {set: {src: {hl: 7}}, ms: 0}
    ]},
    {title: 'الطلب B يقرأ في الفجوة', tag: 'تحذير', tagClass: 'warn', learn: 'الفجوة بين القراءة والكتابة', body: '<p>قبل أن يصل A إلى الخصم، يقرأ B المخزون. ما زال 1، فيقرر B أيضاً أن القطعة متاحة. في يد كل طلب الآن <code>left = 1</code>، والقطعة واحدة.</p>', insight: 'هذا الترتيب نادر: حين تركنا التوقيت للصدفة ظهر الخطأ على جهازنا نحو 10 مرات في كل 10,000 تشغيل. لذلك توقف الدالة <code>gap()</code> كل طلب هنا حتى يصل الآخر، فيتكرر الخطأ في كل مرة.', caption: ['stock.Load()', 'B يقرأ قبل أن يكتب A.'], frames: [
      {set: {zone: {hide: false}, zt: {hide: false}, src: {hl: 2}, b: {y: ccY.read}, lb: {hide: true}, rb: {cls: 'teal'}}, ms: 600, wait: 200},
      {set: {nb: {hide: false}, stock: {pulse: true}}, ms: 0, wait: 200},
      {set: {nb: {x: 310, y: ccY.gap - 8}, b: {y: ccY.gap}}, ms: 750, wait: 0},
      {set: {nb: {hide: true}, mb: {hide: false, pulse: true}, rb: {cls: ''}, src: {hl: 3}}, ms: 0, wait: 700, caption: ['left = 1', 'قراران بالشراء لقطعة واحدة.']},
      {set: {src: {hl: 7}, zone: {cls: 'on'}, ma: {pulse: true}, mb: {pulse: true}}, ms: 0}
    ]},
    {title: 'كتابتان وطلبان مؤكدان', tag: 'تحذير', tagClass: 'warn', learn: 'حالة السباق race condition', body: '<p>يخصم A فيصير المخزون 0، ثم يخصم B فيصير <code>-1</code>، ويتأكد الطلبان. كل سطر صحيح وحده، لكن النتيجة تتغير بحسب ترتيب تنفيذ الطلبين. هذه هي حالة السباق race condition.</p>', insight: 'كل من القراءة والخصم عملية ذرية atomic لا تتجزأ، فالأمر <code>go run -race main.go</code> لا يبلّغ عن شيء. هو يكشف سباق البيانات data race، وحالة السباق قد تقع من دونه.', caption: ['stock.Add(-1)', 'الطلبان يخصمان.'], frames: [
      {set: {src: {hl: 8}, a: {y: ccY.write}, b: {y: ccY.write}, wa: {cls: 'on'}, wb: {cls: 'teal'}, na: {text: '-1', x: 130, y: ccY.write, cls: ''}, nb: {text: '-1', x: 310, y: ccY.write, cls: 'teal'}}, ms: 600, wait: 100},
      {set: {na: {hide: false, x: 220, y: 60}}, ms: 600, wait: 0},
      {set: {na: {hide: true}, stock: {top: '0', pulse: true}, val: {text: 'stock = 0'}}, ms: 0, wait: 250},
      {set: {nb: {hide: false, x: 220, y: 60}}, ms: 600, wait: 0},
      {set: {nb: {hide: true}, stock: {top: '-1', cls: 'bad', pulse: true}, val: {text: 'stock = -1'}}, ms: 0, wait: 300},
      {set: {src: {hl: 9}, wa: {cls: ''}, wb: {cls: ''}, a: {y: ccY.end}, b: {y: ccY.end}, ca: {hide: false, pulse: true}, cb: {hide: false, pulse: true}}, ms: 500, wait: 200},
      {set: {out: {hide: false, hl: 4}, sum: {text: 'القطع: 1، والطلبات المؤكدة: 2'}}, ms: 0, caption: ['stock = -1', 'طلبان مؤكدان لقطعة واحدة.']}
    ]},
    {title: 'قفل يضم الخطوتين', tag: 'نتيجة', tagClass: 'ok', learn: 'المقطع الحرج critical section', body: '<p>نضع القراءة والخصم معاً خلف القفل <code>mu</code>، فيصيران مقطعاً حرجاً لا ينفذه إلا طلب واحد في كل لحظة. يدخل A وينتظر B عند القفل. حين يدخل B يقرأ 0، فيعرف أن القطعة نفدت.</p>', insight: 'القفل لا يحدد من يسبق. في تشغيلات أخرى يدخل B أولاً ويأخذ القطعة، لكن الطلب المؤكد واحد دائماً.', caption: ['mu.Lock()', 'القراءة والخصم خلف قفل واحد.'], frames: [
      {set: {stock: {top: '1', cls: ''}, val: {text: 'stock = 1'}, ...Object.fromEntries(['ma', 'mb', 'ca', 'cb', 'out'].map(id => [id, {hide: true}])), sum: {text: ''}, src: {lines: ccSafe, title: 'main.go · safeBuy', hl: 2}, zone: {cls: ''}, zt: {hide: true, y: 124, text: 'القفل mu مفتوح'}, a: {y: ccY.start}, b: {y: ccY.start}, na: {text: '1', cls: 'muted', x: 220, y: 50}, nb: {text: '0', cls: 'muted', x: 220, y: 50}}, ms: 0, wait: 100},
      {set: {zone: {y: 104, h: 224}}, ms: 600, wait: 0},
      {set: {zt: {hide: false}}, ms: 0, wait: 500},
      {set: {a: {y: ccY.read}, b: {y: ccY.door, cls: 'muted'}, lb: {hide: false, text: 'ينتظر', y: 85}, zone: {cls: 'on'}, zt: {text: 'القفل mu مع A'}, ra: {cls: 'on'}}, ms: 600, wait: 0},
      {set: {}, ms: 0, wait: 300, caption: ['mu.Lock()', 'A في الداخل، وB ينتظر عند القفل.']},
      {set: {na: {hide: false, x: 130, y: ccY.gap - 8}, a: {y: ccY.gap}}, ms: 600, wait: 0},
      {set: {na: {hide: true}, ra: {cls: ''}, ma: {hide: false, pulse: true}, src: {hl: 4}}, ms: 0, wait: 350},
      {set: {a: {y: ccY.write}, wa: {cls: 'on'}, na: {text: '-1', cls: '', x: 130, y: ccY.write}}, ms: 400, wait: 0},
      {set: {na: {hide: false, x: 220, y: 60}}, ms: 500, wait: 0},
      {set: {na: {hide: true}, stock: {top: '0', cls: 'ok', pulse: true}, val: {text: 'stock = 0'}}, ms: 0, wait: 200},
      {set: {wa: {cls: ''}, a: {y: ccY.end}, ca: {hide: false, pulse: true}, src: {hl: 3}}, ms: 500, wait: 0},
      {set: {}, ms: 0, wait: 300, caption: ['mu.Unlock()', 'خرج A، وفُتح القفل لـ B.']},
      {set: {b: {y: ccY.read, cls: 'teal'}, lb: {hide: true}, zt: {text: 'القفل mu مع B'}, rb: {cls: 'teal'}, src: {hl: 4}}, ms: 600, wait: 0},
      {set: {}, ms: 0, wait: 200, caption: ['stock.Load()', 'B يقرأ 0 لأن A انتهى من الكتابة.']},
      {set: {nb: {hide: false, x: 310, y: ccY.gap - 8}, b: {y: ccY.gap}}, ms: 600, wait: 0},
      {set: {nb: {hide: true}, rb: {cls: ''}, wb: {dim: true}, eb: {dim: true}, mb: {hide: false, text: 'left = 0\nنفدت', cls: 'warn', pulse: true}}, ms: 0, wait: 400},
      {set: {b: {y: ccY.end}, cb: {hide: false, text: 'sold out', cls: 'warn', pulse: true}, zone: {cls: ''}, zt: {text: 'القفل mu مفتوح'}}, ms: 500, wait: 150},
      {set: {out: {hide: false, y: 176, lines: ccFixed, hl: 4}, src: {hl: 0}, sum: {text: 'القطع: 1، والطلبات المؤكدة: 1'}}, ms: 0, caption: ['stock = 0', 'طلب مؤكد، وطلب عرف أن القطعة نفدت.']}
    ]},
    {kind: 'code', title: 'شغّله بنفسك', tag: 'كود', tagClass: 'code', learn: 'البرنامج كاملاً وناتجه', body: '<p>ملف واحد يستخدم المكتبة القياسية وحدها. النسخة الأولى تمرر <code>meeting(2)</code>، فلا يخرج طلب من الفجوة حتى يصل إليها الطلبان، ويظهر <code>-1</code> في كل تشغيل. النسخة الثانية تستدعي <code>buy</code> نفسها، لكن خلف القفل.</p>', insight: 'ضع <code>meeting(2)</code> مكان <code>func() {}</code> في السطر 47. يتوقف البرنامج، وينتهي سطر الخطأ بكلمة <code>deadlock!</code>، لأن الطلب الذي في الداخل ينتظر طلباً لا يستطيع الدخول. اجتماع الطلبين في الفجوة لم يعد ممكناً.', language: 'go', file: 'main.go', command: 'go run main.go', output: 'broken:\nread 1 confirmed\nread 1 confirmed\nstock: -1\nfixed:\nread 1 confirmed\nread 0 sold out\nstock: 0', code: 'package main\n\nimport (\n\t"fmt"\n\t"sync"\n\t"sync/atomic"\n)\n\nvar stock atomic.Int64 // each Load and each Add is safe on its own\nvar mu sync.Mutex\n\nfunc buy(gap func()) {\n\tleft := stock.Load()\n\tif left < 1 {\n\t\tfmt.Println("read", left, "sold out")\n\t\treturn\n\t}\n\tgap() // read done, write not yet\n\tstock.Add(-1)\n\tfmt.Println("read", left, "confirmed")\n}\n\nfunc safeBuy(gap func()) {\n\tmu.Lock()\n\tdefer mu.Unlock()\n\tbuy(gap)\n}\n\nfunc meeting(n int) func() {\n\tvar wg sync.WaitGroup\n\twg.Add(n)\n\treturn func() { wg.Done(); wg.Wait() } // nobody leaves until n requests are here\n}\n\nfunc sell(name string, request func(gap func()), gap func()) {\n\tfmt.Println(name)\n\tstock.Store(1)\n\tvar wg sync.WaitGroup\n\twg.Go(func() { request(gap) })\n\twg.Go(func() { request(gap) })\n\twg.Wait()\n\tfmt.Println("stock:", stock.Load())\n}\n\nfunc main() {\n\tsell("broken:", buy, meeting(2))\n\tsell("fixed:", safeBuy, func() {})\n}'}
  ]
  });
  /* depth:concurrency:lab:end */
  /* depth:distributed-systems:lab:begin */
  /* Distributed systems: three copies of one value and a cut network. With one vote enough, both sides accept a write (split brain).
   With two votes of three, the lone leader refuses. Program and output copied from real runs (Go 1.27.5). */
  const dsRun = ['a.hears = []*Node{a, b, c}', 'a.write(1, 1, need) // A leads term 1', '', 'a.hears = []*Node{a} // the cut', 'b.hears = []*Node{b, c}', 'a.write(2, 1, need)', 'b.write(3, 2, need) // B leads term 2', '', 'b.hears = []*Node{a, b, c} // healed', 'b.heartbeat()'];
  const dsWrite = ['func (n *Node) write(x, term, need int) {', '\tvotes := len(n.hears)', '\tif votes < need {', '\t\tn.log(x, "no quorum, votes", votes)', '\t\treturn', '\t}', '\tfor _, m := range n.hears {', '\t\tm.x, m.term = x, term', '\t}', '\tn.log(x, "ok, votes", votes)', '}'];
  const dsBeat = ['func (n *Node) heartbeat() {', '\tfor _, m := range n.hears {', '\t\tif m.term < n.term { // older term', '\t\t\tm.x, m.term = n.x, n.term', '\t\t\tm.log(m.x, "healed, term", m.term)', '\t\t}', '\t}', '}'];
  const dsOne = ['no majority rule:', 'A x=1 ok, votes 3: A=1 B=1 C=1', 'A x=2 ok, votes 1: A=2 B=1 C=1', 'B x=3 ok, votes 2: A=2 B=3 C=3', 'A x=3 healed, term 2: A=3 B=3 C=3'];
  const dsTwo = ['majority rule:', 'A x=1 ok, votes 3: A=1 B=1 C=1', 'A x=2 no quorum, votes 1: A=1 B=1 C=1', 'B x=3 ok, votes 2: A=1 B=3 C=3', 'A x=3 healed, term 2: A=3 B=3 C=3'];
  /* A stands on the left, B and C on the right; the cut runs between them at x 214. */
  const dsAt = {a: {x: 126, y: 216}, b: {x: 306, y: 130}, c: {x: 306, y: 268}};
  const dsTop = {a: {x: 126, y: 210}, b: {x: 306, y: 124}, c: {x: 306, y: 262}};
  const dsNode = id => ({kind: 'tile', ...dsAt[id], w: 100, top: id.toUpperCase(), topSize: 24});
  const dsCopy = (x, y) => ({kind: 'box', x, y, w: 54, h: 34, text: 'x=0'});
  const dsRole = (x, y, text) => ({kind: 'text', x, y, text, tcls: 't-small t-mono t-muted'});
  const dsLead = text => ({text, tcls: 't-small t-mono t-accent'});
  const dsFollow = text => ({text, tcls: 't-small t-mono t-muted'});
  const dsClient = (x, text) => ({kind: 'box', x, y: 28, w: 78, h: 30, text, size: 'small', shadow: false});
  const dsMsg = (at, text, more = {}) => ({kind: 'token', ...at, w: 46, r: 12, text, hide: true, ...more});
  const dsDot = (at, cls) => ({hide: false, ...at, w: 0, r: 8, text: '', cls});
  const dsVotes = x => ({kind: 'box', x, y: 357, w: 160, h: 28, text: '', size: 'small', shadow: false, hide: true});
  const dsCount = (votes, need) => ({hide: false, pulse: true, cls: votes < need ? 'bad' : 'ok', text: 'الأصوات ' + votes + '، والمطلوب ' + need});
  const dsHide = ids => Object.fromEntries(ids.map(id => [id, {hide: true}]));
  const dsC1 = {x: 52, y: 28}, dsC2 = {x: 280, y: 28}, dsR1 = {x: 140, y: 28}, dsR2 = {x: 370, y: 28};
  L['distributed-systems'] = std({
  title: 'ثلاث عقد وشبكة مقطوعة',
  items: {
    za: {kind: 'zone', x: 10, y: 60, w: 180, h: 322, hide: true}, zb: {kind: 'zone', x: 238, y: 60, w: 196, h: 322, hide: true},
    e1: {kind: 'edge', from: 'a', to: 'b', cls: 'muted', arrow: false}, e2: {kind: 'edge', from: 'a', to: 'c', cls: 'muted', arrow: false}, e3: {kind: 'edge', from: 'b', to: 'c', cls: 'muted', arrow: false},
    s1: {kind: 'edge', from: 'b', to: [232, 173], cls: 'muted', arrow: false, hide: true}, s2: {kind: 'edge', from: 'c', to: [232, 255], cls: 'muted', arrow: false, hide: true},
    line: {kind: 'edge', from: [214, 62], to: [214, 380], cls: 'bad', arrow: false, hide: true},
    a: dsNode('a'), b: dsNode('b'), c: dsNode('c'),
    va: dsCopy(45, 224), vb: dsCopy(396, 138), vc: dsCopy(396, 276),
    ra: {...dsRole(108, 178, ''), ...dsLead('leader, term 1')}, rb: dsRole(336, 94, 'follower, term 1'), rc: dsRole(336, 330, 'follower, term 1'),
    c1: dsClient(52, 'العميل 1'), c2: {...dsClient(280, 'العميل 2'), hide: true},
    na: dsVotes(100), nb: dsVotes(336),
    q1: dsMsg(dsC1, 'x=1'), q2: dsMsg(dsC2, 'x=3', {cls: 'teal'}), p1: dsMsg(dsTop.a, 'ok', {cls: 'ok'}), p2: dsMsg(dsTop.b, 'ok', {cls: 'ok'}),
    t1: dsMsg(dsTop.a, 'x=1'), t2: dsMsg(dsTop.a, 'x=1'), t3: dsMsg(dsTop.b, ''), t4: dsMsg(dsTop.c, ''),
    cut: {kind: 'token', x: 214, y: 214, w: 42, r: 12, text: 'cut', cls: 'bad', hide: true},
    sum: {kind: 'text', x: 220, y: 407, text: '', tcls: 't-big'},
    src: src(dsRun, 'main.go · run', 10),
    out: {kind: 'code', x: 452, y: 272, w: 292, lines: dsOne.slice(0, 2), title: 'go run main.go', hl: 0, hide: true}
  },
  mobileHide: ['src', 'out'],
  steps: [
    {title: 'قيمة واحدة في ثلاث نسخ', tag: 'حركة', learn: 'القائد والنسخ replication', body: '<p>ثلاث عقد (nodes)، وفي كل عقدة نسخة من القيمة <code>x</code>. العقدة A هي القائد leader: تستقبل الكتابة من العميل وتنسخها إلى التابعين followers، وهما B وC. بعد الكتابة <code>x=1</code> صارت القيمة نفسها في العقد الثلاث.</p>', insight: 'العقد الثلاث هنا داخل برنامج واحد، والشبكة بينها محاكاة: قائمة <code>hears</code> في كل عقدة تضم العقد التي تجيبها، ومنها العقدة نفسها. لا خوادم حقيقية هنا، لكن القاعدة التي نختبرها هي نفسها.', caption: ['x=1', 'العميل يكتب عند القائد A.'], frames: [
      {set: {src: {hl: 2}, c1: {cls: 'on', pulse: true}, q1: {hide: false}}, ms: 0, wait: 300},
      {set: {q1: {...dsTop.a}}, ms: 700, wait: 0},
      {set: {q1: {hide: true}, a: {cls: 'on', pulse: true}, va: {text: 'x=1', pulse: true}, t1: {hide: false}, t2: {hide: false}, e1: flow, e2: flow}, ms: 0, wait: 150, caption: ['A', 'تحفظ القيمة وتنسخها إلى B وC.']},
      {set: {t1: {...dsTop.b}, t2: {...dsTop.c}}, ms: 850, wait: 0},
      {set: {t1: {hide: true}, t2: {hide: true}, e1: mute, e2: mute, vb: {text: 'x=1', pulse: true}, vc: {text: 'x=1', pulse: true}, p1: {hide: false}}, ms: 0, wait: 250},
      {set: {p1: {...dsR1}}, ms: 600, wait: 0},
      {set: {c1: {cls: 'ok', pulse: true}, a: {cls: ''}, out: {hide: false, hl: 2}, sum: {text: 'ثلاث نسخ، وقيمة واحدة: 1'}}, ms: 0, caption: ['ok', 'القيمة نفسها في العقد الثلاث.']}
    ]},
    {title: 'تنقطع الشبكة', tag: 'تحذير', tagClass: 'warn', learn: 'انقسام الشبكة network partition', body: '<p>انقطع الاتصال بين A وبقية العقد. لم تتوقف أي عقدة: تعمل A وحدها في جهة، وتعمل B وC معاً في الجهة الأخرى. كل ما تغيّر أن كل جهة لم تعد تسمع الأخرى.</p>', insight: 'لا تعرف A هل توقفت B وC أم انقطع الطريق إليهما. في الحالتين لا يصلها رد.', caption: ['a.hears', 'لا أحد يجيب A الآن إلا نفسها.'], frames: [
      {set: {p1: {hide: true}, c1: {cls: ''}, sum: {text: ''}, out: {hl: 0}, src: {hl: 4}, line: {hide: false}, cut: {hide: false, pulse: true}, e1: {to: [196, 191]}, e2: {to: [196, 244]}, s1: {hide: false}, s2: {hide: false}}, ms: 0, wait: 500},
      {set: {za: {hide: false}, zb: {hide: false}, src: {hl: 5}, t1: dsDot(dsTop.a, ''), t2: dsDot(dsTop.a, ''), t3: dsDot(dsTop.b, 'teal'), t4: dsDot(dsTop.c, 'teal')}, ms: 0, wait: 300},
      {set: {t1: {x: 200, y: 189}, t2: {x: 200, y: 245}, t3: {x: 228, y: 175}, t4: {x: 228, y: 254}}, ms: 700, wait: 0},
      {set: {t1: {cls: 'bad'}, t2: {cls: 'bad'}, t3: {cls: 'bad'}, t4: {cls: 'bad'}, cut: {pulse: true}}, ms: 0, wait: 550, caption: ['cut', 'الرسائل بين الجهتين تضيع.']},
      {set: {...dsHide(['t1', 't2', 't4']), t3: {...dsTop.b, cls: 'teal'}}, ms: 0, wait: 250},
      {set: {t3: {...dsTop.c}}, ms: 600, wait: 0},
      {set: {t3: {hide: true}, sum: {text: 'لم تتوقف أي عقدة'}}, ms: 0, caption: ['B وC', 'ما زالت كل منهما تسمع الأخرى.']}
    ]},
    {title: 'قائدان وقيمتان', tag: 'تحذير', tagClass: 'warn', learn: 'قائدان معاً: split brain', body: '<p>لنجرّب أولاً بلا قاعدة أغلبية: صوت القائد وحده يكفي (<code>need = 1</code>). تقبل A الكتابة <code>x=2</code>. ولا تسمع B القائد، فتعلن نفسها قائداً لفترة جديدة (term 2) وتقبل <code>x=3</code>. هذا هو split brain: قائدان، ولكل منهما قيمة.</p>', insight: 'تلقى العميلان الرد <code>ok</code>، ولا يعرف أي منهما أن في النظام قيمة أخرى. ورقم الفترة <code>term</code> يزيد مع كل قائد جديد، وسنحتاج إليه في الخطوة 5.', caption: ['need = 1', 'العميل 1 يكتب x=2 عند A.'], frames: [
      {set: {sum: {text: ''}, src: {lines: dsWrite, title: 'main.go · write', hl: 3}, out: {lines: dsOne.slice(0, 2)}, c1: {cls: 'on'}, q1: {hide: false, ...dsC1, text: 'x=2'}}, ms: 0, wait: 300},
      {set: {q1: {...dsTop.a}}, ms: 600, wait: 0},
      {set: {q1: {hide: true}, na: dsCount(1, 1)}, ms: 0, wait: 450},
      {set: {va: {text: 'x=2', cls: 'on', pulse: true}, a: {cls: 'on', pulse: true}, src: {hl: 8}, p1: {hide: false, ...dsTop.a, text: 'ok'}}, ms: 0, wait: 200},
      {set: {p1: {...dsR1}}, ms: 500, wait: 0},
      {set: {c1: {cls: 'ok'}, src: {hl: 10}, out: {lines: dsOne.slice(0, 3), hl: 3}}, ms: 0, wait: 500, caption: ['ok', 'قبلت A الكتابة بصوتها وحده.']},
      {set: {rb: {...dsLead('leader, term 2')}, b: {cls: 'teal', pulse: true}, c2: {hide: false}}, ms: 0, wait: 700, caption: ['term 2', 'B لا تسمع A، فتعلن نفسها قائداً.']},
      {set: {c2: {cls: 'teal'}, q2: {hide: false}, src: {hl: 3}}, ms: 0, wait: 200},
      {set: {q2: {...dsTop.b}}, ms: 600, wait: 0},
      {set: {q2: {hide: true}, nb: dsCount(2, 1), src: {hl: 8}, vb: {text: 'x=3', cls: 'teal', pulse: true}, t3: {hide: false, ...dsTop.b, w: 46, r: 12, text: 'x=3', cls: 'teal'}}, ms: 0, wait: 150},
      {set: {t3: {...dsTop.c}}, ms: 500, wait: 0},
      {set: {t3: {hide: true}, vc: {text: 'x=3', cls: 'teal', pulse: true}, rc: {text: 'follower, term 2'}, p2: {hide: false}}, ms: 0, wait: 100},
      {set: {p2: {...dsR2}}, ms: 500, wait: 0},
      {set: {c2: {cls: 'ok'}, va: {pulse: true}, vb: {pulse: true}, src: {hl: 10}, out: {lines: dsOne.slice(0, 4), hl: 4}, sum: {text: 'قيمتان في نظام واحد: 2 و3'}}, ms: 0, caption: ['split brain', 'قائدان، ولكل منهما قيمة.']}
    ]},
    {title: 'أغلبية أو لا كتابة', tag: 'نتيجة', tagClass: 'ok', learn: 'النصاب quorum: صوتان من ثلاثة', body: '<p>نعيد المشهد من لحظة الانقطاع بقاعدة جديدة: لا تُقبل الكتابة إلا بصوتين من ثلاثة (<code>need = 2</code>). لا تجمع A إلا صوتها، فترفض <code>x=2</code> وترد <code>no quorum</code>. وتجمع B صوتها وصوت C، فتصير قائداً للفترة 2 وتقبل <code>x=3</code>.</p>', insight: 'ثلاث عقد لا تتسع لأغلبيتين، فلا يمكن أن تكتب الجهتان معاً. والثمن أن عميل A يتلقى خطأ: فضّلنا أثناء الانقطاع الاتساق consistency على التوافر availability.', caption: ['need = 2', 'نعود إلى لحظة الانقطاع، والقيمة 1 في كل العقد.'], frames: [
      {set: {...dsHide(['na', 'nb', 'p1', 'p2', 'c2']), sum: {text: ''}, a: {cls: ''}, b: {cls: ''}, c1: {cls: ''}, c2: {hide: true, cls: ''}, va: {text: 'x=1', cls: ''}, vb: {text: 'x=1', cls: ''}, vc: {text: 'x=1', cls: ''}, rb: {...dsFollow('follower, term 1')}, rc: {text: 'follower, term 1'}, q1: {...dsC1, text: 'x=2'}, q2: {...dsC2}, src: {hl: 3}, out: {lines: dsTwo.slice(0, 2), hl: 1}}, ms: 0, wait: 900},
      {set: {c1: {cls: 'on'}, q1: {hide: false}}, ms: 0, wait: 200},
      {set: {q1: {...dsTop.a}}, ms: 600, wait: 0},
      {set: {q1: {hide: true}, t1: dsDot(dsTop.a, ''), t2: dsDot(dsTop.a, '')}, ms: 0, wait: 100, caption: ['A', 'تطلب صوتي B وC، ولا يصل الطلب.']},
      {set: {t1: {x: 200, y: 189}, t2: {x: 200, y: 245}}, ms: 500, wait: 0},
      {set: {t1: {cls: 'bad'}, t2: {cls: 'bad'}, na: dsCount(1, 2)}, ms: 0, wait: 450},
      {set: {t1: {hide: true}, t2: {hide: true}, a: {cls: 'bad', pulse: true}, src: {hl: 4}, p1: {hide: false, ...dsTop.a, text: 'no quorum', cls: 'bad', w: 86}}, ms: 0, wait: 200},
      {set: {p1: {...dsR1}}, ms: 600, wait: 0},
      {set: {c1: {cls: 'bad'}, out: {lines: dsTwo.slice(0, 3), hl: 3}}, ms: 0, wait: 700, caption: ['no quorum', 'رُفضت الكتابة، وبقيت القيمة 1 في A.']},
      {set: {c2: {hide: false, cls: 'teal'}, q2: {hide: false}, src: {hl: 3}}, ms: 0, wait: 300},
      {set: {q2: {...dsTop.b}}, ms: 600, wait: 0},
      {set: {q2: {hide: true}, t3: dsDot(dsTop.b, 'teal')}, ms: 0, wait: 0, caption: ['B', 'تطلب صوت C.']},
      {set: {t3: {...dsTop.c}}, ms: 450, wait: 100},
      {set: {t3: {...dsTop.b}}, ms: 450, wait: 0},
      {set: {t3: {hide: true}, nb: dsCount(2, 2), rb: {...dsLead('leader, term 2')}, b: {cls: 'teal', pulse: true}, src: {hl: 8}}, ms: 0, wait: 400},
      {set: {vb: {text: 'x=3', cls: 'teal', pulse: true}, vc: {text: 'x=3', cls: 'teal', pulse: true}, rc: {text: 'follower, term 2'}, p2: {hide: false, ...dsTop.b}}, ms: 0, wait: 150},
      {set: {p2: {...dsR2}}, ms: 500, wait: 0},
      {set: {c2: {cls: 'ok'}, src: {hl: 10}, out: {lines: dsTwo.slice(0, 4), hl: 4}, sum: {text: 'كتابة واحدة مقبولة: x=3'}}, ms: 0, caption: ['quorum', 'الجهة التي فيها الأغلبية وحدها تكتب.']}
    ]},
    {title: 'تعود الشبكة', tag: 'نتيجة', tagClass: 'ok', learn: 'الفترة الأحدث term تحسم القيادة', body: '<p>عادت الشبكة، فتصل إلى A رسالة من B فيها <code>term 2</code>. آخر فترة تعرفها A هي 1، فتعرف أن في النظام قائداً أحدث. تترك القيادة، وتصير تابعاً follower، وتنسخ <code>x=3</code>.</p>', insight: 'في التجربة بلا أغلبية انتهت العقد إلى 3 أيضاً، لكن <code>x=2</code> ضاعت بعد أن تلقى عميلها <code>ok</code>. مع الأغلبية عرف العميل من البداية أن كتابته لم تُحفظ.', caption: ['healed', 'عادت الرسائل تمر بين الجهتين.'], frames: [
      {set: {...dsHide(['line', 'cut', 's1', 's2', 'za', 'zb', 'na', 'nb', 'p1', 'p2', 'c2']), c1: {cls: ''}, a: {cls: ''}, sum: {text: ''}, e1: {to: 'b'}, e2: {to: 'c'}, src: {lines: dsBeat, title: 'main.go · heartbeat', hl: 3}, out: {hl: 0}}, ms: 0, wait: 700},
      {set: {t3: {hide: false, ...dsTop.b, w: 64, r: 12, text: 'term 2', cls: 'teal'}, e1: flow}, ms: 0, wait: 250},
      {set: {t3: {...dsTop.a}}, ms: 850, wait: 0},
      {set: {t3: {hide: true}, a: {pulse: true}, ra: {...dsFollow('follower, term 2')}, src: {hl: 4}}, ms: 0, wait: 750, caption: ['term 1 < term 2', 'A تترك القيادة وتتبع B.']},
      {set: {t3: {hide: false, ...dsTop.b, w: 46, text: 'x=3'}}, ms: 0, wait: 150},
      {set: {t3: {...dsTop.a}}, ms: 850, wait: 0},
      {set: {t3: {hide: true}, e1: mute, b: {cls: ''}, va: {text: 'x=3', cls: 'ok', pulse: true}, vb: {cls: 'ok', pulse: true}, vc: {cls: 'ok', pulse: true}, src: {hl: 5}, out: {lines: dsTwo, hl: 5}, sum: {text: 'ثلاث نسخ، وقيمة واحدة: 3'}}, ms: 0, caption: ['x=3', 'اتفقت العقد الثلاث من جديد.']}
    ]},
    {kind: 'code', title: 'شغّله بنفسك', tag: 'كود', tagClass: 'code', learn: 'البرنامج كاملاً وناتجه', body: '<p>ملف واحد يستخدم المكتبة القياسية وحدها، ويشغّل القصة مرتين: بصوت واحد، ثم بالأغلبية. قارن السطر 3 من الناتج بالسطر 8: الكتابة نفسها قُبلت ثم رُفضت. اختصرنا هنا انتخاب القائد والكتابة في طلب واحد، وخوارزمية Raft تفصل بينهما.</p>', insight: 'ضع 3 مكان 2 في السطر 55، فتُرفض كتابة B أيضاً لأن معها صوتين والمطلوب ثلاثة. الأغلبية أصغر عدد يمنع الجهتين من الكتابة معاً.', language: 'go', file: 'main.go', command: 'go run main.go', output: 'no majority rule:\nA x=1 ok, votes 3: A=1 B=1 C=1\nA x=2 ok, votes 1: A=2 B=1 C=1\nB x=3 ok, votes 2: A=2 B=3 C=3\nA x=3 healed, term 2: A=3 B=3 C=3\nmajority rule:\nA x=1 ok, votes 3: A=1 B=1 C=1\nA x=2 no quorum, votes 1: A=1 B=1 C=1\nB x=3 ok, votes 2: A=1 B=3 C=3\nA x=3 healed, term 2: A=3 B=3 C=3', code: 'package main\n\nimport "fmt"\n\ntype Node struct {\n\tname    string\n\tx, term int\n\thears   []*Node // the simulated network: who answers n, itself included\n}\n\nvar a, b, c *Node\n\nfunc (n *Node) write(x, term, need int) {\n\tvotes := len(n.hears)\n\tif votes < need {\n\t\tn.log(x, "no quorum, votes", votes)\n\t\treturn\n\t}\n\tfor _, m := range n.hears {\n\t\tm.x, m.term = x, term\n\t}\n\tn.log(x, "ok, votes", votes)\n}\n\nfunc (n *Node) heartbeat() {\n\tfor _, m := range n.hears {\n\t\tif m.term < n.term { // older term\n\t\t\tm.x, m.term = n.x, n.term\n\t\t\tm.log(m.x, "healed, term", m.term)\n\t\t}\n\t}\n}\n\nfunc (n *Node) log(x int, event string, count int) {\n\tfmt.Printf("%s x=%d %s %d: A=%d B=%d C=%d\\n", n.name, x, event, count, a.x, b.x, c.x)\n}\n\nfunc run(rule string, need int) {\n\tfmt.Println(rule)\n\ta, b, c = &Node{name: "A"}, &Node{name: "B"}, &Node{name: "C"}\n\ta.hears = []*Node{a, b, c}\n\ta.write(1, 1, need) // A leads term 1\n\n\ta.hears = []*Node{a} // the cut\n\tb.hears = []*Node{b, c}\n\ta.write(2, 1, need)\n\tb.write(3, 2, need) // B leads term 2\n\n\tb.hears = []*Node{a, b, c} // healed\n\tb.heartbeat()\n}\n\nfunc main() {\n\trun("no majority rule:", 1)\n\trun("majority rule:", 2)\n}'}
  ]
  });
  /* depth:distributed-systems:lab:end */
  /* depth:concepts:lab:begin */
  /* Concepts map: the seven questions applied to one concept, the N+1 query problem.
   Program, counts and log lines copied from real runs (Python 3.14, sqlite3). The times in step 4 come from the same page
   with a 2 ms sleep added to every query, and the PostgreSQL figures from the same loop on PostgreSQL 18. */
  const nqLoop = ['def page_loop(db):', '    rows = []', '    posts = db.execute(LIST).fetchall()', '    for title, author_id in posts:', '        name = author_name(db, author_id)', '        rows.append((title, name))', '    return rows'];
  const nqName = ['def author_name(db, author_id):', '    sql = "SELECT name FROM authors WHERE id = ?"', '    row = db.execute(sql, (author_id,))', '    return row.fetchone()[0]'];
  const nqCount = ['def count_queries(page, count):', '    db, log = open_db(count), []', '    db.set_trace_callback(log.append)', '    page(db)', '    return len(log)'];
  const nqTally = ['shapes = Counter()', 'for sql in log:', '    shapes[re.sub(r"\\d+", "?", sql)] += 1', 'for sql, n in shapes.most_common():', '    print(n, sql)'];
  const nqTallyOut = ['50 SELECT name FROM authors WHERE id = ?', '1 SELECT title, author_id FROM posts ORDER BY id'];
  const nqJoin = ['SELECT title, name FROM posts', 'JOIN authors ON authors.id = author_id', 'ORDER BY posts.id'];
  const nqIn = ['SELECT title, author_id FROM posts ORDER BY id', 'SELECT id, name FROM authors WHERE id IN (1, 2, 3)'];
  const nqWho = ['Omar', 'Sara', 'Lina', 'Omar', 'Sara'];
  const nqIds = [2, 3, 1, 2, 3];
  const nqFive = [0, 1, 2, 3, 4];
  const nqRowY = i => 62 + i * 36;
  const nqDb = {x: 336, y: 112};
  /* The page rows: empty, then a title without a name, then the name. */
  const nqRow = (i, name, cls = '') => ({text: 'Post ' + (i + 1) + ' | ' + name, cls});
  const nqRows = make => Object.fromEntries(nqFive.map(i => ['p' + i, make(i)]));
  /* Six dots for five posts, and 51 dots for fifty posts: one dot is one query that reached the database. */
  const nqDotX = i => 42 + i * 20;
  const nqMany = Array.from({length: 51}, (_, i) => i);
  const nqSpot = i => ({x: 40 + (i % 17) * 15, y: 344 + Math.floor(i / 17) * 18});
  const nqBatch = (from, change) => Object.fromEntries(nqMany.slice(from, from + 17).map(i => ['m' + i, change(i)]));
  const nqLog = (i, text) => ({kind: 'box', x: 240, y: 66 + i * 36, w: 356, h: 28, text, size: 'small', shadow: false, hide: true});
  const nqText = (x, y, text, tcls, more = {}) => ({kind: 'text', x, y, text, tcls, hide: true, ...more});
  /* One round of the loop: the id goes out, the name comes back, and a dot is left in the log. */
  const nqAsk = i => [
  {set: {...(i ? {['p' + (i - 1)]: nqRow(i - 1, nqWho[i - 1], 'ok')} : {}), t: {hide: false, x: 190, y: nqRowY(i), w: 56, text: 'id = ' + nqIds[i], cls: ''}, ['q' + (i + 1)]: {x: nqDb.x, y: nqDb.y}, ['p' + i]: {cls: 'on'}, src: {hl: 5}}, ms: 0, wait: 20},
  {set: {t: {x: nqDb.x, y: nqDb.y - 8}}, ms: 215, wait: 0},
  {set: {t: {text: nqWho[i], cls: 'teal'}, sum: {text: 'الاستعلامات: ' + (i + 2)}, ['q' + (i + 1)]: {hide: false}}, ms: 0, wait: 0},
  {set: {t: {x: 190, y: nqRowY(i)}, ['q' + (i + 1)]: {x: nqDotX(i + 1), y: 312}}, ms: 215, wait: 0}
  ];
  L.concepts = std({
  title: 'سبعة أسئلة على مفهوم واحد',
  items: {
    pz: {kind: 'zone', x: 20, y: 16, w: 196, h: 236}, pt: {kind: 'text', x: 118, y: 38, text: 'صفحة المقالات', tcls: 'zone-title'},
    lz: {kind: 'zone', x: 20, y: 16, w: 404, h: 236, hide: true}, lt: nqText(222, 38, 'سجل طلب واحد', 'zone-title'),
    bz: {kind: 'zone', x: 20, y: 262, w: 404, h: 146}, bt: {kind: 'text', x: 222, y: 284, text: 'الاستعلامات التي وصلت إلى القاعدة', tcls: 'zone-title'},
    e: {kind: 'edge', from: [220, nqDb.y + 8], to: 'db', cls: 'muted', arrow: false},
    ef: {kind: 'edge', from: 'fn', to: 'db', cls: 'muted', arrow: false, hide: true},
    dbt: {kind: 'text', x: nqDb.x, y: 66, text: 'قاعدة البيانات', tcls: 't-small'},
    db: {kind: 'tile', x: nqDb.x, y: nqDb.y, w: 112, d: 14, top: 'SQL', cls: 'teal'},
    ...nqRows(i => ({kind: 'box', x: 118, y: nqRowY(i), w: 172, h: 28, text: '', size: 'small', cls: 'ghost', shadow: false})),
    more: nqText(118, 240, 'و45 مقالاً آخر', 't-small t-muted'),
    fn: {kind: 'box', x: nqDb.x, y: 196, w: 168, h: 46, text: 'author_name()', size: 'small', shadow: false, hide: true},
    sum: nqText(338, 317, 'الاستعلامات: 0', 't-big', {hide: false}),
    s1: {kind: 'span', x1: 33, x2: 51, y: 330, text: '1', hide: true}, sn: {kind: 'span', x1: 54, x2: 150, y: 330, text: 'N = 5', hide: true},
    sumB: nqText(352, 367, '', 't-big'),
    ...Object.fromEntries(nqIds.slice(0, 4).map((id, i) => ['l' + (i + 1), nqLog(i + 1, 'SELECT name FROM authors WHERE id = ' + id)])),
    l0: nqLog(0, 'SELECT title, author_id FROM posts ORDER BY id'),
    lm: nqText(222, 244, 'و46 سطراً آخر', 't-small t-muted'),
    c0: {kind: 'token', x: 42, y: 66, r: 15, text: '1', cls: 'muted', hide: true}, c1: {kind: 'token', x: 42, y: 102, r: 15, text: '50', hide: true},
    one: nqText(222, 250, '', 't-small'), all: nqText(222, 318, '', 't-big'),
    ca: nqText(245, 332, '', 't-small t-muted'), cb: nqText(245, 386, '', 't-small t-muted'),
    ...Object.fromEntries([0, 1, 2, 3, 4, 5].map(i => ['q' + i, {kind: 'token', x: nqDb.x, y: nqDb.y, r: 7, text: '', cls: i ? 'teal' : '', hide: true}])),
    ...Object.fromEntries(nqMany.map(i => ['m' + i, {kind: 'token', x: nqDb.x, y: nqDb.y, r: 5.5, text: '', cls: i ? 'teal' : '', hide: true}])),
    t: {kind: 'token', x: 190, y: 134, w: 64, r: 13, text: 'posts', hide: true},
    src: src(nqLoop, 'main.py · page_loop', 20),
    out: {kind: 'code', x: 452, y: 214, w: 292, lines: nqName, title: 'main.py · author_name', hl: 0, hide: true}
  },
  mobileHide: ['src', 'out'],
  steps: [
    {title: 'ستة استعلامات لصفحة واحدة', tag: 'السؤال 1', learn: 'ما المشكلة؟', body: '<p>تعرض الصفحة 5 مقالات، ومع كل مقال اسم كاتبه. تتوقع استعلاماً واحداً أو اثنين، لكن قاعدة البيانات استقبلت 6. هذه هي مشكلة N+1.</p>', insight: 'الصفحة صحيحة والأسماء صحيحة، فلا يظهر خطأ في أي مكان. المشكلة في عدد الاستعلامات لا في النتيجة.', caption: ['posts', 'الصفحة تطلب قائمة المقالات.'], frames: [
      {set: {src: {hl: 3}, t: {hide: false}, e: flow}, ms: 0, wait: 250},
      {set: {t: {x: nqDb.x, y: nqDb.y - 8}}, ms: 420, wait: 0},
      {set: {t: {text: '5 rows', cls: 'teal'}, db: {pulse: true}, q0: {hide: false}, sum: {text: 'الاستعلامات: 1'}}, ms: 0, wait: 0},
      {set: {t: {x: 190, y: 134}, q0: {x: nqDotX(0), y: 312}}, ms: 420, wait: 0},
      {set: {...nqRows(i => nqRow(i, '?')), t: {hide: true}}, ms: 0, wait: 450, caption: ['author_name()', 'وصلت العناوين، وبقي اسم كل كاتب.']},
      ...nqFive.flatMap(nqAsk),
      {set: {p4: nqRow(4, nqWho[4], 'ok'), t: {hide: true}, e: mute, src: {hl: 0}, sum: {tcls: 't-big t-accent'}}, ms: 0, caption: ['1 + 5 = 6', 'خمسة مقالات، وستة استعلامات.']}
    ]},
    {title: 'الاستعلام مختبئ في الدالة', tag: 'السؤال 2', learn: 'لماذا تحدث؟', body: '<p>استعلام واحد يجلب القائمة، ثم تستدعي الحلقة <code>author_name</code> مرة لكل صف. السطر يبدو استدعاءً عادياً، والاستعلام مكتوب في مكان آخر داخل الدالة. لذلك يصير العدد 1 للقائمة وN للصفوف.</p>', insight: 'مكتبات ORM تكتب SQL نيابة عنك، فتخفيه أكثر: قد تكفي قراءة حقل مثل <code>post.author.name</code> داخل حلقة لتنفيذ استعلام جديد.', caption: ['page_loop()', 'استعلام واحد يجلب القائمة.'], frames: [
      {set: {e: {hide: true}, db: {y: 60}, dbt: {y: 24}, src: {hl: 3}, q0: {pulse: true}, s1: {hide: false}, ...nqRows(i => nqRow(i, '?')), sum: {tcls: 't-big'}}, ms: 450, wait: 550},
      {set: {src: {hl: 5}, fn: {hide: false, pulse: true}, p0: {cls: 'on'}, t: {hide: false, x: 190, y: nqRowY(0), w: 56, text: 'id = 2', cls: ''}}, ms: 0, wait: 250, caption: ['author_name(db, author_id)', 'استدعاء عادي لدالة، ولا نرى SQL هنا.']},
      {set: {t: {x: 256, y: 168}}, ms: 450, wait: 450},
      {set: {out: {hide: false, hl: 3}, fn: {text: 'author_name()\nSELECT name …', cls: 'warn', pulse: true}, ef: {hide: false, cls: 'flow'}}, ms: 0, wait: 300, caption: ['SELECT name …', 'في داخلها استعلام ينفذ في كل استدعاء.']},
      {set: {t: {x: nqDb.x, y: 52}}, ms: 400, wait: 100},
      {set: {t: {hide: true}, sn: {hide: false}, p0: nqRow(0, nqWho[0], 'on'), q1: {pulse: true}}, ms: 0, wait: 180},
      ...[1, 2, 3, 4].map(i => ({set: {['p' + i]: nqRow(i, nqWho[i], 'on'), ['q' + (i + 1)]: {pulse: true}, fn: {pulse: true}}, ms: 0, wait: 180})),
      {set: {sum: {text: '1 + N = 6'}}, ms: 0, caption: ['N + 1', 'استعلام للقائمة، ثم استعلام لكل صف.']}
    ]},
    {title: 'العدد يكبر مع البيانات', tag: 'السؤال 3', learn: 'كيف أعيد إنتاجها؟', body: '<p>تسجّل <code>set_trace_callback</code> دالة يستدعيها الاتصال بالقاعدة مع نص كل استعلام ينفذه، فنجمع النصوص في قائمة ونعدّها. مع 5 مقالات نعدّ 6، ومع 50 مقالاً نعدّ 51. الكود لم يتغير، والبيانات وحدها كبرت.</p>', insight: 'لهذا قد لا تلاحظ المشكلة على جهازك: قاعدة التطوير فيها صفوف قليلة، وقاعدة الإنتاج فيها آلاف.', caption: ['set_trace_callback', 'دالة تُستدعى عند كل استعلام.'], frames: [
      {set: {out: {hide: true}, src: {lines: nqCount, title: 'main.py · count_queries', hl: 3}, fn: {text: 'trace callback\nlog.append', cls: 'on', pulse: true}, ef: {cls: 'muted'}, s1: {hide: true}, sn: {hide: true}, ...nqRows(i => nqRow(i, nqWho[i])), sum: {text: '5 مقالات: 6', x: 352}}, ms: 0, wait: 500},
      {set: {out: {hide: false, y: 176, lines: ['page_loop posts=5  queries=6'], title: 'python3 main.py', hl: 1}, src: {hl: 5}}, ms: 0, wait: 600},
      {set: {more: {hide: false}, pz: {cls: 'on'}, ef: {cls: 'flow'}, sumB: {hide: false, text: '50 مقالاً: 0'}}, ms: 0, wait: 500, caption: ['posts=50', 'الكود نفسه، والمقالات 50.']},
      ...[0, 17, 34].flatMap(from => [
        {set: nqBatch(from, () => ({hide: false})), ms: 0, wait: 0},
        {set: nqBatch(from, nqSpot), ms: 480, wait: 0},
        {set: {sumB: {text: '50 مقالاً: ' + (from + 17)}}, ms: 0, wait: 60}
      ]),
      {set: {sumB: {tcls: 't-big t-accent'}, pz: {cls: ''}, ef: {cls: 'muted'}, out: {lines: ['page_loop posts=5  queries=6', 'page_loop posts=50 queries=51'], hl: 2}}, ms: 0, caption: ['queries=51', 'زادت المقالات 45، فزادت الاستعلامات 45.']}
    ]},
    {title: 'سطر واحد يتكرر 50 مرة', tag: 'السؤال 4', tagClass: 'warn', learn: 'كيف أكتشفها في الإنتاج؟', body: '<p>خذ سجل طلب واحد، وضع <code>?</code> مكان القيم، ثم عُدّ الأسطر المتطابقة. كل استعلام سريع وحده، فلا يظهر في سجل الاستعلامات البطيئة. حين أضفنا انتظاراً قدره 2 ميلي ثانية لكل استعلام، كأن القاعدة على خادم آخر، أخذت الصفحة نحو 109 ميلي ثانية.</p>', insight: 'في PostgreSQL تعدّ إضافة <code>pg_stat_statements</code> التكرار عنك بعد تفعيلها. شغّلنا الحلقة نفسها هناك، فأظهر العمود <code>calls</code> القيمة 50، وكان متوسط زمن التنفيذ أقل من 0.01 ميلي ثانية.', caption: ['log', 'أسطر كثيرة تبدو مختلفة.'], frames: [
      {set: {...Object.fromEntries(['pz', 'pt', 'db', 'dbt', 'fn', 'ef', 'more', 'sum', 'q0', 'q1', 'q2', 'q3', 'q4', 'q5', ...nqFive.map(i => 'p' + i)].map(id => [id, {hide: true}])), lz: {hide: false}, lt: {hide: false}, l0: {hide: false}, l1: {hide: false}, l2: {hide: false}, l3: {hide: false}, l4: {hide: false}, lm: {hide: false}, sumB: {tcls: 't-big'}, out: {hide: true}, src: {lines: nqTally, title: 'tally.py', hl: 2}}, ms: 0, wait: 1000},
      {set: {src: {hl: 3}, ...Object.fromEntries([1, 2, 3, 4].map(i => ['l' + i, {text: 'SELECT name FROM authors WHERE id = ?', cls: 'warn', pulse: true}]))}, ms: 0, wait: 700, caption: ['id = ?', 'نضع ? مكان القيمة، فتتطابق الأسطر.']},
      {set: {l2: {y: 102}, l3: {y: 102}, l4: {y: 102}, lm: {hide: true}}, ms: 550, wait: 0},
      {set: {l2: {hide: true}, l3: {hide: true}, l4: {hide: true}, l1: {pulse: true}, c0: {hide: false}, c1: {hide: false, pulse: true}, src: {hl: 5}, out: {hide: false, y: 176, lines: nqTallyOut, title: 'python3 tally.py', hl: 1}}, ms: 0, wait: 600, caption: ['50 × SELECT name …', 'الاستعلام نفسه 50 مرة في طلب واحد.']},
      {set: {lz: {h: 116}, sumB: {hide: true}, bz: {y: 146, h: 196}, bt: {y: 168, text: 'زمن الانتظار'}, q5: {x: 40, y: 206, cls: 'muted'}, ...Object.fromEntries(nqMany.map(i => ['m' + i, {x: 42 + i * 7.2, y: 274, r: 3}]))}, ms: 700, wait: 100},
      {set: {q5: {hide: false, x: 42}, one: {hide: false, y: 211, text: 'رحلة واحدة إلى القاعدة: 2 ميلي ثانية'}, all: {hide: false, text: '51 رحلة متتالية: نحو 109 ميلي ثانية'}}, ms: 0, caption: ['109 ms', 'كل رحلة قصيرة، والمجموع طويل.']}
    ]},
    {title: 'حلان ولكل حل تكلفة', tag: 'السؤالان 5 و6', tagClass: 'ok', learn: 'ما الحلول وما سلبياتها؟', body: '<p>الأول <code>JOIN</code>: استعلام واحد يعيد كل مقال مع اسم كاتبه، وتكلفته أن الاسم يتكرر في الصفوف. الثاني <code>IN</code>: استعلام للقائمة، ثم استعلام واحد يجلب كتّابها كلهم معاً، وتكلفته رحلة ثانية وكود يجمع النتيجتين.</p>', insight: 'العدد ثابت في الحلين مع 5 مقالات ومع 50. مع اسم قصير يكفي <code>JOIN</code>، ومع حقول كبيرة للكاتب، كصورة أو نبذة طويلة، قد يصير تكرارها أثقل من رحلة ثانية.', caption: ['JOIN', 'استعلام واحد يطلب المقال واسم كاتبه.'], frames: [
      {set: {...Object.fromEntries(['lz', 'lt', 'l0', 'l1', 'c0', 'c1', 'one', 'all', 'out', 'q5', ...nqMany.map(i => 'm' + i)].map(id => [id, {hide: true}])), bz: {y: 262, h: 146}, bt: {y: 284, text: 'الاستعلامات التي وصلت إلى القاعدة'}, pz: {hide: false}, pt: {hide: false}, more: {hide: false}, ...nqRows(i => ({hide: false, ...nqRow(i, '?')})), db: {hide: false, y: nqDb.y}, dbt: {hide: false, y: 66}, q0: {x: nqDb.x, y: nqDb.y}, q1: {x: nqDb.x, y: nqDb.y, cls: ''}, q2: {x: nqDb.x, y: nqDb.y}, src: {lines: nqJoin, title: 'JOIN', hl: 2}, t: {x: 190, y: 134, w: 58, text: 'JOIN', cls: ''}}, ms: 0, wait: 350},
      {set: {t: {hide: false}, e: {hide: false, cls: 'flow'}}, ms: 0, wait: 150},
      {set: {t: {x: nqDb.x, y: nqDb.y - 8}}, ms: 450, wait: 0},
      {set: {t: {text: '50 rows', cls: 'teal', w: 70}, db: {pulse: true}, q0: {hide: false}}, ms: 0, wait: 0},
      {set: {t: {x: 190, y: 134}, q0: {x: 42, y: 307}}, ms: 450, wait: 0},
      {set: {...nqRows(i => nqRow(i, nqWho[i], 'ok')), t: {hide: true}, sum: {hide: false, x: 245, y: 312, text: 'JOIN: استعلام واحد'}, ca: {hide: false, text: 'التكلفة: 50 صفاً تكرر 3 أسماء'}}, ms: 0, wait: 900, caption: ['50 rows', 'وصل كل شيء في رحلة واحدة.']},
      {set: {...nqRows(i => nqRow(i, '?')), out: {hide: false, y: 142, lines: nqIn, title: 'IN', hl: 1}, src: {hl: 0}, t: {hide: false, text: 'posts', cls: '', w: 58}}, ms: 0, wait: 150, caption: ['IN (1, 2, 3)', 'القائمة أولاً، ثم كل الكتّاب معاً.']},
      {set: {t: {x: nqDb.x, y: nqDb.y - 8}}, ms: 350, wait: 0},
      {set: {q1: {hide: false}, t: {text: '50 rows', cls: 'teal', w: 70}}, ms: 0, wait: 0},
      {set: {t: {x: 190, y: 134}, q1: {x: 42, y: 361}}, ms: 350, wait: 0},
      {set: {out: {hl: 2}, t: {x: 228, text: 'IN (1, 2, 3)', cls: '', w: 100}}, ms: 0, wait: 200},
      {set: {t: {x: nqDb.x, y: nqDb.y - 8}}, ms: 350, wait: 0},
      {set: {q2: {hide: false}, t: {text: '3 names', cls: 'teal', w: 70}}, ms: 0, wait: 0},
      {set: {t: {x: 190, y: 134}, q2: {x: 62, y: 361}}, ms: 350, wait: 0},
      {set: {...nqRows(i => nqRow(i, nqWho[i], 'ok')), t: {hide: true}, e: mute, out: {hl: 0}, sumB: {hide: false, x: 245, y: 366, text: 'IN: استعلامان'}, cb: {hide: false, text: 'التكلفة: رحلة ثانية، وكود يجمع النتيجتين'}}, ms: 0, caption: ['JOIN = 1, IN = 2', 'عدد ثابت، مهما زادت المقالات.']}
    ]},
    {kind: 'code', title: 'شغّله بنفسك', tag: 'السؤال 7', tagClass: 'code', learn: 'كيف أختبر أن الحل يعمل؟', body: '<p>الملف يستخدم المكتبة القياسية وحدها. يعدّ استعلامات النسختين مع 5 مقالات ومع 50، ثم يتأكد أن <code>page_join</code> تعيد النتيجة نفسها، وأن عدد استعلاماتها لا يتغير بين الحجمين. قارن حجمين دائماً، فحجم واحد لا يكشف النمو.</p>', insight: 'غيّر <code>page_join</code> إلى <code>page_loop</code> مرتين في السطر 47. يتوقف البرنامج عند <code>AssertionError</code>، لأن 6 لا تساوي 51. هكذا يكشف الاختبار المشكلة إن عادت.', language: 'python', file: 'main.py', command: 'python3 main.py', output: 'page_loop posts=5  queries=6\npage_loop posts=50 queries=51\npage_join posts=5  queries=1\npage_join posts=50 queries=1\ntest passed', code: 'import sqlite3\n\nLIST = "SELECT title, author_id FROM posts ORDER BY id"\nJOIN = """SELECT title, name FROM posts\nJOIN authors ON authors.id = author_id\nORDER BY posts.id"""\nTABLES = """CREATE TABLE authors (id INTEGER PRIMARY KEY, name TEXT);\nINSERT INTO authors VALUES (1, \'Lina\'), (2, \'Omar\'), (3, \'Sara\');\nCREATE TABLE posts (id INTEGER PRIMARY KEY, title TEXT,\n  author_id INTEGER);"""\n\ndef open_db(count):\n    db = sqlite3.connect(":memory:")\n    db.executescript(TABLES)\n    rows = [(n, f"Post {n}", n % 3 + 1) for n in range(1, count + 1)]\n    db.executemany("INSERT INTO posts VALUES (?, ?, ?)", rows)\n    return db\n\ndef author_name(db, author_id):\n    sql = "SELECT name FROM authors WHERE id = ?"\n    row = db.execute(sql, (author_id,))\n    return row.fetchone()[0]\n\ndef page_loop(db):\n    rows = []\n    posts = db.execute(LIST).fetchall()\n    for title, author_id in posts:\n        name = author_name(db, author_id)\n        rows.append((title, name))\n    return rows\n\ndef page_join(db):\n    return db.execute(JOIN).fetchall()\n\ndef count_queries(page, count):\n    db, log = open_db(count), []\n    db.set_trace_callback(log.append)\n    page(db)\n    return len(log)\n\nfor page in (page_loop, page_join):\n    for count in (5, 50):\n        queries = count_queries(page, count)\n        print(f"{page.__name__} posts={count:<2} queries={queries}")\n\nassert page_join(open_db(50)) == page_loop(open_db(50))\nassert count_queries(page_join, 5) == count_queries(page_join, 50)\nprint("test passed")'}
  ]
  });
  /* depth:concepts:lab:end */
  /* books:data-systems:lab:begin */
  /* Data systems: a stock store in one file. A write is one append; a read must scan every record until an in-memory index
   points at the newest one; compaction keeps one record per key. Program and numbers copied from real runs (Go 1.27.5):
   the four-record story (offsets 0, 5, 10, 15; 20 bytes) and the 10000-write run (79100 bytes, index[A7] = 78359, 790 bytes after). */
  const dtSet = ['func set(key string, qty any) {', '\tat, _ := db.Seek(0, 2)', '\tfmt.Fprintf(db, "%s,%v\\n", key, qty)', '\tindex[key] = at', '}'];
  const dtScan = ['func scan(key string) (qty string, n int) {', '\tdb.Seek(0, 0)', '\tsc := bufio.NewScanner(db)', '\tfor sc.Scan() {', '\t\tn++', '\t\tk, v, _ := strings.Cut(sc.Text(), ",")', '\t\tif k == key {', '\t\t\tqty = v', '\t\t}', '\t}', '\treturn', '}'];
  const dtLookup = ['func lookup(key string) (string, int) {', '\tdb.Seek(index[key], 0)', '\tsc := bufio.NewScanner(db)', '\tsc.Scan()', '\t_, qty, _ := strings.Cut(sc.Text(), ",")', '\treturn qty, 1', '}'];
  const dtCompact = ['func compact() {', '\told, live := db, map[string]string{}', '\tfor key := range index {', '\t\tlive[key], _ = lookup(key)', '\t}', '\tdb, _ = os.Create("stock.new")', '\tfor key, qty := range live {', '\t\tset(key, qty)', '\t}', '\told.Close()', '\tos.Rename("stock.new", "stock.db")', '}'];
  const dtOut1 = ['10000 writes: 100 keys, 79100 bytes', '  scan   A7 = 901  records read: 10000', '  lookup A7 = 901  records read: 1'];
  const dtOut2 = ['after compaction: 100 keys, 790 bytes', '  scan   A7 = 901  records read: 100', '  lookup A7 = 901  records read: 1'];
  const dtAt = [74, 172, 270, 368];
  const dtRow = 118;
  /* A record leaves the call pill and lands in its slot at the end of the file. */
  const dtRec = text => ({kind: 'box', x: 225, y: 26, w: 88, h: 36, text, shadow: false, hide: true});
  const dtDot = x => ({kind: 'token', x, y: dtRow, r: 8, text: '', cls: 'teal', hide: true});
  L['data-systems'] = std({
  title: 'قاعدة بيانات في ملف واحد',
  items: {
  file: {kind: 'zone', x: 20, y: 52, w: 410, h: 112, title: 'stock.db'},
  fresh: {kind: 'zone', x: 20, y: 262, w: 210, h: 106, title: 'stock.new', hide: true},
  jump: {kind: 'edge', from: 'ix', to: 'hit', hide: true},
  bar: {kind: 'box', x: 225, y: dtRow, w: 392, h: 36, text: '10000 records', sub: '79100 bytes', shadow: false, hide: true},
  hit: {kind: 'box', x: 415, y: dtRow, w: 8, h: 36, shadow: false, cls: 'on', hide: true},
  r1: dtRec('A7,5'), r2: dtRec('B2,9'), r3: dtRec('C4,3'), r4: dtRec('A7,4'),
  small: {kind: 'box', x: 125, y: 324, w: 64, h: 36, text: '100', sub: '790 bytes', shadow: false, cls: 'ok', hide: true},
  ix: {kind: 'box', x: 340, y: 320, w: 168, h: 66, title: 'index · في الذاكرة', text: 'A7 → 78359\n+ 99 keys', shadow: false, hide: true},
  op: {kind: 'token', x: 225, y: 26, w: 136, r: 13, text: 'set("A7", 5)'},
  rd: {kind: 'token', x: dtAt[0], y: 186, w: 52, r: 11, text: 'read', cls: 'teal', hide: true},
  c1: dtDot(90), c2: dtDot(250), c3: dtDot(415),
  st: {kind: 'text', x: 225, y: 192, text: 'الملف فارغ', tcls: 't-small t-muted'},
  cnt: {kind: 'text', x: 225, y: 224, text: 'records read: 0', tcls: 't-big t-mono', hide: true},
  sum: {kind: 'text', x: 225, y: 402, text: '', tcls: 't-big'},
  src: src(dtSet, 'main.go · set', 20),
  out: {kind: 'code', x: 452, y: 300, w: 292, lines: dtOut1, title: 'go run main.go', hl: 0, hide: true}
  },
  mobileHide: ['src', 'out'],
  steps: [
  {title: 'الكتابة إلحاق بآخر الملف', learn: 'القيد سطر يُلحق', body: '<p>متجر يحفظ مخزونه في ملف واحد اسمه <code>stock.db</code>. الاستدعاء <code>set("A7", 5)</code> يسجّل أن في المخزن 5 قطع من المنتج A7. تذهب الدالة إلى آخر الملف وتلحق به قيداً واحداً، أي سطراً فيه المفتاح ثم القيمة.</p>', insight: 'الإلحاق أرخص كتابة يعرفها القرص: لا بحث عن موضع، ولا لمس لما كُتب من قبل.', caption: ['set("A7", 5)', 'قيد واحد يُلحق بآخر الملف.'], frames: [
    {set: {op: {pulse: true}, src: {hl: 1}}, ms: 0, wait: 500},
    {set: {r1: {hide: false}, src: {hl: 2}}, ms: 0, wait: 200},
    {set: {r1: {x: dtAt[0], y: dtRow}, src: {hl: 3}}, ms: 700, wait: 100},
    {set: {r1: {sub: 'offset 0', cls: 'on', pulse: true}, st: {text: 'قيد واحد · 5 بايت'}, src: {hl: 4}}, ms: 0}
  ]},
  {title: 'التعديل قيد جديد أيضاً', tag: 'حركة', learn: 'القيد القديم يبقى', body: '<p>نسجّل مخزون منتجين آخرين، ثم تُباع قطعة من A7 فنستدعي <code>set("A7", 4)</code>. لا تعود الدالة إلى القيد القديم لتعدّله، بل تلحق قيداً جديداً. صار في الملف 4 قيود لثلاثة مفاتيح، والصحيح لكل مفتاح هو أحدث قيوده.</p>', insight: 'القيد <code>A7,5</code> لم يعد صحيحاً، لكنه ما زال يشغل 5 بايتات من الملف. كل بيع يضيف قيداً، ولا شيء يُحذف.', caption: ['set("B2", 9)', 'كل كتابة تذهب إلى آخر الملف.'], frames: [
    {set: {op: {text: 'set("B2", 9)'}, r1: {cls: ''}, r2: {hide: false}, src: {hl: 3}}, ms: 0, wait: 200},
    {set: {r2: {x: dtAt[1], y: dtRow}}, ms: 500, wait: 0},
    {set: {r2: {sub: 'offset 5'}, op: {text: 'set("C4", 3)'}, r3: {hide: false}}, ms: 0, wait: 200},
    {set: {r3: {x: dtAt[2], y: dtRow}}, ms: 500, wait: 0},
    {set: {r3: {sub: 'offset 10'}, st: {text: '3 قيود · 15 بايت'}, op: {text: 'set("A7", 4)', pulse: true}, r1: {cls: 'on', pulse: true}}, ms: 0, wait: 800, caption: ['set("A7", 4)', 'بيعت قطعة من A7. هل يُعدَّل القيد القديم؟']},
    {set: {r4: {hide: false}}, ms: 0, wait: 150},
    {set: {r4: {x: dtAt[3], y: dtRow}}, ms: 600, wait: 100},
    {set: {r4: {sub: 'offset 15', cls: 'on', pulse: true}, r1: {cls: '', dim: true}, st: {text: '4 قيود لثلاثة مفاتيح · 20 بايت'}, src: {hl: 4}}, ms: 0, caption: ['4 قيود', 'القديم باقٍ في مكانه، والأحدث في آخر الملف.']}
  ]},
  {title: 'القراءة تمر على كل القيود', tag: 'تحذير', tagClass: 'warn', learn: 'ثمن القراءة يكبر مع الملف', body: '<p>الدالة <code>scan("A7")</code> تبحث عن المخزون الحالي. تجد <code>A7,5</code> في أول الملف، لكنها لا تتوقف عنده: قد يتبعه قيد أحدث، فتكمل إلى آخر الملف وتُبقي آخر ما وجدته. بعد 10000 كتابة لمئة منتج يبلغ الملف 79100 بايت، وقراءة واحدة تمر على 10000 قيد.</p>', insight: 'الكتابة بقيت إلحاقاً واحداً مهما كبر الملف. القراءة هي التي تدفع ثمن كل ما كُتب قبلها.', caption: ['scan("A7")', 'القراءة تبدأ من أول الملف.'], frames: [
    {set: {op: {text: 'scan("A7")', cls: 'teal'}, r4: {cls: ''}, src: {lines: dtScan, title: 'main.go · scan', hl: 2}, rd: {hide: false}, cnt: {hide: false}, st: {y: 250}}, ms: 0, wait: 300},
    {set: {r1: {dim: false, cls: 'warn'}, cnt: {text: 'A7 = 5 · records read: 1'}, src: {hl: 8}}, ms: 0, wait: 450},
    {set: {rd: {x: dtAt[1]}, cnt: {text: 'A7 = 5 · records read: 2'}, src: {hl: 6}}, ms: 300, wait: 100},
    {set: {rd: {x: dtAt[2]}, cnt: {text: 'A7 = 5 · records read: 3'}}, ms: 300, wait: 100},
    {set: {rd: {x: dtAt[3]}}, ms: 300, wait: 0},
    {set: {r4: {cls: 'ok', pulse: true}, r1: {cls: '', dim: true}, cnt: {text: 'A7 = 4 · records read: 4'}, src: {hl: 8}}, ms: 0, wait: 700, caption: ['records read: 4', 'الأحدث في آخر الملف، فلا بد من قراءة الكل.']},
    {set: {...Object.fromEntries(['r1', 'r2', 'r3', 'r4'].map(id => [id, {hide: true, dim: false}])), bar: {hide: false, pulse: true}, rd: {x: 44}, st: {text: 'بعد 10000 كتابة لمئة منتج'}, cnt: {text: 'records read: 0'}, src: {hl: 4}}, ms: 0, wait: 500},
    {set: {rd: {x: 225}}, ms: 500, wait: 0},
    {set: {cnt: {text: 'records read: 5000'}, rd: {x: 398}}, ms: 500, wait: 0},
    {set: {cnt: {text: 'A7 = 901 · records read: 10000'}, bar: {cls: 'warn'}, out: {hide: false, hl: 2}, src: {hl: 11}, sum: {text: 'الكتابة: إلحاق واحد. القراءة: 10000 قيد'}}, ms: 0, caption: ['records read: 10000', 'قراءة واحدة مرّت على كل ما كُتب.']}
  ]},
  {title: 'فهرس يقفز إلى القيد', tag: 'نتيجة', tagClass: 'ok', learn: 'فهرس hash في الذاكرة', body: '<p>نضيف جدولاً صغيراً في الذاكرة اسمه <code>index</code>: لكل مفتاح موضع أحدث قيوده في الملف، محسوباً بالبايت من أوله. الدالة <code>set</code> تحدّثه مع كل كتابة. والدالة <code>lookup</code> تقفز إلى ذلك الموضع وتقرأ قيداً واحداً: أحدث قيد لـ A7 يبدأ عند البايت 78359، ولا حاجة إلى قراءة ما قبله.</p>', insight: 'الثمن ذاكرة: مدخل في الفهرس لكل مفتاح. والفهرس يزول عند إيقاف البرنامج، فيُعاد بناؤه بقراءة الملف مرة واحدة عند التشغيل.', caption: ['index[key] = at', 'كل كتابة تسجّل موضع قيدها في الفهرس.'], frames: [
    {set: {op: {text: 'set(key, qty)', cls: ''}, rd: {hide: true}, cnt: {hide: true}, st: {hide: true}, bar: {cls: ''}, out: {hide: true}, sum: {text: ''}, src: {lines: dtSet, title: 'main.go · set', hl: 4}, ix: {hide: false, pulse: true}}, ms: 0, wait: 900},
    {set: {op: {text: 'lookup("A7")', cls: 'teal', pulse: true}, src: {lines: dtLookup, title: 'main.go · lookup', hl: 2}}, ms: 0, wait: 500, caption: ['lookup("A7")', 'الفهرس يعرف أين يبدأ أحدث قيد.']},
    {set: {jump: {hide: false}, hit: {hide: false, pulse: true}, ix: {cls: 'on'}}, ms: 0, wait: 700},
    {set: {cnt: {hide: false, x: 190, text: 'A7 = 901 · records read: 1'}, src: {hl: 4}, bar: {dim: true}, hit: {cls: 'ok'}}, ms: 0, wait: 400},
    {set: {out: {hide: false, hl: 3}, sum: {text: 'القراءة: قفزة واحدة وقيد واحد'}}, ms: 0, caption: ['records read: 1', 'قفزة واحدة إلى أحدث قيد.']}
  ]},
  {title: 'الرصّ يُبقي الأحدث فقط', tag: 'حركة', learn: 'الرصّ compaction', body: '<p>ما زال الملف يحمل 10000 قيد، والحيّ منها 100. الدالة <code>compact</code> تنسخ أحدث قيد لكل مفتاح إلى ملف جديد، ثم تضعه مكان القديم بإعادة التسمية. نزل الملف من 79100 بايت إلى 790، وصار الفهرس يشير إلى مواضع الملف الجديد.</p>', insight: 'بعد الرصّ تمر <code>scan</code> على 100 قيد بدل 10000. لكن الملف يعود إلى النمو مع كل كتابة، ولذلك تكرر المحركات الحقيقية الرصّ في الخلفية.', caption: ['compact()', 'ننسخ الأحدث فقط إلى ملف جديد.'], frames: [
    {set: {op: {text: 'compact()', cls: ''}, cnt: {hide: true}, out: {hide: true}, sum: {text: ''}, jump: {hide: true}, hit: {hide: true}, ix: {cls: '', dim: true}, bar: {dim: false}, st: {hide: false, text: '10000 قيد، والحيّ منها 100', x: 225, y: 196}, src: {lines: dtCompact, title: 'main.go · compact', hl: 3}, fresh: {hide: false}}, ms: 0, wait: 500},
    {set: {c1: {hide: false}, c2: {hide: false}, c3: {hide: false}, src: {hl: 4}}, ms: 0, wait: 250},
    {set: {c1: {x: 105, y: 324}, c2: {x: 125, y: 324}, c3: {x: 145, y: 324}, src: {hl: 8}}, ms: 700, wait: 0},
    {set: {c1: {hide: true}, c2: {hide: true}, c3: {hide: true}, small: {hide: false, pulse: true}}, ms: 0, wait: 700, caption: ['stock.new', 'أحدث قيد لكل مفتاح: 100 قيد في 790 بايت.']},
    {set: {bar: {hide: true}, src: {hl: 11}}, ms: 0, wait: 350},
    {set: {small: {x: 64, y: dtRow}, fresh: {hide: true}}, ms: 700, wait: 100},
    {set: {ix: {dim: false, text: 'A7 → موضع جديد\n+ 99 keys', pulse: true}, jump: {hide: false, to: 'small'}, st: {text: '100 قيد: واحد لكل مفتاح', x: 270, y: dtRow + 5}, out: {hide: false, lines: dtOut2, hl: 1}, sum: {text: 'من 79100 بايت إلى 790'}}, ms: 0, caption: ['790 bytes', 'الملف الجديد أخذ اسم القديم، والفهرس يشير إليه.']}
  ]},
  {kind: 'code', title: 'شغّله بنفسك', tag: 'كود', tagClass: 'code', learn: 'البرنامج كاملاً وناتجه', body: '<p>ملف واحد يستخدم المكتبة القياسية وحدها. يكتب 10000 قيد لمئة منتج، ثم يقرأ مخزون A7 بالطريقتين ويطبع عدد القيود التي قرأتها كل طريقة، ثم يرصّ الملف ويعيد القياس. أهملنا فحص الأخطاء ليبقى البرنامج قصيراً، ومحرك حقيقي لا يهمل خطأ كتابة واحداً.</p>', insight: 'اجعل الثابت <code>writes</code> يساوي 100000 وشغّله من جديد: تطبع <code>scan</code> الرقم 100000، ويبقى رقم <code>lookup</code> واحداً.', language: 'go', file: 'main.go', command: 'go run main.go', output: '10000 writes: 100 keys, 79100 bytes\n  scan   A7 = 901  records read: 10000\n  lookup A7 = 901  records read: 1\nafter compaction: 100 keys, 790 bytes\n  scan   A7 = 901  records read: 100\n  lookup A7 = 901  records read: 1', code: 'package main\n\nimport (\n\t"bufio"\n\t"fmt"\n\t"os"\n\t"strings"\n)\n\nconst writes = 10000\n\n// db is the whole database: one file.\n// index maps a key to the offset of its newest record.\nvar (\n\tdb    *os.File\n\tindex = map[string]int64{}\n)\n\n// set appends one record. Nothing is overwritten.\nfunc set(key string, qty any) {\n\tat, _ := db.Seek(0, 2) // the end of the file\n\tfmt.Fprintf(db, "%s,%v\\n", key, qty)\n\tindex[key] = at\n}\n\n// scan reads every record, because a newer one may follow.\nfunc scan(key string) (qty string, n int) {\n\tdb.Seek(0, 0)\n\tsc := bufio.NewScanner(db)\n\tfor sc.Scan() {\n\t\tn++\n\t\tk, v, _ := strings.Cut(sc.Text(), ",")\n\t\tif k == key {\n\t\t\tqty = v\n\t\t}\n\t}\n\treturn\n}\n\n// lookup jumps to the newest record and reads that one record.\nfunc lookup(key string) (string, int) {\n\tdb.Seek(index[key], 0)\n\tsc := bufio.NewScanner(db)\n\tsc.Scan()\n\t_, qty, _ := strings.Cut(sc.Text(), ",")\n\treturn qty, 1\n}\n\n// compact copies the newest record of each key to a new file.\nfunc compact() {\n\told, live := db, map[string]string{}\n\tfor key := range index {\n\t\tlive[key], _ = lookup(key)\n\t}\n\tdb, _ = os.Create("stock.new")\n\tfor key, qty := range live {\n\t\tset(key, qty) // the index now points into the new file\n\t}\n\told.Close()\n\tos.Rename("stock.new", "stock.db")\n}\n\nfunc report(when string) {\n\tst, _ := db.Stat()\n\tfmt.Println(when+":", len(index), "keys,", st.Size(), "bytes")\n\tqty, n := scan("A7")\n\tfmt.Println("  scan   A7 =", qty, " records read:", n)\n\tqty, n = lookup("A7")\n\tfmt.Println("  lookup A7 =", qty, " records read:", n)\n}\n\nfunc main() {\n\tdb, _ = os.Create("stock.db")\n\t// 100 products, and each sells one piece in every round\n\tfor i := range writes {\n\t\tset(fmt.Sprintf("A%d", i%100), 1000-i/100)\n\t}\n\treport(fmt.Sprint(writes, " writes"))\n\tcompact()\n\treport("after compaction")\n}'}
  ]
  });
  /* books:data-systems:lab:end */
  /* books:domain-driven-design:lab:begin */
  /* Domain-driven design: one Product type serves the catalog and shipping until a shipping rule breaks a catalog screen.
   The fix is one model per context, with only the SKU shared. Program and output copied from a real run (Go 1.27.5). */
  const dmnType = ['type Product struct {', '\tSKU, Name   string', '\tPriceCents  int', '\tWeightGrams int', '}'];
  const dmnVal = ['func (p Product) Validate() error {', '\tif p.Name == "" {', '\t\treturn errName', '\t}', '\t// Shipping asked for this rule.', '\tif p.WeightGrams <= 0 {', '\t\treturn errWeight', '\t}', '\treturn nil', '}'];
  const dmnTwo = ['type CatalogProduct struct {', '\tSKU, Name  string', '\tPriceCents int', '}', '', 'type ShippingItem struct {', '\tSKU         string', '\tWeightGrams int', '}'];
  const dmnOut1 = ['one Product for everyone:', '  catalog saves draft: weight is required'];
  const dmnOut2 = ['one Product for everyone:', '  catalog saves draft: weight is required', 'CatalogProduct and ShippingItem:', '  catalog saves draft: <nil>', '  shipping packs it:   weight is required', '  shipping, 900 g:     <nil>'];
  /* The two halves start where Product stood and slide into their own context. */
  const dmnHalf = (title, text) => ({kind: 'box', x: 225, y: 200, w: 156, h: 66, title, text, shadow: false, hide: true});
  const dmnSay = x => ({kind: 'token', x, y: 338, w: 172, r: 13, text: '', hide: true});
  L['domain-driven-design'] = std({
  title: 'كلمة واحدة ونموذجان',
  items: {
  cat: {kind: 'zone', x: 20, y: 44, w: 195, h: 268, title: 'الكتالوج · سارة'},
  shp: {kind: 'zone', x: 235, y: 44, w: 195, h: 268, title: 'الشحن · هدى'},
  e1: {kind: 'edge', from: 'sv', to: 'prod', hide: true},
  e2: {kind: 'edge', from: 'pk', to: 'prod', hide: true},
  link: {kind: 'edge', from: 'cp', to: 'si', cls: 'muted', arrow: false, label: 'SKU', hide: true},
  prod: {kind: 'box', x: 225, y: 200, w: 196, h: 84, title: 'Product', text: 'SKU · Name\nPriceCents\nWeightGrams', shadow: false},
  cp: dmnHalf('CatalogProduct', 'SKU · Name\nPriceCents'),
  si: dmnHalf('ShippingItem', 'SKU\nWeightGrams'),
  hack: {kind: 'box', x: 225, y: 284, w: 196, h: 30, text: 'if caller == "catalog"', size: 'small', shadow: false, cls: 'warn', hide: true},
  sv: {kind: 'token', x: 117, y: 100, w: 150, r: 13, text: 'save draft lamp-1'},
  pk: {kind: 'token', x: 333, y: 100, w: 150, r: 13, text: 'read WeightGrams', cls: 'teal'},
  rule: {kind: 'token', x: 333, y: 150, w: 104, r: 12, text: 'weight > 0', cls: 'teal', hide: true},
  rc: dmnSay(117), rs: dmnSay(333),
  sum: {kind: 'text', x: 225, y: 392, text: '', tcls: 't-big'},
  src: src(dmnType, 'main.go · Product', 20),
  out: {kind: 'code', x: 452, y: 250, w: 292, lines: dmnOut1, title: 'go run main.go', hl: 0, hide: true}
  },
  mobileHide: ['src', 'out'],
  steps: [
  {title: 'نوع واحد يخدم الجميع', learn: 'نموذج مشترك بين قسمين', body: '<p>متجر القرطاسية «قرطاس» فيه نوع واحد اسمه <code>Product</code> يستخدمه كل الأقسام. سارة في الكتالوج تحفظ به مسودة مصباح مكتب: اسم وسعر. وهدى في الشحن تقرأ منه الوزن لتسعّر الطرد.</p>', insight: 'كل قسم يستخدم حقولاً غير التي يستخدمها الآخر، ولا يجمعهما إلا رمز المنتج <code>SKU</code>.', caption: ['Product', 'نوع واحد، وكل قسم يأخذ منه ما يعنيه.'], frames: [
    {set: {sv: {pulse: true}, src: {hl: 2}}, ms: 0, wait: 500},
    {set: {e1: {hide: false, cls: 'flow'}, src: {hl: 3}}, ms: 0, wait: 700},
    {set: {pk: {pulse: true}, e2: {hide: false, cls: 'flow teal'}, src: {hl: 4}}, ms: 0, wait: 700},
    {set: {prod: {cls: 'on', pulse: true}, sum: {text: 'كلمة واحدة: «المنتج»'}}, ms: 0}
  ]},
  {title: 'قاعدة جديدة من الشحن', tag: 'حركة', learn: 'قاعدة قسم تدخل النموذج المشترك', body: '<p>تقول هدى: «طرد بلا وزن لا يُسعَّر». فيضيف المبرمج شرطاً إلى <code>Product.Validate</code>: الوزن مطلوب. القاعدة صحيحة في الشحن، لكنها كُتبت في نوع يستخدمه الجميع، فصارت تسري على كل من يحفظ منتجاً.</p>', caption: ['weight > 0', 'قاعدة الشحن صارت داخل النموذج المشترك.'], frames: [
    {set: {e1: {cls: 'muted'}, e2: {cls: 'muted'}, prod: {cls: ''}, sum: {text: ''}, pk: {text: 'no weight, no parcel', pulse: true}, src: {lines: dmnVal, title: 'main.go · Validate', hl: 0}}, ms: 0, wait: 600},
    {set: {rule: {hide: false, pulse: true}}, ms: 0, wait: 500},
    {set: {rule: {x: 225, y: 246}, src: {hl: 6}}, ms: 700, wait: 100},
    {set: {prod: {cls: 'teal', pulse: true}, src: {hl: 7}, sum: {text: 'قاعدة قسم واحد في نوع الجميع'}}, ms: 0}
  ]},
  {title: 'مسودة سارة تُرفض', tag: 'تحذير', tagClass: 'warn', learn: 'قاعدة قسم تعطّل قسماً آخر', body: '<p>تحفظ سارة مسودة «Desk lamp»، ولم يزن المصباح أحد بعد. يرد <code>Validate</code> بالخطأ <code>weight is required</code>، وشاشة الكتالوج لا شأن لها بالوزن. أسرع ترقيع أن تكتب <code>if caller == "catalog"</code> داخل الدالة لتستثني الكتالوج.</p>', insight: 'بهذا الترقيع يبدأ النموذج يعرف من يستدعيه. بعد استثناءات قليلة تجتمع قواعد كل الأقسام في دالة واحدة، ويخاف كل قسم أن يغيّرها.', caption: ['weight is required', 'قاعدة للشحن عطّلت شاشة في الكتالوج.'], frames: [
    {set: {prod: {cls: ''}, sum: {text: ''}, pk: {text: 'read WeightGrams', dim: true}, e2: {dim: true}, sv: {pulse: true}, e1: {cls: 'flow'}, src: {hl: 6}}, ms: 0, wait: 800},
    {set: {e1: {cls: 'bad'}, prod: {cls: 'bad', pulse: true}, rule: {pulse: true}, rc: {hide: false, text: 'weight is required', cls: 'bad'}, src: {hl: 7}, out: {hide: false, hl: 2}}, ms: 0, wait: 1100},
    {set: {hack: {hide: false, pulse: true}, sum: {text: 'النموذج يسأل: من يستدعيني؟'}}, ms: 0, caption: ['if caller == "catalog"', 'ترقيع يجعل النموذج يعرف من يستدعيه.']}
  ]},
  {title: 'نموذج لكل سياق', tag: 'حركة', learn: 'السياق المحدود bounded context', body: '<p>الحل ليس دالة <code>Validate</code> أذكى. كلمة «المنتج» تعني شيئين: في الكتالوج اسم وسعر، وفي الشحن وزن. نكتب نوعاً لكل معنى، ولكل نوع قواعده. كل قسم هنا سياق محدود bounded context: حدّ تحمل الكلمة داخله معنى واحداً.</p>', insight: 'النوعان لا يتشاركان إلا <code>SKU</code>، وبه يعرف الشحن أي منتج في الكتالوج يقابل ما في يده.', caption: ['SKU', 'لا يعبر الحد بين السياقين إلا رمز المنتج.'], frames: [
    {set: {hack: {hide: true}, rc: {hide: true}, e1: {hide: true}, e2: {hide: true, dim: false}, out: {hide: true}, sum: {text: ''}, pk: {dim: false}, prod: {cls: '', pulse: true}, src: {hl: 0}}, ms: 0, wait: 700},
    {set: {prod: {hide: true, dim: false}, cp: {hide: false}, si: {hide: false}, src: {lines: dmnTwo, title: 'main.go · two models', hl: 1}}, ms: 0, wait: 150},
    {set: {cp: {x: 117}, si: {x: 333}, rule: {x: 333, y: 237}}, ms: 800, wait: 200},
    {set: {cp: {cls: 'on'}, si: {cls: 'teal'}, src: {hl: 6}}, ms: 0, wait: 600},
    {set: {link: {hide: false}, sum: {text: 'كلمة واحدة، ومعنيان، ونوعان'}}, ms: 0}
  ]},
  {title: 'القاعدة في مكانها', tag: 'نتيجة', tagClass: 'ok', learn: 'القاعدة تعمل حيث يُتصرَّف بها', body: '<p>تحفظ سارة المسودة نفسها فتنجح: <code>&lt;nil&gt;</code> في Go تعني أن لا خطأ. وقاعدة الوزن لم تُحذف، بل تعمل الآن في الشحن عند تجهيز الطرد، حيث تستطيع هدى أن تزن المصباح. بعد وزنه، 900 غرام، يمر الطرد.</p>', insight: 'القاعدة نفسها كانت خطأ في سياق وصواباً في سياق آخر. لهذا كان الإصلاح نموذجين لا شرطاً إضافياً.', caption: ['Validate', 'الحفظ نفسه والتجهيز نفسه، وكل منهما في سياقه.'], frames: [
    {set: {sum: {text: ''}, cp: {cls: ''}, si: {cls: ''}, sv: {pulse: true}, e1: {hide: false, to: [117, 143], cls: 'flow'}, src: {hl: 0}}, ms: 0, wait: 700},
    {set: {cp: {cls: 'ok', pulse: true}, rc: {hide: false, text: '<nil>', cls: 'ok'}, out: {hide: false, lines: dmnOut2, hl: 4}}, ms: 0, wait: 900, caption: ['catalog saves draft: <nil>', 'المسودة تُحفظ: الكتالوج لا يسأل عن الوزن.']},
    {set: {pk: {text: 'pack lamp-1', pulse: true}, e2: {hide: false, to: [333, 143], cls: 'flow teal'}}, ms: 0, wait: 700},
    {set: {e2: {cls: 'bad'}, si: {cls: 'warn', pulse: true}, rule: {pulse: true}, rs: {hide: false, text: 'weight is required', cls: 'bad'}, out: {hl: 5}}, ms: 0, wait: 1200, caption: ['weight is required', 'الخطأ نفسه، ويظهر الآن عند من يملك حله.']},
    {set: {si: {text: 'lamp-1\n900 g', cls: 'ok', pulse: true}, e2: {cls: 'flow teal'}, rs: {text: '<nil>', cls: 'ok'}, out: {hl: 6}, sum: {text: 'خطأ في سياق، وصواب في سياق'}}, ms: 0, caption: ['shipping, 900 g: <nil>', 'بعد الوزن يمر الطرد، والكتالوج لم يتأثر.']}
  ]},
  {kind: 'code', title: 'شغّله بنفسك', tag: 'كود', tagClass: 'code', learn: 'البرنامج كاملاً وناتجه', body: '<p>ملف واحد يستخدم المكتبة القياسية وحدها. فيه النموذج المشترك <code>Product</code> ثم النموذجان، ويطبع نتيجة <code>Validate</code> في الحالات الأربع التي رأيتها.</p>', insight: 'أضف إلى <code>ShippingItem.Validate</code> شرطاً يرفض ما زاد وزنه على 30000 غرام، ثم جرّب مكتباً وزنه 28000. لم تلمس الكتالوج في شيء.', language: 'go', file: 'main.go', command: 'go run main.go', output: "one Product for everyone:\n  catalog saves draft: weight is required\nCatalogProduct and ShippingItem:\n  catalog saves draft: <nil>\n  shipping packs it:   weight is required\n  shipping, 900 g:     <nil>", code: "package main\n\nimport (\n\t\"errors\"\n\t\"fmt\"\n)\n\nvar (\n\terrName   = errors.New(\"name is required\")\n\terrWeight = errors.New(\"weight is required\")\n)\n\n// Before: one Product for the whole company.\ntype Product struct {\n\tSKU, Name   string\n\tPriceCents  int\n\tWeightGrams int\n}\n\nfunc (p Product) Validate() error {\n\tif p.Name == \"\" {\n\t\treturn errName\n\t}\n\t// Shipping asked for this rule.\n\tif p.WeightGrams <= 0 {\n\t\treturn errWeight\n\t}\n\treturn nil\n}\n\n// After: one model per context. Only the SKU is shared.\ntype CatalogProduct struct {\n\tSKU, Name  string\n\tPriceCents int\n}\n\nfunc (p CatalogProduct) Validate() error {\n\tif p.Name == \"\" {\n\t\treturn errName\n\t}\n\treturn nil\n}\n\ntype ShippingItem struct {\n\tSKU         string\n\tWeightGrams int\n}\n\nfunc (i ShippingItem) Validate() error {\n\tif i.WeightGrams <= 0 {\n\t\treturn errWeight\n\t}\n\treturn nil\n}\n\nfunc main() {\n\t// Sara saves a draft. Nobody has weighed the lamp yet.\n\tlamp := Product{SKU: \"lamp-1\", Name: \"Desk lamp\"}\n\tfmt.Println(\"one Product for everyone:\")\n\tfmt.Println(\"  catalog saves draft:\", lamp.Validate())\n\n\tdraft := CatalogProduct{\"lamp-1\", \"Desk lamp\", 2500}\n\titem := ShippingItem{SKU: \"lamp-1\"}\n\tfmt.Println(\"CatalogProduct and ShippingItem:\")\n\tfmt.Println(\"  catalog saves draft:\", draft.Validate())\n\tfmt.Println(\"  shipping packs it:  \", item.Validate())\n\titem.WeightGrams = 900\n\tfmt.Println(\"  shipping, 900 g:    \", item.Validate())\n}"}
  ]
  });
  /* books:domain-driven-design:lab:end */
  /* books:software-architecture:lab:begin */
  /* Software architecture: the drawing on the wall has three import arrows; a shortcut adds a fourth, domain -> store, that no
   drawing shows. A rule checked against the parsed imports finds it, and an interface turns the arrow around.
   Program, its output and the compiler message copied from real runs (Go 1.27.5). */
  const sarParcel = ['// domain/parcel.go', 'package domain', '', '// imports nothing of ours', 'type Parcel struct {', '\tID     string', '\tCity   string', '\tWeight int // kg', '}'];
  const sarCount = ['// domain/count.go', 'package domain', '', 'import "demo/store"', '', 'func CountToday() (int, error) {', '\treturn store.CountParcels()', '}'];
  const sarStore = ['// store/db.go, weeks later', 'package store', '', 'func CountParcels(', '\tctx context.Context,', '\tday time.Time,', ') (int, error) {'];
  const sarRules = ['// main.go: the rule table', 'type rule struct{ from, to string }', '', 'var rules = []rule{', '\t{"domain", "store"},', '\t{"domain", "httpapi"},', '}'];
  const sarFixed = ['// domain/count.go', 'package domain', '', 'type ParcelCounter interface {', '\tCountToday() (int, error)', '}', '', '// store implements it, app wires it'];
  const sarOut1 = ['drifted:','  app -> domain','  app -> store','  domain -> store','  httpapi -> app','  FAIL domain/count.go imports demo/store','       rule: domain must not import store'];
  const sarOut2 = ['fixed:','  app -> domain','  app -> store','  httpapi -> app','  store -> domain','  ok: 2 rules, 0 violations'];
  const sarBox = (x, y, text) => ({kind: 'box', x, y, w: 112, h: 48, text, shadow: false});
  L['software-architecture'] = std({
  title: 'سهم لا يظهر في الرسم',
  items: {
  wall: {kind: 'text', x: 100, y: 66, text: 'في الرسم: 3 أسهم', tcls: 't-muted'},
  real: {kind: 'text', x: 100, y: 92, text: 'في الكود: 3 أسهم', tcls: 't-muted'},
  e1: {kind: 'edge', from: 'api', to: 'app'},
  e2: {kind: 'edge', from: 'app', to: 'dom'},
  e3: {kind: 'edge', from: 'app', to: 'st'},
  drift: {kind: 'edge', from: 'dom', to: 'st', cls: 'muted', hide: true},
  impl: {kind: 'edge', from: 'st', to: 'dom', cls: 'flow teal', hide: true},
  api: sarBox(80, 160, 'httpapi'), app: sarBox(225, 160, 'app'), dom: sarBox(370, 160, 'domain'),
  st: sarBox(298, 300, 'store'),
  ce: {kind: 'text', x: 370, y: 116, text: 'Ce = 0', tcls: 't-mono'},
  rule: {kind: 'token', x: 108, y: 262, w: 170, r: 13, text: 'deny domain -> store', hide: true},
  res: {kind: 'token', x: 108, y: 312, w: 190, r: 13, text: '', hide: true},
  sum: {kind: 'text', x: 225, y: 392, text: '', tcls: 't-big'},
  src: src(sarParcel, 'domain/parcel.go', 20),
  out: {kind: 'code', x: 452, y: 216, w: 292, lines: sarOut1, title: 'go run main.go', hl: 0, hide: true}
  },
  mobileHide: ['src', 'out'],
  steps: [
  {title: 'الرسم على الحائط', learn: 'السهم بين حزمتين هو استيراد', body: '<p>«واصل» شركة توصيل طرود، ونظامها أربع حزم Go. رسمت لينا المعمارية على الحائط، وكل سهم فيه يعني <code>import</code>: <code>httpapi</code> تستورد <code>app</code>، و<code>app</code> تستورد <code>domain</code> و<code>store</code>. أما <code>domain</code>، وفيها قواعد العمل، فلا تستورد أياً من حزم النظام.</p>', insight: 'الرقم <code>Ce</code> هو الاقتران الصادر efferent coupling: عدد حزم النظام التي تستوردها الحزمة. هو عند <code>domain</code> صفر، فلا يكسرها تغيير في غيرها.', caption: ['import', 'ثلاثة أسهم، وحزمة القواعد لا تعتمد على أحد.'], frames: [
    {set: {api: {pulse: true}, e1: {cls: 'flow'}}, ms: 0, wait: 600},
    {set: {app: {pulse: true}, e2: {cls: 'flow'}}, ms: 0, wait: 600},
    {set: {e3: {cls: 'flow'}, st: {pulse: true}}, ms: 0, wait: 700},
    {set: {dom: {cls: 'on', pulse: true}, src: {hl: 4}, sum: {text: 'domain لا تستورد شيئاً من النظام'}}, ms: 0}
  ]},
  {title: 'اختصار قبل الموعد', tag: 'حركة', learn: 'سهم جديد في الكود وحده', body: '<p>يحتاج عمر عدد طرود اليوم في قاعدة داخل <code>domain</code>، والتسليم غداً. الدالة جاهزة في <code>store</code>، فيضيف سطراً واحداً إلى <code>domain/count.go</code>: <code>import "demo/store"</code>. البناء ينجح والاختبارات خضراء، والرسم على الحائط لم يلمسه أحد.</p>', insight: 'لا شيء ينبّه إلى ما حدث. الرسم يتغير حين يتذكره أحد، والكود يتغير كل يوم.', caption: ['import "demo/store"', 'سطر واحد أضاف سهماً لا يراه الرسم.'], frames: [
    {set: {e1: {cls: ''}, e2: {cls: ''}, e3: {cls: ''}, dom: {cls: ''}, sum: {text: ''}, src: {lines: sarCount, title: 'domain/count.go', hl: 0}}, ms: 0, wait: 600},
    {set: {dom: {pulse: true}, src: {hl: 4}}, ms: 0, wait: 700},
    {set: {drift: {hide: false}, real: {text: 'في الكود: 4 أسهم', tcls: 't-accent'}}, ms: 0, wait: 800},
    {set: {ce: {text: 'Ce = 1'}, src: {hl: 7}, sum: {text: 'الرسم يقول 3، والكود يقول 4'}}, ms: 0}
  ]},
  {title: 'تعديل بعيد يكسر القواعد', tag: 'تحذير', tagClass: 'warn', learn: 'الرسم والكود يختلفان', body: '<p>بعد أسابيع تغيّر سارة توقيع <code>store.CountParcels</code> ليأخذ السياق واليوم. بحسب الرسم لا يمس هذا التعديل إلا <code>app</code>. لكن البناء يفشل في <code>domain</code>، والمترجم يقول: <code>not enough arguments in call to store.CountParcels</code>. وتبيّن معه أن كل اختبار يمر بالدالة <code>CountToday</code> يحتاج قاعدة بيانات، لأنه يستدعي <code>store</code>.</p>', insight: 'حين يختلف الرسم والكود فالكود هو الصادق. قرار يُتخذ بالنظر إلى رسم قديم يُبنى على معلومة خاطئة.', caption: ['go build ./...', 'تعديل في store كسر domain، والرسم لا يفسّر السبب.'], frames: [
    {set: {sum: {text: ''}, st: {cls: 'warn', pulse: true}, src: {lines: sarStore, title: 'store/db.go', hl: 4}}, ms: 0, wait: 900},
    {set: {drift: {cls: 'bad'}, src: {hl: 5}}, ms: 0, wait: 700},
    {set: {dom: {cls: 'bad', pulse: true}, res: {hide: false, text: 'go build: domain fails', cls: 'bad'}, sum: {text: 'السهم الخفي له ثمن'}}, ms: 0}
  ]},
  {title: 'قاعدة تقرأ الكود', tag: 'حركة', learn: 'دالة الملاءمة fitness function', body: '<p>الرسم لا يحرس نفسه. نكتب القاعدة بياناً: <code>domain</code> لا تستورد <code>store</code>. ثم نكتب برنامجاً صغيراً يقرأ الاستيرادات الحقيقية من الملفات بالحزمة <code>go/parser</code> ويقارنها بجدول القواعد. هذا الفحص يسمى دالة ملاءمة fitness function: فحص آلي لصفة في المعمارية، يفشل حين تُخالَف.</p>', insight: 'الفحص يذكر اسم الملف والقاعدة. لو كان يعمل مع الاختبارات يوم أضاف عمر السطر لظهر الخطأ في اليوم نفسه، لا بعد أسابيع.', caption: ['FAIL domain/count.go', 'القاعدة وجدت السهم وسمّت الملف الذي أدخله.'], frames: [
    {set: {st: {cls: ''}, res: {hide: true}, sum: {text: ''}, dom: {cls: ''}, src: {lines: sarRules, title: 'main.go', hl: 4}}, ms: 0, wait: 500},
    {set: {rule: {hide: false, pulse: true}, src: {hl: 5}}, ms: 0, wait: 900},
    {set: {rule: {x: 348, y: 232}}, ms: 800, wait: 200},
    {set: {rule: {cls: 'bad', pulse: true}, dom: {cls: 'bad'}, out: {hide: false, hl: 4}}, ms: 0, wait: 900},
    {set: {res: {hide: false, text: 'FAIL domain/count.go', cls: 'bad'}, out: {hl: 6}, sum: {text: 'الفحص يقرأ الكود، لا الرسم'}}, ms: 0}
  ]},
  {title: 'السهم ينقلب', tag: 'نتيجة', tagClass: 'ok', learn: 'واجهة في domain تعكس الاعتماد', body: '<p>تبقى الحاجة قائمة: <code>domain</code> تريد عدد الطرود. فتعلن هي واجهة صغيرة بما تحتاجه، <code>ParcelCounter</code>، وتنفذها <code>store</code>، وتربط <code>app</code> بينهما عند التشغيل. اختفى الاستيراد من <code>domain</code>، وظهر سهم جديد اتجاهه من <code>store</code> إلى <code>domain</code>. الفحص يطبع <code>ok</code>، ولينا تضيف السهم الجديد إلى الرسم.</p>', insight: 'عاد <code>Ce</code> عند <code>domain</code> إلى صفر. تغيير توقيع في <code>store</code> لا يصل الآن إلى القواعد، والفحص يمنع رجوع السهم القديم.', caption: ['ok: 2 rules, 0 violations', 'الرسم والكود متفقان، وفحص يحرس الاتفاق.'], frames: [
    {set: {sum: {text: ''}, res: {hide: true}, out: {hide: true}, rule: {x: 108, y: 262, cls: ''}, drift: {cls: 'bad'}, src: {lines: sarFixed, title: 'domain/count.go', hl: 4}}, ms: 500, wait: 500},
    {set: {drift: {hide: true}, dom: {cls: '', pulse: true}, ce: {text: 'Ce = 0'}, src: {hl: 5}}, ms: 0, wait: 800},
    {set: {impl: {hide: false}, st: {pulse: true}, src: {hl: 8}, wall: {text: 'في الرسم: 4 أسهم'}, real: {tcls: 't-muted'}}, ms: 0, wait: 900},
    {set: {dom: {cls: 'ok'}, rule: {cls: 'ok'}, res: {hide: false, text: 'ok: 0 violations', cls: 'ok'}, out: {hide: false, lines: sarOut2, hl: 6}, sum: {text: 'الاعتماد يتجه الآن نحو القواعد'}}, ms: 0}
  ]},
  {kind: 'code', title: 'شغّله بنفسك', tag: 'كود', tagClass: 'code', learn: 'البرنامج كاملاً وناتجه', body: '<p>ملف واحد بالمكتبة القياسية. يحمل ملفات الحزم الأربع نصوصاً، فيقرأ استيراداتها بالحزمة <code>go/parser</code> ويطبع الأسهم ثم نتيجة القواعد، مرة للكود بعد الاختصار ومرة بعد الإصلاح.</p>', insight: 'أضف القاعدة <code>{"app", "httpapi"}</code> إلى الجدول، ثم أضف <code>import "demo/httpapi"</code> إلى نص <code>app/app.go</code> وشغّل: يظهر في المرتين سطر <code>FAIL</code> جديد باسم الملف.', language: 'go', file: 'main.go', command: 'go run main.go', output: "drifted:\n  app -> domain\n  app -> store\n  domain -> store\n  httpapi -> app\n  FAIL domain/count.go imports demo/store\n       rule: domain must not import store\nfixed:\n  app -> domain\n  app -> store\n  httpapi -> app\n  store -> domain\n  ok: 2 rules, 0 violations", code: "// A fitness function: import rules checked against the code.\n// One file, standard library only.\npackage main\n\nimport (\n\t\"fmt\"\n\t\"go/parser\"\n\t\"go/token\"\n\t\"maps\"\n\t\"path\"\n\t\"slices\"\n\t\"strconv\"\n\t\"strings\"\n)\n\n// The code after the shortcut. File name -> source; only the\n// package line and the imports matter here.\nvar drifted = map[string]string{\n\t\"httpapi/api.go\": `package httpapi\nimport \"demo/app\"`,\n\t\"app/app.go\": `package app\nimport \"demo/domain\"\nimport \"demo/store\"`,\n\t\"domain/parcel.go\": `package domain`,\n\t\"domain/count.go\": `package domain\nimport \"demo/store\"`,\n\t\"store/db.go\": `package store\nimport \"database/sql\"`,\n}\n\n// The architecture as data: from must not import to.\ntype rule struct{ from, to string }\n\nvar rules = []rule{\n\t{\"domain\", \"store\"},\n\t{\"domain\", \"httpapi\"},\n}\n\ntype edge struct{ file, from, to string }\n\n// imports parses every file and returns the arrows between\n// the packages of our module.\nfunc imports(files map[string]string) []edge {\n\tvar edges []edge\n\tfset := token.NewFileSet()\n\tfor _, name := range slices.Sorted(maps.Keys(files)) {\n\t\tf, err := parser.ParseFile(fset, name, files[name],\n\t\t\tparser.ImportsOnly)\n\t\tif err != nil {\n\t\t\tpanic(err)\n\t\t}\n\t\tfrom := path.Dir(name)\n\t\tfor _, spec := range f.Imports {\n\t\t\timp, _ := strconv.Unquote(spec.Path.Value)\n\t\t\tto, ours := strings.CutPrefix(imp, \"demo/\")\n\t\t\tif ours {\n\t\t\t\tedges = append(edges, edge{name, from, to})\n\t\t\t}\n\t\t}\n\t}\n\treturn edges\n}\n\nfunc check(title string, files map[string]string) {\n\tfmt.Println(title + \":\")\n\tedges := imports(files)\n\tfor _, e := range edges {\n\t\tfmt.Printf(\"  %s -> %s\\n\", e.from, e.to)\n\t}\n\tviolations := 0\n\tfor _, e := range edges {\n\t\tif slices.Contains(rules, rule{e.from, e.to}) {\n\t\t\tviolations++\n\t\t\tfmt.Printf(\"  FAIL %s imports demo/%s\\n\",\n\t\t\t\te.file, e.to)\n\t\t\tfmt.Printf(\"       rule: %s must not import %s\\n\",\n\t\t\t\te.from, e.to)\n\t\t}\n\t}\n\tif violations == 0 {\n\t\tfmt.Printf(\"  ok: %d rules, 0 violations\\n\",\n\t\t\tlen(rules))\n\t}\n}\n\nfunc main() {\n\tcheck(\"drifted\", drifted)\n\n\t// The fix changes two files: domain drops its import,\n\t// and store imports domain to implement its interface.\n\tfixed := maps.Clone(drifted)\n\tfixed[\"domain/count.go\"] = `package domain`\n\tfixed[\"store/db.go\"] = `package store\nimport \"database/sql\"\nimport \"demo/domain\"`\n\tcheck(\"fixed\", fixed)\n}"}
  ]
  });
  /* books:software-architecture:lab:end */
  /* books:refactoring:lab:begin */
  /* Refactoring: a one-line edit at the top of a legacy fee rule passes the one case checked by hand and silently changes
   six other answers. Recording what the code answers today (a characterization test) names them at once, and the edit
   moves to where it belongs. Program and output copied from a real run (Go 1.27.5). */
  const rfcSix = [0, 1, 2, 3, 4, 5];
  const rfcPaid = ['0', '300', '900', '1500', '1800', '1800'], rfcFri = ['0', '200', '600', '1000', '1600', '1800'];
  const rfcOld = ['// oldFee(minutes, lost, day)', 'rate := 300', 'if lost {', '\treturn rate*8 + 100', '}', 'if minutes <= 15 {', '\treturn 0', '}', 'hours := (minutes + 59) / 60', 'return min(hours*rate, 1800)'];
  const rfcEdit = ['// editFee: the first edit', 'rate := 300', 'if day == "Fri" {', '\trate = 200', '}', 'if lost {', '\treturn rate*8 + 100', '}'];
  const rfcNet = ['// main: record, then compare', 'golden := snapshot(oldFee)', 'compare("first edit",', '\tgolden, editFee)'];
  const rfcFix = ['// fixedFee: the second edit', 'rate := 300', 'if lost {', '\treturn rate*8 + 100', '}', '// ...', 'if day == "Fri" {', '\trate = 200', '}'];
  const rfcOut1 = ['quick check, Fri 130 min: 600'];
  const rfcOut2 = ['first edit:','  NOT ASKED Fri lost  10 min: 2500 -> 1700','  NOT ASKED Fri lost  45 min: 2500 -> 1700','  NOT ASKED Fri lost 130 min: 2500 -> 1700','  NOT ASKED Fri lost 300 min: 2500 -> 1700','  NOT ASKED Fri lost 480 min: 2500 -> 1700','  NOT ASKED Fri lost 900 min: 2500 -> 1700','  24 rows: 4 as asked, 6 nobody asked for'];
  const rfcOut3 = ['second edit:','  24 rows: 4 as asked, 0 nobody asked for'];
  /* The table: 4 rows (day and ticket) x 6 durations. Cell c<row><col>. */
  const rfcRows = ['Thu paid', 'Thu lost', 'Fri paid', 'Fri lost'], rfcMin = ['10', '45', '130', '300', '480', '900'];
  const rfcX = i => 150 + i * 49, rfcY = r => 250 + r * 28;
  const rfcRow = (r, vals, more) => Object.fromEntries(rfcSix.map(i => ['c' + r + i, {...(vals ? {text: vals[i]} : {}), ...more}]));
  const rfcAll = more => Object.assign({}, ...[0, 1, 2, 3].map(r => rfcRow(r, null, more)), ...rfcRows.map((_, r) => ({['r' + r]: more})), ...rfcSix.map(i => ({['m' + i]: more})));
  const rfcLost = Array(6).fill('2500'), rfcLow = Array(6).fill('1700');
  /* The four cells of the Friday row that the request really changes. */
  const rfcAsked = more => Object.fromEntries([1, 2, 3, 4].map(i => ['c2' + i, {text: rfcFri[i], ...more}]));
  L['refactoring'] = std({
  title: 'عدّل وادعُ',
  items: {
  fn: {kind: 'box', x: 122, y: 128, w: 204, h: 84, title: 'oldFee(minutes, lost, day)', text: 'rate := 300\nlost: rate*8 + 100\nelse: hours * rate', shadow: false},
  ask: {kind: 'token', x: 338, y: 78, w: 168, r: 13, text: 'Fri: 200 per hour'},
  quick: {kind: 'token', x: 338, y: 128, w: 168, r: 13, text: 'Fri 130 min = ?', hide: true},
  snap: {kind: 'token', x: 338, y: 178, w: 168, r: 13, text: 'snapshot: 24 rows', cls: 'teal', hide: true},
  ...Object.fromEntries(rfcRows.map((t, r) => ['r' + r, {kind: 'text', x: 72, y: rfcY(r) + 4, text: t, tcls: 't-mono', hide: true}])),
  ...Object.fromEntries(rfcMin.map((t, i) => ['m' + i, {kind: 'text', x: rfcX(i), y: 228, text: t, tcls: 't-muted', hide: true}])),
  ...Object.fromEntries([0, 1, 2, 3].flatMap(r => rfcSix.map(i => ['c' + r + i, {kind: 'box', x: rfcX(i), y: rfcY(r), w: 44, h: 22, text: r % 2 ? '2500' : rfcPaid[i], size: 'small', shadow: false, hide: true}]))),
  sum: {kind: 'text', x: 225, y: 392, text: '', tcls: 't-big'},
  src: src(rfcOld, 'main.go · oldFee', 20),
  out: {kind: 'code', x: 452, y: 236, w: 292, lines: rfcOut1, title: 'go run main.go', hl: 0, hide: true},
  net: {kind: 'code', x: 452, y: 150, w: 292, lines: rfcOut2, title: 'go run main.go', hl: 0, hide: true}
  },
  mobileHide: ['src', 'out', 'net'],
  steps: [
  {title: 'طلب صغير على كود قديم', learn: 'دالة تعمل وليس لها اختبار', body: '<p>«موقف» برنامج مرآب سيارات كتبه أناس غادروا. الدالة <code>oldFee</code> تحسب الأجرة بالسنت: أول 15 دقيقة مجانية، ثم 300 عن كل ساعة بدأت، وبحد أعلى 1800 في اليوم. والتذكرة المفقودة غرامتها 2500. تطلب نور مديرة المرآب: «اجعلوا ساعة الجمعة بـ200». والدالة ليس لها أي اختبار.</p>', insight: 'انظر كيف تُحسب الغرامة: <code>rate*8 + 100</code>. لا أحد ممن كتبوا هذا السطر موجود ليُسأل عنه.', caption: ['rate := 300', 'متغير واحد في أعلى الدالة، وكل الحساب يمر به.'], frames: [
    {set: {ask: {pulse: true}}, ms: 0, wait: 800},
    {set: {fn: {pulse: true}, src: {hl: 2}}, ms: 0, wait: 800},
    {set: {src: {hl: 4}}, ms: 0, wait: 800},
    {set: {fn: {cls: 'on'}, src: {hl: 10}, sum: {text: 'تعديل سطر، في دالة بلا اختبار'}}, ms: 0}
  ]},
  {title: 'عدّل وادعُ', tag: 'حركة', learn: 'فحص يدوي لحالة واحدة', body: '<p>تضيف لينا شرطاً في أعلى الدالة: إن كان اليوم الجمعة فالسعر 200. ثم تجرّب بيدها حالة واحدة: 130 دقيقة يوم الجمعة. الناتج 600، أي ثلاث ساعات بسعر 200، كما طُلب. تبدو المهمة منتهية، ولينا على وشك أن ترسل التعديل.</p>', insight: 'لهذا الأسلوب اسم: عدّل وادعُ edit and pray. تعدّل بعناية، وتجرّب ما خطر لك، وتدعو ألا ينكسر شيء لم تجرّبه.', caption: ['quick check: 600', 'حالة واحدة جُرّبت ونجحت.'], frames: [
    {set: {fn: {cls: ''}, sum: {text: ''}, ask: {x: 122, y: 100}}, ms: 700, wait: 100},
    {set: {ask: {hide: true}, fn: {text: 'rate := 300, Fri 200\nlost: rate*8 + 100\nelse: hours * rate', cls: 'on', pulse: true}, src: {lines: rfcEdit, title: 'main.go · editFee', hl: 3}}, ms: 0, wait: 900},
    {set: {quick: {hide: false, pulse: true}, src: {hl: 4}}, ms: 0, wait: 900},
    {set: {quick: {text: 'Fri 130 min = 600', cls: 'ok', pulse: true}, out: {hide: false, hl: 1}, sum: {text: 'النتيجة كما طُلب. هل انتهينا؟'}}, ms: 0}
  ]},
  {title: 'ما لم يطلبه أحد', tag: 'تحذير', tagClass: 'warn', learn: 'تعديل يغيّر أكثر مما طُلب', body: '<p>لنشغّل الدالة قبل التعديل وبعده على 24 حالة: يومان، وتذكرة مدفوعة أو مفقودة، وست مُدد. أربع خانات تغيّرت كما طُلب. وست خانات لم يطلب تغييرها أحد: غرامة التذكرة المفقودة يوم الجمعة نزلت من 2500 إلى 1700، لأن الكود يحسبها من المتغير نفسه.</p>', insight: 'فحص لينا لم يكن خاطئاً، لكنه سأل عن خانة واحدة من 24. تغيّر ربع الجدول دون أن يراه أحد، وأول من سيلاحظه محاسب المرآب بعد أسابيع.', caption: ['2500 -> 1700', 'غرامة الجمعة تغيّرت، ولم يطلب ذلك أحد.'], frames: [
    {set: {sum: {text: ''}, out: {hide: true}, quick: {pulse: false}, fn: {cls: ''}, ...rfcAll({hide: false})}, ms: 0, wait: 1100},
    {set: {...rfcAsked({cls: 'ok'}), c22: {text: '600', cls: 'ok', pulse: true}}, ms: 0, wait: 1100, caption: ['4 as asked', 'أربع خانات تغيّرت كما طلبت نور.']},
    {set: {...rfcRow(3, rfcLow, {cls: 'bad'}), src: {hl: 7}}, ms: 0, wait: 500},
    {set: {c32: {pulse: true}, fn: {cls: 'bad', pulse: true}, sum: {text: 'نجح الفحص، وتغيّر ربع الجدول'}}, ms: 0, caption: ['2500 -> 1700', 'غرامة الجمعة تغيّرت، ولم يطلب ذلك أحد.']}
  ]},
  {title: 'الشبكة قبل التعديل', tag: 'حركة', learn: 'اختبار التوصيف characterization test', body: '<p>نعيد المحاولة بترتيب آخر. قبل أي تعديل نشغّل الدالة القديمة على الحالات كلها ونحفظ ما تجيب به، صواباً كان أو خطأ. هذا اختبار توصيف characterization test: لا يقول ما يجب أن يفعله الكود، بل يسجّل ما يفعله الآن. ثم نكرر تعديل لينا ونقارن بما حُفظ، فتظهر الصفوف الستة بأسمائها فور التشغيل.</p>', insight: 'الشبكة لا تعرف ما المطلوب. هي تعرض كل فرق، وقارئ الفروق يحكم: هذه الأربعة طُلبت، وهذه الستة لم تُطلب.', caption: ['snapshot(oldFee)', 'نسجّل ما يجيب به الكود اليوم قبل أن نلمسه.'], frames: [
    {set: {sum: {text: ''}, quick: {hide: true}, fn: {cls: '', text: 'rate := 300\nlost: rate*8 + 100\nelse: hours * rate'}, ...rfcRow(2, rfcPaid, {cls: ''}), ...rfcRow(3, rfcLost, {cls: ''}), src: {lines: rfcNet, title: 'main.go · main', hl: 2}}, ms: 0, wait: 900},
    {set: {snap: {hide: false, pulse: true}, ...rfcRow(0, null, {cls: 'teal'}), ...rfcRow(1, null, {cls: 'teal'}), ...rfcRow(2, null, {cls: 'teal'}), ...rfcRow(3, null, {cls: 'teal'})}, ms: 0, wait: 1200},
    {set: {fn: {text: 'rate := 300, Fri 200\nlost: rate*8 + 100\nelse: hours * rate', cls: 'on', pulse: true}, src: {hl: 3}}, ms: 0, wait: 900, caption: ['compare', 'التعديل نفسه مرة أخرى، ثم مقارنة بما سُجّل.']},
    {set: {...rfcAsked({cls: 'ok'}), ...rfcRow(3, rfcLow, {cls: 'bad'}), net: {hide: false, hl: 2}}, ms: 0, wait: 900},
    {set: {c30: {pulse: true}, c35: {pulse: true}, net: {hl: 8}, sum: {text: 'الصفوف الستة ظهرت بأسمائها'}}, ms: 0, caption: ['NOT ASKED Fri lost', 'المقارنة تسمّي كل صف تغيّر دون طلب.']}
  ]},
  {title: 'التعديل في مكانه', tag: 'نتيجة', tagClass: 'ok', learn: 'غطِّ أولاً ثم عدّل', body: '<p>صرنا نعرف أين يوضع الشرط: بعد فرع التذكرة المفقودة، حيث تُحسب الساعات. المقارنة نفسها تطبع الآن: 24 صفاً، أربعة تغيّرت كما طُلب، وصفر لم يطلبه أحد. والغرامة 2500 في كل الأيام. والشبكة تبقى في المشروع، فمن يعدّل بعد لينا يبدأ ومعه 24 جواباً محفوظاً.</p>', insight: 'هذا ترتيب العمل في الكود القديم: سجّل ما يفعله الكود الآن، ثم عدّل. دروس المسار كلها تبني على هذه الخطوة.', caption: ['4 as asked, 0 nobody asked for', 'التعديل نفسه، وهذه المرة فوق شبكة.'], frames: [
    {set: {sum: {text: ''}, net: {hide: true}, fn: {cls: '', text: 'rate := 300\nlost: rate*8 + 100\nFri hours: rate 200'}, src: {lines: rfcFix, title: 'main.go · fixedFee', hl: 3}}, ms: 0, wait: 900},
    {set: {fn: {cls: 'on', pulse: true}, src: {hl: 7}}, ms: 0, wait: 900},
    {set: {...rfcRow(3, rfcLost, {cls: 'ok'}), c32: {text: '2500', cls: 'ok', pulse: true}}, ms: 0, wait: 900},
    {set: {snap: {cls: 'ok'}, fn: {cls: 'ok'}, out: {hide: false, lines: rfcOut3, hl: 2}, sum: {text: 'أربعة كما طُلب، ولا شيء غيرها'}}, ms: 0}
  ]},
  {kind: 'code', title: 'شغّله بنفسك', tag: 'كود', tagClass: 'code', learn: 'البرنامج كاملاً وناتجه', body: '<p>ملف واحد بالمكتبة القياسية. فيه الدالة القديمة والتعديلان، والدالة <code>snapshot</code> التي تسجّل أجوبة 24 حالة، والدالة <code>compare</code> التي تقارن أي تعديل بما سُجّل.</p>', insight: 'غيّر الحد الأعلى في <code>fixedFee</code> من 1800 إلى 2000 وشغّل: يظهر صفّان من يوم الخميس تحت <code>NOT ASKED</code>، ولم تجرّب أنت شيئاً بيدك.', language: 'go', file: 'main.go', command: 'go run main.go', output: "quick check, Fri 130 min: 600\nfirst edit:\n  NOT ASKED Fri lost  10 min: 2500 -> 1700\n  NOT ASKED Fri lost  45 min: 2500 -> 1700\n  NOT ASKED Fri lost 130 min: 2500 -> 1700\n  NOT ASKED Fri lost 300 min: 2500 -> 1700\n  NOT ASKED Fri lost 480 min: 2500 -> 1700\n  NOT ASKED Fri lost 900 min: 2500 -> 1700\n  24 rows: 4 as asked, 6 nobody asked for\nsecond edit:\n  24 rows: 4 as asked, 0 nobody asked for", code: "// Edit and pray, then the same edit with a net under it.\n// One file, standard library only.\npackage main\n\nimport \"fmt\"\n\n// oldFee is the legacy rule. Nobody wrote a test for it.\nfunc oldFee(minutes int, lost bool, day string) int {\n\trate := 300\n\tif lost {\n\t\treturn rate*8 + 100\n\t}\n\tif minutes <= 15 {\n\t\treturn 0\n\t}\n\thours := (minutes + 59) / 60\n\treturn min(hours*rate, 1800)\n}\n\n// editFee is Lina's first edit: 200 per hour on Friday.\nfunc editFee(minutes int, lost bool, day string) int {\n\trate := 300\n\tif day == \"Fri\" {\n\t\trate = 200\n\t}\n\tif lost {\n\t\treturn rate*8 + 100\n\t}\n\tif minutes <= 15 {\n\t\treturn 0\n\t}\n\thours := (minutes + 59) / 60\n\treturn min(hours*rate, 1800)\n}\n\n// fixedFee sets the Friday rate where hours are charged.\nfunc fixedFee(minutes int, lost bool, day string) int {\n\trate := 300\n\tif lost {\n\t\treturn rate*8 + 100\n\t}\n\tif minutes <= 15 {\n\t\treturn 0\n\t}\n\tif day == \"Fri\" {\n\t\trate = 200\n\t}\n\thours := (minutes + 59) / 60\n\treturn min(hours*rate, 1800)\n}\n\ntype row struct {\n\tminutes int\n\tlost    bool\n\tday     string\n}\n\nvar durations = []int{10, 45, 130, 300, 480, 900}\n\n// table is 2 days x paid or lost x 6 durations: 24 rows.\nfunc table() []row {\n\tvar rows []row\n\tfor _, day := range []string{\"Thu\", \"Fri\"} {\n\t\tfor _, lost := range []bool{false, true} {\n\t\t\tfor _, m := range durations {\n\t\t\t\trows = append(rows, row{m, lost, day})\n\t\t\t}\n\t\t}\n\t}\n\treturn rows\n}\n\ntype fee func(minutes int, lost bool, day string) int\n\n// snapshot records what a rule answers for every row.\nfunc snapshot(f fee) []int {\n\tvar out []int\n\tfor _, r := range table() {\n\t\tout = append(out, f(r.minutes, r.lost, r.day))\n\t}\n\treturn out\n}\n\n// compare checks a new rule against the recorded answers.\n// The request was about parked hours on Friday: a change\n// on any other row is a change nobody asked for.\nfunc compare(name string, golden []int, next fee) {\n\tfmt.Println(name + \":\")\n\tasked, notAsked := 0, 0\n\tafter := snapshot(next)\n\tfor i, r := range table() {\n\t\tkind := \"paid\"\n\t\tif r.lost {\n\t\t\tkind = \"lost\"\n\t\t}\n\t\tswitch {\n\t\tcase golden[i] == after[i]:\n\t\tcase r.day == \"Fri\" && !r.lost:\n\t\t\tasked++\n\t\tdefault:\n\t\t\tnotAsked++\n\t\t\tfmt.Printf(\"  NOT ASKED %s %s %3d min: %d -> %d\\n\",\n\t\t\t\tr.day, kind, r.minutes, golden[i], after[i])\n\t\t}\n\t}\n\tfmt.Printf(\"  %d rows: %d as asked, %d nobody asked for\\n\",\n\t\tlen(golden), asked, notAsked)\n}\n\nfunc main() {\n\tfmt.Println(\"quick check, Fri 130 min:\",\n\t\teditFee(130, false, \"Fri\"))\n\n\t// The net: the answers of today, recorded before the edit.\n\tgolden := snapshot(oldFee)\n\tcompare(\"first edit\", golden, editFee)\n\tcompare(\"second edit\", golden, fixedFee)\n}"}
  ]
  });
  /* books:refactoring:lab:end */
  /* books:sre:lab:begin */
  /* Site reliability: one hour of traffic seen by three alert rules. Ringing on every breach wakes someone for a blip; an
   hour-long window alone keeps ringing half an hour after the fix; the burn rate over one hour and five minutes together
   rings once, early, and stops. Program and output copied from a real run (Go 1.27.5). */
  const srlB = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
  const srlConst = ['const (', '\tslo       = 0.999', '\tdays      = 28', '\tperMinute = 1000.0', '\tlimit     = 14.4', ')'];
  const srlBad = ['switch {', 'case m == 5 || m == 6:', '\tbad[m] = 50 // blip', 'case m >= 20 && m < 30:', '\tbad[m] = 500 // release', '}'];
  const srlBurn = ['ratio := sum /', '\t(perMinute * float64(window))', 'return ratio / (1 - slo)'];
  const srlRules = ['any := burn(bad, now, 1) > 1', 'hour := long > limit', 'both := hour && short > limit'];
  const srlOut = ['budget, 28 days: 40320 failures','min burn1h burn5m  any  1h   both  spent','  7    1.7   20.0  RING -    -      0.2%',' 21   10.0  100.0  RING -    -      1.5%',' 22   18.3  200.0  RING RING RING   2.7%',' 30   85.0  500.0  RING RING RING  12.6%',' 35   85.0    0.0  -    RING -     12.6%',' 60   85.0    0.0  -    RING -     12.6%'];
  /* Four rows of twelve 5-minute blocks: errors, then when each rule rings. */
  const srlRows = ['errors', 'any', '1h', '1h+5m'];
  const srlX = i => 106 + i * 28, srlY = r => 212 + r * 30;
  const srlSet = (r, list, more) => Object.fromEntries(list.map(i => ['b' + r + '_' + i, more]));
  const srlLabel = (r, more) => ({['r' + r]: more});
  L['sre'] = std({
  title: 'متى يرنّ الهاتف؟',
  items: {
  slo: {kind: 'box', x: 118, y: 74, w: 190, h: 52, title: 'SLO, 28 days', text: '99.9% succeed', shadow: false},
  bud: {kind: 'box', x: 330, y: 74, w: 190, h: 52, title: 'error budget', text: '40320 failures', shadow: false, hide: true},
  g1: {kind: 'box', x: 118, y: 146, w: 190, h: 40, title: 'burn 1h', text: '-', shadow: false, hide: true},
  g5: {kind: 'box', x: 330, y: 146, w: 190, h: 40, title: 'burn 5m', text: '-', shadow: false, hide: true},
  ...Object.fromEntries(srlRows.map((t, r) => ['r' + r, {kind: 'text', x: 50, y: srlY(r) + 4, text: t, tcls: 't-mono', hide: true}])),
  ...Object.fromEntries([0, 1, 2, 3].flatMap(r => srlB.map(i => ['b' + r + '_' + i, {kind: 'box', x: srlX(i), y: srlY(r), w: 24, h: 22, text: '', size: 'small', shadow: false, hide: true}]))),
  ph: {kind: 'token', x: 225, y: 344, w: 210, r: 14, text: 'phone: quiet', hide: true},
  sum: {kind: 'text', x: 225, y: 392, text: '', tcls: 't-big'},
  src: src(srlConst, 'main.go · the promise', 20),
  out: {kind: 'code', x: 452, y: 190, w: 292, lines: srlOut, title: 'go run main.go', hl: 0, hide: true}
  },
  mobileHide: ['src', 'out'],
  steps: [
  {title: 'الوعد والميزانية', learn: 'هدف 99.9% يسمح بعدد من الأعطال', body: '<p>«مقعدي» خدمة لحجز تذاكر الحفلات، يصلها ألف طلب في الدقيقة. وعدُ الفريق: 99.9% من الطلبات تنجح خلال 28 يوماً. هذا هدف مستوى الخدمة SLO. وما بقي منه، أي طلب من كل ألف، ميزانية أخطاء error budget: 40320 طلباً يجوز أن تفشل قبل أن يُكسر الوعد.</p>', insight: 'الميزانية تغيّر السؤال. لم يعد «هل فشل طلب؟» بل «هل نستهلك المسموح أسرع مما نحتمل؟».', caption: ['40320', 'ألف طلب في الدقيقة، 28 يوماً، وطلب واحد من كل ألف.'], frames: [
    {set: {slo: {pulse: true, cls: 'on'}, src: {hl: 2}}, ms: 0, wait: 900},
    {set: {src: {hl: 4}}, ms: 0, wait: 700},
    {set: {bud: {hide: false, pulse: true, cls: 'teal'}, sum: {text: 'الوعد رقم، وما يُسمح به رقم'}}, ms: 0}
  ]},
  {title: 'تنبيه على كل كسر', tag: 'تحذير', tagClass: 'warn', learn: 'تنبيه حساس يوقظ بلا سبب', body: '<p>أول قاعدة تخطر للفريق: ليرنّ الهاتف كلما زادت نسبة الفشل في دقيقة على المسموح. في الثالثة فجراً تفشل 5% من الطلبات دقيقتين ثم يعود كل شيء وحده. يرنّ هاتف عمر، ويفتح حاسوبه، ولا يجد ما يصلحه. والعطل كله أخذ 0.2% من الميزانية. كل خانة في الشريط خمس دقائق من الساعة.</p>', insight: 'كل نداء كاذب يعلّم الناس أن يتجاهلوا النداء التالي، وقد يكون هو الصادق.', caption: ['any: RING', 'دقيقتان من الفشل أيقظتا إنساناً بلا عمل يقوم به.'], frames: [
    {set: {slo: {cls: ''}, bud: {cls: ''}, sum: {text: ''}, src: {lines: srlBad, title: 'main.go · failures', hl: 0}, ...srlLabel(0, {hide: false}), ...srlSet(0, srlB, {hide: false}), ph: {hide: false}}, ms: 0, wait: 900},
    {set: {b0_1: {cls: 'warn', pulse: true}, src: {hl: 3}}, ms: 0, wait: 900},
    {set: {...srlLabel(1, {hide: false}), ...srlSet(1, srlB, {hide: false})}, ms: 0, wait: 500},
    {set: {b1_1: {cls: 'bad', pulse: true}, ph: {text: 'phone: RING', cls: 'bad', pulse: true}, bud: {text: 'spent 0.2%', pulse: true}, sum: {text: 'نداء في الليل مقابل 0.2%'}}, ms: 0}
  ]},
  {title: 'تنبيه لا يسكت', tag: 'تحذير', tagClass: 'warn', learn: 'معدل الاحتراق burn rate على ساعة', body: '<p>يقيس الفريق السرعة: معدل الاحتراق burn rate هو نسبة الفشل مقسومة على النسبة المسموحة. ويرنّ الهاتف حين يزيد المعدل في الساعة الأخيرة على 14.4. العطل القصير لم يعد يوقظ أحداً. ثم يُنشر إصدار معطوب يُفشل نصف الطلبات، فيرنّ الهاتف بعد دقيقتين. يتراجع عمر عن الإصدار في الدقيقة 30، ويبقى الهاتف يرنّ حتى آخر الساعة.</p>', insight: 'النافذة الطويلة تتذكر العطل ساعة كاملة بعد زواله. فلا يعرف المناوب هل نجح التراجع أم لا.', caption: ['1h: RING', 'زال العطل في الدقيقة 30، والهاتف ما زال يرنّ.'], frames: [
    {set: {ph: {text: 'phone: quiet', cls: ''}, sum: {text: ''}, bud: {text: '40320 failures'}, g1: {hide: false, text: '1.7', pulse: true}, ...srlLabel(2, {hide: false}), ...srlSet(2, srlB, {hide: false}), src: {lines: srlBurn, title: 'main.go · burn', hl: 3}}, ms: 0, wait: 1100, caption: ['burn 1h = 1.7', 'العطل القصير لا يرفع معدل الساعة إلى 14.4.']},
    {set: {b0_4: {cls: 'bad', pulse: true}, b1_4: {cls: 'bad'}, g1: {text: '18.3', cls: 'bad', pulse: true}, b2_4: {cls: 'bad', pulse: true}, ph: {text: 'phone: RING', cls: 'bad', pulse: true}}, ms: 0, wait: 1100, caption: ['burn 1h = 18.3', 'الدقيقة 22: الإصدار المعطوب يحرق الميزانية.']},
    {set: {b0_5: {cls: 'bad'}, b1_5: {cls: 'bad'}, b2_5: {cls: 'bad'}, g1: {text: '85.0'}, bud: {text: 'spent 12.6%'}}, ms: 0, wait: 900, caption: ['roll back', 'الدقيقة 30: عمر يعيد الإصدار السابق.']},
    {set: {...srlSet(2, [6, 7, 8, 9, 10, 11], {cls: 'bad'}), ph: {pulse: true}, sum: {text: 'زال العطل، والهاتف يرنّ'}}, ms: 0, caption: ['1h: RING', 'زال العطل في الدقيقة 30، والهاتف ما زال يرنّ.']}
  ]},
  {title: 'نافذتان معاً', tag: 'حركة', learn: 'هل هو خطير، وهل ما زال يحدث؟', body: '<p>نسأل سؤالين معاً. نافذة الساعة تسأل: هل الأمر خطير؟ ونافذة الدقائق الخمس تسأل: هل ما زال يحدث الآن؟ ولا يرنّ الهاتف إلا إن كان الجواب نعم في الاثنتين. العطل القصير يرفع معدل الخمس دقائق إلى 20، ولا يرفع معدل الساعة، فيبقى الهاتف ساكتاً.</p>', insight: 'كل نافذة وحدها تخطئ: القصيرة تفزع من كل شيء، والطويلة لا تنسى. والاثنتان معاً تصلح كل منهما عيب الأخرى.', caption: ['burn 5m = 20.0', 'واحدة فوق الحد والأخرى تحته: لا نداء.'], frames: [
    {set: {ph: {text: 'phone: quiet', cls: ''}, sum: {text: ''}, bud: {text: '40320 failures'}, g1: {text: '-', cls: ''}, g5: {hide: false, text: '-'}, ...srlLabel(3, {hide: false}), ...srlSet(3, srlB, {hide: false}), src: {lines: srlRules, title: 'main.go · three rules', hl: 2}}, ms: 0, wait: 900, caption: ['limit = 14.4', 'الحد واحد للنافذتين.']},
    {set: {src: {hl: 3}, g5: {pulse: true}, g1: {pulse: true}}, ms: 0, wait: 900, caption: ['limit = 14.4', 'الحد واحد للنافذتين.']},
    {set: {b0_1: {pulse: true}, g1: {text: '1.7'}, g5: {text: '20.0', cls: 'bad'}}, ms: 0, wait: 1000, caption: ['burn 5m = 20.0', 'واحدة فوق الحد والأخرى تحته: لا نداء.']},
    {set: {b3_1: {cls: 'ok', pulse: true}, ph: {cls: 'ok'}, sum: {text: 'العطل القصير لا يوقظ أحداً'}}, ms: 0, caption: ['burn 5m = 20.0', 'واحدة فوق الحد والأخرى تحته: لا نداء.']}
  ]},
  {title: 'نداء واحد في وقته', tag: 'نتيجة', tagClass: 'ok', learn: 'يرنّ مبكراً ويسكت بعد الإصلاح', body: '<p>يُنشر الإصدار المعطوب فترتفع النافذتان معاً، ويرنّ الهاتف في الدقيقة 22 بعد أن استُهلك 2.7% من الميزانية. يعيد عمر الإصدار السابق في الدقيقة 30. وفي الدقيقة 35 تكون النافذة القصيرة قد فرغت، فيسكت الهاتف ويعرف عمر أن التراجع نجح، مع أن معدل الساعة ما زال 85.</p>', insight: 'الأعمدة الثلاثة في الناتج هي القواعد الثلاث على الساعة نفسها. لم يتغير العطل بينها، بل تغيّر السؤال الذي يسأله التنبيه.', caption: ['min 35: -', 'النافذة القصيرة فرغت، والهاتف سكت.'], frames: [
    {set: {sum: {text: ''}, ph: {cls: ''}, src: {hl: 0}, b0_4: {pulse: true}, g1: {text: '18.3', cls: 'bad', pulse: true}, g5: {text: '200.0', cls: 'bad', pulse: true}, bud: {text: 'spent 2.7%', pulse: true}, b3_4: {cls: 'bad', pulse: true}, out: {hide: false, hl: 5}}, ms: 0, wait: 1100, caption: ['min 22: RING', 'النافذتان فوق الحد معاً.']},
    {set: {ph: {text: 'phone: RING', cls: 'bad', pulse: true}}, ms: 0, wait: 800, caption: ['min 22: RING', 'النافذتان فوق الحد معاً.']},
    {set: {b3_5: {cls: 'bad'}, b3_6: {cls: 'bad'}, g1: {text: '85.0'}, g5: {text: '500.0'}, bud: {text: 'spent 12.6%'}, out: {hl: 6}}, ms: 0, wait: 1000, caption: ['roll back', 'الدقيقة 30: عمر يعيد الإصدار السابق.']},
    {set: {g5: {text: '0.0', cls: 'ok', pulse: true}, ...srlSet(3, [7, 8, 9, 10, 11], {cls: 'ok'}), ph: {text: 'phone: quiet', cls: 'ok', pulse: true}, out: {hl: 7}, sum: {text: 'نداء واحد، صادق، ثم سكوت'}}, ms: 0, caption: ['min 35: -', 'النافذة القصيرة فرغت، والهاتف سكت.']}
  ]},
  {kind: 'code', title: 'شغّله بنفسك', tag: 'كود', tagClass: 'code', learn: 'البرنامج كاملاً وناتجه', body: '<p>ملف واحد بالمكتبة القياسية. يعيد الساعة دقيقة بدقيقة، ويحسب معدل الاحتراق على نافذتين، ويطبع متى يرنّ الهاتف بكل قاعدة من الثلاث.</p>', insight: 'غيّر <code>bad[m] = 500</code> إلى <code>20</code> وشغّل: إصدار يُفشل 2% من الطلبات عشر دقائق لا يوقظ أحداً بقاعدة النافذتين. الاحتراق البطيء يحتاج نافذة أطول، وهذا درس من دروس المرحلة الثانية.', language: 'go', file: 'main.go', command: 'go run main.go', output: "budget, 28 days: 40320 failures\nmin burn1h burn5m  any  1h   both  spent\n  7    1.7   20.0  RING -    -      0.2%\n 21   10.0  100.0  RING -    -      1.5%\n 22   18.3  200.0  RING RING RING   2.7%\n 30   85.0  500.0  RING RING RING  12.6%\n 35   85.0    0.0  -    RING -     12.6%\n 60   85.0    0.0  -    RING -     12.6%", code: "// When should the phone ring? One hour, minute by minute,\n// judged by how fast the error budget burns.\n// One file, standard library only.\npackage main\n\nimport \"fmt\"\n\nconst (\n\tslo       = 0.999 // 99.9% of requests succeed\n\tdays      = 28\n\tperMinute = 1000.0\n\tlimit     = 14.4 // burn rate that wakes someone up\n)\n\n// failures returns the failed requests of each minute: a blip\n// at minute 5, a bad release at 20, a rollback at 30.\nfunc failures() []float64 {\n\tbad := make([]float64, 60)\n\tfor m := range bad {\n\t\tswitch {\n\t\tcase m == 5 || m == 6:\n\t\t\tbad[m] = 50\n\t\tcase m >= 20 && m < 30:\n\t\t\tbad[m] = 500\n\t\t}\n\t}\n\treturn bad\n}\n\n// burn says how many times faster than allowed the budget is\n// spent, over the last `window` minutes before `now`. Before\n// the hour began there were no failures.\nfunc burn(bad []float64, now, window int) float64 {\n\tsum := 0.0\n\tfor _, n := range bad[max(0, now-window):now] {\n\t\tsum += n\n\t}\n\tratio := sum / (perMinute * float64(window))\n\treturn ratio / (1 - slo)\n}\n\nfunc main() {\n\tbad := failures()\n\tbudget := days * 24 * 60 * perMinute * (1 - slo)\n\tfmt.Printf(\"budget, %d days: %.0f failures\\n\", days, budget)\n\tfmt.Println(\"min burn1h burn5m  any  1h   both  spent\")\n\n\tshow := map[int]bool{7: true, 21: true, 22: true,\n\t\t30: true, 35: true, 60: true}\n\tspent := 0.0\n\tfor now := 1; now <= 60; now++ {\n\t\tspent += bad[now-1]\n\t\tlong, short := burn(bad, now, 60), burn(bad, now, 5)\n\n\t\t// Three rules: any breach of the promise this minute;\n\t\t// a fast burn over an hour; the same, and still burning.\n\t\tany := burn(bad, now, 1) > 1\n\t\thour := long > limit\n\t\tboth := hour && short > limit\n\n\t\tif show[now] {\n\t\t\tfmt.Printf(\"%3d %6.1f %6.1f\", now, long, short)\n\t\t\tfmt.Printf(\"  %-4s %-4s %-4s %5.1f%%\\n\", ring(any),\n\t\t\t\tring(hour), ring(both), 100*spent/budget)\n\t\t}\n\t}\n}\n\nfunc ring(b bool) string {\n\tif b {\n\t\treturn \"RING\"\n\t}\n\treturn \"-\"\n}"}
  ]
  });
  /* books:sre:lab:end */
  /* books:software-design:lab:begin */
  /* Software design: a search module that offers three small functions works for the person who wrote it and returns an empty
   list to the next caller, because the rule that joins the three is written nowhere. Moving the steps behind one method
   moves the rule with them. Program and output copied from a real run (Go 1.27.5). */
  const sflSigs = ['// package search', 'func Normalize(s string) string', '', 'func Build(names []string)', '\tmap[string][]string', '', 'func Lookup(index map[string][]string,', '\tword string) []string'];
  const sflLina = ['// Lina knows: normalize both sides', 'for _, name := range names {', '\tclean = append(clean,', '\t\tNormalize(name))', '}', 'Lookup(Build(clean),', '\tNormalize("Pen"))'];
  const sflOmar = ['// Omar: from the signatures', 'Lookup(Build(names), "pen")'];
  const sflDeep = ['// Search returns the names that', '// contain the word, in any case.', 'func (c *Catalog) Search(query string)', '\t[]string {', '\treturn c.index[normalize(query)]', '}'];
  const sflRule = ['func normalize(s string) string {', '\ts = strings.TrimSpace(s)', '\ts = strings.ToLower(s)', '\treturn strings.ReplaceAll(s, "-", " ")', '}'];
  const sflOut1 = ["three functions, Lina: [\"blue pen\" \"red pen\"]"];
  const sflOut2 = ["three functions, Lina: [\"blue pen\" \"red pen\"]","three functions, Omar: []"];
  const sflOut3 = ["one door, Lina: [\"Blue Pen\" \"Red Pen\"]","one door, Omar: [\"Blue Pen\" \"Red Pen\"]"];
  const sflFn = (y, text) => ({kind: 'box', x: 256, y, w: 136, h: 42, text, shadow: false});
  const sflIn = {x: 362, w: 118, cls: 'ghost'};
  L['software-design'] = std({
  title: 'ثلاث دوال صغيرة ونتيجة فارغة',
  items: {
  pkg: {kind: 'zone', x: 172, y: 40, w: 262, h: 296, title: 'package search'},
  l1: {kind: 'edge', from: 'lina', to: 'n', hide: true}, l2: {kind: 'edge', from: 'lina', to: 'b', hide: true}, l3: {kind: 'edge', from: 'lina', to: 'k', hide: true},
  o2: {kind: 'edge', from: 'omar', to: 'b', hide: true}, o3: {kind: 'edge', from: 'omar', to: 'k', hide: true},
  ld: {kind: 'edge', from: 'lina', to: 'door', cls: 'flow teal', hide: true}, od: {kind: 'edge', from: 'omar', to: 'door', cls: 'flow teal', hide: true},
  lina: {kind: 'box', x: 80, y: 134, w: 128, h: 46, title: 'لينا · صفحة الويب', text: 'query: Pen', shadow: false},
  omar: {kind: 'box', x: 80, y: 258, w: 128, h: 46, title: 'عمر · صفحة الجوال', text: 'query: pen', shadow: false, hide: true},
  n: sflFn(96, 'Normalize'), b: sflFn(166, 'Build'), k: sflFn(236, 'Lookup'),
  door: {kind: 'box', x: 232, y: 166, w: 104, h: 76, text: 'Search\n(query)', cls: 'teal', shadow: false, hide: true},
  rule: {kind: 'token', x: 82, y: 70, w: 156, r: 12, text: 'normalize both sides', cls: 'muted', hide: true},
  rl: {kind: 'token', x: 80, y: 182, w: 128, r: 12, text: '', hide: true},
  ro: {kind: 'token', x: 80, y: 306, w: 128, r: 12, text: '', hide: true},
  sum: {kind: 'text', x: 225, y: 392, text: '', tcls: 't-big'},
  src: src(sflSigs, 'search.go · signatures', 20),
  out: {kind: 'code', x: 452, y: 232, w: 292, lines: sflOut1, title: 'go run main.go', hl: 0, hide: true}
  },
  mobileHide: ['src', 'out'],
  steps: [
  {title: 'ثلاث دوال صغيرة', learn: 'واجهة تعرض الخطوات', body: '<p>متجر قرطاسية يريد البحث في أسماء المنتجات. كتبت لينا حزمة <code>search</code> بثلاث دوال مصدَّرة: <code>Normalize</code> توحّد حالة الأحرف والفراغات، و<code>Build</code> تبني فهرساً من الكلمات، و<code>Lookup</code> تقرأ منه. كل دالة صغيرة، وواضحة، ولها اختبار.</p>', insight: 'الواجهة interface هي كل ما يجب أن يعرفه من يستخدم الحزمة. احفظ هذا التعريف، فسنعود إليه في الخطوة الثالثة.', caption: ['Normalize, Build, Lookup', 'ثلاث دوال، كل منها تفعل شيئاً واحداً.'], frames: [
    {set: {n: {pulse: true}, src: {hl: 2}}, ms: 0, wait: 700},
    {set: {b: {pulse: true}, src: {hl: 4}}, ms: 0, wait: 700},
    {set: {k: {pulse: true}, src: {hl: 7}}, ms: 0, wait: 700},
    {set: {n: {cls: 'on'}, b: {cls: 'on'}, k: {cls: 'on'}, src: {hl: 0}, sum: {text: 'ثلاث قطع، ومن يجمعها؟'}}, ms: 0}
  ]},
  {title: 'تعمل مع من كتبها', tag: 'حركة', learn: 'الترتيب محفوظ في رأس واحد', body: '<p>تكتب لينا صفحة الويب. تمرر كل اسم على <code>Normalize</code> قبل <code>Build</code>، وتمرر كلمة البحث عليها قبل <code>Lookup</code>. تبحث عن <code>Pen</code> فيظهر المنتجان. هي تعرف القاعدة التي تربط الدوال الثلاث: وحّد الطرفين، الأسماء والكلمة معاً.</p>', insight: 'القاعدة ليست في توقيع أي دالة ولا في تعليق. هي في رأس لينا وحدها.', caption: ['normalize both sides', 'قاعدة تعرفها لينا، ولم يكتبها أحد.'], frames: [
    {set: {n: {cls: ''}, b: {cls: ''}, k: {cls: ''}, sum: {text: ''}, rule: {hide: false, pulse: true}, src: {lines: sflLina, title: 'web.go · Lina', hl: 1}}, ms: 0, wait: 900},
    {set: {l1: {hide: false, cls: 'flow'}, n: {cls: 'on'}, src: {hl: 4}}, ms: 0, wait: 700},
    {set: {l2: {hide: false, cls: 'flow'}, b: {cls: 'on'}, src: {hl: 6}}, ms: 0, wait: 700},
    {set: {l3: {hide: false, cls: 'flow'}, k: {cls: 'on'}, src: {hl: 7}}, ms: 0, wait: 700},
    {set: {rl: {hide: false, text: '2 products', cls: 'ok', pulse: true}, out: {hide: false, hl: 1}, sum: {text: 'منتجان، كما توقعت لينا'}}, ms: 0}
  ]},
  {title: 'قائمة فارغة بلا خطأ', tag: 'تحذير', tagClass: 'warn', learn: 'الواجهة تشمل ما لم يُكتب', body: '<p>يكتب عمر صفحة الجوال، وأمامه التواقيع الثلاثة فقط. يبني الفهرس من الأسماء ثم يبحث عن <code>pen</code>. الكود يُترجم ويعمل، والنتيجة قائمة فارغة: الفهرس فيه <code>Pen</code> بحرف كبير، والكلمة بحرف صغير. لا خطأ ولا تحذير، والزبون يظن أن المتجر لا يبيع أقلاماً.</p>', insight: 'عُدّ ما يجب أن يعرفه من يستخدم الحزمة: ثلاث دوال، وترتيبها، وقاعدة التوحيد. الواجهة أكبر من التواقيع، والعمل الذي تخفيه قليل.', caption: ['[]', 'لم يخطئ عمر في قراءة شيء: القاعدة لم تكن مكتوبة.'], frames: [
    {set: {sum: {text: ''}, rl: {hide: true}, l1: {cls: 'muted'}, l2: {cls: 'muted'}, l3: {cls: 'muted'}, n: {cls: ''}, b: {cls: ''}, k: {cls: ''}, out: {hide: true}, omar: {hide: false, pulse: true}, src: {lines: sflOmar, title: 'mobile.go · Omar', hl: 1}}, ms: 0, wait: 900},
    {set: {o2: {hide: false, cls: 'flow'}, b: {cls: 'on'}, src: {hl: 2}}, ms: 0, wait: 700},
    {set: {o3: {hide: false, cls: 'flow'}, k: {cls: 'on'}}, ms: 0, wait: 800},
    {set: {n: {cls: 'warn', pulse: true}, ro: {hide: false, text: '[ ]', cls: 'bad', pulse: true}, out: {hide: false, lines: sflOut2, hl: 2}, sum: {text: 'نتيجة فارغة، ولا أحد يعرف'}}, ms: 0}
  ]},
  {title: 'باب واحد', tag: 'حركة', learn: 'الوحدة العميقة deep module', body: '<p>يمكن أن نكتب القاعدة في تعليق، وسينساها أحدهم. الأفضل أن ندخلها إلى الحزمة. تبقى الخطوات الثلاث كما هي، لكن خلف دالة واحدة: <code>Search</code> تأخذ الكلمة كما كتبها الزبون وتعيد الأسماء. والترتيب وقاعدة التوحيد يعرفهما سطر واحد في الداخل.</p>', insight: 'وحدة عميقة deep module: باب صغير وخلفه عمل كثير. والحزمة الأولى ضحلة shallow: من يستخدمها يتعلم عنها تقريباً ما كان سيكتبه بنفسه.', caption: ['Search(query)', 'انتقلت القاعدة من رأس لينا إلى داخل الحزمة.'], frames: [
    {set: {sum: {text: ''}, out: {hide: true}, ro: {hide: true}, l1: {hide: true}, l2: {hide: true}, l3: {hide: true}, o2: {hide: true}, o3: {hide: true}, n: {cls: ''}, b: {cls: ''}, k: {cls: ''}, src: {lines: sflDeep, title: 'search.go · one door', hl: 0}}, ms: 0, wait: 600},
    {set: {n: sflIn, b: sflIn, k: sflIn}, ms: 800, wait: 200},
    {set: {rule: {x: 340, y: 300, cls: 'teal'}, src: {hl: 5}}, ms: 800, wait: 300},
    {set: {door: {hide: false, pulse: true}, src: {hl: 3}}, ms: 0, wait: 600},
    {set: {ld: {hide: false}, od: {hide: false}, sum: {text: 'الخطوات نفسها، خلف باب واحد'}}, ms: 0}
  ]},
  {title: 'الجواب نفسه للجميع', tag: 'نتيجة', tagClass: 'ok', learn: 'ما في الداخل يتغير وحده', body: '<p>تبحث لينا عن <code>Pen</code> وعمر عن <code>pen</code>، فيحصلان على المنتجين نفسيهما، وبالأسماء الأصلية لا المعدَّلة. ثم يصل منتج اسمه <code>Blue-Pen</code> بشرطة. يضيف أحدهم سطراً في <code>normalize</code> يجعل الشرطة فراغاً، فتعمل الصفحتان، ولم يتغير فيهما حرف.</p>', insight: 'مع الدوال الثلاث كان هذا التعديل سيمر بكل من يستدعيها. ما لا يراه المستخدم يمكن أن يتغير دون أن يعلم.', caption: ['normalize', 'تعديل في الداخل لا تراه الصفحتان.'], frames: [
    {set: {sum: {text: ''}, src: {hl: 0}, lina: {pulse: true}, omar: {pulse: true}}, ms: 0, wait: 600, caption: ['Pen · pen', 'كلمتان مختلفتان وجواب واحد.']},
    {set: {rl: {hide: false, text: '2 products', cls: 'ok', pulse: true}, ro: {hide: false, text: '2 products', cls: 'ok', pulse: true}, out: {hide: false, lines: sflOut3, hl: 2}}, ms: 0, wait: 1300, caption: ['Pen · pen', 'كلمتان مختلفتان وجواب واحد.']},
    {set: {out: {hide: true}, src: {lines: sflRule, title: 'search.go · normalize', hl: 4}, n: {cls: 'on', pulse: true}, rule: {text: 'rule + "-"', pulse: true}}, ms: 0, wait: 1100, caption: ['normalize', 'تعديل في الداخل لا تراه الصفحتان.']},
    {set: {n: {cls: 'ok'}, lina: {cls: 'ok'}, omar: {cls: 'ok'}, sum: {text: 'تغيّر الداخل، ولم يتحرك الخارج'}}, ms: 0, caption: ['normalize', 'تعديل في الداخل لا تراه الصفحتان.']}
  ]},
  {kind: 'code', title: 'شغّله بنفسك', tag: 'كود', tagClass: 'code', learn: 'البرنامج كاملاً وناتجه', body: '<p>ملف واحد بالمكتبة القياسية. فيه التصميمان معاً: الدوال الثلاث كما استخدمتها لينا وكما استخدمها عمر، ثم <code>Catalog</code> بدالة واحدة هي <code>Search</code>.</p>', insight: 'غيّر <code>"Blue Pen"</code> إلى <code>"Blue-Pen"</code>، واجعل <code>normalize</code> تبدّل الشرطة فراغاً بالدالة <code>strings.ReplaceAll</code>. ينجح السطران الأخيران، وتفقد لينا أحد المنتجين لأن دالتها لم تتغير.', language: 'go', file: 'main.go', command: 'go run main.go', output: "three functions, Lina: [\"blue pen\" \"red pen\"]\nthree functions, Omar: []\none door, Lina: [\"Blue Pen\" \"Red Pen\"]\none door, Omar: [\"Blue Pen\" \"Red Pen\"]", code: "// Product search, twice: three small functions the caller must\n// combine, then one method that combines them itself.\n// One file, standard library only.\npackage main\n\nimport (\n\t\"fmt\"\n\t\"strings\"\n)\n\n// Shallow: each function is small, and the caller must know\n// which to call, in what order, and on what.\n\nfunc Normalize(s string) string {\n\treturn strings.ToLower(strings.TrimSpace(s))\n}\n\nfunc Build(names []string) map[string][]string {\n\tindex := map[string][]string{}\n\tfor _, name := range names {\n\t\tfor _, word := range strings.Fields(name) {\n\t\t\tindex[word] = append(index[word], name)\n\t\t}\n\t}\n\treturn index\n}\n\nfunc Lookup(index map[string][]string, word string) []string {\n\treturn index[word]\n}\n\n// Deep: one door. The steps and their order stay behind it.\n\ntype Catalog struct{ index map[string][]string }\n\nfunc NewCatalog(names []string) *Catalog {\n\tc := &Catalog{index: map[string][]string{}}\n\tfor _, name := range names {\n\t\tfor _, word := range strings.Fields(normalize(name)) {\n\t\t\tc.index[word] = append(c.index[word], name)\n\t\t}\n\t}\n\treturn c\n}\n\n// Search returns the names that contain the word, in any case.\nfunc (c *Catalog) Search(query string) []string {\n\treturn c.index[normalize(query)]\n}\n\nfunc normalize(s string) string {\n\treturn strings.ToLower(strings.TrimSpace(s))\n}\n\nfunc main() {\n\tnames := []string{\"Blue Pen\", \"Red Pen\", \"Notebook\"}\n\n\t// Lina wrote the functions and knows the unwritten rule.\n\tvar clean []string\n\tfor _, name := range names {\n\t\tclean = append(clean, Normalize(name))\n\t}\n\tlina := Lookup(Build(clean), Normalize(\"Pen\"))\n\tfmt.Printf(\"three functions, Lina: %q\\n\", lina)\n\n\t// Omar has read the three signatures, nothing more.\n\tomar := Lookup(Build(names), \"pen\")\n\tfmt.Printf(\"three functions, Omar: %q\\n\", omar)\n\n\tcatalog := NewCatalog(names)\n\tfmt.Printf(\"one door, Lina: %q\\n\", catalog.Search(\"Pen\"))\n\tfmt.Printf(\"one door, Omar: %q\\n\", catalog.Search(\"pen\"))\n}"}
  ]
  });
  /* books:software-design:lab:end */
})();
