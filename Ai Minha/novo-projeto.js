(function () {
  const $ = (sel, ctx=document) => ctx.querySelector(sel);
  const $$ = (sel, ctx=document) => Array.from(ctx.querySelectorAll(sel));

  // ===== Tabs =====
  const tabs = $$(".np-tab");
  const sections = {
    arquivos: $('[data-section="arquivos"]'),
    conversas: $('[data-section="conversas"]')
  };

  function showTab(name){
    tabs.forEach(t => {
      const active = t.dataset.tab === name;
      t.classList.toggle("is-active", active);
      t.setAttribute("aria-selected", active ? "true" : "false");
    });
    sections.arquivos.hidden = (name !== "arquivos");
    sections.conversas.hidden = (name !== "conversas");
  }

  tabs.forEach(t => t.addEventListener("click", () => showTab(t.dataset.tab)));
  showTab("arquivos");

  // ===== Dropdown modo (composer) =====
  const modeBtn = $("#npModeBtn");
  const modeMenu = $("#npModeMenu");
  const modeLabel = $("#npModeLabel");

  function toggleMenu(open){
    const isOpen = open ?? modeMenu.hidden;
    modeMenu.hidden = !isOpen;
    modeBtn.setAttribute("aria-expanded", String(isOpen));
  }
  modeBtn.addEventListener("click", () => toggleMenu());
  document.addEventListener("click", (e) => {
    if (!modeBtn.contains(e.target) && !modeMenu.contains(e.target)) toggleMenu(false);
  });
  $$("#npModeMenu li").forEach(li => {
    li.addEventListener("click", () => {
      $$("#npModeMenu li").forEach(i => i.setAttribute("aria-selected","false"));
      li.setAttribute("aria-selected","true");
      modeLabel.textContent = li.dataset.mode;
      toggleMenu(false);
    });
  });

  // ===== Sidebar: botões do topo =====
  const sbMenuBtn  = $("#sbMenuBtn");
  const sbMenu     = $("#sbMenu");
  const sbPrefsBtn = $("#sbPrefsBtn");
  const sbPrefs    = $("#sbPrefs");

  function closeAllSideMenus(){
    sbMenu.hidden  = true;  sbMenuBtn.setAttribute("aria-expanded","false");
    sbPrefs.hidden = true;  sbPrefsBtn.setAttribute("aria-expanded","false");
  }

  sbMenuBtn.addEventListener("click", (e) => {
    const open = sbMenu.hidden;
    closeAllSideMenus();
    sbMenu.hidden = !open;
    sbMenuBtn.setAttribute("aria-expanded", String(open));
  });

  sbPrefsBtn.addEventListener("click", (e) => {
    const open = sbPrefs.hidden;
    closeAllSideMenus();
    sbPrefs.hidden = !open;
    sbPrefsBtn.setAttribute("aria-expanded", String(open));
  });

  document.addEventListener("click", (e) => {
    const inside = sbMenuBtn.contains(e.target) || sbMenu.contains(e.target)
                || sbPrefsBtn.contains(e.target) || sbPrefs.contains(e.target);
    if (!inside) closeAllSideMenus();
  });

  // Ações do menu (exemplo simples)
  sbMenu?.addEventListener("click", (e) => {
    const btn = e.target.closest(".sb-pop-item");
    if (!btn) return;
    const act = btn.dataset.action;
    if (act === "novo") {
      // aqui você pode navegar para /novo-projeto
      console.log("Novo projeto");
    } else if (act === "ver") {
      console.log("Ver todos os projetos");
    } else if (act === "config") {
      console.log("Abrir configurações");
    }
    closeAllSideMenus();
  });

  // Preferências rápidas (apenas console/log de exemplo)
  $("#prefDark")?.addEventListener("change", (e) => {
    console.log("Tema escuro:", e.target.checked);
  });
  $("#prefReduce")?.addEventListener("change", (e) => {
    console.log("Reduzir animações:", e.target.checked);
  });

  // ===== Envio (demo) =====
  const form = $("#npComposer");
  const input = $("#npInput");

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!input.value.trim()) return;

    const data = new FormData(form);
    try{
      const res = await fetch(form.action, { method: "POST", body: data });
      await res.json();
      input.value = "";
    }catch(err){
      console.error(err);
    }
  });
})();
