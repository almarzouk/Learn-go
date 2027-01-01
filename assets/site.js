const key = 'go-academy-static-v1';
let study;
try { study = JSON.parse(localStorage.getItem(key)) || {}; } catch { study = {}; }
study.lessons ??= {};
function persist() {
  try { localStorage.setItem(key, JSON.stringify(study)); } catch {}
}
const base = document.body.dataset.base || '';
const main = document.querySelector('main');
const current = main.dataset.lesson;
const lessons = typeof academyLessons === 'undefined' ? [] : academyLessons;
const numberFormat = Intl.NumberFormat('ar');
const svgNS = 'http://www.w3.org/2000/svg';

const icons = {
  book: 'M4 5.5C4 4.7 4.7 4 5.5 4H10c1.1 0 2 .9 2 2v14c0-.8-.7-1.5-1.5-1.5h-5C4.7 18.5 4 17.8 4 17z M20 5.5c0-.8-.7-1.5-1.5-1.5H14c-1.1 0-2 .9-2 2v14c0-.8.7-1.5 1.5-1.5h5c.8 0 1.5-.7 1.5-1.5z',
  chevron: 'M15 6l-6 6 6 6',
  sun: 'M12 4V2 M12 22v-2 M4.9 4.9 3.5 3.5 M20.5 20.5l-1.4-1.4 M4 12H2 M22 12h-2 M4.9 19.1l-1.4 1.4 M20.5 3.5l-1.4 1.4 M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10z',
  moon: 'M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z',
  menu: 'M4 6h16 M4 12h16 M4 18h16',
  grid: 'M4 4h7v7H4z M13 4h7v7h-7z M4 13h7v7H4z M13 13h7v7h-7z',
  search: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14z M20 20l-4-4',
  panel: 'M4 4h16v16H4z M15 4v16',
  type: 'M4 7V5h11v2 M9.5 5v14 M7 19h5 M14 12v-1.5h6V12 M17 10.5V19 M15.5 19h3',
  project: 'M4 7h16v12H4z M9 7V5h6v2 M4 12h16',
  ref: 'M6 3h9l4 4v14H6z M14 3v5h5 M9 12h7 M9 16h7',
  status: 'M4 12l5 5L20 6',
  target: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z M12 11.5a.5.5 0 1 0 0 1 .5.5 0 0 0 0-1z',
  notes: 'M6 3h12v18H6z M9 8h6 M9 12h6 M9 16h4',
  phases: [
    'M12 3l8 4.5v9L12 21l-8-4.5v-9z M4 7.5l8 4.5 8-4.5 M12 12v9',
    'M4 7h13 M14 4l3 3-3 3 M4 17h13 M14 14l3 3-3 3',
    'M4 4h16v16H4z M8 12l3 3 5-6',
    'M4 4h16v6H4z M4 14h16v6H4z M8 7h.01 M8 17h.01',
    'M4 6c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3z M4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6 M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3',
    'M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6z M9 12l2 2 4-4',
    'M4 8h13l-3-3 M20 16H7l3 3',
    'M9 3h6v5H9z M3 16h6v5H3z M15 16h6v5h-6z M12 8v4 M6 16v-4h12v4',
    'M3 13h18l-2 6H5z M6 13V9h4v4 M10 13V6h4v7 M14 13V9h4v4',
    'M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z'
  ]
};
function icon(path, className = 'icon') {
  const svg = document.createElementNS(svgNS, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('class', className);
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '1.7');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  const shape = document.createElementNS(svgNS, 'path');
  shape.setAttribute('d', path);
  svg.append(shape);
  return svg;
}
function el(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children.filter(child => child != null && child !== false));
  return node;
}

/* Every page belongs to one track. Pages without data-track are the Go track.
   A track gets `prefix` and `lessons` once its lesson pages exist. */
const tracks = [
  {id: 'go', name: 'Go', prefix: 'phases/', lessons: 313, phases: [
    {title: 'أساسيات Go', text: 'من أول برنامج إلى الشرائح والخرائط والمؤشرات والواجهات والأخطاء. كل ما تحتاجه لكتابة أدوات سطر أوامر صحيحة.'},
    {title: 'Go المتقدمة', text: 'كيف تدير Go الذاكرة، وكيف تعمل goroutines والقنوات وselect والسياق، وكيف تمنع السباقات والجمود.'},
    {title: 'الاختبار وجودة الكود', text: 'اختبارات الوحدة والجداول والتكامل والتشويش والأداء، وأدوات الفحص التي تبقي الكود نظيفاً.'},
    {title: 'تطوير الخدمات الخلفية', text: 'تتبع طلب HTTP من الشبكة إلى المعالج والوسيط والرد، وابنِ واجهات REST قابلة للاختبار.'},
    {title: 'قواعد البيانات وPostgreSQL', text: 'صمم الجداول والقيود والفهارس، وتعامل مع المعاملات والعزل وpgx وsqlc والترحيلات.'},
    {title: 'المصادقة والأمان', text: 'كلمات المرور والجلسات وJWT وOAuth والأدوار والصلاحيات، وحماية الخدمة من الهجمات الشائعة.'},
    {title: 'من Laravel إلى Go', text: 'انقل مفاهيم Laravel التي تعرفها إلى ما يقابلها في Go: المسارات والطوابير والسياسات والترحيلات.'},
    {title: 'معمارية البرمجيات', text: 'المبادئ والطبقات والمجال والأحداث والملكية، وكيف تحافظ على نظام قابل للتغيير.'},
    {title: 'التشغيل والنشر', text: 'Docker والبناء والنشر والمراقبة والسجلات والتتبع والإيقاف المنظم في بيئة الإنتاج.'},
    {title: 'Go والذكاء الاصطناعي', text: 'استدعاء النماذج والتضمين والبحث الدلالي وRAG والمخرجات المنظمة وتقييم الجودة والتكلفة.'}
  ]},
  /* tracks:begin — rewritten by the lesson generator; a track has `prefix` and `lessons` once its pages exist */
  {id: 'rust', name: 'Rust', prefix: 'rust/', lessons: 55},
  {id: 'linux', name: 'Linux', prefix: 'linux/', lessons: 43},
  {id: 'git', name: 'Git', prefix: 'git/', lessons: 38},
  {id: 'networking', name: 'Networking', prefix: 'networking/', lessons: 42},
  {id: 'algorithms', name: 'Algorithms', prefix: 'algorithms/', lessons: 45},
  {id: 'rest-api', name: 'REST API', prefix: 'rest-api/', lessons: 47},
  {id: 'databases', name: 'Databases', prefix: 'databases/', lessons: 48},
  {id: 'devops', name: 'DevOps', prefix: 'devops/', lessons: 44},
  {id: 'system-design', name: 'System Design', prefix: 'system-design/', lessons: 39},
  {id: 'ai-engineering', name: 'AI Engineering', prefix: 'ai-engineering/', lessons: 50},
  {id: 'ai-automation', name: 'AI Automation', prefix: 'ai-automation/', lessons: 41},
  {id: 'core-concepts', name: 'Core Concepts', ar: 'مفاهيم كل مبرمج', group: 'حِرفة البرمجة', icon: 'M7 7h10v10H7z M10 10h4v4h-4z M9 3v4 M15 3v4 M9 17v4 M15 17v4 M3 9h4 M3 15h4 M17 9h4 M17 15h4', prefix: 'core-concepts/', lessons: 54},
  {id: 'clean-code', name: 'Clean Code', ar: 'الكود النظيف', group: 'حِرفة البرمجة', icon: 'M8 4L3 12l5 8 M16 4l5 8-5 8 M9 12.5l2.2 2.2 3.8-5', prefix: 'clean-code/', lessons: 53},
  {id: 'design-patterns', name: 'Design Patterns', ar: 'أنماط التصميم', group: 'حِرفة البرمجة', icon: 'M4 8h4.5a2.5 2.5 0 1 1 5 0H18v4.5a2.5 2.5 0 1 1 0 5V20H4z', prefix: 'design-patterns/', lessons: 56},
  {id: 'typescript', name: 'TypeScript', ar: 'لغة TypeScript', group: 'لغات وأطر', icon: 'M4 4h16v16H4z M7.5 10.5h5 M10 10.5V17 M17.5 11.2c-.5-.5-1.1-.7-1.8-.7-1 0-1.7.6-1.7 1.4 0 1.9 3.6 1.1 3.6 3.1 0 .8-.7 1.4-1.8 1.4-.8 0-1.5-.3-2-.9', prefix: 'typescript/', lessons: 50},
  {id: 'python', name: 'Python', ar: 'لغة Python', group: 'لغات وأطر', icon: 'M12 3H9.5A2.5 2.5 0 0 0 7 5.5V8h5v1H5.5A2.5 2.5 0 0 0 3 11.5v1A2.5 2.5 0 0 0 5.5 15H7 M12 21h2.5a2.5 2.5 0 0 0 2.5-2.5V16h-5v-1h6.5a2.5 2.5 0 0 0 2.5-2.5v-1A2.5 2.5 0 0 0 18.5 9H17 M12 3h2.5A2.5 2.5 0 0 1 17 5.5V9a2 2 0 0 1-2 2H9a2 2 0 0 0-2 2v2 M12 21H9.5A2.5 2.5 0 0 1 7 18.5V15 M9.8 5.6h.01 M14.2 18.4h.01', prefix: 'python/', lessons: 55},
  {id: 'fastapi', name: 'FastAPI', ar: 'إطار FastAPI', group: 'لغات وأطر', icon: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z M13 7l-4.5 6H12l-1 4 4.5-6H12z', prefix: 'fastapi/', lessons: 49},
  {id: 'dependency-injection', name: 'Dependency Injection', ar: 'حقن الاعتماديات', group: 'مفاهيم التصميم', icon: 'M3 12h8 M8 9l3 3-3 3 M13 6h8v12h-8z M16 10h2 M16 14h2', prefix: 'dependency-injection/', lessons: 48},
  {id: 'database-design', name: 'Database Design', ar: 'تصميم قواعد البيانات', group: 'مفاهيم التصميم', icon: 'M3 4h8v7H3z M13 13h8v7h-8z M3 7h8 M13 16h8 M7 11v5.5h6', prefix: 'database-design/', lessons: 53},
  {id: 'api-design', name: 'API Design', ar: 'تصميم واجهات API', group: 'مفاهيم التصميم', icon: 'M8 4c-2 0-3 1-3 3v2c0 1.5-1 3-2.5 3 1.5 0 2.5 1.5 2.5 3v2c0 2 1 3 3 3 M16 4c2 0 3 1 3 3v2c0 1.5 1 3 2.5 3-1.5 0-2.5 1.5-2.5 3v2c0 2-1 3-3 3 M9.5 12h5', prefix: 'api-design/', lessons: 46},
  {id: 'concurrency', name: 'Concurrency Engineering', ar: 'هندسة التزامن', group: 'هندسة الأنظمة', icon: 'M4 6h5l6 12h5 M4 18h5l2-4 M13 10l2-4h5 M17.5 3.5L20 6l-2.5 2.5 M17.5 15.5L20 18l-2.5 2.5', prefix: 'concurrency/', lessons: 52},
  {id: 'distributed-systems', name: 'Distributed Systems', ar: 'الأنظمة الموزعة', group: 'هندسة الأنظمة', icon: 'M12 3a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z M5 16a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z M19 16a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z M10.7 7.8L6.4 16 M13.3 7.8l4.3 8.2 M7.5 18.5h2 M11 18.5h2 M14.5 18.5h2', prefix: 'distributed-systems/', lessons: 52},
  {id: 'concepts', name: 'Engineering Concepts', ar: 'خارطة المفاهيم الهندسية', group: 'هندسة الأنظمة', icon: 'M5 4h4v4H5z M15 4h4v4h-4z M10 10h4v4h-4z M5 16h4v4H5z M15 16h4v4h-4z M9 8l1.5 2 M15 8l-1.5 2 M10.5 14L9 16 M13.5 14l1.5 2', prefix: 'concepts/', lessons: 15},
  {id: 'data-systems', name: 'Data-Intensive Systems', ar: 'الأنظمة كثيفة البيانات', group: 'مكتبة المهندس', icon: 'M3 5h18v4H3z M5 11h14v4H5z M8 17h8v3H8z', prefix: 'data-systems/', lessons: 42},
  {id: 'domain-driven-design', name: 'Domain-Driven Design', ar: 'التصميم الموجَّه بالمجال', group: 'مكتبة المهندس', icon: 'M9 5a5 5 0 1 0 0 10 5 5 0 0 0 0-10z M15 9a5 5 0 1 0 0 10 5 5 0 0 0 0-10z', prefix: 'domain-driven-design/', lessons: 38},
  {id: 'software-architecture', name: 'Software Architecture', ar: 'معمارية البرمجيات', group: 'مكتبة المهندس', icon: 'M3 20h18 M5 20V9 M10 20V9 M14 20V9 M19 20V9 M3 9l9-5 9 5z', prefix: 'software-architecture/', lessons: 39},
  {id: 'refactoring', name: 'Refactoring and Legacy Code', ar: 'إعادة الهيكلة والكود القديم', group: 'مكتبة المهندس', icon: 'M8 5L3 12l5 7 M16 5l5 7-5 7 M10 14l4-4 M14 10h-3 M14 10v3', prefix: 'refactoring/', lessons: 36},
  {id: 'sre', name: 'Site Reliability Engineering', ar: 'هندسة الموثوقية SRE', group: 'مكتبة المهندس', icon: 'M3 12h4l2.5-6 4 12 2.5-6h5', prefix: 'sre/', lessons: 42},
  {id: 'software-design', name: 'Software Design and Complexity', ar: 'تصميم البرمجيات والتعقيد', group: 'مكتبة المهندس', icon: 'M8 4h8v3H8z M5 7h14v13H5z', prefix: 'software-design/', lessons: 37}
  /* tracks:end */
];
const trackId = document.body.dataset.track || 'go';
const track = tracks.find(item => item.id === trackId);
const phases = track?.phases || (typeof academyTrack === 'undefined' ? [] : academyTrack.phases);
const phaseOf = url => Number(url?.match(/(\d\d)\/lesson-/)?.[1] || 0);

/* ---------- Theme ---------- */
document.documentElement.dataset.theme = study.theme || 'light';
const themeButton = document.querySelector('#theme');
function describeTheme() {
  const dark = document.documentElement.dataset.theme === 'dark';
  themeButton.replaceChildren(icon(dark ? icons.sun : icons.moon), el('span', {textContent: dark ? 'فاتح' : 'داكن'}));
  themeButton.setAttribute('aria-label', dark ? 'تفعيل المظهر الفاتح' : 'تفعيل المظهر الداكن');
}
describeTheme();
themeButton.addEventListener('click', () => {
  study.theme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = study.theme;
  describeTheme();
  persist();
});

/* ---------- Shell: sidebar course tree, drawer and collapse ---------- */
const shell = document.querySelector('.shell');
const course = document.querySelector('.course');
const menuButton = document.querySelector('#menu');
const toolbar = document.querySelector('.toolbar');
const byPhase = phases.map(() => []);
for (const lesson of lessons) byPhase[phaseOf(lesson.url) - 1]?.push(lesson);
const currentPhase = current ? phaseOf(current) : Number(location.pathname.match(/\/(\d\d)\/(?:index\.html)?$/)?.[1] || 0);
const isDone = url => study.lessons[url]?.complete === true;

/* Registry entries that carry `group` are added to the static list of tracks on pages generated without them. */
function addGroupedTracks(nav) {
  const missing = tracks.filter(item => item.group && !nav.querySelector('a[href$="' + item.id + '/index.html"]'));
  const anchor = nav.querySelector('.tree-sep');
  if (!missing.length || !anchor || !nav.querySelector('.nav-group')) return;
  let group;
  for (const item of missing) {
    if (item.group !== group) { group = item.group; anchor.before(el('p', {className: 'nav-group', textContent: group})); }
    const link = el('a', {href: base + item.id + '/index.html'}, icon(item.icon), el('span', {textContent: item.ar}));
    if (item.id === trackId) link.setAttribute('aria-current', 'page');
    anchor.before(link);
  }
}
function buildCourse() {
  const nav = course?.querySelector('nav');
  if (!nav) return;
  const head = course.querySelector('.course-head');
  const collapse = el('button', {type: 'button', id: 'course-collapse', title: 'طي الفهرس'}, icon(icons.panel));
  collapse.setAttribute('aria-label', 'طي فهرس المنهج');
  collapse.addEventListener('click', () => setCollapsed(true));
  head.append(collapse);
  if (!lessons.length) { addGroupedTracks(nav); return; }
  const title = el('div', {className: 'course-title'}, icon(icons.book), el('span', {textContent: 'المنهج'}), el('span', {className: 'pill', textContent: numberFormat.format(lessons.length) + ' درساً'}));
  const tree = el('ul', {className: 'tree'});
  byPhase.forEach((items, index) => {
    const number = String(index + 1).padStart(2, '0');
    const details = el('details');
    if (index + 1 === currentPhase) { details.open = true; details.className = 'current'; }
    const done = items.filter(item => isDone(item.url)).length;
    const summary = el('summary', {}, icon(icons.chevron, 'chev'), icon(icons.phases[index] || icons.book), el('span', {textContent: number + '. ' + phases[index].title}), el('span', {className: 'count', textContent: numberFormat.format(done) + '/' + numberFormat.format(items.length)}));
    const list = el('ol');
    const fill = () => {
      if (list.childElementCount) return;
      for (const item of items) {
        const link = el('a', {href: base + item.url}, el('span', {className: 'dot' + (isDone(item.url) ? ' done' : '') + (item.url === current ? ' here' : '')}), el('span', {textContent: item.arabicTitle || item.title}));
        if (item.url === current) link.setAttribute('aria-current', 'page');
        list.append(el('li', {}, link));
      }
    };
    if (details.open) fill();
    details.addEventListener('toggle', fill);
    const phaseLink = el('a', {href: base + track.prefix + number + '/index.html', className: 'visually-hidden', textContent: 'فهرس المرحلة ' + number});
    details.append(summary, phaseLink, list);
    tree.append(el('li', {}, details));
  });
  const extra = el('ul', {className: 'tree extra'});
  const extras = trackId === 'go'
    ? [['index.html', 'كل المسارات', icons.grid], ['projects/index.html', 'المشاريع التطبيقية', icons.project], ['reference/index.html', 'المراجع والمصطلحات', icons.ref], ['status.html', 'حالة المنهج', icons.status]]
    : [['index.html', 'كل المسارات', icons.grid], ['capstone/index.html', 'المشروع الختامي', icons.project], ['status.html', 'حالة المنهج', icons.status]];
  for (const [href, label, path] of extras) {
    const link = el('a', {href: base + href}, icon(path, 'icon'), el('span', {textContent: label}));
    link.className = 'extra-link';
    if (href !== 'index.html' && location.pathname.endsWith('/' + href)) link.setAttribute('aria-current', 'page');
    extra.append(el('li', {}, link));
  }
  const finished = lessons.filter(item => isDone(item.url)).length;
  const bar = el('progress', {value: finished, max: lessons.length});
  bar.setAttribute('aria-label', 'تقدّمك في المنهج');
  const foot = el('div', {className: 'course-foot'}, el('div', {}, el('span', {textContent: 'تقدّمك'}), el('strong', {textContent: numberFormat.format(finished) + ' / ' + numberFormat.format(lessons.length)})), bar);
  const home = el('a', {href: base + trackId + '/index.html', className: 'extra-link'}, icon('M4 11l8-7 8 7v9H4z M9 20v-6h6v6', 'icon'), el('span', {textContent: trackId === 'go' ? 'لوحة دراسة Go' : 'صفحة المسار'}));
  if (new RegExp('/' + trackId + '/(index\\.html)?$').test(location.pathname)) home.setAttribute('aria-current', 'page');
  nav.replaceChildren(title, tree, el('div', {className: 'tree-sep'}), el('ul', {className: 'tree extra'}, el('li', {}, home)), extra);
  course.append(foot);
  const here = nav.querySelector('.tree ol [aria-current=page]');
  if (here) requestAnimationFrame(() => here.scrollIntoView({block: 'center'}));
}
buildCourse();

function setCollapsed(value) {
  study.collapsed = value;
  persist();
  shell.classList.toggle('collapsed', value);
}
if (study.collapsed && matchMedia('(min-width:921px)').matches) shell.classList.add('collapsed');
const scrim = el('button', {type: 'button', className: 'scrim', hidden: true});
scrim.setAttribute('aria-label', 'إغلاق الفهرس');
shell.append(scrim);
function setDrawer(open) {
  shell.classList.toggle('drawer-open', open);
  scrim.hidden = !open;
  menuButton?.setAttribute('aria-expanded', String(open));
  if (open) course.querySelector('a,button')?.focus();
}
if (menuButton) {
  menuButton.replaceChildren(icon(icons.menu), el('span', {textContent: menuButton.textContent.trim() || 'الفهرس'}));
  menuButton.addEventListener('click', () => {
    if (matchMedia('(min-width:921px)').matches) setCollapsed(false);
    else setDrawer(!shell.classList.contains('drawer-open'));
  });
}
scrim.addEventListener('click', () => setDrawer(false));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && shell.classList.contains('drawer-open')) { setDrawer(false); menuButton?.focus(); }
});
addEventListener('scroll', () => toolbar?.classList.toggle('scrolled', scrollY > 8), {passive: true});

/* ---------- Toolbar ---------- */
const crumb = main.querySelector('.crumb');
const onTrackHome = new RegExp('/' + trackId + '/(?:index\\.html)?$').test(location.pathname);
if (crumb && track?.lessons && !onTrackHome && !crumb.querySelector('[data-track-link]')) {
  const trackLink = el('a', {href: base + track.id + '/index.html', textContent: track.name});
  trackLink.dataset.trackLink = '';
  crumb.querySelector('a')?.after(' / ', trackLink);
}
if (crumb && toolbar) {
  const copy = crumb.cloneNode(true);
  copy.className = 'toolbar-crumb';
  copy.setAttribute('aria-label', 'المسار');
  toolbar.querySelector('.toolbar-space').before(copy);
}
if (lessons.length && !document.querySelector('#search')) {
  const searchLink = el('a', {className: 'button ghost header-search', href: base + trackId + '/index.html#search'}, icon(icons.search), el('span', {textContent: 'بحث'}));
  searchLink.setAttribute('aria-label', 'ابحث في الدروس');
  themeButton.before(searchLink);
}
if (document.querySelector('article')) {
  const sizeButton = el('button', {type: 'button'}, icon(icons.type), el('span', {textContent: 'خط كبير'}));
  const applyReadingSize = () => {
    document.documentElement.classList.toggle('large-type', study.largeType === true);
    sizeButton.setAttribute('aria-pressed', String(study.largeType === true));
  };
  sizeButton.addEventListener('click', () => { study.largeType = !study.largeType; applyReadingSize(); persist(); });
  themeButton.before(sizeButton);
  applyReadingSize();
}

/* ---------- Lesson page ---------- */
function readingMinutes(node) {
  const words = (node?.textContent || '').trim().split(/\s+/).length;
  return Math.max(4, Math.round(words / 170));
}
if (current) {
  const h1 = main.querySelector('h1');
  const term = main.querySelector('.term');
  const article = main.querySelector('article');
  const minutes = readingMinutes(article);
  const head = el('div', {className: 'lesson-head'});
  h1.before(head);
  const tools = el('div', {className: 'tools'});
  const notesLink = el('a', {className: 'button', href: '#notes-title'}, icon(icons.notes), el('span', {textContent: 'ملاحظات الدرس'}));
  tools.append(notesLink);
  head.append(el('div', {}, h1, term), tools);
  const firstParagraph = article?.querySelector('h2 + p, h2 + ul');
  const sentence = (firstParagraph?.textContent || '').split(/(?<=[.؟!])\s/)[0];
  if (sentence) head.after(el('p', {className: 'lesson-lead', textContent: sentence}));
  const notesHead = el('div', {className: 'notes-head'}, el('h2', {id: 'notes-title', textContent: 'ملاحظات الدرس'}), el('a', {href: '#lab', textContent: 'العودة إلى المختبر'}));
  const toc = main.querySelector('.toc');
  (toc || article).before(notesHead);
  const progressPanel = [...main.querySelectorAll(':scope > .panel')].find(panel => panel.querySelector('#complete'));
  progressPanel?.classList.add('progress-panel');

  const index = lessons.findIndex(lesson => lesson.url === current);
  main.dataset.minutes = minutes;
  main.dataset.position = index + 1;
  const record = study.lessons[current] ??= {};
  record.title = h1.textContent;
  study.last = current;
  study.lastBy = {...study.lastBy, [trackId]: current};
  persist();
  for (const field of ['complete', 'bookmark', 'notes']) {
    const input = document.getElementById(field);
    if (!input) continue;
    const property = field === 'notes' ? 'value' : 'checked';
    input[property] = record[field] ?? (property === 'value' ? '' : false);
    input.addEventListener('input', () => {
      record[field] = input[property];
      persist();
      if (field === 'complete') {
        course?.querySelector('[aria-current=page] .dot')?.classList.toggle('done', input.checked);
      }
    });
  }
  const contents = document.querySelector('.toc');
  let section;
  let subsection = 0;
  for (const heading of document.querySelectorAll('article h2, article h3')) {
    if (heading.tagName === 'H2') {
      section = [...contents.querySelectorAll('a')].find(anchor => anchor.getAttribute('href') === '#' + heading.id)?.closest('li');
      continue;
    }
    if (!section) continue;
    if (!heading.id) {
      do { heading.id = 'subsection-' + ++subsection; }
      while (document.querySelectorAll('[id="' + heading.id + '"]').length > 1);
    }
    let list = section.querySelector('ul');
    if (!list) { list = document.createElement('ul'); section.append(list); }
    const item = document.createElement('li');
    const anchor = document.createElement('a');
    anchor.href = '#' + heading.id;
    anchor.textContent = heading.textContent;
    item.append(anchor);
    list.append(item);
  }
  const lab = el('section', {className: 'lab', id: 'lab'});
  lab.setAttribute('aria-label', 'المختبر التفاعلي');
  (main.querySelector('.lesson-lead') || head).after(lab);
  const neighbours = {prev: lessons[index - 1], next: lessons[index + 1]};
  const script = el('script', {src: base + 'assets/lab.js'});
  script.addEventListener('load', () => window.GoLab?.lesson({main, lab, article, base, lessons, index, minutes, neighbours}));
  document.head.append(script);
}

/* ---------- Links and dashboard ---------- */
function link(path, record) {
  const anchor = document.createElement('a');
  anchor.href = base + path;
  anchor.textContent = record.arabicTitle || record.title;
  return anchor;
}
if (document.querySelector('#done')) {
  const records = lessons.map(lesson => [lesson.url, { ...study.lessons[lesson.url], title: lesson.title, arabicTitle: lesson.arabicTitle }]);
  const finished = records.filter(([, record]) => record.complete);
  const total = Number(main.dataset.total) || records.length;
  document.querySelector('#done').textContent = numberFormat.format(finished.length);
  document.querySelector('#percent').textContent = Intl.NumberFormat('ar', { style: 'percent', maximumFractionDigits: 1 }).format(finished.length / total);
  const next = records.find(([, record]) => !record.complete);
  const nextLesson = document.querySelector('#next');
  if (next) nextLesson.append('الدرس التالي: ', link(...next));
  else nextLesson.textContent = 'أكملت الدروس المتاحة.';
  const resume = document.querySelector('#resume');
  const lastHere = study.lastBy?.[trackId] || (study.last?.startsWith(track.prefix) ? study.last : null);
  if (resume && lastHere) { resume.href = base + lastHere; resume.querySelector('span').textContent = 'تابع من حيث توقفت'; }
  for (const [id, field] of [['saved', 'bookmark'], ['note-list', 'notes']]) {
    const list = document.getElementById(id);
    if (!list) continue;
    for (const [path, record] of records.filter(([, entry]) => entry[field])) {
      const row = document.createElement('li');
      row.append(link(path, record));
      if (field === 'notes') row.append(document.createTextNode(' — ' + record.notes));
      list.append(row);
    }
    if (!list.children.length) list.append(Object.assign(document.createElement('li'), {textContent: 'لا توجد عناصر بعد.'}));
  }
  for (const phase of document.querySelectorAll('[data-phase]')) {
    const prefix = track.prefix + phase.dataset.phase + '/';
    const available = records.filter(([path]) => path.startsWith(prefix)).length;
    const done = finished.filter(([path]) => path.startsWith(prefix)).length;
    const counter = phase.querySelector('.count');
    if (counter) counter.textContent = numberFormat.format(done) + ' / ' + numberFormat.format(available) + ' درس';
    const bar = phase.querySelector('progress');
    if (bar) { bar.max = available; bar.value = done; }
  }
  const search = document.querySelector('#search');
  const results = document.querySelector('#results');
  if (search && results) {
  const searchStatus = document.createElement('p');
  searchStatus.id = 'search-status';
  searchStatus.setAttribute('role', 'status');
  searchStatus.setAttribute('aria-live', 'polite');
  search.setAttribute('aria-describedby', searchStatus.id);
  searchStatus.textContent = 'اكتب عنواناً أو كلمة للبحث في جميع الدروس.';
  results.before(searchStatus);
  const normalize = value => value.toLowerCase().normalize('NFKC').replace(/[\u064b-\u065f\u0670ـ]/g, '').replace(/[أإآ]/g, 'ا');
  let entries;
  search.addEventListener('input', () => {
    const words = normalize(search.value.trim()).split(/\s+/);
    results.replaceChildren();
    if (!words[0]) {
      searchStatus.textContent = 'اكتب عنواناً أو كلمة للبحث في جميع الدروس.';
      return;
    }
    entries ??= lessons.map(lesson => ({
      lesson,
      title: normalize([lesson.arabicTitle, lesson.title].join(' ')),
      body: normalize(lesson.text)
    }));
    const matches = [];
    for (const {lesson, title, body} of entries) {
      if (words.every(word => title.includes(word) || body.includes(word))) {
        matches.push({lesson, score: words.filter(word => title.includes(word)).length});
      }
    }
    matches.sort((a, b) => b.score - a.score);
    searchStatus.textContent = 'عدد النتائج: ' + numberFormat.format(matches.length);
    for (const {lesson} of matches.slice(0, 80)) {
      const item = document.createElement('li');
      item.append(link(lesson.url, lesson));
      results.append(item);
    }
    if (!matches.length) results.append(Object.assign(document.createElement('li'), {textContent: 'لا توجد نتائج.'}));
  });
  if (location.hash === '#search') search.focus();
  }
}

/* ---------- Phase index pages ---------- */
const phaseHeading = document.querySelector('.phase-heading');
if (phaseHeading && currentPhase) {
  const items = byPhase[currentPhase - 1];
  const done = items.filter(item => isDone(item.url)).length;
  const description = el('p', {className: 'desc', textContent: phases[currentPhase - 1].text});
  phaseHeading.querySelector('h1').after(description);
  const firstOpen = items.find(item => !isDone(item.url)) || items[0];
  const bar = el('progress', {value: done, max: items.length});
  bar.setAttribute('aria-label', 'تقدّم المرحلة');
  const start = el('a', {className: 'button primary', href: base + firstOpen.url}, el('span', {textContent: done ? 'تابع المرحلة' : 'ابدأ المرحلة'}), icon(icons.chevron));
  phaseHeading.append(el('div', {className: 'ctas'}, start, el('span', {className: 'pill', textContent: numberFormat.format(done) + ' من ' + numberFormat.format(items.length) + ' مكتمل'})), bar);
  for (const row of document.querySelectorAll('.phase-lessons li')) {
    const href = row.querySelector('a')?.getAttribute('href');
    const url = track.prefix + String(currentPhase).padStart(2, '0') + '/' + href;
    row.append(el('span', {className: 'dot' + (isDone(url) ? ' done' : ''), title: isDone(url) ? 'مكتمل' : 'لم يكتمل'}));
  }
}

/* ---------- Tables, code blocks and checklists ---------- */
for (const table of document.querySelectorAll('main table')) {
  const region = document.createElement('div');
  region.className = 'table-scroll';
  region.tabIndex = 0;
  region.setAttribute('role', 'region');
  region.setAttribute('aria-label', 'جدول قابل للتمرير أفقياً عند الحاجة');
  table.before(region);
  region.append(table);
}
for (const pre of document.querySelectorAll('main pre')) {
  if (!pre.querySelector('code')) {
    const code = document.createElement('code');
    code.textContent = pre.textContent;
    pre.replaceChildren(code);
  }
  pre.tabIndex = 0;
  pre.setAttribute('aria-label', 'كود أو أوامر قابلة للتمرير');
}
/* Other languages share one small tokenizer with the lab: comments, strings and keywords, line by line. */
const syntax = {
  rust: ['//', 'fn let mut pub struct enum impl trait use mod match if else for while loop return self Self as in where async await move dyn ref const static type unsafe crate super break continue true false'],
  python: ['#', 'def return if elif else for while in not and or import from as class with try except finally raise lambda None True False pass yield async await break continue'],
  sql: ['--', 'select from where insert into values update set delete create table index on join left right inner outer full cross group by order having limit offset as and or not null primary key references unique check default begin commit rollback with returning distinct union all explain analyze alter drop view constraint foreign case when then else end in exists between like is add column if using asc desc'],
  bash: ['#', 'if then else elif fi for do done while case esac function in local return exit export'],
  javascript: ['//', 'const let var function return if else for while of in new class extends import from export async await try catch throw null true false'],
  dockerfile: ['#', 'FROM RUN COPY WORKDIR ENTRYPOINT CMD ENV EXPOSE ARG USER AS HEALTHCHECK ADD VOLUME LABEL'],
  yaml: ['#', ''], toml: ['#', ''], ini: ['#', ''], http: ['#', 'GET POST PUT PATCH DELETE HEAD OPTIONS HTTP'], proto: ['//', 'syntax package message service rpc returns repeated optional import option enum string int32 int64 bool'], graphql: ['#', 'type query mutation subscription input enum interface schema fragment on']
};
syntax.sh = syntax.bash; syntax.js = syntax.javascript; syntax.py = syntax.python; syntax.rs = syntax.rust;
syntax.typescript = ['//', 'const let var function return if else for while do of in new class extends implements interface type enum namespace declare abstract readonly public private protected static import from export default async await try catch finally throw switch case break continue typeof keyof infer satisfies as is this super void never unknown any null undefined true false'];
syntax.ts = syntax.typescript; syntax.tsx = syntax.typescript;
const syntaxPatterns = {};
function tokens(line, language) {
  const rule = syntax[language];
  if (!rule) return [['', line]];
  const [comment, words] = rule;
  syntaxPatterns[language] ??= new RegExp('("(?:[^"\\\\]|\\\\.)*"' + (language === 'rust' || language === 'rs' ? '' : "|'(?:[^'\\\\]|\\\\.)*'") + '|' + (comment === '#' ? '(?<![\\w$&{\'"])#.*$' : comment.replace(/\//g, '\\/') + '.*$') + (words ? '|\\b(?:' + words.split(' ').join('|') + ')\\b' : '') + ')', language === 'sql' ? 'gi' : 'g');
  const out = [];
  let end = 0;
  for (const match of line.matchAll(syntaxPatterns[language])) {
    if (match.index > end) out.push(['', line.slice(end, match.index)]);
    out.push([match[0].startsWith(comment) ? 'comment' : /^["']/.test(match[0]) ? 'string' : 'keyword', match[0]]);
    end = match.index + match[0].length;
  }
  if (end < line.length) out.push(['', line.slice(end)]);
  return out;
}
function highlightCode(code, raw, language) {
  code.replaceChildren();
  raw.split('\n').forEach((line, index) => {
    if (index) code.append('\n');
    for (const [kind, value] of tokens(line, language)) code.append(kind ? el('span', {className: 'code-' + kind, textContent: value}) : value);
  });
}
const goToken = /("(?:[^"\\]|\\.)*"|`[^`]*`|\/\/[^\n]*|\b(?:package|import|func|var|const|return|if|else|for|range|type|struct|defer|switch|case|default|break|continue|go|select|chan|interface|map|fallthrough)\b)/g;
function highlightGo(code, raw) {
  code.replaceChildren();
  let end = 0;
  for (const match of raw.matchAll(goToken)) {
    const span = document.createElement('span');
    span.className = match[0].startsWith('//') ? 'code-comment' : /^["`]/.test(match[0]) ? 'code-string' : 'code-keyword';
    span.textContent = match[0];
    code.append(raw.slice(end, match.index), span);
    end = match.index + match[0].length;
  }
  code.append(raw.slice(end));
}
for (const code of document.querySelectorAll('main pre code')) {
  const raw = code.textContent;
  const copy = el('button', {type: 'button', textContent: 'نسخ الكود'});
  copy.setAttribute('aria-live', 'polite');
  const pre = code.parentElement;
  const language = [...code.classList].find(name => name.startsWith('language-'))?.slice(9) || 'code';
  pre.setAttribute('aria-label', 'مثال ' + language);
  const tools = el('div', {className: 'code-tools'});
  const terminal = pre.classList.contains('terminal');
  const languageLabel = el('span', {lang: 'en', dir: 'ltr', textContent: pre.dataset.file || (terminal ? 'Terminal' : language === 'go' ? 'Go' : language.toUpperCase())});
  if (terminal) copy.textContent = 'نسخ الأمر';
  const copyText = terminal ? raw.split('\n').filter(line => line.startsWith('$ ')).map(line => line.slice(2)).join('\n') : raw;
  tools.append(languageLabel, copy);
  copy.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(copyText); copy.textContent = 'تم النسخ'; }
    catch { copy.textContent = 'تعذّر النسخ'; }
  });
  pre.before(tools);
  const lineCount = raw.trimEnd().split('\n').length;
  if (lineCount > 40) {
    const example = el('details', {className: 'code-example'});
    const summary = el('summary', {textContent: 'عرض الكود الكامل · ' + numberFormat.format(lineCount) + ' سطر'});
    pre.before(example);
    example.append(summary, tools, pre);
  }
  if (code.classList.contains('language-go')) highlightGo(code, raw);
  else if (syntax[language] && !terminal) highlightCode(code, raw, language);
}
window.highlightGo = highlightGo;
if (current) {
  const record = study.lessons[current];
  record.checklist ??= {};
  for (const [index, input] of [...document.querySelectorAll('article li input[type=checkbox]')].entries()) {
    const item = input.closest('li');
    const label = document.createElement('label');
    label.append(...item.childNodes);
    item.append(label);
    input.disabled = false;
    input.checked = record.checklist[index] ?? input.checked;
    input.addEventListener('change', () => {
      record.checklist[index] = input.checked;
      persist();
    });
  }
}

/* ---------- Instant filter on reference pages ---------- */
const filterInput = document.querySelector('[data-filter-input]');
if (filterInput) {
  const fold = value => value.toLowerCase().normalize('NFKC').replace(/[\u064b-\u065f\u0670ـ]/g, '').replace(/[أإآ]/g, 'ا');
  const items = [...document.querySelectorAll('[data-filter-item]')].map(node => ({node, text: fold(node.textContent)}));
  const groups = [...document.querySelectorAll('[data-filter-group]')];
  const count = document.querySelector('[data-filter-count]');
  const empty = document.querySelector('[data-filter-empty]');
  const apply = () => {
    const words = fold(filterInput.value.trim()).split(/\s+/).filter(Boolean);
    let shown = 0;
    for (const item of items) {
      const hit = words.every(word => item.text.includes(word));
      item.node.hidden = !hit;
      if (hit) shown++;
    }
    for (const group of groups) group.hidden = !group.querySelector('[data-filter-item]:not([hidden])');
    if (count) count.textContent = numberFormat.format(shown);
    if (empty) empty.hidden = shown > 0;
  };
  if (count) count.textContent = numberFormat.format(items.length);
  filterInput.addEventListener('input', apply);
  const query = new URLSearchParams(location.search).get('q');
  if (query) { filterInput.value = query; apply(); }
}

/* ---------- Beginner project pages: a lab built from the build stages ---------- */
let labScript;
function withLab(run) {
  labScript ??= new Promise(resolve => {
    const script = el('script', {src: base + 'assets/lab.js'});
    script.addEventListener('load', resolve);
    document.head.append(script);
  });
  labScript.then(() => window.GoLab && run(window.GoLab));
}
const projectLab = !current && document.querySelector('#lab[data-project-lab]');
if (projectLab) withLab(lab => lab.project({main, lab: projectLab, base}));

/* ---------- Pages outside lessons that host a lab (home, projects) ---------- */
if (!current && document.querySelector('[data-lab]')) withLab(lab => lab.mountAll(base));

/* ---------- Track pages: first lab, quiz and progress shared with the hub ---------- */
const trackLab = document.querySelector('[data-track-lab]');
if (trackLab) {
  withLab(lab => lab.track({lab: trackLab, base, onComplete: () => {
    study.labs = {...study.labs, [trackId]: true};
    persist();
  }}));
}
const quizHost = document.querySelector('[data-quiz]');
if (quizHost) document.head.append(el('script', {src: base + 'assets/quiz.js'}));
if (document.body.dataset.track === 'home') {
  const doneIn = item => Object.entries(study.lessons).filter(([url, record]) => record.complete && url.startsWith(item.prefix)).length;
  if (['#search', '#outline'].includes(location.hash)) location.replace(base + 'go/index.html' + location.hash);
  const added = tracks.filter(item => item.id !== 'go');
  const labsDone = added.filter(item => study.labs?.[item.id]).length;
  const quizzesDone = added.filter(item => study.quizzes?.[item.id]).length;
  const ready = tracks.filter(item => item.lessons);
  const put = (id, value) => { const node = document.getElementById(id); if (node) node.textContent = numberFormat.format(value); };
  put('stat-lessons', ready.reduce((sum, item) => sum + doneIn(item), 0));
  put('stat-labs', labsDone);
  put('stat-quizzes', quizzesDone);
  put('stat-capstone', Object.values(study.capstone || {}).filter(Boolean).length);
  for (const card of document.querySelectorAll('[data-track-card]')) {
    const item = tracks.find(entry => entry.id === card.dataset.trackCard);
    const line = card.querySelector('.track-progress');
    if (!item || !line) continue;
    if (item.lessons) {
      const done = doneIn(item);
      const bar = el('progress', {value: done, max: item.lessons});
      bar.setAttribute('aria-label', 'تقدّمك في مسار ' + item.name);
      line.append(el('span', {textContent: numberFormat.format(done) + ' / ' + numberFormat.format(item.lessons) + ' درس مكتمل'}), bar);
    }
    const quiz = study.quizzes?.[item.id];
    const parts = [study.labs?.[item.id] && 'أكملت المختبر', quiz && 'الاختبار ' + numberFormat.format(quiz.score) + '/' + numberFormat.format(quiz.total)].filter(Boolean);
    if (parts.length) line.append(el('span', {className: 'done-line'}, icon(icons.status), parts.join(' · ')));
  }
  const last = study.last && study.lessons[study.last];
  const resume = document.querySelector('#resume');
  if (resume && last) {
    resume.href = base + study.last;
    resume.querySelector('span').textContent = last.title ? 'تابع: ' + last.title : 'تابع من حيث توقفت';
  }
}
/* WorkHub guide: one checkbox per transition, and how many of its lessons are complete. */
const transitions = document.querySelectorAll('[data-workhub]');
if (transitions.length) {
  study.workhub ??= {};
  const put = (id, value) => { const node = document.getElementById(id); if (node) node.textContent = numberFormat.format(value); };
  const update = () => {
    put('workhub-done', Object.values(study.workhub).filter(Boolean).length);
    for (const station of document.querySelectorAll('[data-station]')) station.classList.toggle('done', study.workhub[station.dataset.station] === true);
  };
  let lessonsDone = 0;
  for (const card of document.querySelectorAll('[data-lessons]')) {
    const urls = card.dataset.lessons.split(' ');
    const done = urls.filter(isDone).length;
    lessonsDone += done;
    const label = card.querySelector('[data-workhub-progress]');
    if (label) label.textContent = 'أكملت ' + numberFormat.format(done) + ' من ' + numberFormat.format(urls.length);
  }
  put('workhub-lessons', lessonsDone);
  for (const input of transitions) {
    input.checked = study.workhub[input.dataset.workhub] === true;
    input.addEventListener('change', () => { study.workhub[input.dataset.workhub] = input.checked; persist(); update(); });
  }
  update();
}
const milestones = document.querySelectorAll('[data-milestone]');
if (milestones.length) {
  study.capstone ??= {};
  const total = document.querySelector('#capstone-done');
  const update = () => { if (total) total.textContent = numberFormat.format(Object.values(study.capstone).filter(Boolean).length); };
  for (const input of milestones) {
    input.checked = study.capstone[input.dataset.milestone] === true;
    input.addEventListener('change', () => { study.capstone[input.dataset.milestone] = input.checked; persist(); update(); });
  }
  update();
}

const skip = el('a', {className: 'skip', href: '#reading', textContent: 'انتقل إلى المحتوى'});
main.id ||= 'reading';
skip.hash = main.id;
main.tabIndex = -1;
document.body.prepend(skip);
window.goAcademy = {study, persist, icon, icons, el, base, tokens};
