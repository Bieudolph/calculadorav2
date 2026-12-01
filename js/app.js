window.onload = function () {
  const savedTheme = localStorage.getItem('theme') || 'dark';
  applyThemeClass(savedTheme);

  aplicarTraducciones();
  applySnowState();

  const toggleSidebarBtn = document.getElementById('toggleSidebarBtn');
  if (toggleSidebarBtn) {
    toggleSidebarBtn.addEventListener('click', () => {
      const sidebar = document.getElementById('appSidebar');
      if (sidebar) {
        sidebar.classList.toggle('collapsed');
      }
    });
  }

  document.addEventListener('click', () => {
    closeAllFilterMenus();
    closeAllSaveReportMenus();
  });

  const savedReport = localStorage.getItem('reporteGuardado');
  if (savedReport) {
    try {
      reporteGuardado = JSON.parse(savedReport);
    } catch (e) { reporteGuardado = []; }
  }

  const savedReportV2 = localStorage.getItem('reporteV2Guardado');
  if (savedReportV2) {
    try {
      reporteV2Guardado = JSON.parse(savedReportV2);
    } catch (e) { reporteV2Guardado = []; }
  }

  const cachedData = localStorage.getItem('charactersData_cache');
  if (cachedData) {
    try {
      const parsedData = JSON.parse(cachedData);
      processPayloadData(parsedData);
    } catch (e) {
      console.error('Error al leer la caché local:', e);
    }
  }

  fetch(SCRIPT_URL)
    .then(response => response.json())
    .then(data => {
      localStorage.setItem('charactersData_cache', JSON.stringify(data));
      processPayloadData(data);
    })
    .catch(error => {
      console.error('Error al cargar los datos de Google Sheets:', error);
      if (!cachedData) {
        alert('Hubo un error al conectar con la base de datos.');
      }
    });
};

function processPayloadData(payload) {
  if (Array.isArray(payload)) {
    charactersData = payload;
    newsData = [];
  } else if (payload && typeof payload === 'object') {
    charactersData = payload.characters || [];
    newsData = payload.news || [];
  }

  initWeb(charactersData);
  renderNews();
}

function initWeb(data) {
  charactersData = data;
  const sel1 = document.getElementById('select-chara-1');
  const sel2 = document.getElementById('select-chara-2');

  if (sel1) sel1.innerHTML = '';
  if (sel2) sel2.innerHTML = '';

  data.forEach(c => {
    if (sel1) {
      let opt1 = document.createElement('option');
      opt1.value = c.chara; opt1.text = c.chara;
      sel1.appendChild(opt1);
    }

    if (sel2) {
      let opt2 = document.createElement('option');
      opt2.value = c.chara; opt2.text = c.chara;
      sel2.appendChild(opt2);
    }
  });

  if (typeof renderDotaCarousel === 'function') renderDotaCarousel(data);
  if (typeof renderSimVerticalCarousel === 'function') renderSimVerticalCarousel(data);
  if (typeof setupCarouselButtons === 'function') setupCarouselButtons();
  renderZeroSkillComponents();

  if (data.length > 0) {
    const charTab1ToLoad = (lastSelectedTab1 && data.some(c => c.chara === lastSelectedTab1)) ? lastSelectedTab1 : data[0].chara;
    const charTab2ToLoad = (lastSelectedTab2 && data.some(c => c.chara === lastSelectedTab2)) ? lastSelectedTab2 : data[0].chara;
    const charSimToLoad = (lastSelectedSim && data.some(c => c.chara === lastSelectedSim)) ? lastSelectedSim : data[0].chara;

    if (typeof onCharacterChangeTab1 === 'function') onCharacterChangeTab1(charTab1ToLoad);
    if (typeof onCharacterChangeTab2 === 'function') onCharacterChangeTab2(charTab2ToLoad);
    if (typeof simOnCharacterChange === 'function') simOnCharacterChange(charSimToLoad);
  }
  aplicarTraducciones();
  if (typeof renderReporte === 'function') renderReporte();
  if (typeof renderReporteV2 === 'function') renderReporteV2();

  const savedTab = localStorage.getItem('lastActiveTab');
  if (savedTab && typeof switchTab === 'function') {
    const targetTabElem = document.getElementById(savedTab);
    let targetBtn = null;
    document.querySelectorAll('.nav-sidebar-btn').forEach(btn => {
      const onclickAttr = btn.getAttribute('onclick');
      if (onclickAttr && onclickAttr.includes(savedTab)) {
        targetBtn = btn;
      }
    });
    if (targetTabElem && targetBtn) {
      switchTab(savedTab, targetBtn, false);
    }
  }
}

function renderNews() {
  const container = document.getElementById('news-feed-container');
  if (!container) return;

  if (!newsData || newsData.length === 0) {
    container.innerHTML = `
      <div style="text-align:center; padding: 24px; color: var(--text-muted); font-size: 13px; background: var(--card-bg); border-radius: 12px; border: 1px dashed var(--border-color);">
        ${currentLang === 'en' ? 'No news registered yet.' : 'No hay noticias registradas por el momento.'}
      </div>
    `;
    return;
  }

  const reversedNews = [...newsData].reverse();

  container.innerHTML = reversedNews.map(post => {
    let bullets = [];
    if (post.news_bulletitems) {
      bullets = String(post.news_bulletitems).split('||').map(b => b.trim()).filter(b => b.length > 0);
    }

    const rawDate = post.news_dia || '';
    const cleanDate = rawDate.length >= 10 ? String(rawDate).substring(0, 10) : rawDate;

    return `
      <div class="news-post-card">
        <div class="news-post-header">
          <h3>${post.news_titulo || ''}</h3>
          <span class="news-date-badge">${cleanDate}</span>
        </div>
        <div class="news-body">
          ${post.news_contenido ? `<p>${post.news_contenido}</p>` : ''}
          ${bullets.length > 0 ? `<ul>${bullets.map(item => `<li>${item}</li>`).join('')}</ul>` : ''}
        </div>
      </div>
    `;
  }).join('');
}

function recalculate() {
  if (typeof recalculateTab1 === 'function') recalculateTab1();
  if (typeof recalculateTab2 === 'function') recalculateTab2();
  if (typeof simRecalcular === 'function') simRecalcular();
}