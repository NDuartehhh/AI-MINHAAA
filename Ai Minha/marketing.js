// ações simples para deixar a UI viva (sem backend ainda)
(function () {
  // copiar texto dos inputs com botão de cópia
  document.querySelectorAll('.mp-input-with-icon .ghost-ico').forEach(btn => {
    btn.addEventListener('click', () => {
      const input = btn.parentElement.querySelector('input');
      if (!input) return;
      navigator.clipboard.writeText(input.value || '');
      btn.classList.add('ring');
      setTimeout(() => btn.classList.remove('ring'), 700);
    });
  });

  // submit do prompt inferior (por enquanto apenas decorativo)
  const form = document.getElementById('marketing-form');
  form?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const prompt = document.getElementById('prompt')?.value?.trim() || '';
    if (!prompt) return;

    try {
      const res = await fetch('marketing.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt })
      });
      const data = await res.json();
      console.log('Servidor:', data);
      alert('Brief de marketing criado! (mock)');
    } catch (err) {
      console.error(err);
      alert('Falha ao criar brief (mock).');
    }
  });
})();
