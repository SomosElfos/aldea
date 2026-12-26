/* Seguir la Estrella de Oriente · Recorrido mágico de los Reyes Magos por las grandes ciudades del mundo */
(function(){
'use strict';
var O = window.Oriente, Sonido = O.Sonido;
var raf = 0, timerReloj = 0;

function lonLatXY(lon, lat){
  var x = ((lon + 30) % 360 + 360) % 360 * 10;
  var y = (84 - lat) * 10;
  return [x, y];
}

var NOTAS = {
  'India': 'La Estrella asoma por el cielo de Asia y despierta a los primeros pajes.',
  'Pakistán': 'La caravana real cruza montañas y valles siguiendo la luz dorada.',
  'Afganistán': 'Los camellos avanzan despacio por los caminos de las montañas.',
  'Irán': 'En la antigua Persia, Melchor, Gaspar y Baltasar preparan el oro, el incienso y la mirra.',
  'Irak': 'Junto a los grandes ríos, la caravana descansa bajo un cielo lleno de estrellas.',
  'Arabia Saudí': 'Las dunas brillan con el reflejo de la Estrella de Oriente.',
  'Palestina': 'La Estrella se acerca a Tierra Santa.',
  'Tierra Santa': 'La Estrella de Oriente se detiene sobre Belén e ilumina el portal.',
  'Egipto': 'Sus Majestades siguen el viaje por las orillas del gran río.',
  'Marruecos': 'Desde el norte de África se ve ya el brillo de Europa al otro lado del mar.',
  'Grecia': 'Los pajes reales saludan desde las islas doradas del Mediterráneo.',
  'Italia': 'La Estrella cruza el cielo de Italia camino del oeste.',
  'Francia': 'Queda muy poco para llegar a las casas de España.',
  'España': 'Los farolillos ya brillan esperando la gran Cabalgata de Reyes.',
  'Portugal': 'También en Portugal las niñas y los niños dejan sus zapatos junto a la ventana.',
  'Brasil': 'La Estrella cruza el océano para llevar ilusión a América.',
  'México': 'En México se espera con alegría el Día de Reyes.'
};


// Curva suave sin bucles (Catmull-Rom centrípeta) que pasa por cada ciudad.
// Devuelve, por cada tramo entre ciudades, una lista de puntos muestreados.
var TRAMOS_CURVA = [];
function construirCurva(){
  var pts = PARADAS_CURVA, n = pts.length;
  TRAMOS_CURVA = [];
  function tj(ti, a, b){
    var d = Math.hypot(b.x - a.x, b.y - a.y);
    return ti + Math.sqrt(Math.max(d, 1e-6));
  }
  function mix(a, b, ta, tb, t){
    var w = (tb - ta) || 1e-6;
    return { x: ((tb - t) * a.x + (t - ta) * b.x) / w, y: ((tb - t) * a.y + (t - ta) * b.y) / w };
  }
  for(var i = 0; i < n - 1; i++){
    var p1 = pts[i], p2 = pts[i + 1];
    var p0 = i > 0 ? pts[i - 1] : { x: 2 * p1.x - p2.x, y: 2 * p1.y - p2.y };
    var p3 = i < n - 2 ? pts[i + 2] : { x: 2 * p2.x - p1.x, y: 2 * p2.y - p1.y };
    var t0 = 0, t1 = tj(t0, p0, p1), t2 = tj(t1, p1, p2), t3 = tj(t2, p2, p3);
    var out = [];
    var pasos = 24;
    for(var k = 0; k <= pasos; k++){
      var t = t1 + (t2 - t1) * k / pasos;
      var a1 = mix(p0, p1, t0, t1, t), a2 = mix(p1, p2, t1, t2, t), a3 = mix(p2, p3, t2, t3, t);
      var b1 = mix(a1, a2, t0, t2, t), b2 = mix(a2, a3, t1, t3, t);
      out.push(mix(b1, b2, t1, t2, t));
    }
    out[0] = { x: p1.x, y: p1.y };
    out[pasos] = { x: p2.x, y: p2.y };
    TRAMOS_CURVA.push(out);
  }
}
// Punto de la curva en el tramo 'seg' a la fracción 'f' de su longitud
function puntoCurva(seg, f){
  var tr = TRAMOS_CURVA[seg];
  if(!tr) return { x: PARADAS_CURVA[seg].x, y: PARADAS_CURVA[seg].y, hasta: 0 };
  var L = [0];
  for(var i = 1; i < tr.length; i++) L.push(L[i - 1] + Math.hypot(tr[i].x - tr[i - 1].x, tr[i].y - tr[i - 1].y));
  var objetivo = Math.max(0, Math.min(1, f)) * L[L.length - 1];
  for(var j = 1; j < tr.length; j++){
    if(L[j] >= objetivo){
      var g = (L[j] - L[j - 1]) > 0 ? (objetivo - L[j - 1]) / (L[j] - L[j - 1]) : 0;
      return { x: tr[j - 1].x + (tr[j].x - tr[j - 1].x) * g, y: tr[j - 1].y + (tr[j].y - tr[j - 1].y) * g, hasta: j - 1 };
    }
  }
  return { x: tr[tr.length - 1].x, y: tr[tr.length - 1].y, hasta: tr.length - 1 };
}
function trazarCurva(c2, hasta, fin, frac){
  if(!TRAMOS_CURVA.length) return;
  var primero = TRAMOS_CURVA[0][0];
  c2.moveTo(primero.x, primero.y);
  var ultimoTramo = fin ? hasta : TRAMOS_CURVA.length - 1;
  for(var s = 0; s <= ultimoTramo && s < TRAMOS_CURVA.length; s++){
    var tr = TRAMOS_CURVA[s];
    if(fin && s === hasta){
      var pc = puntoCurva(s, frac || 0);
      for(var k = 1; k <= pc.hasta; k++) c2.lineTo(tr[k].x, tr[k].y);
      c2.lineTo(pc.x, pc.y);
    } else {
      for(var m = 1; m < tr.length; m++) c2.lineTo(tr[m].x, tr[m].y);
    }
  }
}
var PARADAS_CURVA = [];

function construirParadas(){
  var datos = window.ORIENTE_RUTA || [];
  var lista = datos.map(function(d){
    var lon = d[3] < -30 ? d[3] : d[3];
    var xy = lonLatXY(lon, d[2]);
    if(lon < -30) xy[0] -= 3600;
    return { nom: d[0], pais: d[1], x: xy[0], y: xy[1] };
  });
  if(!lista.length){
    lista = [{ nom: 'Belén', pais: 'Tierra Santa', x: lonLatXY(35.2, 31.7)[0], y: lonLatXY(35.2, 31.7)[1] }];
  }
  return lista;
}


var ZONA_CARAVANA = {
  'Bangkok': 'asia', 'Calcuta': 'asia', 'Delhi': 'asia', 'Lahore': 'asia', 'Karachi': 'asia',
  'Teherán': 'desierto', 'Bagdad': 'desierto', 'Riad': 'desierto', 'Amán': 'desierto', 'Belén': 'desierto', 'El Cairo': 'desierto',
  'Atenas': 'espana', 'Roma': 'espana', 'París': 'espana', 'Barcelona': 'espana', 'Valencia': 'espana', 'Murcia': 'espana',
  'Madrid': 'espana', 'Sevilla': 'espana', 'Lisboa': 'espana', 'Las Palmas de Gran Canaria': 'espana', 'Santa Cruz de Tenerife': 'espana',
  'Río de Janeiro': 'america', 'São Paulo': 'america', 'Buenos Aires': 'america', 'Santiago de Chile': 'america',
  'Lima': 'america', 'Bogotá': 'america', 'La Habana': 'america', 'Ciudad de México': 'america'
};
function zonaDeCiudad(nom){
  return ZONA_CARAVANA[nom] || 'desierto';
}
function reproducirVideo(v){
  if(!v) return;
  v.muted = true;
  var p = v.play();
  if(p && p.catch) p.catch(function(){});
}
function cambiarVideoCaravana(escena, zona){
  var vids = escena.querySelectorAll('video.caravana-video');
  if(!vids.length) return;
  var src = 'assets/video/caravana/caravana-' + zona + '.mp4';
  var visible = vids[0];
  for(var i = 0; i < vids.length; i++){
    if(vids[i].classList.contains('activa')) visible = vids[i];
  }
  if(!visible.getAttribute('src')){
    visible.setAttribute('src', src);
    visible.classList.add('activa');
    reproducirVideo(visible);
    return;
  }
  var oculto = null;
  for(var j = 0; j < vids.length; j++){
    if(vids[j] !== visible) oculto = vids[j];
  }
  if(!oculto){
    visible.style.opacity = '0';
    setTimeout(function(){
      visible.setAttribute('src', src);
      reproducirVideo(visible);
      visible.style.opacity = '';
    }, 380);
    return;
  }
  oculto.setAttribute('src', src);
  oculto.muted = true;
  var hecho = false;
  function mostrar(){
    if(hecho) return;
    hecho = true;
    oculto.classList.add('activa');
    visible.classList.remove('activa');
    reproducirVideo(oculto);
    setTimeout(function(){ try { visible.pause(); } catch(e){} }, 850);
  }
  oculto.addEventListener('canplay', mostrar, { once: true });
  reproducirVideo(oculto);
  setTimeout(mostrar, 700);
}

function iniciar(ctx){
  var PARADAS = construirParadas();
  PARADAS_CURVA = PARADAS;
  construirCurva();
  var nPaises = {};
  PARADAS.forEach(function(p){ nPaises[p.pais] = 1; });
  nPaises = Object.keys(nPaises).length;

  // Distancia acumulada para que la Estrella avance a ritmo constante
  var acum = [0];
  for(var i = 1; i < PARADAS.length; i++){
    acum.push(acum[i - 1] + Math.hypot(PARADAS[i].x - PARADAS[i - 1].x, PARADAS[i].y - PARADAS[i - 1].y));
  }
  var total = acum[acum.length - 1] || 1;

  var progreso = 0.0;
  var modoDemo = true;
  var duracion = 420; // segundos para el recorrido completo
  var zoom = 1;
  var camX = null, camY = null;

  ctx.cuerpo.innerHTML =
    '<div class="estrella-grid">' +
      '<div class="estrella-mapa-wrap">' +
        '<canvas id="mapa-estrella"></canvas>' +
        '<div class="estrella-zoom">' +
          '<button type="button" id="est-mas" class="btn-suave" aria-label="Acercar el mapa">+</button>' +
          '<button type="button" id="est-menos" class="btn-suave" aria-label="Alejar el mapa">−</button>' +
        '</div>' +
        '<div class="estrella-etiqueta">' +
          '<div><strong id="est-lugar" style="color:#ffd873"></strong><div id="est-nota" style="font-size:12px;color:#e7dcf6;margin-top:2px"></div></div>' +
          '<button type="button" id="btn-est-pausa" class="btn-suave" style="padding:6px 12px;font-size:12px">⏸ Pausar recorrido</button>' +
        '</div>' +
      '</div>' +
      '<div class="estrella-panel">' +
        '<div class="panel-magico">' +
          '<h3 style="margin:0 0 10px;font-family:Cinzel,serif;color:#ffe69e;font-size:18px">Cuenta atrás para la Noche de Reyes</h3>' +
          '<div class="cuenta-atras">' +
            '<div class="ca-caja"><span class="ca-num" id="ca-d">--</span><span class="ca-lbl">Días</span></div>' +
            '<div class="ca-caja"><span class="ca-num" id="ca-h">--</span><span class="ca-lbl">Horas</span></div>' +
            '<div class="ca-caja"><span class="ca-num" id="ca-m">--</span><span class="ca-lbl">Min</span></div>' +
            '<div class="ca-caja"><span class="ca-num" id="ca-s">--</span><span class="ca-lbl">Seg</span></div>' +
          '</div>' +
        '</div>' +
        '<div class="panel-magico">' +
          '<p style="margin:0 0 6px;font-size:13.5px;line-height:1.45;color:#f3e7cf">Desliza para seguir a la Estrella por <strong style="color:#ffe3a0">' + nPaises + ' países</strong> y <strong style="color:#ffe3a0">' + PARADAS.length.toLocaleString('es-ES') + ' grandes ciudades</strong>, desde Asia hasta América pasando por Tierra Santa, Europa, España y Portugal.</p>' +
          '<input id="est-slider" type="range" min="0" max="1000" value="0" style="width:100%;accent-color:#ffbe3b" aria-label="Recorrido de la Estrella">' +
          '<div id="est-paises" class="est-paises"></div>' +
        '</div>' +
        '<div class="caravana-escena" id="caravana-escena" aria-label="Caravana de los Reyes Magos">' +
          '<div class="caravana-foto" aria-hidden="false">' +
            '<video class="caravana-video activa" muted loop playsinline autoplay preload="metadata" poster="assets/img/caravana-real.webp" aria-label="Melchor, Gaspar y Baltasar cabalgando en sus camellos bajo la Estrella de Oriente"></video>' +
            '<video class="caravana-video" muted loop playsinline preload="auto" aria-hidden="true"></video>' +
          '</div>' +
          '<div class="caravana-lugar" id="caravana-lugar"></div>' +
        '</div>' +
      '</div>' +
    '</div>';

  var canvas = ctx.cuerpo.querySelector('#mapa-estrella');
  var c2 = canvas.getContext('2d');
  var slider = ctx.cuerpo.querySelector('#est-slider');
  var btnPausa = ctx.cuerpo.querySelector('#btn-est-pausa');
  var paths = [];
  if(window.SOMOS_MAPA && window.SOMOS_MAPA.paises){
    Object.keys(window.SOMOS_MAPA.paises).forEach(function(k){
      try { paths.push(new Path2D(window.SOMOS_MAPA.paises[k])); } catch(e){}
    });
  }

  // Lista de países en orden de visita, para saltar a cada uno
  var paisesOrden = [];
  PARADAS.forEach(function(p, i){
    if(!paisesOrden.length || paisesOrden[paisesOrden.length - 1].pais !== p.pais){
      paisesOrden.push({ pais: p.pais, prog: acum[i] / total });
    }
  });
  var contP = ctx.cuerpo.querySelector('#est-paises');
  paisesOrden.forEach(function(p){
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'est-pais'; b.textContent = p.pais;
    b.addEventListener('click', function(){
      Sonido.clic();
      progreso = Math.min(1, p.prog + 0.0005);
      modoDemo = false;
      btnPausa.textContent = '▶ Seguir recorrido';
    });
    contP.appendChild(b);
  });

  function actualizarCuenta(){
    var ahora = new Date();
    var meta = new Date('2027-01-05T19:00:00+01:00');
    var diff = Math.max(0, meta.getTime() - ahora.getTime());
    var ed = ctx.cuerpo.querySelector('#ca-d');
    if(!ed) return;
    ed.textContent = String(Math.floor(diff / 86400000));
    ctx.cuerpo.querySelector('#ca-h').textContent = String(Math.floor((diff % 86400000) / 3600000)).padStart(2, '0');
    ctx.cuerpo.querySelector('#ca-m').textContent = String(Math.floor((diff % 3600000) / 60000)).padStart(2, '0');
    ctx.cuerpo.querySelector('#ca-s').textContent = String(Math.floor((diff % 60000) / 1000)).padStart(2, '0');
  }
  actualizarCuenta();
  timerReloj = setInterval(actualizarCuenta, 1000);

  slider.addEventListener('input', function(){
    progreso = parseInt(slider.value, 10) / 1000;
    modoDemo = false;
    btnPausa.textContent = '▶ Seguir recorrido';
  });
  btnPausa.addEventListener('click', function(){
    Sonido.clic();
    modoDemo = !modoDemo;
    btnPausa.textContent = modoDemo ? '⏸ Pausar recorrido' : '▶ Seguir recorrido';
  });
  ctx.cuerpo.querySelector('#est-mas').addEventListener('click', function(){ zoom = Math.min(4, zoom * 1.35); Sonido.clic(); });
  ctx.cuerpo.querySelector('#est-menos').addEventListener('click', function(){ zoom = Math.max(0.35, zoom / 1.35); Sonido.clic(); });

  function indiceEn(dist){
    var lo = 0, hi = acum.length - 1;
    while(lo < hi - 1){
      var mid = (lo + hi) >> 1;
      if(acum[mid] <= dist) lo = mid; else hi = mid;
    }
    return lo;
  }

  var ultimoT = 0;
  function dibujar(t){
    var rect = canvas.parentElement.getBoundingClientRect();
    var W = Math.max(300, Math.round(rect.width)), H = Math.max(260, Math.round(rect.height));
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    if(canvas.width !== Math.round(W * dpr) || canvas.height !== Math.round(H * dpr)){
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    }
    c2.setTransform(dpr, 0, 0, dpr, 0, 0);

    var dt = ultimoT ? Math.min(0.1, (t - ultimoT) / 1000) : 0;
    ultimoT = t;
    if(modoDemo){
      progreso += dt / duracion;
      if(progreso > 1) progreso = 0;
      slider.value = String(Math.round(progreso * 1000));
    }

    var bg = c2.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#071033'); bg.addColorStop(1, '#111d52');
    c2.fillStyle = bg; c2.fillRect(0, 0, W, H);

    var dist = progreso * total;
    var idx = indiceEn(dist);
    var a = PARADAS[idx], b = PARADAS[Math.min(PARADAS.length - 1, idx + 1)];
    var segLen = (acum[idx + 1] || acum[idx]) - acum[idx];
    var frac = segLen > 0 ? (dist - acum[idx]) / segLen : 0;
    var pcEst = puntoCurva(idx, frac);
    var cx = pcEst.x, cy = pcEst.y;

    if(camX === null){ camX = cx; camY = cy; }
    camX += (cx - camX) * 0.08; camY += (cy - camY) * 0.08;

    var base = Math.max(W / 900, H / 560);
    var scale = base * zoom * (W < 520 ? 0.8 : 1);

    c2.save();
    c2.translate(W * 0.5, H * 0.5);
    c2.scale(scale, scale);
    c2.translate(-camX, -camY);

    [-3600, 0].forEach(function(offX){
      c2.save();
      c2.translate(offX, 0);
      c2.fillStyle = '#1d2f70';
      c2.strokeStyle = 'rgba(255, 213, 107, 0.34)';
      c2.lineWidth = 1.2 / scale;
      for(var i = 0; i < paths.length; i++){
        c2.fill(paths[i]);
        c2.stroke(paths[i]);
      }
      c2.restore();
    });

    // Ruta completa, curva suave que pasa por cada ciudad
    c2.beginPath();
    trazarCurva(c2, PARADAS.length - 1, null);
    c2.strokeStyle = 'rgba(255, 216, 115, 0.32)';
    c2.lineWidth = 2.2 / scale;
    c2.setLineDash([7 / scale, 6 / scale]);
    c2.stroke();
    c2.setLineDash([]);

    // Estela recorrida
    c2.beginPath();
    trazarCurva(c2, idx, [cx, cy], frac);
    c2.strokeStyle = '#ffd86e';
    c2.lineWidth = 3.4 / scale;
    c2.shadowColor = '#ffd86e'; c2.shadowBlur = 12;
    c2.stroke();
    c2.shadowBlur = 0;

    // Ciudades cercanas con su nombre
    var vista = Math.max(W, H) / scale;
    c2.font = (12 / scale) + 'px Nunito, sans-serif';
    c2.textAlign = 'left'; c2.textBaseline = 'middle';
    var etiquetas = 0;
    var puestas = [];
    for(var n = 0; n < PARADAS.length; n++){
      var p = PARADAS[n];
      if(Math.abs(p.x - camX) > vista || Math.abs(p.y - camY) > vista) continue;
      var pasada = n <= idx;
      c2.beginPath();
      c2.arc(p.x, p.y, (pasada ? 5.2 : 4.2) / scale, 0, 6.283);
      c2.fillStyle = pasada ? '#ffe794' : 'rgba(255,255,255,.55)';
      c2.fill();
      var solapa = false;
      for(var q = 0; q < puestas.length; q++){
        if(Math.hypot(p.x - puestas[q].x, p.y - puestas[q].y) * scale < 70) solapa = true;
      }
      if(!solapa && etiquetas < 8){
        etiquetas++;
        puestas.push(p);
        c2.lineWidth = 3 / scale; c2.strokeStyle = 'rgba(6, 10, 34, .8)';
        c2.strokeText(p.nom, p.x + 6 / scale, p.y);
        c2.fillStyle = pasada ? '#fff1c4' : 'rgba(230, 230, 255, .75)';
        c2.fillText(p.nom, p.x + 6 / scale, p.y);
      }
    }

    // Estrella de Oriente + halo pulsante
    var pulso = 1 + 0.18 * Math.sin(t * 0.006);
    var rHalo = (30 * pulso) / scale;
    var halo = c2.createRadialGradient(cx, cy, 0, cx, cy, rHalo);
    halo.addColorStop(0, 'rgba(255, 245, 190, 0.95)');
    halo.addColorStop(0.4, 'rgba(255, 200, 72, 0.45)');
    halo.addColorStop(1, 'rgba(255, 200, 72, 0)');
    c2.fillStyle = halo;
    c2.beginPath(); c2.arc(cx, cy, rHalo, 0, 6.283); c2.fill();
    c2.fillStyle = '#fff9de';
    var sr = 13 / scale;
    c2.beginPath();
    for(var q = 0; q < 8; q++){
      var ang = -Math.PI / 2 + q * Math.PI / 4;
      var rr = q % 2 ? sr * 0.42 : sr;
      c2.lineTo(cx + Math.cos(ang) * rr, cy + Math.sin(ang) * rr);
    }
    c2.closePath(); c2.fill();
    c2.restore();

    var actual = frac < 0.5 ? a : b;
    var elLug = ctx.cuerpo.querySelector('#est-lugar');
    var elNot = ctx.cuerpo.querySelector('#est-nota');
    if(elLug) elLug.textContent = '⭐ ' + actual.nom + ' (' + actual.pais + ')';
    if(elNot) elNot.textContent = NOTAS[actual.pais] || 'La Estrella sigue su camino hacia las casas de todas las niñas y todos los niños.';
    var escena = ctx.cuerpo.querySelector('#caravana-escena');
    var fondo = ctx.cuerpo.querySelector('#caravana-fondo');
    var lugarC = ctx.cuerpo.querySelector('#caravana-lugar');
    if(escena && fondo){
      var zona = 'desierto';
      if(actual.pais === 'España' || actual.pais === 'Portugal' || actual.pais === 'Francia' || actual.pais === 'Italia') zona = 'espana';
      else if(actual.pais === 'Brasil' || actual.pais === 'México') zona = 'america';
      else if(actual.pais === 'Grecia' || actual.pais === 'Marruecos' || actual.pais === 'Egipto') zona = 'costa';
      if(escena.getAttribute('data-zona') !== zona){
        escena.setAttribute('data-zona', zona);
        fondo.style.backgroundImage = zona === 'espana'
          ? "url('assets/img/cabalgata-escritorio.webp')"
          : zona === 'america'
            ? "url('assets/img/noche-agua.webp')"
            : zona === 'costa'
              ? "url('assets/img/oasis-noche.webp')"
              : "url('assets/img/aldea-escritorio.webp')";
      }
      fondo.style.backgroundPosition = (progreso * 180) + '% center';
    }
    if(escena){
      var zonaVideo = zonaDeCiudad(actual.nom);
      if(escena.getAttribute('data-video') !== zonaVideo){
        escena.setAttribute('data-video', zonaVideo);
        cambiarVideoCaravana(escena, zonaVideo);
      }
    }
    if(lugarC) lugarC.textContent = 'La caravana va por ' + actual.pais;
    ctx.a('🐪 ' + (idx + 1).toLocaleString('es-ES') + '/' + PARADAS.length.toLocaleString('es-ES') + ' ciudades');

    raf = requestAnimationFrame(dibujar);
  }
  raf = requestAnimationFrame(dibujar);
}

function parar(){
  if(raf){ cancelAnimationFrame(raf); raf = 0; }
  if(timerReloj){ clearInterval(timerReloj); timerReloj = 0; }
}

O.Modulos.estrella = {
  titulo: 'Seguir la Estrella de Oriente',
  sub: 'El gran viaje de Melchor, Gaspar y Baltasar por todo el mundo',
  iniciar: iniciar,
  parar: parar
};
})();
