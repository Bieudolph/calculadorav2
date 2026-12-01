function renderSimVerticalCarousel(charactersData) {
  const container = document.getElementById('sim-vertical-espers');
  if (!container) return;
  container.innerHTML = '';

  charactersData.forEach((char) => {
    const avatarCircle = document.createElement('div');
    avatarCircle.className = `sim-esper-circle ${char.chara === lastSelectedSim ? 'active' : ''}`;
    avatarCircle.dataset.chara = char.chara;

    let activeSkinIdx = characterSkinState[char.chara] || 0;
    let iconUrl = getDirectImageUrl(char.bond_img_short || char.pj_base_short || char.icon_afi);

    if (activeSkinIdx > 0) {
      const outfits = simObtenerListaOutfitsValidosParaChara(char);
      if (outfits[activeSkinIdx] && outfits[activeSkinIdx].short) {
        iconUrl = getDirectImageUrl(outfits[activeSkinIdx].short);
      }
    }

    avatarCircle.innerHTML = `<img src="${iconUrl}" alt="${char.chara}">`;

    avatarCircle.addEventListener('click', () => {
      container.querySelectorAll('.sim-esper-circle').forEach(el => el.classList.remove('active'));
      avatarCircle.classList.add('active');
      simOnCharacterChange(char.chara);
    });

    container.appendChild(avatarCircle);
  });
}

function simOnCharacterChange(name) {
  selectedCharaSim = charactersData.find(c => c.chara === name);
  if (!selectedCharaSim) return;

  lastSelectedSim = name;
  localStorage.setItem('lastSelectedSim', name);

  if (characterSkinState[name] === undefined) {
    characterSkinState[name] = 0;
  }

  const simCharaName = document.getElementById('sim-chara-name');
  const simCharaTagContainer = document.getElementById('sim-chara-tag-container');

  if (simCharaName) simCharaName.innerText = selectedCharaSim.chara;

  const isZankouSim = name && name.toLowerCase().includes('zankou');
  const simLevelBadgeLabel = document.getElementById('sim-level-badge-label');
  const t = translations[currentLang];
  if (simLevelBadgeLabel) {
    simLevelBadgeLabel.innerText = isZankouSim ? t.obsessionLabelUpper : t.affinityLabelUpper;
  }

  const isEn = currentLang === 'en';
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

  let savedSimData = simUserState[name];
  if (!savedSimData) {
    savedSimData = {
      initLevel: '1',
      initAffinity: '0',
      cartasQty: '0',
      boletosQty: '0',
      gift1: '0',
      gift2: '0',
      gift3: '0',
      gift4: '0',
      gift5: '0'
    };
  }

  const simInitLevel = document.getElementById('sim-init-level');
  const simInitAffinity = document.getElementById('sim-init-affinity');
  if (simInitLevel) simInitLevel.value = savedSimData.initLevel;
  if (simInitAffinity) simInitAffinity.value = savedSimData.initAffinity;

  const cartasQtyInv = document.getElementById('sim-inv-cartas-qty');
  const boletosQtyInv = document.getElementById('sim-inv-boletos-qty');
  if (cartasQtyInv) cartasQtyInv.value = savedSimData.cartasQty;
  if (boletosQtyInv) boletosQtyInv.value = savedSimData.boletosQty;

  [1, 2, 3, 4, 5].forEach(idx => {
    const invInput = document.getElementById(`sim-inv-gift-qty-${idx}`);
    if (invInput) invInput.value = savedSimData[`gift${idx}`] || '0';
  });

  simActualizarOutfitVisual();
  simActualizarRegalosPersonaje();
  simRecalcular();

  const vContainer = document.getElementById('sim-vertical-espers');
  if (vContainer) {
    vContainer.querySelectorAll('.sim-esper-circle').forEach(circle => {
      if (circle.dataset.chara === name) circle.classList.add('active');
      else circle.classList.remove('active');
    });
  }
}

function guardarEstadoSimActual() {
  if (!selectedCharaSim) return;
  const name = selectedCharaSim.chara;

  let simObj = {
    initLevel: document.getElementById('sim-init-level')?.value || '1',
    initAffinity: document.getElementById('sim-init-affinity')?.value || '0',
    cartasQty: document.getElementById('sim-inv-cartas-qty')?.value || '0',
    boletosQty: document.getElementById('sim-inv-boletos-qty')?.value || '0',
    gift1: document.getElementById('sim-inv-gift-qty-1')?.value || '0',
    gift2: document.getElementById('sim-inv-gift-qty-2')?.value || '0',
    gift3: document.getElementById('sim-inv-gift-qty-3')?.value || '0',
    gift4: document.getElementById('sim-inv-gift-qty-4')?.value || '0',
    gift5: document.getElementById('sim-inv-gift-qty-5')?.value || '0',
  };

  simUserState[name] = simObj;
  localStorage.setItem('simUserState', JSON.stringify(simUserState));
}

function simObtenerListaOutfitsValidosParaChara(char) {
  if (!char) return [];
  let lista = [];

  const baseFull = char.pj_base_full || char.img_default || char.img;
  if (baseFull && baseFull.toString().trim() !== "") {
    lista.push({
      full: baseFull,
      short: char.pj_base_short || char.icon_afi || char.img,
      name_en: char.pj_base_name || "Default Attire",
      name_es: char.pj_base_name_es || char.pj_base_name || "Atuendo por Defecto"
    });
  }

  const bondFull = char.bond_img_full || char.outfit_img;
  if (bondFull && bondFull.toString().trim() !== "") {
    lista.push({
      full: bondFull,
      short: char.bond_img_short || char.icon_afi || bondFull,
      name_en: char.bond_name || "Bond Attire",
      name_es: char.bond_name_es || char.bond_name || "Traje de Afinidad"
    });
  }

  for (let i = 1; i <= 6; i++) {
    const fullImg = char[`outfit_img_full_${i}`];
    const shortImg = char[`outfit_img_short_${i}`];
    const nameEn = char[`outfit_name_${i}`];
    const nameEs = char[`outfit_name_${i}_es`];

    if (fullImg && fullImg.toString().trim() !== "") {
      lista.push({
        full: fullImg,
        short: shortImg || fullImg,
        name_en: nameEn || `Outfit ${i}`,
        name_es: nameEs || nameEn || `Atuendo ${i}`
      });
    }
  }

  return lista;
}

function simObtenerListaOutfitsValidos() {
  return simObtenerListaOutfitsValidosParaChara(selectedCharaSim);
}

function cambiarSkinSimulador(direccion) {
  if (!selectedCharaSim) return;
  const outfitsDisponibles = simObtenerListaOutfitsValidos();
  if (outfitsDisponibles.length <= 1) return;

  const charName = selectedCharaSim.chara;
  let activeIndex = characterSkinState[charName] || 0;

  activeIndex += direccion;
  if (activeIndex < 0) {
    activeIndex = outfitsDisponibles.length - 1;
  } else if (activeIndex >= outfitsDisponibles.length) {
    activeIndex = 0;
  }

  characterSkinState[charName] = activeIndex;
  localStorage.setItem('characterSkinState', JSON.stringify(characterSkinState));

  simActualizarOutfitVisual();

  const vContainer = document.getElementById('sim-vertical-espers');
  if (vContainer) {
    const activeCircle = vContainer.querySelector(`.sim-esper-circle[data-chara="${charName}"] img`);
    const skinActual = outfitsDisponibles[activeIndex];
    if (activeCircle && skinActual && skinActual.short) {
      activeCircle.src = getDirectImageUrl(skinActual.short);
    }
  }
}

function simActualizarOutfitVisual() {
  if (!selectedCharaSim) return;

  const outfits = simObtenerListaOutfitsValidos();
  if (outfits.length === 0) return;

  const charName = selectedCharaSim.chara;
  let activeIndex = characterSkinState[charName] || 0;

  if (activeIndex >= outfits.length) {
    activeIndex = 0;
    characterSkinState[charName] = activeIndex;
    localStorage.setItem('characterSkinState', JSON.stringify(characterSkinState));
  }

  const skinActual = outfits[activeIndex];
  const viewer = document.getElementById('sim-outfit-viewer-container');

  const imgUrl = getDirectImageUrl(skinActual.full);
  const isEn = currentLang === 'en';
  const nombreSkin = isEn ? skinActual.name_en : skinActual.name_es;

  if (viewer) {
    viewer.innerHTML = `
      <img src="${imgUrl}" alt="${nombreSkin}" style="width: 100%; height: 100%; object-fit: contain; cursor: pointer;" onclick="openModal(this.src)">
      <button type="button" class="sim-skin-nav-btn sim-skin-prev" onclick="cambiarSkinSimulador(-1)" title="Skin anterior">‹</button>
      <button type="button" class="sim-skin-nav-btn sim-skin-next" onclick="cambiarSkinSimulador(1)" title="Siguiente skin">›</button>
      <div class="sim-outfit-name-box" id="sim-outfit-name-label">${nombreSkin}</div>
    `;
  }
}

function simActualizarRegalosPersonaje() {
  if (!selectedCharaSim) return;

  const favSlotsRow = document.querySelector('.sim-fav-slots-row');
  if (favSlotsRow) {
    const cartaImgUrl = CARD_WRITE_IMG_URL;
    const boletoImgUrl = MOVIE_TICKET_IMG_URL;
    const item1Img = getDirectImageUrl(selectedCharaSim.itemimg_1);
    const item2Img = getDirectImageUrl(selectedCharaSim.itemimg_2);
    const item3Img = getDirectImageUrl(selectedCharaSim.itemimg_3);

    const item1Bg = getDirectImageUrl(selectedCharaSim.itemgiftbg1);
    const item2Bg = getDirectImageUrl(selectedCharaSim.itemgiftbg2);
    const item3Bg = getDirectImageUrl(selectedCharaSim.itemgiftbg3);

    favSlotsRow.innerHTML = `
      <div class="sim-slot-display">
        <div class="gift-slot bg-gold">
          <img src="${BG_CARTA_URL}" class="gift-bg-img" alt="Fondo Carta">
          <img src="${cartaImgUrl}" class="gift-item-img" alt="Carta" onclick="openModal('${cartaImgUrl}')">
        </div>
      </div>
      <div class="sim-slot-display">
        <div class="gift-slot bg-purple">
          <img src="${BG_SPECIAL_ITEMS_URL}" class="gift-bg-img" alt="Fondo Ticket">
          <img src="${boletoImgUrl}" class="gift-item-img" alt="Boleto" onclick="openModal('${boletoImgUrl}')">
        </div>
      </div>
      <div class="sim-slot-display">
        <div class="gift-slot ${getGiftSlotClass(item1Bg, 'gold')}">
          ${item1Bg ? `<img src="${item1Bg}" class="gift-bg-img" alt="Fondo">` : ''}
          <img src="${item1Img}" class="gift-item-img" alt="Item 1" onclick="openModal('${item1Img}')">
        </div>
      </div>
      <div class="sim-slot-display">
        <div class="gift-slot ${getGiftSlotClass(item2Bg, 'gold')}">
          ${item2Bg ? `<img src="${item2Bg}" class="gift-bg-img" alt="Fondo">` : ''}
          <img src="${item2Img}" class="gift-item-img" alt="Item 2" onclick="openModal('${item2Img}')">
        </div>
      </div>
      <div class="sim-slot-display">
        <div class="gift-slot ${getGiftSlotClass(item3Bg, 'gold')}">
          ${item3Bg ? `<img src="${item3Bg}" class="gift-bg-img" alt="Fondo">` : ''}
          <img src="${item3Img}" class="gift-item-img" alt="Item 3" onclick="openModal('${item3Img}')">
        </div>
      </div>
    `;
  }

  [1, 2, 3].forEach(idx => {
    const itemImgUrl = getDirectImageUrl(selectedCharaSim[`itemimg_${idx}`]);
    const itemBgUrl = getDirectImageUrl(selectedCharaSim[`itemgiftbg${idx}`]);
    const slotClass = getGiftSlotClass(itemBgUrl, 'gold');
    const wrap = document.getElementById(`sim-inv-gift-img-${idx}`)?.closest('.sim-card-img-wrap');
    if (wrap) {
      const inputElem = wrap.querySelector('input');
      const inputHtml = inputElem ? inputElem.outerHTML : '';
      if (itemImgUrl) {
        wrap.innerHTML = `
          <div class="gift-slot ${slotClass}" style="width: 100%; height: 100%;">
            ${itemBgUrl ? `<img src="${itemBgUrl}" class="gift-bg-img" alt="Fondo">` : ''}
            <img src="${itemImgUrl}" class="gift-item-img" id="sim-inv-gift-img-${idx}" alt="Gift ${idx}" onclick="openModal('${itemImgUrl}')" style="max-width: 90px; max-height: 90px; object-fit: contain; cursor: zoom-in;">
          </div>
          ${inputHtml}
        `;
      }
    }
  });

  const wrapCarta = document.getElementById('sim-inv-cartas-qty')?.closest('.sim-card-img-wrap');
  if (wrapCarta) {
    const inputElem = wrapCarta.querySelector('input');
    const inputHtml = inputElem ? inputElem.outerHTML : '';
    wrapCarta.innerHTML = `
      <div class="gift-slot bg-gold" style="width: 100%; height: 100%;">
        <img src="${BG_CARTA_URL}" class="gift-bg-img" alt="Fondo Carta">
        <img src="${CARD_WRITE_IMG_URL}" class="gift-item-img" alt="Carta" onclick="openModal('${CARD_WRITE_IMG_URL}')" style="max-width: 90px; max-height: 90px; object-fit: contain; cursor: zoom-in;">
      </div>
      ${inputHtml}
    `;
  }

  const wrapBoleto = document.getElementById('sim-inv-boletos-qty')?.closest('.sim-card-img-wrap');
  if (wrapBoleto) {
    const inputElem = wrapBoleto.querySelector('input');
    const inputHtml = inputElem ? inputElem.outerHTML : '';
    wrapBoleto.innerHTML = `
      <div class="gift-slot bg-purple" style="width: 100%; height: 100%;">
        <img src="${BG_SPECIAL_ITEMS_URL}" class="gift-bg-img" alt="Fondo Ticket">
        <img src="${MOVIE_TICKET_IMG_URL}" class="gift-item-img" alt="Boleto" onclick="openModal('${MOVIE_TICKET_IMG_URL}')" style="max-width: 90px; max-height: 90px; object-fit: contain; cursor: zoom-in;">
      </div>
      ${inputHtml}
    `;
  }

  const wrapNube = document.getElementById('sim-inv-gift-qty-4')?.closest('.sim-card-img-wrap');
  if (wrapNube) {
    const inputElem = wrapNube.querySelector('input');
    const inputHtml = inputElem ? inputElem.outerHTML : '';
    wrapNube.innerHTML = `
      <div class="gift-slot bg-purple" style="width: 100%; height: 100%;">
        <img src="${BG_SPECIAL_ITEMS_URL}" class="gift-bg-img" alt="Fondo Nube">
        <img src="${SIM_NEW_ITEM_1}" class="gift-item-img" id="sim-inv-gift-img-4" alt="Nube" onclick="openModal('${SIM_NEW_ITEM_1}')" style="max-width: 90px; max-height: 90px; object-fit: contain; cursor: zoom-in;">
      </div>
      ${inputHtml}
    `;
  }

  const wrapConcha = document.getElementById('sim-inv-gift-qty-5')?.closest('.sim-card-img-wrap');
  if (wrapConcha) {
    const inputElem = wrapConcha.querySelector('input');
    const inputHtml = inputElem ? inputElem.outerHTML : '';
    wrapConcha.innerHTML = `
      <div class="gift-slot bg-purple" style="width: 100%; height: 100%;">
        <img src="${BG_SPECIAL_ITEMS_URL}" class="gift-bg-img" alt="Fondo Concha">
        <img src="${SIM_NEW_ITEM_2}" class="gift-item-img" id="sim-inv-gift-img-5" alt="Concha" onclick="openModal('${SIM_NEW_ITEM_2}')" style="max-width: 90px; max-height: 90px; object-fit: contain; cursor: zoom-in;">
      </div>
      ${inputHtml}
    `;
  }
}

function simResetAll() {
  const initLevelElem = document.getElementById('sim-init-level');
  const initAfiElem = document.getElementById('sim-init-affinity');
  if (initLevelElem) initLevelElem.value = '1';
  if (initAfiElem) initAfiElem.value = '0';

  if (selectedCharaSim) {
    delete simUserState[selectedCharaSim.chara];
    localStorage.setItem('simUserState', JSON.stringify(simUserState));
  }

  simOnCharacterChange(selectedCharaSim ? selectedCharaSim.chara : charactersData[0].chara);
}

function formatAndValidateSimAffinity(input) {
  if (!input) return;
  let rawValue = input.value.replace(/[^0-9]/g, '');
  if (rawValue === '') {
    input.value = '0';
    guardarEstadoSimActual();
    simRecalcular();
    return;
  }
  let num = parseInt(rawValue, 10);
  const nivelSelect = document.getElementById('sim-init-level');
  const nivel = nivelSelect ? Number(nivelSelect.value) || 1 : 1;

  const reqSubir = nivel < 10 ? EXP_PARA_SUBIR[nivel - 1] : 0;
  const maxPermitido = reqSubir > 0 ? reqSubir - 1 : 0;

  if (num > maxPermitido && maxPermitido >= 0) {
    num = maxPermitido;
  }
  input.value = num.toLocaleString('en-US');
  guardarEstadoSimActual();
  simRecalcular();
}

function simRecalcular() {
  if (!selectedCharaSim) return;

  guardarEstadoSimActual();

  const zeroLvlSim = zeroSkillState[3];
  const maxBondZeroThresholds = { 1: 4, 2: 5, 3: 6, 4: 7, 5: 8 };
  const maxBondZeroLevel = zeroLvlSim > 0 ? (maxBondZeroThresholds[zeroLvlSim] || 0) : 0;
  const afnZeroMeta = maxBondZeroLevel > 0 ? (ACUMULADO_HASTA_NIVEL[maxBondZeroLevel] || 0) : 0;

  const initLevelElem = document.getElementById('sim-init-level');
  const initAfiElem = document.getElementById('sim-init-affinity');

  const initLevel = initLevelElem ? Number(initLevelElem.value) || 1 : 1;
  const rawInitAfi = initAfiElem ? initAfiElem.value.replace(/,/g, '') : '0';
  const initAfi = Number(rawInitAfi) || 0;

  const afiBaseNivel = ACUMULADO_HASTA_NIVEL[initLevel - 1] || 0;
  let afiAcumulada = afiBaseNivel + initAfi;

  function getUnitVal(baseUnit, currentAfi) {
    return (zeroLvlSim > 0 && afnZeroMeta > 0 && currentAfi < afnZeroMeta) ? Math.round(baseUnit * 1.05) : baseUnit;
  }

  const inputCartas = document.getElementById('sim-inv-cartas-qty');
  const inputBoletos = document.getElementById('sim-inv-boletos-qty');
  const inputsRegalos = [
    { input: inputCartas, base: 2000, valElem: document.getElementById('sim-inv-cartas-val') },
    { input: inputBoletos, base: 400, valElem: document.getElementById('sim-inv-boletos-val') }
  ];

  [1, 2, 3].forEach(idx => {
    inputsRegalos.push({
      input: document.getElementById(`sim-inv-gift-qty-${idx}`),
      base: Number(selectedCharaSim[`affinity${idx}`]) || 0,
      valElem: document.getElementById(`sim-inv-gift-val-${idx}`)
    });
  });

  [4, 5].forEach(idx => {
    inputsRegalos.push({
      input: document.getElementById(`sim-inv-gift-qty-${idx}`),
      base: 400,
      valElem: document.getElementById(`sim-inv-gift-val-${idx}`)
    });
  });

  inputsRegalos.forEach(item => {
    if (!item.input) return;
    let cantDeseada = Number(item.input.value) || 0;
    if (cantDeseada <= 0) return;

    let cantUsada = 0;
    for (let r = 0; r < cantDeseada; r++) {
      if (afiAcumulada >= AFINIDAD_MAX) break;
      const unitVal = getUnitVal(item.base, afiAcumulada);
      if (afiAcumulada + unitVal > AFINIDAD_MAX) {
        if (afiAcumulada < AFINIDAD_MAX) {
          afiAcumulada = AFINIDAD_MAX;
          cantUsada++;
        }
        break;
      }
      afiAcumulada += unitVal;
      cantUsada++;
    }

    if (cantUsada !== cantDeseada) {
      item.input.value = cantUsada;
    }
  });

  if (afiAcumulada > AFINIDAD_MAX) afiAcumulada = AFINIDAD_MAX;

  inputsRegalos.forEach(item => {
    if (item.valElem) {
      const unitVal = getUnitVal(item.base, afiAcumulada);
      item.valElem.innerHTML = `<img src="${AFFINITY_ICON_URL}" class="affinity-icon" alt="Affinity"> ${unitVal}`;
    }
  });

  const res = calcularNivelYRestante(afiAcumulada);

  const levelBadge = document.getElementById('sim-level-badge');
  const expSub = document.getElementById('sim-exp-sub');
  const circleFill = document.getElementById('sim-circle-fill');

  if (levelBadge) levelBadge.innerText = res.nivel;

  if (expSub) {
    if (res.nivel >= 10) {
      expSub.innerText = res.sobra > 0 ? `+${res.sobra.toLocaleString('en-US')} (MAX)` : `0 (MAX)`;
    } else {
      expSub.innerText = `${res.sobra.toLocaleString('en-US')} / ${res.reqNivel.toLocaleString('en-US')}`;
    }
  }

  let pctNivel = 0;
  if (res.nivel >= 10) {
    pctNivel = 1;
  } else {
    pctNivel = Math.min(1, Math.max(0, res.sobra / res.reqNivel));
  }

  const circumference = 175.9;
  const offset = circumference - (pctNivel * circumference);

  if (circleFill) {
    circleFill.style.strokeDashoffset = offset;

    if (res.nivel >= 1 && res.nivel <= 3) {
      circleFill.style.stroke = '#06b6d4';
    } else if (res.nivel >= 4 && res.nivel <= 5) {
      circleFill.style.stroke = '#22c55e';
    } else if (res.nivel >= 6 && res.nivel <= 9) {
      circleFill.style.stroke = '#eab308';
    } else if (res.nivel >= 10) {
      circleFill.style.stroke = '#f97316';
    }
  }
}

function simEnviarDatos() {
  if (!selectedCharaSim) return;

  const zeroLvlSim = zeroSkillState[3];
  const maxBondZeroThresholds = { 1: 4, 2: 5, 3: 6, 4: 7, 5: 8 };
  const maxBondZeroLevel = zeroLvlSim > 0 ? (maxBondZeroThresholds[zeroLvlSim] || 0) : 0;
  const afnZeroMeta = maxBondZeroLevel > 0 ? (ACUMULADO_HASTA_NIVEL[maxBondZeroLevel] || 0) : 0;

  const initLevelElem = document.getElementById('sim-init-level');
  const initAfiElem = document.getElementById('sim-init-affinity');
  const initLevel = initLevelElem ? Number(initLevelElem.value) || 1 : 1;
  const rawInitAfi = initAfiElem ? initAfiElem.value.replace(/,/g, '') : '0';
  const initAfi = Number(rawInitAfi) || 0;

  const afiBaseNivel = ACUMULADO_HASTA_NIVEL[initLevel - 1] || 0;
  let afiAcumulada = afiBaseNivel + initAfi;

  function sumarConBuffSim(cantidad, baseUnit) {
    if (cantidad <= 0) return;
    for (let r = 0; r < cantidad; r++) {
      const bufeadaUnit = (zeroLvlSim > 0 && afnZeroMeta > 0 && afiAcumulada < afnZeroMeta) ? Math.round(baseUnit * 1.05) : baseUnit;
      afiAcumulada += bufeadaUnit;
    }
  }

  const invCartas = Number(document.getElementById('sim-inv-cartas-qty')?.value) || 0;
  sumarConBuffSim(invCartas, 2000);

  const invBoletos = Number(document.getElementById('sim-inv-boletos-qty')?.value) || 0;
  sumarConBuffSim(invBoletos, 400);

  [1, 2, 3].forEach(idx => {
    const invCant = Number(document.getElementById(`sim-inv-gift-qty-${idx}`)?.value) || 0;
    const baseAfiUnit = Number(selectedCharaSim[`affinity${idx}`]) || 0;
    sumarConBuffSim(invCant, baseAfiUnit);
  });

  [4, 5].forEach(idx => {
    const invCant = Number(document.getElementById(`sim-inv-gift-qty-${idx}`)?.value) || 0;
    const baseAfiUnit = 400;
    sumarConBuffSim(invCant, baseAfiUnit);
  });

  if (afiAcumulada > AFINIDAD_MAX) afiAcumulada = AFINIDAD_MAX;

  const res = calcularNivelYRestante(afiAcumulada);

  if (typeof onCharacterChangeTab2 === 'function') {
    onCharacterChangeTab2(selectedCharaSim.chara);
  }

  const p2Nivel = document.getElementById('p2-nivel');
  const p2Afiactual = document.getElementById('p2-afiactual');
  if (p2Nivel) p2Nivel.value = res.nivel;
  if (p2Afiactual) p2Afiactual.value = res.sobra.toLocaleString('en-US');

  if (typeof guardarEstadoTab2Actual === 'function') {
    guardarEstadoTab2Actual();
  }

  const tabCalcBtn = document.querySelectorAll('.nav-sidebar-btn')[2];
  if (tabCalcBtn) {
    switchTab('tab-calcular', tabCalcBtn);
  }

  if (typeof recalculateTab2 === 'function') {
    recalculateTab2();
  }
}