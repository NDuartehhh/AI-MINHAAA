/* ===== Bolha de porcentagem acima do polegar ===== */
(function () {
  const bubble = document.createElement('div');
  bubble.className = 'bubble-tip';
  document.body.appendChild(bubble);
  let hideT = null;

  function showBubbleFor(range) {
    const rect = range.getBoundingClientRect();
    const min = Number(range.min || 0);
    const max = Number(range.max || 100);
    const val = Number(range.value);
    const ratio = (val - min) / (max - min);

    // posição do polegar considerando 14px de thumb
    const thumbW = 14;
    const x = rect.left + window.scrollX + ratio * (rect.width - thumbW) + thumbW / 2;
    const y = rect.top + window.scrollY - 8;

    bubble.textContent = `${Math.round(val)}%`;
    bubble.style.left = `${x}px`;
    bubble.style.top  = `${y}px`;
    bubble.classList.add('show');

    if (hideT) clearTimeout(hideT);
    hideT = setTimeout(() => bubble.classList.remove('show'), 900);
  }

  document.querySelectorAll('.range').forEach(r => {
    r.addEventListener('input', () => showBubbleFor(r));
    r.addEventListener('pointerdown', () => showBubbleFor(r));
    r.addEventListener('change', () => showBubbleFor(r));
  });
})();

/* ===== Reset: volta sliders ao data-default e mantém o toggle em ON ===== */
document.getElementById('reset-values')?.addEventListener('click', () => {
  document.querySelectorAll('.range').forEach(r => {
    const d = r.getAttribute('data-default') || '50';
    r.value = d;
    // dispara atualização da bolha rapidinho
    const evt = new Event('input', { bubbles: true });
    r.dispatchEvent(evt);
  });
});

/* Placeholder para escolher modelo (se desejar integrar depois) */
document.getElementById('model-btn')?.addEventListener('click', () => {
  console.log('abrir seleção de modelo');
});

const vp=document.getElementById('voice-panel');
document.querySelector('.side-select').onclick=()=>vp.classList.add('open');
document.getElementById('vp-back').onclick=()=>vp.classList.remove('open');
