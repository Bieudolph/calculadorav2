function cambiarPersonajeConFlechaTab2(direccion) {
  const sel2 = document.getElementById('select-chara-2');
  if (!sel2 || sel2.options.length === 0) return;

  let nuevoIndex = sel2.selectedIndex + direccion;
  if (nuevoIndex < 0) nuevoIndex = sel2.options.length - 1;
  else if (nuevoIndex >= sel2.options.length) nuevoIndex = 0;

  sel2.selectedIndex = nuevoIndex;
  onCharacterChangeTab2(sel2.options[nuevoIndex].value);
}

function actualizarTerminologiaZankouUI(nombreChara) {
  const isZankou = nombreChara && nombreChara.toLowerCase().includes('zankou');
  const t = translations[currentLang];

  const labelAfiInput = document.getElementById('p2-afiactual-label');
  if (labelAfiInput) {
    labelAfiInput.innerText = isZankou ? t.ingreseObsesion : t.ingreseAfinidad;
  }

  const labelNecesita = document.getElementById('p2-necesita-label');
  if (labelNecesita) {
    labelNecesita.innerText = isZankou ? t.necesitaObsesion : t.necesita;
  }
}

function onCharacterChangeTab2(name) {
  selectedCharaTab2 = charactersData.find(c => c.chara === name);
  if (!selectedCharaTab2) return;

  lastSelectedTab2 = name;
  localStorage.setItem('lastSelectedTab2', name);

  const sel2 = document.getElementById('select-chara-2');
  const afiactual = document.getElementById('p2-afiactual');
  const nivel = document.getElementById('p2-nivel');
  const cartasQty = document.getElementById('p2-cartas-qty');
  const boletosQty = document.getElementById('p2-boletos-qty');

  if (sel2) sel2.value = name;

  let savedData = tab2UserState[name];
  if (!savedData) {
    savedData = {
      nivel: '1',
      afiactual: '0',
      cartasQty: '0',
      boletosQty: '0',
      nube1: false,
      nube2: false,
      nube3: false,
      cita1: false,
      cita2: false,
      cita3: false,
      elyms1: false,
      elyms2: false,
      elyms3: false
    };
  }

  if (nivel) nivel.value = savedData.nivel;
  if (afiactual) afiactual.value = savedData.afiactual;
  if (cartasQty) cartasQty.value = savedData.cartasQty;
  if (boletosQty) boletosQty.value = savedData.boletosQty;

  [1, 2, 3].forEach(idx => {
    const nubeElem = document.getElementById(`p2-nube${idx}`);
    const citaElem = document.getElementById(`p2-cita${idx}`);
    const elymsElem = document.getElementById(`p2-elyms${idx}`);
    if (nubeElem) nubeElem.checked = !!savedData[`nube${idx}`];
    if (citaElem) citaElem.checked = !!savedData[`cita${idx}`];
    if (elymsElem) elymsElem.checked = elymsPassiveState[2] ? !!savedData[`elyms${idx}`] : false;
  });
  lastUserSelectedLevelTab2 = Number(savedData.nivel) || 1;

  const isEn = currentLang === 'en';
  const item1Name = document.getElementById('p2-item1-name');
  const item2Name = document.getElementById('p2-item2-name');
  const item3Name = document.getElementById('p2-item3-name');

  if (item1Name) item1Name.innerText = isEn ? (selectedCharaTab2.itemname1en || selectedCharaTab2.itemname1) : selectedCharaTab2.itemname1;
  if (item2Name) item2Name.innerText = isEn ? (selectedCharaTab2.itemname2en || selectedCharaTab2.itemname2) : selectedCharaTab2.itemname2;
  if (item3Name) item3Name.innerText = isEn ? (selectedCharaTab2.itemname3en || selectedCharaTab2.itemname3) : selectedCharaTab2.itemname3;

  const iconAfiUrl = getDirectImageUrl(selectedCharaTab2.bond_img_short || selectedCharaTab2.pj_base_short || selectedCharaTab2.icon_afi);
  const avatarContainer2 = document.getElementById('p2-avatar-container');
  if (avatarContainer2) {
    if (iconAfiUrl) {
      avatarContainer2.innerHTML = `<img src="${iconAfiUrl}" alt="Avatar" onclick="openModal('${iconAfiUrl}')">`;
    } else {
      avatarContainer2.innerHTML = `<span style="font-size:12px;">${translations[currentLang].avatar}</span>`;
    }
  }

  [1, 2, 3].forEach(idx => {
    const itemImgUrl = getDirectImageUrl(selectedCharaTab2['itemimg_' + idx]);
    const itemBgUrl = getDirectImageUrl(selectedCharaTab2['itemgiftbg' + idx]);
    const slotClass = getGiftSlotClass(itemBgUrl, 'gold');
    const itemContainer2 = document.getElementById(`p2-itemimg-${idx}-container`);
    if (itemContainer2) {
      if (itemImgUrl) {
        itemContainer2.innerHTML = `
          <div class="gift-slot ${slotClass}">
            ${itemBgUrl ? `<img src="${itemBgUrl}" class="gift-bg-img" alt="Fondo">` : ''}
            <img src="${itemImgUrl}" class="gift-item-img" alt="Item" onclick="openModal('${itemImgUrl}')">
          </div>
        `;
      } else {
        itemContainer2.innerHTML = `<span>${translations[currentLang].icono}</span>`;
      }
    }
  });

  validarRestriccionCitaTab2();
  actualizarTerminologiaZankouUI(name);
  recalculateTab2();
}

function guardarEstadoTab2Actual() {
  if (!selectedCharaTab2) return;
  const name = selectedCharaTab2.chara;
  const nivel = document.getElementById('p2-nivel')?.value || '1';
  const afiactual = document.getElementById('p2-afiactual')?.value || '0';
  const cartasQty = document.getElementById('p2-cartas-qty')?.value || '0';
  const boletosQty = document.getElementById('p2-boletos-qty')?.value || '0';

  let stateObj = {
    nivel,
    afiactual,
    cartasQty,
    boletosQty,
    nube1: document.getElementById('p2-nube1')?.checked || false,
    nube2: document.getElementById('p2-nube2')?.checked || false,
    nube3: document.getElementById('p2-nube3')?.checked || false,
    cita1: document.getElementById('p2-cita1')?.checked || false,
    cita2: document.getElementById('p2-cita2')?.checked || false,
    cita3: document.getElementById('p2-cita3')?.checked || false,
    elyms1: elymsPassiveState[2] ? (document.getElementById('p2-elyms1')?.checked || false) : false,
    elyms2: elymsPassiveState[2] ? (document.getElementById('p2-elyms2')?.checked || false) : false,
    elyms3: elymsPassiveState[2] ? (document.getElementById('p2-elyms3')?.checked || false) : false,
  };

  tab2UserState[name] = stateObj;
  localStorage.setItem('tab2UserState', JSON.stringify(tab2UserState));
}

function resetPerfilTab2() {
  const nivelSelect = document.getElementById('p2-nivel');
  const afiActualInput = document.getElementById('p2-afiactual');
  if (nivelSelect) nivelSelect.value = '1';
  if (afiActualInput) afiActualInput.value = '0';
  guardarEstadoTab2Actual();
  recalculateTab2();
}

function reiniciarRegalosTab2() {
  const cartasInput = document.getElementById('p2-cartas-qty');
  const boletosInput = document.getElementById('p2-boletos-qty');
  if (cartasInput) cartasInput.value = '0';
  if (boletosInput) boletosInput.value = '0';
  guardarEstadoTab2Actual();
  recalculateTab2();
}

function aplicarRegalosTab2() {
  if (!selectedCharaTab2) return;

  const nivelSelect = document.getElementById('p2-nivel');
  const afiActualInput = document.getElementById('p2-afiactual');
  const cartasInput = document.getElementById('p2-cartas-qty');
  const boletosInput = document.getElementById('p2-boletos-qty');

  if (!nivelSelect || !afiActualInput || !cartasInput || !boletosInput) return;

  const nivelSel = Number(nivelSelect.value) || 1;
  const rawAfiInput = afiActualInput.value.replace(/,/g, '');
  const afiIngresada = Number(rawAfiInput) || 0;

  const cartasQty = Number(cartasInput.value) || 0;
  const boletosQty = Number(boletosInput.value) || 0;

  const zeroLvlTab2 = zeroSkillState[2];
  const valorCartaBuff = getZeroBuffValue(zeroLvlTab2, nivelSel, 2000);
  const valorBoletoBuff = getZeroBuffValue(zeroLvlTab2, nivelSel, 400);

  const afiExtraRegalos = (cartasQty * valorCartaBuff) + (boletosQty * valorBoletoBuff);

  const afiBaseNivel = ACUMULADO_HASTA_NIVEL[nivelSel - 1] || 0;
  let afiAcumuladaTotal = afiBaseNivel + afiIngresada + afiExtraRegalos;
  if (afiAcumuladaTotal > AFINIDAD_MAX) afiAcumuladaTotal = AFINIDAD_MAX;

  const nuevoRes = calcularNivelYRestante(afiAcumuladaTotal);

  nivelSelect.value = nuevoRes.nivel;
  afiActualInput.value = nuevoRes.sobra.toLocaleString('en-US');

  cartasInput.value = '0';
  boletosInput.value = '0';

  guardarEstadoTab2Actual();
  recalculateTab2();
}

function validarRestriccionCitaTab2() {
  if (!selectedCharaTab2) return;

  const nivelSelect = document.getElementById('p2-nivel');
  const nivelSel = nivelSelect ? Number(nivelSelect.value) || 1 : 1;
  const rawCita = selectedCharaTab2.nivelCita !== undefined && selectedCharaTab2.nivelCita !== null
    ? String(selectedCharaTab2.nivelCita).trim()
    : "";

  let umbralRequerido = parseInt(rawCita, 10);
  if (isNaN(umbralRequerido)) {
    umbralRequerido = 4;
  }

  [1, 2, 3].forEach(idx => {
    const checkboxCita = document.getElementById(`p2-cita${idx}`);
    if (checkboxCita) {
      if (rawCita.toLowerCase().includes("no") || rawCita === "") {
        checkboxCita.disabled = true;
        checkboxCita.checked = false;
      } else {
        if (nivelSel >= umbralRequerido) {
          checkboxCita.disabled = false;
        } else {
          checkboxCita.disabled = true;
          checkboxCita.checked = false;
        }
      }
    }
  });
}

function onNivelChangeTab2() {
  const nivelSelect = document.getElementById('p2-nivel');
  const rawAfiInput = document.getElementById('p2-afiactual');
  if (!nivelSelect || !rawAfiInput) return;

  const nivel = Number(nivelSelect.value) || 1;

  if (nivel < 10) {
    lastUserSelectedLevelTab2 = nivel;
  }

  const reqSubir = nivel < 10 ? EXP_PARA_SUBIR[nivel - 1] : 0;
  const maxPermitido = reqSubir > 0 ? reqSubir - 1 : 0;

  let actualVal = Number(rawAfiInput.value.replace(/,/g, '')) || 0;
  if (actualVal > maxPermitido && maxPermitido >= 0) {
    actualVal = maxPermitido;
    rawAfiInput.value = actualVal.toLocaleString('en-US');
  }

  guardarEstadoTab2Actual();
  recalculateTab2();
}

function formatAndValidateAffinity(input) {
  if (!input) return;
  let rawValue = input.value.replace(/[^0-9]/g, '');
  if (rawValue === '') {
    input.value = '0';
    guardarEstadoTab2Actual();
    recalculateTab2();
    return;
  }
  let num = parseInt(rawValue, 10);
  const nivelSelect = document.getElementById('p2-nivel');
  const nivel = nivelSelect ? Number(nivelSelect.value) || 1 : 1;

  const reqSubir = nivel < 10 ? EXP_PARA_SUBIR[nivel - 1] : 0;
  const maxPermitido = reqSubir > 0 ? reqSubir - 1 : 0;

  if (num > maxPermitido && maxPermitido >= 0) {
    num = maxPermitido;
  }
  input.value = num.toLocaleString('en-US');
  guardarEstadoTab2Actual();
  recalculateTab2();
}

function onTab2CheckboxChange() {
  guardarEstadoTab2Actual();
  recalculateTab2();
}

function guardarEnReporte(idx, event, tipoReporte = 'both') {
  if (!selectedCharaTab2) return;

  const bgCharaImg = getDirectImageUrl(selectedCharaTab2.pj_base_full || selectedCharaTab2.img_default);
  const promoImgV2 = getDirectImageUrl(
    selectedCharaTab2.reporte_v2_img ||
    selectedCharaTab2.reporte_v2_img2 ||
    selectedCharaTab2.pj_base_full ||
    selectedCharaTab2.img_default
  );
  const avatarImg = getDirectImageUrl(selectedCharaTab2.bond_img_short || selectedCharaTab2.pj_base_short || selectedCharaTab2.icon_afi);

  const nivelSelElem = document.getElementById('p2-nivel');
  const rawAfiElem = document.getElementById('p2-afiactual');
  const cartasElem = document.getElementById('p2-cartas-qty');
  const boletosElem = document.getElementById('p2-boletos-qty');

  const nivelSel = nivelSelElem ? nivelSelElem.value : '1';
  const rawAfiInput = rawAfiElem ? rawAfiElem.value.replace(/,/g, '') : '0';
  const afiIngresada = Number(rawAfiInput) || 0;
  const cartasQty = cartasElem ? Number(cartasElem.value) || 0 : 0;
  const boletosQty = boletosElem ? Number(boletosElem.value) || 0 : 0;

  const zeroLvlTab2 = zeroSkillState[2];
  const valorCartaBuff = getZeroBuffValue(zeroLvlTab2, Number(nivelSel), 2000);
  const valorBoletoBuff = getZeroBuffValue(zeroLvlTab2, Number(nivelSel), 400);
  const afiExtraRegalos = (cartasQty * valorCartaBuff) + (boletosQty * valorBoletoBuff);

  const afiBaseNivel = ACUMULADO_HASTA_NIVEL[Number(nivelSel) - 1] || 0;
  let afiAcumulada = afiBaseNivel + afiIngresada + afiExtraRegalos;
  if (afiAcumulada > AFINIDAD_MAX) afiAcumulada = AFINIDAD_MAX;

  const porcentaje = Math.min(100, Math.max(0, (afiAcumulada / AFINIDAD_MAX) * 100));

  const cantRegalosElem = document.getElementById(`p2-cant${idx}`);
  const diasFaltantesElem = document.getElementById(`p2-dias${idx}`);
  const costoTotalFonsElem = document.getElementById(`p2-costototal${idx}`);
  const nubeElem = document.getElementById(`p2-nube${idx}`);
  const elymsElem = document.getElementById(`p2-elyms${idx}`);
  const citaCheck = document.getElementById(`p2-cita${idx}`);

  const cantRegalos = cantRegalosElem ? cantRegalosElem.innerText : '0';
  const diasFaltantes = diasFaltantesElem ? diasFaltantesElem.innerText : '0';
  const costoTotalFons = costoTotalFonsElem ? costoTotalFonsElem.innerText : '0';

  const baseAfiUnit = Number(selectedCharaTab2['affinity' + idx]) || 0;
  const afiValor = getZeroBuffValue(zeroLvlTab2, Number(nivelSel), baseAfiUnit);

  const usaNube = nubeElem ? nubeElem.checked : false;
  const usaElyms = elymsPassiveState[2] && elymsElem ? elymsElem.checked : false;
  const cuentaCita = citaCheck ? citaCheck.checked : false;

  const itemImgUrl = getDirectImageUrl(selectedCharaTab2['itemimg_' + idx]);
  const itemBgUrl = getDirectImageUrl(selectedCharaTab2['itemgiftbg' + idx]);
  const itemLocation = selectedCharaTab2['itemloc_' + idx] || selectedCharaTab2['item_loc_' + idx] || selectedCharaTab2['tienda_' + idx] || '';

  const nuevoRegistro = {
    id: Date.now() + Math.random(),
    chara: selectedCharaTab2.chara,
    itemIndex: idx,
    nivelSel: nivelSel,
    porcentaje: porcentaje,
    afiAcumuladaTexto: `${afiAcumulada.toLocaleString('en-US')} / ${AFINIDAD_MAX.toLocaleString('en-US')}`,
    avatarImg: avatarImg,
    bgCharaImg: bgCharaImg,
    reporte_v2_img: promoImgV2,
    itemImg: itemImgUrl,
    itemBg: itemBgUrl,
    itemLocation: itemLocation,
    afiValor: afiValor,
    cantRegalos: cantRegalos,
    diasFaltantes: diasFaltantes,
    costoTotalFons: costoTotalFons,
    usaNube: usaNube,
    usaElyms: usaElyms,
    cuentaCita: cuentaCita
  };

  if (tipoReporte === 'v1' || tipoReporte === 'both') {
    reporteGuardado.push(nuevoRegistro);
    localStorage.setItem('reporteGuardado', JSON.stringify(reporteGuardado));
    renderReporte();
  }

  if (tipoReporte === 'v2' || tipoReporte === 'both') {
    const reportDateParts = getLocalDateParts();
    const estimatedDateParts = addLocalDays(reportDateParts, diasFaltantes);

    const nuevoRegistroV2 = {
      ...nuevoRegistro,
      id: Date.now() + Math.random() + 0.1,
      reporte_v2_img: promoImgV2,
      reportDateParts,
      estimatedDateParts,
      diasNum: Number(diasFaltantes) || 0
    };

    reporteV2Guardado.push(nuevoRegistroV2);
    localStorage.setItem('reporteV2Guardado', JSON.stringify(reporteV2Guardado));
    renderReporteV2();
  }

  const triggerBtn = document.querySelector(`#save-menu-${idx}`)?.previousElementSibling;
  if (triggerBtn) {
    const originalText = triggerBtn.innerText;
    triggerBtn.innerText = "✓";
    setTimeout(() => { triggerBtn.innerText = originalText; }, 1200);
  }
}

function eliminarDelReporte(id) {
  reporteGuardado = reporteGuardado.filter(item => item.id !== id);
  localStorage.setItem('reporteGuardado', JSON.stringify(reporteGuardado));
  renderReporte();
}

function limpiarReporte() {
  reporteGuardado = [];
  localStorage.removeItem('reporteGuardado');
  renderReporte();
}

function eliminarDelReporteV2(id) {
  reporteV2Guardado = reporteV2Guardado.filter(item => item.id !== id);
  localStorage.setItem('reporteV2Guardado', JSON.stringify(reporteV2Guardado));
  renderReporteV2();
}

function limpiarReporteV2() {
  reporteV2Guardado = [];
  localStorage.removeItem('reporteV2Guardado');
  renderReporteV2();
}

async function exportReporteV2ToPNG() {
  const exportArea = document.getElementById('reporte-v2-export-area');
  if (!exportArea || reporteV2Guardado.length === 0) {
    alert(currentLang === 'en' ? 'There is no Report V2 to export.' : 'No hay Reporte V2 para exportar.');
    return;
  }

  const actionControls = exportArea.querySelectorAll('.reporte-v2-card-actions, .delete-report-btn, .v2-single-download-btn');
  actionControls.forEach(el => {
    el.dataset.prevDisplay = el.style.display || '';
    el.style.display = 'none';
  });

  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready;
  }

  const bgColor = getComputedStyle(document.body).getPropertyValue('--bg-color').trim() || '#121418';
  const rect = exportArea.getBoundingClientRect();

  html2canvas(exportArea, {
    scale: 2,
    width: Math.round(rect.width),
    windowWidth: document.documentElement.clientWidth,
    backgroundColor: bgColor,
    useCORS: true,
    allowTaint: false,
    foreignObjectRendering: false,
    logging: false
  }).then(canvas => {
    actionControls.forEach(el => {
      el.style.display = el.dataset.prevDisplay || '';
      delete el.dataset.prevDisplay;
    });
    const link = document.createElement('a');
    link.download = 'reporte-v2-afinidad.png';
    link.href = canvas.toDataURL('image/png');
    link.click();
  }).catch(err => {
    console.error("Error al generar la imagen de Reporte V2:", err);
    actionControls.forEach(el => {
      el.style.display = el.dataset.prevDisplay || '';
      delete el.dataset.prevDisplay;
    });
  });
}

async function exportSingleReporteV2ToPNG(itemId, charName = 'reporte', orderNum = 1) {
  const card = document.querySelector(`.reporte-v2-card[data-report-id="${itemId}"]`);
  if (!card) return;

  const actionControls = card.querySelectorAll('.reporte-v2-card-actions, .delete-report-btn, .v2-single-download-btn');
  actionControls.forEach(el => {
    el.dataset.prevDisplay = el.style.display || '';
    el.style.display = 'none';
  });

  const metricFills = card.querySelectorAll('.v2-metric-fill');
  metricFills.forEach(fill => {
    fill.dataset.prevTransition = fill.style.transition || '';
    fill.style.transition = 'none';
  });

  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready;
  }

  const bgColor = getComputedStyle(document.body).getPropertyValue('--bg-color').trim() || '#121418';
  const rect = card.getBoundingClientRect();

  try {
    const canvas = await html2canvas(card, {
      scale: 2,
      width: Math.round(rect.width),
      windowWidth: document.documentElement.clientWidth,
      backgroundColor: bgColor,
      useCORS: true,
      allowTaint: false,
      foreignObjectRendering: false,
      logging: false
    });

    const safeName = String(charName || 'reporte')
      .toLowerCase()
      .replace(/[^a-z0-9-_]+/gi, '-')
      .replace(/^-+|-+$/g, '');

    const link = document.createElement('a');
    link.download = `reporte-v2-${safeName || 'personaje'}-#${orderNum}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  } catch (err) {
    console.error("Error al exportar la tarjeta individual de Reporte V2:", err);
  } finally {
    metricFills.forEach(fill => {
      fill.style.transition = fill.dataset.prevTransition || '';
      delete fill.dataset.prevTransition;
    });
    actionControls.forEach(el => {
      el.style.display = el.dataset.prevDisplay || '';
      delete el.dataset.prevDisplay;
    });
  }
}

function renderReporteV2() {
  const container = document.getElementById('reporte-v2-container');
  if (!container) return;

  const t = translations[currentLang];

  if (reporteV2Guardado.length === 0) {
    container.innerHTML = `
      <div class="reporte-v2-empty">
        ${t.v2EmptyMsg}
      </div>
    `;
    return;
  }

  const html = reporteV2Guardado.map((item, index) => {
    const orderNum = index + 1;
    const isZankou = item.chara && item.chara.toLowerCase().includes('zankou');
    const topMetricLabel = isZankou ? t.obsessionLabel : t.affinityLabel;
    const levelBadgeText = `${t.nivel} ${item.nivelSel}`;
    const pct = item.porcentaje !== undefined ? Math.min(100, Math.max(0, Number(item.porcentaje))) : 0;
    const statusClass = getV2ProgressStatusClass(pct);
    const textoProgreso = item.afiAcumuladaTexto || `0 / 56,000`;
    const currentPointsStr = textoProgreso.split('/')[0]?.trim() || '0';
    const maxPointsStr = textoProgreso.split('/')[1]?.trim() || '56,000';
    const diasNum = item.diasNum !== undefined ? item.diasNum : (Number(item.diasFaltantes) || 0);

    const charaObj = charactersData.find(c => c.chara === item.chara);
    let itemName = item.itemName || '';
    let itemImg = item.itemImg || '';
    let itemBg = item.itemBg || '';
    let itemLocation = item.itemLocation || '';

    if (charaObj && item.itemIndex) {
      const isEn = currentLang === 'en';
      itemName = isEn ? (charaObj['itemname' + item.itemIndex + 'en'] || charaObj['itemname' + item.itemIndex]) : charaObj['itemname' + item.itemIndex];
      if (!itemImg) itemImg = getDirectImageUrl(charaObj['itemimg_' + item.itemIndex]);
      if (!itemBg) itemBg = getDirectImageUrl(charaObj['itemgiftbg' + item.itemIndex]);
      if (!itemLocation) {
        itemLocation = charaObj['itemloc_' + item.itemIndex] || charaObj['item_loc_' + item.itemIndex] || charaObj['tienda_' + item.itemIndex] || '';
      }
    }

    const giftSlotClass = getGiftSlotClass(itemBg, 'gold');

    const promoRaw =
      item.reporte_v2_img ||
      item.reporte_v2_img2 ||
      (charaObj && (charaObj.reporte_v2_img || charaObj.reporte_v2_img2)) ||
      item.bgCharaImg ||
      item.avatarImg ||
      '';
    const renderArtUrl = getDirectImageUrl(promoRaw);
    const avatarSrc = item.avatarImg || renderArtUrl || '';
    const reportDateStr = formatLocalDateString(item.reportDateParts, currentLang);
    const estimatedDateStr = formatLocalDateString(
      item.estimatedDateParts || addLocalDays(item.reportDateParts || getLocalDateParts(), diasNum),
      currentLang
    );

    const conditionalRowsHtml = `
      ${item.usaNube ? `
        <div class="v2-resource-row">
          <div class="v2-resource-left">
            <div class="gift-slot v2-resource-slot bg-purple">
              <img src="${BG_SPECIAL_ITEMS_URL}" class="gift-bg-img" alt="Fondo">
              <img src="${FLUFFY_COTTON_ICON_URL}" class="gift-item-img" alt="${t.v2FluffyCotton}">
            </div>
            <div class="v2-resource-info">
              <span class="v2-resource-name">${t.v2FluffyCotton}</span>
            </div>
          </div>
          <span class="v2-resource-qty">x ${diasNum}</span>
        </div>
      ` : ''}
      ${item.cuentaCita ? `
        <div class="v2-resource-row">
          <div class="v2-resource-left">
            <div class="gift-slot v2-resource-slot bg-purple">
              <img src="${BG_SPECIAL_ITEMS_URL}" class="gift-bg-img" alt="Fondo">
              <img src="${DATE_ICON_URL}" class="gift-item-img" alt="${t.v2DatesLabel}">
            </div>
            <div class="v2-resource-info">
              <span class="v2-resource-name">${t.v2DatesLabel}</span>
            </div>
          </div>
          <span class="v2-resource-qty">x ${diasNum}</span>
        </div>
      ` : ''}
      ${item.usaElyms ? `
        <div class="v2-resource-row">
          <div class="v2-resource-left">
            <div class="gift-slot v2-resource-slot bg-gold">
              <img src="${BG_CARTA_URL}" class="gift-bg-img" alt="Fondo">
              <img src="${ELYMS_GIFT_ICON_URL}" class="gift-item-img" alt="${t.v2ElymsGifts}">
            </div>
            <div class="v2-resource-info">
              <span class="v2-resource-name">${t.v2ElymsGifts}</span>
            </div>
          </div>
          <span class="v2-resource-qty">x ${diasNum}</span>
        </div>
      ` : ''}
    `;

    return `
      <div class="reporte-v2-card ${isZankou ? 'is-zankou' : ''}" data-report-id="${item.id}">
        <span class="v2-order-badge">#${orderNum}</span>

        <div class="reporte-v2-card-actions">
          <button type="button" class="delete-report-btn reporte-v2-delete-btn" onclick="eliminarDelReporteV2(${item.id})" title="Eliminar">✕</button>
          <button type="button" class="v2-single-download-btn" onclick="exportSingleReporteV2ToPNG(${item.id}, '${String(item.chara || 'reporte').replace(/'/g, "\\'")}', ${orderNum})" title="${t.v2DownloadSingleTitle}" aria-label="${t.v2DownloadSingleTitle}">
            <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
              <polyline points="7 10 12 15 17 10"></polyline>
              <line x1="12" y1="15" x2="12" y2="3"></line>
            </svg>
          </button>
        </div>

        <div class="v2-card-left">
          ${renderArtUrl ? `<img src="${renderArtUrl}" class="v2-chara-render" alt="${item.chara}" >` : ''}
          <div class="v2-left-fade"></div>
        </div>

        <div class="v2-card-right">
          <div class="v2-top-metric-bar">
            <span class="v2-metric-pill">${topMetricLabel}</span>
            <div class="v2-metric-track">
              <div class="v2-metric-fill ${statusClass}" style="width: ${pct}%;"></div>
              <span class="v2-metric-readout">${currentPointsStr} / ${maxPointsStr}</span>
            </div>
          </div>

          <div class="v2-identity-meta-grid">
            <div class="v2-avatar-level-col">
              <div class="v2-avatar-frame">
                ${avatarSrc ? `<img src="${avatarSrc}" alt="${item.chara}" onclick="openModal('${avatarSrc}')">` : ''}
              </div>
              <span class="v2-level-pill">${levelBadgeText}</span>
            </div>

            <div class="v2-meta-rows-col">
              <div class="v2-chara-name-heading">${item.chara}</div>

              <div class="v2-meta-line">
                <span class="v2-meta-pill">${t.v2FechaReporte}</span>
                <span class="v2-meta-dots"></span>
                <span class="v2-meta-value">${reportDateStr}</span>
              </div>

              <div class="v2-meta-line">
                <span class="v2-meta-pill">${t.v2FechaEstimada}</span>
                <span class="v2-meta-dots"></span>
                <span class="v2-meta-value">${estimatedDateStr}</span>
              </div>

              <div class="v2-meta-line">
                <span class="v2-meta-pill">${t.v2DiasLabel}</span>
                <span class="v2-meta-dots"></span>
                <span class="v2-meta-value">${diasNum}</span>
              </div>
            </div>
          </div>

          <div class="v2-resources-panel">
            <div class="v2-resource-row">
              <div class="v2-resource-left">
                <div class="gift-slot v2-resource-slot ${giftSlotClass}">
                  ${itemBg ? `<img src="${itemBg}" class="gift-bg-img" alt="Fondo">` : ''}
                  ${itemImg ? `<img src="${itemImg}" class="gift-item-img" alt="${itemName}" onclick="openModal('${itemImg}')">` : ''}
                </div>
                <div class="v2-resource-info">
                  <span class="v2-resource-name">${itemName}</span>
                  ${itemLocation ? `<span class="v2-resource-sub">📍 ${itemLocation}</span>` : ''}
                </div>
              </div>
              <span class="v2-resource-qty">x ${item.cantRegalos}</span>
            </div>

            <div class="v2-resource-row">
              <div class="v2-resource-left">
                <div class="gift-slot v2-resource-slot bg-gold">
                  <img src="${BG_CARTA_URL}" class="gift-bg-img" alt="Fondo">
                  <img src="${FONS_ICON_URL}" class="gift-item-img" alt="${t.v2FonsLabel}">
                </div>
                <div class="v2-resource-info">
                  <span class="v2-resource-name">${t.v2FonsLabel}</span>
                </div>
              </div>
              <span class="v2-resource-qty">${item.costoTotalFons}</span>
            </div>

            ${conditionalRowsHtml}
          </div>

          <div class="v2-card-disclaimer">${t.v2Disclaimer}</div>
        </div>
      </div>
    `;
  }).join('');

  container.innerHTML = html;
}

function exportReportToPNG() {
  const container = document.getElementById('reporte-lista-container');
  if (!container || reporteGuardado.length === 0) {
    alert(currentLang === 'en' ? 'There is no report to export.' : 'No hay reporte para exportar.');
    return;
  }

  const deleteButtons = container.querySelectorAll('.delete-report-btn');
  deleteButtons.forEach(btn => btn.style.display = 'none');

  const originalWidth = container.style.width;
  container.style.width = '1150px';

  const cards = container.querySelectorAll('.report-card');
  cards.forEach(card => {
    card.style.width = '1150px';
    card.style.minWidth = '1150px';
  });

  html2canvas(container, {
    scale: 2,
    width: 1150,
    windowWidth: 1300,
    backgroundColor: getComputedStyle(document.body).getPropertyValue('--bg-color').trim(),
    useCORS: true
  }).then(canvas => {
    container.style.width = originalWidth;
    cards.forEach(card => {
      card.style.width = '';
      card.style.minWidth = '';
    });
    deleteButtons.forEach(btn => btn.style.display = 'flex');

    const link = document.createElement('a');
    link.download = 'reporte-afinidad.png';
    link.href = canvas.toDataURL('image/png');
    link.click();
  }).catch(err => {
    console.error("Error al generar la imagen:", err);
    container.style.width = originalWidth;
    cards.forEach(card => {
      card.style.width = '';
      card.style.minWidth = '';
    });
    deleteButtons.forEach(btn => btn.style.display = 'flex');
  });
}

function renderReporte() {
  const container = document.getElementById('reporte-lista-container');
  if (!container) return;

  if (reporteGuardado.length === 0) {
    container.innerHTML = `
      <div style="text-align:center; padding: 24px; color: var(--text-muted); font-size: 13px; background: var(--card-bg); border-radius: 12px; border: 1px dashed var(--border-color);">
        ${currentLang === 'en' ? 'No saved items in report yet. Click the "+" button in any calculation card.' : 'Aún no hay elementos guardados en el reporte. Haz clic en el botón "+" en cualquier tarjeta de cálculo.'}
      </div>
    `;
    return;
  }

  let html = '';
  reporteGuardado.forEach(item => {
    const t = translations[currentLang];
    const bgStyle = item.bgCharaImg ? `--bg-chara-img: url('${item.bgCharaImg}');` : '';
    const pct = item.porcentaje !== undefined ? item.porcentaje : 0;
    const textoProgreso = item.afiAcumuladaTexto || `0 / 56,000`;

    const charaObj = charactersData.find(c => c.chara === item.chara);
    let itemName = item.itemName || '';
    let itemImg = item.itemImg || '';
    let itemBgImg = item.itemBg || '';

    if (charaObj && item.itemIndex) {
      const isEn = currentLang === 'en';
      itemName = isEn ? (charaObj['itemname' + item.itemIndex + 'en'] || charaObj['itemname' + item.itemIndex]) : charaObj['itemname' + item.itemIndex];
      itemImg = item.itemImg || getDirectImageUrl(charaObj['itemimg_' + item.itemIndex]);
      itemBgImg = itemBgImg || getDirectImageUrl(charaObj['itemgiftbg' + item.itemIndex]);
    }

    const slotClass = getGiftSlotClass(itemBgImg, 'gold');
    const isZankouReport = item.chara && item.chara.toLowerCase().includes('zankou');
    const labelAffText = isZankouReport ? t.obsessionLabel : t.affectionLabelText;

    html += `
      <div class="report-card" style="${bgStyle}">
        <div class="report-block-identity">
          <img src="${item.avatarImg || ''}" class="report-avatar-img" alt="Avatar">
          <div class="report-identity-details">
            <div class="report-card-header-line">
              <span class="report-card-chara">${item.chara}</span>
              <span class="report-card-bond">${t.bondLevelText} ${item.nivelSel}</span>
            </div>
            <div class="report-progress-box">
              <div class="report-progress-bar-bg">
                <div class="report-progress-bar-fill" style="width: ${pct}%;"></div>
              </div>
              <span class="report-progress-text">${textoProgreso}</span>
            </div>
          </div>
        </div>
        
        <div class="report-block-item">
          <div class="gift-slot ${slotClass}" style="width: 40px; height: 40px; flex-shrink: 0;">
            ${itemBgImg ? `<img src="${itemBgImg}" class="gift-bg-img" alt="Fondo">` : ''}
            <img src="${itemImg}" class="gift-item-img" alt="Item" onclick="openModal('${itemImg}')">
          </div>
          <div class="report-item-details">
            <div class="report-card-itemline">${itemName}</div>
            <div class="report-card-affinity-gain">
              <img src="${AFFINITY_ICON_URL}" class="affinity-icon" alt="Affinity"> +${item.afiValor} ${labelAffText}
            </div>
          </div>
        </div>

        <div class="report-block-metrics">
          <span>🎁 ${t.giftsAmountText} <strong>${item.cantRegalos}</strong></span>
          ${item.cuentaCita ? `<span>📅 ${t.datesUsedText} <strong>${item.diasFaltantes}</strong></span>` : ''}
          ${item.usaNube ? `<span>☁️ ${t.cloudsUsedText} <strong>${item.diasFaltantes}</strong></span>` : ''}
          ${item.usaElyms ? `<span>✨ ${t.elymsUsar}: <strong>${item.diasFaltantes}</strong></span>` : ''}
        </div>
        
        <div class="report-card-right-group">
          <div class="report-card-days">
            ⏳ ${t.daysRemainingText} <strong>${item.diasFaltantes}</strong>
          </div>
          <div class="report-card-cost-box">
            <div class="report-card-cost-label">${t.costoTotalLv10}</div>
            <div class="report-card-cost-val">
              <img src="${FONS_ICON_URL}" class="fons-icon" alt="Fons" style="width:16px; height:16px;"> ${item.costoTotalFons}
            </div>
          </div>
          <button class="delete-report-btn" onclick="eliminarDelReporte(${item.id})" title="Eliminar">✕</button>
        </div>
      </div>
    `;
  });

  container.innerHTML = html;
}

function recalculateTab2() {
  if (!selectedCharaTab2) return;

  guardarEstadoTab2Actual();
  validarRestriccionCitaTab2();

  const nivelSelect = document.getElementById('p2-nivel');
  const afiActualInput = document.getElementById('p2-afiactual');
  if (!nivelSelect || !afiActualInput) return;

  let nivelSel = Number(nivelSelect.value) || lastUserSelectedLevelTab2 || 1;
  if (nivelSel < 10) {
    lastUserSelectedLevelTab2 = nivelSel;
  } else {
    nivelSel = lastUserSelectedLevelTab2;
  }

  const rawAfiInput = afiActualInput.value.replace(/,/g, '');
  const afiIngresada = Number(rawAfiInput) || 0;

  const cartasQtyElem = document.getElementById('p2-cartas-qty');
  const boletosQtyElem = document.getElementById('p2-boletos-qty');
  let cartasQty = cartasQtyElem ? Number(cartasQtyElem.value) || 0 : 0;
  let boletosQty = boletosQtyElem ? Number(boletosQtyElem.value) || 0 : 0;

  const zeroLvlTab2 = zeroSkillState[2];
  const elymsActiveTab2 = !!elymsPassiveState[2];

  const afiBaseNivel = ACUMULADO_HASTA_NIVEL[nivelSel - 1] || 0;
  let afiAcumulada = afiBaseNivel + afiIngresada;

  const maxBondZeroThresholds = { 1: 4, 2: 5, 3: 6, 4: 7, 5: 8 };
  const maxBondZeroLevel = zeroLvlTab2 > 0 ? (maxBondZeroThresholds[zeroLvlTab2] || 0) : 0;
  const afnZeroMeta = maxBondZeroLevel > 0 ? (ACUMULADO_HASTA_NIVEL[maxBondZeroLevel] || 0) : 0;

  function getTab2UnitVal(baseUnit, currentAfi) {
    return (zeroLvlTab2 > 0 && afnZeroMeta > 0 && currentAfi < afnZeroMeta) ? Math.round(baseUnit * 1.05) : baseUnit;
  }

  let cartasUsadas = 0;
  for (let c = 0; c < cartasQty; c++) {
    if (afiAcumulada >= AFINIDAD_MAX) break;
    const valCarta = getTab2UnitVal(2000, afiAcumulada);
    if (afiAcumulada + valCarta > AFINIDAD_MAX) {
      if (afiAcumulada < AFINIDAD_MAX) {
        afiAcumulada = AFINIDAD_MAX;
        cartasUsadas++;
      }
      break;
    }
    afiAcumulada += valCarta;
    cartasUsadas++;
  }
  if (cartasQty > 0 && cartasUsadas !== cartasQty) {
    cartasQty = cartasUsadas;
    if (cartasQtyElem) cartasQtyElem.value = cartasUsadas;
  }

  let boletosUsados = 0;
  for (let b = 0; b < boletosQty; b++) {
    if (afiAcumulada >= AFINIDAD_MAX) break;
    const valBoleto = getTab2UnitVal(400, afiAcumulada);
    if (afiAcumulada + valBoleto > AFINIDAD_MAX) {
      if (afiAcumulada < AFINIDAD_MAX) {
        afiAcumulada = AFINIDAD_MAX;
        boletosUsados++;
      }
      break;
    }
    afiAcumulada += valBoleto;
    boletosUsados++;
  }
  if (boletosQty > 0 && boletosUsados !== boletosQty) {
    boletosQty = boletosUsados;
    if (boletosQtyElem) boletosQtyElem.value = boletosUsados;
  }

  if (afiAcumulada > AFINIDAD_MAX) afiAcumulada = AFINIDAD_MAX;

  const levelContainer = document.getElementById('level-select-container');
  const affinityContainer = document.getElementById('affinity-input-container');

  if (levelContainer && affinityContainer && nivelSelect && afiActualInput) {
    if (afiAcumulada >= AFINIDAD_MAX) {
      nivelSelect.value = '10';
      nivelSelect.disabled = true;
      afiActualInput.disabled = true;
      levelContainer.classList.add('level-locked');
      affinityContainer.classList.add('input-locked');
    } else {
      nivelSelect.value = lastUserSelectedLevelTab2.toString();
      nivelSelect.disabled = false;
      afiActualInput.disabled = false;
      levelContainer.classList.remove('level-locked');
      affinityContainer.classList.remove('input-locked');
    }
  }

  const valorCartaSubLabel = getTab2UnitVal(2000, afiAcumulada);
  const valorBoletoSubLabel = getTab2UnitVal(400, afiAcumulada);

  const cartaSubLabel = document.getElementById('p2-carta-sublabel');
  const boletoSubLabel = document.getElementById('p2-boleto-sublabel');
  if (cartaSubLabel) cartaSubLabel.innerText = `+${valorCartaSubLabel.toLocaleString('en-US')}`;
  if (boletoSubLabel) boletoSubLabel.innerText = `+${valorBoletoSubLabel.toLocaleString('en-US')}`;

  const porcentaje = Math.min(100, Math.max(0, (afiAcumulada / AFINIDAD_MAX) * 100));
  const sparkbar = document.getElementById('sparkline-bar');
  const p2ProgressText = document.getElementById('p2-progress-text');
  const p2Necesita = document.getElementById('p2-necesita');

  if (sparkbar) {
    sparkbar.style.width = porcentaje + '%';
    sparkbar.style.backgroundColor = porcentaje < 30 ? '#ef4444' : (porcentaje < 70 ? '#f59e0b' : '#10b981');
  }
  if (p2ProgressText) {
    p2ProgressText.innerText = `${afiAcumulada.toLocaleString('en-US')} / ${AFINIDAD_MAX.toLocaleString('en-US')}`;
  }

  const afiFaltanteGeneral = Math.max(0, AFINIDAD_MAX - afiAcumulada);
  if (p2Necesita) p2Necesita.value = afiFaltanteGeneral.toLocaleString('en-US');

  const rawCita = selectedCharaTab2.nivelCita !== undefined && selectedCharaTab2.nivelCita !== null
    ? String(selectedCharaTab2.nivelCita).trim()
    : "";

  let tieneCita = true;
  let umbralCita = parseInt(rawCita, 10);

  const isZankou = selectedCharaTab2.chara && selectedCharaTab2.chara.toLowerCase().includes('zankou');
  const t = translations[currentLang];

  if (rawCita.toLowerCase().includes("no") || rawCita === "") {
    tieneCita = false;
    umbralCita = 0;
  } else if (isNaN(umbralCita)) {
    tieneCita = true;
    umbralCita = 4;
  } else {
    tieneCita = true;
  }

  [1, 2, 3].forEach(idx => {
    const baseAfiUnit = Number(selectedCharaTab2['affinity' + idx]) || 0;
    const costUnit = Number(selectedCharaTab2['itemcost_' + idx]) || 0;
    const nubeElem = document.getElementById('p2-nube' + idx);
    const elymsElem = document.getElementById('p2-elyms' + idx);
    const elymsBoxElem = document.getElementById(`p2-elyms-box-${idx}`);

    if (elymsBoxElem) {
      elymsBoxElem.style.display = elymsActiveTab2 ? 'flex' : 'none';
    }
    if (!elymsActiveTab2 && elymsElem) {
      elymsElem.checked = false;
    }

    const usaNube = nubeElem ? nubeElem.checked : false;
    const usaElyms = elymsActiveTab2 && elymsElem ? elymsElem.checked : false;

    const afiHeadValue = getTab2UnitVal(baseAfiUnit, afiAcumulada);

    const checkboxCita = document.getElementById(`p2-cita${idx}`);
    const cuentaCita = checkboxCita ? checkboxCita.checked : true;

    const resultadoCalculo = calcularRequisitosAfinidad(
      baseAfiUnit,
      costUnit,
      usaNube,
      cuentaCita,
      tieneCita,
      umbralCita,
      zeroLvlTab2,
      afiAcumulada,
      usaElyms,
      selectedCharaTab2.chara
    );

    const diasReq = resultadoCalculo.diasReq;
    const cantRegalos = resultadoCalculo.cantRegalos;
    const costoTotal = resultadoCalculo.costoTotal;
    const nubesTotalesUsadas = resultadoCalculo.nubesTotalesUsadas;
    const elymsTotalesUsados = resultadoCalculo.elymsTotalesUsados;

    const headElem = document.getElementById(`p2-afi${idx}-head`);
    const cantElem = document.getElementById(`p2-cant${idx}`);
    const diasElem = document.getElementById(`p2-dias${idx}`);
    const costElem = document.getElementById(`p2-cost${idx}`);
    const costTotalElem = document.getElementById(`p2-costototal${idx}`);
    const nubesUsadasElem = document.getElementById(`p2-nubesusadas${idx}`);
    const elymsUsadosElem = document.getElementById(`p2-elymsusados${idx}`);
    const elymsRowElem = document.getElementById(`p2-elymsusados-row-${idx}`);

    const citaWrapper = document.getElementById(`p2-cita-wrapper-${idx}`);

    if (headElem) headElem.innerHTML = `<img src="${AFFINITY_ICON_URL}" class="affinity-icon" alt="Afinidad"> ${afiHeadValue}`;
    if (cantElem) cantElem.innerText = cantRegalos;
    if (diasElem) diasElem.innerText = diasReq;
    if (costElem) costElem.innerHTML = costUnit.toLocaleString('en-US') + ` <img src="${FONS_ICON_URL}" class="fons-icon" alt="Fons">`;
    if (costTotalElem) costTotalElem.innerHTML = costoTotal.toLocaleString('en-US') + ` <img src="${FONS_ICON_URL}" class="fons-icon" alt="Fons">`;
    if (nubesUsadasElem) nubesUsadasElem.innerText = nubesTotalesUsadas;
    if (elymsUsadosElem) elymsUsadosElem.innerText = elymsTotalesUsados;
    if (elymsRowElem) elymsRowElem.style.display = usaElyms ? 'flex' : 'none';

    if (citaWrapper) {
      if (!tieneCita) {
        citaWrapper.className = "toggle-container";
        citaWrapper.style.cssText = "display: flex; background-color: rgba(239, 68, 68, 0.15); border: 1px solid #fecaca; color: #ef4444; font-weight: bold; justify-content: center; cursor: default; padding: 10px; border-radius: 8px; margin-bottom: 12px;";
        citaWrapper.innerHTML = `<span style="font-size: 11px; text-align: center;">${t.sinCitaMsg}</span>`;
      } else {
        citaWrapper.style.cssText = "";
        citaWrapper.className = "toggle-container";
        citaWrapper.setAttribute("onclick", `toggleCardCheckbox('p2-cita${idx}', event)`);

        const textoCitaLabel = isZankou ? t.contarDuelo : t.contarCita;

        let isChecked = true;
        const existingInput = document.getElementById(`p2-cita${idx}`);
        if (existingInput) {
          isChecked = existingInput.checked;
        } else {
          let savedData = tab2UserState[selectedCharaTab2.chara];
          if (savedData && savedData[`cita${idx}`] !== undefined) {
            isChecked = savedData[`cita${idx}`];
          }
        }

        citaWrapper.innerHTML = `
          <span>${textoCitaLabel}</span>
          <input type="checkbox" id="p2-cita${idx}" ${isChecked ? 'checked' : ''} onchange="onTab2CheckboxChange()" onclick="event.stopPropagation()">
        `;

        const inputCheck = document.getElementById(`p2-cita${idx}`);
        const spanTexto = citaWrapper.querySelector('span');

        if (inputCheck) {
          if (nivelSel >= umbralCita) {
            inputCheck.disabled = false;
            citaWrapper.classList.remove('locked-cita');
            if (spanTexto) spanTexto.innerText = textoCitaLabel;
          } else {
            inputCheck.disabled = true;
            inputCheck.checked = false;
            citaWrapper.classList.add('locked-cita');
            if (spanTexto) {
              if (isZankou) {
                spanTexto.innerText = currentLang === 'en' ? `Duel available at level ${umbralCita}` : `Duelo disponible en nivel ${umbralCita}`;
              } else {
                spanTexto.innerText = currentLang === 'en' ? `Date available at level ${umbralCita}` : `Cita disponible en nivel ${umbralCita}`;
              }
            }
          }
        }
      }
    }
  });
}