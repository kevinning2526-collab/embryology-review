const editions = {
  cdx: { label: '簡要版', description: '考前快速回顧，掌握各系統的發育重點。' },
  cld: { label: '精讀版', description: '依主題深入複習，逐頁查看發育過程與圖表。' },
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

function renderHome() {
  main.innerHTML = `
    <section class="hero" aria-labelledby="home-title">
      <div class="hero-copy">
        <p class="eyebrow" lang="en">Embryology · Final Review</p>
        <h1 id="home-title">胚胎學<br>期末複習</h1>
        <p>從四個主題開始，選擇適合你的複習版本。</p>
      </div>
      <div class="hero-art" aria-hidden="true">
        <div class="orbit orbit-outer"></div><div class="orbit orbit-inner"></div>
        <img class="hero-sheet sheet-back" src="${imagePath('cld', 'craniofacial', 2)}" alt="">
        <img class="hero-sheet sheet-front" src="${imagePath('cdx', 'cardiovascular', 2)}" alt="">
      </div>
    </section>
    <section class="edition-section" aria-labelledby="edition-title">
      <h2 id="edition-title">選擇複習版本</h2>
      <div class="edition-grid">${Object.entries(editions).map(([key, edition]) => `
        <a class="edition-card ${key}" href="#/${key}">
          <span class="edition-code">${key.toUpperCase()}</span>
          <h3>${edition.label}</h3>
          <p>${edition.description}</p>
          <span class="edition-action">瀏覽 4 份講義</span>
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

function renderReader(edition, topic) {
  const label = editions[edition].label;
  const title = topics[topic][0];
  const pages = pageSizes[edition][topic];
  main.innerHTML = `
    <nav class="breadcrumbs" aria-label="頁面路徑"><a href="#/">首頁</a><a href="#/${edition}">${label}</a><span aria-current="page">${title}</span></nav>
    <section class="reader ${edition}" aria-labelledby="reader-title">
      <div class="reader-heading"><h1 id="reader-title">${title}</h1><a class="back-link" href="#/${edition}">返回講義列表</a></div>
      <div class="page-stack">${pages.map(([width, height], index) => {
        const page = index + 1;
        return `<img class="page-image" id="page-${page}" src="${imagePath(edition, topic, page)}"
          width="${width}" height="${height}" alt="${title}，${label}，第 ${page} 頁"
          loading="${page === 1 ? 'eager' : 'lazy'}" decoding="async">`;
      }).join('')}</div>
      <a class="back-link reader-end" href="#/${edition}">返回講義列表</a>
    </section>`;
}

function render() {
  const [routeEdition, routeTopic, routePage] = location.hash.slice(1).split('/').filter(Boolean);
  const edition = Object.hasOwn(editions, routeEdition) ? routeEdition : '';
  const topic = edition && Object.hasOwn(topics, routeTopic) ? routeTopic : '';
  for (const key of Object.keys(editions)) {
    const link = document.querySelector(`#nav-${key}`);
    if (key === edition) link.setAttribute('aria-current', topic ? 'location' : 'page');
    else link.removeAttribute('aria-current');
  }

  if (topic) {
    renderReader(edition, topic);
  } else if (edition) {
    renderCatalog(edition);
  } else {
    renderHome();
  }

  const name = topic ? `${topics[topic][0]}｜${editions[edition].label}` : editions[edition]?.label;
  document.title = name ? `${name}｜胚胎學期末複習` : '胚胎學期末複習';
  window.scrollTo(0, 0);
  if (location.hash) main.focus({ preventScroll: true });
  if (topic && /^[1-9]\d*$/.test(routePage ?? '')) {
    document.getElementById(`page-${routePage}`)?.scrollIntoView();
  }
}

window.addEventListener('hashchange', render);
render();
