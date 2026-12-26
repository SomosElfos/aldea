/* Minijuego · Puntería real del campamento (cintas en movimiento) */
(function(){
'use strict';
var O = window.Oriente, Sonido = O.Sonido;
var K = null, DUR = 45, CAP = 24;

var IMG = null;
function cargar(){
  if(IMG) return;
  IMG = {};
  ['regalito', 'estrella-oro', 'caramelo', 'piruleta', 't-corona', 't-cofre', 't-farol', 'carbon', 'campamento-escondidos'].forEach(function(n){
    var im = new Image(); im.src = 'assets/img/' + n + '.webp'; IMG[n] = im;
  });
}
function ok(n){ var im = IMG[n]; return im && im.complete && im.naturalWidth > 0; }
function sprite(c, n, x, y, caja, rot){
  if(!ok(n)) return;
  var im = IMG[n], s = caja / Math.max(im.naturalWidth, im.naturalHeight);
  var w = im.naturalWidth * s, h = im.naturalHeight * s;
  c.save(); c.translate(x, y); if(rot) c.rotate(rot); c.drawImage(im, -w / 2, -h / 2, w, h); c.restore();
}
function rr(c, x, y, w, h, r){ c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x + w, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }

var TIPOS = [
  { img: 'regalito', pts: 10 },
  { img: 'estrella-oro', pts: 20 },
  { img: 'caramelo', pts: 10 },
  { img: 'piruleta', pts: 15 },
  { img: 't-corona', pts: 25 },
  { img: 't-cofre', pts: 15 },
  { img: 't-farol', pts: 10 },
  { img: 'carbon', pts: -10, malo: true }
];

function iniciar(ctx){
  cargar();
  parar();
  ctx.cuerpo.innerHTML =
    '<div class="vuelo-zona cintas-zona" id="cintas-zona"><canvas id="cintas-canvas"></canvas>' +
      '<div class="juego-intro" id="cintas-intro">' +
        '<img src="assets/img/t-cofre.webp" alt="" class="intro-img">' +
        '<h3>Puntería real del campamento</h3>' +
        '<p>En el campamento real, unas cintas mágicas llevan regalos, coronas, estrellas, caramelos y faroles. Toca un objeto para lanzarle una estrellita dorada. Cada acierto hace caer caramelos en la cesta real, y cuando la cesta se llena ganas un gran premio. ¡Cuidado con el carbón! Tienes 45 segundos.</p>' +
        '<button type="button" class="btn-dorado" id="cintas-empezar">¡A lanzar!</button>' +
      '</div>' +
    '</div>';
  var zona = ctx.cuerpo.querySelector('#cintas-zona');
  var cv = ctx.cuerpo.querySelector('#cintas-canvas');
  var mejor = 0;
  try { mejor = +localStorage.getItem('somoselfos-punteria-mejor') || 0; } catch(_){}
  K = { ctx: ctx, cv: cv, c: cv.getContext('2d'), W: 0, H: 0, cintas: [], tiros: [], caen: [], chis: [], textos: [], ondas: [],
        pts: 0, cesta: 0, llenas: 0, t: 0, on: false, fin: false, raf: 0, last: 0, mejor: mejor, fiesta: 0 };

  function ajustar(){
    if(!K) return;
    var d = Math.min(window.devicePixelRatio || 1, 2), r = cv.getBoundingClientRect();
    K.W = r.width; K.H = r.height;
    cv.width = Math.round(r.width * d); cv.height = Math.round(r.height * d);
    K.c.setTransform(d, 0, 0, d, 0, 0);
    cintas();
  }
  ajustar(); K.ajustar = ajustar;
  window.addEventListener('resize', ajustar);
  cv.addEventListener('pointerdown', function(e){
    if(!K || !K.on || K.fin) return;
    e.preventDefault();
    var r = cv.getBoundingClientRect();
    lanzar(e.clientX - r.left, e.clientY - r.top);
  });
  ctx.cuerpo.querySelector('#cintas-empezar').addEventListener('click', function(){
    if(!K) return;
    Sonido.magia();
    ctx.cuerpo.querySelector('#cintas-intro').classList.add('oculto');
    K.on = true; K.last = performance.now();
  });
  ctx.a('🍬 0'); ctx.b('⏱ ' + DUR + ' s · 🏆 ' + mejor);
  K.raf = requestAnimationFrame(bucle);
}

function cintas(){
  if(!K) return;
  var mov = K.W < 700, ys = mov ? [0.16, 0.34, 0.52] : [0.17, 0.36, 0.55];
  var prev = K.cintas;
  K.cintas = ys.map(function(y, i){
    var ci = prev[i] || { obj: [], sig: 0.2 + i * 0.4 };
    ci.y = y * K.H; ci.dir = i % 2 ? -1 : 1;
    ci.v = (mov ? 50 : 80) + i * (mov ? 12 : 20);
    return ci;
  });
}
function tam(){ return Math.max(30, Math.min(K.W, K.H) * (K.W < 700 ? 0.1 : 0.085)); }

function lanzar(x, y){
  var sx = K.W * 0.5, sy = K.H - 10;
  // El acierto se decide en el mismo instante del toque, con un área táctil generosa
  var golpe = buscarObjetivo(x, y);
  K.tiros.push({ sx: sx, sy: sy, tx: golpe ? golpe.o.x : x, ty: golpe ? golpe.cy : y, t: 0, dur: 0.16, golpe: golpe });
  Sonido.clic();
}

function centroObjeto(ci, o){
  var R = tam();
  var alto = Math.max(8, R * 0.22);
  return ci.y + alto + R * 0.55 + Math.sin(o.f) * 2;
}

function buscarObjetivo(x, y){
  var R = tam();
  var movil = K.W < 700;
  var radio = Math.max(R * (movil ? 1.55 : 1.3), movil ? 46 : 38);
  var mejorO = null, md = Infinity;
  K.cintas.forEach(function(ci){
    ci.obj.forEach(function(o){
      if(!o.vivo) return;
      var cy = centroObjeto(ci, o);
      var d = Math.hypot(o.x - x, cy - y);
      if(d < radio && d < md){ md = d; mejorO = { o: o, ci: ci, cy: cy }; }
    });
  });
  return mejorO;
}

function acertar(golpe){
  if(!golpe || !golpe.o.vivo) return;
  var R = tam();
  var o = golpe.o, ci = golpe.ci, tp = TIPOS[o.t];
  var cy = centroObjeto(ci, o);
  // Desaparece al instante con un buen efecto visual
  ci.obj.splice(ci.obj.indexOf(o), 1);
  K.ondas.push({ x: o.x, y: cy, r: R * 0.4, vida: 0.45, col: tp.malo ? '#ff9aac' : '#ffe9a0' });
  if(tp.malo){
    K.pts = Math.max(0, K.pts + tp.pts);
    Sonido.error();
    K.textos.push({ x: o.x, y: cy - R, txt: String(tp.pts), col: '#ff9aac', vida: 1 });
    for(var q = 0; q < 10; q++){ var aq = Math.random() * 6.283; K.chis.push({ x: o.x, y: cy, vx: Math.cos(aq) * 110, vy: Math.sin(aq) * 110, vida: 0.55, col: '#8d8da8' }); }
  } else {
    K.pts += tp.pts;
    Sonido.magia();
    K.textos.push({ x: o.x, y: cy - R, txt: '+' + tp.pts, col: '#ffe680', vida: 1 });
    var n = tp.pts >= 20 ? 4 : 3;
    for(var i = 0; i < n; i++) K.caen.push({ x: o.x + (Math.random() - 0.5) * R, y: cy, vy: 60 + Math.random() * 60, img: Math.random() < 0.5 ? 'caramelo' : 'piruleta', rot: 0 });
    for(var j = 0; j < 16; j++){ var a = (j / 16) * 6.283, v = 110 + Math.random() * 90; K.chis.push({ x: o.x, y: cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v, vida: 0.65, col: j % 2 ? '#ffe7a0' : '#ffffff' }); }
    K.chis.push({ x: o.x, y: cy, vx: 0, vy: 0, vida: 0.35, col: '#fffbe8', grande: R * 0.9 });
  }
  // Aparece un objetivo nuevo en esa misma cinta
  var vivos = ci.obj.filter(function(k){ return k.vivo; }).length;
  if(vivos < 4){
    var tipo = Math.random() < 0.14 ? 7 : Math.floor(Math.random() * 7);
    ci.obj.push({ t: tipo, x: ci.dir > 0 ? -R : K.W + R, vivo: true, caida: 0, f: Math.random() * 6.28 });
  }
  K.ctx.a('🍬 ' + K.pts);
}

function fondo(c, W, H){
  if(ok('campamento-escondidos')){
    var im = IMG['campamento-escondidos'], s = Math.max(W / im.naturalWidth, H / im.naturalHeight);
    var w = im.naturalWidth * s, h = im.naturalHeight * s;
    c.drawImage(im, (W - w) / 2, 0, w, h);
  } else { c.fillStyle = '#14205a'; c.fillRect(0, 0, W, H); }
  c.fillStyle = 'rgba(8, 12, 38, 0.42)'; c.fillRect(0, 0, W, H);
}

function bucle(t){
  if(!K) return;
  var c = K.c, W = K.W, H = K.H, R = tam();
  var dt = Math.min(0.1, (t - (K.last || t)) / 1000);
  K.last = t;
  if(K.on && !K.fin) K.t += dt;

  fondo(c, W, H);

  // Cintas doradas con objetos colgados
  K.cintas.forEach(function(ci, i){
    var alto = Math.max(8, R * 0.22);
    var g = c.createLinearGradient(0, ci.y, 0, ci.y + alto);
    g.addColorStop(0, '#f3d79a'); g.addColorStop(0.5, '#c79a4e'); g.addColorStop(1, '#8a6528');
    c.fillStyle = g; c.fillRect(0, ci.y, W, alto);
    c.fillStyle = 'rgba(255, 246, 214, .55)';
    for(var x = -((K.t * ci.v * ci.dir) % 40 + 40) % 40; x < W; x += 40) c.fillRect(x, ci.y + alto * 0.35, 14, alto * 0.3);

    if(K.on && !K.fin){
      ci.sig -= dt;
      if(ci.sig <= 0){
        var tipo = Math.random() < 0.14 ? 7 : Math.floor(Math.random() * 7);
        ci.obj.push({ t: tipo, x: ci.dir > 0 ? -R : W + R, vivo: true, caida: 0, f: Math.random() * 6.28 });
        ci.sig = (1.1 + Math.random() * 0.9) * (R * 2.2) / ci.v * 1.4;
      }
    }
    for(var k = ci.obj.length - 1; k >= 0; k--){
      var o = ci.obj[k];
      if(K.on && !K.fin) o.x += ci.dir * ci.v * dt;
      o.f += dt * 3;
      var cy = ci.y + alto + R * 0.55 + Math.sin(o.f) * 2;
      c.strokeStyle = 'rgba(243, 215, 154, .8)'; c.lineWidth = 1.5;
      c.beginPath(); c.moveTo(o.x, ci.y + alto); c.lineTo(o.x, cy - R * 0.45); c.stroke();
      sprite(c, TIPOS[o.t].img, o.x, cy, R * 1.15, Math.sin(o.f) * 0.08);
      if((ci.dir > 0 && o.x > W + R * 1.5) || (ci.dir < 0 && o.x < -R * 1.5)) ci.obj.splice(k, 1);
    }
  });

  // Estrellitas lanzadas
  for(var q = K.tiros.length - 1; q >= 0; q--){
    var tr = K.tiros[q];
    tr.t += dt;
    var f = Math.min(1, tr.t / tr.dur);
    var px = tr.sx + (tr.tx - tr.sx) * f, py = tr.sy + (tr.ty - tr.sy) * f - Math.sin(f * Math.PI) * 40;
    sprite(c, 'estrella-oro', px, py, R * 0.55, f * 6);
    if(f >= 1){ if(tr.golpe) acertar(tr.golpe); K.tiros.splice(q, 1); }
  }

  // Lanzador
  c.save();
  c.shadowColor = 'rgba(255, 220, 120, .7)'; c.shadowBlur = 14;
  sprite(c, 'estrella-oro', W * 0.5, H - 10 - R * 0.35, R * 0.9, 0);
  c.restore();

  // Caramelos que caen a la cesta
  var cestaX = W - Math.min(90, W * 0.16), cestaY = H - Math.min(70, H * 0.13);
  for(var m = K.caen.length - 1; m >= 0; m--){
    var ca = K.caen[m];
    ca.vy += 520 * dt; ca.y += ca.vy * dt;
    ca.x += (cestaX - ca.x) * dt * 1.6;
    ca.rot += dt * 4;
    sprite(c, ca.img, ca.x, ca.y, R * 0.55, ca.rot);
    if(ca.y >= cestaY - R * 0.2){
      K.caen.splice(m, 1);
      K.cesta++;
      if(K.cesta >= CAP){
        K.cesta = 0; K.llenas++; K.pts += 50; K.fiesta = 1.6;
        K.ctx.a('🍬 ' + K.pts);
        K.textos.push({ x: cestaX, y: cestaY - R * 1.4, txt: '¡Cesta llena! +50', col: '#ffe680', vida: 1.6 });
        Sonido.magia();
      }
    }
  }

  // Cesta real
  sprite(c, 't-cofre', cestaX, cestaY, Math.min(110, W * 0.2), 0);
  var ancho = Math.min(100, W * 0.18);
  c.fillStyle = 'rgba(10, 14, 40, .65)'; rr(c, cestaX - ancho / 2, cestaY + R * 0.75, ancho, 9, 4); c.fill();
  c.fillStyle = '#f0c46a'; rr(c, cestaX - ancho / 2, cestaY + R * 0.75, ancho * Math.min(1, K.cesta / CAP), 9, 4); c.fill();

  if(K.fiesta > 0){
    K.fiesta -= dt;
    c.fillStyle = 'rgba(255, 230, 150, ' + Math.max(0, K.fiesta / 1.6 * 0.25).toFixed(2) + ')';
    c.fillRect(0, 0, W, H);
  }

  for(var j = K.chis.length - 1; j >= 0; j--){
    var ch = K.chis[j]; ch.x += ch.vx * dt; ch.y += ch.vy * dt; ch.vida -= dt;
    if(ch.grande){
      var fg = 1 - ch.vida / 0.35;
      c.globalAlpha = Math.max(0, 1 - fg);
      var rg = ch.grande * (0.4 + fg * 0.9);
      var gg = c.createRadialGradient(ch.x, ch.y, 0, ch.x, ch.y, rg);
      gg.addColorStop(0, 'rgba(255,255,240,1)'); gg.addColorStop(0.5, 'rgba(255,226,140,.7)'); gg.addColorStop(1, 'rgba(255,210,100,0)');
      c.fillStyle = gg; c.beginPath(); c.arc(ch.x, ch.y, rg, 0, 6.283); c.fill();
    } else {
      c.globalAlpha = Math.max(0, ch.vida / 0.65); c.fillStyle = ch.col || '#ffe7a0';
      c.beginPath(); c.arc(ch.x, ch.y, 3, 0, 6.283); c.fill();
    }
    c.globalAlpha = 1;
    if(ch.vida <= 0) K.chis.splice(j, 1);
  }
  for(var w = K.ondas.length - 1; w >= 0; w--){
    var on = K.ondas[w]; on.vida -= dt; on.r += R * 3.2 * dt;
    c.globalAlpha = Math.max(0, on.vida / 0.45);
    c.strokeStyle = on.col; c.lineWidth = 3;
    c.beginPath(); c.arc(on.x, on.y, on.r, 0, 6.283); c.stroke();
    c.globalAlpha = 1;
    if(on.vida <= 0) K.ondas.splice(w, 1);
  }
  for(var z = K.textos.length - 1; z >= 0; z--){
    var tx = K.textos[z]; tx.y -= 40 * dt; tx.vida -= dt * 0.8;
    c.globalAlpha = Math.max(0, Math.min(1, tx.vida));
    c.font = '800 20px Nunito, sans-serif'; c.textAlign = 'center';
    c.lineWidth = 4; c.strokeStyle = 'rgba(8, 10, 34, .7)'; c.strokeText(tx.txt, tx.x, tx.y);
    c.fillStyle = tx.col; c.fillText(tx.txt, tx.x, tx.y);
    c.globalAlpha = 1;
    if(tx.vida <= 0) K.textos.splice(z, 1);
  }

  if(K.on && !K.fin){
    var queda = Math.max(0, Math.ceil(DUR - K.t));
    K.ctx.b('⏱ ' + queda + ' s · 🏆 ' + K.mejor);
    if(K.t >= DUR) terminar();
  }
  K.raf = requestAnimationFrame(bucle);
}

function terminar(){
  if(!K || K.fin) return;
  K.fin = true; K.on = false;
  var p = K.pts, llenas = K.llenas;
  if(p > K.mejor){ try { localStorage.setItem('somoselfos-punteria-mejor', String(p)); } catch(_){} }
  var titulo = p >= 450 ? '¡Maestra o maestro de la puntería real!' : (p >= 250 ? '¡Qué puntería tan buena!' : (p >= 100 ? '¡Los pajes reales están encantados!' : '¡Los Reyes quieren jugar otra vez!'));
  setTimeout(function(){
    if(!K) return;
    K.ctx.fin({ titulo: titulo, puntos: '🍬 ' + p + ' puntos · ' + llenas + (llenas === 1 ? ' cesta llena' : ' cestas llenas'),
      mensaje: 'Has ayudado a llenar las cestas de la Cabalgata con caramelos y regalos del campamento real.' });
  }, 500);
}

function parar(){
  if(!K) return;
  if(K.raf) cancelAnimationFrame(K.raf);
  if(K.ajustar) window.removeEventListener('resize', K.ajustar);
  K = null;
}

O.Modulos.cintas = {
  titulo: 'Puntería real del campamento',
  sub: 'Lanza estrellitas a las cintas mágicas y llena la cesta de caramelos',
  iniciar: iniciar,
  parar: parar
};
})();
