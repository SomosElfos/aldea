/* Minijuego · Vuelo a la Estrella (alfombra mágica) */
(function(){
'use strict';
var O = window.Oriente, Sonido = O.Sonido;
var V = null;

var IMG = null;
function cargar(){
  if(IMG) return;
  IMG = {};
  ['alfombra', 'regalito', 'estrella-oro', 'nube-tormenta', 'nube-arena', 'caramelo'].forEach(function(n){
    var im = new Image(); im.src = 'assets/img/' + n + '.webp'; IMG[n] = im;
  });
}
function ok(n){ var im = IMG[n]; return im && im.complete && im.naturalWidth > 0; }
function sprite(c, n, x, y, caja, rot){
  if(!ok(n)) return false;
  var im = IMG[n], s = caja / Math.max(im.naturalWidth, im.naturalHeight);
  var w = im.naturalWidth * s, h = im.naturalHeight * s;
  c.save(); c.translate(x, y); if(rot) c.rotate(rot); c.drawImage(im, -w / 2, -h / 2, w, h); c.restore();
  return true;
}

function iniciar(ctx){
  cargar();
  parar();
  ctx.cuerpo.innerHTML =
    '<div class="vuelo-zona" id="vuelo-zona"><canvas id="vuelo-canvas"></canvas>' +
      '<div class="juego-intro" id="vuelo-intro">' +
        '<img src="assets/img/alfombra.webp" alt="" class="intro-img">' +
        '<h3>Vuelo a la Estrella</h3>' +
        '<p>Sube a la alfombra mágica y sigue la Estrella de Oriente por el cielo nocturno. Recoge regalos y estrellas mágicas y esquiva las nubes de tormenta y de arena. Arrastra la alfombra con el dedo o usa las flechas.</p>' +
        '<button type="button" class="btn-dorado" id="vuelo-empezar">¡A volar!</button>' +
      '</div>' +
    '</div>';
  var zona = ctx.cuerpo.querySelector('#vuelo-zona');
  var cv = ctx.cuerpo.querySelector('#vuelo-canvas');
  var c = cv.getContext('2d');
  V = { ctx: ctx, zona: zona, cv: cv, c: c, W: 0, H: 0, x: 0, y: 0, tx: 0, ty: 0, obj: [], chis: [], estrellas: [],
        vidas: 3, pts: 0, t: 0, on: false, fin: false, inv: 0, sig: 0.5, fondo: 0, raf: 0, last: 0, keys: {}, drag: false, tilt: 0 };

  for(var i = 0; i < 90; i++) V.estrellas.push({ x: Math.random(), y: Math.random(), r: Math.random() * 1.6 + 0.4, f: Math.random() * 6.28 });

  function ajustar(){
    if(!V) return;
    var d = Math.min(window.devicePixelRatio || 1, 2), r = cv.getBoundingClientRect();
    V.W = r.width; V.H = r.height;
    cv.width = Math.round(r.width * d); cv.height = Math.round(r.height * d);
    c.setTransform(d, 0, 0, d, 0, 0);
    if(!V.x){ V.x = V.tx = V.W * 0.25; V.y = V.ty = V.H * 0.5; }
  }
  ajustar();
  V.ajustar = ajustar;
  window.addEventListener('resize', ajustar);

  function pos(e){ var r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
  zona.addEventListener('pointerdown', function(e){ if(!V || !V.on) return; e.preventDefault(); V.drag = true; var p = pos(e); V.tx = p.x; V.ty = p.y; try { zona.setPointerCapture(e.pointerId); } catch(_){} });
  zona.addEventListener('pointermove', function(e){ if(!V || !V.drag) return; var p = pos(e); V.tx = p.x; V.ty = p.y; });
  zona.addEventListener('pointerup', function(){ if(V) V.drag = false; });
  zona.addEventListener('pointercancel', function(){ if(V) V.drag = false; });
  V.key = function(e){
    var k = e.key;
    if(k === 'ArrowUp' || k === 'ArrowDown' || k === 'ArrowLeft' || k === 'ArrowRight'){ e.preventDefault(); if(V) V.keys[k] = true; }
  };
  V.keyUp = function(e){ if(V) V.keys[e.key] = false; };
  window.addEventListener('keydown', V.key);
  window.addEventListener('keyup', V.keyUp);

  ctx.cuerpo.querySelector('#vuelo-empezar').addEventListener('click', function(){
    if(!V) return;
    Sonido.magia();
    ctx.cuerpo.querySelector('#vuelo-intro').classList.add('oculto');
    V.on = true; V.last = performance.now();
  });

  ctx.a('⭐ 0'); ctx.b('💛💛💛');
  V.raf = requestAnimationFrame(bucle);
}

function tam(){ return Math.max(64, Math.min(V.W, V.H) * (V.W < 600 ? 0.26 : 0.2)); }

function crear(){
  var nivel = Math.min(1, V.t / 40);
  var r = Math.random();
  var tipo = r < 0.26 + nivel * 0.12 ? (Math.random() < 0.5 ? 'tormenta' : 'arena') : (r < 0.62 ? 'regalo' : (r < 0.86 ? 'estrella' : 'caramelo'));
  var s = tam();
  V.obj.push({ tipo: tipo, x: V.W + s, y: s * 0.6 + Math.random() * (V.H - s * 1.2), s: tipo === 'tormenta' || tipo === 'arena' ? s * 1.05 : s * 0.62,
    v: V.W * (0.2 + nivel * 0.16) * (0.85 + Math.random() * 0.3), f: Math.random() * 6.28 });
}

function chispas(x, y, col, n){
  for(var i = 0; i < n; i++){
    var a = Math.random() * 6.283, v = 40 + Math.random() * 120;
    V.chis.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, vida: 0.7, col: col });
  }
}

function dibujarEstrellaGuia(c, x, y, s, t){
  c.save(); c.translate(x, y);
  var g = c.createRadialGradient(0, 0, 0, 0, 0, s * 1.6);
  g.addColorStop(0, 'rgba(255, 244, 200, .85)'); g.addColorStop(0.35, 'rgba(255, 210, 110, .35)'); g.addColorStop(1, 'rgba(255, 200, 90, 0)');
  c.fillStyle = g; c.beginPath(); c.arc(0, 0, s * 1.6, 0, 6.283); c.fill();
  c.rotate(Math.sin(t * 0.8) * 0.08);
  c.fillStyle = '#fff4c8'; c.beginPath();
  for(var i = 0; i < 10; i++){
    var a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? s * 0.42 : s;
    c.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  c.closePath(); c.fill();
  c.restore();
}

function bucle(t){
  if(!V) return;
  var c = V.c, W = V.W, H = V.H;
  var dt = Math.min(0.05, (t - (V.last || t)) / 1000);
  V.last = t;
  if(V.on && !V.fin) V.t += dt;

  // Cielo
  var bg = c.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#070d2a'); bg.addColorStop(0.55, '#14205a'); bg.addColorStop(1, '#2a2358');
  c.fillStyle = bg; c.fillRect(0, 0, W, H);
  if(V.on) V.fondo += dt * W * 0.05;
  V.estrellas.forEach(function(s){
    var x = ((s.x * W - V.fondo * (0.4 + s.r * 0.3)) % W + W) % W;
    var al = 0.35 + 0.6 * (0.5 + 0.5 * Math.sin(s.f + t * 0.002));
    c.fillStyle = 'rgba(255, 242, 205, ' + al.toFixed(2) + ')';
    c.beginPath(); c.arc(x, s.y * H, s.r, 0, 6.283); c.fill();
  });
  // Dunas lejanas
  c.fillStyle = 'rgba(70, 52, 70, .55)';
  c.beginPath(); c.moveTo(0, H);
  for(var dx = 0; dx <= W; dx += 12){
    var off = V.fondo * 1.6;
    c.lineTo(dx, H - H * 0.12 - Math.sin((dx + off) / W * 5 + 1) * H * 0.035 - Math.sin((dx + off) / W * 11) * H * 0.015);
  }
  c.lineTo(W, H); c.closePath(); c.fill();

  var s = tam();
  dibujarEstrellaGuia(c, W * 0.86, H * 0.16, s * 0.42, V.t);

  if(V.on && !V.fin){
    var vel = 520;
    if(V.keys.ArrowLeft) V.tx -= vel * dt;
    if(V.keys.ArrowRight) V.tx += vel * dt;
    if(V.keys.ArrowUp) V.ty -= vel * dt;
    if(V.keys.ArrowDown) V.ty += vel * dt;
    V.tx = Math.max(s * 0.5, Math.min(W * 0.7, V.tx));
    V.ty = Math.max(s * 0.4, Math.min(H - s * 0.4, V.ty));
    var py = V.y;
    V.x += (V.tx - V.x) * Math.min(1, dt * 9);
    V.y += (V.ty - V.y) * Math.min(1, dt * 9);
    V.tilt = Math.max(-0.25, Math.min(0.25, (V.y - py) * 0.05));
    if(V.inv > 0) V.inv -= dt;

    V.sig -= dt;
    if(V.sig <= 0){ crear(); V.sig = Math.max(0.42, 0.95 - V.t * 0.012) * (0.75 + Math.random() * 0.5); }

    for(var i = V.obj.length - 1; i >= 0; i--){
      var o = V.obj[i];
      o.x -= o.v * dt;
      o.f += dt * 2;
      var yy = o.y + Math.sin(o.f) * 6;
      var malo = o.tipo === 'tormenta' || o.tipo === 'arena';
      var d = Math.hypot(o.x - V.x, yy - V.y);
      if(d < (malo ? s * 0.42 + o.s * 0.36 : s * 0.45 + o.s * 0.45)){
        if(malo){
          if(V.inv <= 0){
            V.vidas--; V.inv = 1.4;
            Sonido.error();
            chispas(o.x, yy, '#c9c2ff', 14);
            V.obj.splice(i, 1);
            V.ctx.b('💛'.repeat(Math.max(0, V.vidas)) + '🖤'.repeat(3 - Math.max(0, V.vidas)));
            if(V.vidas <= 0) terminar();
          }
          continue;
        }
        var val = o.tipo === 'estrella' ? 3 : (o.tipo === 'regalo' ? 2 : 1);
        V.pts += val;
        Sonido.magia();
        chispas(o.x, yy, '#ffe28a', 12);
        V.ctx.a('⭐ ' + V.pts);
        V.obj.splice(i, 1);
        continue;
      }
      if(o.x < -o.s) V.obj.splice(i, 1);
    }
  }

  // Objetos
  V.obj.forEach(function(o){
    var yy = o.y + Math.sin(o.f) * 6;
    var nombre = o.tipo === 'tormenta' ? 'nube-tormenta' : (o.tipo === 'arena' ? 'nube-arena' : (o.tipo === 'regalo' ? 'regalito' : (o.tipo === 'estrella' ? 'estrella-oro' : 'caramelo')));
    if(o.tipo === 'estrella'){ c.save(); c.shadowColor = 'rgba(255, 220, 120, .9)'; c.shadowBlur = 14; }
    sprite(c, nombre, o.x, yy, o.s * (o.tipo === 'tormenta' || o.tipo === 'arena' ? 1.3 : 1.25), o.tipo === 'regalo' ? Math.sin(o.f) * 0.15 : 0);
    if(o.tipo === 'estrella') c.restore();
  });

  // Estela dorada de la alfombra
  if(V.x){
    for(var k = 1; k <= 7; k++){
      var a = 0.35 * (1 - k / 8);
      c.fillStyle = 'rgba(255, 222, 140, ' + a.toFixed(2) + ')';
      c.beginPath(); c.arc(V.x - s * 0.55 - k * s * 0.16, V.y + s * 0.12 + Math.sin(V.t * 6 + k) * 3, s * 0.05 * (1 - k / 10), 0, 6.283); c.fill();
    }
  }

  // Alfombra mágica
  if(!(V.inv > 0 && Math.floor(V.inv * 10) % 2 === 0)){
    c.save();
    c.shadowColor = 'rgba(255, 210, 120, .45)'; c.shadowBlur = 18;
    sprite(c, 'alfombra', V.x, V.y + Math.sin(V.t * 3) * 3, s * 1.25, V.tilt);
    c.restore();
  }

  for(var j = V.chis.length - 1; j >= 0; j--){
    var ch = V.chis[j];
    ch.x += ch.vx * dt; ch.y += ch.vy * dt; ch.vida -= dt;
    c.globalAlpha = Math.max(0, ch.vida / 0.7);
    c.fillStyle = ch.col;
    c.beginPath(); c.arc(ch.x, ch.y, 3, 0, 6.283); c.fill();
    c.globalAlpha = 1;
    if(ch.vida <= 0) V.chis.splice(j, 1);
  }

  if(V.on && !V.fin && V.t >= 60) terminar(true);

  V.raf = requestAnimationFrame(bucle);
}

function terminar(completo){
  if(!V || V.fin) return;
  V.fin = true; V.on = false;
  var p = V.pts;
  var titulo = p >= 60 ? '¡Piloto real de la Estrella!' : (p >= 30 ? '¡Qué vuelo tan mágico!' : '¡Buen viaje, pequeño paje!');
  setTimeout(function(){
    if(!V) return;
    V.ctx.fin({
      titulo: titulo,
      puntos: '⭐ ' + p + ' puntos',
      mensaje: completo ? 'Has seguido la Estrella de Oriente durante todo el vuelo y la alfombra mágica vuelve al campamento cargada de regalos.' : 'La alfombra mágica vuelve al campamento. ¡Inténtalo otra vez y recoge todavía más estrellas!'
    });
  }, 600);
}

function parar(){
  if(!V) return;
  if(V.raf) cancelAnimationFrame(V.raf);
  if(V.ajustar) window.removeEventListener('resize', V.ajustar);
  if(V.key) window.removeEventListener('keydown', V.key);
  if(V.keyUp) window.removeEventListener('keyup', V.keyUp);
  V = null;
}

O.Modulos.vuelo = {
  titulo: 'Vuelo a la Estrella',
  sub: 'Vuela en alfombra mágica recogiendo regalos y esquivando nubes',
  iniciar: iniciar,
  parar: parar
};
})();
