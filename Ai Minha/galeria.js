(function () {
  const masonry = document.getElementById('masonry');

  // VIEWER elements
  const viewer = document.getElementById('viewer');
  const vClose = document.getElementById('viewer-close');
  const vPrev  = document.getElementById('viewer-prev');
  const vNext  = document.getElementById('viewer-next');
  const vMedia = document.getElementById('viewer-media');
  const vAvatar= document.getElementById('v-avatar');
  const vName  = document.getElementById('v-name');
  const vDate  = document.getElementById('v-date');
  const vLikes = document.getElementById('v-likes');
  const vLike  = document.getElementById('v-like');
  const vPrompt= document.getElementById('v-prompt');
  const vChips = document.getElementById('v-chips');

  let items = [];       // lista renderizada (objetos)
  let currentIndex = 0; // índice aberto no viewer

  const FALLBACK = [
    { src:'https://images.unsplash.com/photo-1519681393784-d120267933ba?q=80&w=1200', prompt:'A cinematic HDR ultra-realistic album cover showing a woman standing in front of a misty city.', creator:'ByteWebTheStyle', likes:55, model:'Lucid Origin', size:'1600×896', date:'Yesterday' },
    { src:'https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=1200', prompt:'Portrait lit by teal rim light, soft bokeh, 85mm look.', creator:'NovaLab', likes:88, model:'Nano Banana', size:'1536×1024', date:'Yesterday' },
    { src:'https://images.unsplash.com/photo-1549880338-65ddcdfd017b?q=80&w=1200', prompt:'Golden leaves in motion, volumetric light through branches.', creator:'Liubov55', likes:41, model:'Motion 1.0', size:'576×1024', date:'Yesterday', type:'video' },
    { src:'https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?q=80&w=1200', prompt:'Cyberpunk portrait, magenta/teal palette.', creator:'ZeroOne', likes:64, model:'Lucid Origin', size:'1600×900', date:'2 days ago' }
  ];

  const isVideo = (src, type) => type === 'video' || /\.(mp4|webm|ogg)$/i.test(src);
  const initials = name => (name?.trim().split(/\s+/)[0]?.[0] || 'A').toUpperCase();

  /* ---------- Overlay (grade) ---------- */
  function overlayHTML(meta){
    const ini = initials(meta.creator);
    return `
      <div class="item-overlay">
        <div class="overlay-top">
          <div class="creator-chip" tabindex="0" role="button" aria-label="Abrir perfil de ${meta.creator}">
            <span class="creator-avatar">${ini}</span>
            <strong style="font-size:13px">${meta.creator}</strong>
          </div>
          <div style="display:flex; gap:8px; align-items:center;">
            <div class="stats-badge"><i class="fa-regular fa-thumbs-up"></i><span style="font-weight:600">${meta.likes||0}</span></div>
            <button class="heart" type="button" aria-pressed="false" aria-label="Favoritar"><i class="fa-regular fa-heart"></i></button>
          </div>
        </div>
        <div class="overlay-body">
          <p class="prompt">${meta.prompt||'AI artwork.'}</p>
          <button class="btn-remix" type="button"><i class="fa-solid fa-wand-magic-sparkles"></i>Remix</button>
        </div>
      </div>`;
  }

  function createItem(meta, index){
    const a = document.createElement('a');
    a.href = meta.src;
    a.className = 'masonry-item';
    a.setAttribute('tabindex','0');
    a.dataset.index = index;

    const media = isVideo(meta.src, meta.type)
      ? `<video src="${meta.src}" muted playsinline></video>`
      : `<img src="${meta.src}" alt="Imagem da comunidade" loading="lazy">`;

    a.innerHTML = media + overlayHTML(meta);

    // abrir viewer
    a.addEventListener('click', (e)=>{
      const t = e.target;
      if (t.closest('.btn-remix') || t.closest('.heart') || t.closest('.creator-chip')) return;
      e.preventDefault();
      openViewer(Number(a.dataset.index));
    });

    // like no overlay
    a.querySelector('.heart')?.addEventListener('click', (e)=>{
      e.stopPropagation();
      const btn = e.currentTarget;
      const active = btn.classList.toggle('active');
      btn.setAttribute('aria-pressed', String(active));
      btn.querySelector('i').className = active ? 'fa-solid fa-heart' : 'fa-regular fa-heart';
    });

    // remix do overlay
    a.querySelector('.btn-remix')?.addEventListener('click',(e)=>{
      e.stopPropagation();
      alert('Remix acionado! Conecte aqui com sua rota de geração.');
    });

    return a;
  }

  function render(list){
    masonry.innerHTML = '';
    list.forEach((meta, i)=> masonry.appendChild(createItem(meta, i)));
  }

  /* ---------- Viewer ---------- */
  function buildChips(meta){
    const chips = [];
    if (meta.model) chips.push(`<span class="chip"><i class="fa-solid fa-microchip"></i> ${meta.model}</span>`);
    if (meta.size) chips.push(`<span class="chip"><i class="fa-regular fa-image"></i> ${meta.size}</span>`);
    return chips.join('');
  }

  function mountMedia(meta){
    const frame = document.createElement('div');
    frame.className = 'frame';
    if (isVideo(meta.src, meta.type)) {
      frame.innerHTML = `<video src="${meta.src}" controls playsinline></video>`;
    } else {
      frame.innerHTML = `<img src="${meta.src}" alt="Preview">`;
    }
    vMedia.innerHTML = '';
    vMedia.appendChild(frame);
  }

  function populateSide(meta){
    vAvatar.textContent = initials(meta.creator);
    vName.textContent   = meta.creator || 'Creator';
    vDate.textContent   = meta.date || '—';
    vLikes.textContent  = meta.likes || 0;
    vPrompt.textContent = meta.prompt || '—';
    vChips.innerHTML    = buildChips(meta);
    // estado do like (mock)
    vLike.setAttribute('aria-pressed','false');
    vLike.querySelector('i').className = 'fa-regular fa-heart';
  }

  function openViewer(index){
    currentIndex = index;
    const meta = items[currentIndex];
    mountMedia(meta);
    populateSide(meta);
    viewer.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
  }

  function closeViewer(){
    viewer.classList.add('hidden');
    document.body.style.overflow = '';
    vMedia.innerHTML = '';
  }

  function nav(dir){
    if (!items.length) return;
    currentIndex = (currentIndex + dir + items.length) % items.length;
    openViewer(currentIndex);
  }

  // listeners viewer
  vClose?.addEventListener('click', closeViewer);
  vPrev?.addEventListener('click', ()=>nav(-1));
  vNext?.addEventListener('click', ()=>nav(1));
  viewer?.addEventListener('click',(e)=>{ if (e.target === viewer) closeViewer(); });
  document.addEventListener('keydown',(e)=>{
    if (viewer.classList.contains('hidden')) return;
    if (e.key === 'Escape') closeViewer();
    if (e.key === 'ArrowLeft') nav(-1);
    if (e.key === 'ArrowRight') nav(1);
  });
  vLike?.addEventListener('click',()=>{
    const active = vLike.getAttribute('aria-pressed') === 'true';
    vLike.setAttribute('aria-pressed', String(!active));
    vLike.querySelector('i').className = active ? 'fa-regular fa-heart' : 'fa-solid fa-heart';
  });

  /* ---------- Carregamento ---------- */
  async function load(){
    try{
      const res = await fetch('gallery.php', { cache: 'no-store' });
      if(!res.ok) throw new Error('HTTP '+res.status);
      const data = await res.json();

      // Aceita: {images:[string|{...}]}
      let list = Array.isArray(data?.images) ? data.images : [];
      items = list.map(x => (typeof x === 'string' ? {src:x} : x)).filter(Boolean);
      if (!items.length) items = FALLBACK;
    }catch{ items = FALLBACK; }

    render(items);
  }

  load();
})();
