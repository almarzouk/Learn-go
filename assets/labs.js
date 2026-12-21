/* Hand-built labs for key lessons and the home page diagram. Every state shown here was checked against a real Go run. */
(() => {
  const L = window.GoLab.labs;
  const S = window.GoLab.scenes;
  const cellsRow = (prefix, y, values, opts = {}) => {
    const items = {};
    values.forEach((value, i) => {
      items[prefix + i] = {kind: 'box', x: (opts.x0 ?? 80) + i * (opts.dx ?? 72), y, w: opts.w ?? 62, h: opts.h ?? 46, text: value, sub: opts.sub === false ? null : '[' + i + ']', hide: opts.hide?.(i) ?? false, dim: false, cls: opts.cls?.(i) || ''};
    });
    return items;
  };
  const code = (lines, x, y, w, title = 'main.go') => ({kind: 'code', x, y, w, lines, title, hl: 0});

  /* ---------- Home: the Go platform at a glance ---------- */
  S.platform = {
    view: [640, 500],
    label: 'رسم تفاعلي لمكوّنات Go التي يغطيها المنهج',
    items: {
      e1: {kind: 'edge', from: 'runtime', to: 'g', cls: 'flow', arrow: false},
      e2: {kind: 'edge', from: 'runtime', to: 'chan', cls: 'flow', arrow: false},
      e3: {kind: 'edge', from: 'runtime', to: 'heap', cls: 'flow', arrow: false},
      e4: {kind: 'edge', from: 'runtime', to: 'http', cls: 'flow', arrow: false},
      e5: {kind: 'edge', from: 'http', to: 'db', cls: 'flow muted', arrow: false},
      e6: {kind: 'edge', from: 'runtime', to: 'test', cls: 'flow muted', arrow: false},
      e7: {kind: 'edge', from: 'chan', to: 'ai', cls: 'flow muted', arrow: false},
      g: {kind: 'tile', x: 130, y: 92, w: 124, top: 'G1 G2 G3', label: 'Goroutines', info: 'وحدات تنفيذ خفيفة يجدولها runtime على خيوط النظام. تبدأها بكلمة go.'},
      chan: {kind: 'tile', x: 500, y: 92, w: 112, top: 'chan', label: 'القنوات', info: 'أنابيب آمنة تمرر القيم بين goroutines وتنسق توقيتها.'},
      runtime: {kind: 'tile', x: 318, y: 215, w: 156, d: 24, top: 'Go', topSize: 30, cls: 'on', label: 'Go runtime', info: 'المجدول وجامع القمامة وإدارة الذاكرة، ويعمل داخل كل برنامج Go مترجم.'},
      heap: {kind: 'tile', x: 112, y: 330, w: 116, top: 'heap', cls: 'teal', label: 'الذاكرة وGC', info: 'المكدس والكومة وتحليل الهروب وجمع القمامة المتزامن.'},
      http: {kind: 'tile', x: 512, y: 322, w: 118, top: 'net/http', label: 'خوادم HTTP', info: 'معالجات ووسطاء وواجهات REST من المكتبة القياسية.'},
      db: {kind: 'tile', x: 575, y: 440, w: 78, top: 'SQL', cls: 'teal', label: '', info: 'PostgreSQL عبر database/sql وpgx مع معاملات وفهارس.'},
      test: {kind: 'tile', x: 318, y: 405, w: 104, top: 'go test', cls: 'ok', label: 'الاختبار', info: 'go test والاختبارات الجدولية والتشويش وكاشف السباقات.'},
      ai: {kind: 'tile', x: 598, y: 205, w: 62, top: 'AI', label: '', info: 'التضمين والبحث الدلالي وRAG ومخرجات منظمة من نماذج اللغة.'},
      t1: {kind: 'token', x: 318, y: 223, r: 9, text: ''},
      t2: {kind: 'token', x: 318, y: 223, r: 9, text: '', cls: 'teal'}
    },
    async run(scene) {
      const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reduce) return;
      const routes = [['g', 'runtime'], ['runtime', 'heap'], ['runtime', 'http'], ['http', 'db'], ['chan', 'runtime'], ['runtime', 'test'], ['runtime', 'chan'], ['chan', 'ai']];
      const at = id => ({x: scene.props[id].x, y: scene.props[id].y + 8});
      let n = 0;
      while (document.body.contains(scene.svg)) {
        const [a, b] = routes[n % routes.length];
        const [c, d] = routes[(n + 3) % routes.length];
        await scene.set({t1: at(a), t2: at(c)}, 0);
        await Promise.all([scene.set({t1: at(b)}, 1400), scene.set({t2: at(d)}, 1400)]);
        await new Promise(r => setTimeout(r, 300));
        n++;
      }
    }
  };

  /* ---------- 01 · Slices ---------- */
  const sliceCode = ['ids := []int{101, 102}', 'ids = append(ids, 103)', 'ids = append(ids, 104)', 'window := ids[1:3]', 'window[0] = 9', 'snap := make([]int, len(ids))', 'copy(snap, ids)'];
  L['phases/01/lesson-26.html'] = {
    view: [760, 430],
    mobileView: [20, 0, 545, 430],
    mobileHide: ['src'],
    items: {
      hdr: {kind: 'zone', x: 28, y: 14, w: 252, h: 98, title: 'ids · رأس الشريحة'},
      ptr: {kind: 'box', x: 78, y: 74, w: 64, h: 38, text: 'ptr', cls: 'on'},
      len: {kind: 'box', x: 154, y: 74, w: 72, h: 38, text: 'len 2'},
      cap: {kind: 'box', x: 232, y: 74, w: 72, h: 38, text: 'cap 2'},
      whdr: {kind: 'zone', x: 300, y: 14, w: 252, h: 98, title: 'window', hide: true},
      wptr: {kind: 'box', x: 350, y: 74, w: 64, h: 38, text: 'ptr', cls: 'teal', hide: true},
      wlen: {kind: 'box', x: 426, y: 74, w: 72, h: 38, text: 'len 2', hide: true},
      wcap: {kind: 'box', x: 504, y: 74, w: 72, h: 38, text: 'cap 3', hide: true},
      ...cellsRow('a', 200, ['101', '102', '', ''], {hide: i => i > 1}),
      ...cellsRow('b', 330, ['', '', '', ''], {hide: () => true, cls: () => 'ghost'}),
      p1: {kind: 'edge', from: 'ptr', to: 'a0', cls: ''},
      p2: {kind: 'edge', from: 'wptr', to: 'b1', cls: 'teal', hide: true},
      lenA: {kind: 'span', x1: 49, x2: 183, y: 168, up: true, text: 'len = 2'},
      capA: {kind: 'span', x1: 49, x2: 183, y: 252, text: 'cap = 2'},
      cp: {kind: 'token', x: 80, y: 200, r: 13, text: '', hide: true},
      src: code(sliceCode, 410, 150, 330),
      lblA: {kind: 'text', x: 188, y: 290, text: '', tcls: 't-muted t-small'}
    },
    steps: [
      {
        title: 'شريحة فوق مصفوفة',
        learn: 'الرأس والمصفوفة الخلفية',
        body: '<p>الشريحة <code>ids</code> ليست القيم نفسها، بل <b>رأس صغير</b> من ثلاثة حقول: مؤشر إلى أول عنصر في مصفوفة خلفية، والطول <code>len</code>، والسعة <code>cap</code>.</p><p>القيمتان 101 و102 تعيشان في المصفوفة الخلفية، والرأس يصف النافذة التي تراها.</p>',
        insight: 'عند تمرير شريحة إلى دالة يُنسخ الرأس فقط. المصفوفة الخلفية تبقى مشتركة.',
        caption: ['ids', 'تشير إلى مصفوفة من عنصرين، فالطول والسعة كلاهما 2.'],
        frames: [{set: {src: {hl: 1}, a0: {pulse: true}, a1: {pulse: true}}}]
      },
      {
        title: 'append حين تمتلئ السعة',
        tag: 'حركة',
        learn: 'متى ينشئ append مصفوفة جديدة',
        body: '<p>لا يوجد مكان ثالث في المصفوفة الحالية. لذلك يحجز <code>append</code> مصفوفة <b>أكبر</b>، وينسخ القيم القديمة إليها، ثم يضع 103.</p><p>يعيد <code>append</code> رأساً جديداً يشير إلى المصفوفة الجديدة، ولهذا نكتب دائماً <code>ids = append(ids, …)</code>.</p>',
        insight: 'في هذا المثال تصبح السعة 4. قاعدة النمو تفصيل داخلي في runtime، فلا تبنِ منطقك على رقم محدد.',
        frames: [
          {set: {src: {hl: 2}, b0: {hide: false}, b1: {hide: false}, b2: {hide: false}, b3: {hide: false}, caption: ['مصفوفة جديدة', 'يحجز runtime مساحة لأربعة عناصر.']}, wait: 500},
          {set: {cp: {hide: false, x: 80, y: 200, text: '101'}}, ms: 0},
          {set: {cp: {x: 80, y: 330}, caption: ['نسخ', 'تنتقل القيم القديمة واحدة تلو الأخرى.']}, ms: 600, wait: 0},
          {set: {b0: {text: '101', cls: '', pulse: true}, cp: {x: 152, y: 200, text: '102'}}, ms: 0},
          {set: {cp: {x: 152, y: 330}}, ms: 600, wait: 0},
          {set: {b1: {text: '102', cls: '', pulse: true}, cp: {hide: true}}, ms: 0},
          {set: {b2: {text: '103', cls: 'on', pulse: true}, p1: {to: 'b0'}, len: {text: 'len 3', pulse: true}, cap: {text: 'cap 4', pulse: true}, a0: {dim: true}, a1: {dim: true}, lenA: {hide: true}, capA: {hide: true}, lblA: {text: 'القديمة: بلا مراجع', x: 292, y: 205}, caption: ['ids', 'صارت تشير إلى المصفوفة الجديدة: len 3 وcap 4.']}},
          {set: {lenB: {kind: 'span', x1: 49, x2: 255, y: 298, up: true, text: 'len = 3'}, capB: {kind: 'span', x1: 49, x2: 327, y: 384, text: 'cap = 4'}}}
        ]
      },
      {
        title: 'append ضمن السعة',
        learn: 'الإضافة دون نسخ',
        body: '<p>بقي مكان واحد، فيكتب <code>append</code> القيمة 104 في المصفوفة نفسها ويزيد الطول فقط. لا نسخ ولا مصفوفة جديدة.</p>',
        insight: 'إذا عرفت العدد مسبقاً فاحجز السعة مرة واحدة: <code>make([]int, 0, n)</code>.',
        caption: ['ids', 'len 4 وcap 4: الشريحة ممتلئة الآن.'],
        frames: [{set: {src: {hl: 3}, b2: {cls: ''}, b3: {text: '104', cls: 'on', pulse: true}, len: {text: 'len 4', pulse: true}, lenB: {x2: 327, text: 'len = 4'}}}]
      },
      {
        title: 'نافذة من الوسط',
        tag: 'حركة',
        learn: 'القطع ومشاركة المصفوفة',
        body: '<p>التعبير <code>ids[1:3]</code> يصنع رأساً ثانياً يبدأ عند الفهرس 1 ويتوقف قبل 3. لا تُنسخ أي قيمة.</p><p>الطول 2، والسعة 3 لأنها تمتد من بداية النافذة حتى نهاية المصفوفة الخلفية.</p>',
        insight: 'البداية شاملة والنهاية غير شاملة: <code>[1:3]</code> تعني الفهرسين 1 و2.',
        caption: ['window', 'تشير إلى الفهرس 1 من المصفوفة نفسها.'],
        frames: [
          {set: {src: {hl: 4}, b3: {cls: ''}, whdr: {hide: false}, wptr: {hide: false}, wlen: {hide: false}, wcap: {hide: false}}, wait: 200},
          {set: {p2: {hide: false}, b1: {cls: 'teal', pulse: true}, b2: {cls: 'teal', pulse: true}, lenB: {x1: 121, x2: 255, text: 'len(window) = 2'}, capB: {x1: 121, x2: 327, text: 'cap(window) = 3'}}}
        ]
      },
      {
        title: 'الكتابة عبر النافذة',
        tag: 'تحذير',
        tagClass: 'warn',
        learn: 'أثر التعديل على الأصل',
        body: '<p>الإسناد <code>window[0] = 9</code> يكتب في الخانة ذات الفهرس 1 من المصفوفة الخلفية، فيظهر التغيير عند <code>ids</code> أيضاً.</p>',
        insight: 'هذا مصدر أخطاء شائع: شريحتان تبدوان منفصلتين لكنهما تشتركان في البيانات.',
        caption: ['ids', 'صارت [101 9 103 104] دون أن نلمسها مباشرة.'],
        frames: [{set: {src: {hl: 5}, b1: {text: '9', cls: 'bad', pulse: true}}}]
      },
      {
        title: 'نسخة مستقلة بـ copy',
        tag: 'حل',
        tagClass: 'ok',
        learn: 'make وcopy للفصل',
        body: '<p>حين يحتاج المستهلك بيانات لا تتأثر بالتعديل، احجز مصفوفة جديدة بـ <code>make</code> ثم انسخ القيم بـ <code>copy</code>.</p><p>تنسخ <code>copy</code> عدداً يساوي أصغر الطولين، وتعيده.</p>',
        insight: 'النسخ سطحي: إذا كانت العناصر مؤشرات أو شرائح فستشترك النسختان في ما تشير إليه.',
        caption: ['snap', 'مصفوفة جديدة؛ تعديلها لا يغير ids.'],
        frames: [
          {set: {src: {hl: 6}, a0: {hide: true}, a1: {hide: true}, lblA: {hide: true}, whdr: {hide: true}, wptr: {hide: true}, wlen: {hide: true}, wcap: {hide: true}, p2: {hide: true}, b1: {cls: ''}, b2: {cls: ''}, hdr2: {kind: 'zone', x: 300, y: 14, w: 252, h: 98, title: 'snap'}, sptr: {kind: 'box', x: 350, y: 74, w: 64, h: 38, text: 'ptr', cls: 'ok'}, slen: {kind: 'box', x: 426, y: 74, w: 72, h: 38, text: 'len 4'}, scap: {kind: 'box', x: 504, y: 74, w: 72, h: 38, text: 'cap 4'}}, wait: 200},
          {set: {...cellsRow('a', 200, ['101', '9', '103', '104'], {cls: () => 'ok'}), p3: {kind: 'edge', from: 'sptr', to: 'a0', cls: 'teal'}, src: {hl: 7}, caption: ['copy', 'نسخت 4 قيم إلى المصفوفة الجديدة.']}}
        ]
      }
    ]
  };
})();
