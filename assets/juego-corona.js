/* Minijuego 2 · Decora tu corona real */
(function(){
'use strict';
var O = window.Oriente, Sonido = O.Sonido;

var JOYAS = [
  { id: 'rubi', img: 'joya-rubi', nom: 'Rubí' },
  { id: 'esmeralda', img: 'joya-esmeralda', nom: 'Esmeralda' },
  { id: 'zafiro', img: 'joya-zafiro', nom: 'Zafiro' },
  { id: 'diamante', img: 'joya-diamante', nom: 'Diamante' },
  { id: 'perla', img: 'joya-perla', nom: 'Perla' },
  { id: 'filigrana', img: 'joya-filigrana', nom: 'Filigrana' },
  { id: 'estrella', img: 'joya-estrella', nom: 'Estrella dorada' },
  { id: 'amatista', img: 'joya-amatista', nom: 'Amatista' },
  { id: 'topacio', img: 'joya-topacio', nom: 'Topacio' },
  { id: 'aguamarina', img: 'joya-aguamarina', nom: 'Aguamarina' }
];
var IMG_JOYAS = {};
JOYAS.forEach(function(j){ var im = new Image(); im.src = 'assets/img/' + j.img + '.webp'; IMG_JOYAS[j.id] = im; });

function iniciar(ctx){
  var sel = JOYAS[0];
  var tam = 60;
  var adornos = [];
  var imgBase = new Image();

  ctx.a('💎 0 adornos');
  ctx.b('Toca la corona');

  var botonesJoyas = JOYAS.map(function(j, idx){
    return '<button type="button" class="joya-btn' + (idx === 0 ? ' activo' : '') + '" data-i="' + idx + '" aria-label="' + j.nom + '">' +
      '<img src="assets/img/' + j.img + '.webp" alt="" draggable="false"><span class="j-nom">' + j.nom + '</span></button>';
  }).join('');

  ctx.cuerpo.innerHTML =
    '<div class="corona-layout">' +
      '<div class="corona-lienzo-wrap">' +
        '<canvas id="cor-canvas" width="900" height="900"></canvas>' +
      '</div>' +
      '<div class="panel-magico" style="display:flex;flex-direction:column;gap:12px">' +
        '<h3 style="margin:0;font-family:Cinzel,serif;color:#ffe69e;font-size:20px">Taller de Joyas Reales</h3>' +
        '<p style="margin:0;font-size:13.5px;color:#efe3cb;line-height:1.45">Elige una joya o pegatina mágica y toca sobre la corona para colocarla donde más te guste.</p>' +
        '<div class="joyas-grid" id="cor-joyas">' + botonesJoyas + '</div>' +
        '<div class="slider-row"><span>Tamaño</span><input id="cor-tam" type="range" min="30" max="120" value="60"></div>' +
        '<div style="display:flex;flex-wrap:wrap;gap:8px">' +
          '<button type="button" id="cor-deshacer" class="btn-suave">↩ Quitar último</button>' +
          '<button type="button" id="cor-limpiar" class="btn-suave">🧹 Empezar de cero</button>' +
        '</div>' +
        '<button type="button" id="cor-guardar" class="btn-dorado" style="width:100%">💾 Guardar mi corona real</button>' +
      '</div>' +
    '</div>';

  var canvas = ctx.cuerpo.querySelector('#cor-canvas');
  var c2 = canvas.getContext('2d');

  function dibujar(){
    c2.clearRect(0, 0, 900, 900);
    if(imgBase.complete && imgBase.naturalWidth){
      c2.drawImage(imgBase, 0, 0, 900, 900);
    }
    adornos.forEach(function(a){
      var im = IMG_JOYAS[a.id];
      if(!im || !im.complete || !im.naturalWidth) return;
      var k = a.tam / Math.max(im.naturalWidth, im.naturalHeight);
      var w = im.naturalWidth * k, h = im.naturalHeight * k;
      c2.save();
      c2.shadowColor = 'rgba(40, 20, 0, 0.35)';
      c2.shadowBlur = 8; c2.shadowOffsetY = 4;
      c2.drawImage(im, a.x - w / 2, a.y - h / 2, w, h);
      c2.restore();
    });
  }

  imgBase.onload = dibujar;
  imgBase.src = 'assets/img/corona-sencilla.webp';
  JOYAS.forEach(function(j){ IMG_JOYAS[j.id].addEventListener('load', dibujar); });

  ctx.cuerpo.querySelectorAll('.joya-btn').forEach(function(b){
    b.addEventListener('click', function(){
      Sonido.clic();
      ctx.cuerpo.querySelectorAll('.joya-btn').forEach(function(x){ x.classList.remove('activo'); });
      b.classList.add('activo');
      sel = JOYAS[parseInt(b.getAttribute('data-i'), 10)];
    });
  });

  ctx.cuerpo.querySelector('#cor-tam').addEventListener('input', function(e){
    tam = parseInt(e.target.value, 10);
  });

  canvas.addEventListener('pointerdown', function(e){
    var r = canvas.getBoundingClientRect();
    var x = (e.clientX - r.left) * (900 / r.width);
    var y = (e.clientY - r.top) * (900 / r.height);
    adornos.push({ id: sel.id, x: x, y: y, tam: tam * 1.6 });
    Sonido.magia();
    ctx.a('💎 ' + adornos.length + (adornos.length === 1 ? ' adorno' : ' adornos'));
    dibujar();
  });

  ctx.cuerpo.querySelector('#cor-deshacer').addEventListener('click', function(){
    if(!adornos.length) return;
    adornos.pop(); Sonido.clic();
    ctx.a('💎 ' + adornos.length + (adornos.length === 1 ? ' adorno' : ' adornos'));
    dibujar();
  });
  ctx.cuerpo.querySelector('#cor-limpiar').addEventListener('click', function(){
    adornos = []; Sonido.clic();
    ctx.a('💎 0 adornos');
    dibujar();
  });
  ctx.cuerpo.querySelector('#cor-guardar').addEventListener('click', function(){
    Sonido.magia();
    var a = document.createElement('a');
    a.download = 'mi-corona-real-somoselfos.png';
    a.href = canvas.toDataURL('image/png');
    a.click();
  });
}

O.Modulos.corona = {
  titulo: 'Decora tu corona real',
  sub: 'Llénala de joyas, estrellas y destellos mágicos',
  iniciar: iniciar
};
})();
