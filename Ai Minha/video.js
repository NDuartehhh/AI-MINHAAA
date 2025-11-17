// video.js
(() => {
  /* =============================================
   *   LÓGICA DE GERAÇÃO (PHP / API)
   * ===========================================*/
  const genBtn = document.getElementById('btn-generate');
  const list = document.getElementById('video-list');

  if (genBtn && list) {
    genBtn.addEventListener('click', async () => {
      const input = document.querySelector('.vm-prompt-input');
      const prompt = (input?.value || '').trim();
      if (!prompt) return;

      genBtn.disabled = true;
      genBtn.style.opacity = '.7';

      try {
        const res = await fetch('video.php', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ prompt })
        });

        const data = await res.json();
        const grid = list.querySelector('.video-grid');
        const url =
          data.thumbnail ||
          'https://images.unsplash.com/photo-1606115915090-1c1be1021ff1?q=60&w=600';

        const card = document.createElement('article');
        card.className = 'video-card';
        card.innerHTML = `
          <img src="${url}" class="video-thumb" alt="">
          <div class="video-meta">
            <h3 class="video-name">${prompt.slice(0, 50)}</h3>
            <p class="video-info">Motion 2.0 • 720p</p>
          </div>
        `;
        grid.prepend(card);
      } catch (err) {
        console.error(err);
        alert('Erro ao gerar vídeo.');
      } finally {
        genBtn.disabled = false;
        genBtn.style.opacity = '1';
      }
    });
  }

  /* =============================================
   *        ABAS LATERAIS (MOTION / ELEMENTS)
   * ===========================================*/
  const motionPanel = document.getElementById('motion-panel');
  const elementsPanel = document.getElementById('elements-panel');

  const motionTrigger = document.getElementById('motion-trigger');
  const elementsTrigger = document.getElementById('elements-trigger');

  const motionClose = document.getElementById('motion-close');
  const elementsClose = document.getElementById('elements-close');

  const allPanels = [motionPanel, elementsPanel];

  function openPanel(panel) {
    allPanels.forEach((p) => {
      if (!p) return;
      if (p === panel) {
        p.classList.add('panel-open');
        p.setAttribute('aria-hidden', 'false');
      } else {
        p.classList.remove('panel-open');
        p.setAttribute('aria-hidden', 'true');
      }
    });
  }

  function closePanels() {
    allPanels.forEach((p) => {
      if (!p) return;
      p.classList.remove('panel-open');
      p.setAttribute('aria-hidden', 'true');
    });
  }

  if (motionTrigger) {
    motionTrigger.addEventListener('click', () => openPanel(motionPanel));
  }

  if (elementsTrigger) {
    elementsTrigger.addEventListener('click', () => openPanel(elementsPanel));
  }

  if (motionClose) {
    motionClose.addEventListener('click', closePanels);
  }
  if (elementsClose) {
    elementsClose.addEventListener('click', closePanels);
  }

  // ESC fecha qualquer aba
  document.addEventListener('keydown', (evt) => {
    if (evt.key === 'Escape') {
      closePanels();
    }
  });

  /* =============================================
   *    SELEÇÃO DOS CARDS (MOTION + ELEMENTS)
   * ===========================================*/
  const motionCards = document.querySelectorAll('.motion-card');

  if (motionCards.length) {
    motionCards.forEach((card) => {
      card.addEventListener('click', () => {
        // descobre em qual painel aquele card está
        const parentPanel = card.closest('.side-fly-panel');
        if (!parentPanel) return;

        // todos os cards daquele painel
        const siblings = parentPanel.querySelectorAll('.motion-card');

        siblings.forEach((c) => c.classList.remove('motion-card--active'));
        card.classList.add('motion-card--active');

        // você pode recuperar o valor selecionado assim:
        // const motionId = card.getAttribute('data-motion');
        // const elementId = card.getAttribute('data-motion-element');
        // e incluir isso no body da requisição de geração depois.
      });
    });
  }
})();
