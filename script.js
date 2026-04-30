const WEBHOOK = "https://script.google.com/macros/s/AKfycbySANkv8nF6Nlx33OcN6ITdfgLmafoKNJPywLp07FW1pCfdqoKIAraIiLgKps4EyywBfw/exec";

// Hero load animation
requestAnimationFrame(() => {
  document.querySelector('.hero').classList.add('loaded');
});

// Navigation + progress bar
const nav = document.getElementById('nav');
const progress = document.getElementById('progress');
let ticking = false;

function onScroll() {
  if (ticking) return;
  ticking = true;
  requestAnimationFrame(() => {
    const y = window.scrollY;
    nav.classList.toggle('scrolled', y > 60);
    const h = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.width = (y / h * 100) + '%';
    ticking = false;
  });
}
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

// Reveal animation on scroll
const io = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.classList.add('in');
      io.unobserve(e.target);
    }
  });
}, { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });
document.querySelectorAll('.reveal').forEach(el => io.observe(el));

// WhatsApp phone mask
document.getElementById('whatsapp').addEventListener('input', (e) => {
  let v = e.target.value.replace(/\D/g, '').slice(0, 11);
  if (v.length > 10)     v = v.replace(/^(\d{2})(\d{5})(\d{4})$/, '($1) $2-$3');
  else if (v.length > 6) v = v.replace(/^(\d{2})(\d{4})(\d{0,4})/, '($1) $2-$3');
  else if (v.length > 2) v = v.replace(/^(\d{2})(\d{0,5})/, '($1) $2');
  else if (v.length > 0) v = '(' + v;
  e.target.value = v;
});

// Toast notification
const toastEl = document.getElementById('toast');
let toastTO;
function toast(msg) {
  clearTimeout(toastTO);
  toastEl.textContent = msg;
  toastEl.classList.add('show');
  toastTO = setTimeout(() => toastEl.classList.remove('show'), 4000);
}

// Send data to webhook
async function enviar(payload) {
  try {
    await fetch(WEBHOOK, {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload)
    });
    return true;
  } catch (err) {
    console.error('[envio]', err);
    return false;
  }
}

// Submit handler
const btn = document.getElementById('submit-btn');
btn.addEventListener('click', async () => {
  const nome     = document.getElementById('nome').value.trim();
  const email    = document.getElementById('email').value.trim();
  const whatsapp = document.getElementById('whatsapp').value.trim();

  if (!nome || !email || !whatsapp) {
    toast('Preencha todos os campos');
    return;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    toast('E-mail inválido');
    return;
  }
  if (whatsapp.replace(/\D/g, '').length < 10) {
    toast('WhatsApp incompleto');
    return;
  }

  const original = btn.textContent;
  btn.disabled = true;
  btn.textContent = 'Enviando…';

  const ok = await enviar({
    nome:     nome,
    email:    email,
    whatsapp: whatsapp,
    origem:   'LP Bioma Mantiqueira'
  });

  btn.disabled = false;

  if (ok) {
    btn.textContent = '✓ Recebido';
    toast('Você está na lista. Avisaremos em breve.');
    document.getElementById('nome').value     = '';
    document.getElementById('email').value    = '';
    document.getElementById('whatsapp').value = '';
    setTimeout(() => { btn.textContent = original; }, 4000);
  } else {
    btn.textContent = original;
    toast('Erro ao enviar. Tente novamente.');
  }
});