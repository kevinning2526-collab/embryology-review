const editions = {
  cdx: { label: '簡要版', code: 'CDX', description: '考前快速回顧，掌握各系統的發育重點。' },
  cld: { label: '精讀版', code: 'CLD', description: '依主題深入複習，逐頁查看發育過程與圖表。' },
  exams: { label: '考古題', code: '原題與詳解', description: '依單元讀原題、查詳解，也可以抽題測驗。' },
};

const topics = {
  cardiovascular: ['心血管系統發育', 'Cardiovascular System'],
  urinary: ['泌尿系統發育', 'Urinary System'],
  reproductive: ['生殖系統發育', 'Reproductive System'],
  craniofacial: ['咽器、顏面與顱骨發育', 'Pharyngeal Apparatus, Face & Skull'],
};

const main = document.querySelector('#main');
const formatPage = (page) => String(page).padStart(3, '0');
const imagePath = (edition, topic, page) => `pages/${edition}/${topic}/${formatPage(page)}.webp`;
const examTitle = (topic) => topics[topic][0].replace(/發育$/, '');
const quizTotal = Object.values(quizBank).reduce((total, questions) => total + questions.length, 0);

function renderHome() {
  main.innerHTML = `
    <section class="hero" aria-labelledby="home-title">
      <div class="hero-copy">
        <p class="eyebrow" lang="en">Embryology · Final Review</p>
        <h1 id="home-title">胚胎學<br>期末複習</h1>
        <p>按主題閱讀講義，也可以用考古題檢驗複習成果。</p>
      </div>
      <div class="hero-art" aria-hidden="true">
        <div class="orbit orbit-outer"></div><div class="orbit orbit-inner"></div>
        <img class="hero-sheet sheet-back" src="${imagePath('cld', 'craniofacial', 2)}" alt="">
        <img class="hero-sheet sheet-front" src="${imagePath('cdx', 'cardiovascular', 2)}" alt="">
      </div>
    </section>
    <section class="edition-section" aria-labelledby="edition-title">
      <h2 id="edition-title">選擇複習資源</h2>
      <div class="edition-grid">${Object.entries(editions).map(([key, edition]) => `
        <a class="edition-card ${key}" href="#/${key}">
          <span class="edition-code">${edition.code}</span>
          <h3>${edition.label}</h3>
          <p>${edition.description}</p>
          <span class="edition-action">${key === 'exams' ? '瀏覽考古題' : '瀏覽 4 份講義'}</span>
        </a>`).join('')}</div>
    </section>`;
}

function renderCatalog(edition) {
  const { label, description } = editions[edition];
  main.innerHTML = `
    <nav class="breadcrumbs" aria-label="頁面路徑"><a href="#/">首頁</a><span aria-current="page">${label}</span></nav>
    <section class="catalog ${edition}" aria-labelledby="catalog-title">
      <div class="catalog-heading"><span class="edition-code">${edition.toUpperCase()}</span>
        <h1 id="catalog-title">${label}</h1><p>${description}</p>
      </div>
      <div class="topic-grid">${Object.entries(topics).map(([key, [title, english]]) => `
        <a class="topic-card" href="#/${edition}/${key}">
          <div class="topic-preview"><img src="${imagePath(edition, key, 1)}" alt="" loading="lazy"></div>
          <div class="topic-info"><p lang="en">${english}</p><h2>${title}</h2>
            <span>${pageSizes[edition][key].length} 頁</span>
          </div>
        </a>`).join('')}</div>
    </section>`;
}

function renderExams() {
  main.innerHTML = `
    <nav class="breadcrumbs" aria-label="頁面路徑"><a href="#/">首頁</a><span aria-current="page">考古題</span></nav>
    <section class="catalog exams" aria-labelledby="catalog-title">
      <div class="catalog-heading"><h1 id="catalog-title">考古題</h1><p>選擇單元練習原題，做完再對照答案與詳解。</p></div>
      <a class="quiz-entry" href="#/exams/quiz">
        <div><h2>題庫練習測驗</h2><p>${quizTotal} 道單選題，可選單元隨機抽題，作答後立即對答案。</p></div>
        <span>開始測驗</span>
      </a>
      <div class="topic-grid">${Object.keys(topics).map((key) => `
        <article class="topic-card exam-topic">
          <div class="topic-preview"><img src="${imagePath('questions', key, 1)}" alt="" loading="lazy"></div>
          <div class="topic-info"><h2>${examTitle(key)}</h2>
            <div class="exam-links">
              <a href="#/exams/${key}/questions" aria-label="${examTitle(key)}原題練習">原題練習</a>
              <a href="#/exams/${key}/answers" aria-label="${examTitle(key)}答案與詳解">答案與詳解</a>
            </div>
          </div>
        </article>`).join('')}</div>
    </section>`;
}

function renderReader(edition, topic, mode) {
  const isExam = edition === 'exams';
  const label = editions[edition].label;
  const title = isExam ? examTitle(topic) : topics[topic][0];
  const kind = isExam ? (mode === 'answers' ? '答案與詳解' : '原題練習') : '';
  const documentGroup = mode === 'questions' ? 'questions' : edition;
  const pages = pageSizes[documentGroup][topic];
  const heading = kind ? `${title}｜${kind}` : title;
  const returnLabel = isExam ? '返回考古題' : '返回講義列表';
  main.innerHTML = `
    <nav class="breadcrumbs" aria-label="頁面路徑"><a href="#/">首頁</a><a href="#/${edition}">${label}</a><span aria-current="page">${heading}</span></nav>
    <section class="reader ${edition}" aria-labelledby="reader-title">
      <div class="reader-heading"><h1 id="reader-title">${heading}</h1><a class="back-link" href="#/${edition}">${returnLabel}</a></div>
      <div class="page-stack">${pages.map(([width, height], index) => {
        const page = index + 1;
        return `<img class="page-image" id="page-${page}" src="${imagePath(documentGroup, topic, page)}"
          width="${width}" height="${height}" alt="${title}，${kind || label}，第 ${page} 頁"
          loading="${page === 1 ? 'eager' : 'lazy'}" decoding="async">`;
      }).join('')}</div>
      <a class="back-link reader-end" href="#/${edition}">${returnLabel}</a>
    </section>`;
  return heading;
}

function render() {
  const [routeEdition, routeTopic, routeMode, examPage] = location.hash.slice(1).split('/').filter(Boolean);
  const edition = Object.hasOwn(editions, routeEdition) ? routeEdition : '';
  const topic = edition && Object.hasOwn(topics, routeTopic) ? routeTopic : '';
  const isQuiz = edition === 'exams' && routeTopic === 'quiz';
  const mode = edition === 'exams' ? (routeMode === 'answers' ? 'answers' : 'questions') : '';
  const routePage = edition === 'exams' ? examPage : routeMode;
  for (const key of Object.keys(editions)) {
    const link = document.querySelector(`#nav-${key}`);
    if (key === edition) link.setAttribute('aria-current', topic || isQuiz ? 'location' : 'page');
    else link.removeAttribute('aria-current');
  }

  let name = editions[edition]?.label;
  if (isQuiz) {
    renderQuiz();
    name = '題庫練習測驗';
  } else if (topic) {
    const heading = renderReader(edition, topic, mode);
    name = edition === 'exams' ? heading : `${heading}｜${name}`;
  } else if (edition === 'exams') {
    renderExams();
  } else if (edition) {
    renderCatalog(edition);
  } else {
    renderHome();
  }

  document.title = name ? `${name}｜胚胎學期末複習` : '胚胎學期末複習';
  window.scrollTo(0, 0);
  if (location.hash) main.focus({ preventScroll: true });
  if (topic && /^[1-9]\d*$/.test(routePage ?? '')) {
    document.getElementById(`page-${routePage}`)?.scrollIntoView();
  }
}

window.addEventListener('hashchange', render);
render();
