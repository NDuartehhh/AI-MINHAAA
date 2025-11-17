// dropdown de modos
const modeBtn  = document.getElementById('mode-btn');
const modeMenu = document.getElementById('mode-menu');

if (modeBtn && modeMenu) {
  modeBtn.addEventListener('click', () => {
    const isHidden = modeMenu.classList.toggle('hidden');
    modeBtn.setAttribute('aria-expanded', String(!isHidden));
  });

  modeMenu.querySelectorAll('button').forEach(btn => {
    btn.addEventListener('click', () => {
      const label = btn.dataset.mode || btn.textContent.trim();
      modeBtn.innerHTML = `<i class="fa-solid fa-paper-plane"></i><span class="ml-2">${label}</span><i class="fa-solid fa-chevron-down ml-2 text-[12px] opacity-80"></i>`;
      modeMenu.classList.add('hidden');
    });
  });

  document.addEventListener('click', (e) => {
    if (!modeMenu.contains(e.target) && !modeBtn.contains(e.target)) {
      modeMenu.classList.add('hidden');
    }
  });
}

// botão de gravação (liga/desliga equalizer)
const mic = document.getElementById('mic-btn');
if (mic) {
  mic.addEventListener('click', () => {
    const on = mic.classList.toggle('active');
    mic.setAttribute('aria-pressed', String(on));
    const input = document.getElementById('voice-input');
    if (input) input.placeholder = on ? 'Ouvindo… fale agora' : 'Digite sua mensagem';
  });
}
