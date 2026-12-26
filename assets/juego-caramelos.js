/* Minijuego 5 · Lluvia de caramelos de la Cabalgata */
(function(){
'use strict';
var O = window.Oriente, Sonido = O.Sonido;
var raf = 0, keyHandler = null;

var IMG = null;
function cargar(){
  if(IMG) return;
  IMG = {};
  ['cabalgata-escritorio', 'cabalgata-movil', 'cesta', 'caramelo', 'piruleta', 'regalito', 'estrella-oro', 'carbon'].forEach(function(n){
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
function fondo(c, n, W, H){
  if(!ok(n)){ c.fillStyle = '#0c1640'; c.fillRect(0, 0, W, H); return; }
  var im = IMG[n], s = Math.max(W / im.naturalWidth, H / im.naturalHeight);
  var w = im.naturalWidth * s, h = im.naturalHeight * s;
  c.drawImage(im, (W - w) / 2, (H - h) * 0.5, w, h);
}

function iniciar(ctx){
  cargar();
  var DUR = 35;
  var puntos = 0, t0 = performance.now(), ultimo = t0, proxSpawn = 0;
  var objetos = [], chispas = [];
  var cestaX = 0.5;

  ctx.a('🍬 0 puntos');
  ctx.b('⏱ ' + DUR + ' s');

  ctx.cuerpo.innerHTML =
    '<p style="text-align:center;margin:0 0 8px;color:#ffe6a1;font-size:13.5px">Mueve la cesta real para atrapar caramelos y regalos de la Cabalgata y esquiva el carbón</p>' +
    '<div class="caramelos-wrap" id="car-wrap"><canvas id="car-canvas"></canvas></div>';

  var wrap = ctx.cuerpo.querySelector('#car-wrap');
  var canvas = ctx.cuerpo.querySelector('#car-canvas');
  var c2 = canvas.getContext('2d');

  function mover(clientX){
    var r = canvas.getBoundingClientRect();
    cestaX = Math.max(0.08, Math.min(0.92, (clientX - r.left) / r.width));
  }
  canvas.addEventListener('pointermove', function(e){ mover(e.clientX); });
  canvas.addEventListener('pointerdown', function(e){ mover(e.clientX); });

  keyHandler = function(e){
    if(e.key === 'ArrowLeft') cestaX = Math.max(0.08, cestaX - 0.06);
    else if(e.key === 'ArrowRight') cestaX = Math.min(0.92, cestaX + 0.06);
  };
  window.addEventListener('keydown', keyHandler);

  function spawn(W){
    var rnd = Math.random();
    var tipo = rnd < 0.2 ? 'carbon' : (rnd < 0.36 ? 'estrella-oro' : (rnd < 0.52 ? 'piruleta' : (rnd < 0.78 ? 'caramelo' : 'regalito')));
    var val = tipo === 'carbon' ? -2 : (tipo === 'estrella-oro' ? 3 : (tipo === 'regalito' ? 2 : 1));
    objetos.push({
      x: 34 + Math.random() * (W - 68),
      y: -40,
      vy: 145 + Math.random() * 115,
      rot: (Math.random() - 0.5) * 0.6,
      vrot: (Math.random() - 0.5) * 2.2,
      tipo: tipo, val: val
    });
  }

  function loop(t){
    var r = wrap.getBoundingClientRect();
    var W = Math.max(300, Math.round(r.width)), H = Math.max(300, Math.round(r.height));
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    if(canvas.width !== Math.round(W * dpr) || canvas.height !== Math.round(H * dpr)){
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    }
    c2.setTransform(dpr, 0, 0, dpr, 0, 0);

    var dt = Math.min(0.05, (t - ultimo) / 1000);
    ultimo = t;
    var trans = (t - t0) / 1000;
    var queda = Math.max(0, Math.ceil(DUR - trans));
    ctx.b('⏱ ' + queda + ' s');

    if(trans >= DUR){
      parar();
      ctx.fin({
        titulo: puntos >= 25 ? '¡Campeón o Campeona de la Cabalgata!' : '¡Qué dulce Cabalgata!',
        puntos: '🍬 ' + puntos + ' puntos',
        mensaje: 'Has llenado tu cesta real de caramelos y regalitos mágicos de Melchor, Gaspar y Baltasar.'
      });
      return;
    }

    proxSpawn -= dt;
    if(proxSpawn <= 0){ spawn(W); proxSpawn = 0.42 + Math.random() * 0.25; }

    fondo(c2, W < H ? 'cabalgata-movil' : 'cabalgata-escritorio', W, H);
    c2.fillStyle = 'rgba(6, 10, 34, 0.18)'; c2.fillRect(0, 0, W, H);

    var bw = Math.min(150, W * 0.3), bh = bw * 0.72;
    var bx = cestaX * W, by = H - bh * 0.55 - 6;
    var tam = Math.min(58, Math.max(38, W * 0.075));

    for(var i = objetos.length - 1; i >= 0; i--){
      var o = objetos[i];
      o.y += o.vy * dt; o.rot += o.vrot * dt;
      if(o.tipo === 'estrella-oro'){
        c2.save(); c2.shadowColor = 'rgba(255, 220, 120, .9)'; c2.shadowBlur = 16; sprite(c2, o.tipo, o.x, o.y, tam * 1.05, o.rot); c2.restore();
      } else {
        sprite(c2, o.tipo, o.x, o.y, tam, o.rot);
      }

      if(o.y >= by - bh * 0.45 && o.y <= by + bh * 0.25 && Math.abs(o.x - bx) <= bw * 0.5){
        puntos = Math.max(0, puntos + o.val);
        ctx.a('🍬 ' + puntos + ' puntos');
        if(o.val > 0) Sonido.magia(); else Sonido.error();
        chispas.push({ x: o.x, y: by - bh * 0.5, txt: (o.val > 0 ? '+' + o.val : String(o.val)), col: o.val > 0 ? '#ffe680' : '#ff8599', vida: 1 });
        objetos.splice(i, 1);
      } else if(o.y > H + 40){
        objetos.splice(i, 1);
      }
    }

    c2.save();
    c2.shadowColor = 'rgba(0, 0, 0, .45)'; c2.shadowBlur = 14; c2.shadowOffsetY = 6;
    sprite(c2, 'cesta', bx, by, bw, 0);
    c2.restore();

    for(var j = chispas.length - 1; j >= 0; j--){
      var ch = chispas[j]; ch.y -= 55 * dt; ch.vida -= dt * 1.4;
      c2.fillStyle = ch.col; c2.globalAlpha = Math.max(0, ch.vida);
      c2.font = '800 22px Nunito, sans-serif'; c2.textAlign = 'center';
      c2.lineWidth = 4; c2.strokeStyle = 'rgba(10, 12, 40, .6)';
      c2.strokeText(ch.txt, ch.x, ch.y);
      c2.fillText(ch.txt, ch.x, ch.y);
      c2.globalAlpha = 1;
      if(ch.vida <= 0) chispas.splice(j, 1);
    }

    raf = requestAnimationFrame(loop);
  }
  raf = requestAnimationFrame(loop);
}

function parar(){
  if(raf){ cancelAnimationFrame(raf); raf = 0; }
  if(keyHandler){ window.removeEventListener('keydown', keyHandler); keyHandler = null; }
}

O.Modulos.caramelos = {
  titulo: 'Lluvia de caramelos de la Cabalgata',
  sub: 'Atrapa caramelos y estrellas mientras esquivas el carbón',
  iniciar: iniciar,
  parar: parar
};
})();
