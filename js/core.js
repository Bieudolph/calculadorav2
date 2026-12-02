const SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbw4o42FhIcR4mcGG1chHjHDjBu0IMTqyeCsUMrC-XHM_tdfp_QyfzQuZ1p-su4qMjksAA/exec';

let charactersData = [];
let newsData = [];
let selectedCharaTab1 = null;
let selectedCharaTab2 = null;
let selectedCharaSim = null;
let reporteGuardado = [];
let reporteV2Guardado = [];
let lastUserSelectedLevelTab2 = 1;

// Estado inicial para la nieve de diciembre
const IS_DECEMBER = (new Date().getMonth() === 11);
const savedSnow = localStorage.getItem('snowEnabled');
let snowEnabled = (savedSnow !== null) ? (savedSnow === 'true') : IS_DECEMBER;

let characterSkinState = {};
try {
  const savedSkinState = localStorage.getItem('characterSkinState');
  if (savedSkinState) characterSkinState = JSON.parse(savedSkinState);
} catch (e) { characterSkinState = {}; }

let zeroSkillState = { 1: 0, 2: 0, 3: 0 };
try {
  const savedZeroState = localStorage.getItem('zeroSkillState');
  if (savedZeroState) zeroSkillState = JSON.parse(savedZeroState);
} catch (e) {}

let elymsPassiveState = { 1: false, 2: false, 3: false };
try {
  const savedElymsState = localStorage.getItem('elymsPassiveState');
  if (savedElymsState) elymsPassiveState = JSON.parse(savedElymsState);
} catch (e) {}

let tab2UserState = {};
try {
  const savedTab2 = localStorage.getItem('tab2UserState');
  if (savedTab2) tab2UserState = JSON.parse(savedTab2);
} catch (e) {}

let simUserState = {};
try {
  const savedSim = localStorage.getItem('simUserState');
  if (savedSim) simUserState = JSON.parse(savedSim);
} catch (e) {}

let lastSelectedTab1 = localStorage.getItem('lastSelectedTab1') || '';
let lastSelectedTab2 = localStorage.getItem('lastSelectedTab2') || '';
let lastSelectedSim = localStorage.getItem('lastSelectedSim') || '';

const FONS_ICON_URL = 'https://lh3.googleusercontent.com/d/1eFSFZPncsRkZU-yORmU10zoxF5zwjt7T';
const AFFINITY_ICON_URL = 'https://lh3.googleusercontent.com/d/1Z9mfkUazDUY8z7LAoLsGal_JhGtrJL65';
const CARD_WRITE_IMG_URL = 'https://lh3.googleusercontent.com/d/1C9x-jmc4PuFCqtxZh8xinbZj-oTKR6TX';
const MOVIE_TICKET_IMG_URL = 'https://lh3.googleusercontent.com/d/14PzrxqsRtv8vZU3cnme0eC2d40PinhVr';
const SIM_NEW_ITEM_1 = 'https://lh3.googleusercontent.com/d/1dqQm82jdyCUIBGBTSEcaZVMZ4TMOuKPl';
const SIM_NEW_ITEM_2 = 'https://lh3.googleusercontent.com/d/1kggvA_cInSaqtsSJOLKUZgoGuoplaifp';
const FLUFFY_COTTON_ICON_URL = SIM_NEW_ITEM_1;
const DATE_ICON_URL = MOVIE_TICKET_IMG_URL;
const ELYMS_GIFT_ICON_URL = 'https://lh3.googleusercontent.com/d/15TVhduVmQo1kcL00nBNm41t97IOrBm68';

const BG_CARTA_URL = 'https://lh3.googleusercontent.com/d/1Sy-J4o3eir_Om4JJ7bjA27_pnOvXZAgM';
const BG_SPECIAL_ITEMS_URL = 'https://lh3.googleusercontent.com/d/1I4FqYEOsP5gjH3d1gCG90wRmbkj4oYv1';

const EXP_PARA_SUBIR = [500, 1000, 2000, 3500, 5000, 7000, 9000, 12000, 16000];
const ACUMULADO_HASTA_NIVEL = [0, 500, 1500, 3500, 7000, 12000, 19000, 28000, 40000, 56000];
const AFINIDAD_MAX = 56000;

const COLOR_MAP = {
  'rojo': '#ef4444',
  'azul': '#3b82f6',
  'amarillo': '#eab308',
  'verde': '#22c55e',
  'morado': '#a855f7',
  'cian': '#06b6d4',
  'rosa': '#ec4899',
  'naranja': '#f97316',
  'gris': '#94a3b8',
  'turquesa': '#14b8a6',
  'blanco': '#f8fafc',
  'dorado': '#fbbf24'
};

const translations = {
  es: {
    tabInicio: "Inicio",
    tabPersonajes: "General",
    tabCalcular: "Calcular Afinidad",
    tabReporteV2: "Reporte",
    tabSimulador: "Simulador",
    tabNews: "Noticias",
    tabAbout: "Acerca de",
    headerPersonajesTitle: "GENERAL",
    headerPersonajesDesc: "Consulta los regalos favoritos de cada personaje para planificar tus recursos. Los cálculos de esta pestaña están considerados para llevar la afinidad de nivel 1 al nivel 10.",
    headerCalcularTitle: "CALCULAR AFINIDAD",
    headerCalcularDesc: "Calcula cuántos regalos, nubes y citas te tomará de acuerdo a tu nivel actual de afinidad ingresada.",
    headerSimuladorTitle: "SIMULADOR",
    headerSimuladorDesc: "Simula la progresión de nivel de cualquier personaje de manera dinámica ajustando la cantidad de regalos a tu criterio. Puedes hacerlo de 1 al 10 o ingresando tu afinidad actual en la parte inferior.",
    headerNewsTitle: "NOTICIAS Y REGISTRO DE CAMBIOS",
    headerNewsDesc: "Registro histórico de actualizaciones, parches y mejoras aplicadas a la calculadora.",
    headerAboutTitle: "ACERCA DE LA HERRAMIENTA",
    headerAboutDesc: "Información general y descargo de responsabilidad.",
    seleccionarEsper: "Seleccionar Esper",
    subtituloInicio: "Usa la rueda del ratón o arrastra para explorar",
    bonoAfinidad: "Bono de afinidad nivel 10",
    bonoObsesion: "Bono de obsesión nivel 10",
    outfit: "Outfit",
    noOutfit: "No cuenta con traje de afinidad",
    itemLabel: "Item",
    affinityLabel: "Afinidad",
    icono: "[ Icono ]",
    avatar: "[ Avatar ]",
    necesita: "Afinidad faltante para nivel 10",
    necesitaObsesion: "Obsesión faltante para nivel 10",
    ingreseAfinidad: "Ingrese su afinidad actual",
    ingreseObsesion: "Ingrese su obsesión actual",
    nivel: "Nivel",
    cantRegalos: "Regalos necesarios",
    diasFaltantes: "Días faltantes",
    precioUnidad: "Precio por unidad",
    costoTotalFons: "Costo total de Fons",
    nubesUsar: "Nubes a usar",
    elymsUsar: "Regalos de Elyms",
    cita: "¿Cita?",
    contarCita: "¿Incluir cita diaria?",
    contarDuelo: "¿Contar duelo?",
    usarNube: "¿Incluir nube?",
    usarElyms: "¿Usar pasiva de Elyms?",
    elymsTooltip: "El regalo pasivo de Elyms otorga un máximo de 100 de afinidad a cualquier personaje (200 si es para ella misma).",
    sinCitaMsg: "Este personaje no cuenta con sistema de citas",
    reporteTitulo: "Reporte de Recursos Guardados",
    limpiarReporte: "Limpiar",
    exportarPng: "Descargar",
    costoTotalLv10: "COSTO TOTAL A NIVEL 10",
    bondLevelText: "NIVEL DE AFINIDAD",
    obsessionLevelText: "NIVEL DE OBSESIÓN",
    giftsAmountText: "Regalos faltantes:",
    datesUsedText: "Cita restantes:",
    cloudsUsedText: "Nubes faltantes:",
    elymsUsedText: "Elyms faltantes:",
    daysRemainingText: "Días restantes:",
    regalosSinCondicion: "Regalos ilimitados",
    cartaEscritaMano: "Carta escrita a mano",
    boletoCineFloe: "Boleto del cine Floe",
    enviarACalcular: "Enviar datos",
    resetearSim: "Resetear",
    tablaProgresion: "TABLA DE PROGRESIÓN DE NIVEL",
    afinidadAcumulada: "AFINIDAD ACUMULADA",
    afinidadRequerida: "AFINIDAD REQUERIDA",
    defaultAttire: "Atuendo por Defecto",
    bondAttire: "Traje de Afinidad",
    tabla: "ESTADÍSTICAS",
    aplicarRegalos: "Aplicar regalos al perfil",
    filtersBtn: "FILTROS",
    urbanSkill: "Habilidad Urbana",
    favoritosTitle: "Favoritos",
    inventarioTitle: "Inventario",
    affectionLabelText: "Afinidad",
    affinityLabelUpper: "AFINIDAD",
    levelLabelShort: "NIVEL",
    affinityLabelShort: "AFINIDAD",
    obsessionLabel: "Obsesión",
    obsessionLabelUpper: "OBSESIÓN",
    newsTitle: "Noticias",
    newsDesc: "Cualquier novedad, registro de cambios o actualización se publicará por aquí.",
    aboutTitle: "Acerca de",
    aboutDesc: "Información sobre la herramienta y descargo de responsabilidad.",
    aboutWhatIsIt: "¿Qué es esto?",
    aboutDescText: "Esta es una web de utilidad independiente y de código abierto creada por un fan para simular la progresión de afinidad y cálculos de recursos de los personajes.",
    aboutDisclaimer: "Aviso: Este proyecto es creado por fans y no está afiliado con Neverness to Everness, Hotta Studio o Perfect World Games. Todo el arte y los recursos visuales pertenecen a sus respectivos dueños.",
    reporteV2Title: "Reporte de Recursos",
    reporteV2Desc: "Resumen detallado de progreso y recursos necesarios, optimizado para exportación.",
    v2ProgresoActual: "Progreso Actual",
    v2Plazos: "2: Plazos",
    v2FechaReporte: "Fecha de Reporte",
    v2FechaEstimada: "Fecha Estimada Lv.10",
    v2DiasLabel: "Días",
    v2DesgloseRecursos: "3: Desglose de Recursos",
    v2FonsLabel: "Fons",
    v2FluffyCotton: "Nubes",
    v2DatesLabel: "Días de Citas",
    v2ElymsGifts: "Regalos de Elyms",
    v2DiasSuffix: "días",
    v2EmptyMsg: "Aún no hay elementos guardados en el Reporte V2. Haz clic en el botón '+' en cualquier tarjeta de cálculo.",
    v2Disclaimer: "Nota: Los cálculos están basados en 3 regalos por día por personaje.",
    v2DownloadSingleTitle: "Descargar este reporte en PNG",
    optReporteV1: "Reporte V1",
    optReporteV2: "Reporte V2",
    badgeNew: "NUEVO",
    brandSubtitle: "Calculadora de Afinidad",
  },
  en: {
    tabInicio: "Home",
    tabPersonajes: "General",
    tabCalcular: "Affinity Calculator",
    tabReporteV2: "Report",
    tabSimulador: "Simulator",
    tabNews: "News",
    tabAbout: "About",
    headerPersonajesTitle: "GENERAL",
    headerPersonajesDesc: "Browse favorite gifts for each character to plan your resources. Calculations in this tab are designed to take affection from level 1 to level 10.",
    headerCalcularTitle: "AFFINITY CALCULATOR",
    headerCalcularDesc: "Calculate how many gifts, fluffy cottons, and dates it will take based on your current affection level.",
    headerSimuladorTitle: "SIMULATOR",
    headerSimuladorDesc: "Simulate level progression dynamically by adjusting gift amounts to your liking, taking your current level and affection into account.",
    headerNewsTitle: "NEWS & CHANGELOG",
    headerNewsDesc: "Historical updates, patches, and feature improvements applied to the calculator.",
    headerAboutTitle: "ABOUT THIS TOOL",
    headerAboutDesc: "General information and disclaimer.",
    seleccionarEsper: "Select Esper",
    subtituloInicio: "Use mouse wheel or drag to explore",
    bonoAfinidad: "Level 10 Affection Bonus",
    bonoObsesion: "Level 10 Obsession Bonus",
    outfit: "Outfit",
    noOutfit: "No affection outfit available",
    itemLabel: "Item",
    affinityLabel: "Affection",
    icono: "[ Icon ]",
    avatar: "[ Avatar ]",
    necesita: "Affection required to level 10",
    necesitaObsesion: "Obsession required to level 10",
    ingreseAfinidad: "Enter current affection",
    ingreseObsesion: "Enter current obsession",
    nivel: "Level",
    cantRegalos: "Gifts required",
    diasFaltantes: "Days to go",
    precioUnidad: "Cost",
    costoTotalFons: "Total Fons cost",
    nubesUsar: "Fluffy Cotton required",
    elymsUsar: "Elyms' Gifts",
    cita: "Date?",
    contarCita: "Date?",
    contarDuelo: "Duel?",
    usarNube: "Fluffy Cotton?",
    usarElyms: "Use Elyms' passive?",
    elymsTooltip: "Elyms' passive gift grants up to 100 affection (200 if given to herself).",
    sinCitaMsg: "This character cannot be dated",
    reporteTitulo: "Saved Resources Report",
    limpiarReporte: "Clear all",
    exportarPng: "Download",
    costoTotalLv10: "TOTAL COST TO LV.10",
    bondLevelText: "BOND LEVEL",
    obsessionLevelText: "OBSESSION LEVEL",
    giftsAmountText: "Gifts required:",
    datesUsedText: "Dates required:",
    cloudsUsedText: "Fluffy Cotton req.:",
    elymsUsedText: "Elyms' Gifts req.:",
    daysRemainingText: "Days to go:",
    regalosSinCondicion: "Unlimited Gifts",
    cartaEscritaMano: "A Handwritten Letter",
    boletoCineFloe: "Floe Cinema Ticket",
    enviarACalcular: "Send data",
    resetearSim: "Reset",
    tablaProgresion: "LEVEL PROGRESSION TABLE",
    afinidadAcumulada: "ACCUMULATED AFFECTION",
    afinidadRequerida: "ACCUMULATED AFFECTION",
    defaultAttire: "Default Attire",
    bondAttire: "Bond Attire",
    tabla: "STATISTICS",
    aplicarRegalos: "Apply gifts to profile",
    filtersBtn: "FILTERS",
    urbanSkill: "Life Skills",
    favoritosTitle: "Favorites",
    inventarioTitle: "Inventory",
    affectionLabelText: "Affection",
    affinityLabelUpper: "AFFECTION",
    levelLabelShort: "LEVEL",
    affinityLabelShort: "AFFECTION",
    obsessionLabel: "Obsession",
    obsessionLabelUpper: "OBSESSION",
    newsTitle: "News",
    newsDesc: "Any news, changelogs, or updates will be posted here.",
    aboutTitle: "About",
    aboutDesc: "Information about the tool and disclaimer.",
    aboutWhatIsIt: "What is this?",
    aboutDescText: "This is an independent, open-source utility website created by a fan to simulate affinity progression and resource calculations for characters.",
    aboutDisclaimer: "Disclaimer: This project is fan-made and is not affiliated with Neverness to Everness, Hotta Studio, or Perfect World Games. All art and visual assets belong to their respective owners.",
    reporteV2Title: "Resources Report",
    reporteV2Desc: "Detailed summary of progress and required resources, optimized for export.",
    v2ProgresoActual: "Current Progress",
    v2Plazos: "2: Timeline",
    v2FechaReporte: "Report Date",
    v2FechaEstimada: "Estimated Lv.10 Date",
    v2DiasLabel: "Days",
    v2DesgloseRecursos: "3: Resource Breakdown",
    v2FonsLabel: "Fons",
    v2FluffyCotton: "Fluffy Cotton",
    v2DatesLabel: "Dates",
    v2ElymsGifts: "Elyms' Gifts",
    v2DiasSuffix: "days",
    v2EmptyMsg: "No items saved in Report V2 yet. Click the '+' button on any calculation card.",
    v2Disclaimer: "Note: Calculations are based on 3 gifts per day per character.",
    v2DownloadSingleTitle: "Download this report as PNG",
    optReporteV1: "Report V1",
    optReporteV2: "Report V2",
    badgeNew: "NEW",
    brandSubtitle: "Affection Calculator",
  }
};

const savedLang = localStorage.getItem('lang');
let currentLang = (savedLang === 'en' || savedLang === 'es') ? savedLang : 'es';

function getGiftSlotClass(bgUrl, fallbackType = 'gold') {
  const cleanBg = String(bgUrl || '').trim();
  if (cleanBg === BG_SPECIAL_ITEMS_URL) return 'bg-purple';
  if (cleanBg === BG_CARTA_URL) return 'bg-gold';
  return fallbackType === 'purple' ? 'bg-purple' : 'bg-gold';
}

function getLocalDateParts(dateObj = new Date()) {
  return {
    year: dateObj.getFullYear(),
    month: dateObj.getMonth() + 1,
    day: dateObj.getDate()
  };
}

function formatLocalDateString(parts, lang = 'es') {
  if (!parts || !parts.year || !parts.month || !parts.day) return '';
  const dd = String(parts.day).padStart(2, '0');
  const mm = String(parts.month).padStart(2, '0');
  const yyyy = String(parts.year);
  const formatted = lang === 'en' ? `${mm}/${dd}/${yyyy}` : `${dd}/${mm}/${yyyy}`;
  return formatted.replace(/\s+/g, '');
}

function addLocalDays(parts, daysToAdd) {
  const safeDays = Math.max(0, Math.floor(Number(daysToAdd) || 0));
  const localTarget = new Date(parts.year, parts.month - 1, parts.day + safeDays);
  return {
    year: localTarget.getFullYear(),
    month: localTarget.getMonth() + 1,
    day: localTarget.getDate()
  };
}

function getV2ProgressStatusClass(pct) {
  if (pct <= 33) return 'status-red';
  if (pct <= 66) return 'status-orange';
  return 'status-green';
}

function getDirectImageUrl(url) {
  if (!url) return '';
  if (url.includes('drive.google.com')) {
    let match = url.match(/\/d\/([a-zA-Z0-9_-]+)/);
    if (match && match[1]) {
      return 'https://lh3.googleusercontent.com/d/' + match[1];
    }
  }
  return url;
}

function openModal(imgUrl) {
  if (!imgUrl) return;
  const modalImg = document.getElementById('modal-img');
  const modal = document.getElementById('image-modal');
  if (modalImg) modalImg.src = imgUrl;
  if (modal) modal.style.display = 'flex';
}

function closeModal() {
  const modal = document.getElementById('image-modal');
  if (modal) modal.style.display = 'none';
}

function toggleCardCheckbox(checkboxId, event) {
  if (event) event.stopPropagation();
  const checkbox = document.getElementById(checkboxId);
  if (checkbox && !checkbox.disabled) {
    checkbox.checked = !checkbox.checked;
    checkbox.dispatchEvent(new Event('change'));
  }
}

function toggleFilterMenu(tabNum, event) {
  if (event) event.stopPropagation();

  const wrapper = document.getElementById(`filter-wrapper-tab${tabNum}`);
  const menu = document.getElementById(`filter-menu-tab${tabNum}`);
  const btn = document.getElementById(`filter-btn-tab${tabNum}`);
  if (!wrapper || !menu || !btn) return;

  const isOpen = wrapper.classList.contains('open');
  closeAllFilterMenus();
  closeAllSaveReportMenus();

  if (!isOpen) {
    wrapper.classList.add('open');
    menu.classList.add('open');
    btn.classList.add('open');
  }
}

function closeAllFilterMenus() {
  document.querySelectorAll('.filter-popover-wrapper.open').forEach(w => w.classList.remove('open'));
  document.querySelectorAll('.filter-popover-menu.open').forEach(m => m.classList.remove('open'));
  document.querySelectorAll('.filter-trigger-btn.open').forEach(b => b.classList.remove('open'));
}

function toggleSaveReportMenu(cardIdx, event) {
  if (event) event.stopPropagation();

  const menu = document.getElementById(`save-menu-${cardIdx}`);
  if (!menu) return;

  const isOpen = menu.classList.contains('open');
  closeAllSaveReportMenus();
  closeAllFilterMenus();

  if (!isOpen) {
    menu.classList.add('open');
  }
}

function closeAllSaveReportMenus() {
  document.querySelectorAll('.save-report-popover.open').forEach(m => m.classList.remove('open'));
}

function seleccionarTipoReporte(cardIdx, tipo, event) {
  if (event) event.stopPropagation();
  closeAllSaveReportMenus();
  guardarEnReporte(cardIdx, event, tipo);
}

function onFilterElymsChange(tabNum) {
  const chk = document.getElementById(`filter-elyms-tab${tabNum}`);
  elymsPassiveState[tabNum] = !!(chk && chk.checked);
  localStorage.setItem('elymsPassiveState', JSON.stringify(elymsPassiveState));

  if (!elymsPassiveState[tabNum]) {
    [1, 2, 3].forEach(idx => {
      const cardElyms = document.getElementById(`p${tabNum}-elyms${idx}`);
      if (cardElyms) cardElyms.checked = false;
    });
    if (tabNum === 2 && typeof guardarEstadoTab2Actual === 'function') {
      guardarEstadoTab2Actual();
    }
  }

  updateZeroSkillUI(tabNum);

  if (tabNum === 1 && typeof recalculateTab1 === 'function') recalculateTab1();
  if (tabNum === 2 && typeof recalculateTab2 === 'function') recalculateTab2();
  if (tabNum === 3 && typeof simRecalcular === 'function') simRecalcular();
}

function toggleFilterElyms(tabNum, event) {
  if (event && event.target && event.target.tagName === 'INPUT') return;
  const chk = document.getElementById(`filter-elyms-tab${tabNum}`);
  if (!chk) return;
  chk.checked = !chk.checked;
  onFilterElymsChange(tabNum);
}

function renderZeroSkillComponents() {
  [1, 2, 3].forEach(tabNum => {
    updateZeroSkillUI(tabNum);
  });
}

function setZeroSkillLevel(tabNum, level) {
  if (zeroSkillState[tabNum] === level) {
    zeroSkillState[tabNum] = 0;
  } else {
    zeroSkillState[tabNum] = level;
  }
  localStorage.setItem('zeroSkillState', JSON.stringify(zeroSkillState));
  updateZeroSkillUI(tabNum);

  if (tabNum === 1 && typeof recalculateTab1 === 'function') recalculateTab1();
  if (tabNum === 2 && typeof recalculateTab2 === 'function') recalculateTab2();
  if (tabNum === 3 && typeof simRecalcular === 'function') simRecalcular();
}

function toggleZeroSkillTab(tabNum) {
  if (zeroSkillState[tabNum] > 0) {
    zeroSkillState[tabNum] = 0;
  } else {
    zeroSkillState[tabNum] = 1;
  }
  localStorage.setItem('zeroSkillState', JSON.stringify(zeroSkillState));
  updateZeroSkillUI(tabNum);

  if (tabNum === 1 && typeof recalculateTab1 === 'function') recalculateTab1();
  if (tabNum === 2 && typeof recalculateTab2 === 'function') recalculateTab2();
  if (tabNum === 3 && typeof simRecalcular === 'function') simRecalcular();
}

function updateZeroSkillUI(tabNum) {
  const container = document.getElementById(`zero-skill-tab${tabNum}`);
  const currentLvl = zeroSkillState[tabNum] || 0;
  const elymsEnabled = !!elymsPassiveState[tabNum];

  if (container) {
    const labelBtn = container.querySelector('.zero-label-btn');
    const numBtns = container.querySelectorAll('.zero-num-btn');

    if (currentLvl > 0) {
      container.classList.add('active-skill');
      if (labelBtn) labelBtn.classList.add('active');
    } else {
      container.classList.remove('active-skill');
      if (labelBtn) labelBtn.classList.remove('active');
    }

    numBtns.forEach((btn, idx) => {
      const btnLvl = idx + 1;
      if (btnLvl === currentLvl) {
        btn.classList.add('active');
      } else {
        btn.classList.remove('active');
      }
    });
  }

  const elymsChk = document.getElementById(`filter-elyms-tab${tabNum}`);
  if (elymsChk) elymsChk.checked = elymsEnabled;

  const dot = document.getElementById(`filter-dot-tab${tabNum}`);
  if (dot) {
    dot.style.display = (currentLvl > 0 || elymsEnabled) ? 'inline-block' : 'none';
  }
}

function getZeroBuffValue(zeroLevel, bondLevel, baseValue) {
  if (zeroLevel <= 0 || bondLevel <= 0) return baseValue;

  const maxBondThresholds = { 1: 4, 2: 5, 3: 6, 4: 7, 5: 8 };
  const maxAllowedBond = maxBondThresholds[zeroLevel] || 0;

  if (bondLevel <= maxAllowedBond) {
    return Math.round(baseValue * 1.05);
  }
  return baseValue;
}

function calcularNivelYRestante(puntosTotales) {
  let nivelActual = 1;
  let expRestante = puntosTotales;

  while (nivelActual < 10 && expRestante >= EXP_PARA_SUBIR[nivelActual - 1]) {
    expRestante -= EXP_PARA_SUBIR[nivelActual - 1];
    nivelActual++;
  }

  const reqSiguiente = nivelActual < 10 ? EXP_PARA_SUBIR[nivelActual - 1] : 0;

  return {
    nivel: nivelActual,
    sobra: expRestante,
    reqNivel: reqSiguiente
  };
}

function calcularRequisitosAfinidad(baseAfi, costUnit, usaNube, cuentaCita, tieneCita, umbralCita, zeroLevel, afiInicial = 0, usaElyms = false, charName = '') {
  const maxBondZeroThresholds = { 1: 4, 2: 5, 3: 6, 4: 7, 5: 8 };
  const maxBondZeroLevel = zeroLevel > 0 ? (maxBondZeroThresholds[zeroLevel] || 0) : 0;
  const afnZeroBufeada = maxBondZeroLevel > 0 ? (ACUMULADO_HASTA_NIVEL[maxBondZeroLevel] || 0) : 0;

  let afnTramo1Meta = 0;
  if (tieneCita && umbralCita >= 1 && umbralCita <= 10) {
    afnTramo1Meta = ACUMULADO_HASTA_NIVEL[umbralCita - 1] || 0;
  }

  const isElymsChar = charName && charName.toLowerCase().includes('elyms');
  const baseElymsAfi = isElymsChar ? 200 : 100;
  const afiBufeadaUnit = Math.round(baseAfi * 1.05);

  if (usaElyms) {
    let afiActualSim = afiInicial;
    let diasSim = 0;
    let regalosSim = 0;
    let nubesSim = 0;
    let elymsSim = 0;

    let afnTramoCita = (tieneCita && cuentaCita && umbralCita >= 1 && umbralCita <= 10) ? (ACUMULADO_HASTA_NIVEL[umbralCita - 1] || 0) : 0;

    while (afiActualSim < AFINIDAD_MAX && diasSim < 1000) {
      diasSim++;
      const estaEnBuff = zeroLevel > 0 && afnZeroBufeada > 0 && afiActualSim < afnZeroBufeada;

      if (afiActualSim < AFINIDAD_MAX) {
        const valElyms = estaEnBuff ? Math.round(baseElymsAfi * 1.05) : baseElymsAfi;
        afiActualSim += valElyms;
        elymsSim++;
      }

      if (usaNube && afiActualSim < AFINIDAD_MAX) {
        const valNube = estaEnBuff ? 420 : 400;
        afiActualSim += valNube;
        nubesSim++;
      }

      const cuposRestantes = 3 - 1 - (usaNube ? 1 : 0);
      for (let r = 0; r < cuposRestantes; r++) {
        if (afiActualSim < AFINIDAD_MAX) {
          const valRegalo = estaEnBuff ? afiBufeadaUnit : baseAfi;
          afiActualSim += valRegalo;
          regalosSim++;
        }
      }

      if (tieneCita && cuentaCita && afiActualSim < AFINIDAD_MAX && afiActualSim >= afnTramoCita) {
        afiActualSim += 200;
      }
    }

    return {
      diasReq: diasSim,
      cantRegalos: regalosSim,
      costoTotal: regalosSim * costUnit,
      nubesTotalesUsadas: nubesSim,
      elymsTotalesUsados: elymsSim
    };
  }

  let diasReq = 0;
  let cantRegalos = 0;

  if (!tieneCita || !cuentaCita) {
    const regalosPorDia = usaNube ? 2 : 3;
    const valorNubeBase = 400;
    const valorNubeBufeada = 420;

    let afiActualSim = afiInicial;
    let diasSim = 0;
    let regalosSim = 0;

    while (afiActualSim < AFINIDAD_MAX && diasSim < 1000) {
      diasSim++;
      const estaEnBuffSim = zeroLevel > 0 && afnZeroBufeada > 0 && afiActualSim < afnZeroBufeada;
      const currentAfiRegalo = estaEnBuffSim ? afiBufeadaUnit : baseAfi;
      const currentNubeVal = usaNube ? (estaEnBuffSim ? valorNubeBufeada : valorNubeBase) : 0;

      for (let r = 0; r < regalosPorDia; r++) {
        if (afiActualSim < AFINIDAD_MAX) {
          afiActualSim += currentAfiRegalo;
          regalosSim++;
        }
      }
      if (usaNube && afiActualSim < AFINIDAD_MAX) {
        afiActualSim += currentNubeVal;
      }
    }
    diasReq = diasSim;
    cantRegalos = regalosSim;
  } else {
    let afnFaltanteTramo1 = Math.max(0, afnTramo1Meta - afiInicial);
    let afiAcumuladaDespuesTramo1 = Math.max(afnTramo1Meta, afiInicial);
    let afnFaltanteTramo2 = Math.max(0, AFINIDAD_MAX - afiAcumuladaDespuesTramo1);

    let afiBaseT1 = getZeroBuffValue(zeroLevel, Math.min(10, Math.max(1, umbralCita - 1)), baseAfi);
    let valorNubeT1 = (zeroLevel > 0 && umbralCita <= (maxBondZeroLevel + 1)) ? 420 : 400;
    let afiRegalosDiaT1 = usaNube ? (afiBaseT1 * 2 + valorNubeT1) : (afiBaseT1 * 3);
    let diasT1 = afiRegalosDiaT1 > 0 ? Math.ceil(afnFaltanteTramo1 / afiRegalosDiaT1) : 0;

    let afiBaseT2 = getZeroBuffValue(zeroLevel, 10, baseAfi);
    let valorNubeT2 = 400;
    let afiRegalosDiaT2 = usaNube ? (afiBaseT2 * 2 + valorNubeT2) : (afiBaseT2 * 3);
    let afiCitaDia = 200;
    let afiTotalDiaT2 = afiRegalosDiaT2 + afiCitaDia;

    let diasT2 = 0;
    if (afnFaltanteTramo2 > 0) {
      diasT2 = afiTotalDiaT2 > 0 ? Math.ceil(afnFaltanteTramo2 / afiTotalDiaT2) : 0;
    }

    diasReq = diasT1 + diasT2;

    let afiTotalGeneradaSinRegalos = (usaNube ? diasReq * 400 : 0) + (diasT2 * 200);
    let afiNecesitadaEnRegalos = Math.max(0, (AFINIDAD_MAX - afiInicial) - afiTotalGeneradaSinRegalos);

    if (zeroLevel > 0 && afnZeroBufeada > 0) {
      let afiTargetBuff = Math.min(afiNecesitadaEnRegalos, Math.max(0, afnZeroBufeada - afiInicial));
      let regalosT1Buff = afiBufeadaUnit > 0 ? Math.ceil(afiTargetBuff / afiBufeadaUnit) : 0;
      let afiCubiertaT1 = regalosT1Buff * afiBufeadaUnit;

      let afiRestanteNorm = Math.max(0, afiNecesitadaEnRegalos - afiCubiertaT1);
      let regalosT2Norm = baseAfi > 0 ? Math.ceil(afiRestanteNorm / baseAfi) : 0;

      cantRegalos = regalosT1Buff + regalosT2Norm;
    } else {
      cantRegalos = baseAfi > 0 ? Math.ceil(afiNecesitadaEnRegalos / baseAfi) : 0;
    }
  }

  const costoTotal = cantRegalos * costUnit;
  const nubesTotalesUsadas = usaNube ? diasReq : 0;

  return { diasReq, cantRegalos, costoTotal, nubesTotalesUsadas, elymsTotalesUsados: 0 };
}