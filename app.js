/* ════════════════════════════════════════════
   CONFIGURACIÓN
   Cuando conectes el Apps Script real, cambia
   SCRIPT_URL de null a tu URL de publicación
════════════════════════════════════════════ */
const SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbx_VWWDhbKEke08e2f_GYyF7WOL3tn9Ex7gxcQ9mC8n8H1gPvzlYcaeX4TpNR5m0lNNHg/exec'; // 'https://script.google.com/macros/s/AKfycbx_VWWDhbKEke08e2f_GYyF7WOL3tn9Ex7gxcQ9mC8n8H1gPvzlYcaeX4TpNR5m0lNNHg/exec'

/* ════════════════════════════════════════════
   DATOS DE DEMO
   Estos datos simulan lo que vendría del Sheet.
   Cuando SCRIPT_URL tenga valor, se ignoran.
════════════════════════════════════════════ */
const DEMO_DATA = {
  slug:    'dental-azul',
  cliente: 'Depósito Dental Azul',
  inicio:  '12 mayo 2025',
  fases: [
    {
      id:       'f1',
      nombre:   'Bienvenida y accesos',
      color_bg: '#0D2E1F',
      color_tx: '#3ECF8E',
      color_bar:'#3ECF8E',
      items: [
        { texto: 'Mensaje de bienvenida enviado',    done: true },
        { texto: 'Acceso al GBP confirmado',         done: true },
        { texto: 'Datos del negocio verificados',    done: true },
      ]
    },
    {
      id:       'f2',
      nombre:   'Diagnóstico inicial',
      color_bg: '#0D1E3A',
      color_tx: '#5B9CF6',
      color_bar:'#5B9CF6',
      items: [
        { texto: 'Análisis de métricas actuales',              done: true  },
        { texto: 'Heatmap de posicionamiento (Local Falcon)',   done: true  },
        { texto: 'Keyword research local',                     done: true  },
        { texto: 'Análisis de competencia',                    done: false },
      ]
    },
    {
      id:       'f3',
      nombre:   'Optimización del perfil',
      color_bg: '#2A1E08',
      color_tx: '#F5A623',
      color_bar:'#F5A623',
      items: [
        { texto: 'Optimización completa del perfil GBP',        done: true  },
        { texto: 'Estrategia de respuesta a reseñas',           done: false },
        { texto: 'Inicio de respuestas a reseñas existentes',   done: false },
      ]
    },
    {
      id:       'f4',
      nombre:   'Herramientas de captación',
      color_bg: '#2A0D1A',
      color_tx: '#F06292',
      color_bar:'#F06292',
      items: [
        { texto: 'Página en calificanos.com configurada', done: false },
        { texto: 'QR de calificanos.com entregado',       done: false },
        { texto: 'Primera publicación de Google activa',  done: false },
      ]
    }
  ]
};

/* ════════════════════════════════════════════
   ESTADO
════════════════════════════════════════════ */
let clientData = null;

/* ════════════════════════════════════════════
   INIT
════════════════════════════════════════════ */
async function init() {
  bindEvents();

  // Si hay token en la URL lo validamos (flujo real de magic link)
  const params = new URLSearchParams(location.search);
  const token  = params.get('token');
  if (token) {
    await validateToken(token);
  }
}

/* ════════════════════════════════════════════
   EVENTOS
════════════════════════════════════════════ */
function bindEvents() {
  // Login
  document.getElementById('btn-send').addEventListener('click', sendMagicLink);
  document.getElementById('email-input').addEventListener('keydown', e => {
    if (e.key === 'Enter') sendMagicLink();
  });
  document.getElementById('btn-back').addEventListener('click', backToLogin);
  document.getElementById('btn-enter-demo').addEventListener('click', enterPortalDemo);

  // Logout
  document.getElementById('btn-logout-dash').addEventListener('click', logout);
  document.getElementById('btn-logout-gbp').addEventListener('click', logout);

  // Navegación
  document.getElementById('nav-gbp-from-dash').addEventListener('click', goGBP);
  document.getElementById('nav-dash-from-gbp').addEventListener('click', goDash);
  document.getElementById('card-gbp').addEventListener('click', goGBP);
  document.getElementById('btn-gbp-back').addEventListener('click', goDash);
}

/* ════════════════════════════════════════════
   PANTALLAS
════════════════════════════════════════════ */
function showScreen(id) {
  document.querySelectorAll('.screen').forEach(s => {
    s.classList.remove('active');
    s.style.display = 'none';
  });
  const el = document.getElementById(id);
  el.style.display = 'flex';
  // Forzar reflow para que la animación corra
  el.offsetHeight;
  el.classList.add('active');
}

function goGBP()  { showScreen('screen-gbp'); }
function goDash() { showScreen('screen-dashboard'); }

function logout() {
  clientData = null;
  document.getElementById('login-form-wrap').style.display = 'block';
  document.getElementById('login-sent-wrap').style.display = 'none';
  document.getElementById('email-input').value = '';
  showScreen('screen-login');
}

/* ════════════════════════════════════════════
   LOGIN / MAGIC LINK
════════════════════════════════════════════ */
function sendMagicLink() {
  const input = document.getElementById('email-input');
  const email = input.value.trim();

  if (!email || !email.includes('@')) {
    input.classList.add('error');
    input.focus();
    setTimeout(() => input.classList.remove('error'), 1200);
    return;
  }

  // Aquí va el fetch real al Apps Script cuando esté listo:
  // await fetch(SCRIPT_URL + '?action=sendLink&email=' + encodeURIComponent(email));

  document.getElementById('sent-email-text').textContent = email;
  document.getElementById('login-form-wrap').style.display = 'none';
  document.getElementById('login-sent-wrap').style.display  = 'block';
}

function backToLogin() {
  document.getElementById('login-form-wrap').style.display = 'block';
  document.getElementById('login-sent-wrap').style.display  = 'none';
}

// Demo: entra directo sin magic link real
async function enterPortalDemo() {
  await loadClientData(null);
  renderPortal();
  showScreen('screen-dashboard');
}

// Flujo real: valida token de la URL
async function validateToken(token) {
  try {
    const data = await fetchScript({ action: 'validate', token });
    if (data && data.cliente) {
      clientData = data;
      renderPortal();
      showScreen('screen-dashboard');
      // Limpiar token de la URL sin recargar
      history.replaceState({}, '', location.pathname);
    }
  } catch(e) {
    console.warn('Token inválido o expirado');
  }
}

/* ════════════════════════════════════════════
   DATOS
════════════════════════════════════════════ */
async function loadClientData(slug) {
  if (SCRIPT_URL && slug) {
    try {
      clientData = await fetchScript({ action: 'getData', slug });
      return;
    } catch(e) {
      console.warn('Apps Script no disponible, usando demo');
    }
  }
  clientData = DEMO_DATA;
}

async function fetchScript(params) {
  const qs  = new URLSearchParams(params).toString();
  const res = await fetch(SCRIPT_URL + '?' + qs);
  return res.json();
}

/* ════════════════════════════════════════════
   RENDER
════════════════════════════════════════════ */
function renderPortal() {
  if (!clientData) return;
  renderDashboard();
  renderGBP();
}

function renderDashboard() {
  const d        = clientData;
  const total    = d.fases.reduce((a, f) => a + f.items.length, 0);
  const done     = d.fases.reduce((a, f) => a + f.items.filter(i => i.done).length, 0);
  const pct      = Math.round(done / total * 100);
  const initials = d.cliente.split(' ').slice(0, 2).map(w => w[0]).join('').toUpperCase();

  document.getElementById('dash-avatar').textContent    = initials;
  document.getElementById('dash-clientname').textContent = d.cliente.split(' ').slice(0, 2).join(' ');
  document.getElementById('dash-nombre').textContent     = d.cliente;
  document.getElementById('gbp-pct-label').textContent   = '· ' + pct + '% completado';
  document.getElementById('gbp-prog').style.width        = pct + '%';
}

function renderGBP() {
  const d     = clientData;
  const total = d.fases.reduce((a, f) => a + f.items.length, 0);
  const done  = d.fases.reduce((a, f) => a + f.items.filter(i => i.done).length, 0);
  const pct   = Math.round(done / total * 100);

  document.getElementById('gbp-sub').textContent      = d.cliente + ' · Inicio ' + d.inicio;
  document.getElementById('stat-pct').textContent     = pct + '%';
  document.getElementById('stat-pct-bar').style.width = pct + '%';
  document.getElementById('stat-done').textContent    = done;
  document.getElementById('stat-pend').textContent    = total - done;

  // Render fases dinámicamente
  const container = document.getElementById('phases-container');
  container.innerHTML = d.fases.map((f, i) => {
    const fd  = f.items.filter(x => x.done).length;
    const ft  = f.items.length;
    const fp  = Math.round(fd / ft * 100);
    const isOpen = i < 2 ? 'open' : '';

    const itemsHTML = f.items.map(item => {
      const badgeStyle = item.done
        ? 'background:#0D2E1F;color:#3ECF8E'
        : 'background:#1F1F1B;color:#6B6A63';
      const badgeText = item.done ? 'Listo' : 'Pendiente';

      return `
        <div class="item">
          <div class="check ${item.done ? 'done' : ''}"></div>
          <span class="item-text ${item.done ? 'done' : ''}">${item.texto}</span>
          <span class="item-badge" style="${badgeStyle}">${badgeText}</span>
        </div>`;
    }).join('');

    return `
      <div class="phase ${isOpen}" id="${f.id}">
        <div class="phase-head" onclick="togglePhase('${f.id}')">
          <span class="phase-tag" style="background:${f.color_bg};color:${f.color_tx}">Fase ${i + 1}</span>
          <span class="phase-name">${f.nombre}</span>
          <span class="phase-count">${fd}/${ft}</span>
          <span class="phase-chevron">⌄</span>
        </div>
        <div class="phase-bar">
          <div class="phase-bar-fill" style="width:${fp}%;background:${f.color_bar}"></div>
        </div>
        <div class="phase-items">${itemsHTML}</div>
      </div>`;
  }).join('');
}

/* ════════════════════════════════════════════
   FASES
════════════════════════════════════════════ */
function togglePhase(id) {
  document.getElementById(id).classList.toggle('open');
}

/* ════════════════════════════════════════════
   ARRANQUE
════════════════════════════════════════════ */
document.addEventListener('DOMContentLoaded', init);
