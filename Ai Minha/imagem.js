document.addEventListener("DOMContentLoaded", () => {
  /* ============================
     Helper para grupos de toggle
     ============================ */

  function setupToggleGroup(selector) {
    document.querySelectorAll(selector).forEach((group) => {
      const buttons = group.querySelectorAll("button[data-value]");
      buttons.forEach((btn) => {
        btn.addEventListener("click", () => {
          buttons.forEach((b) => b.classList.remove("active"));
          btn.classList.add("active");
        });
      });
    });
  }

  // generation mode, sizes, images, etc
  setupToggleGroup("[data-toggle-group]");

  /* ============================
     PROMPT TABS
     ============================ */

  const promptTabs = document.querySelectorAll(".img-tab");
  promptTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      promptTabs.forEach((t) => t.classList.remove("active"));
      tab.classList.add("active");
      // aqui você pode trocar o comportamento por aba, se quiser depois
    });
  });

  /* ============================
     MODEL PANEL (Model)
     ============================ */

  const modelCardButton = document.getElementById("vmodel-card");
  const modelPanel = document.getElementById("model-panel");
  const modelPanelClose = document.getElementById("model-panel-close");
  const modelTabs = document.querySelectorAll(".model-tab-btn");
  const modelTabPanels = document.querySelectorAll(".model-panel-tab");
  const modelCards = document.querySelectorAll(".model-card, .legacy-card");
  const modelLabelSpan = document.querySelector(".vmodel-value-text");

  function openModelPanel() {
    if (!modelPanel) return;
    modelPanel.classList.add("open");
  }

  function closeModelPanel() {
    if (!modelPanel) return;
    modelPanel.classList.remove("open");
  }

  modelCardButton?.addEventListener("click", openModelPanel);
  modelPanelClose?.addEventListener("click", closeModelPanel);

  // fechar com ESC
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeModelPanel();
      closeDimPanel();
      closeDropdown(promptCard);
      closeDropdown(styleCard);
    }
  });

  // tabs de Model
  modelTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const target = tab.getAttribute("data-model-tab");
      modelTabs.forEach((t) => t.classList.remove("active"));
      tab.classList.add("active");
      modelTabPanels.forEach((panel) => {
        panel.classList.toggle(
          "is-active",
          panel.getAttribute("data-tab") === target
        );
      });
    });
  });

  // seleção de modelo
  modelCards.forEach((card) => {
    card.addEventListener("click", () => {
      const name = card.getAttribute("data-model-name");
      const type = card.getAttribute("data-model-type");

      // remover seleção anterior
      modelCards.forEach((c) =>
        c.classList.remove("model-card--active", "dim-pill--active")
      );
      if (card.classList.contains("legacy-card")) {
        card.classList.add("dim-pill--active");
      } else {
        card.classList.add("model-card--active");
      }

      if (modelLabelSpan && name) {
        modelLabelSpan.textContent = name;
      }

      // se for modelo de vídeo / legacy, você decide depois a lógica
      // por enquanto só fecha o painel
      closeModelPanel();
    });
  });

  /* ============================
     DROPDOWN PROMPT ENHANCE / STYLE
     ============================ */

  const promptCard = document.querySelector('[data-dropdown="promptEnhance"]');
  const styleCard = document.querySelector('[data-dropdown="style"]');

  function attachDropdown(card) {
    if (!card) return;
    const dropdown = card.querySelector(".vcard-dropdown");
    const valueLabel = card.querySelector(".vcard-value");
    const caretBtn = card.querySelector(".vcard-caret");

    function toggleOpen() {
      const isOpen = card.classList.contains("is-open");
      document
        .querySelectorAll(".vcard.is-open")
        .forEach((c) => c.classList.remove("is-open"));
      document
        .querySelectorAll(".vcard .vcard-dropdown")
        .forEach((dd) => (dd.style.display = "none"));

      if (!isOpen && dropdown) {
        card.classList.add("is-open");
        dropdown.style.display = "block";
      }
    }

    function close() {
      card.classList.remove("is-open");
      if (dropdown) dropdown.style.display = "none";
    }

    caretBtn?.addEventListener("click", (e) => {
      e.stopPropagation();
      toggleOpen();
    });

    // clique em qualquer parte do card abre também
    card.addEventListener("click", (e) => {
      // evitar duplo evento quando clicar no botão das opções
      if ((e.target).closest(".vcard-dropdown")) return;
      toggleOpen();
    });

    // selecionar opção
    dropdown?.querySelectorAll("button[data-value]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const value = btn.getAttribute("data-value");
        dropdown
          .querySelectorAll("button")
          .forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        if (valueLabel && value) valueLabel.textContent = value;
        close();
      });
    });

    // clique fora fecha
    document.addEventListener("click", (e) => {
      if (!card.contains(e.target)) {
        close();
      }
    });

    return { close };
  }

  const promptDropdown = attachDropdown(promptCard);
  const styleDropdown = attachDropdown(styleCard);

  function closeDropdown(card) {
    if (!card) return;
    card.classList.remove("is-open");
    const dd = card.querySelector(".vcard-dropdown");
    if (dd) dd.style.display = "none";
  }

  /* ============================
     DIMENSIONS PANEL (Custom)
     ============================ */

  const dimPanel = document.getElementById("dimensions-panel");
  const dimOpenBtn = document.getElementById("vdim-custom-btn");
  const dimCloseBtn = document.getElementById("dim-panel-close");

  const ratioLabel = document.getElementById("dim-ratio-label");
  const dimsLabel = document.getElementById("dim-dimensions-label");
  const ratioSlider = document.getElementById("dim-ratio-slider");

  const dimPills = document.querySelectorAll(".dim-pill");
  const dimCustomToggle = document.getElementById("dim-custom-toggle");
  const dimLockToggle = document.getElementById("dim-lock-toggle");
  const widthInput = document.getElementById("dim-custom-width");
  const heightInput = document.getElementById("dim-custom-height");
  const dimCustomCard = document.querySelector(".dim-card--custom");

  const dimState = {
    ratio: 2.4,
    width: 1584,
    height: 664,
    locked: true,
    customEnabled: true,
  };

  function formatRatio(r) {
    const rounded = Math.round(r * 10) / 10;
    if (Math.abs(rounded - 1) < 0.05) return "1:1";
    return `${rounded.toFixed(1)}:1`;
  }

  function updateLabelsFromState() {
    if (ratioLabel) ratioLabel.textContent = formatRatio(dimState.ratio);
    if (dimsLabel)
      dimsLabel.textContent = `${Math.round(dimState.width)}×${Math.round(
        dimState.height
      )} Pixels`;
    if (widthInput) widthInput.value = Math.round(dimState.width);
    if (heightInput) heightInput.value = Math.round(dimState.height);
  }

  function setFromWH(w, h) {
    if (h <= 0) return;
    dimState.width = w;
    dimState.height = h;
    dimState.ratio = w / h;
    updateLabelsFromState();
  }

  function openDimPanel() {
    if (!dimPanel) return;
    dimPanel.classList.add("open");
  }

  function closeDimPanel() {
    if (!dimPanel) return;
    dimPanel.classList.remove("open");
  }

  dimOpenBtn?.addEventListener("click", () => {
    openDimPanel();
  });

  dimCloseBtn?.addEventListener("click", () => {
    closeDimPanel();
  });

  // Slider Wide/Tall
  ratioSlider?.addEventListener("input", () => {
    // valor 0 -> bem Wide (~3.0), 100 -> Tall (~0.6)
    const v = Number(ratioSlider.value); // 0..100
    const max = 3.0;
    const min = 0.6;
    const ratio = max - ((max - min) * v) / 100;
    const baseHeight = dimState.height || 664;
    const w = ratio * baseHeight;
    setFromWH(w, baseHeight);
  });

  // Presets (Socials, Devices, Film)
  dimPills.forEach((pill) => {
    pill.addEventListener("click", () => {
      const w = Number(pill.getAttribute("data-w") || 1024);
      const h = Number(pill.getAttribute("data-h") || 1024);

      dimPills.forEach((p) => p.classList.remove("dim-pill--active"));
      pill.classList.add("dim-pill--active");

      setFromWH(w, h);
    });
  });

  // Custom resolution toggle
  function updateCustomEnabledUI() {
    if (!dimCustomCard) return;
    if (!dimState.customEnabled) {
      dimCustomCard.classList.add("dim-custom-disabled");
    } else {
      dimCustomCard.classList.remove("dim-custom-disabled");
    }
  }

  dimCustomToggle?.addEventListener("change", () => {
    dimState.customEnabled = dimCustomToggle.checked;
    updateCustomEnabledUI();
  });

  // Cadeado de proporção
  dimLockToggle?.addEventListener("click", () => {
    dimState.locked = !dimState.locked;
    dimLockToggle.classList.toggle("is-unlocked", !dimState.locked);
    dimLockToggle.innerHTML = dimState.locked
      ? '<i class="fa-solid fa-link"></i>'
      : '<i class="fa-solid fa-link-slash"></i>';
  });

  // Inputs W e H
  widthInput?.addEventListener("input", () => {
    if (!dimState.customEnabled) return;
    let w = Number(widthInput.value || "0");
    if (w <= 0) return;
    if (dimState.locked) {
      const h = w / dimState.ratio;
      setFromWH(w, h);
    } else {
      setFromWH(w, dimState.height || 664);
    }
  });

  heightInput?.addEventListener("input", () => {
    if (!dimState.customEnabled) return;
    let h = Number(heightInput.value || "0");
    if (h <= 0) return;
    if (dimState.locked) {
      const w = dimState.ratio * h;
      setFromWH(w, h);
    } else {
      setFromWH(dimState.width || 1584, h);
    }
  });

  // inicial
  updateLabelsFromState();
  updateCustomEnabledUI();
});
