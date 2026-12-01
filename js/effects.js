// =========================================
// MOTOR DE NIEVE DE DICIEMBRE (ESTRELLITAS Y CIRCULITOS CLARITOS)
// =========================================
const snowSystem = (() => {
  const canvas = document.getElementById('snowCanvas');
  const ctx = canvas ? canvas.getContext('2d') : null;
  let flakes = [];
  let rafId = null;
  let width = 0;
  let height = 0;

  function pickFlakeShape() {
    return Math.random() < 0.8 ? 'star' : 'orb';
  }

  function createFlake(randomY = true) {
    const shape = pickFlakeShape();
    const size = shape === 'star'
      ? (4.5 + Math.random() * 6.5)
      : (3 + Math.random() * 4.5);

    return {
      x: Math.random() * width,
      y: randomY ? Math.random() * height : -20 - Math.random() * 40,
      size: size,
      speedY: 0.45 + Math.random() * 1.15,
      speedX: -0.35 + Math.random() * 0.7,
      swayPhase: Math.random() * Math.PI * 2,
      swaySpeed: 0.008 + Math.random() * 0.015,
      swayAmp: 0.35 + Math.random() * 0.75,
      rotation: Math.random() * Math.PI * 2,
      rotSpeed: (-0.012 + Math.random() * 0.024),
      alpha: shape === 'star'
        ? (0.45 + Math.random() * 0.45)
        : (0.3 + Math.random() * 0.35),
      shape: shape
    };
  }

  function resize() {
    if (!canvas || !ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const targetCount = Math.min(95, Math.max(36, Math.floor((width * height) / 22000)));
    if (flakes.length === 0) {
      flakes = Array.from({ length: targetCount }, () => createFlake(true));
    } else if (flakes.length < targetCount) {
      while (flakes.length < targetCount) flakes.push(createFlake(true));
    } else if (flakes.length > targetCount) {
      flakes.length = targetCount;
    }
  }

  function getFlakeColor() {
    return '235, 245, 255';
  }

  function drawStar(r) {
    const spikes = 6;
    const outerR = r * 1.05;
    const innerR = r * 0.38;
    ctx.beginPath();
    for (let i = 0; i < spikes * 2; i++) {
      const rad = i % 2 === 0 ? outerR : innerR;
      const ang = (i * Math.PI) / spikes;
      const x = Math.cos(ang) * rad;
      const y = Math.sin(ang) * rad;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fill();
  }

  function drawOrb(r) {
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.62, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawFlake(f, rgb) {
    ctx.save();
    ctx.translate(f.x, f.y);
    ctx.rotate(f.rotation);
    ctx.globalAlpha = f.alpha;
    ctx.fillStyle = `rgba(${rgb}, 1)`;

    if (f.shape === 'orb') {
      drawOrb(f.size);
    } else {
      drawStar(f.size);
    }
    ctx.restore();
  }

  function step() {
    if (!ctx || !snowEnabled) {
      rafId = null;
      return;
    }
    ctx.clearRect(0, 0, width, height);
    const rgb = getFlakeColor();

    for (let i = 0; i < flakes.length; i++) {
      const f = flakes[i];
      f.swayPhase += f.swaySpeed;
      f.y += f.speedY;
      f.x += f.speedX + Math.sin(f.swayPhase) * f.swayAmp * 0.12;
      f.rotation += f.rotSpeed;

      if (f.y - f.size > height) {
        flakes[i] = createFlake(false);
        continue;
      }
      if (f.x < -25) f.x = width + 20;
      else if (f.x > width + 25) f.x = -20;

      drawFlake(f, rgb);
    }

    rafId = requestAnimationFrame(step);
  }

  function start() {
    if (!canvas || !ctx) return;
    resize();
    if (!rafId) rafId = requestAnimationFrame(step);
  }

  function stop() {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    if (ctx) ctx.clearRect(0, 0, width, height);
  }

  window.addEventListener('resize', resize);

  return { start, stop, resize };
})();

function applySnowState() {
  document.body.classList.toggle('snow-enabled', snowEnabled);
  const btn = document.getElementById('snow-toggle-btn');
  if (btn) {
    btn.classList.toggle('is-active', snowEnabled);
    btn.setAttribute('aria-pressed', String(snowEnabled));
  }
  if (snowEnabled) {
    snowSystem.start();
  } else {
    snowSystem.stop();
  }
}

function toggleSnow() {
  snowEnabled = !snowEnabled;
  localStorage.setItem('snowEnabled', String(snowEnabled));
  applySnowState();
}

const CHRISTMAS_THEME_MUSIC_KEY = 'christmasMusicFirstPlayedOnTheme';
let christmasMusicGestureBound = false;

function updateMusicButtonUI(isPlaying) {
  const btn = document.getElementById('music-toggle-btn');
  const playIcon = document.getElementById('music-play-icon');
  const pauseIcon = document.getElementById('music-pause-icon');

  if (btn) {
    btn.classList.toggle('is-active', isPlaying);
    btn.setAttribute('aria-pressed', String(isPlaying));
  }
  if (playIcon) {
    playIcon.style.display = isPlaying ? 'none' : 'inline';
  }
  if (pauseIcon) {
    pauseIcon.style.display = isPlaying ? 'inline' : 'none';
  }
}

function removeChristmasMusicGestureListeners() {
  if (!christmasMusicGestureBound) return;
  document.removeEventListener('pointerdown', handleChristmasMusicFirstGesture);
  document.removeEventListener('keydown', handleChristmasMusicFirstGesture);
  christmasMusicGestureBound = false;
}

function playChristmasMusicNow() {
  const audio = document.getElementById('christmas-music');
  if (!audio) return;

  audio.volume = 0.35;
  audio.play().then(() => {
    localStorage.setItem(CHRISTMAS_THEME_MUSIC_KEY, 'true');
    removeChristmasMusicGestureListeners();
    updateMusicButtonUI(true);
  }).catch(() => {
    // Si el navegador bloquea el inicio en ese momento, esperamos al siguiente gesto
    if (!christmasMusicGestureBound) {
      christmasMusicGestureBound = true;
      document.addEventListener('pointerdown', handleChristmasMusicFirstGesture, { passive: true });
      document.addEventListener('keydown', handleChristmasMusicFirstGesture, { passive: true });
    }
  });
}

function handleChristmasMusicFirstGesture(event) {
  const clickedMusicBtn = event && event.target && event.target.closest('#music-toggle-btn');
  removeChristmasMusicGestureListeners();
  if (clickedMusicBtn) return;

  if (localStorage.getItem(CHRISTMAS_THEME_MUSIC_KEY) === 'true') return;

  const audio = document.getElementById('christmas-music');
  if (!audio || !audio.paused) {
    localStorage.setItem(CHRISTMAS_THEME_MUSIC_KEY, 'true');
    return;
  }

  audio.volume = 0.35;
  audio.play().then(() => {
    localStorage.setItem(CHRISTMAS_THEME_MUSIC_KEY, 'true');
    updateMusicButtonUI(true);
  }).catch(() => {});
}

function triggerChristmasMusicFirstTimeOnTheme() {
  if (localStorage.getItem(CHRISTMAS_THEME_MUSIC_KEY) === 'true') return;
  playChristmasMusicNow();
}

function toggleChristmasMusic() {
  const audio = document.getElementById('christmas-music');
  if (!audio) return;

  removeChristmasMusicGestureListeners();
  localStorage.setItem(CHRISTMAS_THEME_MUSIC_KEY, 'true');

  if (audio.paused) {
    audio.volume = 0.35;
    audio.play().then(() => {
      updateMusicButtonUI(true);
    }).catch((err) => {
      console.warn('No se pudo reproducir el audio navideño:', err);
      updateMusicButtonUI(false);
    });
  } else {
    audio.pause();
    updateMusicButtonUI(false);
  }
}

function applyThemeClass(themeName) {
  document.body.classList.remove('dark-mode', 'cappuccino-mode', 'christmas-mode');
  if (themeName === 'light') {
    // Modo claro por defecto sin clase extra
  } else if (themeName === 'cappuccino') {
    document.body.classList.add('cappuccino-mode');
  } else if (themeName === 'christmas') {
    document.body.classList.add('christmas-mode');
  } else {
    document.body.classList.add('dark-mode');
  }
}

// Ciclo: dark -> light -> cappuccino -> christmas -> dark
function toggleTheme() {
  const themeOrder = ['dark', 'light', 'cappuccino', 'christmas'];
  const currentTheme = localStorage.getItem('theme') || 'dark';
  const currentIdx = themeOrder.indexOf(currentTheme);
  const nextTheme = themeOrder[(currentIdx + 1) % themeOrder.length];

  applyThemeClass(nextTheme);
  localStorage.setItem('theme', nextTheme);

  if (nextTheme === 'christmas') {
    triggerChristmasMusicFirstTimeOnTheme();
  }

  if (snowEnabled) {
    snowSystem.resize();
  }
}

function toggleLanguage() {
  currentLang = currentLang === 'es' ? 'en' : 'es';
  localStorage.setItem('lang', currentLang);
  aplicarTraducciones();

  const isEn = currentLang === 'en';

  if (selectedCharaTab1 && typeof onCharacterChangeTab1 === 'function') {
    onCharacterChangeTab1(selectedCharaTab1.chara);
  }

  if (selectedCharaTab2 && typeof onCharacterChangeTab2 === 'function') {
    onCharacterChangeTab2(selectedCharaTab2.chara);
  }

  if (selectedCharaSim) {
    const simCharaTagContainer = document.getElementById('sim-chara-tag-container');
    if (simCharaTagContainer) {
      const descrip = isEn ? (selectedCharaSim.vinc_descrip_en || selectedCharaSim.vinc_descrip) : selectedCharaSim.vinc_descrip;
      const textoEtiqueta = descrip || `Miembro de UAC-2`;
      simCharaTagContainer.innerHTML = `
        <svg class="sim-location-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" width="14" height="14" style="fill: #94a3b8; flex-shrink: 0; display: inline-block; vertical-align: middle;">
          <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
        </svg>
        <span>${textoEtiqueta}</span>
      `;
    }
    if (typeof simActualizarOutfitVisual === 'function') {
      simActualizarOutfitVisual();
    }
  }

  if (typeof recalculate === 'function') recalculate();
  if (typeof renderReporte === 'function') renderReporte();
  if (typeof renderReporteV2 === 'function') renderReporteV2();
  if (typeof renderNews === 'function') renderNews();
}

function aplicarTraducciones() {
  const t = translations[currentLang];
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    if (t[key]) el.innerText = t[key];
  });

  const langBtn = document.getElementById('lang-btn');
  if (langBtn) {
    const globeSVG = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="2" y1="12" x2="22" y2="12"></line><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path></svg>`;
    langBtn.innerHTML = `${globeSVG} <span>${currentLang === 'es' ? 'ES' : 'EN'}</span>`;
  }

  [1, 2, 3].forEach(tabNum => {
    const filterBtnText = document.querySelector(`#filter-btn-tab${tabNum} .filter-btn-label`);
    if (filterBtnText) filterBtnText.innerText = t.filtersBtn;

    const labelBtn = document.querySelector(`#zero-skill-tab${tabNum} .zero-label-btn`);
    if (labelBtn) labelBtn.innerText = t.urbanSkill;

    const elymsLabel = document.querySelector(`#filter-elyms-label-tab${tabNum}`);
    if (elymsLabel) elymsLabel.innerText = t.usarElyms;

    const elymsRow = document.querySelector(`#filter-menu-tab${tabNum} .filter-elyms-row`);
    if (elymsRow) elymsRow.title = t.elymsTooltip;

    const elymsTip = document.querySelector(`#filter-elyms-tooltip-tab${tabNum}`);
    if (elymsTip) elymsTip.innerText = t.elymsTooltip;
  });

  if (selectedCharaTab1 && typeof onCharacterChangeTab1 === 'function') {
    onCharacterChangeTab1(selectedCharaTab1.chara);
  }

  if (selectedCharaTab2 && typeof actualizarTerminologiaZankouUI === 'function') {
    actualizarTerminologiaZankouUI(selectedCharaTab2.chara);
  }

  if (selectedCharaSim && typeof simOnCharacterChange === 'function') {
    simOnCharacterChange(selectedCharaSim.chara);
  }
}