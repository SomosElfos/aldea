/* Somos Elfos · La Aldea del Lejano Oriente · Núcleo */
(function(){
'use strict';

var $ = function(s, r){ return (r || document).querySelector(s); };
var movilMQ = window.matchMedia('(max-aspect-ratio: 4/5), (max-width: 780px)');

/* ---------- Audio suave + efectos mágicos Web Audio ---------- */
var PISTAS = {
  aldea: 'assets/musica/aldea.mp3',
  estrella: 'assets/musica/estrella.mp3',
  roscon: 'assets/musica/juego-roscon.mp3',
  corona: 'assets/musica/juego-corona.mp3',
  escondidos: 'assets/musica/juego-escondidos.mp3',
  memoria: 'assets/musica/juego-memoria.mp3',
  caramelos: 'assets/musica/juego-caramelos.mp3',
  noche: 'assets/musica/juego-noche.mp3',
  vuelo: 'assets/musica/juego-vuelo.mp3',
  cintas: 'assets/musica/juego-cintas.mp3'
};
var Sonido = {
  quiere: false, ctx: null, audio: null, pistaActual: '', btn: null,
  init: function(){
    this.btn = $('#musica-btn');
    var self = this;
    this.btn.addEventListener('click', function(){
      self.crearCtx();
      self.quiere = !self.quiere;
      if(self.quiere){ self.tocarPista(self.pistaActual || 'aldea'); }
      else if(self.audio){ self.audio.pause(); }
      self.pinta();
    });
    this.pinta();
  },
  crearCtx: function(){
    if(!this.ctx){
      var AC = window.AudioContext || window.webkitAudioContext;
      if(AC){ try { this.ctx = new AC(); } catch(e){} }
    }
    if(this.ctx && this.ctx.state === 'suspended'){ try { this.ctx.resume(); } catch(e){} }
  },
  tocarPista: function(nombre){
    this.pistaActual = nombre;
    if(!this.quiere) return;
    var url = PISTAS[nombre] || PISTAS.aldea;
    if(this.audio && this.audio.dataset.pista === nombre){
      this.audio.play().catch(function(){});
      return;
    }
    if(this.audio){ try { this.audio.pause(); } catch(e){} }
    var a = new Audio(url);
    a.loop = true; a.volume = 0.2; a.dataset.pista = nombre;
    this.audio = a;
    a.play().catch(function(){});
  },
  pinta: function(){
    if(!this.btn) return;
    this.btn.textContent = this.quiere ? '🎵' : '🔇';
    this.btn.setAttribute('aria-pressed', this.quiere ? 'true' : 'false');
    this.btn.setAttribute('aria-label', this.quiere ? 'Silenciar música' : 'Activar música');
  },
  nota: function(freq, dur, tipo, vol){
    this.crearCtx();
    if(!this.ctx) return;
    try {
      var o = this.ctx.createOscillator(), g = this.ctx.createGain();
      o.type = tipo || 'sine'; o.frequency.value = freq;
      var t = this.ctx.currentTime;
      g.gain.setValueAtTime(0.001, t);
      g.gain.exponentialRampToValueAtTime(vol || 0.08, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, t + (dur || 0.22));
      o.connect(g); g.connect(this.ctx.destination);
      o.start(t); o.stop(t + (dur || 0.24));
    } catch(e){}
  },
  magia: function(){
    var self = this;
    [523.25, 659.25, 783.99, 1046.5].forEach(function(f, i){
      setTimeout(function(){ self.nota(f, 0.22, 'triangle', 0.07); }, i * 75);
    });
  },
  clic: function(){ this.nota(698.46, 0.12, 'sine', 0.055); },
  error: function(){ this.nota(220, 0.18, 'triangle', 0.06); },
  timbre: function(){
    var self = this;
    [660, 880, 660, 880].forEach(function(f, i){
      setTimeout(function(){ self.nota(f, 0.16, 'sine', 0.07); }, i * 170);
    });
  }
};

/* ---------- Catálogo de lugares y actividades ---------- */
var SITIOS = [
  { id: 'estrella', ico: '⭐', nombre: 'Seguir la Estrella', corto: 'La Estrella', desc: 'Ruta de los Reyes Magos', e: [83, 19], m: [54, 17], t: [80, 22], ancla: 'arriba' },
  { id: 'videollamada', ico: '📹', nombre: 'Videollamada Real', corto: 'Videollamada', desc: 'Habla con los Reyes', e: [21, 33], m: [50, 45] },
  { id: 'carta', ico: '✉️', nombre: 'Carta a los Reyes', corto: 'Carta', desc: 'Respuesta mágica', e: [11.5, 58], m: [14, 66], t: [17, 62] },
  { id: 'escondidos', ico: '🔍', nombre: 'Regalos escondidos', corto: 'Escondidos', desc: 'Tres escenarios', e: [26, 56], m: [38, 65] },
  { id: 'roscon', ico: '👑', nombre: 'El Roscón de Reyes', corto: 'El Roscón', desc: 'Foto con corona', e: [40.5, 58], m: [63, 66] },
  { id: 'corona', ico: '💎', nombre: 'Decora tu corona', corto: 'Tu corona', desc: 'Joyas preciosas', e: [16, 79], m: [10, 90] },
  { id: 'memoria', ico: '🐪', nombre: 'Memoria de Oriente', corto: 'Memoria', desc: 'Encuentra parejas', e: [50.5, 85], m: [57, 90] },
  { id: 'noche', ico: '🌙', nombre: 'Noche de Reyes', corto: 'Noche de Reyes', desc: 'Prepara el salón', e: [29, 79], m: [34, 88.5] },
  { id: 'caramelos', ico: '🍬', nombre: 'Lluvia de caramelos', corto: 'Caramelos', desc: 'La Cabalgata', e: [82, 85], m: [88, 86] },
  { id: 'vuelo', ico: '🧞', nombre: 'Vuelo a la Estrella', corto: 'Vuelo mágico', desc: 'En alfombra mágica', e: [66, 33], m: [24, 35] },
  { id: 'cintas', ico: '🎯', nombre: 'Puntería real', corto: 'Puntería', desc: 'Cintas del campamento', e: [44, 77.5], m: [60, 80] }
];

var BRILLOS = {
  e: [[6.8, 64.0], [17.0, 63.4], [22.0, 63.6], [31.2, 64.0], [36.6, 63.7], [45.1, 64.0], [3.3, 81.5], [23.1, 91.6], [57.6, 86.2], [65.9, 65.5], [84.6, 65.7], [89.4, 70.4]],
  m: [[11.6, 67.5], [29.0, 67.0], [35.5, 67.2], [51.8, 67.1], [57.3, 67.1], [72.9, 66.9], [4.1, 79.2], [37.2, 88.4], [86.2, 82.2], [93.5, 84.6], [79.5, 66.0], [96.2, 64.0]]
};
var OASIS = { e: [70, 75, 26, 13], m: [89, 72, 22, 12] };
var LAGO = {
  e: '54.5% 72.2%, 57.4% 76.5%, 63.8% 77.2%, 66.2% 81.2%, 69.6% 81.7%, 72.0% 85.0%, 74.9% 85.8%, 89.1% 83.8%, 91.2% 80.6%, 93.0% 82.2%, 98.4% 78.2%, 90.6% 74.4%, 89.4% 74.2%, 87.8% 73.5%, 86.9% 73.3%, 84.6% 69.4%, 72.7% 66.9%, 66.8% 68.6%, 63.4% 67.9%, 59.8% 72.1%, 57.6% 70.8%',
  m: '80.0% 68.8%, 84.4% 67.4%, 86.2% 68.4%, 89.7% 68.4%, 92.2% 66.7%, 94.2% 67.0%, 95.3% 68.4%, 99.9% 67.3%, 99.9% 77.1%, 94.2% 75.2%, 91.9% 75.3%, 91.2% 74.1%, 86.5% 74.3%, 84.2% 73.7%, 82.9% 72.8%, 85.6% 72.4%, 85.4% 70.9%, 81.4% 69.1%, 76.7% 69.1%, 76.4% 72.9%'
};
/* Recorridos de los pajes: [x0, x1, pies en y, altura % de la imagen, sentido] */
var PAJES = {
  e: [
    { quien: 'nino', x0: -14, x1: 114, y: 98.8, alto: 8.6, dir: 1, dur: 28, retraso: 0 },
    { quien: 'nina', x0: -14, x1: 114, y: 97.2, alto: 8.0, dir: -1, dur: 32, retraso: 6 },
    { quien: 'nino-rojo', x0: -14, x1: 114, y: 95.6, alto: 7.4, dir: 1, dur: 36, retraso: 12 },
    { quien: 'nina-azul', x0: -14, x1: 114, y: 98.0, alto: 7.8, dir: -1, dur: 30, retraso: 18 },
    { quien: 'nino-verde', x0: -14, x1: 114, y: 94.6, alto: 7.0, dir: -1, dur: 34, retraso: 9 },
    { quien: 'nina-rosa', x0: -14, x1: 114, y: 96.4, alto: 7.2, dir: 1, dur: 31, retraso: 22 }
  ],
  m: [
    { quien: 'nino', x0: -16, x1: 116, y: 98.4, alto: 6.0, dir: 1, dur: 26, retraso: 0 },
    { quien: 'nina', x0: -16, x1: 116, y: 96.8, alto: 5.6, dir: -1, dur: 30, retraso: 5 },
    { quien: 'nino-rojo', x0: -16, x1: 116, y: 95.2, alto: 5.2, dir: 1, dur: 34, retraso: 11 },
    { quien: 'nina-azul', x0: -16, x1: 116, y: 97.6, alto: 5.5, dir: -1, dur: 28, retraso: 16 },
    { quien: 'nino-verde', x0: -16, x1: 116, y: 94.2, alto: 4.9, dir: -1, dur: 32, retraso: 8 },
    { quien: 'nina-rosa', x0: -16, x1: 116, y: 96.0, alto: 5.1, dir: 1, dur: 29, retraso: 20 }
  ]
};
/* Marco visible de la ilustración (object-fit: cover, object-position: center 48%) */
var cajaImg = { ox: 0, oy: 0, w: 1, h: 1 };
function medirImagen(){
  var img = $('#aldea-img'), mapa = $('#aldea-mapa');
  var W = mapa.clientWidth, H = mapa.clientHeight;
  var iw = img.naturalWidth || (movilMQ.matches ? 720 : 1280), ih = img.naturalHeight || (movilMQ.matches ? 1280 : 720);
  var sc = Math.max(W / iw, H / ih);
  cajaImg = { ox: (W - iw * sc) * 0.5, oy: (H - ih * sc) * 0.48, w: iw * sc, h: ih * sc };
}
function posImg(el, x, y){
  el.style.left = (cajaImg.ox + cajaImg.w * x / 100) + 'px';
  el.style.top = (cajaImg.oy + cajaImg.h * y / 100) + 'px';
}

/* ---------- Estrellas centelleantes en el cielo ---------- */
function iniciarEstrellas(){
  var c = $('#estrellas'); if(!c) return;
  var ctx = c.getContext('2d'), W = 0, H = 0, stars = [], fugaz = null;
  function resize(){
    W = c.width = window.innerWidth; H = c.height = window.innerHeight;
    stars = [];
    var n = Math.min(75, Math.max(36, Math.floor(W / 20)));
    for(var i = 0; i < n; i++){
      stars.push({
        x: Math.random() * W, y: Math.random() * H * 0.52,
        r: 0.8 + Math.random() * 1.9, a: Math.random() * 6.28, v: 0.012 + Math.random() * 0.025
      });
    }
  }
  resize(); window.addEventListener('resize', resize);
  function loop(){
    ctx.clearRect(0, 0, W, H);
    for(var i = 0; i < stars.length; i++){
      var s = stars[i]; s.a += s.v;
      var al = 0.25 + 0.65 * (0.5 + 0.5 * Math.sin(s.a));
      ctx.fillStyle = 'rgba(255, 240, 190, ' + al.toFixed(2) + ')';
      ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, 6.283); ctx.fill();
    }
    if(!fugaz && Math.random() < 0.004){
      fugaz = { x: W * (0.15 + Math.random() * 0.55), y: H * (0.06 + Math.random() * 0.22), vx: 7 + Math.random() * 4, vy: 2.2 + Math.random() * 1.8, vida: 1 };
    }
    if(fugaz){
      ctx.strokeStyle = 'rgba(255, 232, 150, ' + fugaz.vida.toFixed(2) + ')';
      ctx.lineWidth = 2; ctx.beginPath();
      ctx.moveTo(fugaz.x, fugaz.y); ctx.lineTo(fugaz.x - fugaz.vx * 5, fugaz.y - fugaz.vy * 5);
      ctx.stroke();
      fugaz.x += fugaz.vx; fugaz.y += fugaz.vy; fugaz.vida -= 0.032;
      if(fugaz.vida <= 0) fugaz = null;
    }
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
}

/* ---------- Contador invisible GoatCounter por sección y minijuego ---------- */
function contar(ruta, titulo){
  try{
    var cola = (window.__somosContarCola = window.__somosContarCola || []);
    var g = window.goatcounter;
    if(!g || typeof g.count !== 'function'){ if(cola.length < 20) cola.push([ruta, titulo]); return; }
    while(cola.length){ var c = cola.shift(); try{ g.count({ path: c[0], title: c[1], event: true }); }catch(e){} }
    g.count({ path: ruta, title: titulo, event: true });
  }catch(e){}
}
window.addEventListener('load', function(){
  try{
    var cola = window.__somosContarCola, g = window.goatcounter;
    if(!cola || !cola.length || !g || typeof g.count !== 'function') return;
    while(cola.length){ var c = cola.shift(); try{ g.count({ path: c[0], title: c[1], event: true }); }catch(e){} }
  }catch(e){}
});

/* ---------- Gestor de Modal y Actividades ---------- */
var modActivo = null;
var Modulos = {};

function abrirModulo(id){
  var mod = Modulos[id];
  if(!mod) return;
  cerrarModulo(true);
  Sonido.clic();
  // Cada minijuego tiene su propia melodía navideña; el resto de actividades siguen con la música de la aldea
  Sonido.tocarPista(id === 'estrella' ? 'estrella' : (PISTAS[id] && id !== 'aldea' ? id : 'aldea'));

  var modal = $('#modal'), cuerpo = $('#modal-cuerpo'), fin = $('#modal-fin');
  $('#modal-titulo').textContent = mod.titulo;
  $('#modal-sub').textContent = mod.sub || '';
  $('#hud-a').textContent = '';
  $('#hud-b').textContent = '';
  cuerpo.innerHTML = '';
  fin.classList.add('oculto');
  modal.classList.remove('oculto');
  modal.setAttribute('aria-hidden', 'false');

  var dock = $('#dock-juegos'), btnMenu = $('#btn-menu-juegos');
  if(dock) dock.classList.remove('abierto');
  if(btnMenu) btnMenu.setAttribute('aria-expanded', 'false');

  var ctx = {
    cuerpo: cuerpo,
    a: function(txt){ $('#hud-a').textContent = txt || ''; },
    b: function(txt){ $('#hud-b').textContent = txt || ''; },
    fin: function(opts){
      Sonido.magia();
      contar('oriente-fin-' + id, 'Oriente fin · ' + (mod.titulo || id));
      $('#fin-titulo').textContent = opts.titulo || '¡Enhorabuena!';
      $('#fin-puntos').textContent = opts.puntos || '';
      $('#fin-mensaje').textContent = opts.mensaje || '';
      var extra = $('#fin-extra'); if(extra) extra.remove();
      if(opts.botonExtra){
        var b = document.createElement('button');
        b.id = 'fin-extra'; b.type = 'button'; b.className = 'btn-dorado';
        b.textContent = opts.botonExtra.texto;
        b.addEventListener('click', function(){
          fin.classList.add('oculto');
          opts.botonExtra.accion();
        });
        $('#fin-acciones').prepend(b);
      }
      fin.classList.remove('oculto');
    }
  };
  modActivo = { id: id, mod: mod, ctx: ctx };
  contar('oriente-' + id, 'Oriente · ' + (mod.titulo || id));
  mod.iniciar(ctx);
}

function cerrarModulo(silencioso){
  if(modActivo){
    try { if(modActivo.mod.parar) modActivo.mod.parar(); } catch(e){}
    modActivo = null;
  }
  var modal = $('#modal');
  modal.classList.add('oculto');
  modal.setAttribute('aria-hidden', 'true');
  $('#modal-cuerpo').innerHTML = '';
  $('#modal-fin').classList.add('oculto');
  if(!silencioso){
    Sonido.clic();
    Sonido.tocarPista('aldea');
  }
}

/* ---------- Pintar aldea responsive ---------- */
function pintarAldea(){
  var esMovil = movilMQ.matches;
  var img = $('#aldea-img');
  var srcNuevo = esMovil ? 'assets/img/aldea-movil.webp' : 'assets/img/aldea-escritorio.webp';
  if(img.getAttribute('src') !== srcNuevo) img.setAttribute('src', srcNuevo);
  medirImagen();

  var cont = $('#aldea-sitios');
  cont.innerHTML = '';
  SITIOS.forEach(function(s, idx){
    var pos = esMovil ? s.m : (cajaImg.ox < -110 && s.t ? s.t : s.e);
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'sitio-pin' + (s.ancla === 'arriba' ? ' ancla-arriba' : '');
    posImg(b, pos[0], pos[1]);
    b.dataset.ax = b.style.left; b.dataset.ay = b.style.top;
    b.style.animationDelay = (idx * 0.35) + 's';
    b.setAttribute('data-id', s.id);
    b.setAttribute('aria-label', s.nombre);
    b.innerHTML = '<span class="pin-ico" aria-hidden="true">' + s.ico + '</span>' +
      '<span class="pin-txt"><span class="pin-nom">' + (esMovil && s.corto ? s.corto : s.nombre) + '</span><span class="pin-desc">' + s.desc + '</span></span>';
    b.addEventListener('click', function(){ abrirModulo(s.id); });
    cont.appendChild(b);
  });

  // Que ningún letrero quede cortado por el borde de la pantalla
  var anchoMapa = $('#aldea-mapa').clientWidth, altoMapa = $('#aldea-mapa').clientHeight;
  cont.querySelectorAll('.sitio-pin').forEach(function(b){
    var w = b.offsetWidth, h = b.offsetHeight;
    var lx = parseFloat(b.dataset.ax), ly = parseFloat(b.dataset.ay);
    var arriba = b.classList.contains('ancla-arriba');
    var minX = w / 2 + 6, maxX = anchoMapa - w / 2 - 6;
    var nx = Math.max(minX, Math.min(maxX, lx));
    var minY = (arriba ? 0 : h / 2) + 6, maxY = altoMapa - (arriba ? h : h / 2) - 6;
    var ny = Math.max(minY, Math.min(maxY, ly));
    b.style.left = nx + 'px'; b.style.top = ny + 'px';
  });

  var br = $('#aldea-brillos');
  br.innerHTML = '';
  (esMovil ? BRILLOS.m : BRILLOS.e).forEach(function(p, idx){
    var d = document.createElement('div');
    d.className = 'brillo-farol';
    posImg(d, p[0], p[1]);
    d.style.animationDelay = (-(idx * 0.37 + (idx % 3) * 0.21)).toFixed(2) + 's';
    d.style.animationDuration = (1.7 + (idx % 5) * 0.38 + (idx % 2) * 0.17).toFixed(2) + 's';
    d.classList.add('llama-' + (idx % 3));
    br.appendChild(d);
  });

  var vida = $('#aldea-vida');
  if(vida){
    vida.innerHTML = '';
    var est = esMovil ? [54, 12.5] : [83, 15];
    var nucleo = document.createElement('div');
    nucleo.className = 'destello-estrella nucleo-estrella';
    posImg(nucleo, est[0], est[1]);
    nucleo.innerHTML = '<svg viewBox="-80 -80 160 160" aria-hidden="true" focusable="false">' +
      '<defs>' +
        '<radialGradient id="nucleo-oro" cx="50%" cy="50%" r="50%">' +
          '<stop offset="0" stop-color="#fffdf6" stop-opacity="0.95" />' +
          '<stop offset="0.28" stop-color="#ffe7b0" stop-opacity="0.55" />' +
          '<stop offset="1" stop-color="#ffd27a" stop-opacity="0" />' +
        '</radialGradient>' +
        '<linearGradient id="rayo-h" x1="0" y1="0" x2="1" y2="0">' +
          '<stop offset="0" stop-color="#fff8e8" stop-opacity="0" />' +
          '<stop offset="0.5" stop-color="#fffdf8" stop-opacity="0.95" />' +
          '<stop offset="1" stop-color="#ffe6a8" stop-opacity="0" />' +
        '</linearGradient>' +
        '<linearGradient id="rayo-v" x1="0" y1="0" x2="0" y2="1">' +
          '<stop offset="0" stop-color="#fff8e8" stop-opacity="0" />' +
          '<stop offset="0.5" stop-color="#fffdf8" stop-opacity="0.95" />' +
          '<stop offset="1" stop-color="#ffe6a8" stop-opacity="0" />' +
        '</linearGradient>' +
      '</defs>' +
      '<circle class="nucleo-brillo" cx="0" cy="0" r="22" fill="url(#nucleo-oro)" />' +
      '<g class="rayos-finos rayos-a">' +
        '<polygon points="-62,0 -8,-1.15 0,-1.7 8,-1.15 62,0 8,1.15 0,1.7 -8,1.15" fill="url(#rayo-h)" />' +
        '<polygon points="0,-62 -1.15,-8 -1.7,0 -1.15,8 0,62 1.15,8 1.7,0 1.15,-8" fill="url(#rayo-v)" />' +
      '</g>' +
      '<g class="rayos-finos rayos-b">' +
        '<polygon points="-44,0 -6,-0.7 0,-1.05 6,-0.7 44,0 6,0.7 0,1.05 -6,0.7" fill="url(#rayo-h)" />' +
        '<polygon points="0,-44 -0.7,-6 -1.05,0 -0.7,6 0,44 0.7,6 1.05,0 0.7,-6" fill="url(#rayo-v)" />' +
      '</g>' +
      '</svg>';
    vida.appendChild(nucleo);
    // Estela de la Estrella de Oriente: resplandor dorado que fluye y polvo de estrellas (coordenadas en píxeles de cada imagen)
    var estela = document.createElement('div');
    estela.className = 'estela-estrella';
    estela.style.left = cajaImg.ox + 'px';
    estela.style.top = cajaImg.oy + 'px';
    estela.style.width = cajaImg.w + 'px';
    estela.style.height = cajaImg.h + 'px';
    var estelaD = esMovil
      ? 'M388 170 C380 192 370 216 360 234 C350 250 338 258 326 266 C310 276 292 284 272 292 C252 300 232 307 212 317 C192 327 174 340 158 356 C142 372 128 396 112 424'
      : 'M1056 111 C1044 120 1034 128 1024 136 C1010 146 996 154 982 162 C966 170 950 177 932 182 C912 187 892 191 872 194 C850 198 828 201 808 207 C788 213 770 224 756 235 C748 241 743 245 738 249';
    var vb = esMovil ? '0 0 720 1280' : '0 0 1280 720';
    var grosor = esMovil ? 1 : 1;
    var motas = '';
    var nMotas = 14;
    for(var mi = 0; mi < nMotas; mi++){
      var dur = 11 + (mi % 4) * 1.3;
      var ini = (-(mi * dur / nMotas)).toFixed(2);
      var diam = 1 + (mi % 5) * 0.35;
      if(diam > 2.5) diam = 2.5;
      var rr = diam / 2;
      motas += '<circle class="estela-mota" r="' + rr.toFixed(2) + '" opacity="0">' +
        '<animateMotion dur="' + dur.toFixed(1) + 's" begin="' + ini + 's" repeatCount="indefinite" path="' + estelaD + '" calcMode="linear" />' +
        '<animate attributeName="opacity" values="0;0.9;0.35;0.85;0.2;0" keyTimes="0;0.16;0.38;0.58;0.8;1" dur="' + dur.toFixed(1) + 's" begin="' + ini + 's" repeatCount="indefinite" />' +
        '</circle>';
    }
    estela.innerHTML = '<svg viewBox="' + vb + '" preserveAspectRatio="none" aria-hidden="true" focusable="false">' +
      '<defs>' +
        '<linearGradient id="estela-grad" gradientUnits="userSpaceOnUse" x1="' + (esMovil ? 112 : 738) + '" y1="' + (esMovil ? 424 : 249) + '" x2="' + (esMovil ? 388 : 1056) + '" y2="' + (esMovil ? 170 : 111) + '">' +
          '<stop offset="0" stop-color="#ffd978" stop-opacity="0" />' +
          '<stop offset="0.55" stop-color="#ffe29a" stop-opacity="0.55" />' +
          '<stop offset="1" stop-color="#fff6d6" stop-opacity="0.95" />' +
        '</linearGradient>' +
        '<filter id="estela-halo" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="2.4" /></filter>' +
        '<filter id="estela-seda" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="1.6" /></filter>' +
        '<filter id="estela-mota-brillo" x="-200%" y="-200%" width="500%" height="500%"><feGaussianBlur stdDeviation="0.7" /></filter>' +
      '</defs>' +
      '<path class="estela-halo" d="' + estelaD + '" filter="url(#estela-halo)" />' +
      '<path class="estela-base" d="' + estelaD + '" />' +
      '<path class="estela-seda" d="' + estelaD + '" pathLength="100" filter="url(#estela-seda)" />' +
      '<path class="estela-flujo" d="' + estelaD + '" pathLength="100" />' +
      '<g class="estela-motas">' + motas + '</g>' +
      '</svg>';
    vida.appendChild(estela);

    var agua = document.createElement('div');
    agua.className = 'agua-oasis';
    agua.style.left = cajaImg.ox + 'px';
    agua.style.top = cajaImg.oy + 'px';
    agua.style.width = cajaImg.w + 'px';
    agua.style.height = cajaImg.h + 'px';
    var poly = esMovil ? LAGO.m : LAGO.e;
    agua.style.clipPath = 'polygon(' + poly + ')';
    var imgSrc = img ? img.getAttribute('src') : (esMovil ? 'assets/img/aldea-movil.webp' : 'assets/img/aldea-escritorio.webp');
    if (!document.getElementById('svg-filtro-agua-oasis')) {
      var svgNS = 'http://www.w3.org/2000/svg';
      var svg = document.createElementNS(svgNS, 'svg');
      svg.setAttribute('id', 'svg-filtro-agua-oasis');
      svg.setAttribute('aria-hidden', 'true');
      svg.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden;pointer-events:none';
      svg.innerHTML =
        '<defs>' +
          '<filter id="filtro-agua-oasis" x="-2%" y="-2%" width="104%" height="104%">' +
            '<feTurbulence type="fractalNoise" baseFrequency="0.008 0.045" numOctaves="2" seed="7" result="ruido">' +
              '<animate attributeName="baseFrequency" values="0.007 0.042;0.010 0.052;0.007 0.042" dur="10s" repeatCount="indefinite" />' +
            '</feTurbulence>' +
            '<feDisplacementMap in="SourceGraphic" in2="ruido" scale="2.2" xChannelSelector="R" yChannelSelector="G" />' +
          '</filter>' +
        '</defs>';
      document.body.appendChild(svg);
    }
    agua.innerHTML =
      '<img class="agua-superficie" src="' + imgSrc + '" alt="" draggable="false">';
    vida.appendChild(agua);
    (esMovil ? PAJES.m : PAJES.e).forEach(function(p){
      var w = document.createElement('div');
      w.className = 'paje-paseo ' + (p.dir > 0 ? 'hacia-derecha' : 'hacia-izquierda');
      var alto = cajaImg.h * p.alto / 100;
      w.style.setProperty('--alto', alto + 'px');
      w.style.setProperty('--x0', (cajaImg.ox + cajaImg.w * p.x0 / 100) + 'px');
      w.style.setProperty('--x1', (cajaImg.ox + cajaImg.w * p.x1 / 100) + 'px');
      w.style.top = (cajaImg.oy + cajaImg.h * p.y / 100 - alto) + 'px';
      w.style.animationDuration = p.dur + 's';
      w.style.animationDelay = (-(p.retraso || 0)) + 's';
      var f = document.createElement('div');
      f.className = 'paje-figura paje-' + p.quien;
      f.style.animationDuration = '0.9s, ' + p.dur + 's';

      w.appendChild(f);
      vida.appendChild(w);
    });
  }
}

function iniciarDock(){
  var dock = $('#dock-juegos');
  dock.innerHTML = '';
  SITIOS.forEach(function(s){
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'dock-btn';
    b.setAttribute('data-id', s.id);
    b.innerHTML = '<span aria-hidden="true">' + s.ico + '</span><span>' + s.nombre + '</span>';
    b.addEventListener('click', function(){ abrirModulo(s.id); });
    dock.appendChild(b);
  });

  var btnMenu = $('#btn-menu-juegos');
  btnMenu.addEventListener('click', function(){
    var abierto = dock.classList.toggle('abierto');
    btnMenu.setAttribute('aria-expanded', abierto ? 'true' : 'false');
  });
}

document.addEventListener('DOMContentLoaded', function(){
  Sonido.init();
  iniciarEstrellas();
  pintarAldea();
  movilMQ.addEventListener('change', pintarAldea);
  window.addEventListener('resize', pintarAldea);
  $('#aldea-img').addEventListener('load', pintarAldea);

  $('#modal-volver').addEventListener('click', function(){ cerrarModulo(false); });
  $('#modal-velo').addEventListener('click', function(){ cerrarModulo(false); });
  $('#fin-salir').addEventListener('click', function(){ cerrarModulo(false); });
  $('#fin-otra').addEventListener('click', function(){
    if(modActivo){ var id = modActivo.id; abrirModulo(id); }
  });
  document.addEventListener('keydown', function(e){
    if(e.key === 'Escape' && modActivo) cerrarModulo(false);
  });
});

window.Oriente = {
  $: $,
  Sonido: Sonido,
  Modulos: Modulos,
  abrir: abrirModulo,
  cerrar: cerrarModulo
};
})();
