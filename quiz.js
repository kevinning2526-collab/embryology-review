const quizEntities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const quizText = (value) => value.replace(/[&<>"']/g, (character) => quizEntities[character]);

function shuffledQuestions(items) {
  const shuffled = [...items];
  for (let index = shuffled.length - 1; index > 0; index--) {
    const swap = Math.floor(Math.random() * (index + 1));
    [shuffled[index], shuffled[swap]] = [shuffled[swap], shuffled[index]];
  }
  return shuffled;
}

function renderQuiz() {
  main.innerHTML = `
    <nav class="breadcrumbs" aria-label="頁面路徑"><a href="#/">首頁</a><a href="#/exams">考古題</a><span aria-current="page">題庫練習測驗</span></nav>
    <section class="quiz exams" aria-labelledby="quiz-title">
      <div class="catalog-heading"><h1 id="quiz-title">題庫練習測驗</h1><p>從考古題抽取單選題，每題作答後可立即核對答案。</p></div>
      <div id="quiz-content"></div>
    </section>`;
  const area = main.querySelector('#quiz-content');
  const bank = Object.entries(quizBank).flatMap(([topic, items]) => items.map((item) => ({ ...item, topic })));
  let selected = [];
  let responses = [];

  function setup() {
    area.innerHTML = `
      <form class="quiz-panel quiz-setup">
        <div><label for="quiz-scope">測驗單元</label>
          <select id="quiz-scope" name="scope"><option value="all">全部單元（${bank.length} 題）</option>
            ${Object.keys(quizBank).map((topic) => `<option value="${topic}">${examTitle(topic)}（${quizBank[topic].length} 題）</option>`).join('')}
          </select>
        </div>
        <div><label for="quiz-length">抽題數量</label><select id="quiz-length" name="length"></select></div>
        <button class="quiz-button" type="submit">開始測驗</button>
      </form>`;
    const form = area.querySelector('form');
    const scope = form.elements.namedItem('scope');
    const length = form.elements.namedItem('length');
    const availableQuestions = () => scope.value === 'all' ? bank : bank.filter((question) => question.topic === scope.value);
    function syncLengths() {
      const total = availableQuestions().length;
      const value = length.value || '10';
      const options = [5, 10, 20].filter((count) => count < total);
      length.innerHTML = options.map((count) => `<option value="${count}">${count} 題</option>`).join('') +
        `<option value="all">全部（${total} 題）</option>`;
      length.value = [...options.map(String), 'all'].includes(value) ? value : 'all';
    }
    scope.addEventListener('change', syncLengths);
    syncLengths();
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const pool = availableQuestions();
      selected = shuffledQuestions(pool).slice(0, length.value === 'all' ? pool.length : Number(length.value));
      responses = [];
      showQuestion();
    });
  }

  function showQuestion() {
    const position = responses.length;
    const item = selected[position];
    area.innerHTML = `
      <form class="quiz-panel quiz-question">
        <div class="question-context"><span>第 ${position + 1} / ${selected.length} 題</span><span>${examTitle(item.topic)} · 考卷第 ${item.number} 題</span></div>
        <h2 id="question-title" tabindex="-1">${quizText(item.stem)}</h2>
        <fieldset aria-labelledby="question-title">
          ${item.choices.map(([letter, choice]) => `
            <label class="quiz-choice"><input type="radio" name="choice" value="${letter}" required>
              <span class="choice-letter">${letter}</span><span>${quizText(choice)}</span>
            </label>`).join('')}
        </fieldset>
        <p class="quiz-feedback" role="status"></p>
        <div class="quiz-actions"><button class="quiz-button submit-answer" type="submit">確認答案</button>
          <button class="quiz-button next-question" type="button" hidden>${position + 1 === selected.length ? '查看成績' : '下一題'}</button></div>
      </form>`;
    const form = area.querySelector('form');
    const next = form.querySelector('.next-question');
    form.querySelector('h2').focus();
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      if (responses.length !== position) return;
      const choice = form.elements.choice.value;
      if (!choice) return;
      const correct = choice === item.answer;
      responses.push(choice);
      for (const radio of form.querySelectorAll('input')) {
        radio.disabled = true;
        if (radio.value === item.answer) radio.closest('label').dataset.result = 'correct';
        else if (radio.checked) radio.closest('label').dataset.result = 'incorrect';
      }
      const feedback = form.querySelector('.quiz-feedback');
      feedback.dataset.result = correct ? 'correct' : 'incorrect';
      feedback.textContent = correct ? `答對了，答案是 ${item.answer}。` : `你選了 ${choice}，正確答案是 ${item.answer}。`;
      form.querySelector('.submit-answer').hidden = true;
      next.hidden = false;
      next.focus();
    });
    next.addEventListener('click', () => {
      if (responses.length === selected.length) showScore();
      else showQuestion();
    });
  }

  function showScore() {
    const correct = selected.filter((item, index) => responses[index] === item.answer).length;
    area.innerHTML = `
      <div class="quiz-panel quiz-results">
        <h2 tabindex="-1">答對 ${correct} / ${selected.length} 題</h2>
        <button class="quiz-button" type="button">再測一次</button>
        <ol>${selected.map((item, index) => `
          <li><div><strong>${examTitle(item.topic)} · 考卷第 ${item.number} 題</strong>
            <span>作答 ${responses[index]} · 正解 ${item.answer} · ${responses[index] === item.answer ? '答對' : '答錯'}</span></div>
            <a class="back-link" href="#/exams/${item.topic}/answers/${item.answerPage}">看詳解</a></li>`).join('')}
        </ol>
      </div>`;
    area.querySelector('h2').focus();
    area.querySelector('button').addEventListener('click', () => {
      setup();
      area.querySelector('select').focus();
    });
  }

  setup();
}
