/* Drawer de Modelos — integra com imagem.html (barra direita)
   - Ouve clique no .vmodel-card
   - Injeta (ou busca) o HTML do drawer
   - Abre/fecha com transição
*/
(function(){
  const PANEL_WIDTH = 280; // deve casar com imagem.css  (.img-right-panel { width: 280px; })  :contentReference[oaicite:3]{index=3}

  // cria/injeta o drawer caso não exista
  async function ensureDrawer(){
    let root = document.querySelector('[data-drawer-root]');
    if (root) return root;

    // tente carregar o HTML externo (opcional). Se não houver servidor, fallback inline:
    try{
      const res = await fetch('funcoes-img/modelos.html', {cache:'no-store'});
      if (res.ok){
        const html = await res.text();
        const wrap = document.createElement('div');
        wrap.innerHTML = html;
        document.body.appendChild(wrap.firstElementChild);
        root = document.querySelector('[data-drawer-root]');
      }
    }catch(_){ /* sem servidor, segue fallback */ }

    if (!root){
      // fallback mínimo: cria um container vazio e pede recarregar
      root = document.createElement('div');
      root.className = 'mdl-drawer';
      root.setAttribute('data-drawer-root','');
      root.innerHTML = `
        <div class="mdl-scrim" data-close></div>
        <aside class="mdl-panel"><div style="padding:18px">
          <h2 style="margin:0 0 8px">Models</h2>
          <p>Não foi possível carregar <code>funcoes-img/modelos.html</code>. Verifique o caminho.</p>
          <button data-close>Fechar</button>
        </div></aside>`;
      document.body.appendChild(root);
    }

    // aplica CSS var para a largura da barra
    root.style.setProperty('--panel-w', PANEL_WIDTH + 'px');
    return root;
  }

  // abrir/fechar
  async function openDrawer(){
    const root = await ensureDrawer();
    root.classList.add('is-open');

    // listeners
    root.querySelectorAll('[data-close]').forEach(btn=>{
      btn.addEventListener('click', closeDrawer, {once:true});
    });

    // tabs
    root.querySelectorAll('.mdl-tab').forEach(tab=>{
      tab.addEventListener('click', ()=>{
        root.querySelectorAll('.mdl-tab').forEach(t=>t.classList.remove('is-active'));
        root.querySelectorAll('.mdl-list').forEach(l=>l.classList.remove('is-active'));
        tab.classList.add('is-active');
        const key = tab.getAttribute('data-tab');
        root.querySelector(`.mdl-list[data-list="${key}"]`)?.classList.add('is-active');
      });
    });
  }
  function closeDrawer(){
    const root = document.querySelector('[data-drawer-root]');
    if (root) root.classList.remove('is-open');
  }

  // gatilho: card Model do painel direito  (presente no seu imagem.html)  :contentReference[oaicite:4]{index=4}
  function wireTrigger(){
    const trg = document.querySelector('.vmodel-card'); // “Model / Lucid Origin”
    if (trg){
      trg.style.cursor = 'pointer';
      trg.addEventListener('click', openDrawer);
    }
  }

  // também expõe uma função global caso precise abrir via código
  window.OpenModelsDrawer = openDrawer;

  // init
  if (document.readyState === 'loading'){
    document.addEventListener('DOMContentLoaded', wireTrigger);
  }else{
    wireTrigger();
  }
})();
