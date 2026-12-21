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

  const std = (spec) => ({view: [760, 420], mobileView: [0, 0, 440, 420], mobileHide: ['src'], ...spec});
  const src = (lines, y = 96, title = 'main.go') => code(lines, 452, y, 292, title);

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


  /* ---------- 01 · Introduction: from source to running program ---------- */
  L['phases/01/lesson-01.html'] = std({
    items: {
      e1: {kind: 'edge', from: 'file', to: 'build', cls: 'muted', label: 'go build'},
      e2: {kind: 'edge', from: 'build', to: 'bin', cls: 'muted'},
      e3: {kind: 'edge', from: 'bin', to: 'run', cls: 'muted', label: './dispatch'},
      file: {kind: 'tile', x: 110, y: 105, w: 110, top: '.go', label: 'main.go', sub: 'نص تقرؤه أنت'},
      build: {kind: 'tile', x: 320, y: 105, w: 110, top: 'go', label: 'المترجم', sub: 'يفحص الأنواع'},
      bin: {kind: 'tile', x: 320, y: 290, w: 110, top: '01', label: 'dispatch', sub: 'ملف تنفيذي'},
      run: {kind: 'tile', x: 110, y: 290, w: 110, top: '>_', label: 'التشغيل', sub: 'عملية في النظام'},
      tok: {kind: 'token', x: 110, y: 112, r: 12, text: '', hide: true},
      err: {kind: 'box', x: 320, y: 200, w: 240, h: 40, text: 'undefined: fmt.Printn', cls: 'bad', hide: true},
      out: {kind: 'term', x: 452, y: 300, w: 292, lines: [], title: 'terminal'},
      src: src(['package main', '', 'import "fmt"', '', 'func main() {', '\tfmt.Println("Order received")', '}'], 70)
    },
    steps: [
      {title: 'الملف المصدري', learn: 'ما الذي تكتبه أنت', body: '<p>تكتب البرنامج في ملف نصي ينتهي بـ <code>.go</code>. السطر الأول <code>package main</code> يعلن أن هذه حزمة برنامج تنفيذي، و<code>func main</code> هي نقطة البداية.</p>', insight: 'الملف المصدري لا يعمل بنفسه. يجب أن يتحول أولاً إلى ملف تنفيذي.', caption: ['main.go', 'نص يقرؤه البشر والمترجم.'], frames: [{set: {file: {cls: 'on'}, src: {hl: 1}}}]},
      {title: 'الترجمة بـ go build', tag: 'حركة', learn: 'دور المترجم', body: '<p>يقرأ <code>go build</code> الملف، ويتحقق من الأنواع والاستيرادات، ثم يحوّل الكود إلى تعليمات آلة للمنصة المستهدفة.</p>', insight: 'التحقق من الأنواع يحدث قبل التشغيل، فكثير من الأخطاء لا يصل إلى المستخدم أصلاً.', caption: ['go build', 'يحوّل النص إلى تعليمات آلة.'], frames: [{set: {tok: {hide: false, x: 110, y: 112}, src: {hl: 6}}, ms: 0}, {set: {tok: {x: 320, y: 112}, e1: {cls: 'flow'}}, ms: 900}, {set: {build: {cls: 'on', pulse: true}, file: {cls: ''}}}]},
      {title: 'خطأ بناء', tag: 'تحذير', tagClass: 'warn', learn: 'الفرق بين خطأ البناء والتشغيل', body: '<p>لو كتبت <code>fmt.Printn</code> بدل <code>fmt.Println</code> يتوقف المترجم ويطبع الخطأ مع رقم السطر. لا ينتج ملف تنفيذي.</p>', insight: 'خطأ البناء يُكتشف قبل التشغيل. أما النتيجة الخاطئة من برنامج صحيح البناء فتحتاج اختبارات.', caption: ['خطأ بناء', 'المترجم يرفض البرنامج ولا ينتج binary.'], frames: [{set: {build: {cls: 'bad', pulse: true}, err: {hide: false}, tok: {cls: 'bad'}}}]},
      {title: 'الملف التنفيذي', learn: 'ما الذي ينتجه البناء', body: '<p>بعد تصحيح الخطأ ينتج <code>go build -o dispatch</code> ملفاً تنفيذياً واحداً يحتوي البرنامج ومكتبة التشغيل. يمكنك نسخه إلى جهاز من النظام نفسه وتشغيله دون تثبيت Go.</p>', insight: '<code>go run</code> يبني في مجلد مؤقت ثم يشغّل، وهو مناسب أثناء التطوير فقط.', caption: ['dispatch', 'ملف واحد جاهز للتشغيل.'], frames: [{set: {err: {hide: true}, build: {cls: 'on'}, tok: {cls: ''}}, ms: 0}, {set: {tok: {x: 320, y: 297}, e2: {cls: 'flow'}, e1: {cls: 'muted'}}, ms: 900}, {set: {bin: {cls: 'teal', pulse: true}, build: {cls: ''}}}]},
      {title: 'التشغيل والناتج', tag: 'نتيجة', tagClass: 'ok', learn: 'تشغيل البرنامج وقراءة الناتج', body: '<p>يشغّل النظام الملف التنفيذي كعملية. تبدأ من <code>main</code>، تطبع السطر، ثم تنتهي برمز خروج 0.</p>', insight: 'رمز الخروج 0 يعني النجاح. استخدم <code>os.Exit(1)</code> لتبلغ السكربتات بفشل.', caption: ['الناتج', 'Order received'], frames: [{set: {tok: {x: 110, y: 297}, e3: {cls: 'flow'}, e2: {cls: 'muted'}}, ms: 900}, {set: {run: {cls: 'ok', pulse: true}, tok: {hide: true}, out: {lines: ['$ ./dispatch', 'Order received']}}}]}
    ]
  });

  /* ---------- 01 · Variables ---------- */
  L['phases/01/lesson-11.html'] = std({
    items: {
      mem: {kind: 'zone', x: 20, y: 30, w: 410, h: 360, title: 'الذاكرة'},
      name: {kind: 'box', x: 120, y: 120, w: 150, h: 50, title: 'name · string', text: '"Lina"', hide: true},
      age: {kind: 'box', x: 330, y: 120, w: 120, h: 50, title: 'age · int', text: '30', hide: true},
      active: {kind: 'box', x: 120, y: 250, w: 150, h: 50, title: 'active · bool', text: 'false', hide: true},
      bad: {kind: 'box', x: 330, y: 250, w: 150, h: 50, title: 'age = "31"', text: 'خطأ بناء', cls: 'bad', hide: true},
      src: src(['var name string = "Lina"', 'age := 30', 'var active bool', 'age = age + 1', '// age = "31"  // compile error'], 110)
    },
    steps: [
      {title: 'إعلان بنوع صريح', learn: 'var مع نوع وقيمة', body: '<p><code>var name string = "Lina"</code> يحجز مكاناً اسمه <code>name</code> لا يقبل إلا نصوصاً، ويضع فيه القيمة.</p>', insight: 'اسم المتغير ونوعه ثابتان طوال عمره. القيمة وحدها تتغير.', caption: ['name', 'صندوق من نوع string يحمل "Lina".'], frames: [{set: {name: {hide: false, pulse: true}, src: {hl: 1}}}]},
      {title: 'الإعلان المختصر :=', learn: 'استنتاج النوع', body: '<p><code>age := 30</code> يعلن المتغير ويستنتج نوعه من القيمة: الرقم الصحيح 30 يجعل النوع <code>int</code>.</p><p>يعمل <code>:=</code> داخل الدوال فقط.</p>', caption: ['age', 'استنتج المترجم النوع int.'], frames: [{set: {age: {hide: false, pulse: true}, src: {hl: 2}}}]},
      {title: 'القيمة الصفرية', learn: 'المتغير دون قيمة أولية', body: '<p><code>var active bool</code> بلا قيمة لا يترك المتغير فارغاً؛ تضع Go القيمة الصفرية لنوعه: <code>false</code> للمنطقي، و0 للأرقام، و"" للنصوص.</p>', insight: 'لا توجد في Go متغيرات غير مهيأة. هذا يمنع فئة كاملة من الأخطاء.', caption: ['active', 'القيمة الصفرية لـ bool هي false.'], frames: [{set: {active: {hide: false, pulse: true}, src: {hl: 3}}}]},
      {title: 'إعادة الإسناد', tag: 'حركة', learn: 'تغيير القيمة لا النوع', body: '<p><code>age = age + 1</code> يقرأ القيمة الحالية 30، ويحسب 31، ثم يكتبها في الصندوق نفسه. نستخدم <code>=</code> لأن المتغير موجود.</p>', caption: ['age', 'القيمة الآن 31.'], frames: [{set: {src: {hl: 4}, age: {cls: 'on'}}, wait: 300}, {set: {age: {text: '31', pulse: true}}}]},
      {title: 'النوع لا يتغير', tag: 'تحذير', tagClass: 'warn', learn: 'أخطاء الأنواع وقت البناء', body: '<p>محاولة <code>age = "31"</code> ترفضها Go عند البناء: لا يمكن وضع نص في صندوق من نوع <code>int</code>.</p>', insight: 'حوّل صراحة عند الحاجة، مثل <code>strconv.Itoa(age)</code> لتحويل الرقم إلى نص.', caption: ['خطأ بناء', 'cannot use "31" (untyped string constant) as int value in assignment'], frames: [{set: {src: {hl: 5}, age: {cls: ''}, bad: {hide: false, pulse: true}}}]}
    ]
  });

  /* ---------- 01 · Bytes and runes ---------- */
  const bytes = ['D8', 'B3', 'D9', '84', 'D8', 'A7', 'D9', '85'];
  const runeX = k => 72 + k * 104;
  L['phases/01/lesson-18.html'] = std({
    items: {
      ...Object.fromEntries(bytes.map((b, i) => ['b' + i, {kind: 'box', x: 46 + i * 52, y: 300, w: 46, h: 44, text: b, sub: String(i), cls: ''}])),
      ...Object.fromEntries(['س', 'ل', 'ا', 'م'].map((r, k) => ['r' + k, {kind: 'box', x: runeX(k) + 0, y: 150, w: 92, h: 52, text: r, hide: true, title: ['U+0633', 'U+0644', 'U+0627', 'U+0645'][k]}])),
      ...Object.fromEntries([0, 1, 2, 3].map(k => ['l' + k, {kind: 'span', x1: 25 + k * 104, x2: 121 + k * 104, y: 262, up: true, text: '', hide: true}])),
      lenL: {kind: 'text', x: 225, y: 390, text: 'len(s) = 8 بايت', tcls: 't-accent'},
      cur: {kind: 'token', x: 46, y: 238, r: 13, text: 'i', hide: true},
      src: src(['s := "سلام"', 'len(s)        // 8', 'utf8.RuneCountInString(s) // 4', 'for i, r := range s {', '\tfmt.Println(i, string(r))', '}', 's[0]          // 0xD8, byte'], 96)
    },
    steps: [
      {title: 'النص بايتات', learn: 'string سلسلة بايتات UTF-8', body: '<p>النص في Go سلسلة <b>بايتات</b> بترميز UTF-8. كلمة «سلام» أربعة حروف، لكنها تشغل 8 بايتات لأن كل حرف عربي هنا يحتاج بايتين.</p><p>لهذا تعيد <code>len(s)</code> القيمة 8 لا 4.</p>', insight: 'الفهارس هنا من اليسار إلى اليمين كما تُخزن في الذاكرة، لا كما تُقرأ الكلمة.', caption: ['len(s)', 'تعدّ البايتات: 8.'], frames: [{set: {src: {hl: 2}, ...Object.fromEntries(bytes.map((b, i) => ['b' + i, {pulse: true}]))}}]},
      {title: 'الحروف runes', tag: 'حركة', learn: 'rune نقطة يونيكود', body: '<p>كل حرف هو نقطة يونيكود من نوع <code>rune</code> (اسم بديل لـ <code>int32</code>). الحرف «س» رقمه U+0633 ويُرمَّز ببايتين D8 B3.</p><p><code>utf8.RuneCountInString</code> تعدّ الحروف: 4.</p>', caption: ['RuneCountInString', '4 حروف فوق 8 بايتات.'], frames: [{set: {src: {hl: 3}, r0: {hide: false}, l0: {hide: false}, b0: {cls: 'teal'}, b1: {cls: 'teal'}}, ms: 400}, {set: {r1: {hide: false}, l1: {hide: false}, b2: {cls: 'on'}, b3: {cls: 'on'}}, ms: 400}, {set: {r2: {hide: false}, l2: {hide: false}, b4: {cls: 'teal'}, b5: {cls: 'teal'}}, ms: 400}, {set: {r3: {hide: false}, l3: {hide: false}, b6: {cls: 'on'}, b7: {cls: 'on'}, lenL: {text: '4 runes · 8 bytes'}}}]},
      {title: 'range يقفز بين الحروف', tag: 'حركة', learn: 'التكرار الصحيح على النص', body: '<p>عند التكرار بـ <code>for i, r := range s</code> تفك Go ترميز UTF-8 لك: <code>r</code> حرف كامل، و<code>i</code> فهرس أول بايت له. لذلك تأتي الفهارس 0 ثم 2 ثم 4 ثم 6.</p>', insight: 'استخدم range حين تعالج الحروف، لا حلقة على <code>len(s)</code>.', caption: ['range', 'i = 0, 2, 4, 6'], frames: [{set: {src: {hl: 4}, cur: {hide: false, x: 46, text: '0'}, r0: {cls: 'on', pulse: true}}, ms: 0, wait: 700}, {set: {cur: {x: 150, text: '2'}, r0: {cls: ''}, r1: {cls: 'on', pulse: true}}, ms: 500, wait: 600}, {set: {cur: {x: 254, text: '4'}, r1: {cls: ''}, r2: {cls: 'on', pulse: true}}, ms: 500, wait: 600}, {set: {cur: {x: 358, text: '6'}, r2: {cls: ''}, r3: {cls: 'on', pulse: true}}, ms: 500}]},
      {title: 'الفهرسة تعطي بايتاً', tag: 'تحذير', tagClass: 'warn', learn: 's[i] بايت لا حرف', body: '<p><code>s[0]</code> يعيد البايت الأول <code>0xD8</code> وهو نصف حرف فقط. طباعته كحرف تعطي رمزاً غير مفهوم.</p><p>إن احتجت الوصول بالموقع فحوّل أولاً: <code>[]rune(s)[0]</code> تعطي «س».</p>', insight: 'قصّ النص بفهارس بايت قد يقطع حرفاً عربياً في منتصفه.', caption: ['s[0]', '0xD8: بايت واحد من حرف السين.'], frames: [{set: {src: {hl: 7}, cur: {hide: true}, r3: {cls: ''}, b0: {cls: 'bad', pulse: true}, lenL: {text: 's[0] = 0xD8 ≠ "س"'}}}]}
    ]
  });

  /* ---------- 01 · Conditions ---------- */
  L['phases/01/lesson-21.html'] = std({
    items: {
      eA: {kind: 'edge', from: 'c1', to: 'rA', label: 'true', cls: 'muted'},
      eB: {kind: 'edge', from: 'c1', to: 'c2', label: 'false', cls: 'muted'},
      eC: {kind: 'edge', from: 'c2', to: 'rB', label: 'true', cls: 'muted'},
      eD: {kind: 'edge', from: 'c2', to: 'rC', label: 'false', cls: 'muted'},
      c1: {kind: 'tile', x: 130, y: 90, w: 130, top: '>= 90', label: 'score >= 90؟'},
      c2: {kind: 'tile', x: 130, y: 255, w: 130, top: '>= 60', label: 'score >= 60؟'},
      rA: {kind: 'box', x: 345, y: 98, w: 120, h: 46, text: 'excellent'},
      rB: {kind: 'box', x: 345, y: 263, w: 120, h: 46, text: 'pass'},
      rC: {kind: 'box', x: 130, y: 385, w: 120, h: 40, text: 'fail'},
      tok: {kind: 'token', x: 40, y: 98, w: 64, r: 15, text: '95'},
      src: src(['if score >= 90 {', '\tgrade = "excellent"', '} else if score >= 60 {', '\tgrade = "pass"', '} else {', '\tgrade = "fail"', '}'], 110)
    },
    steps: [
      {title: 'الشرط الأول', learn: 'كيف يُقيَّم if', body: '<p>يقيّم <code>if</code> تعبيراً منطقياً. حين تكون الدرجة 95 يتحقق الشرط الأول، فينفّذ فرعه وحده ويتجاوز الباقي.</p>', insight: 'الشرط في Go يجب أن يكون bool صريحاً؛ لا تُعامل الأرقام أو النصوص كصواب أو خطأ.', caption: ['score = 95', 'الشرط الأول صحيح.'], frames: [{set: {tok: {x: 130, y: 70}, src: {hl: 1}}, ms: 700}, {set: {c1: {cls: 'ok'}, eA: {cls: 'flow'}, tok: {x: 345, y: 60}}, ms: 800}, {set: {rA: {cls: 'ok', pulse: true}, src: {hl: 2}}}]},
      {title: 'الانتقال إلى else if', tag: 'حركة', learn: 'ترتيب الفروع', body: '<p>مع الدرجة 72 يفشل الشرط الأول، فتنتقل Go إلى <code>else if</code>. هذا الشرط يتحقق، فتكون النتيجة pass.</p>', insight: 'رتّب الشروط من الأضيق إلى الأوسع. لو بدأت بـ <code>>= 60</code> لما وصلت الدرجة 95 إلى excellent.', caption: ['score = 72', 'الأول خطأ، الثاني صحيح.'], frames: [{set: {tok: {x: 40, y: 98, text: '72'}, c1: {cls: ''}, rA: {cls: ''}, eA: {cls: 'muted'}}, ms: 0}, {set: {tok: {x: 130, y: 70}, src: {hl: 1}}, ms: 700}, {set: {c1: {cls: 'bad'}, eB: {cls: 'flow'}, tok: {x: 130, y: 235}, src: {hl: 3}}, ms: 900}, {set: {c2: {cls: 'ok'}, eC: {cls: 'flow'}, tok: {x: 345, y: 225}}, ms: 800}, {set: {rB: {cls: 'ok', pulse: true}, src: {hl: 4}}}]},
      {title: 'الفرع الأخير else', learn: 'الحالة الافتراضية', body: '<p>مع الدرجة 40 يفشل الشرطان، فينفذ فرع <code>else</code>. وجود else يضمن أن لكل قيمة نتيجة.</p>', caption: ['score = 40', 'لا شرط تحقق، فيعمل else.'], frames: [{set: {tok: {x: 40, y: 98, text: '40'}, c1: {cls: ''}, c2: {cls: ''}, rB: {cls: ''}, eB: {cls: 'muted'}, eC: {cls: 'muted'}}, ms: 0}, {set: {tok: {x: 130, y: 70}, src: {hl: 1}}, ms: 600}, {set: {c1: {cls: 'bad'}, eB: {cls: 'flow'}, tok: {x: 130, y: 235}, src: {hl: 3}}, ms: 800}, {set: {c2: {cls: 'bad'}, eD: {cls: 'flow'}, tok: {x: 220, y: 385}, src: {hl: 5}}, ms: 800}, {set: {rC: {cls: 'bad', pulse: true}, src: {hl: 6}}}]}
    ]
  });

  /* ---------- 01 · For loops ---------- */
  L['phases/01/lesson-23.html'] = std({
    items: {
      e1: {kind: 'edge', from: 'cond', to: 'body', label: 'true', cls: 'muted'},
      e2: {kind: 'edge', from: 'body', to: 'post', cls: 'muted', bend: 0},
      e3: {kind: 'edge', from: 'post', to: 'cond', cls: 'muted', bend: 0},
      e4: {kind: 'edge', from: 'cond', to: 'done', label: 'false', cls: 'muted'},
      cond: {kind: 'tile', x: 110, y: 120, w: 120, top: 'i < 3', label: 'الشرط'},
      body: {kind: 'tile', x: 330, y: 120, w: 120, top: 'sum+=i', label: 'الجسم'},
      post: {kind: 'tile', x: 330, y: 270, w: 120, top: 'i++', label: 'الخطوة'},
      done: {kind: 'box', x: 110, y: 290, w: 130, h: 44, text: 'Println(sum)'},
      vi: {kind: 'box', x: 70, y: 380, w: 70, h: 40, title: 'i', text: '—'},
      vs: {kind: 'box', x: 170, y: 380, w: 70, h: 40, title: 'sum', text: '0'},
      out: {kind: 'term', x: 452, y: 260, w: 292, lines: []},
      src: src(['sum := 0', 'for i := 0; i < 3; i++ {', '\tsum += i', '}', 'fmt.Println(sum) // 3'], 96)
    },
    steps: [
      {title: 'البداية', learn: 'أجزاء for الثلاثة', body: '<p>حلقة <code>for</code> الكلاسيكية لها ثلاثة أجزاء: تهيئة <code>i := 0</code> تعمل مرة واحدة، وشرط <code>i &lt; 3</code> يُفحص قبل كل دورة، وخطوة <code>i++</code> بعد كل دورة.</p>', insight: 'for هي الحلقة الوحيدة في Go. تكتب بها while واللانهائية أيضاً.', caption: ['i := 0', 'التهيئة تحدث مرة واحدة.'], frames: [{set: {src: {hl: 2}, vi: {text: '0', pulse: true}}}]},
      {title: 'الدورة الأولى', tag: 'حركة', learn: 'تسلسل شرط ثم جسم ثم خطوة', body: '<p>الشرط 0 &lt; 3 صحيح، فيعمل الجسم: <code>sum += 0</code>. ثم تزيد الخطوة <code>i</code> إلى 1 وتعود إلى الشرط.</p>', caption: ['i = 0', 'sum = 0 ثم i = 1'], frames: [{set: {cond: {cls: 'ok', pulse: true}, e1: {cls: 'flow'}}, wait: 400}, {set: {body: {cls: 'on', pulse: true}, src: {hl: 3}, vs: {text: '0', pulse: true}}, wait: 400}, {set: {e2: {cls: 'flow'}, post: {cls: 'on', pulse: true}, body: {cls: ''}, vi: {text: '1', pulse: true}, src: {hl: 2}}, wait: 400}, {set: {e3: {cls: 'flow'}, post: {cls: ''}, cond: {cls: ''}}}]},
      {title: 'الدورتان الثانية والثالثة', tag: 'حركة', learn: 'تراكم القيمة', body: '<p>مع <code>i = 1</code> يصبح <code>sum</code> = 1، ومع <code>i = 2</code> يصبح 3. بعد كل دورة تزيد الخطوة <code>i</code>.</p>', caption: ['sum', '0 + 1 + 2 = 3'], frames: [{set: {cond: {cls: 'ok', pulse: true}}, wait: 250}, {set: {body: {cls: 'on'}, src: {hl: 3}, vs: {text: '1', pulse: true}}, wait: 350}, {set: {body: {cls: ''}, post: {cls: 'on'}, vi: {text: '2', pulse: true}, src: {hl: 2}}, wait: 350}, {set: {post: {cls: ''}, cond: {cls: 'ok', pulse: true}}, wait: 250}, {set: {body: {cls: 'on'}, src: {hl: 3}, vs: {text: '3', pulse: true}}, wait: 350}, {set: {body: {cls: ''}, post: {cls: 'on'}, vi: {text: '3', pulse: true}, src: {hl: 2}}, wait: 350}, {set: {post: {cls: ''}, cond: {cls: ''}}}]},
      {title: 'الخروج من الحلقة', tag: 'نتيجة', tagClass: 'ok', learn: 'متى تتوقف الحلقة', body: '<p>الآن 3 &lt; 3 خطأ، فتخرج الحلقة دون تنفيذ الجسم، ويطبع البرنامج 3.</p>', insight: 'إذا نسيت الخطوة أو كتبت شرطاً لا يصبح خطأً أبداً فستدور الحلقة إلى الأبد.', caption: ['i = 3', 'الشرط خطأ، والناتج 3.'], frames: [{set: {cond: {cls: 'bad', pulse: true}, e1: {cls: 'muted'}, e2: {cls: 'muted'}, e3: {cls: 'muted'}, e4: {cls: 'flow'}}, wait: 400}, {set: {done: {cls: 'ok', pulse: true}, src: {hl: 5}, out: {lines: ['$ go run main.go', '3']}}}]}
    ]
  });

  /* ---------- 01 · Maps ---------- */
  const bucket = (i, text = '') => ({kind: 'box', x: 330, y: 70 + i * 82, w: 150, h: 50, title: 'دلو ' + i, text, cls: ''});
  L['phases/01/lesson-27.html'] = std({
    items: {
      eH: {kind: 'edge', from: 'hash', to: 'k2', cls: 'muted', hide: true},
      hash: {kind: 'tile', x: 130, y: 190, w: 130, top: 'hash', label: 'دالة التجزئة', sub: 'المفتاح ← رقم دلو'},
      k0: bucket(0), k1: bucket(1), k2: bucket(2), k3: bucket(3),
      key: {kind: 'token', x: 40, y: 80, w: 70, r: 15, text: '"tea"'},
      res: {kind: 'box', x: 130, y: 360, w: 170, h: 44, text: '', hide: true},
      src: src(['stock := map[string]int{}', 'stock["tea"] = 3', 'stock["milk"] = 5', 'v, ok := stock["coffee"]', '// v == 0, ok == false', 'delete(stock, "tea")'], 96)
    },
    steps: [
      {title: 'الإضافة إلى خريطة', learn: 'المفتاح والقيمة', body: '<p>الخريطة تربط مفتاحاً بقيمة. عند <code>stock["tea"] = 3</code> تحسب Go رقماً من المفتاح بدالة تجزئة، وتختار دلواً تخزن فيه الزوج.</p>', insight: 'الدلو المختار هنا للتوضيح. دالة التجزئة في Go عشوائية البذرة وتختلف بين التشغيلات.', caption: ['"tea"', 'التجزئة تختار الدلو 2.'], frames: [{set: {src: {hl: 2}, key: {x: 130, y: 150}}, ms: 700}, {set: {hash: {cls: 'on', pulse: true}, eH: {hide: false, to: 'k2', cls: 'flow'}}, wait: 300}, {set: {key: {x: 330, y: 234}}, ms: 700}, {set: {k2: {text: 'tea : 3', cls: 'teal', pulse: true}, key: {hide: true}, hash: {cls: ''}}}]},
      {title: 'مفتاح آخر', learn: 'كل مفتاح فريد', body: '<p><code>stock["milk"] = 5</code> يذهب إلى دلو آخر. لو أسندت إلى مفتاح موجود لاستُبدلت قيمته؛ المفاتيح في الخريطة فريدة.</p>', caption: ['"milk"', 'زوج جديد في الدلو 0.'], frames: [{set: {key: {hide: false, x: 40, y: 80, text: '"milk"'}, k2: {cls: ''}, eH: {hide: true}}, ms: 0}, {set: {src: {hl: 3}, key: {x: 130, y: 150}}, ms: 600}, {set: {hash: {cls: 'on', pulse: true}, eH: {hide: false, to: 'k0', cls: 'flow'}}, wait: 250}, {set: {key: {x: 330, y: 70}}, ms: 700}, {set: {k0: {text: 'milk : 5', cls: 'teal', pulse: true}, key: {hide: true}, hash: {cls: ''}}}]},
      {title: 'مفتاح غير موجود', tag: 'تحذير', tagClass: 'warn', learn: 'القيمة الصفرية وok', body: '<p>القراءة بمفتاح غير موجود لا تسبب خطأ؛ تعيد القيمة الصفرية للنوع، أي 0 هنا. لذلك تُستخدم الصيغة <code>v, ok := stock["coffee"]</code> لتعرف هل المفتاح موجود فعلاً.</p>', insight: 'لا تفترض أن 0 يعني «غير موجود». ربما خُزّن 0 فعلاً. افحص <code>ok</code>.', caption: ['"coffee"', 'v = 0 · ok = false'], frames: [{set: {key: {hide: false, x: 40, y: 80, text: '"coffee"', cls: 'muted'}, k0: {cls: ''}, eH: {hide: true}}, ms: 0}, {set: {src: {hl: 4}, key: {x: 130, y: 150}}, ms: 600}, {set: {hash: {cls: 'on', pulse: true}, eH: {hide: false, to: 'k1', cls: 'flow'}}, wait: 250}, {set: {key: {x: 330, y: 152}}, ms: 700}, {set: {k1: {cls: 'warn', pulse: true}, res: {hide: false, text: 'v = 0 · ok = false', cls: 'warn'}, src: {hl: 5}}}]},
      {title: 'الحذف', learn: 'delete وطول الخريطة', body: '<p><code>delete(stock, "tea")</code> يزيل الزوج. حذف مفتاح غير موجود لا يفعل شيئاً ولا يسبب خطأ.</p>', insight: 'ترتيب التكرار على خريطة بـ range غير مضمون. رتّب المفاتيح بنفسك إن احتجت ترتيباً ثابتاً.', caption: ['delete', 'بقي مفتاح واحد: len(stock) = 1'], frames: [{set: {key: {hide: true}, k1: {cls: ''}, res: {hide: true}, eH: {hide: true}, src: {hl: 6}, k2: {cls: 'bad', pulse: true}}, wait: 500}, {set: {k2: {text: '', cls: ''}, res: {hide: false, text: 'len(stock) = 1', cls: ''}}}]}
    ]
  });

  /* ---------- 01 · Functions and the call stack ---------- */
  L['phases/01/lesson-28.html'] = std({
    items: {
      stack: {kind: 'zone', x: 30, y: 30, w: 390, h: 360, title: 'مكدس الاستدعاءات'},
      fmain: {kind: 'box', x: 225, y: 330, w: 320, h: 70, title: 'main', text: 'total = ?'},
      fadd: {kind: 'box', x: 225, y: 230, w: 320, h: 70, title: 'add(a, b int) int', text: 'a = 2   b = 3', cls: 'teal', hide: true},
      ret: {kind: 'token', x: 225, y: 230, w: 54, r: 15, text: '5', hide: true},
      out: {kind: 'term', x: 452, y: 280, w: 292, lines: []},
      src: src(['func add(a, b int) int {', '\treturn a + b', '}', '', 'func main() {', '\ttotal := add(2, 3)', '\tfmt.Println(total)', '}'], 70)
    },
    steps: [
      {title: 'main تبدأ', learn: 'إطار الدالة', body: '<p>كل استدعاء دالة يحصل على <b>إطار</b> يحفظ معاملاته ومتغيراته المحلية. يبدأ البرنامج بإطار <code>main</code>.</p>', caption: ['main', 'الإطار الأول في المكدس.'], frames: [{set: {src: {hl: 5}, fmain: {cls: 'on', pulse: true}}}]},
      {title: 'الاستدعاء ينسخ المعاملات', tag: 'حركة', learn: 'التمرير بالقيمة', body: '<p><code>add(2, 3)</code> يضع إطاراً جديداً فوق main، ويُنسخ 2 و3 إلى المعاملين <code>a</code> و<code>b</code>.</p>', insight: 'Go تمرر كل شيء بالقيمة: الدالة تستلم نسخة. لتعديل متغير المستدعي مرر مؤشراً.', caption: ['add(2, 3)', 'إطار جديد فوق main.'], frames: [{set: {src: {hl: 6}, fmain: {cls: ''}}, wait: 200}, {set: {fadd: {hide: false, pulse: true}, src: {hl: 1}}}]},
      {title: 'الإرجاع وإزالة الإطار', tag: 'حركة', learn: 'قيمة الإرجاع', body: '<p><code>return a + b</code> يحسب 5 ويعيدها. يُزال إطار add، وتصل القيمة إلى <code>total</code> في main.</p>', caption: ['return', 'total = 5'], frames: [{set: {src: {hl: 2}, ret: {hide: false, x: 225, y: 230}}, wait: 300}, {set: {fadd: {hide: true}, ret: {x: 225, y: 330}}, ms: 700}, {set: {ret: {hide: true}, fmain: {text: 'total = 5', cls: 'ok', pulse: true}}}]},
      {title: 'استخدام النتيجة', tag: 'نتيجة', tagClass: 'ok', learn: 'تسلسل التنفيذ', body: '<p>تكمل main من السطر التالي وتطبع 5. حين تنتهي main ينتهي البرنامج.</p>', caption: ['Println', '5'], frames: [{set: {src: {hl: 7}, out: {lines: ['$ go run main.go', '5']}}}]}
    ]
  });

  /* ---------- 01 · Closures ---------- */
  L['phases/01/lesson-33.html'] = std({
    items: {
      stack: {kind: 'zone', x: 24, y: 24, w: 190, h: 370, title: 'المكدس'},
      heap: {kind: 'zone', x: 236, y: 24, w: 196, h: 370, title: 'الكومة'},
      fmain: {kind: 'box', x: 119, y: 340, w: 160, h: 56, title: 'main', text: 'next = ?'},
      fc: {kind: 'box', x: 119, y: 240, w: 160, h: 56, title: 'counter()', text: 'n = 0', cls: 'teal', hide: true},
      n: {kind: 'box', x: 334, y: 160, w: 140, h: 56, title: 'n (ملتقط)', text: '0', cls: 'teal', hide: true},
      fn: {kind: 'box', x: 334, y: 280, w: 140, h: 56, title: 'func literal', text: 'n++; return n', size: 'small', hide: true},
      eA: {kind: 'edge', from: 'fmain', to: 'fn', cls: 'teal', hide: true},
      eB: {kind: 'edge', from: 'fn', to: 'n', cls: '', hide: true},
      out: {kind: 'term', x: 452, y: 290, w: 292, lines: []},
      src: src(['func counter() func() int {', '\tn := 0', '\treturn func() int {', '\t\tn++', '\t\treturn n', '\t}', '}', 'next := counter()', 'fmt.Println(next(), next(), next())'], 60)
    },
    steps: [
      {title: 'دالة تصنع دالة', learn: 'الدوال قيم', body: '<p>تستدعي main الدالة <code>counter</code>، فيُنشأ المتغير <code>n</code> بقيمة 0.</p>', caption: ['counter()', 'n = 0'], frames: [{set: {src: {hl: 8}, fc: {hide: false, pulse: true}}, wait: 200}, {set: {src: {hl: 2}}}]},
      {title: 'الالتقاط', tag: 'حركة', learn: 'لماذا يبقى n حياً', body: '<p>الدالة المجهولة المعادة تستخدم <code>n</code>. لذلك لا يمكن أن يختفي n حين تنتهي counter؛ يضعه المترجم في الكومة، وتحتفظ الدالة بمرجع إليه.</p>', insight: 'الدالة مع المتغيرات التي تلتقطها تسمى closure. هي تلتقط المتغير نفسه لا نسخة من قيمته.', caption: ['closure', 'next تشير إلى دالة تحمل مرجعاً إلى n.'], frames: [{set: {src: {hl: 3}, n: {hide: false, pulse: true}, fn: {hide: false}, eB: {hide: false}}, wait: 300}, {set: {fc: {hide: true}, fmain: {text: 'next = func', cls: 'on'}, eA: {hide: false}, src: {hl: 8}}}]},
      {title: 'كل استدعاء يغيّر n', tag: 'حركة', learn: 'حالة محفوظة بين الاستدعاءات', body: '<p>كل <code>next()</code> يزيد n المحفوظ ويعيده: 1 ثم 2 ثم 3. القيمة تبقى بين الاستدعاءات.</p>', caption: ['next()', '1 2 3'], frames: [{set: {src: {hl: 4}, fn: {cls: 'on'}, n: {text: '1', pulse: true}}, wait: 500}, {set: {n: {text: '2', pulse: true}}, wait: 500}, {set: {n: {text: '3', pulse: true}, src: {hl: 9}, out: {lines: ['$ go run main.go', '1 2 3']}}}]},
      {title: 'عدّاد مستقل', learn: 'لكل استدعاء متغيره', body: '<p>استدعاء <code>counter()</code> مرة أخرى ينشئ <code>n</code> جديداً. العدّادان لا يتشاركان القيمة.</p>', insight: 'إذا التقطت goroutines متغيراً واحداً وكتبت فيه فأنت أمام سباق بيانات. احمه بقفل أو استخدم قنوات.', caption: ['other := counter()', 'n جديد يبدأ من 0.'], frames: [{set: {fn: {cls: ''}, n2: {kind: 'box', x: 334, y: 70, w: 140, h: 44, title: 'n آخر', text: '0', cls: 'ok'}}}]}
    ]
  });

  /* ---------- 01 · Pointers ---------- */
  L['phases/01/lesson-34.html'] = std({
    items: {
      x: {kind: 'box', x: 110, y: 110, w: 130, h: 56, title: 'x · int', text: '10', sub: '0xc000012080'},
      p: {kind: 'box', x: 330, y: 110, w: 150, h: 56, title: 'p · *int', text: '0xc000012080', size: 'small', hide: true},
      eP: {kind: 'edge', from: 'p', to: 'x', cls: '', hide: true},
      fr: {kind: 'box', x: 330, y: 270, w: 150, h: 56, title: 'double(n *int)', text: 'n = 0xc…080', size: 'small', cls: 'teal', hide: true},
      eF: {kind: 'edge', from: 'fr', to: 'x', cls: 'teal', hide: true},
      q: {kind: 'box', x: 110, y: 300, w: 130, h: 56, title: 'q · *int', text: 'nil', cls: 'ghost', hide: true},
      boom: {kind: 'box', x: 110, y: 385, w: 220, h: 36, text: 'panic: nil pointer dereference', size: 'small', cls: 'bad', hide: true},
      src: src(['x := 10', 'p := &x      // address of x', '*p = 20      // write through p', 'double(&x)   // x == 40', 'var q *int   // nil', 'fmt.Println(*q) // panic'], 96)
    },
    steps: [
      {title: 'المتغير وعنوانه', learn: 'كل متغير له عنوان', body: '<p>المتغير <code>x</code> صندوق في الذاكرة له قيمة 10 وعنوان. العنوان المعروض مثال؛ القيمة الفعلية تختلف بين التشغيلات.</p>', caption: ['x', 'القيمة 10 في عنوان محدد.'], frames: [{set: {src: {hl: 1}, x: {pulse: true}}}]},
      {title: 'أخذ العنوان &', tag: 'حركة', learn: 'المؤشر يحمل عنواناً', body: '<p><code>p := &amp;x</code> ينشئ مؤشراً نوعه <code>*int</code>. قيمته هي عنوان x، لا الرقم 10.</p>', caption: ['p', 'يشير إلى x.'], frames: [{set: {src: {hl: 2}, p: {hide: false, pulse: true}}, wait: 200}, {set: {eP: {hide: false, cls: 'flow'}}}]},
      {title: 'الكتابة عبر المؤشر *', tag: 'حركة', learn: 'فك الإشارة', body: '<p><code>*p = 20</code> يعني: اذهب إلى العنوان المخزن في p واكتب 20 هناك. يتغير <code>x</code> نفسه.</p>', insight: 'المؤشر يسمح لعدة أجزاء من البرنامج بتعديل القيمة نفسها. استخدمه حين تحتاج هذا فعلاً.', caption: ['*p = 20', 'تغيّر x إلى 20.'], frames: [{set: {src: {hl: 3}, p: {cls: 'on'}}, wait: 300}, {set: {x: {text: '20', cls: 'on', pulse: true}}}]},
      {title: 'تمرير مؤشر إلى دالة', learn: 'تعديل متغير المستدعي', body: '<p>الدالة <code>double(n *int)</code> تستلم نسخة من العنوان، لكن النسخة تشير إلى x نفسه. لذلك <code>*n *= 2</code> يغيّر x إلى 40.</p>', caption: ['double(&x)', 'x = 40'], frames: [{set: {src: {hl: 4}, p: {cls: ''}, eP: {cls: ''}, x: {cls: ''}, fr: {hide: false, pulse: true}}, wait: 200}, {set: {eF: {hide: false, cls: 'flow teal'}}, wait: 300}, {set: {x: {text: '40', cls: 'teal', pulse: true}}}]},
      {title: 'المؤشر nil', tag: 'تحذير', tagClass: 'warn', learn: 'فك إشارة nil', body: '<p>القيمة الصفرية للمؤشر هي <code>nil</code>: لا يشير إلى شيء. قراءة <code>*q</code> عندها تسبب panic وتوقف البرنامج.</p>', insight: 'افحص <code>if q != nil</code> حين يمكن أن يكون المؤشر فارغاً، أو صمم الدالة بحيث لا تستقبل nil.', caption: ['*q', 'panic: runtime error: invalid memory address or nil pointer dereference'], frames: [{set: {src: {hl: 5}, fr: {hide: true}, eF: {hide: true}, x: {cls: ''}, q: {hide: false, pulse: true}}, wait: 400}, {set: {src: {hl: 6}, q: {cls: 'bad'}, boom: {hide: false, pulse: true}}}]}
    ]
  });

  /* ---------- 01 · Value vs pointer receivers ---------- */
  L['phases/01/lesson-39.html'] = std({
    items: {
      c: {kind: 'box', x: 120, y: 120, w: 150, h: 56, title: 'c · Counter', text: 'N = 0'},
      copy: {kind: 'box', x: 330, y: 120, w: 150, h: 56, title: 'نسخة في IncValue', text: 'N = 0', cls: 'ghost', hide: true},
      ptr: {kind: 'box', x: 330, y: 280, w: 150, h: 56, title: 'c في IncPointer', text: '*Counter', cls: 'teal', hide: true},
      eC: {kind: 'edge', from: 'c', to: 'copy', label: 'نسخ', cls: 'muted', hide: true},
      eP: {kind: 'edge', from: 'ptr', to: 'c', cls: 'teal', hide: true},
      out: {kind: 'term', x: 452, y: 280, w: 292, lines: []},
      src: src(['type Counter struct{ N int }', '', 'func (c Counter) IncValue()    { c.N++ }', 'func (c *Counter) IncPointer() { c.N++ }', '', 'c := Counter{}', 'c.IncValue()   // c.N == 0', 'c.IncPointer() // c.N == 1'], 70)
    },
    steps: [
      {title: 'مستقبل بالقيمة', tag: 'حركة', learn: 'الطريقة تعمل على نسخة', body: '<p>في <code>func (c Counter) IncValue()</code> المستقبل قيمة. عند الاستدعاء تُنسخ البنية، وتزيد الطريقة الحقل في النسخة.</p>', caption: ['IncValue', 'تغيّرت النسخة فقط.'], frames: [{set: {src: {hl: 7}, eC: {hide: false, cls: 'flow muted'}, copy: {hide: false}}, wait: 400}, {set: {copy: {text: 'N = 1', pulse: true}}, wait: 600}, {set: {copy: {hide: true}, eC: {hide: true}, c: {pulse: true}, out: {lines: ['c.N after IncValue: 0']}}}]},
      {title: 'مستقبل بالمؤشر', tag: 'حركة', learn: 'الطريقة تعدّل الأصل', body: '<p>في <code>func (c *Counter) IncPointer()</code> تستلم الطريقة عنوان البنية الأصلية، فيصل التعديل إلى <code>c</code> نفسها.</p><p>تأخذ Go العنوان تلقائياً عند كتابة <code>c.IncPointer()</code> لأن c متغير قابل للعنونة.</p>', caption: ['IncPointer', 'c.N = 1'], frames: [{set: {src: {hl: 8}, ptr: {hide: false, pulse: true}, eP: {hide: false, cls: 'flow teal'}}, wait: 500}, {set: {c: {text: 'N = 1', cls: 'teal', pulse: true}, out: {lines: ['c.N after IncValue: 0', 'c.N after IncPointer: 1']}}}]},
      {title: 'متى تختار المؤشر', tag: 'قاعدة', tagClass: 'ok', learn: 'قاعدة الاختيار', body: '<p>اختر مستقبلاً بالمؤشر إذا كانت الطريقة تعدّل الحالة، أو كانت البنية كبيرة، أو تحتوي قفلاً. اجعل طرائق النوع متسقة: إن احتاجت واحدة مؤشراً فاجعلها كلها بمؤشر غالباً.</p>', insight: 'مجموعة طرائق <code>*Counter</code> تشمل الطريقتين، أما <code>Counter</code> فتشمل IncValue فقط. هذا يؤثر في تحقيق الواجهات.', caption: ['القاعدة', 'التعديل يحتاج مؤشراً.'], frames: [{set: {ptr: {cls: ''}, eP: {cls: 'muted'}, c: {cls: ''}}}]}
    ]
  });

  /* ---------- 01 · Interfaces ---------- */
  L['phases/01/lesson-40.html'] = std({
    items: {
      iface: {kind: 'zone', x: 30, y: 30, w: 250, h: 135, title: 'var s Shape'},
      typ: {kind: 'box', x: 95, y: 122, w: 100, h: 44, title: 'النوع', text: 'nil', cls: 'ghost'},
      val: {kind: 'box', x: 215, y: 122, w: 100, h: 44, title: 'القيمة', text: 'nil', cls: 'ghost'},
      rect: {kind: 'box', x: 350, y: 122, w: 120, h: 50, title: 'Rect', text: 'W 2 · H 3', hide: true},
      circ: {kind: 'box', x: 350, y: 220, w: 120, h: 50, title: 'Circle', text: 'R 1', hide: true},
      eV: {kind: 'edge', from: 'val', to: 'rect', cls: 'teal', hide: true},
      call: {kind: 'box', x: 155, y: 260, w: 220, h: 46, text: 's.Area()', hide: true},
      res: {kind: 'box', x: 155, y: 360, w: 250, h: 44, text: '', hide: true},
      src: src(['type Shape interface {', '\tArea() float64', '}', 'var s Shape        // s == nil', 's = &Rect{W: 2, H: 3}', 's.Area()           // 6', 'var r *Rect = nil', 's = r              // s != nil !'], 70)
    },
    steps: [
      {title: 'واجهة فارغة القيمة', learn: 'الواجهة زوج: نوع وقيمة', body: '<p>الواجهة تصف سلوكاً: أي نوع يملك <code>Area() float64</code> يحققها دون إعلان صريح. متغير الواجهة يحمل داخلياً <b>زوجاً</b>: النوع الفعلي والقيمة.</p><p>قبل الإسناد كلاهما فارغ، و<code>s == nil</code>.</p>', caption: ['var s Shape', 'النوع nil والقيمة nil.'], frames: [{set: {src: {hl: 4}, typ: {pulse: true}, val: {pulse: true}}}]},
      {title: 'إسناد نوع حقيقي', tag: 'حركة', learn: 'التحقيق الضمني', body: '<p><code>s = &amp;Rect{2, 3}</code> يملأ الزوج: النوع <code>*Rect</code>، والقيمة مؤشر إلى البنية.</p>', caption: ['s', '(*Rect, 0xc…)'], frames: [{set: {src: {hl: 5}, rect: {hide: false, pulse: true}}, wait: 300}, {set: {typ: {text: '*Rect', cls: 'teal', pulse: true}, val: {text: '0xc…', cls: 'teal', pulse: true}, eV: {hide: false, cls: 'flow teal'}}}]},
      {title: 'الاستدعاء الديناميكي', tag: 'حركة', learn: 'كيف تُختار الطريقة', body: '<p><code>s.Area()</code> ينظر إلى النوع المخزن ليجد طريقة Area الخاصة بـ <code>*Rect</code> ويستدعيها على القيمة. الناتج 6.</p>', insight: 'اكتب الدوال لتستقبل واجهات صغيرة، وأعد أنواعاً محددة. هكذا يسهل الاستبدال في الاختبارات.', caption: ['s.Area()', '6'], frames: [{set: {src: {hl: 6}, call: {hide: false, pulse: true}}, wait: 300}, {set: {rect: {cls: 'on', pulse: true}}, wait: 300}, {set: {res: {hide: false, text: 'Area() = 6', cls: 'ok', pulse: true}}}]},
      {title: 'فخ nil المغلف', tag: 'تحذير', tagClass: 'warn', learn: 'واجهة تحمل مؤشراً nil', body: '<p>إذا أسندت مؤشراً قيمته nil إلى الواجهة يصبح الزوج <code>(*Rect, nil)</code>. النوع ليس فارغاً، لذلك <code>s != nil</code> رغم أن المؤشر nil.</p>', insight: 'هذا سبب شائع لأخطاء «err != nil» غير المتوقعة. أعد <code>nil</code> صريحاً بدل مؤشر خطأ فارغ.', caption: ['s == nil ?', 'false: النوع *Rect موجود.'], frames: [{set: {src: {hl: 8}, call: {hide: true}, res: {hide: true}, rect: {hide: true, cls: ''}, eV: {hide: true}, val: {text: 'nil', cls: 'bad', pulse: true}, typ: {text: '*Rect', cls: 'warn', pulse: true}}, wait: 400}, {set: {res: {hide: false, text: 's != nil  ← النوع موجود', cls: 'warn', pulse: true}}}]}
    ]
  });

  /* ---------- 01 · Error handling ---------- */
  L['phases/01/lesson-43.html'] = std({
    items: {
      e1: {kind: 'edge', from: 'fmain', to: 'fload', cls: 'muted'},
      e2: {kind: 'edge', from: 'fload', to: 'fparse', cls: 'muted'},
      fmain: {kind: 'tile', x: 110, y: 90, w: 120, top: 'main', label: 'main'},
      fload: {kind: 'tile', x: 110, y: 220, w: 120, top: 'load', label: 'loadUser'},
      fparse: {kind: 'tile', x: 110, y: 350, w: 120, top: 'parse', label: 'parseAge'},
      tok: {kind: 'token', x: 110, y: 358, w: 70, r: 15, text: '42', hide: true},
      msg: {kind: 'box', x: 320, y: 220, w: 200, h: 120, text: '', size: 'small', hide: true},
      src: src(['func parseAge(s string) (int, error) {', '\tn, err := strconv.Atoi(s)', '\tif err != nil {', '\t\treturn 0, fmt.Errorf("parse age %q: %w", s, err)', '\t}', '\treturn n, nil', '}'], 96)
    },
    steps: [
      {title: 'الخطأ قيمة تُعاد', learn: 'نمط (قيمة، خطأ)', body: '<p>في Go تعيد الدالة الخطأ كقيمة عادية إلى جانب النتيجة. نجاح التحويل يعيد <code>42, nil</code>، فيصعد الرقم إلى المستدعي.</p>', caption: ['parseAge("42")', '(42, nil)'], frames: [{set: {src: {hl: 6}, tok: {hide: false, x: 110, y: 358, text: '42', cls: 'ok'}, fparse: {cls: 'ok'}}, wait: 300}, {set: {tok: {x: 110, y: 228}, e2: {cls: 'flow'}}, ms: 700}, {set: {tok: {x: 110, y: 98}, e1: {cls: 'flow'}, fload: {cls: 'ok'}}, ms: 700}, {set: {fmain: {cls: 'ok', pulse: true}}}]},
      {title: 'الفشل والإرجاع المبكر', tag: 'حركة', learn: 'if err != nil', body: '<p>مع النص "x" تفشل <code>strconv.Atoi</code>. تفحص الدالة <code>err != nil</code> فوراً وتعود دون متابعة، وتضيف سياقاً بـ <code>fmt.Errorf</code> و<code>%w</code>.</p>', insight: 'تعامل مع الخطأ أو أعده مع سياق مفيد. لا تتجاهله ولا تسجله ثم تعيده في الوقت نفسه.', caption: ['parseAge("x")', 'خطأ مغلف بسياق.'], frames: [{set: {fmain: {cls: ''}, fload: {cls: ''}, e1: {cls: 'muted'}, e2: {cls: 'muted'}, tok: {x: 110, y: 358, text: 'err', cls: 'bad'}, fparse: {cls: 'bad', pulse: true}, src: {hl: 3}}, wait: 400}, {set: {src: {hl: 4}, msg: {hide: false, cls: 'bad', text: 'parse age "x":\nstrconv.Atoi:\ninvalid syntax'}}}]},
      {title: 'الخطأ يصعد', tag: 'حركة', learn: 'التغليف عبر الطبقات', body: '<p>تضيف <code>loadUser</code> سياقها أيضاً، ثم تقرر <code>main</code> ماذا تفعل: تطبع رسالة واضحة وتخرج برمز غير صفري.</p>', insight: 'استخدم <code>errors.Is</code> أو <code>errors.As</code> لفحص سبب محدد داخل السلسلة المغلفة.', caption: ['main', 'load user 7: parse age "x": … invalid syntax'], frames: [{set: {tok: {x: 110, y: 228}, e2: {cls: 'flow bad'}}, ms: 700}, {set: {fload: {cls: 'bad', pulse: true}, msg: {text: 'load user 7:\nparse age "x":\n… invalid syntax'}}, wait: 300}, {set: {tok: {x: 110, y: 98}, e1: {cls: 'flow bad'}}, ms: 700}, {set: {fmain: {cls: 'warn', pulse: true}, tok: {hide: true}}}]}
    ]
  });

  /* ---------- 01 · Defer ---------- */
  L['phases/01/lesson-45.html'] = std({
    items: {
      fn: {kind: 'tile', x: 110, y: 110, w: 130, top: 'func', label: 'الدالة تعمل'},
      dz: {kind: 'zone', x: 250, y: 40, w: 180, h: 330, title: 'المؤجلات (LIFO)'},
      d1: {kind: 'box', x: 340, y: 320, w: 140, h: 44, text: 'Println(1)', hide: true},
      d2: {kind: 'box', x: 340, y: 262, w: 140, h: 44, text: 'Println(2)', hide: true},
      d3: {kind: 'box', x: 340, y: 204, w: 140, h: 44, text: 'Println(3)', hide: true},
      out: {kind: 'term', x: 452, y: 250, w: 292, lines: []},
      src: src(['for i := 1; i <= 3; i++ {', '\tdefer fmt.Println("defer", i)', '}', 'fmt.Println("body done")', '// return: deferred calls run'], 96)
    },
    steps: [
      {title: 'التسجيل لا التنفيذ', tag: 'حركة', learn: 'defer يؤجل حتى العودة', body: '<p>كل <code>defer</code> يسجل استدعاءً ليُنفذ لاحقاً، عند خروج الدالة. تُقيَّم الوسائط فوراً: لذلك يحفظ كل استدعاء قيمة <code>i</code> وقت تسجيله.</p>', caption: ['defer', 'ثلاثة استدعاءات في الانتظار.'], frames: [{set: {src: {hl: 2}, fn: {cls: 'on'}, d1: {hide: false, pulse: true}}, wait: 450}, {set: {d2: {hide: false, pulse: true}}, wait: 450}, {set: {d3: {hide: false, pulse: true}}}]},
      {title: 'بقية الجسم تعمل', learn: 'ترتيب التنفيذ', body: '<p>تكمل الدالة عملها كالمعتاد وتطبع <code>body done</code>. لم يُنفذ أي مؤجل بعد.</p>', caption: ['body done', 'المؤجلات ما زالت في المكدس.'], frames: [{set: {src: {hl: 4}, out: {lines: ['body done']}}}]},
      {title: 'الخروج بترتيب عكسي', tag: 'حركة', learn: 'آخر من يدخل أول من يخرج', body: '<p>عند العودة تُنفذ المؤجلات بترتيب عكسي: 3 ثم 2 ثم 1. هذا يناسب تحرير الموارد بعكس ترتيب حجزها.</p>', insight: 'النمط الشائع: افتح الملف، تحقق من الخطأ، ثم <code>defer f.Close()</code> مباشرة.', caption: ['return', 'defer 3, defer 2, defer 1'], frames: [{set: {src: {hl: 5}, fn: {cls: ''}, d3: {cls: 'on', pulse: true}}, wait: 300}, {set: {d3: {hide: true}, out: {lines: ['body done', 'defer 3']}}, wait: 500}, {set: {d2: {cls: 'on', pulse: true}}, wait: 300}, {set: {d2: {hide: true}, out: {lines: ['body done', 'defer 3', 'defer 2']}}, wait: 500}, {set: {d1: {cls: 'on', pulse: true}}, wait: 300}, {set: {d1: {hide: true}, out: {lines: ['body done', 'defer 3', 'defer 2', 'defer 1']}}}]}
    ]
  });

  /* ---------- 01 · Panic and recover ---------- */
  L['phases/01/lesson-46.html'] = std({
    items: {
      stack: {kind: 'zone', x: 30, y: 30, w: 390, h: 360, title: 'مكدس الاستدعاءات'},
      fmain: {kind: 'box', x: 225, y: 340, w: 300, h: 56, title: 'main', text: 'msg := safe()'},
      fsafe: {kind: 'box', x: 225, y: 250, w: 300, h: 56, title: 'safe', text: 'm["x"] = 1', hide: true},
      dfr: {kind: 'box', x: 225, y: 160, w: 300, h: 56, title: 'defer func(){ recover() }', text: 'ينتظر', cls: 'teal', hide: true},
      boom: {kind: 'token', x: 225, y: 250, w: 150, r: 16, text: 'panic', cls: 'bad', hide: true},
      out: {kind: 'term', x: 452, y: 300, w: 292, lines: []},
      src: src(['func safe() (msg string) {', '\tdefer func() {', '\t\tif r := recover(); r != nil {', '\t\t\tmsg = fmt.Sprint("recovered: ", r)', '\t\t}', '\t}()', '\tvar m map[string]int', '\tm["x"] = 1 // panic', '\treturn "ok"', '}'], 40)
    },
    steps: [
      {title: 'تسجيل المؤجل', learn: 'recover يعمل داخل defer فقط', body: '<p>تبدأ <code>safe</code> بتسجيل دالة مؤجلة تستدعي <code>recover</code>. هذا هو المكان الوحيد الذي يستطيع فيه recover إيقاف panic.</p>', caption: ['defer', 'المؤجل جاهز قبل أي خطر.'], frames: [{set: {fsafe: {hide: false, pulse: true}, src: {hl: 2}}, wait: 300}, {set: {dfr: {hide: false, pulse: true}}}]},
      {title: 'حدوث panic', tag: 'تحذير', tagClass: 'warn', learn: 'ما الذي يسبب panic', body: '<p>الكتابة في خريطة nil تسبب panic. يتوقف التنفيذ العادي فوراً ولا يصل البرنامج إلى <code>return "ok"</code>.</p>', caption: ['panic', 'assignment to entry in nil map'], frames: [{set: {src: {hl: 8}, fsafe: {cls: 'bad', pulse: true}, boom: {hide: false, pulse: true}}}]},
      {title: 'الفك والتعافي', tag: 'حركة', learn: 'كيف يلتقط recover الذعر', body: '<p>أثناء فك المكدس تُنفذ المؤجلات. يلتقط <code>recover()</code> قيمة panic ويوقفه، ويضبط المتغير المسمى <code>msg</code>. ثم تعود safe إلى main بشكل طبيعي.</p>', insight: 'استخدم recover عند حدود واضحة مثل معالج HTTP أو عامل في طابور، لا لإخفاء أخطاء البرمجة.', caption: ['recover', 'recovered: assignment to entry in nil map'], frames: [{set: {boom: {y: 160}}, ms: 700}, {set: {dfr: {text: 'r = "assignment to…"', cls: 'ok', pulse: true}, boom: {hide: true}, src: {hl: 4}}, wait: 400}, {set: {fsafe: {hide: true}, dfr: {hide: true}, fmain: {text: 'msg = "recovered: …"', cls: 'ok', pulse: true}, out: {lines: ['recovered: assignment to entry in nil map']}}}]},
      {title: 'دون recover', tag: 'تحذير', tagClass: 'warn', learn: 'نهاية البرنامج', body: '<p>لو لم يوجد مؤجل يستدعي recover لاستمر الفك حتى قمة goroutine، ثم يطبع البرنامج رسالة panic ومسار المكدس ويخرج برمز 2.</p>', caption: ['بدون recover', 'exit status 2'], frames: [{set: {fmain: {text: 'crash', cls: 'bad', pulse: true}, out: {lines: ['panic: assignment to entry in nil map', 'goroutine 1 [running]: …', 'exit status 2']}}}]}
    ]
  });


  /* ---------- 02 · Stack and heap ---------- */
  L['phases/02/lesson-01.html'] = std({
    items: {
      stack: {kind: 'zone', x: 24, y: 24, w: 190, h: 370, title: 'المكدس'},
      heap: {kind: 'zone', x: 236, y: 24, w: 196, h: 370, title: 'الكومة'},
      fmain: {kind: 'box', x: 119, y: 340, w: 160, h: 56, title: 'main', text: 'o = ?'},
      ftot: {kind: 'box', x: 119, y: 245, w: 160, h: 56, title: 'total', text: 's = 5', cls: 'teal', hide: true},
      fnew: {kind: 'box', x: 119, y: 245, w: 160, h: 56, title: 'newOrder', text: 'return &o', cls: 'teal', hide: true},
      obj: {kind: 'box', x: 334, y: 200, w: 150, h: 56, title: 'o · Order', text: 'ID: 7', cls: 'on', hide: true},
      eO: {kind: 'edge', from: 'fnew', to: 'obj', cls: 'teal', hide: true},
      eM: {kind: 'edge', from: 'fmain', to: 'obj', cls: '', hide: true},
      out: {kind: 'term', x: 452, y: 300, w: 292, lines: []},
      src: src(['func total(a, b int) int {', '\ts := a + b', '\treturn s', '}', 'func newOrder(id int) *Order {', '\to := Order{ID: id}', '\treturn &o', '}'], 70)
    },
    steps: [
      {title: 'متغير يعيش في إطاره', learn: 'التخصيص على المكدس', body: '<p>داخل <code>total</code> يُحجز <code>s</code> في إطار الدالة على المكدس. حين تعود الدالة يُزال الإطار كله دفعة واحدة، فلا يحتاج s إلى جامع القمامة.</p>', insight: 'الحجز على المكدس رخيص جداً: تحريك مؤشر فقط.', caption: ['total', 's على المكدس ويختفي مع الإطار.'], frames: [{set: {ftot: {hide: false, pulse: true}, src: {hl: 2}}, wait: 700}, {set: {ftot: {hide: true}, src: {hl: 3}}}]},
      {title: 'قيمة تهرب إلى الكومة', tag: 'حركة', learn: 'لماذا تنتقل قيمة إلى الكومة', body: '<p>في <code>newOrder</code> تعيد الدالة عنوان <code>o</code>. لو بقي o في الإطار لصار العنوان يشير إلى ذاكرة ميتة بعد العودة. لذلك يقرر المترجم وضع o في الكومة.</p>', caption: ['&o', 'o يُحجز في الكومة.'], frames: [{set: {fnew: {hide: false, pulse: true}, src: {hl: 6}}, wait: 400}, {set: {obj: {hide: false, pulse: true}, eO: {hide: false, cls: 'flow teal'}, src: {hl: 7}}}]},
      {title: 'بعد العودة', tag: 'حركة', learn: 'العمر يتجاوز الإطار', body: '<p>يُزال إطار newOrder، لكن الكائن يبقى في الكومة لأن main تحمل مؤشراً إليه. سيحرره جامع القمامة لاحقاً حين لا يشير إليه أحد.</p>', caption: ['main', 'o يشير إلى الكومة.'], frames: [{set: {fnew: {hide: true}, eO: {hide: true}}, wait: 200}, {set: {eM: {hide: false, cls: 'flow'}, fmain: {text: 'o = 0xc…', cls: 'on', pulse: true}}}]},
      {title: 'اسأل المترجم', tag: 'أداة', tagClass: 'ok', learn: 'go build -gcflags=-m', body: '<p>لا تخمّن: الخيار <code>-gcflags=-m</code> يطبع قرارات المترجم. السطر <code>moved to heap: o</code> يؤكد ما رأيته.</p>', insight: 'التحسين يأتي بعد القياس. ابحث عن الحجوزات في مسارات ساخنة أظهرها profiler، لا في كل سطر.', caption: ['-gcflags=-m', 'moved to heap: o'], frames: [{set: {out: {lines: ['$ go build -gcflags=-m .', './main.go:8:2: moved to heap: o']}}}]}
    ]
  });

  /* ---------- 02 · Garbage collection ---------- */
  const gcItems = {
    root: {kind: 'box', x: 70, y: 210, w: 96, h: 120, title: 'الجذور', text: 'stack\nglobals', size: 'small'},
    A: {kind: 'box', x: 220, y: 90, w: 70, h: 46, text: 'A'}, B: {kind: 'box', x: 360, y: 90, w: 70, h: 46, text: 'B'},
    C: {kind: 'box', x: 220, y: 210, w: 70, h: 46, text: 'C'}, D: {kind: 'box', x: 360, y: 210, w: 70, h: 46, text: 'D'},
    E: {kind: 'box', x: 220, y: 330, w: 70, h: 46, text: 'E'}, F: {kind: 'box', x: 360, y: 330, w: 70, h: 46, text: 'F'},
    rA: {kind: 'edge', from: 'root', to: 'A', cls: 'muted'}, rC: {kind: 'edge', from: 'root', to: 'C', cls: 'muted'},
    AB: {kind: 'edge', from: 'A', to: 'B', cls: 'muted'}, CD: {kind: 'edge', from: 'C', to: 'D', cls: 'muted'}, EF: {kind: 'edge', from: 'E', to: 'F', cls: 'muted'},
    key: {kind: 'text', x: 225, y: 405, text: 'أبيض: لم يُزر · أصفر: رمادي · برتقالي: أسود', tcls: 't-muted t-small'}
  };
  L['phases/02/lesson-03.html'] = {view: [450, 420], items: gcItems, steps: [
    {title: 'كومة فيها كائنات', learn: 'ما الذي يعدّ حياً', body: '<p>الكائن حيّ إذا أمكن الوصول إليه من <b>الجذور</b>: متغيرات المكدس والمتغيرات العامة. هنا يصل البرنامج إلى A وB وC وD. أما E وF فيشير أحدهما إلى الآخر فقط.</p>', insight: 'الإشارة المتبادلة لا تبقي الكائنات حية. المهم هو الوصول من الجذور.', caption: ['heap', 'ستة كائنات، أربعة منها قابلة للوصول.']},
    {title: 'تلوين الجذور', tag: 'حركة', learn: 'بداية مرحلة الوسم', body: '<p>يبدأ الجامع بتلوين ما تشير إليه الجذور مباشرة بالرمادي: «وُجد لكن لم تُفحص مراجعه بعد».</p>', caption: ['mark', 'A وC رماديان.'], frames: [{set: {rA: {cls: 'flow'}, rC: {cls: 'flow'}, A: {cls: 'warn', pulse: true}, C: {cls: 'warn', pulse: true}}}]},
    {title: 'الانتشار', tag: 'حركة', learn: 'الرمادي يصبح أسود', body: '<p>يأخذ الجامع كائناً رمادياً، يلوّن ما يشير إليه بالرمادي، ثم يجعله أسود. يتكرر ذلك حتى لا يبقى رمادي.</p>', caption: ['mark', 'A وC أسودان، B وD رماديان ثم أسودان.'], frames: [{set: {A: {cls: 'on'}, AB: {cls: 'flow'}, B: {cls: 'warn', pulse: true}}, wait: 400}, {set: {C: {cls: 'on'}, CD: {cls: 'flow'}, D: {cls: 'warn', pulse: true}}, wait: 400}, {set: {B: {cls: 'on', pulse: true}, D: {cls: 'on', pulse: true}}}]},
    {title: 'الكنس', tag: 'حركة', learn: 'تحرير غير المرئي', body: '<p>ما بقي أبيض لا يمكن الوصول إليه. في مرحلة الكنس تُعاد ذاكرته للاستخدام: E وF يختفيان.</p>', insight: 'جامع Go يعمل بالتوازي مع برنامجك ويستخدم حواجز كتابة ليبقى التلوين صحيحاً أثناء تغيّر المؤشرات. يضبط <code>GOGC</code> متى تبدأ الدورة التالية.', caption: ['sweep', 'تحررت ذاكرة E وF.'], frames: [{set: {E: {cls: 'bad', pulse: true}, F: {cls: 'bad', pulse: true}}, wait: 600}, {set: {E: {hide: true}, F: {hide: true}, EF: {hide: true}}}]}
  ]};

  /* ---------- 02 · Goroutines ---------- */
  const lane = (y, title, hide) => ({kind: 'zone', x: 24, y, w: 410, h: 70, title, hide});
  L['phases/02/lesson-05.html'] = std({
    items: {
      lm: lane(40, 'main goroutine'), l1: lane(150, 'G1 · work(1)', true), l2: lane(260, 'G2 · work(2)', true),
      tm: {kind: 'token', x: 50, y: 88, r: 12, text: ''},
      t1: {kind: 'token', x: 50, y: 198, r: 12, text: '', cls: 'teal', hide: true},
      t2: {kind: 'token', x: 50, y: 308, r: 12, text: '', cls: 'teal', hide: true},
      note: {kind: 'text', x: 229, y: 372, text: '', tcls: 't-accent'},
      src: src(['var wg sync.WaitGroup', 'for i := 1; i <= 2; i++ {', '\twg.Add(1)', '\tgo func(id int) {', '\t\tdefer wg.Done()', '\t\twork(id)', '\t}(i)', '}', 'wg.Wait()'], 60)
    },
    steps: [
      {title: 'main وحدها', learn: 'كل برنامج يبدأ بـ goroutine', body: '<p>يبدأ البرنامج بـ goroutine واحدة تنفذ <code>main</code>. goroutine وحدة تنفيذ خفيفة يديرها runtime، وليست خيط نظام مستقلاً.</p>', caption: ['main', 'تتقدم في عملها.'], frames: [{set: {tm: {x: 130}}, ms: 900}]},
      {title: 'go تطلق مهمة', tag: 'حركة', learn: 'الكلمة go', body: '<p><code>go func(...)</code> تبدأ goroutine جديدة وتعود فوراً. لا تنتظر main انتهاء المهمة، فتستمر الاثنتان بالتوازي.</p>', insight: 'تبدأ goroutine بمكدس صغير ينمو عند الحاجة، لذلك يمكن تشغيل آلاف منها.', caption: ['go', 'G1 وG2 تعملان مع main.'], frames: [{set: {src: {hl: 4}, l1: {hide: false}, t1: {hide: false, x: 130}}, ms: 0, wait: 300}, {set: {l2: {hide: false}, t2: {hide: false, x: 150}}, ms: 0, wait: 200}, {set: {tm: {x: 250}, t1: {x: 230}, t2: {x: 200}}, ms: 1100}]},
      {title: 'إذا خرجت main مبكراً', tag: 'تحذير', tagClass: 'warn', learn: 'نهاية main تنهي الكل', body: '<p>لو انتهت <code>main</code> دون انتظار، ينتهي البرنامج فوراً وتتوقف G1 وG2 في منتصف عملهما. لا تحصل على أي تحذير.</p>', caption: ['return', 'انتهى البرنامج وG1 وG2 لم تكملا.'], frames: [{set: {tm: {x: 410, cls: 'muted'}}, ms: 600}, {set: {t1: {cls: 'bad'}, t2: {cls: 'bad'}, note: {text: 'G1 وG2 قُطعتا', y: 372}}}]},
      {title: 'الانتظار بـ WaitGroup', tag: 'حل', tagClass: 'ok', learn: 'Add وDone وWait', body: '<p>يزيد <code>wg.Add(1)</code> العداد قبل كل goroutine، ويُنقصه <code>wg.Done()</code> عند انتهائها، ويحجب <code>wg.Wait()</code> main حتى يصل العداد إلى صفر.</p>', insight: 'استدع Add قبل go لا داخلها، وإلا قد يصل Wait قبل أن يزيد العداد.', caption: ['wg.Wait()', 'main تنتظر ثم تكمل.'], frames: [{set: {tm: {x: 250, cls: ''}, t1: {x: 230, cls: 'teal'}, t2: {x: 200, cls: 'teal'}, note: {text: ''}, src: {hl: 9}}, ms: 0}, {set: {tm: {cls: 'muted'}, note: {text: 'main تنتظر: العداد 2'}}, wait: 300}, {set: {t1: {x: 410, cls: 'ok'}}, ms: 800, wait: 0}, {set: {note: {text: 'العداد 1'}}, ms: 0, wait: 200}, {set: {t2: {x: 410, cls: 'ok'}}, ms: 800}, {set: {note: {text: 'العداد 0: تكمل main'}, tm: {x: 410, cls: 'ok'}}, ms: 700}]}
    ]
  });

  /* ---------- 02 · Channels ---------- */
  L['phases/02/lesson-06.html'] = std({
    items: {
      e1: {kind: 'edge', from: 'snd', to: 'ch', cls: 'muted'},
      e2: {kind: 'edge', from: 'ch', to: 'rcv', cls: 'muted'},
      snd: {kind: 'tile', x: 80, y: 150, w: 100, top: 'G1', label: 'المرسل'},
      ch: {kind: 'tile', x: 225, y: 150, w: 104, top: 'chan', label: 'ch', sub: 'بلا مخزن'},
      rcv: {kind: 'tile', x: 370, y: 150, w: 100, top: 'main', label: 'المستقبل'},
      val: {kind: 'token', x: 80, y: 158, w: 84, r: 15, text: 'order-1', hide: true},
      note: {kind: 'box', x: 225, y: 320, w: 300, h: 44, text: '', hide: true},
      src: src(['ch := make(chan string)', 'go func() { ch <- "order-1" }()', 'msg := <-ch', 'close(ch)', 'v, ok := <-ch // "", false', 'ch <- "x"     // panic'], 96)
    },
    steps: [
      {title: 'الإرسال ينتظر', tag: 'حركة', learn: 'القناة غير المخزنة', body: '<p>القناة بلا مخزن لا تحتفظ بالقيمة. يبقى المرسل محجوباً عند <code>ch &lt;- "order-1"</code> حتى يصل مستقبل.</p>', caption: ['ch <- "order-1"', 'G1 ينتظر مستقبلاً.'], frames: [{set: {src: {hl: 2}, val: {hide: false}}, wait: 200}, {set: {val: {x: 150}, e1: {cls: 'flow'}}, ms: 700}, {set: {snd: {cls: 'on', pulse: true}, note: {hide: false, text: 'G1 محجوب حتى يستقبل أحد', cls: 'warn'}}}]},
      {title: 'التسليم', tag: 'حركة', learn: 'تزامن المرسل والمستقبل', body: '<p>حين تصل main إلى <code>&lt;-ch</code> تنتقل القيمة مباشرة من يد إلى يد، ويكمل الطرفان. هذا التسليم نقطة تزامن: تعرف main أن G1 وصل إلى هذا السطر.</p>', insight: 'لا تشارك الذاكرة لتتواصل؛ تواصل لتشارك الذاكرة.', caption: ['msg := <-ch', 'وصلت order-1.'], frames: [{set: {src: {hl: 3}, rcv: {cls: 'on'}}, wait: 200}, {set: {val: {x: 370}, e2: {cls: 'flow'}}, ms: 900}, {set: {snd: {cls: 'ok'}, rcv: {cls: 'ok', pulse: true}, note: {text: 'msg = "order-1"', cls: 'ok'}, val: {hide: true}}}]},
      {title: 'الإغلاق', learn: 'close والقيمة الصفرية', body: '<p>يعلن <code>close(ch)</code> أنه لن تُرسل قيم أخرى. الاستقبال من قناة مغلقة لا يحجب: يعيد القيمة الصفرية و<code>ok = false</code>. حلقة <code>for range ch</code> تتوقف عند الإغلاق.</p>', caption: ['close(ch)', 'v = "", ok = false'], frames: [{set: {src: {hl: 4}, ch: {cls: 'muted'}, snd: {cls: ''}, rcv: {cls: ''}, e1: {cls: 'muted'}, e2: {cls: 'muted'}}, wait: 300}, {set: {src: {hl: 5}, note: {text: 'v = ""  ·  ok = false', cls: ''}}}]},
      {title: 'الإرسال بعد الإغلاق', tag: 'تحذير', tagClass: 'warn', learn: 'من يغلق القناة', body: '<p>الإرسال إلى قناة مغلقة يسبب panic. القاعدة: المرسل وحده يغلق القناة، وبعد أن ينتهي من الإرسال.</p>', caption: ['ch <- "x"', 'panic: send on closed channel'], frames: [{set: {src: {hl: 6}, snd: {cls: 'bad', pulse: true}, note: {text: 'panic: send on closed channel', cls: 'bad'}}}]}
    ]
  });

  /* ---------- 02 · Buffered channels ---------- */
  const slot = i => ({kind: 'box', x: 160 + i * 70, y: 200, w: 60, h: 50, text: '', sub: 'slot ' + i});
  const val = (n, x = 60) => ({kind: 'token', x, y: 200, r: 16, text: String(n), hide: true});
  L['phases/02/lesson-07.html'] = std({
    items: {
      buf: {kind: 'zone', x: 118, y: 140, w: 224, h: 120, title: 'ch · cap 3'},
      s0: slot(0), s1: slot(1), s2: slot(2),
      snd: {kind: 'box', x: 55, y: 330, w: 90, h: 44, text: 'المرسل'},
      rcv: {kind: 'box', x: 395, y: 330, w: 90, h: 44, text: 'المستقبل'},
      v1: val(1), v2: val(2), v3: val(3), v4: val(4),
      len: {kind: 'text', x: 230, y: 105, text: 'len 0 / cap 3', tcls: 't-accent'},
      src: src(['ch := make(chan int, 3)', 'ch <- 1', 'ch <- 2', 'ch <- 3   // still no wait', 'ch <- 4   // blocks: buffer full', 'x := <-ch // x == 1'], 96)
    },
    steps: [
      {title: 'مخزن بثلاث خانات', learn: 'السعة', body: '<p><code>make(chan int, 3)</code> تنشئ قناة تحتفظ بثلاث قيم. يكمل المرسل دون انتظار ما دام في المخزن مكان.</p>', caption: ['cap 3', 'المخزن فارغ.'], frames: [{set: {src: {hl: 1}, buf: {cls: 'on'}}}]},
      {title: 'ثلاثة إرسالات دون انتظار', tag: 'حركة', learn: 'الإرسال لا يحجب مع وجود مكان', body: '<p>تدخل القيم 1 و2 و3 إلى المخزن بالترتيب. لا يحتاج المرسل أن يكون هناك مستقبل الآن.</p>', caption: ['len 3', 'المخزن ممتلئ.'], frames: [{set: {buf: {cls: ''}, v1: {hide: false, x: 55, y: 330}, src: {hl: 2}}, ms: 0}, {set: {v1: {x: 160, y: 200}}, ms: 600, wait: 100}, {set: {len: {text: 'len 1 / cap 3'}, v2: {hide: false, x: 55, y: 330}, src: {hl: 3}}, ms: 0}, {set: {v2: {x: 230, y: 200}}, ms: 600, wait: 100}, {set: {len: {text: 'len 2 / cap 3'}, v3: {hide: false, x: 55, y: 330}, src: {hl: 4}}, ms: 0}, {set: {v3: {x: 300, y: 200}}, ms: 600}, {set: {len: {text: 'len 3 / cap 3'}}}]},
      {title: 'الإرسال الرابع ينتظر', tag: 'تحذير', tagClass: 'warn', learn: 'الحجب عند الامتلاء', body: '<p>لا مكان للقيمة 4، فيُحجب المرسل حتى يأخذ أحد قيمة من المخزن.</p>', insight: 'المخزن يمتص تذبذباً قصيراً في السرعة. لا يحل مشكلة مستهلك أبطأ من المنتج على الدوام.', caption: ['ch <- 4', 'المرسل محجوب.'], frames: [{set: {src: {hl: 5}, v4: {hide: false, x: 55, y: 285}, snd: {cls: 'warn', pulse: true}}}]},
      {title: 'الاستقبال يحرر خانة', tag: 'حركة', learn: 'الترتيب FIFO', body: '<p><code>&lt;-ch</code> يأخذ أقدم قيمة: 1. تتحرر خانة، فتدخل 4 ويكمل المرسل.</p>', caption: ['x := <-ch', 'x = 1، ثم دخلت 4.'], frames: [{set: {src: {hl: 6}, rcv: {cls: 'on'}}, ms: 0}, {set: {v1: {x: 395, y: 290}}, ms: 700}, {set: {v2: {x: 160}, v3: {x: 230}}, ms: 500}, {set: {v4: {x: 300, y: 200}, snd: {cls: 'ok'}}, ms: 600}, {set: {rcv: {cls: 'ok'}, len: {text: 'len 3 / cap 3'}}}]}
    ]
  });

  /* ---------- 02 · Select ---------- */
  L['phases/02/lesson-08.html'] = std({
    items: {
      eA: {kind: 'edge', from: 'orders', to: 'sel', cls: 'muted'},
      eB: {kind: 'edge', from: 'pay', to: 'sel', cls: 'muted'},
      eC: {kind: 'edge', from: 'timer', to: 'sel', cls: 'muted'},
      sel: {kind: 'tile', x: 100, y: 200, w: 130, top: 'select', label: 'تنتظر أول جاهز'},
      orders: {kind: 'tile', x: 350, y: 80, w: 104, top: 'chan', label: 'orders'},
      pay: {kind: 'tile', x: 350, y: 200, w: 104, top: 'chan', label: 'payments'},
      timer: {kind: 'tile', x: 350, y: 320, w: 104, top: '2s', label: 'time.After'},
      tok: {kind: 'token', x: 350, y: 208, r: 15, text: 'p', hide: true},
      tok2: {kind: 'token', x: 350, y: 88, r: 15, text: 'o', hide: true},
      src: src(['select {', 'case o := <-orders:', '\thandle(o)', 'case p := <-payments:', '\tsettle(p)', 'case <-time.After(2 * time.Second):', '\tlog.Println("timeout")', '}'], 80)
    },
    steps: [
      {title: 'الانتظار على عدة قنوات', learn: 'select تحجب حتى تجهز حالة', body: '<p><code>select</code> تنتظر عدة عمليات قنوات في وقت واحد. إن لم تجهز أي حالة تبقى محجوبة.</p>', caption: ['select', 'لا شيء جاهز بعد.'], frames: [{set: {src: {hl: 1}, sel: {cls: 'warn'}}}]},
      {title: 'تنفيذ الحالة الجاهزة', tag: 'حركة', learn: 'اختيار حالة واحدة', body: '<p>تصل دفعة إلى <code>payments</code>، فتنفذ select تلك الحالة وحدها ثم تخرج.</p>', caption: ['payments', 'settle(p)'], frames: [{set: {tok: {hide: false}, pay: {cls: 'on', pulse: true}}, wait: 300}, {set: {tok: {x: 100, y: 208}, eB: {cls: 'flow'}, src: {hl: 4}}, ms: 800}, {set: {sel: {cls: 'ok', pulse: true}, tok: {hide: true}, src: {hl: 5}}}]},
      {title: 'حالتان جاهزتان', tag: 'تحذير', tagClass: 'warn', learn: 'الاختيار عشوائي', body: '<p>إذا جهزت عدة حالات معاً تختار Go واحدة <b>عشوائياً</b> بتوزيع متساوٍ. لا تعتمد على ترتيب كتابة الحالات.</p>', insight: 'إن احتجت أولوية فافحص القناة المهمة أولاً في select منفصلة مع default.', caption: ['عشوائي', 'قد تُختار orders أو payments.'], frames: [{set: {sel: {cls: 'warn'}, eB: {cls: 'muted'}, tok: {hide: false, x: 350, y: 208}, tok2: {hide: false}, orders: {cls: 'on'}, pay: {cls: 'on'}}, wait: 600}, {set: {tok2: {x: 100, y: 208}, eA: {cls: 'flow'}, src: {hl: 2}}, ms: 800}, {set: {sel: {cls: 'ok', pulse: true}, tok2: {hide: true}, orders: {cls: ''}}}]},
      {title: 'المهلة', tag: 'حركة', learn: 'time.After للمهلة', body: '<p>إن لم يصل شيء خلال ثانيتين تطلق <code>time.After</code> قيمة، فتنفذ حالة المهلة. هكذا لا تنتظر goroutine إلى الأبد.</p>', insight: 'في الخدمات استخدم <code>ctx.Done()</code> بدل المهلة الثابتة حتى يتوقف العمل حين يلغي العميل طلبه.', caption: ['timeout', 'لم تجهز القنوات خلال 2s.'], frames: [{set: {tok: {hide: true}, pay: {cls: ''}, eA: {cls: 'muted'}, sel: {cls: 'warn'}, timer: {cls: 'on', pulse: true}}, wait: 500}, {set: {tok: {hide: false, x: 350, y: 328, text: 't', cls: 'muted'}}, ms: 0}, {set: {tok: {x: 100, y: 208}, eC: {cls: 'flow'}, src: {hl: 6}}, ms: 800}, {set: {sel: {cls: 'ok'}, tok: {hide: true}, src: {hl: 7}}}]}
    ]
  });

  /* ---------- 02 · Context ---------- */
  L['phases/02/lesson-09.html'] = std({
    items: {
      e1: {kind: 'edge', from: 'root', to: 'req', cls: 'muted'},
      e2: {kind: 'edge', from: 'req', to: 'db', cls: 'muted'},
      e3: {kind: 'edge', from: 'req', to: 'wrk', cls: 'muted'},
      root: {kind: 'box', x: 225, y: 50, w: 200, h: 44, text: 'Background()'},
      req: {kind: 'tile', x: 225, y: 150, w: 120, top: 'cancel', label: 'ctx الطلب'},
      db: {kind: 'tile', x: 105, y: 300, w: 110, top: '2s', label: 'dbCtx', sub: 'WithTimeout'},
      wrk: {kind: 'tile', x: 345, y: 300, w: 110, top: 'go', label: 'worker(ctx)'},
      err: {kind: 'box', x: 225, y: 395, w: 300, h: 36, text: '', size: 'small', hide: true},
      src: src(['ctx, cancel := context.WithCancel(', '\tcontext.Background())', 'defer cancel()', 'dbCtx, stop := context.WithTimeout(ctx, 2*time.Second)', 'defer stop()', 'go worker(ctx)', 'cancel() // closes ctx.Done() for all'], 80)
    },
    steps: [
      {title: 'شجرة سياقات', learn: 'الأب والأبناء', body: '<p>كل سياق مشتق يرتبط بأبيه. سياق الطلب مشتق من الخلفية، وسياق قاعدة البيانات والعامل مشتقان من سياق الطلب.</p>', caption: ['ctx', 'سياقان مشتقان من الطلب.'], frames: [{set: {src: {hl: 1}, req: {cls: 'on'}}, wait: 300}, {set: {src: {hl: 4}, db: {cls: 'teal'}}, wait: 300}, {set: {src: {hl: 6}, wrk: {cls: 'teal'}}}]},
      {title: 'الإلغاء ينتشر للأسفل', tag: 'حركة', learn: 'cancel وctx.Done', body: '<p>حين يُستدعى <code>cancel()</code> (مثلاً لأن العميل أغلق الاتصال) يُغلق <code>Done()</code> لسياق الطلب ولكل أبنائه. ترى goroutines ذلك في select وتتوقف.</p>', caption: ['cancel()', 'ctx.Err() = context canceled'], frames: [{set: {src: {hl: 7}, req: {cls: 'bad', pulse: true}}, wait: 300}, {set: {e2: {cls: 'flow bad'}, e3: {cls: 'flow bad'}}, wait: 500}, {set: {db: {cls: 'bad', pulse: true}, wrk: {cls: 'bad', pulse: true}, err: {hide: false, text: 'context canceled', cls: 'bad'}}}]},
      {title: 'المهلة تخص فرعها', tag: 'حركة', learn: 'الإلغاء لا يصعد للأعلى', body: '<p>انتهاء مهلة <code>dbCtx</code> يلغي هذا الفرع فقط. يبقى سياق الطلب والعامل يعملان. الإلغاء يتجه من الأب إلى الأبناء، لا العكس.</p>', insight: 'استدع دالة الإلغاء دائماً بـ defer حتى لو انتهى العمل بنجاح، وإلا تبقى موارد المؤقت محجوزة حتى انتهاء المهلة.', caption: ['dbCtx', 'context deadline exceeded'], frames: [{set: {req: {cls: 'on'}, wrk: {cls: 'teal'}, e2: {cls: 'muted'}, e3: {cls: 'muted'}, err: {hide: true}, db: {cls: 'teal'}}, ms: 0, wait: 300}, {set: {db: {cls: 'warn', pulse: true}, err: {hide: false, text: 'dbCtx: context deadline exceeded', cls: 'warn'}}}]}
    ]
  });

  /* ---------- 02 · Mutex ---------- */
  L['phases/02/lesson-12.html'] = std({
    items: {
      g1: {kind: 'tile', x: 90, y: 110, w: 100, top: 'G1', label: 'G1'},
      g2: {kind: 'tile', x: 90, y: 300, w: 100, top: 'G2', label: 'G2'},
      n: {kind: 'box', x: 340, y: 210, w: 140, h: 56, title: 'n (مشترك)', text: '0'},
      lock: {kind: 'token', x: 340, y: 120, w: 70, r: 15, text: 'mu', cls: 'teal'},
      src: src(['var mu sync.Mutex', 'n := 0', 'inc := func() {', '\tmu.Lock()', '\tdefer mu.Unlock()', '\tn++', '}', 'go inc(); go inc()'], 80)
    },
    steps: [
      {title: 'G1 تأخذ القفل', tag: 'حركة', learn: 'Lock يمنح ملكية حصرية', body: '<p>القفل <code>sync.Mutex</code> يسمح لـ goroutine واحدة فقط بالدخول إلى القسم الحرج. تأخذه G1 أولاً.</p>', caption: ['mu.Lock()', 'G1 تملك القفل.'], frames: [{set: {src: {hl: 4}, lock: {x: 150, y: 100}}, ms: 700}, {set: {g1: {cls: 'on', pulse: true}}}]},
      {title: 'G2 تنتظر', tag: 'تحذير', tagClass: 'warn', learn: 'الانتظار على القفل', body: '<p>تطلب G2 القفل نفسه فتُحجب. لا تقرأ n ولا تكتبه حتى تحرره G1.</p>', caption: ['mu.Lock()', 'G2 محجوبة.'], frames: [{set: {g2: {cls: 'warn', pulse: true}}}]},
      {title: 'التعديل ثم التحرير', tag: 'حركة', learn: 'Unlock بعد القسم الحرج', body: '<p>تزيد G1 العداد إلى 1، ثم يحرر <code>defer mu.Unlock()</code> القفل. تأخذه G2 وتزيده إلى 2.</p>', insight: 'اجعل القسم الحرج قصيراً، ولا تستدع شبكة أو قاعدة بيانات وأنت تمسك القفل.', caption: ['n', '1 ثم 2، دون فقد تحديث.'], frames: [{set: {src: {hl: 6}, n: {text: '1', cls: 'on', pulse: true}}, wait: 500}, {set: {src: {hl: 5}, g1: {cls: 'ok'}, lock: {x: 150, y: 290}}, ms: 800}, {set: {g2: {cls: 'on', pulse: true}, src: {hl: 6}, n: {text: '2', pulse: true}}, wait: 500}, {set: {g2: {cls: 'ok'}, lock: {x: 340, y: 120}, n: {cls: 'ok'}}, ms: 700}]}
    ]
  });

  /* ---------- 02 · Race conditions ---------- */
  L['phases/02/lesson-16.html'] = std({
    items: {
      n: {kind: 'box', x: 225, y: 80, w: 140, h: 56, title: 'n', text: '5'},
      g1: {kind: 'box', x: 100, y: 250, w: 150, h: 56, title: 'G1 · نسخة محلية', text: '—'},
      g2: {kind: 'box', x: 350, y: 250, w: 150, h: 56, title: 'G2 · نسخة محلية', text: '—'},
      t1: {kind: 'token', x: 225, y: 80, r: 14, text: '5', hide: true},
      t2: {kind: 'token', x: 225, y: 80, r: 14, text: '5', hide: true, cls: 'teal'},
      res: {kind: 'box', x: 225, y: 375, w: 330, h: 40, text: '', size: 'small', hide: true},
      src: src(['// n++ is three steps:', '// read n, add 1, write n', 'go func() { n++ }() // G1', 'go func() { n++ }() // G2', '// expected 7, may get 6'], 96)
    },
    steps: [
      {title: 'n++ ليست خطوة واحدة', learn: 'قراءة ثم حساب ثم كتابة', body: '<p>تبدو <code>n++</code> عملية واحدة، لكنها تقرأ القيمة، وتجمع 1، ثم تكتب. إذا تداخلت goroutines بين هذه الخطوات ضاع تحديث.</p>', caption: ['n = 5', 'goroutine تزيد n.'], frames: [{set: {src: {hl: 2}}}]},
      {title: 'قراءتان للقيمة نفسها', tag: 'حركة', learn: 'التداخل', body: '<p>تقرأ G1 القيمة 5، وقبل أن تكتب تقرأ G2 القيمة 5 أيضاً.</p>', caption: ['read', 'كلتاهما رأت 5.'], frames: [{set: {t1: {hide: false}, src: {hl: 3}}, ms: 0}, {set: {t1: {x: 100, y: 250}}, ms: 700}, {set: {g1: {text: '5', cls: 'on'}, t1: {hide: true}, t2: {hide: false}}, ms: 0, wait: 200}, {set: {t2: {x: 350, y: 250}, src: {hl: 4}}, ms: 700}, {set: {g2: {text: '5', cls: 'teal'}, t2: {hide: true}}}]},
      {title: 'تحديث ضائع', tag: 'تحذير', tagClass: 'warn', learn: 'النتيجة الخاطئة', body: '<p>تكتب G1 القيمة 6، ثم تكتب G2 القيمة 6 فوقها. النتيجة 6 بدل 7. قد لا يظهر الخطأ في كل تشغيل، وهذا ما يجعله خطيراً.</p>', caption: ['n = 6', 'المتوقع 7.'], frames: [{set: {g1: {text: '6'}}, wait: 200}, {set: {t1: {hide: false, x: 100, y: 250, text: '6'}}, ms: 0}, {set: {t1: {x: 225, y: 80}}, ms: 600}, {set: {n: {text: '6', pulse: true}, t1: {hide: true}, g2: {text: '6'}}, wait: 300}, {set: {t2: {hide: false, x: 350, y: 250, text: '6'}}, ms: 0}, {set: {t2: {x: 225, y: 80}}, ms: 600}, {set: {n: {text: '6', cls: 'bad', pulse: true}, t2: {hide: true}, res: {hide: false, text: 'ضاع تحديث: n = 6 والمطلوب 7', cls: 'bad'}}}]},
      {title: 'اكتشف ثم أصلح', tag: 'حل', tagClass: 'ok', learn: 'كاشف السباقات والإصلاح', body: '<p>شغّل <code>go test -race</code> أو <code>go run -race</code> ليطبع <code>WARNING: DATA RACE</code> مع موقعي القراءة والكتابة. الإصلاح: قفل <code>sync.Mutex</code> حول القسم، أو <code>atomic.Int64</code> لعداد بسيط.</p>', insight: 'كاشف السباقات يجد السباقات التي حدثت فعلاً أثناء التشغيل فقط. اختبر المسارات المتزامنة بحمل حقيقي.', caption: ['-race', 'WARNING: DATA RACE'], frames: [{set: {res: {text: 'go test -race → WARNING: DATA RACE', cls: 'warn'}}}]}
    ]
  });

  /* ---------- 02 · Deadlocks ---------- */
  L['phases/02/lesson-17.html'] = std({
    items: {
      g1: {kind: 'tile', x: 90, y: 110, w: 100, top: 'G1', label: 'G1'},
      g2: {kind: 'tile', x: 90, y: 300, w: 100, top: 'G2', label: 'G2'},
      a: {kind: 'box', x: 340, y: 110, w: 110, h: 50, text: 'lock A'},
      b: {kind: 'box', x: 340, y: 300, w: 110, h: 50, text: 'lock B'},
      h1: {kind: 'edge', from: 'a', to: 'g1', cls: 'teal', hide: true, label: 'يملك'},
      h2: {kind: 'edge', from: 'b', to: 'g2', cls: 'teal', hide: true, label: 'يملك'},
      w1: {kind: 'edge', from: 'g1', to: 'b', cls: 'bad', hide: true, label: 'ينتظر'},
      w2: {kind: 'edge', from: 'g2', to: 'a', cls: 'bad', hide: true, label: 'ينتظر'},
      out: {kind: 'term', x: 452, y: 300, w: 292, lines: []},
      src: src(['// G1', 'a.Lock(); b.Lock()', '// G2', 'b.Lock(); a.Lock()', '', '// fix: same order everywhere', 'a.Lock(); b.Lock()'], 80)
    },
    steps: [
      {title: 'كل goroutine تأخذ قفلاً', tag: 'حركة', learn: 'ترتيب أخذ الأقفال', body: '<p>تأخذ G1 القفل A، وفي الوقت نفسه تأخذ G2 القفل B.</p>', caption: ['Lock', 'G1 تملك A وG2 تملك B.'], frames: [{set: {src: {hl: 2}, h1: {hide: false}, a: {cls: 'teal'}}, wait: 300}, {set: {src: {hl: 4}, h2: {hide: false}, b: {cls: 'teal'}}}]},
      {title: 'انتظار متبادل', tag: 'تحذير', tagClass: 'warn', learn: 'الحلقة المغلقة', body: '<p>تطلب G1 القفل B الذي تملكه G2، وتطلب G2 القفل A الذي تملكه G1. كل واحدة تنتظر الأخرى إلى الأبد.</p>', insight: 'إذا كانت كل goroutines البرنامج محجوبة يكتشف runtime ذلك ويوقف البرنامج. أما إن بقيت goroutine أخرى تعمل فسيعلق الجزء العالق بصمت.', caption: ['deadlock', 'all goroutines are asleep'], frames: [{set: {w1: {hide: false, cls: 'bad flow'}, g1: {cls: 'warn'}}, wait: 400}, {set: {w2: {hide: false, cls: 'bad flow'}, g2: {cls: 'warn'}}, wait: 400}, {set: {g1: {cls: 'bad'}, g2: {cls: 'bad'}, out: {lines: ['fatal error: all goroutines are asleep', '- deadlock!']}}}]},
      {title: 'ترتيب ثابت للأقفال', tag: 'حل', tagClass: 'ok', learn: 'منع الحلقة', body: '<p>إذا أخذت كل goroutines القفلين بالترتيب نفسه (A ثم B) لا تتكون الحلقة: إحداهما تنتظر A، والأخرى تكمل وتحرر.</p>', caption: ['A ثم B', 'لا حلقة انتظار.'], frames: [{set: {src: {hl: 7}, w1: {hide: true}, w2: {hide: true}, h2: {hide: true}, b: {cls: ''}, g2: {cls: 'warn'}, g1: {cls: 'on'}, out: {lines: []}}, wait: 400}, {set: {h1: {hide: true}, a: {cls: ''}, g1: {cls: 'ok'}}, wait: 300}, {set: {g2: {cls: 'ok'}}}]}
    ]
  });

  /* ---------- 02 · Worker pools ---------- */
  const job = (n, i) => ({kind: 'token', x: 55, y: 70 + i * 62, r: 16, text: String(n)});
  L['phases/02/lesson-18.html'] = std({
    items: {
      q: {kind: 'zone', x: 20, y: 30, w: 70, h: 350, title: 'jobs'},
      j1: job(1, 0), j2: job(2, 1), j3: job(3, 2), j4: job(4, 3), j5: job(5, 4),
      w1: {kind: 'tile', x: 220, y: 90, w: 100, top: 'w1', label: 'عامل 1'},
      w2: {kind: 'tile', x: 220, y: 205, w: 100, top: 'w2', label: 'عامل 2'},
      w3: {kind: 'tile', x: 220, y: 320, w: 100, top: 'w3', label: 'عامل 3'},
      sum: {kind: 'box', x: 375, y: 210, w: 100, h: 60, title: 'results', text: 'sum 0'},
      src: src(['jobs := make(chan int)', 'results := make(chan int)', 'for w := 1; w <= 3; w++ {', '\tgo func() {', '\t\tfor j := range jobs {', '\t\t\tresults <- j * j', '\t\t}', '\t}()', '}'], 70)
    },
    steps: [
      {title: 'طابور ومجموعة عمال', learn: 'عدد ثابت من goroutines', body: '<p>بدل goroutine لكل مهمة، نبدأ ثلاثة عمال يقرؤون من قناة <code>jobs</code>. هذا يحد استهلاك الموارد مهما كثرت المهام.</p>', caption: ['3 عمال', 'خمس مهام في الطابور.'], frames: [{set: {src: {hl: 3}, w1: {cls: 'teal'}, w2: {cls: 'teal'}, w3: {cls: 'teal'}}}]},
      {title: 'سحب المهام بالتوازي', tag: 'حركة', learn: 'توزيع العمل', body: '<p>كل عامل يأخذ المهمة التالية المتاحة. يعمل الثلاثة في الوقت نفسه، ويرسل كل منهم مربع الرقم إلى <code>results</code>.</p>', caption: ['range jobs', 'العمال يعالجون 1 و2 و3.'], frames: [{set: {src: {hl: 5}, j1: {x: 220, y: 98}, j2: {x: 220, y: 213}, j3: {x: 220, y: 328}}, ms: 800}, {set: {w1: {cls: 'on'}, w2: {cls: 'on'}, w3: {cls: 'on'}, j1: {text: '1'}, j2: {text: '4'}, j3: {text: '9'}, src: {hl: 6}}, wait: 400}, {set: {j1: {x: 375, y: 210}, j2: {x: 375, y: 210}, j3: {x: 375, y: 210}}, ms: 800}, {set: {j1: {hide: true}, j2: {hide: true}, j3: {hide: true}, sum: {text: 'sum 14', pulse: true}, w1: {cls: 'teal'}, w2: {cls: 'teal'}, w3: {cls: 'teal'}, j4: {y: 70}, j5: {y: 132}}, ms: 500}]},
      {title: 'بقية المهام', tag: 'حركة', learn: 'العامل الحر يأخذ التالي', body: '<p>العاملان الأسرع يأخذان 4 و5. ترتيب النتائج قد يختلف بين التشغيلات؛ المجموع وحده ثابت: 1+4+9+16+25 = 55.</p>', caption: ['sum', '55'], frames: [{set: {j4: {x: 220, y: 98}, j5: {x: 220, y: 213}}, ms: 800}, {set: {j4: {text: '16'}, j5: {text: '25'}, w1: {cls: 'on'}, w2: {cls: 'on'}}, wait: 400}, {set: {j4: {x: 375, y: 210}, j5: {x: 375, y: 210}}, ms: 800}, {set: {j4: {hide: true}, j5: {hide: true}, sum: {text: 'sum 55', cls: 'ok', pulse: true}, w1: {cls: 'teal'}, w2: {cls: 'teal'}}}]},
      {title: 'الإغلاق والانتظار', tag: 'قاعدة', tagClass: 'ok', learn: 'close وWaitGroup', body: '<p>بعد إرسال كل المهام يغلق المنتج <code>jobs</code>، فتنتهي حلقات range ويخرج العمال. تنتظرهم WaitGroup ثم تُغلق <code>results</code> حتى تنتهي حلقة الجمع.</p>', insight: 'اربط العمال بـ <code>ctx.Done()</code> أيضاً حتى يتوقفوا عند إلغاء العملية.', caption: ['close(jobs)', 'خرج العمال الثلاثة.'], frames: [{set: {q: {cls: 'on'}, w1: {cls: 'ok'}, w2: {cls: 'ok'}, w3: {cls: 'ok'}}}]}
    ]
  });

  /* ---------- 02 · Pipelines ---------- */
  L['phases/02/lesson-20.html'] = std({
    items: {
      e1: {kind: 'edge', from: 'gen', to: 'sq', cls: 'muted', label: 'chan'},
      e2: {kind: 'edge', from: 'sq', to: 'sum', cls: 'muted', label: 'chan'},
      gen: {kind: 'tile', x: 70, y: 180, w: 100, top: 'gen', label: 'المولّد', sub: '1, 2, 3'},
      sq: {kind: 'tile', x: 225, y: 180, w: 100, top: 'n*n', label: 'التربيع'},
      sum: {kind: 'tile', x: 380, y: 180, w: 100, top: 'sum', label: 'الجمع'},
      v: {kind: 'token', x: 70, y: 188, r: 15, text: '1', hide: true},
      total: {kind: 'box', x: 380, y: 330, w: 120, h: 44, title: 'total', text: '0'},
      src: src(['func gen(nums ...int) <-chan int', 'func sq(in <-chan int) <-chan int', '', 'for v := range sq(gen(1, 2, 3)) {', '\ttotal += v', '}', '// total == 14'], 96)
    },
    steps: [
      {title: 'مراحل متصلة بقنوات', learn: 'كل مرحلة goroutine', body: '<p>كل مرحلة goroutine تقرأ من قناة وتكتب في أخرى. المولّد يرسل 1 و2 و3، والتربيع يحوّل كل قيمة، والجمع يستهلك.</p>', caption: ['pipeline', 'gen → sq → sum'], frames: [{set: {src: {hl: 4}, gen: {cls: 'teal'}, sq: {cls: 'teal'}, sum: {cls: 'teal'}}}]},
      {title: 'القيم تتدفق', tag: 'حركة', learn: 'معالجة متداخلة', body: '<p>تمر كل قيمة بالمراحل بالتتابع، لكن المراحل تعمل معاً: بينما يُجمع 1 يكون 2 في التربيع.</p>', caption: ['1 → 1, 2 → 4, 3 → 9', 'total = 14'], frames: [{set: {v: {hide: false, x: 70, y: 188, text: '1'}, e1: {cls: 'flow'}}, ms: 0}, {set: {v: {x: 225}}, ms: 600}, {set: {v: {text: '1'}, e2: {cls: 'flow'}}, ms: 0, wait: 150}, {set: {v: {x: 380}}, ms: 600}, {set: {total: {text: '1', pulse: true}, v: {x: 70, text: '2'}}, ms: 0}, {set: {v: {x: 225}}, ms: 600}, {set: {v: {text: '4'}}, ms: 0, wait: 150}, {set: {v: {x: 380}}, ms: 600}, {set: {total: {text: '5', pulse: true}, v: {x: 70, text: '3'}}, ms: 0}, {set: {v: {x: 225}}, ms: 600}, {set: {v: {text: '9'}}, ms: 0, wait: 150}, {set: {v: {x: 380}}, ms: 600}, {set: {total: {text: '14', cls: 'ok', pulse: true}, v: {hide: true}}}]},
      {title: 'الإغلاق ينتشر', tag: 'قاعدة', tagClass: 'ok', learn: 'إنهاء المراحل بالترتيب', body: '<p>يغلق المولّد قناته بعد آخر قيمة، فتنتهي حلقة range في التربيع فيغلق قناته بدوره، ثم تنتهي حلقة الجمع. كل مرحلة تغلق ما تملكه فقط.</p>', insight: 'إن توقف المستهلك مبكراً فقد تبقى المراحل السابقة محجوبة. مرر <code>ctx</code> إلى كل مرحلة ليتوقف الجميع.', caption: ['close', 'انتهت المراحل الثلاث.'], frames: [{set: {gen: {cls: 'ok'}, e1: {cls: 'muted'}}, wait: 400}, {set: {sq: {cls: 'ok'}, e2: {cls: 'muted'}}, wait: 400}, {set: {sum: {cls: 'ok'}}}]}
    ]
  });

  /* ---------- 03 · Table-driven tests ---------- */
  const row = (i, name, input, want) => ({kind: 'box', x: 105, y: 70 + i * 82, w: 170, h: 54, title: name, text: input + ' → ' + want, size: 'small'});
  L['phases/03/lesson-02.html'] = std({
    items: {
      r0: row(0, 'empty', '""', '0'), r1: row(1, 'two words', '"go test"', '2'), r2: row(2, 'extra spaces', '"  a   b "', '2'), r3: row(3, 'comma', '"a,b"', '2'),
      fn: {kind: 'tile', x: 330, y: 190, w: 120, top: 'f(x)', label: 'WordCount'},
      tok: {kind: 'token', x: 105, y: 70, r: 14, text: '', hide: true},
      out: {kind: 'term', x: 452, y: 250, w: 292, lines: []},
      src: src(['tests := []struct {', '\tname string; in string; want int', '}{ /* rows */ }', 'for _, tt := range tests {', '\tt.Run(tt.name, func(t *testing.T) {', '\t\tgot := WordCount(tt.in)', '\t\tif got != tt.want { t.Errorf(...) }', '\t})', '}'], 40, 'wc_test.go')
    },
    steps: [
      {title: 'الحالات بيانات', learn: 'جدول بدل تكرار الكود', body: '<p>بدل كتابة اختبار لكل حالة، نصف الحالات في شريحة: اسم ومدخل ونتيجة متوقعة. يضاف سطر جديد دون تكرار منطق الاختبار.</p>', caption: ['tests', 'أربع حالات.'], frames: [{set: {src: {hl: 1}, r0: {pulse: true}, r1: {pulse: true}, r2: {pulse: true}, r3: {pulse: true}}}]},
      {title: 'تشغيل كل صف', tag: 'حركة', learn: 't.Run لكل حالة', body: '<p>تمر الحلقة على الصفوف، ويشغّل <code>t.Run</code> كل صف كاختبار فرعي باسمه. تنجح الحالات الثلاث الأولى.</p>', caption: ['PASS', 'empty · two words · extra spaces'], frames: [{set: {src: {hl: 5}, tok: {hide: false, x: 105, y: 70}}, ms: 0}, {set: {tok: {x: 330, y: 190}}, ms: 500}, {set: {r0: {cls: 'ok', pulse: true}, tok: {x: 105, y: 152}}, ms: 0, wait: 200}, {set: {tok: {x: 330, y: 190}}, ms: 500}, {set: {r1: {cls: 'ok', pulse: true}, tok: {x: 105, y: 234}}, ms: 0, wait: 200}, {set: {tok: {x: 330, y: 190}}, ms: 500}, {set: {r2: {cls: 'ok', pulse: true}, tok: {hide: true}}}]},
      {title: 'حالة تكشف خطأ', tag: 'تحذير', tagClass: 'warn', learn: 'قراءة رسالة الفشل', body: '<p>الصف <code>comma</code> يتوقع 2 لكن الدالة تعيد 1، لأن <code>strings.Fields</code> تفصل بالمسافات فقط. اسم الاختبار الفرعي يحدد مكان المشكلة مباشرة.</p>', insight: 'اكتب الرسالة بصيغة <code>got X, want Y</code> مع المدخل، حتى يفهم القارئ الفشل دون فتح الكود.', caption: ['FAIL', 'TestWordCount/comma'], frames: [{set: {tok: {hide: false, x: 105, y: 316}}, ms: 0}, {set: {tok: {x: 330, y: 190}}, ms: 500}, {set: {r3: {cls: 'bad', pulse: true}, fn: {cls: 'bad'}, tok: {hide: true}, src: {hl: 7}, out: {lines: ['$ go test -run TestWordCount', 'WordCount("a,b") = 1, want 2', '--- FAIL: TestWordCount/comma']}}}]}
    ]
  });

  /* ---------- 04 · HTTP server request flow ---------- */
  L['phases/04/lesson-04.html'] = std({
    items: {
      e1: {kind: 'edge', from: 'client', to: 'srv', cls: 'muted', label: 'TCP'},
      e2: {kind: 'edge', from: 'srv', to: 'mux', cls: 'muted'},
      e3: {kind: 'edge', from: 'mux', to: 'h', cls: 'muted'},
      e4: {kind: 'edge', from: 'h', to: 'client', cls: 'muted', label: 'رد'},
      client: {kind: 'tile', x: 90, y: 100, w: 110, top: 'curl', label: 'العميل'},
      srv: {kind: 'tile', x: 340, y: 100, w: 110, top: ':8080', label: 'http.Server'},
      mux: {kind: 'tile', x: 340, y: 285, w: 110, top: 'mux', label: 'ServeMux'},
      h: {kind: 'tile', x: 90, y: 285, w: 110, top: 'func', label: 'المعالج'},
      req: {kind: 'token', x: 90, y: 108, w: 62, r: 15, text: 'GET', hide: true},
      info: {kind: 'box', x: 215, y: 192, w: 210, h: 40, text: '', size: 'small', hide: true},
      src: src(['func show(w http.ResponseWriter,', '\tr *http.Request) {', '\tid := r.PathValue("id")', '\tw.Header().Set("Content-Type",', '\t\t"application/json")', '\tfmt.Fprintf(w, `{"id":%q}`, id)', '}', '', 'mux := http.NewServeMux()', 'mux.HandleFunc("GET /orders/{id}", show)', 'srv := &http.Server{Addr: ":8080",', '\tHandler: mux}'], 40)
    },
    steps: [
      {title: 'الطلب يصل', tag: 'حركة', learn: 'سطر الطلب والترويسات', body: '<p>يفتح العميل اتصال TCP ويرسل <code>GET /orders/7</code>. يقرأ <code>http.Server</code> سطر الطلب والترويسات وينشئ <code>*http.Request</code>.</p>', insight: 'اضبط <code>ReadHeaderTimeout</code> وبقية المهل في الخادم؛ القيم الافتراضية لا تضع حداً زمنياً.', caption: ['GET /orders/7', 'وصل إلى الخادم.'], frames: [{set: {req: {hide: false}, client: {cls: 'on'}}, ms: 0}, {set: {req: {x: 340}, e1: {cls: 'flow'}}, ms: 900}, {set: {srv: {cls: 'on', pulse: true}, src: {hl: 11}, info: {hide: false, text: 'GET /orders/7 HTTP/1.1'}}}]},
      {title: 'التوجيه بالنمط', tag: 'حركة', learn: 'أنماط ServeMux', body: '<p>يطابق <code>ServeMux</code> الطريقة والمسار مع النمط <code>GET /orders/{id}</code>، ويستخرج المقطع <code>id = "7"</code>.</p>', caption: ['ServeMux', 'تطابق GET /orders/{id}'], frames: [{set: {req: {y: 293}, e2: {cls: 'flow'}}, ms: 800}, {set: {mux: {cls: 'on', pulse: true}, src: {hl: 10}, info: {text: 'PathValue("id") = "7"'}}}]},
      {title: 'المعالج يكتب الرد', tag: 'حركة', learn: 'ResponseWriter', body: '<p>يستدعي الخادم المعالج في goroutine خاصة بالطلب. يكتب المعالج الترويسات ثم الجسم؛ أول كتابة ترسل الحالة 200 تلقائياً.</p>', caption: ['handler', '{"id":"7"}'], frames: [{set: {req: {x: 90}, e3: {cls: 'flow'}}, ms: 800}, {set: {h: {cls: 'on', pulse: true}, src: {hl: 6}, req: {text: '200', cls: 'ok'}}}]},
      {title: 'الرد يعود', tag: 'نتيجة', tagClass: 'ok', learn: 'إكمال الدورة', body: '<p>يصل الرد <code>200</code> مع جسم JSON إلى العميل. لو طلب مساراً غير مسجل لأعاد ServeMux الحالة 404، ولو استخدم طريقة أخرى مثل POST لأعاد 405 مع ترويسة <code>Allow</code>.</p>', caption: ['200 OK', '{"id":"7"}'], frames: [{set: {req: {y: 108}, e4: {cls: 'flow'}}, ms: 900}, {set: {client: {cls: 'ok', pulse: true}, req: {hide: true}, info: {text: '200 · {"id":"7"}'}}}]}
    ]
  });

  /* ---------- 04 · Middleware ---------- */
  L['phases/04/lesson-15.html'] = std({
    items: {
      log: {kind: 'zone', x: 20, y: 24, w: 410, h: 372, title: 'logging'},
      auth: {kind: 'zone', x: 62, y: 70, w: 326, h: 280, title: 'auth'},
      h: {kind: 'tile', x: 225, y: 210, w: 120, top: 'handler', label: 'المعالج'},
      req: {kind: 'token', x: 0, y: 30, w: 60, r: 15, text: 'GET', hide: true},
      note: {kind: 'box', x: 225, y: 380, w: 300, h: 34, text: '', size: 'small', hide: true},
      src: code(['func logging(next http.Handler) http.Handler {', '\treturn http.HandlerFunc(func(', '\t\tw http.ResponseWriter, r *http.Request,', '\t) {', '\t\tstart := time.Now()', '\t\tnext.ServeHTTP(w, r)', '\t\tlog.Println(r.URL.Path, time.Since(start))', '\t})', '}', '', 'srv.Handler = logging(auth(mux))'], 440, 40, 314, 'main.go')
    },
    steps: [
      {title: 'طبقات حول المعالج', learn: 'دالة تأخذ Handler وتعيد Handler', body: '<p>الوسيط دالة تستقبل <code>http.Handler</code> وتعيد Handler يلفه. التركيب <code>logging(auth(mux))</code> يصنع طبقات: الخارجية تُنفذ أولاً.</p>', caption: ['logging(auth(mux))', 'ثلاث طبقات.'], frames: [{set: {src: {hl: 11}, log: {cls: 'on'}}, wait: 300}, {set: {auth: {cls: 'on'}, log: {cls: ''}}, wait: 300}, {set: {auth: {cls: ''}, h: {cls: 'on'}}}]},
      {title: 'الطلب يدخل', tag: 'حركة', learn: 'الطريق إلى الداخل', body: '<p>يبدأ logging مؤقتاً، ثم يتحقق auth من الرمز، ثم يصل الطلب إلى المعالج.</p>', caption: ['next.ServeHTTP', 'logging ← auth ← handler'], frames: [{set: {h: {cls: ''}, req: {hide: false, x: 40, y: 50}}, ms: 0}, {set: {req: {x: 90, y: 90}, log: {cls: 'on'}, src: {hl: 5}}, ms: 600}, {set: {req: {x: 225, y: 140}, auth: {cls: 'on'}}, ms: 600}, {set: {h: {cls: 'on', pulse: true}, req: {x: 225, y: 218}}, ms: 500}]},
      {title: 'الرد يخرج', tag: 'حركة', learn: 'الطريق إلى الخارج', body: '<p>بعد أن يعيد المعالج، يكمل كل وسيط ما بعد <code>next.ServeHTTP</code>. هنا يسجل logging المدة والحالة.</p>', caption: ['log', 'GET /orders 200 3ms'], frames: [{set: {req: {text: '200', cls: 'ok'}}, wait: 300}, {set: {req: {x: 225, y: 90}}, ms: 600}, {set: {req: {x: 410, y: 380}, src: {hl: 7}}, ms: 700}, {set: {note: {hide: false, text: 'GET /orders 200 3ms', cls: 'ok'}, req: {hide: true}}}]},
      {title: 'قطع السلسلة', tag: 'تحذير', tagClass: 'warn', learn: 'الرد المبكر', body: '<p>طلب بلا رمز يرده auth بـ <code>401</code> ولا يستدعي next، فلا يصل إلى المعالج. يرى logging الحالة 401 ويسجلها.</p>', insight: 'الوسيط الذي يكتب رداً يجب ألا يستدعي next بعدها. اجعل ذلك واضحاً بـ <code>return</code>.', caption: ['401', 'لم يُستدع المعالج.'], frames: [{set: {h: {cls: ''}, auth: {cls: ''}, log: {cls: ''}, note: {hide: true}, req: {hide: false, x: 40, y: 50, text: 'GET', cls: ''}}, ms: 0}, {set: {req: {x: 90, y: 90}, log: {cls: 'on'}}, ms: 600}, {set: {auth: {cls: 'bad', pulse: true}, req: {text: '401', cls: 'bad'}}, wait: 400}, {set: {req: {x: 410, y: 380}}, ms: 700}, {set: {note: {hide: false, text: 'GET /orders 401 0ms', cls: 'bad'}, req: {hide: true}}}]}
    ]
  });

  /* ---------- 05 · Transactions ---------- */
  L['phases/05/lesson-11.html'] = std({
    items: {
      tx: {kind: 'zone', x: 24, y: 30, w: 410, h: 230, title: 'المعاملة'},
      a: {kind: 'box', x: 120, y: 150, w: 150, h: 60, title: 'حساب A', text: '1000'},
      b: {kind: 'box', x: 330, y: 150, w: 150, h: 60, title: 'حساب B', text: '500'},
      m: {kind: 'token', x: 120, y: 150, w: 64, r: 15, text: '200', hide: true},
      st: {kind: 'box', x: 225, y: 330, w: 300, h: 46, text: 'لا معاملة'},
      src: src(['tx, err := pool.Begin(ctx)', 'if err != nil { return err }', 'defer tx.Rollback(ctx) // no-op after Commit', '_, err = tx.Exec(ctx, debitSQL, 200, a)', '_, err = tx.Exec(ctx, creditSQL, 200, b)', 'if err != nil { return err } // rollback', 'return tx.Commit(ctx)'], 80)
    },
    steps: [
      {title: 'BEGIN', learn: 'وحدة عمل واحدة', body: '<p>التحويل خطوتان: خصم من A وإضافة إلى B. داخل معاملة تُعامل الخطوتان كوحدة: تنجحان معاً أو لا يحدث شيء.</p>', caption: ['BEGIN', 'بدأت المعاملة.'], frames: [{set: {src: {hl: 1}, tx: {cls: 'on'}, st: {text: 'BEGIN', cls: 'teal'}}}]},
      {title: 'خصم مؤقت', tag: 'حركة', learn: 'التغيير غير المثبت', body: '<p>يخصم الأمر الأول 200 من A. التغيير مرئي داخل المعاملة فقط؛ الجلسات الأخرى ما زالت ترى 1000 حتى الالتزام.</p>', caption: ['UPDATE', 'A = 800 داخل المعاملة.'], frames: [{set: {src: {hl: 4}, m: {hide: false}}, ms: 0}, {set: {a: {text: '800', cls: 'warn', pulse: true}, m: {x: 225, y: 150}}, ms: 700}]},
      {title: 'فشل والتراجع', tag: 'تحذير', tagClass: 'warn', learn: 'ROLLBACK', body: '<p>يفشل الأمر الثاني (مثلاً حساب B مجمد). تعود الدالة بالخطأ، فينفذ <code>defer tx.Rollback</code> ويلغي الخصم. يعود A إلى 1000.</p>', insight: 'لا تترك معاملة مفتوحة عند الخطأ: defer Rollback فور Begin يحمي كل مسارات الخروج.', caption: ['ROLLBACK', 'لم يتغير شيء.'], frames: [{set: {src: {hl: 5}, b: {cls: 'bad', pulse: true}, m: {cls: 'bad'}}, wait: 400}, {set: {src: {hl: 3}, st: {text: 'ROLLBACK', cls: 'bad'}, m: {x: 120}}, ms: 700}, {set: {a: {text: '1000', cls: '', pulse: true}, b: {cls: ''}, m: {hide: true}, tx: {cls: ''}}}]},
      {title: 'نجاح والالتزام', tag: 'نتيجة', tagClass: 'ok', learn: 'COMMIT', body: '<p>في المحاولة الناجحة ينفذ الأمران ثم <code>Commit</code>. يصبح التغيير دائماً ومرئياً للجميع في لحظة واحدة: A = 800 وB = 700.</p>', caption: ['COMMIT', 'A = 800 · B = 700'], frames: [{set: {tx: {cls: 'on'}, st: {text: 'BEGIN', cls: 'teal'}, m: {hide: false, x: 120, y: 150, cls: ''}}, ms: 0}, {set: {a: {text: '800', cls: 'warn'}, m: {x: 330}}, ms: 900}, {set: {b: {text: '700', cls: 'warn', pulse: true}, m: {hide: true}, src: {hl: 7}}, wait: 300}, {set: {a: {cls: 'ok'}, b: {cls: 'ok'}, st: {text: 'COMMIT', cls: 'ok'}, tx: {cls: ''}}}]}
    ]
  });

  /* ---------- 06 · Password hashing ---------- */
  L['phases/06/lesson-02.html'] = std({
    items: {
      e1: {kind: 'edge', from: 'pw', to: 'bc', cls: 'muted'},
      e2: {kind: 'edge', from: 'salt', to: 'bc', cls: 'muted'},
      e3: {kind: 'edge', from: 'bc', to: 'db', cls: 'muted'},
      pw: {kind: 'box', x: 90, y: 70, w: 130, h: 46, title: 'كلمة المرور', text: 's3cret!'},
      salt: {kind: 'box', x: 330, y: 70, w: 130, h: 46, title: 'ملح عشوائي', text: '16 bytes', cls: 'teal'},
      bc: {kind: 'tile', x: 210, y: 190, w: 130, top: 'bcrypt', label: 'cost 10'},
      db: {kind: 'box', x: 210, y: 330, w: 360, h: 50, title: 'المخزن في قاعدة البيانات', text: '$2a$10$MSgFxoKebxUJe9yqHvbLb.…', size: 'small'},
      res: {kind: 'box', x: 210, y: 400, w: 360, h: 34, text: '', size: 'small', hide: true},
      src: src(['hash, err := bcrypt.GenerateFromPassword(', '\t[]byte(password), bcrypt.DefaultCost)', '// store hash, never the password', '', 'err = bcrypt.CompareHashAndPassword(', '\thash, []byte(input))', '// err == nil  -> correct password'], 96)
    },
    steps: [
      {title: 'التجزئة عند التسجيل', tag: 'حركة', learn: 'تخزين التجزئة لا الكلمة', body: '<p>لا تُخزن كلمة المرور. تخلطها bcrypt مع ملح عشوائي وتكرر الحساب عمداً ببطء، ثم تحفظ النتيجة.</p><p>النص المخزن يحمل الخوارزمية <code>$2a$</code> والتكلفة <code>10</code> والملح والتجزئة معاً.</p>', insight: 'البطء مقصود: يجعل تخمين ملايين الكلمات مكلفاً على من سرق قاعدة البيانات.', caption: ['GenerateFromPassword', '$2a$10$…'], frames: [{set: {src: {hl: 1}, e1: {cls: 'flow'}, e2: {cls: 'flow'}}, wait: 400}, {set: {bc: {cls: 'on', pulse: true}}, wait: 500}, {set: {e3: {cls: 'flow'}, db: {cls: 'teal', pulse: true}}}]},
      {title: 'الكلمة نفسها، تجزئة مختلفة', learn: 'دور الملح', body: '<p>تجزئة الكلمة نفسها مرة ثانية تعطي نصاً مختلفاً لأن الملح جديد. لذلك لا يكشف تطابق التجزئات أن مستخدمين يشتركان في الكلمة نفسها.</p>', caption: ['ملح جديد', 'نتيجة مختلفة كلياً.'], frames: [{set: {salt: {text: 'new salt', pulse: true}, db: {text: '$2a$10$Zk… (مختلف)', pulse: true}}}]},
      {title: 'التحقق عند الدخول', tag: 'حركة', learn: 'CompareHashAndPassword', body: '<p>عند الدخول تقرأ الدالة الملح والتكلفة من النص المخزن، وتعيد الحساب على الكلمة المدخلة، وتقارن النتيجتين بزمن ثابت.</p>', caption: ['Compare', 'err == nil: الكلمة صحيحة.'], frames: [{set: {src: {hl: 5}, salt: {text: 'من التجزئة', cls: 'teal'}, db: {text: '$2a$10$MSgFxoKebxUJe9yqHvbLb.…'}, pw: {text: 's3cret!', cls: 'ok'}}, wait: 400}, {set: {bc: {cls: 'ok', pulse: true}, res: {hide: false, text: 'err == nil → الدخول مسموح', cls: 'ok'}}}]},
      {title: 'كلمة خاطئة', tag: 'تحذير', tagClass: 'warn', learn: 'رسالة الرفض', body: '<p>كلمة خاطئة تعيد خطأ <code>bcrypt.ErrMismatchedHashAndPassword</code>. أظهر للمستخدم رسالة عامة واحدة لكل حالات الفشل حتى لا تكشف أي الحسابات موجود.</p>', insight: 'أضف تحديداً لمعدل المحاولات لكل حساب وكل عنوان، فالتجزئة وحدها لا تمنع التخمين عبر الواجهة.', caption: ['guess', 'hashedPassword is not the hash of the given password'], frames: [{set: {pw: {text: 'guess', cls: 'bad', pulse: true}}, wait: 300}, {set: {bc: {cls: 'bad', pulse: true}, res: {text: 'ErrMismatchedHashAndPassword', cls: 'bad'}}}]}
    ]
  });

  /* ---------- 06 · JWT ---------- */
  L['phases/06/lesson-06.html'] = std({
    items: {
      h: {kind: 'box', x: 80, y: 90, w: 130, h: 64, title: 'header', text: 'eyJhbGciOi…\nHS256', size: 'small', cls: 'teal'},
      p: {kind: 'box', x: 225, y: 90, w: 130, h: 64, title: 'payload', text: 'eyJzdWIiOi…\nrole: user', size: 'small', cls: 'on'},
      s: {kind: 'box', x: 370, y: 90, w: 130, h: 64, title: 'signature', text: 'YR4FMWou…', size: 'small', cls: 'ok'},
      key: {kind: 'token', x: 225, y: 230, w: 110, r: 15, text: 'secret', cls: 'muted', hide: true},
      calc: {kind: 'tile', x: 225, y: 300, w: 120, top: 'HMAC', label: 'HMAC-SHA256', hide: true},
      res: {kind: 'box', x: 225, y: 395, w: 330, h: 36, text: '', size: 'small', hide: true},
      src: src(['// token = base64url(header) + "." +', '//         base64url(payload) + "." +', '//         base64url(HMAC(secret, header.payload))', 'mac := hmac.New(sha256.New, secret)', 'mac.Write([]byte(header + "." + payload))', 'ok := hmac.Equal(mac.Sum(nil), sig)'], 96)
    },
    steps: [
      {title: 'ثلاثة أجزاء', learn: 'بنية الرمز', body: '<p>رمز JWT ثلاثة أجزاء بينها نقاط: ترويسة تحدد الخوارزمية، وحمولة فيها الادعاءات مثل <code>sub</code> و<code>exp</code>، وتوقيع.</p><p>الترويسة والحمولة مرمّزتان بـ base64url فقط، أي <b>مقروءتان</b> لأي أحد.</p>', insight: 'لا تضع أسراراً في الحمولة. التوقيع يمنع التعديل، لا القراءة.', caption: ['header.payload.signature', 'ثلاثة أجزاء.'], frames: [{set: {h: {pulse: true}, p: {pulse: true}, s: {pulse: true}}}]},
      {title: 'التوقيع', tag: 'حركة', learn: 'HMAC بمفتاح سري', body: '<p>يحسب الخادم HMAC-SHA256 على «الترويسة.الحمولة» بمفتاح سري لا يعرفه إلا هو. الناتج هو الجزء الثالث.</p>', caption: ['HMAC', 'التوقيع يعتمد على كل بايت في الجزأين.'], frames: [{set: {calc: {hide: false}, key: {hide: false}, src: {hl: 4}}, wait: 300}, {set: {calc: {cls: 'on', pulse: true}, src: {hl: 5}}, wait: 400}, {set: {s: {cls: 'ok', pulse: true}}}]},
      {title: 'التحقق', tag: 'حركة', learn: 'إعادة الحساب والمقارنة', body: '<p>عند كل طلب يعيد الخادم حساب التوقيع ويقارنه بزمن ثابت بـ <code>hmac.Equal</code>. ثم يفحص <code>exp</code> والجمهور والمصدر قبل قبول الادعاءات.</p>', caption: ['hmac.Equal', 'التوقيع مطابق.'], frames: [{set: {src: {hl: 6}, calc: {cls: 'ok', pulse: true}, res: {hide: false, text: 'التوقيع صحيح و exp لم ينتهِ → مقبول', cls: 'ok'}}}]},
      {title: 'محاولة تعديل', tag: 'تحذير', tagClass: 'warn', learn: 'لماذا يفشل التزوير', body: '<p>لو غيّر مهاجم <code>role</code> إلى admin فسيتغير نص الحمولة، ولن يطابق التوقيع القديم. دون المفتاح لا يستطيع حساب توقيع جديد، فيرفض الخادم الرمز بـ 401.</p>', insight: 'حدد الخوارزمية المقبولة في الخادم صراحة، ولا تثق بقيمة <code>alg</code> القادمة في الترويسة.', caption: ['role: admin', 'التوقيع لا يطابق → 401'], frames: [{set: {p: {text: 'eyJzdWIiOi…\nrole: admin', cls: 'bad', pulse: true}}, wait: 400}, {set: {calc: {cls: 'bad', pulse: true}, s: {cls: 'bad'}, res: {text: 'hmac.Equal = false → 401 Unauthorized', cls: 'bad'}}}]}
    ]
  });

  /* ---------- 10 · RAG ---------- */
  L['phases/10/lesson-10.html'] = std({
    items: {
      e1: {kind: 'edge', from: 'q', to: 'emb', cls: 'muted'},
      e2: {kind: 'edge', from: 'emb', to: 'vdb', cls: 'muted'},
      e3: {kind: 'edge', from: 'vdb', to: 'ctx', cls: 'muted'},
      e4: {kind: 'edge', from: 'ctx', to: 'llm', cls: 'muted'},
      q: {kind: 'box', x: 80, y: 70, w: 130, h: 50, title: 'السؤال', text: 'مدة الاسترجاع؟'},
      emb: {kind: 'tile', x: 225, y: 70, w: 100, top: 'embed', label: 'تضمين'},
      vdb: {kind: 'tile', x: 370, y: 70, w: 100, top: 'vec', label: 'قاعدة المتجهات', cls: 'teal'},
      ctx: {kind: 'box', x: 330, y: 250, w: 170, h: 96, title: 'السياق المسترجع', text: '§3 0.82\n§7 0.79\n§1 0.61', size: 'small', hide: true},
      llm: {kind: 'tile', x: 100, y: 250, w: 110, top: 'LLM', label: 'النموذج'},
      ans: {kind: 'box', x: 175, y: 385, w: 330, h: 42, text: '', size: 'small', hide: true},
      tok: {kind: 'token', x: 80, y: 70, r: 12, text: '', hide: true},
      src: src(['qv := embed(ctx, question)', 'chunks := store.Nearest(ctx, qv, 3)', 'if len(chunks) == 0 || chunks[0].Score < 0.5 {', '\treturn "لا أعرف من المصادر المتاحة"', '}', 'prompt := buildPrompt(question, chunks)', 'answer := llm.Generate(ctx, prompt)'], 80)
    },
    steps: [
      {title: 'السؤال يصبح متجهاً', tag: 'حركة', learn: 'التضمين', body: '<p>يحوّل نموذج التضمين السؤال إلى متجه أرقام يمثل معناه. الوثائق نفسها فُهرست مسبقاً بالطريقة ذاتها: قُسمت إلى مقاطع وخُزن متجه كل مقطع.</p>', caption: ['embed', 'السؤال → متجه'], frames: [{set: {tok: {hide: false}, src: {hl: 1}}, ms: 0}, {set: {tok: {x: 225}, e1: {cls: 'flow'}}, ms: 800}, {set: {emb: {cls: 'on', pulse: true}}}]},
      {title: 'البحث عن الأقرب', tag: 'حركة', learn: 'الاسترجاع بالتشابه', body: '<p>تبحث قاعدة المتجهات عن المقاطع الأقرب معنى. نأخذ أفضل ثلاثة مع درجات التشابه.</p>', insight: 'درجة التشابه ليست دليلاً على صحة الإجابة. ضع حداً أدنى، وقيّم الاسترجاع على أسئلة حقيقية.', caption: ['Nearest(3)', '§3 و§7 و§1'], frames: [{set: {tok: {x: 370}, e2: {cls: 'flow'}, src: {hl: 2}}, ms: 800}, {set: {vdb: {cls: 'on', pulse: true}}, wait: 300}, {set: {ctx: {hide: false, pulse: true}, e3: {cls: 'flow'}, tok: {hide: true}}}]},
      {title: 'بناء الطلب', learn: 'السياق والتعليمات', body: '<p>يُبنى الطلب من تعليمات واضحة، والمقاطع المسترجعة مع معرفاتها، ثم السؤال. التعليمات تطلب الإجابة من المصادر فقط مع ذكر المرجع.</p>', caption: ['prompt', 'تعليمات + مقاطع + سؤال'], frames: [{set: {src: {hl: 6}, e4: {cls: 'flow'}, llm: {cls: 'teal'}}}]},
      {title: 'إجابة بمراجع', tag: 'نتيجة', tagClass: 'ok', learn: 'الإسناد إلى المصادر', body: '<p>يولّد النموذج إجابة تذكر المقطع الذي اعتمدت عليه، فيستطيع القارئ التحقق منها.</p>', caption: ['answer', '14 يوماً من الاستلام [§3]'], frames: [{set: {src: {hl: 7}, llm: {cls: 'on', pulse: true}}, wait: 400}, {set: {ans: {hide: false, text: 'الاسترجاع خلال 14 يوماً من الاستلام [§3]', cls: 'ok'}}}]},
      {title: 'حين لا يوجد مصدر', tag: 'تحذير', tagClass: 'warn', learn: 'الامتناع', body: '<p>إذا كانت أفضل درجة أقل من الحد فلا نرسل شيئاً إلى النموذج، ونعيد «لا أعرف من المصادر المتاحة». هذا أفضل من إجابة واثقة بلا دليل.</p>', caption: ['score < 0.5', 'امتناع صريح.'], frames: [{set: {ctx: {text: '§9 0.31', cls: 'warn'}, src: {hl: 3}, e4: {cls: 'muted'}, llm: {cls: ''}, ans: {text: 'لا أعرف من المصادر المتاحة', cls: 'warn'}}}]}
    ]
  });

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
