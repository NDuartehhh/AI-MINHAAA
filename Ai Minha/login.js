// login.js — lógica de UI + simulação de backend

const qs = (s, root=document) => root.querySelector(s);
const qsa = (s, root=document) => Array.from(root.querySelectorAll(s));

// Abas
qsa('.tab').forEach(btn => {
  btn.addEventListener('click', () => {
    qsa('.tab').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');

    qsa('.form').forEach(f => f.classList.remove('active'));
    const target = btn.getAttribute('data-tab');
    qs(`#${target}Form`).classList.add('active');
  });
});

qs('#goSignup').addEventListener('click', (e)=>{
  e.preventDefault();
  qs('.tab[data-tab="signup"]').click();
});

qs('#goLogin').addEventListener('click', (e)=>{
  e.preventDefault();
  qs('.tab[data-tab="login"]').click();
});

// Mostrar/ocultar senha
qsa('.eye').forEach((eye)=>{
  eye.addEventListener('click', ()=>{
    const input = qs(eye.getAttribute('data-target'));
    if(!input) return;
    input.type = input.type === 'password' ? 'text' : 'password';
  });
});

// Login social (simulado)
qsa('.social').forEach(btn=>{
  btn.addEventListener('click', async ()=>{
    const provider = btn.dataset.provider;
    alert(`(Demo) Logging in with ${provider}...`);
    // Produção: redirecionar para OAuth:
    // window.location.href = `/login.php?action=oauth&provider=${provider}`;
  });
});

// LOGIN submit
qs('#loginForm').addEventListener('submit', async (e)=>{
  e.preventDefault();
  const payload = {
    email: qs('#loginEmail').value.trim(),
    password: qs('#loginPassword').value
  };

  const res = await fetch('login.php?action=login', {
    method: 'POST',
    headers: {'Content-Type':'application/json'},
    body: JSON.stringify(payload)
  }).catch(()=>null);

  if(!res){ return toast('Servidor indisponível (demo)'); }
  const data = await res.json();
  if(data.success){
    toast('Bem-vindo!');
  }else{
    toast(data.message || 'Credenciais inválidas');
  }
});

// SIGNUP submit
qs('#signupForm').addEventListener('submit', async (e)=>{
  e.preventDefault();
  const pass = qs('#suPass').value;
  const pass2 = qs('#suPass2').value;
  if(pass !== pass2) return toast('As senhas não coincidem');

  const payload = {
    name: qs('#suName').value.trim(),
    dob: qs('#suDob').value,
    gmail: qs('#suGmail').value.trim(),
    phone: qs('#suPhone').value.trim(),
    password: pass
  };

  const res = await fetch('login.php?action=signup', {
    method: 'POST',
    headers: {'Content-Type':'application/json'},
    body: JSON.stringify(payload)
  }).catch(()=>null);

  if(!res){ return toast('Servidor indisponível (demo)'); }
  const data = await res.json();
  if(data.success){
    toast('Conta criada! Faça login.');
    qs('.tab[data-tab="login"]').click();
  }else{
    toast(data.message || 'Não foi possível cadastrar');
  }
});

// Toast simples
function toast(msg){
  let el = qs('#toast');
  if(!el){
    el = document.createElement('div');
    el.id = 'toast';
    Object.assign(el.style, {
      position:'fixed', left:'50%', bottom:'24px', transform:'translateX(-50%)',
      background:'#111', color:'#fff', padding:'12px 16px', borderRadius:'12px',
      boxShadow:'0 10px 30px rgba(0,0,0,.35)', zIndex:9999, fontWeight:'700'
    });
    document.body.appendChild(el);
  }
  el.textContent = msg;
  el.style.opacity = '1';
  setTimeout(()=>{ el.style.transition='opacity .5s'; el.style.opacity='0';}, 1800);
}
