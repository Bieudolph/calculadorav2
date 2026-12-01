function renderDotaCarousel(charactersData) {
  const carousel = document.getElementById('dotaCarousel');
  if (!carousel) return;
  carousel.innerHTML = '';

  let wrapper = carousel.closest('.dota-carousel-wrapper');
  if (!wrapper) return;

  let dotsContainer = wrapper.querySelector('.dota-pagination-dots');
  if (!dotsContainer) {
    dotsContainer = document.createElement('div');
    dotsContainer.className = 'dota-pagination-dots';
    const footerAction = wrapper.querySelector('.dota-footer-action');
    if (footerAction) {
      footerAction.before(dotsContainer);
    } else {
      wrapper.appendChild(dotsContainer);
    }
  }
  dotsContainer.innerHTML = '';

  charactersData.forEach((char, index) => {
    const card = document.createElement('div');
    card.className = `dota-card ${index === 0 ? 'active' : ''}`;
    card.dataset.index = index;
    card.dataset.characterName = char.chara;
    card.style.animationDelay = `${index * 0.05}s`;

    if (char.color_elemento) {
      const rawColor = char.color_elemento.toString().trim();
      const resolvedColor = COLOR_MAP[rawColor.toLowerCase()] || rawColor;
      card.style.setProperty('--active-glow-color', resolvedColor);
    }

    const imgUrl = getDirectImageUrl(char.pj_base_full || char.img_default);
    const esperTypeImgUrl = getDirectImageUrl(char.esper_type_img);

    const skill1 = getDirectImageUrl(char.skill_icon_1);
    const skill2 = getDirectImageUrl(char.skill_icon_2);
    const skill3 = getDirectImageUrl(char.skill_icon_3);
    const skill4 = getDirectImageUrl(char.skill_icon_4);

    card.innerHTML = `
        <div class="dota-card-header">
            <span class="dota-card-title">${char.chara}</span>
            <span class="dota-attribute-placeholder" title="${char.esper_type_name || 'Tipo de Esper'}">
              ${esperTypeImgUrl ? `<img src="${esperTypeImgUrl}" alt="Esper Type" draggable="false" style="width:100%; height:100%; object-fit:contain; border-radius:50%;">` : ''}
            </span>
        </div>
        <div class="dota-card-img-container">
            <img src="${imgUrl}" alt="${char.chara}" draggable="false" onerror="this.src='https://via.placeholder.com/200x400?text=No+Image'">
        </div>
        <div class="dota-skills-container">
            <div class="dota-skill-slot">${skill1 ? `<img src="${skill1}" alt="Skill 1" draggable="false" style="width:100%; height:100%; object-fit:cover; border-radius:4px;">` : ''}</div>
            <div class="dota-skill-slot">${skill2 ? `<img src="${skill2}" alt="Skill 2" draggable="false" style="width:100%; height:100%; object-fit:cover; border-radius:4px;">` : ''}</div>
            <div class="dota-skill-slot">${skill3 ? `<img src="${skill3}" alt="Skill 3" draggable="false" style="width:100%; height:100%; object-fit:cover; border-radius:4px;">` : ''}</div>
            <div class="dota-skill-slot">${skill4 ? `<img src="${skill4}" alt="Skill 4" draggable="false" style="width:100%; height:100%; object-fit:cover; border-radius:4px;">` : ''}</div>
        </div>
    `;

    card.addEventListener('click', () => {
      const cards = carousel.querySelectorAll('.dota-card');
      cards.forEach(c => c.classList.remove('active'));
      card.classList.add('active');
      card.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
      actualizarDotsActivos(index);
    });

    carousel.appendChild(card);

    const dot = document.createElement('div');
    dot.className = `dota-dot ${index === 0 ? 'active' : ''}`;
    dot.addEventListener('click', () => {
      const targetCard = carousel.querySelectorAll('.dota-card')[index];
      if (targetCard) {
        carousel.querySelectorAll('.dota-card').forEach(c => c.classList.remove('active'));
        targetCard.classList.add('active');
        targetCard.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
        actualizarDotsActivos(index);
      }
    });
    dotsContainer.appendChild(dot);
  });

  setupCarouselInteractivity(carousel);
}

function actualizarDotsActivos(activeIndex) {
  const dots = document.querySelectorAll('.dota-dot');
  dots.forEach((dot, idx) => {
    if (idx === activeIndex) {
      dot.classList.add('active');
    } else {
      dot.classList.remove('active');
    }
  });
}

function scrollCarouselManual(direccion) {
  const carousel = document.getElementById('dotaCarousel');
  if (!carousel) return;
  const scrollAmount = direccion * 280;
  carousel.scrollBy({ left: scrollAmount, behavior: 'smooth' });
  setTimeout(updateActiveCardFromScroll, 200);
}

function updateActiveCardFromScroll() {
  const carousel = document.getElementById('dotaCarousel');
  if (!carousel) return;
  const cards = carousel.querySelectorAll('.dota-card');
  const carouselRect = carousel.getBoundingClientRect();
  const carouselCenter = carouselRect.left + carouselRect.width / 2;

  let closestCard = null;
  let minDistance = Infinity;
  let closestIndex = 0;

  cards.forEach((card, index) => {
    const cardRect = card.getBoundingClientRect();
    const cardCenter = cardRect.left + cardRect.width / 2;
    const distance = Math.abs(carouselCenter - cardCenter);

    if (distance < minDistance) {
      minDistance = distance;
      closestCard = card;
      closestIndex = index;
    }
  });

  if (closestCard) {
    cards.forEach(c => c.classList.remove('active'));
    closestCard.classList.add('active');
    actualizarDotsActivos(closestIndex);
  }
}

function setupCarouselButtons() {
  const carousel = document.getElementById('dotaCarousel');
  const btnRandom = document.querySelector('.btn-random');
  const btnLockIn = document.getElementById('btnLockIn');

  if (btnRandom && carousel) {
    btnRandom.addEventListener('click', () => {
      const cards = carousel.querySelectorAll('.dota-card');
      if (cards.length === 0) return;

      const randomIndex = Math.floor(Math.random() * cards.length);
      const targetCard = cards[randomIndex];

      cards.forEach(c => c.classList.remove('active'));
      targetCard.classList.add('active');
      actualizarDotsActivos(randomIndex);

      targetCard.scrollIntoView({
        behavior: 'smooth',
        inline: 'center',
        block: 'nearest'
      });
    });
  }

  if (btnLockIn) {
    btnLockIn.addEventListener('click', () => {
      const activeCard = document.querySelector('.dota-card.active');
      if (!activeCard) return;

      const characterName = activeCard.dataset.characterName;

      const tabPersonajeBtn = document.querySelectorAll('.nav-sidebar-btn')[1];
      if (tabPersonajeBtn) {
        switchTab('tab-personaje', tabPersonajeBtn);
      }

      if (typeof onCharacterChangeTab1 === 'function') onCharacterChangeTab1(characterName);
      if (typeof onCharacterChangeTab2 === 'function') onCharacterChangeTab2(characterName);
    });
  }
}

function setupCarouselInteractivity(carousel) {
  let isDown = false;
  let startX;
  let scrollLeft;
  let velocity = 0;
  let lastX = 0;
  let lastTime = Date.now();
  let momentumID = null;

  function updateActiveCard() {
    const cards = carousel.querySelectorAll('.dota-card');
    const carouselRect = carousel.getBoundingClientRect();
    const carouselCenter = carouselRect.left + carouselRect.width / 2;

    let closestCard = null;
    let minDistance = Infinity;
    let closestIndex = 0;

    cards.forEach((card, index) => {
      const cardRect = card.getBoundingClientRect();
      const cardCenter = cardRect.left + cardRect.width / 2;
      const distance = Math.abs(carouselCenter - cardCenter);

      if (distance < minDistance) {
        minDistance = distance;
        closestCard = card;
        closestIndex = index;
      }
    });

    if (closestCard) {
      cards.forEach(c => c.classList.remove('active'));
      closestCard.classList.add('active');
      actualizarDotsActivos(closestIndex);
    }
  }

  function applyMomentum() {
    if (Math.abs(velocity) > 0.5) {
      carousel.scrollLeft -= velocity * 12;
      velocity *= 0.92;
      updateActiveCard();
      momentumID = requestAnimationFrame(applyMomentum);
    } else {
      updateActiveCard();
      const activeCard = carousel.querySelector('.dota-card.active');
      if (activeCard) {
        activeCard.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
      }
    }
  }

  carousel.addEventListener('mousedown', (e) => {
    isDown = true;
    carousel.classList.add('active-dragging');
    startX = e.pageX - carousel.offsetLeft;
    scrollLeft = carousel.scrollLeft;

    lastX = e.pageX;
    lastTime = Date.now();
    velocity = 0;

    cancelAnimationFrame(momentumID);
  });

  carousel.addEventListener('mouseleave', () => {
    if (!isDown) return;
    isDown = false;
    carousel.classList.remove('active-dragging');
    applyMomentum();
  });

  carousel.addEventListener('mouseup', () => {
    if (!isDown) return;
    isDown = false;
    carousel.classList.remove('active-dragging');
    applyMomentum();
  });

  carousel.addEventListener('mousemove', (e) => {
    if (!isDown) return;
    e.preventDefault();
    const x = e.pageX - carousel.offsetLeft;
    const walk = (x - startX) * 1.5;
    carousel.scrollLeft = scrollLeft - walk;

    const now = Date.now();
    const dt = now - lastTime;
    if (dt > 0) {
      const dx = e.pageX - lastX;
      velocity = dx / dt;
    }
    lastX = e.pageX;
    lastTime = now;

    updateActiveCard();
  });

  carousel.addEventListener('wheel', (e) => {
    e.preventDefault();
    cancelAnimationFrame(momentumID);
    const scrollAmount = e.deltaY > 0 ? 280 : -280;
    carousel.scrollBy({ left: scrollAmount, behavior: 'smooth' });

    setTimeout(updateActiveCard, 150);
  }, { passive: false });
}

function switchTab(tabId, btnElement, saveState = true) {
  closeAllSaveReportMenus();
  closeAllFilterMenus();

  document.querySelectorAll('.tab-content').forEach(el => el.classList.remove('active'));
  document.querySelectorAll('.nav-sidebar-btn').forEach(el => el.classList.remove('active'));

  const targetTab = document.getElementById(tabId);
  if (targetTab) targetTab.classList.add('active');
  if (btnElement) btnElement.classList.add('active');

  if (tabId === 'tab-reporte-v2' && typeof renderReporteV2 === 'function') {
    renderReporteV2();
  }

  if (saveState) {
    localStorage.setItem('lastActiveTab', tabId);
  }
}