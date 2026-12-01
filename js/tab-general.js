function cambiarPersonajeConFlechaTab1(direccion) {
  const sel1 = document.getElementById('select-chara-1');
  if (!sel1 || sel1.options.length === 0) return;

  let nuevoIndex = sel1.selectedIndex + direccion;
  if (nuevoIndex < 0) nuevoIndex = sel1.options.length - 1;
  else if (nuevoIndex >= sel1.options.length) nuevoIndex = 0;

  sel1.selectedIndex = nuevoIndex;
  onCharacterChangeTab1(sel1.options[nuevoIndex].value);
}

function onCharacterChangeTab1(name) {
  selectedCharaTab1 = charactersData.find(c => c.chara === name);
  if (!selectedCharaTab1) return;

  lastSelectedTab1 = name;
  localStorage.setItem('lastSelectedTab1', name);

  const sel1 = document.getElementById('select-chara-1');
  const p1Bonus = document.getElementById('p1-bonus');
  const p1OutfitName = document.getElementById('p1-outfit-name');

  if (sel1) sel1.value = name;

  const isEn = currentLang === 'en';
  if (p1Bonus) {
    p1Bonus.innerText = isEn ? (selectedCharaTab1.bonus_en || selectedCharaTab1.bonus) : selectedCharaTab1.bonus;
  }
  if (p1OutfitName) {
    const bondName = isEn ? (selectedCharaTab1.bond_name || translations[currentLang].outfit) : (selectedCharaTab1.bond_name_es || selectedCharaTab1.bond_name || translations[currentLang].outfit);
    p1OutfitName.innerText = bondName;
  }

  const isZankouTab1 = name && name.toLowerCase().includes('zankou');
  const t = translations[currentLang];
  const labelBonoTitle = document.getElementById('p1-bono-title');
  if (labelBonoTitle) {
    labelBonoTitle.innerText = isZankouTab1 ? t.bonoObsesion : t.bonoAfinidad;
  }

  const item1Name = document.getElementById('p1-item1-name');
  const item2Name = document.getElementById('p1-item2-name');
  const item3Name = document.getElementById('p1-item3-name');

  if (item1Name) item1Name.innerText = isEn ? (selectedCharaTab1.itemname1en || selectedCharaTab1.itemname1) : selectedCharaTab1.itemname1;
  if (item2Name) item2Name.innerText = isEn ? (selectedCharaTab1.itemname2en || selectedCharaTab1.itemname2) : selectedCharaTab1.itemname2;
  if (item3Name) item3Name.innerText = isEn ? (selectedCharaTab1.itemname3en || selectedCharaTab1.itemname3) : selectedCharaTab1.itemname3;

  const avatarUrl = getDirectImageUrl(selectedCharaTab1.pj_base_short || selectedCharaTab1.img);
  const avatarContainer = document.getElementById('p1-avatar-container');
  if (avatarContainer) {
    if (avatarUrl) {
      avatarContainer.innerHTML = `<img src="${avatarUrl}" alt="Avatar" onclick="openModal('${avatarUrl}')">`;
    } else {
      avatarContainer.innerHTML = `<span style="font-size:12px;">${translations[currentLang].avatar}</span>`;
    }
  }

  const outfitUrl = getDirectImageUrl(selectedCharaTab1.bond_img_full || selectedCharaTab1.outfit_img);
  const outfitContainer = document.getElementById('p1-outfit-container');
  if (outfitContainer) {
    if (outfitUrl) {
      outfitContainer.innerHTML = `<img src="${outfitUrl}" alt="Outfit" onclick="openModal('${outfitUrl}')">`;
    } else {
      outfitContainer.innerHTML = `<span style="font-size:12px; color:var(--text-muted); text-align:center; padding: 0 8px;">${translations[currentLang].noOutfit}</span>`;
    }
  }

  [1, 2, 3].forEach(idx => {
    const itemImgUrl = getDirectImageUrl(selectedCharaTab1['itemimg_' + idx]);
    const itemBgUrl = getDirectImageUrl(selectedCharaTab1['itemgiftbg' + idx]);
    const slotClass = getGiftSlotClass(itemBgUrl, 'gold');
    const itemContainer1 = document.getElementById(`p1-itemimg-${idx}-container`);
    if (itemContainer1) {
      if (itemImgUrl) {
        itemContainer1.innerHTML = `
          <div class="gift-slot ${slotClass}">
            ${itemBgUrl ? `<img src="${itemBgUrl}" class="gift-bg-img" alt="Fondo">` : ''}
            <img src="${itemImgUrl}" class="gift-item-img" alt="Item" onclick="openModal('${itemImgUrl}')">
          </div>
        `;
      } else {
        itemContainer1.innerHTML = `<span>${translations[currentLang].icono}</span>`;
      }
    }
  });

  validarRestriccionCitaTab1();
  recalculateTab1();
}

function validarRestriccionCitaTab1() {
  if (!selectedCharaTab1) return;
  const rawCita = selectedCharaTab1.nivelCita !== undefined && selectedCharaTab1.nivelCita !== null
    ? String(selectedCharaTab1.nivelCita).trim()
    : "";

  [1, 2, 3].forEach(idx => {
    const checkboxCita = document.getElementById(`p1-cita${idx}`);
    if (checkboxCita) {
      if (rawCita.toLowerCase().includes("no") || rawCita === "") {
        checkboxCita.disabled = true;
        checkboxCita.checked = false;
      } else {
        checkboxCita.disabled = false;
      }
    }
  });
}

function onTab1CheckboxChange() {
  recalculateTab1();
}

function recalculateTab1() {
  if (!selectedCharaTab1) return;

  const rawCita = selectedCharaTab1.nivelCita !== undefined && selectedCharaTab1.nivelCita !== null
    ? String(selectedCharaTab1.nivelCita).trim()
    : "";

  let tieneCita = true;
  let umbralCita = parseInt(rawCita, 10);

  const isZankouTab1 = selectedCharaTab1.chara && selectedCharaTab1.chara.toLowerCase().includes('zankou');
  const t = translations[currentLang];
  const labelAff = isZankouTab1 ? t.obsessionLabel : t.affinityLabel;

  if (rawCita.toLowerCase().includes("no") || rawCita === "") {
    tieneCita = false;
    umbralCita = 0;
  } else if (isNaN(umbralCita)) {
    tieneCita = true;
    umbralCita = 4;
  } else {
    tieneCita = true;
  }

  const zeroLvlTab1 = zeroSkillState[1];
  const elymsActiveTab1 = !!elymsPassiveState[1];

  [1, 2, 3].forEach(idx => {
    const baseAfi = selectedCharaTab1['affinity' + idx] || 0;
    const costUnit = selectedCharaTab1['itemcost_' + idx] || 0;

    const container = document.getElementById(`p1-tables-container-${idx}`);
    if (!container) return;

    const usaNube = document.getElementById('p1-nube' + idx) ? document.getElementById('p1-nube' + idx).checked : false;
    const usaElyms = elymsActiveTab1 && document.getElementById('p1-elyms' + idx) ? document.getElementById('p1-elyms' + idx).checked : false;
    const checkboxCita = document.getElementById(`p1-cita${idx}`);
    const cuentaCita = checkboxCita ? (checkboxCita.checked && !checkboxCita.disabled) : false;

    const afiDisplay = getZeroBuffValue(zeroLvlTab1, 1, baseAfi);

    const resultadoCalculo = calcularRequisitosAfinidad(
      baseAfi,
      costUnit,
      usaNube,
      cuentaCita,
      tieneCita,
      umbralCita,
      zeroLvlTab1,
      0,
      usaElyms,
      selectedCharaTab1.chara
    );

    const diasReq = resultadoCalculo.diasReq;
    const cantRegalos = resultadoCalculo.cantRegalos;
    const costoTotal = resultadoCalculo.costoTotal;
    const nubesTotalesUsadas = resultadoCalculo.nubesTotalesUsadas;
    const elymsTotalesUsados = resultadoCalculo.elymsTotalesUsados;

    let citaHtml = '';
    if (tieneCita) {
      const textoCitaLabel = isZankouTab1 ? t.contarDuelo : t.contarCita;
      citaHtml = `
        <div class="toggle-container" onclick="toggleCardCheckbox('p1-cita${idx}', event)">
          <span>${textoCitaLabel}</span>
          <input type="checkbox" id="p1-cita${idx}" ${cuentaCita ? 'checked' : ''} onchange="onTab1CheckboxChange()" onclick="event.stopPropagation()">
        </div>
      `;
    } else {
      citaHtml = `
        <div class="toggle-container" style="background-color: rgba(239, 68, 68, 0.15); border: 1px solid #fecaca; color: #ef4444; font-weight: bold; justify-content: center; cursor: default;">
          <span style="font-size: 11px; text-align: center;">${t.sinCitaMsg}</span>
        </div>
      `;
    }

    const elymsHtml = elymsActiveTab1 ? `
      <div class="toggle-container-elyms" id="p1-elyms-box-${idx}" onclick="toggleCardCheckbox('p1-elyms${idx}', event)">
        <div class="elyms-label-group">
          <span>${t.usarElyms}</span>
          <span class="elyms-info-icon" onclick="event.stopPropagation()">!
            <span class="elyms-tooltip" data-i18n="elymsTooltip">${t.elymsTooltip}</span>
          </span>
        </div>
        <input type="checkbox" id="p1-elyms${idx}" ${usaElyms ? 'checked' : ''} onchange="onTab1CheckboxChange()" onclick="event.stopPropagation()">
      </div>
    ` : '';

    container.innerHTML = `
      <div class="metric-row"><span class="metric-label">${labelAff}</span><span class="metric-value"><img src="${AFFINITY_ICON_URL}" class="affinity-icon" alt="Afinidad"> ${afiDisplay}</span></div>
      <div class="metric-row"><span class="metric-label">${t.precioUnidad}</span><span class="metric-value">${costUnit.toLocaleString('en-US')} <img src="${FONS_ICON_URL}" class="fons-icon" alt="Fons"></span></div>
      
      ${citaHtml}

      <div class="toggle-container-nube" onclick="toggleCardCheckbox('p1-nube${idx}', event)">
        <span>${t.usarNube}</span>
        <input type="checkbox" id="p1-nube${idx}" ${usaNube ? 'checked' : ''} onchange="onTab1CheckboxChange()" onclick="event.stopPropagation()">
      </div>

      ${elymsHtml}

      <div class="highlight-box">
        <div class="metric-row"><span class="metric-label">${t.diasFaltantes}</span><span class="metric-value">${diasReq}</span></div>
        ${usaNube ? `<div class="metric-row"><span class="metric-label">${t.nubesUsar}</span><span class="metric-value">${nubesTotalesUsadas}</span></div>` : ''}
        ${usaElyms ? `<div class="metric-row"><span class="metric-label">${t.elymsUsar}</span><span class="metric-value">${elymsTotalesUsados}</span></div>` : ''}
        <div class="metric-row"><span class="metric-label">${t.cantRegalos}</span><span class="metric-value">${cantRegalos}</span></div>
        <div class="metric-row total-cost-row"><span class="metric-label">${t.costoTotalFons}</span><span class="metric-value">${costoTotal.toLocaleString('en-US')} <img src="${FONS_ICON_URL}" class="fons-icon" alt="Fons"></span></div>
      </div>
    `;
  });
}