const key = 'go-academy-static-v1';
let study;
try { study = JSON.parse(localStorage.getItem(key)) || {}; } catch { study = {}; }
study.lessons ??= {};
function persist() {
  try { localStorage.setItem(key, JSON.stringify(study)); } catch {}
}
document.documentElement.dataset.theme = study.theme || 'light';
const themeButton = document.querySelector('#theme');
function describeTheme() {
  themeButton.textContent = document.documentElement.dataset.theme === 'dark' ? 'المظهر الفاتح' : 'المظهر الداكن';
  themeButton.setAttribute('aria-label', 'تفعيل ' + themeButton.textContent);
}
describeTheme();
document.querySelector('#theme').onclick = () => {
  study.theme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = study.theme;
  describeTheme();
  persist();
};
const main = document.querySelector('main');
const current = main.dataset.lesson;
if (current) {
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
}
if (!document.querySelector('#search')) {
  const searchLink = document.createElement('a');
  searchLink.className = 'header-search';
  searchLink.href = document.body.dataset.base + 'index.html#search';
  searchLink.textContent = 'ابحث في الدروس';
  themeButton.before(searchLink);
}
if (current) {
  const record = study.lessons[current] ??= {};
  record.title = document.querySelector('h1').textContent;
  study.last = current;
  persist();
  for (const field of ['complete', 'bookmark', 'notes']) {
    const input = document.getElementById(field);
    const property = field === 'notes' ? 'value' : 'checked';
    input[property] = record[field] ?? (property === 'value' ? '' : false);
    input.addEventListener('input', () => { record[field] = input[property]; persist(); });
  }
}
function link(path, record) {
  const anchor = document.createElement('a');
  anchor.href = document.body.dataset.base + path;
  anchor.textContent = record.arabicTitle || record.title;
  return anchor;
}
if (document.querySelector('#done')) {
  const records = academyLessons.map(lesson => [lesson.url, { ...study.lessons[lesson.url], title: lesson.title, arabicTitle: lesson.arabicTitle }]);
  const finished = records.filter(([, record]) => record.complete);
  const total = Number(main.dataset.total);
  document.querySelector('#done').textContent = finished.length;
  document.querySelector('#percent').textContent = Intl.NumberFormat('ar', { style: 'percent', maximumFractionDigits: 1 }).format(finished.length / total);
  const next = records.find(([, record]) => !record.complete);
  const nextLesson = document.querySelector('#next');
  if (next) nextLesson.append('الدرس التالي: ', link(...next));
  else nextLesson.textContent = 'أكملت الدروس المتاحة.';
  for (const [id, field] of [['saved', 'bookmark'], ['note-list', 'notes']]) {
    const list = document.getElementById(id);
    for (const [path, record] of records.filter(([, entry]) => entry[field])) {
      const row = document.createElement('li');
      row.append(link(path, record));
      if (field === 'notes') row.append(document.createTextNode(' — ' + record.notes));
      list.append(row);
    }
    if (!list.children.length) list.append(Object.assign(document.createElement('li'), {textContent: 'لا توجد عناصر بعد.'}));
  }
  for (const phase of document.querySelectorAll('[data-phase]')) {
    const available = records.filter(([path]) => path.startsWith('phases/' + phase.dataset.phase + '/')).length;
    const planned = Number(phase.querySelector('progress').max);
    phase.querySelector('p').textContent = available + ' متاح من ' + planned;
    phase.querySelector('progress').value = finished.filter(([path]) => path.startsWith('phases/' + phase.dataset.phase + '/')).length;
  }
  const search = document.querySelector('#search');
  const results = document.querySelector('#results');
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
    entries ??= academyLessons.map(lesson => ({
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
    searchStatus.textContent = 'عدد النتائج: ' + Intl.NumberFormat('ar').format(matches.length);
    for (const {lesson} of matches) {
      const item = document.createElement('li');
      item.append(link(lesson.url, lesson));
      results.append(item);
    }
    if (!matches.length) results.append(Object.assign(document.createElement('li'), {textContent: 'لا توجد نتائج.'}));
  });
}
for (const table of document.querySelectorAll('main table')) {
  const region = document.createElement('div');
  region.className = 'table-scroll';
  region.tabIndex = 0;
  region.setAttribute('role', 'region');
  region.setAttribute('aria-label', 'جدول قابل للتمرير أفقياً عند الحاجة');
  table.before(region);
  region.append(table);
}
for (const pre of document.querySelectorAll('pre')) {
  if (!pre.querySelector('code')) {
    const code = document.createElement('code');
    code.textContent = pre.textContent;
    pre.replaceChildren(code);
  }
  pre.tabIndex = 0;
  pre.setAttribute('aria-label', 'كود أو أوامر قابلة للتمرير');
}
for (const code of document.querySelectorAll('pre code')) {
  const raw = code.textContent;
  const copy = document.createElement('button');
  copy.type = 'button';
  copy.textContent = 'نسخ الكود';
  copy.setAttribute('aria-live', 'polite');
  const pre = code.parentElement;
  const language = [...code.classList].find(name => name.startsWith('language-'))?.slice(9) || 'code';
  pre.tabIndex = 0;
  pre.setAttribute('aria-label', 'مثال ' + language);
  const tools = document.createElement('div');
  tools.className = 'code-tools';
  const languageLabel = document.createElement('span');
  languageLabel.lang = 'en';
  languageLabel.dir = 'ltr';
  languageLabel.textContent = language === 'go' ? 'Go' : language.toUpperCase();
  tools.append(languageLabel, copy);
  copy.onclick = async () => {
    try { await navigator.clipboard.writeText(raw); copy.textContent = 'تم النسخ'; }
    catch { copy.textContent = 'تعذّر النسخ'; }
  };
  pre.before(tools);
  const lineCount = raw.trimEnd().split('\n').length;
  if (lineCount > 40) {
    const example = document.createElement('details');
    example.className = 'code-example';
    const summary = document.createElement('summary');
    summary.textContent = 'عرض الكود الكامل · ' + Intl.NumberFormat('ar').format(lineCount) + ' سطر';
    pre.before(example);
    example.append(summary, tools, pre);
  }
  if (!code.classList.contains('language-go')) continue;
  const token = /("(?:[^"\\]|\\.)*"|`[^`]*`|\/\/[^\n]*|\b(?:package|import|func|var|const|return|if|else|for|range|type|struct|defer|switch|case|default|break|continue|go|select|chan|interface|map|fallthrough)\b)/g;
  code.replaceChildren();
  let end = 0;
  for (const match of raw.matchAll(token)) {
    const span = document.createElement('span');
    span.className = match[0].startsWith('//') ? 'code-comment' : /^["`]/.test(match[0]) ? 'code-string' : 'code-keyword';
    span.textContent = match[0];
    code.append(raw.slice(end, match.index), span);
    end = match.index + match[0].length;
  }
  code.append(raw.slice(end));
}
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

const skip = document.createElement('a');
skip.className = 'skip';
skip.href = '#reading';
skip.textContent = 'انتقل إلى المحتوى';
main.id ||= 'reading';
skip.hash = main.id;
main.tabIndex = -1;
document.body.prepend(skip);

const phaseNames = ['أساسيات Go', 'Go المتقدمة', 'الاختبار وجودة الكود', 'تطوير الخدمات الخلفية', 'قواعد البيانات وPostgreSQL', 'المصادقة والأمان', 'من Laravel إلى Go', 'معمارية البرمجيات', 'التشغيل والنشر', 'Go والذكاء الاصطناعي'];
const curriculum = document.querySelector('aside nav');
if (curriculum) {
  for (const anchor of curriculum.querySelectorAll('a')) {
    const number = anchor.querySelector('small');
    if (number) anchor.querySelector('bdi').textContent = phaseNames[Number(number.textContent) - 1];
    if (anchor.pathname === location.pathname) anchor.setAttribute('aria-current', 'page');
    else if (number && current?.startsWith('phases/' + number.textContent.trim() + '/')) anchor.setAttribute('aria-current', 'location');
  }
  const menu = document.createElement('details');
  const label = document.createElement('summary');
  label.textContent = 'فهرس المنهج';
  curriculum.before(menu);
  menu.append(label, curriculum);
  const wide = matchMedia('(min-width:721px)');
  menu.open = wide.matches;
  wide.addEventListener('change', event => { menu.open = event.matches; });
}
for (const card of document.querySelectorAll('.roadmap [data-phase]')) {
  const title = card.querySelector('a bdi');
  if (title) title.textContent = phaseNames[Number(card.dataset.phase) - 1];
}

if (document.querySelector('article')) {
  const sizeButton = document.createElement('button');
  sizeButton.type = 'button';
  sizeButton.textContent = 'خط كبير';
  const applyReadingSize = () => {
    document.documentElement.classList.toggle('large-type', study.largeType === true);
    sizeButton.setAttribute('aria-pressed', String(study.largeType === true));
  };
  sizeButton.addEventListener('click', () => {
    study.largeType = !study.largeType;
    applyReadingSize();
    persist();
  });
  document.querySelector('#theme').before(sizeButton);
  applyReadingSize();
}
