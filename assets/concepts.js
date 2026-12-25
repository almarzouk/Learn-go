/* Concept map: seven questions per concept, progress per stage, today's two concepts, search and group filter.
   Everything is stored in study.concepts of the shared localStorage record (site.js). */
(() => {
  const map = document.querySelector('[data-concept-map]');
  if (!map) return;
  study.concepts ??= {};
  const questions = JSON.parse(document.querySelector('#seven-questions').textContent);
  const cards = [...map.querySelectorAll('.concept')].map(node => ({
    node, id: node.dataset.concept, group: node.dataset.group,
    name: node.querySelector('h4').textContent, ar: node.querySelector('.c-head p').textContent
  }));
  const put = (selector, value) => { const node = map.querySelector(selector); if (node) node.textContent = numberFormat.format(value); };
  const answered = card => questions.filter((_, index) => study.concepts[card.id]?.[index]).length;
  const mastered = card => answered(card) === questions.length;

  function refresh() {
    let total = 0;
    for (const card of cards) {
      const done = answered(card);
      const full = done === questions.length;
      if (full) total++;
      card.node.classList.toggle('mastered', full);
      card.count.textContent = full ? 'أتقنته' : numberFormat.format(done) + ' من ' + numberFormat.format(questions.length);
    }
    put('#c-mastered', total);
    for (const stage of map.querySelectorAll('.stage')) {
      const own = cards.filter(card => stage.contains(card.node));
      const done = own.filter(mastered).length;
      stage.querySelector('[data-stage-done]').textContent = done ? 'أتقنت ' + numberFormat.format(done) + ' من ' + numberFormat.format(own.length) : '';
    }
    const next = cards.filter(card => !mastered(card)).slice(0, 2);
    const list = map.querySelector('#today-list');
    list.replaceChildren(...next.map(card => {
      const link = el('a', {href: '#c-' + card.id}, el('span', {lang: 'en', dir: 'ltr', textContent: card.name}), el('small', {textContent: card.ar}));
      link.addEventListener('click', () => { if (card.node.hidden) reset(); card.check.open = true; });
      return el('li', {}, link);
    }));
    if (!next.length) list.replaceChildren(el('li', {textContent: 'أتقنت كل مفاهيم الخارطة.'}));
  }

  for (const card of cards) {
    card.count = el('span', {className: 'c-count'});
    const fields = el('fieldset', {});
    fields.setAttribute('aria-label', 'أسئلة ' + card.name);
    questions.forEach((text, index) => {
      const box = el('input', {type: 'checkbox', checked: study.concepts[card.id]?.[index] === true});
      box.addEventListener('change', () => {
        const record = study.concepts[card.id] ??= {};
        if (box.checked) record[index] = true; else delete record[index];
        if (!Object.keys(record).length) delete study.concepts[card.id];
        persist();
        refresh();
      });
      fields.append(el('label', {}, box, el('span', {textContent: text})));
    });
    card.check = el('details', {className: 'c-check'}, el('summary', {}, 'أجيب عن: ', card.count), fields);
    card.node.append(card.check);
  }

  const fold = value => value.toLowerCase().normalize('NFKC').replace(/[\u064b-\u065f\u0670ـ]/g, '').replace(/[أإآ]/g, 'ا');
  for (const card of cards) card.text = fold(card.name + ' ' + card.name.replace(/[-/]/g, ' ') + ' ' + card.ar + ' ' + (card.node.querySelector('.c-main')?.textContent || ''));
  const search = map.querySelector('#c-search');
  const chips = [...map.querySelectorAll('[data-group-chip]')];
  let group = '0';
  function apply() {
    const words = fold(search.value.trim()).split(/\s+/).filter(Boolean);
    let shown = 0;
    for (const card of cards) {
      card.node.hidden = !((group === '0' || card.group === group) && words.every(word => card.text.includes(word)));
      if (!card.node.hidden) shown++;
    }
    for (const stage of map.querySelectorAll('.stage')) stage.hidden = !stage.querySelector('.concept:not([hidden])');
    put('#c-count', shown);
    map.querySelector('#c-empty').hidden = shown > 0;
    for (const chip of chips) chip.setAttribute('aria-pressed', String(chip.dataset.groupChip === group));
  }
  function reset() { group = '0'; search.value = ''; apply(); }
  search.addEventListener('input', apply);
  for (const chip of chips) chip.addEventListener('click', () => { group = chip.dataset.groupChip; apply(); });

  refresh();
  apply();
  if (location.hash === '#search') search.focus();
  else if (location.hash) document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView();
})();
