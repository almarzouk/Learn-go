const key = 'go-academy-static-v1';
let study;
try { study = JSON.parse(localStorage.getItem(key)) || {}; } catch { study = {}; }
study.lessons ??= {};
function persist() {
  try { localStorage.setItem(key, JSON.stringify(study)); } catch {}
}
document.documentElement.dataset.theme = study.theme || 'light';
document.querySelector('#theme').onclick = () => {
  study.theme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = study.theme;
  persist();
};
const main = document.querySelector('main');
const current = main.dataset.lesson;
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
  anchor.textContent = record.title;
  return anchor;
}
if (document.querySelector('#done')) {
  const records = academyLessons.map(lesson => [lesson.url, study.lessons[lesson.url] ?? { title: lesson.title }]);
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
    phase.querySelector('progress').value = finished.filter(([path]) => path.startsWith('phases/' + phase.dataset.phase + '/')).length;
  }
  const search = document.querySelector('#search');
  const results = document.querySelector('#results');
  search.addEventListener('input', () => {
    const query = search.value.trim().toLocaleLowerCase();
    results.replaceChildren();
    if (!query) return;
    for (const lesson of academyLessons) {
      if (!(lesson.title + ' ' + lesson.text).toLocaleLowerCase().includes(query)) continue;
      const item = document.createElement('li');
      item.append(link(lesson.url, lesson));
      results.append(item);
    }
    if (!results.children.length) results.append(Object.assign(document.createElement('li'), {textContent: 'لا توجد نتائج.'}));
  });
}
for (const code of document.querySelectorAll('pre code')) {
  const raw = code.textContent;
  const copy = document.createElement('button');
  copy.type = 'button';
  copy.textContent = 'نسخ الكود';
  copy.onclick = async () => {
    try { await navigator.clipboard.writeText(raw); copy.textContent = 'تم النسخ'; }
    catch { copy.textContent = 'تعذّر النسخ'; }
  };
  code.parentElement.before(copy);
  if (!code.classList.contains('language-go')) continue;
  const token = /("(?:[^"\\]|\\.)*"|\/\/[^\n]*|\b(?:package|import|func|var|const|return|if|else|for|range|type|struct|defer)\b)/g;
  code.replaceChildren();
  let end = 0;
  for (const match of raw.matchAll(token)) {
    const span = document.createElement('span');
    span.className = 'code-keyword';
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
