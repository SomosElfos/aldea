/* Minijuego 1 · El Roscón de Reyes con fotomatón de corona real */
(function(){
'use strict';
var O = window.Oriente, Sonido = O.Sonido;
var camStream = null;

function pararCamara(){
  if(camStream){
    try { camStream.getTracks().forEach(function(t){ t.stop(); }); } catch(e){}
    camStream = null;
  }
}

var imgCoronaFoto = new Image();
imgCoronaFoto.src = 'assets/img/corona-foto.webp';
var repintarFoto = null;
imgCoronaFoto.onload = function(){ if(repintarFoto) repintarFoto(); };

function dibujarCoronaVector(c, x, y, escala, rotRad){
  if(imgCoronaFoto.complete && imgCoronaFoto.naturalWidth){
    c.save();
    c.translate(x, y);
    c.rotate(rotRad);
    c.scale(escala, escala);
    var w = 250, h = w * imgCoronaFoto.naturalHeight / imgCoronaFoto.naturalWidth;
    c.shadowColor = 'rgba(0,0,0,0.38)'; c.shadowBlur = 18; c.shadowOffsetY = 7;
    c.drawImage(imgCoronaFoto, -w / 2, -h * 0.62, w, h);
    c.restore();
    return;
  }
  c.save();
  c.translate(x, y);
  c.rotate(rotRad);
  c.scale(escala, escala);

  // Sombra suave
  c.shadowColor = 'rgba(0,0,0,0.45)';
  c.shadowBlur = 16; c.shadowOffsetY = 6;

  // Terciopelo interior carmesí
  c.fillStyle = '#8f172b';
  c.beginPath();
  c.moveTo(-78, 10); c.quadraticCurveTo(0, -58, 78, 10); c.lineTo(68, 36); c.lineTo(-68, 36); c.closePath();
  c.fill();

  // Cuerpo dorado principal de 5 puntas
  var grad = c.createLinearGradient(0, -70, 0, 48);
  grad.addColorStop(0, '#fff2b0');
  grad.addColorStop(0.45, '#f6be3d');
  grad.addColorStop(1, '#a9670d');
  c.fillStyle = grad;
  c.strokeStyle = '#6f3e04';
  c.lineWidth = 3;

  c.beginPath();
  c.moveTo(-88, 38);
  c.lineTo(-98, -32);
  c.lineTo(-52, 4);
  c.lineTo(-38, -56);
  c.lineTo(0, -10);
  c.lineTo(0, -72);
  c.lineTo(0, -10);
  c.lineTo(38, -56);
  c.lineTo(52, 4);
  c.lineTo(98, -32);
  c.lineTo(88, 38);
  c.closePath();
  c.fill(); c.stroke();

  // Punta central majestuosa
  c.beginPath();
  c.moveTo(-26, 12); c.lineTo(0, -74); c.lineTo(26, 12); c.closePath();
  c.fill(); c.stroke();

  // Banda inferior
  c.fillStyle = grad;
  c.beginPath(); c.roundRect(-90, 26, 180, 26, 10); c.fill(); c.stroke();
  c.shadowColor = 'transparent';

  // Perlas en las puntas
  [[-98, -36], [-38, -60], [0, -78], [38, -60], [98, -36]].forEach(function(p){
    c.fillStyle = '#fff9df';
    c.beginPath(); c.arc(p[0], p[1], 8, 0, 6.283); c.fill();
    c.strokeStyle = '#b47412'; c.lineWidth = 2; c.stroke();
  });

  // Joyas en la banda
  var joyas = [[-56, 39, '#d62839'], [-28, 39, '#1ca37c'], [0, 39, '#2563eb'], [28, 39, '#1ca37c'], [56, 39, '#d62839']];
  joyas.forEach(function(j){
    c.fillStyle = j[2];
    c.beginPath(); c.ellipse(j[0], j[1], 9, 7, 0, 0, 6.283); c.fill();
    c.strokeStyle = '#fff0b3'; c.lineWidth = 2; c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.65)';
    c.beginPath(); c.arc(j[0] - 2.5, j[1] - 2, 2.3, 0, 6.283); c.fill();
  });

  c.restore();
}

function dibujarOrnamentoTitulo(c, cx, cy){
  // Miniatura de la corona real centrada, flanqueada por finos destellos y filigranas doradas
  c.save();
  var oro = c.createLinearGradient(cx - 120, 0, cx + 120, 0);
  oro.addColorStop(0, 'rgba(255,226,140,0)'); oro.addColorStop(0.5, 'rgba(255,226,140,0.95)'); oro.addColorStop(1, 'rgba(255,226,140,0)');
  function destello(x, y, r){
    c.save(); c.translate(x, y);
    c.fillStyle = '#ffe9a6';
    c.beginPath();
    c.moveTo(0, -r); c.quadraticCurveTo(r * 0.18, -r * 0.18, r, 0); c.quadraticCurveTo(r * 0.18, r * 0.18, 0, r);
    c.quadraticCurveTo(-r * 0.18, r * 0.18, -r, 0); c.quadraticCurveTo(-r * 0.18, -r * 0.18, 0, -r);
    c.fill();
    c.restore();
  }
  var cw = 30, ch = cw;
  if(imgCoronaFoto.complete && imgCoronaFoto.naturalWidth){
    ch = cw * imgCoronaFoto.naturalHeight / imgCoronaFoto.naturalWidth;
    c.drawImage(imgCoronaFoto, cx - cw / 2, cy - ch / 2, cw, ch);
  }
  var sep = cw / 2 + 12;
  [-1, 1].forEach(function(s){
    var x1 = cx + s * sep, x2 = cx + s * (sep + 70);
    c.strokeStyle = oro; c.lineWidth = 1.4;
    c.beginPath(); c.moveTo(x1, cy); c.lineTo(x2, cy); c.stroke();
    destello(cx + s * (sep + 8), cy, 5);
    destello(cx + s * (sep + 26), cy, 3);
    c.fillStyle = '#f3cf78';
    c.beginPath(); c.arc(cx + s * (sep + 44), cy, 1.8, 0, 6.283); c.fill();
  });
  c.restore();
}

function dibujarMarcoReal(c, W, H){

  var m = 12, grosor = 32;
  var x0 = m, y0 = m, x1 = W - m, y1 = H - m;
  var ix0 = x0 + grosor, iy0 = y0 + grosor, ix1 = x1 - grosor;
  var iy1 = (H - 170) + 24;
  var g = c.createLinearGradient(0, 0, W, H);
  g.addColorStop(0, '#fff1b8'); g.addColorStop(0.25, '#e2b04a'); g.addColorStop(0.5, '#fff4c8');
  g.addColorStop(0.75, '#c8922f'); g.addColorStop(1, '#f6d98a');

  c.save();
  c.beginPath();
  c.rect(0, 0, W, H);
  c.roundRect(ix0, iy0, ix1 - ix0, iy1 - iy0, 16);
  c.fillStyle = g;
  c.fill('evenodd');
  var cy0 = iy1 + 12, cy1 = y1 - grosor + 6;
  var bg = c.createLinearGradient(0, cy0, 0, cy1);
  bg.addColorStop(0, '#14225c'); bg.addColorStop(1, '#24164f');
  c.beginPath(); c.roundRect(ix0, cy0, ix1 - ix0, cy1 - cy0, 12);
  c.fillStyle = bg; c.fill();
  c.strokeStyle = 'rgba(255, 243, 196, .9)'; c.lineWidth = 2; c.stroke();
  c.strokeStyle = 'rgba(120, 72, 10, .55)'; c.lineWidth = 1.2;
  c.beginPath(); c.roundRect(ix0 + 5, cy0 + 5, ix1 - ix0 - 10, cy1 - cy0 - 10, 9); c.stroke();

  c.strokeStyle = 'rgba(110, 66, 8, .85)'; c.lineWidth = 3;
  c.strokeRect(x0 + 1.5, y0 + 1.5, x1 - x0 - 3, y1 - y0 - 3);
  c.strokeStyle = 'rgba(120, 72, 10, .7)'; c.lineWidth = 1.5;
  c.strokeRect(x0 + 8, y0 + 8, x1 - x0 - 16, y1 - y0 - 16);
  c.strokeStyle = 'rgba(255, 250, 225, .95)'; c.lineWidth = 2.5;
  c.beginPath(); c.roundRect(ix0 - 3, iy0 - 3, ix1 - ix0 + 6, iy1 - iy0 + 6, 18); c.stroke();
  c.strokeStyle = 'rgba(120, 72, 10, .6)'; c.lineWidth = 1.5;
  c.beginPath(); c.roundRect(ix0 - 7, iy0 - 7, ix1 - ix0 + 14, iy1 - iy0 + 14, 20); c.stroke();

  function perla(x, y, r){
    var pg = c.createRadialGradient(x - r * .35, y - r * .35, r * .2, x, y, r);
    pg.addColorStop(0, '#ffffff'); pg.addColorStop(0.6, '#f4e3b4'); pg.addColorStop(1, '#b98a36');
    c.fillStyle = pg; c.beginPath(); c.arc(x, y, r, 0, 6.283); c.fill();
  }
  function rombo(x, y, r, col){
    c.save(); c.translate(x, y); c.rotate(Math.PI / 4);
    c.fillStyle = col || '#8e1d33'; c.fillRect(-r, -r, r * 2, r * 2);
    c.strokeStyle = '#fff1bf'; c.lineWidth = 1.2; c.strokeRect(-r, -r, r * 2, r * 2);
    c.restore();
  }
  var paso = 32;
  var bx0 = x0 + grosor / 2, by0 = y0 + grosor / 2, bx1 = x1 - grosor / 2, by1 = y1 - grosor / 2;
  var k = 0;
  for(var x = ix0 + 34; x < ix1 - 30; x += paso, k++){
    if(k % 3 === 2){ rombo(x, by0, 5); rombo(x, by1, 5); } else { perla(x, by0, 4.2); perla(x, by1, 4.2); }
  }
  k = 0;
  for(var y = iy0 + 34; y < y1 - grosor - 30; y += paso, k++){
    if(k % 3 === 2){ rombo(bx0, y, 5); rombo(bx1, y, 5); } else { perla(bx0, y, 4.2); perla(bx1, y, 4.2); }
  }

  function esquina(x, y, sx, sy){
    c.save(); c.translate(x, y); c.scale(sx, sy);
    c.strokeStyle = '#fff3c4'; c.lineWidth = 2.2;
    c.beginPath(); c.moveTo(8, 42); c.quadraticCurveTo(8, 8, 42, 8); c.stroke();
    c.strokeStyle = 'rgba(120, 72, 10, .8)'; c.lineWidth = 1.4;
    c.beginPath(); c.moveTo(15, 54); c.quadraticCurveTo(15, 15, 54, 15); c.stroke();
    c.fillStyle = '#8e1d33';
    c.beginPath(); c.arc(31, 31, 14, 0, 6.283); c.fill();
    c.strokeStyle = '#ffe9a6'; c.lineWidth = 2; c.stroke();
    c.fillStyle = '#ffe58a';
    c.beginPath();
    for(var i = 0; i < 16; i++){
      var rr2 = i % 2 ? 4.2 : 10, an = i * Math.PI / 8 - Math.PI / 2;
      var px = 31 + rr2 * Math.cos(an), py = 31 + rr2 * Math.sin(an);
      if(i === 0) c.moveTo(px, py); else c.lineTo(px, py);
    }
    c.closePath(); c.fill();
    perla(50, 14, 3); perla(14, 50, 3);
    c.restore();
  }
  esquina(x0, y0, 1, 1);
  esquina(x1, y0, -1, 1);
  esquina(x0, y1, 1, -1);
  esquina(x1, y1, -1, -1);

  function flor(x, y){
    c.save(); c.translate(x, y);
    c.fillStyle = '#1f7a5e';
    for(var i = 0; i < 6; i++){
      c.rotate(Math.PI / 3);
      c.beginPath(); c.ellipse(0, -8, 3.6, 7, 0, 0, 6.283); c.fill();
    }
    c.strokeStyle = '#ffe9a6'; c.lineWidth = 1;
    c.beginPath(); c.arc(0, 0, 12.5, 0, 6.283); c.stroke();
    perla(0, 0, 4.5);
    c.restore();
  }
  flor(W / 2, by0);
  flor(W / 2, by1);
  flor(bx0, (iy0 + iy1) / 2);
  flor(bx1, (iy0 + iy1) / 2);
  rombo(ix0 + 16, (cy0 + cy1) / 2, 5, '#1f5fa8');
  rombo(ix1 - 16, (cy0 + cy1) / 2, 5, '#1f5fa8');
  c.restore();
}

function abrirFotomaton(ctx, volverAlRoscon){
  pararCamara();
  ctx.a('👑 Fotomatón Real'); ctx.b('100% en tu móvil');

  var estado = {
    img: null,
    titulo: 'Rey del Roscón',
    cx: 360, cy: 195, escala: 1.0, rot: 0,
    arrastrando: false, dx: 0, dy: 0
  };

  ctx.cuerpo.innerHTML =
    '<div class="fotomaton-grid">' +
      '<div>' +
        '<div class="foto-canvas-wrap" id="fm-wrap">' +
          '<canvas id="fm-canvas" width="720" height="900"></canvas>' +
          '<video id="fm-video" class="oculto" autoplay muted playsinline></video>' +
        '</div>' +
        '<p style="text-align:center;font-size:12.5px;color:#ffe4a0;margin:8px 0 0">Arrastra la corona con el dedo para colocarla sobre tu cabeza. Con dos dedos puedes girarla e inclinarla.</p>' +
        '<div class="fm-rot-fila" style="margin-top:8px"><span>Girar corona</span>' +
          '<div class="fm-rot-ctrl">' +
            '<button type="button" class="btn-suave fm-rot-btn" id="fm-rot-menos" aria-label="Girar la corona a la izquierda">↺</button>' +
            '<input id="fm-rot-movil" type="range" min="-45" max="45" value="0" aria-label="Inclinación de la corona">' +
            '<button type="button" class="btn-suave fm-rot-btn" id="fm-rot-mas" aria-label="Girar la corona a la derecha">↻</button>' +
            '<span class="fm-rot-val" id="fm-rot-val">0°</span>' +
          '</div>' +
        '</div>' +
      '</div>' +
      '<div class="panel-magico" style="display:flex;flex-direction:column;gap:12px">' +
        '<h3 style="margin:0;font-family:Cinzel,serif;color:#ffe69e;font-size:20px">Tu foto de Rey o Reina del Roscón</h3>' +
        '<div style="display:flex;flex-wrap:wrap;gap:8px">' +
          '<button type="button" id="fm-cam" class="btn-dorado" style="flex:1">📸 Usar cámara</button>' +
          '<button type="button" id="fm-disparar" class="btn-contestar oculto" style="flex:1;padding:10px 14px;font-size:14px">✨ Hacer foto</button>' +
          '<label class="btn-suave" style="flex:1;cursor:pointer">🖼️ Elegir de galería<input id="fm-archivo" type="file" accept="image/*" style="display:none"></label>' +
        '</div>' +
        '<div>' +
          '<div style="font-size:12.5px;font-weight:800;color:#ffe4a0;margin-bottom:6px">Título del marco</div>' +
          '<div class="reyes-chips" id="fm-titulos">' +
            '<button type="button" class="rey-chip activo" data-t="Rey del Roscón">Rey del Roscón</button>' +
            '<button type="button" class="rey-chip" data-t="Reina del Roscón">Reina del Roscón</button>' +
            '<button type="button" class="rey-chip" data-t="Majestad del Roscón">Majestad del Roscón</button>' +
          '</div>' +
        '</div>' +
        '<div>' +
          '<div class="slider-row"><span>Tamaño</span><input id="fm-escala" type="range" min="45" max="180" value="100"></div>' +
          '<div class="slider-row"><span>Inclinación</span><input id="fm-rot" type="range" min="-35" max="35" value="0"></div>' +
        '</div>' +
        '<p class="aviso-privacidad">🔒 Tu foto se crea y se descarga directamente en tu propio dispositivo, sin subirse ni guardarse en ningún servidor.</p>' +
        '<div style="display:flex;flex-wrap:wrap;gap:8px">' +
          '<button type="button" id="fm-descargar" class="btn-dorado" style="flex:1">💾 Descargar foto de recuerdo</button>' +
          '<button type="button" id="fm-volver" class="btn-suave">Volver al Roscón</button>' +
        '</div>' +
      '</div>' +
    '</div>';

  var canvas = ctx.cuerpo.querySelector('#fm-canvas');
  var c2 = canvas.getContext('2d');
  var video = ctx.cuerpo.querySelector('#fm-video');
  var btnCam = ctx.cuerpo.querySelector('#fm-cam');
  var btnDisp = ctx.cuerpo.querySelector('#fm-disparar');

  function pintar(){
    var W = canvas.width, H = canvas.height;
    // Fondo mágico nocturno si aún no hay foto
    var bg = c2.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#0d1948'); bg.addColorStop(1, '#23164d');
    c2.fillStyle = bg; c2.fillRect(0, 0, W, H);

    // Zona foto recortada
    c2.save();
    c2.beginPath(); c2.roundRect(36, 36, W - 72, H - 170, 26); c2.clip();
    if(estado.img){
      var iw = estado.img.width, ih = estado.img.height;
      var boxW = W - 72, boxH = H - 170;
      var sc = Math.max(boxW / iw, boxH / ih);
      var dw = iw * sc, dh = ih * sc;
      c2.drawImage(estado.img, 36 + (boxW - dw) / 2, 36 + (boxH - dh) / 2, dw, dh);
    } else {
      c2.fillStyle = 'rgba(255, 213, 107, 0.08)';
      c2.fillRect(36, 36, W - 72, H - 170);
      c2.fillStyle = '#ffe5a3'; c2.textAlign = 'center';
      c2.font = '700 28px Georgia, serif';
      c2.fillText('Hazte una foto con la cámara', W / 2, 430);
      c2.font = '600 22px Nunito, sans-serif'; c2.fillStyle = '#dfd5f2';
      c2.fillText('o elige una de tu galería', W / 2, 470);
    }
    // Corona dorada
    dibujarCoronaVector(c2, estado.cx, estado.cy, estado.escala, estado.rot * Math.PI / 180);
    c2.restore();

    // Marco decorativo real con bordes trabajados
    dibujarMarcoReal(c2, W, H);

    // Título inferior + detalle discreto somoselfos.com
    c2.save();
    c2.textAlign = 'center'; c2.textBaseline = 'alphabetic';
    c2.fillStyle = '#fff5d8'; c2.font = '700 32px Georgia, serif';
    c2.fillText(estado.titulo, W / 2, H - 80);
    dibujarOrnamentoTitulo(c2, W / 2, H - 126);
    c2.restore();
    c2.save();
    c2.textAlign = 'center';
    c2.fillStyle = 'rgba(255, 224, 150, 0.72)'; c2.font = '600 18px Nunito, sans-serif';
    c2.fillText('somoselfos.com · Aldea del Lejano Oriente', W / 2, H - 54);
    c2.restore();
  }
  repintarFoto = pintar;
  pintar();

  // Arrastrar la corona
  function posEnCanvas(e){
    var r = canvas.getBoundingClientRect();
    var px = (e.touches ? e.touches[0].clientX : e.clientX) - r.left;
    var py = (e.touches ? e.touches[0].clientY : e.clientY) - r.top;
    return { x: px * (canvas.width / r.width), y: py * (canvas.height / r.height) };
  }
  function down(e){
    e.preventDefault();
    var p = posEnCanvas(e);
    estado.arrastrando = true;
    estado.dx = estado.cx - p.x; estado.dy = estado.cy - p.y;
  }
  function move(e){
    if(!estado.arrastrando) return;
    e.preventDefault();
    var p = posEnCanvas(e);
    estado.cx = Math.max(80, Math.min(canvas.width - 80, p.x + estado.dx));
    estado.cy = Math.max(80, Math.min(canvas.height - 190, p.y + estado.dy));
    pintar();
  }
  function up(){ estado.arrastrando = false; }
  canvas.addEventListener('pointerdown', down);
  window.addEventListener('pointermove', move);
  window.addEventListener('pointerup', up);

  // Sliders y título
  ctx.cuerpo.querySelector('#fm-escala').addEventListener('input', function(e){
    estado.escala = parseInt(e.target.value, 10) / 100; pintar();
  });
  ctx.cuerpo.querySelector('#fm-rot').addEventListener('input', function(e){
    estado.rot = parseInt(e.target.value, 10); pintar();
  });
  // Control sencillo para girar la corona (deslizador junto a la foto + botones), sincronizado con el del panel
  var rotMovil = ctx.cuerpo.querySelector('#fm-rot-movil');
  var rotPanel = ctx.cuerpo.querySelector('#fm-rot');
  var rotVal = ctx.cuerpo.querySelector('#fm-rot-val');
  function fijarRot(v){
    v = Math.max(-45, Math.min(45, Math.round(v)));
    estado.rot = v;
    if(rotMovil) rotMovil.value = String(v);
    if(rotPanel) rotPanel.value = String(Math.max(-35, Math.min(35, v)));
    if(rotVal) rotVal.textContent = v + '°';
    pintar();
  }
  if(rotMovil) rotMovil.addEventListener('input', function(e){ fijarRot(parseInt(e.target.value, 10)); });
  ctx.cuerpo.querySelector('#fm-rot-menos').addEventListener('click', function(){ Sonido.clic(); fijarRot(estado.rot - 5); });
  ctx.cuerpo.querySelector('#fm-rot-mas').addEventListener('click', function(){ Sonido.clic(); fijarRot(estado.rot + 5); });
  rotPanel.addEventListener('input', function(e){ fijarRot(parseInt(e.target.value, 10)); });

  // Gesto táctil con dos dedos para girar la corona
  var gesto = null;
  var punteros = {};
  function anguloDedos(){
    var ids = Object.keys(punteros);
    if(ids.length < 2) return null;
    var a = punteros[ids[0]], b = punteros[ids[1]];
    return Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI;
  }
  canvas.addEventListener('pointerdown', function(e){
    punteros[e.pointerId] = { x: e.clientX, y: e.clientY };
    if(Object.keys(punteros).length === 2){
      estado.arrastrando = false;
      gesto = { a0: anguloDedos(), r0: estado.rot };
    }
  });
  canvas.addEventListener('pointermove', function(e){
    if(!(e.pointerId in punteros)) return;
    punteros[e.pointerId] = { x: e.clientX, y: e.clientY };
    if(gesto){
      var a = anguloDedos();
      if(a !== null){ var dif = a - gesto.a0; if(dif > 180) dif -= 360; if(dif < -180) dif += 360; fijarRot(gesto.r0 + dif); }
    }
  });
  function soltarDedo(e){ delete punteros[e.pointerId]; if(Object.keys(punteros).length < 2) gesto = null; }
  canvas.addEventListener('pointerup', soltarDedo);
  canvas.addEventListener('pointercancel', soltarDedo);
  ctx.cuerpo.querySelectorAll('#fm-titulos .rey-chip').forEach(function(b){
    b.addEventListener('click', function(){
      Sonido.clic();
      ctx.cuerpo.querySelectorAll('#fm-titulos .rey-chip').forEach(function(x){ x.classList.remove('activo'); });
      b.classList.add('activo');
      estado.titulo = b.getAttribute('data-t');
      pintar();
    });
  });

  // Cámara delantera
  btnCam.addEventListener('click', function(){
    Sonido.clic();
    if(!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia){
      alert('Este dispositivo no permite abrir la cámara desde el navegador, pero puedes elegir una foto de tu galería.');
      return;
    }
    navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: false })
      .then(function(s){
        camStream = s;
        video.srcObject = s;
        video.classList.remove('oculto');
        canvas.classList.add('oculto');
        btnDisp.classList.remove('oculto');
        btnCam.classList.add('oculto');
      })
      .catch(function(){
        alert('No se pudo abrir la cámara. Puedes subir una foto directamente desde tu galería.');
      });
  });

  btnDisp.addEventListener('click', function(){
    Sonido.magia();
    var tmp = document.createElement('canvas');
    tmp.width = video.videoWidth || 720; tmp.height = video.videoHeight || 900;
    var tc = tmp.getContext('2d');
    tc.translate(tmp.width, 0); tc.scale(-1, 1);
    tc.drawImage(video, 0, 0, tmp.width, tmp.height);
    var im = new Image();
    im.onload = function(){
      estado.img = im;
      pararCamara();
      video.classList.add('oculto');
      canvas.classList.remove('oculto');
      btnDisp.classList.add('oculto');
      btnCam.classList.remove('oculto');
      pintar();
    };
    im.src = tmp.toDataURL('image/jpeg', 0.92);
  });

  // Galería
  ctx.cuerpo.querySelector('#fm-archivo').addEventListener('change', function(e){
    var f = e.target.files && e.target.files[0]; if(!f) return;
    pararCamara();
    video.classList.add('oculto'); canvas.classList.remove('oculto');
    btnDisp.classList.add('oculto'); btnCam.classList.remove('oculto');
    var url = URL.createObjectURL(f);
    var im = new Image();
    im.onload = function(){
      estado.img = im; pintar(); Sonido.magia();
      URL.revokeObjectURL(url);
    };
    im.src = url;
  });

  // Descargar PNG
  ctx.cuerpo.querySelector('#fm-descargar').addEventListener('click', function(){
    Sonido.magia();
    var a = document.createElement('a');
    a.download = 'foto-rey-reina-roscon-somoselfos.png';
    a.href = canvas.toDataURL('image/png');
    a.click();
  });

  ctx.cuerpo.querySelector('#fm-volver').addEventListener('click', function(){
    pararCamara();
    window.removeEventListener('pointermove', move);
    window.removeEventListener('pointerup', up);
    volverAlRoscon();
  });
}

function iniciar(ctx){
  pararCamara();
  var N = 8;
  var idxRey = Math.floor(Math.random() * N);
  var idxHaba = (idxRey + 1 + Math.floor(Math.random() * (N - 1))) % N;
  var cortadas = 0, halladoRey = false;

  ctx.a('🍰 0/' + N + ' porciones');
  ctx.b('Busca la figurita');

  // 8 porciones sobre la elipse en perspectiva del roscón real (coordenadas en % de la imagen cuadrada)
  // Ajustadas al contorno real de la masa y al hueco central de roscon-reyes.webp
  var EL = { cx: 50.0, cy: 58.6, rx: 35.2, ry: 21.9 };
  var HU = { cx: 49.6, cy: 52.6, rx: 8.6, ry: 5.6 };
  function pEl(e, a){ return [e.cx + e.rx * Math.cos(a), e.cy + e.ry * Math.sin(a)]; }
  var RADIOS_EXT = [39.71,39.4,38.89,38.24,37.54,36.79,36,35.67,35.44,35.22,35,34.65,34.21,33.71,32.84,31.94,31.14,30.48,29.9,29.41,28.92,28.44,28,27.62,27.19,26.81,26.49,26.22,25.92,25.56,25.17,24.9,24.65,24.41,24.19,23.95,23.83,23.67,23.41,23.19,22.94,22.78,22.68,22.67,22.71,22.84,22.94,23.08,23.17,23.3,23.41,23.52,23.6,23.63,23.6,23.68,23.7,23.73,23.92,24.14,24.51,24.86,25.08,25.84,26.62,27.27,27.7,28.22,28.73,29.48,29.98,30.51,31.03,31.52,32.21,33.02,33.63,34.16,34.73,35.32,36.19,36.11,36.05,36,35.84,35.6,35.32,35.02,35.4,35.76,36.14,36.49,36.83,37.13,37.37,37.49,37.49,37.41,37.27,37.03,36.75,36.41,36.02,35.6,35.13,34.63,34.13,33.6,33.08,32.57,32.08,31.6,31.13,30.68,30.27,29.87,29.49,29.13,28.79,28.49,28.19,27.9,27.63,27.4,27.19,27,26.81,26.65,26.52,26.41,26.3,26.21,26.13,26.08,26.05,26.03,26.05,26.08,26.13,26.21,26.3,26.41,26.52,26.65,26.81,27,27.19,27.4,27.63,27.9,28.19,28.49,28.79,29.13,29.49,29.87,30.27,30.68,31.13,31.6,32.08,32.57,33.08,33.6,34.13,34.65,35.17,35.7,36.22,36.71,37.19,37.67,38.1,38.48,38.84,39.14,39.4,39.59,39.71,39.79];
  function pExt(a){
    var ang = a;
    while(ang < -Math.PI) ang += Math.PI * 2;
    while(ang >= Math.PI) ang -= Math.PI * 2;
    var f = (ang + Math.PI) / (Math.PI * 2) * RADIOS_EXT.length;
    var i0 = Math.floor(f) % RADIOS_EXT.length;
    var i1 = (i0 + 1) % RADIOS_EXT.length;
    var u = f - Math.floor(f);
    var rr = RADIOS_EXT[i0] * (1 - u) + RADIOS_EXT[i1] * u;
    return [EL.cx + rr * Math.cos(a), EL.cy + rr * Math.sin(a)];
  }
  function f2(p){ return p[0].toFixed(2) + ',' + p[1].toFixed(2); }
  function ang(i){ return (i * 2 * Math.PI / N) - Math.PI / 2; }
  function arco(e, a1, a2, barrido){
    var pts = [], pasos = 14;
    for(var k = 0; k <= pasos; k++){ pts.push(pEl(e, a1 + (a2 - a1) * k / pasos)); }
    return pts;
  }
  function sectorD(i){
    var a1 = ang(i), a2 = ang(i + 1);
    var pts = [];
    var pasos = 18;
    for(var k = 0; k <= pasos; k++) pts.push(pExt(a1 + (a2 - a1) * k / pasos));
    var arcoExt = pts.map(function(p){ return ' L' + f2(p); }).join('');
    return 'M' + f2(pEl(HU, a1)) +
      arcoExt +
      ' L' + f2(pEl(HU, a2)) +
      ' A' + HU.rx + ',' + HU.ry + ' 0 0,0 ' + f2(pEl(HU, a1)) + ' Z';
  }
  var defs = '<defs>' +
    '<radialGradient id="rc-sombra" cx="50%" cy="45%" r="65%"><stop offset="0" stop-color="#6b4a2c" stop-opacity="0.01"/><stop offset="0.75" stop-color="#5a3a20" stop-opacity="0.04"/><stop offset="1" stop-color="#3e2612" stop-opacity="0.14"/></radialGradient>' +
    '<linearGradient id="rc-miga" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6dcae"/><stop offset="1" stop-color="#d9a866"/></linearGradient>' +
    '<radialGradient id="rc-brillo" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#fff6c8" stop-opacity="0.95"/><stop offset="0.5" stop-color="#ffd86b" stop-opacity="0.45"/><stop offset="1" stop-color="#ffd86b" stop-opacity="0"/></radialGradient>' +
    '</defs>';
  var huecos = '', sectores = '', detalles = '';
  for(var i = 0; i < N; i++){
    var d = sectorD(i);
    defs = defs.replace('</defs>', '<clipPath id="rc-clip-' + i + '"><path d="' + d + '"/></clipPath></defs>');
    // Plato de porcelana que queda a la vista al retirar la porción
    huecos += '<g class="hueco-plato" data-h="' + i + '" clip-path="url(#rc-clip-' + i + ')">' +
      '<image href="assets/img/roscon-plato-vacio.webp" x="0" y="0" width="100" height="100" preserveAspectRatio="none"/>' +
      '<path d="' + d + '" fill="url(#rc-sombra)"/>' +
      '</g>';
    sectores += '<path class="porcion-btn" data-i="' + i + '" d="' + d + '" fill="rgba(255,213,107,0.03)" stroke="rgba(255,236,170,0.48)" stroke-width="0.32"/>';
    // Bordes de masa cortada, sombra interior y miguitas
    var a1 = ang(i), a2 = ang(i + 1);
    var ext = arco(EL, a1, a2), inte = arco(HU, a2, a1);
    var borde = 'M' + ext.map(f2).join(' L') + ' L' + inte.map(f2).join(' L') + ' Z';
    var l1 = 'M' + f2(pEl(HU, a1)) + ' L' + f2(pExt(a1));
    var l2 = 'M' + f2(pEl(HU, a2)) + ' L' + f2(pExt(a2));
    detalles += '<g class="corte-detalle" data-c="' + i + '">' +
      '<g class="borde-corte" data-borde="izq">' +
        '<path d="' + l1 + '" stroke="#7a4514" stroke-width="0.95" stroke-opacity="0.36" stroke-linecap="round"/>' +
        '<path d="' + l1 + '" stroke="url(#rc-miga)" stroke-width="0.45" stroke-opacity="0.78" stroke-linecap="round"/>' +
      '</g>' +
      '<g class="borde-corte" data-borde="der">' +
        '<path d="' + l2 + '" stroke="#7a4514" stroke-width="0.95" stroke-opacity="0.36" stroke-linecap="round"/>' +
        '<path d="' + l2 + '" stroke="url(#rc-miga)" stroke-width="0.45" stroke-opacity="0.78" stroke-linecap="round"/>' +
      '</g>' +
      '</g>';
  }

  ctx.cuerpo.innerHTML =
    '<div class="roscon-layout">' +
      '<div class="roscon-plato">' +
        '<img src="assets/img/roscon-reyes.webp" alt="Roscón de Reyes recién horneado con fruta escarchada">' +
        '<svg class="roscon-svg" viewBox="0 0 100 100" aria-label="Porciones del Roscón de Reyes">' + defs + huecos + sectores + detalles + '<g class="roscon-sorpresas"></g></svg>' +
      '</div>' +
      '<div class="panel-magico" style="display:flex;flex-direction:column;gap:12px">' +
        '<h3 style="margin:0;font-family:Cinzel,serif;color:#ffe69e;font-size:22px">¡A cortar el Roscón de Reyes!</h3>' +
        '<p id="roscon-msg" style="margin:0;font-size:15px;line-height:1.55;color:#f5ebd6">Toca una porción del Roscón para descubrir qué esconde dentro. Si encuentras la figurita sorpresa podrás hacerte tu foto oficial con corona real.</p>' +
        '<div id="roscon-premio" class="oculto" style="text-align:center;padding:12px;border-radius:16px;background:rgba(255,213,107,0.14);border:1.5px solid var(--oro)">' +
          '<div style="font-size:44px;line-height:1">👑✨</div>' +
          '<p style="margin:8px 0 12px;font-weight:800;color:#ffe89e;font-size:16px">¡Encontraste la figurita mágica del Rey!</p>' +
          '<button type="button" id="btn-foto-corona" class="btn-dorado" style="width:100%">📸 Hazte tu foto de Rey o Reina del Roscón</button>' +
        '</div>' +
        '<div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:4px">' +
          '<button type="button" id="btn-roscon-nuevo" class="btn-suave">🍰 Otro Roscón</button>' +
          '<button type="button" id="btn-foto-directa" class="btn-suave">👑 Probar fotomatón con corona</button>' +
        '</div>' +
      '</div>' +
    '</div>';

  var svg = ctx.cuerpo.querySelector('.roscon-svg');
  var capaSorpresas = svg.querySelector('.roscon-sorpresas');
  function centroPorcion(i){
    var am = (ang(i) + ang(i + 1)) / 2;
    var po = pExt(am), pi = pEl(HU, am);
    return { x: pi[0] + (po[0] - pi[0]) * 0.5, y: pi[1] + (po[1] - pi[1]) * 0.5, a: am };
  }
  function chispas(cx, cy){
    var out = '';
    for(var k = 0; k < 8; k++){
      var a = k * Math.PI / 4 + 0.3;
      var dx = Math.cos(a) * (7 + (k % 3)), dy = Math.sin(a) * (5 + (k % 2) * 1.5);
      var r = 0.55 + (k % 3) * 0.2;
      out += '<g class="chispa-oro" style="--dx:' + dx.toFixed(2) + 'px;--dy:' + dy.toFixed(2) + 'px;animation-delay:' + (k * 0.12).toFixed(2) + 's">' +
        '<path transform="translate(' + cx.toFixed(2) + ' ' + cy.toFixed(2) + ')" d="M0,-' + (r * 2).toFixed(2) + ' L' + (r * 0.55).toFixed(2) + ',-' + (r * 0.55).toFixed(2) + ' L' + (r * 2).toFixed(2) + ',0 L' + (r * 0.55).toFixed(2) + ',' + (r * 0.55).toFixed(2) + ' L0,' + (r * 2).toFixed(2) + ' L-' + (r * 0.55).toFixed(2) + ',' + (r * 0.55).toFixed(2) + ' L-' + (r * 2).toFixed(2) + ',0 L-' + (r * 0.55).toFixed(2) + ',-' + (r * 0.55).toFixed(2) + ' Z" fill="#ffe58a"/></g>';
    }
    return out;
  }
  function mostrarSorpresa(i, tipo){
    var c = centroPorcion(i);
    var g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    g.setAttribute('class', 'sorpresa-roscon sorpresa-' + tipo);
    var figura;
    if(tipo === 'figurita'){
      var w = 13, h = w * 737 / 799;
      figura = '<ellipse cx="0" cy="' + (h * 0.36).toFixed(2) + '" rx="' + (w * 0.42).toFixed(2) + '" ry="1.1" fill="rgba(60,35,15,0.35)"/>' +
        '<image href="assets/img/corona-foto.webp" x="' + (-w / 2) + '" y="' + (-h * 0.62).toFixed(2) + '" width="' + w + '" height="' + h.toFixed(2) + '"/>';
    } else {
      figura = '<ellipse cx="0" cy="2.6" rx="3.4" ry="0.9" fill="rgba(60,35,15,0.35)"/>' +
        '<ellipse cx="0" cy="0" rx="3.3" ry="2.2" fill="#f3ead2" stroke="#b9a57a" stroke-width="0.35" transform="rotate(-20)"/>' +
        '<path d="M-1.6,-0.2 Q0,-1.3 1.7,-0.4" fill="none" stroke="#8d7a52" stroke-width="0.45" stroke-linecap="round" transform="rotate(-20)"/>' +
        '<ellipse cx="-1.1" cy="-0.9" rx="1.1" ry="0.5" fill="#ffffff" opacity="0.7" transform="rotate(-20)"/>';
    }
    g.innerHTML = '<circle cx="' + c.x.toFixed(2) + '" cy="' + c.y.toFixed(2) + '" r="9" fill="url(#rc-brillo)" class="sorpresa-halo"/>' +
      chispas(c.x, c.y) +
      '<g transform="translate(' + c.x.toFixed(2) + ' ' + c.y.toFixed(2) + ')"><g class="sorpresa-figura">' + figura + '</g></g>';
    capaSorpresas.appendChild(g);
  }

  var msg = ctx.cuerpo.querySelector('#roscon-msg');
  var premio = ctx.cuerpo.querySelector('#roscon-premio');

  ctx.cuerpo.querySelectorAll('.porcion-btn').forEach(function(p){
    p.addEventListener('click', function(){
      if(p.classList.contains('porcion-cortada') || halladoRey) return;
      p.classList.add('porcion-cortada');
      var iCorte = p.getAttribute('data-i');
      var hp = svg.querySelector('.hueco-plato[data-h="' + iCorte + '"]');
      var cd = svg.querySelector('.corte-detalle[data-c="' + iCorte + '"]');
      if(hp) hp.classList.add('visible');
      if(cd) cd.classList.add('visible');
      // Si la porción vecina ya está cortada, oculta la línea divisoria entre ambas para que el plato vacío sea continuo
      var idxN = parseInt(iCorte, 10);
      var prevN = (idxN - 1 + N) % N, nextN = (idxN + 1) % N;
      if(svg.querySelector('.porcion-btn[data-i="' + prevN + '"].porcion-cortada')){
        var b1 = cd && cd.querySelector('[data-borde="izq"]');
        var b2 = svg.querySelector('.corte-detalle[data-c="' + prevN + '"] [data-borde="der"]');
        if(b1) b1.style.display = 'none';
        if(b2) b2.style.display = 'none';
      }
      if(svg.querySelector('.porcion-btn[data-i="' + nextN + '"].porcion-cortada')){
        var b3 = cd && cd.querySelector('[data-borde="der"]');
        var b4 = svg.querySelector('.corte-detalle[data-c="' + nextN + '"] [data-borde="izq"]');
        if(b3) b3.style.display = 'none';
        if(b4) b4.style.display = 'none';
      }
      cortadas++;
      ctx.a('🍰 ' + cortadas + '/' + N + ' porciones');
      var idx = parseInt(p.getAttribute('data-i'), 10);

      if(idx === idxRey){
        halladoRey = true;
        Sonido.magia();
        ctx.b('👑 ¡Figurita!');
        msg.textContent = '¡Bravo! Entre la crema y la fruta escarchada ha aparecido la figurita dorada. Hoy te coronamos Rey o Reina del Roscón.';
        premio.classList.remove('oculto');
        mostrarSorpresa(idx, 'figurita');
      } else if(idx === idxHaba){
        Sonido.error();
        mostrarSorpresa(idx, 'haba');
        msg.textContent = '🫘 ¡Uy, te ha tocado el haba! Pero en el Lejano Oriente hoy invita la magia, sigue cortando hasta encontrar la figurita.';
      } else {
        Sonido.clic();
        msg.textContent = '😋 ¡Qué rico bocado de brioche y azúcar! Aquí no está la figurita, prueba otra porción.';
      }
    });
  });

  ctx.cuerpo.querySelector('#btn-foto-corona').addEventListener('click', function(){
    Sonido.clic();
    abrirFotomaton(ctx, function(){ iniciar(ctx); });
  });
  ctx.cuerpo.querySelector('#btn-foto-directa').addEventListener('click', function(){
    Sonido.clic();
    abrirFotomaton(ctx, function(){ iniciar(ctx); });
  });
  ctx.cuerpo.querySelector('#btn-roscon-nuevo').addEventListener('click', function(){
    Sonido.clic();
    iniciar(ctx);
  });
}

O.Modulos.roscon = {
  titulo: 'El Roscón de Reyes',
  sub: 'Encuentra la figurita y hazte tu foto con corona real',
  iniciar: iniciar,
  parar: pararCamara
};
})();
