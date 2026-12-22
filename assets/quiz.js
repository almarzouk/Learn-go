/* Short quizzes. A page provides <section data-quiz="key"> and its questions as JSON in #quiz-data. */
(() => {
  const {study, persist, el, icon} = window.goAcademy;
  const nf = Intl.NumberFormat('ar');
  const host = document.querySelector('[data-quiz]');
  let questions = [];
  try { questions = JSON.parse(document.getElementById('quiz-data')?.textContent || '[]'); } catch { questions = []; }
  if (!host || !questions.length) return;
  const key = host.dataset.quiz;
  const marks = {ok: 'M5 12l5 5 9-10', bad: 'M6 6l12 12 M18 6L6 18'};
  const result = el('div', {className: 'quiz-result'});
  result.setAttribute('role', 'status');
  let answers;

  function showResult() {
    const answered = answers.filter(value => value !== null).length;
    const score = answers.filter(Boolean).length;
    result.replaceChildren();
    if (answered < questions.length) {
      const best = study.quizzes?.[key];
      result.append(el('span', {textContent: 'أجبت عن ' + nf.format(answered) + ' من ' + nf.format(questions.length) + (best ? ' · أفضل نتيجة سابقة ' + nf.format(best.score) + '/' + nf.format(best.total) : '')}));
      return;
    }
    const best = Math.max(score, study.quizzes?.[key]?.score || 0);
    study.quizzes = {...study.quizzes, [key]: {score: best, total: questions.length}};
    persist();
    const again = el('button', {type: 'button', textContent: 'أعد الاختبار'});
    again.addEventListener('click', () => { build(); host.querySelector('.quiz-options button')?.focus(); });
    result.append(el('strong', {textContent: 'نتيجتك ' + nf.format(score) + ' من ' + nf.format(questions.length)}), again);
  }

  function build() {
    answers = questions.map(() => null);
    const list = questions.map((question, index) => {
      const field = el('fieldset', {className: 'quiz-item'});
      field.append(el('legend', {innerHTML: '<i>' + nf.format(index + 1) + '</i><span>' + question.q + '</span>'}));
      const why = el('p', {className: 'quiz-why', hidden: true});
      why.setAttribute('role', 'status');
      const options = question.options.map((option, choice) => {
        const button = el('button', {type: 'button', innerHTML: '<span>' + option + '</span>'});
        button.addEventListener('click', () => {
          if (answers[index] !== null) return;
          const right = choice === question.answer;
          answers[index] = right;
          options.forEach((other, position) => {
            other.setAttribute('aria-disabled', 'true');
            if (position === question.answer) { other.classList.add('ok'); other.append(icon(marks.ok)); }
            else if (position === choice) { other.classList.add('bad'); other.append(icon(marks.bad)); }
          });
          why.hidden = false;
          why.innerHTML = '<b>' + (right ? 'صحيح.' : 'ليست هذه.') + '</b> ' + question.why;
          showResult();
        });
        return button;
      });
      field.append(el('div', {className: 'quiz-options'}, ...options), why);
      return field;
    });
    host.replaceChildren(...list, result);
    showResult();
  }
  build();
})();
