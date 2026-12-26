/* Carta a los Reyes Magos con respuesta mágica en pergamino real */
(function(){
'use strict';
var O = window.Oriente, Sonido = O.Sonido;

var cartaHtml =
  '<div class="carta-wrap">' +
    '<form class="pergamino" id="form-carta" novalidate>' +
      '<h3>Queridos Reyes Magos</h3>' +
      '<div class="campo"><label for="c-nombre">Tu nombre</label><input id="c-nombre" type="text" maxlength="40" placeholder="Escribe cómo te llamas" required></div>' +
      '<div class="campo"><label id="c-genero-lbl">Eres...</label>' +
        '<div class="reyes-chips genero-chips" id="c-genero" role="group" aria-labelledby="c-genero-lbl">' +
          '<button type="button" class="rey-chip genero-chip" data-g="nino" aria-pressed="false">Niño</button>' +
          '<button type="button" class="rey-chip genero-chip" data-g="nina" aria-pressed="false">Niña</button>' +
          '<button type="button" class="rey-chip genero-chip" data-g="neutro" aria-pressed="false">Prefiero no decirlo</button>' +
        '</div>' +
      '</div>' +
      '<div class="campo"><label for="c-edad">Tu edad</label><input id="c-edad" type="number" min="1" max="99" placeholder="Por ejemplo 7"></div>' +
      '<div class="campo"><label>Tu Rey Mago favorito</label>' +
        '<div class="reyes-chips" id="c-reyes">' +
          '<button type="button" class="rey-chip activo" data-rey="Los tres Reyes Magos">Los tres por igual</button>' +
          '<button type="button" class="rey-chip" data-rey="Melchor">Melchor</button>' +
          '<button type="button" class="rey-chip" data-rey="Gaspar">Gaspar</button>' +
          '<button type="button" class="rey-chip" data-rey="Baltasar">Baltasar</button>' +
        '</div>' +
      '</div>' +
      '<div class="campo"><label for="c-portado">Cómo te has portado este año</label>' +
        '<select id="c-portado">' +
          '<option value="fenomenal">Fenomenal, con mucho cariño y alegría</option>' +
          '<option value="muy bien">Muy bien, aunque con alguna travesura simpática</option>' +
          '<option value="mejorando">Cada día mejor, ayudando mucho en casa</option>' +
        '</select>' +
      '</div>' +
      '<div class="campo"><label for="c-deseos">Tus deseos para la noche de Reyes</label><textarea id="c-deseos" placeholder="Cuéntales tus ilusiones, qué te gustaría recibir y qué deseas para tu familia..."></textarea></div>' +
      '<button type="submit" class="btn-dorado" style="width:100%">✨ Enviar carta por la Estrella de Oriente</button>' +
    '</form>' +
    '<div class="panel-magico" id="carta-respuesta-panel">' +
      '<div id="carta-espera" style="text-align:center;padding:24px 10px">' +
        '<img src="assets/img/reyes-videollamada-real.webp" alt="Melchor, Gaspar y Baltasar" style="width:min(100%,300px);border-radius:16px;border:1.5px solid var(--borde-oro);margin-bottom:12px">' +
        '<h3 style="font-family:Cinzel,serif;color:#ffe69e;margin:0 0 8px">El Buzón Real del Lejano Oriente</h3>' +
        '<p style="color:#f0e3c8;line-height:1.55;margin:0">Cuando envíes tu carta, los Pajes Reales la llevarán volando hasta la jaima de Melchor, Gaspar y Baltasar y recibirás al instante una respuesta mágica firmada por Sus Majestades.</p>' +
      '</div>' +
      '<div id="carta-respuesta" class="oculto"></div>' +
    '</div>' +
  '</div>';

var NOMBRES_NINA = ['carmen','dolores','mercedes','nieves','rocio','rosario','consuelo','mar','paz','luz','belen','raquel','isabel','esther','ester','beatriz','ines','ruth','rut','flor','cruz','soledad','pilar','montserrat','leonor','abril','yaiza','ainhoa','reyes','trinidad','encarnacion','concepcion','asuncion','milagros','noa','andrea','alexia'];
var NOMBRES_NINO = ['lucas','marcos','matias','nicolas','tomas','jonas','elias','borja','garcia','josue','noe','andreu','pau','arnau','iker','unai','asier','aitor','ander','eneko','joel','gael','leo','hugo','dylan','ian','thiago','bruno','martin','adrian','alex','eric','marc','pol','jan','nil','gerard','biel','roc','lluc'];
function sugerirGenero(nombre){
  var n = String(nombre || '').trim().split(/\s+/)[0] || '';
  n = n.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z]/g, '');
  if(n.length < 3) return null;
  if(NOMBRES_NINA.indexOf(n) >= 0) return 'nina';
  if(NOMBRES_NINO.indexOf(n) >= 0) return 'nino';
  var fin = n.charAt(n.length - 1);
  if(fin === 'a') return 'nina';
  if(fin === 'o') return 'nino';
  return null;
}

function escapar(t){
  return String(t).replace(/[&<>"']/g, function(c){ return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; });
}

function cargarImg(src){
  return new Promise(function(res){
    var im = new Image();
    im.onload = function(){ res(im); };
    im.onerror = function(){ res(null); };
    im.src = src;
  });
}

function partirLineas(c, texto, ancho){
  var palabras = texto.split(' '), lineas = [], linea = '';
  palabras.forEach(function(p){
    var prueba = linea ? linea + ' ' + p : p;
    if(c.measureText(prueba).width > ancho && linea){ lineas.push(linea); linea = p; }
    else linea = prueba;
  });
  if(linea) lineas.push(linea);
  return lineas;
}

/* Dibuja el pergamino real completo en un canvas de alta resolución */
async function dibujarPergamino(datos){
  try {
    await Promise.all([
      document.fonts.load('400 60px "Great Vibes"'),
      document.fonts.load('600 30px "Cormorant Garamond"'),
      document.fonts.load('italic 30px "Cormorant Garamond"'),
      document.fonts.load('700 30px "Cinzel"'),
      document.fonts.load('400 50px "Mrs Saint Delafield"')
    ]);
  } catch(e){}
  var perg = await cargarImg('assets/img/pergamino-real.webp');
  var W = 1240, H = 1754;
  var c = document.createElement('canvas');
  c.width = W; c.height = H;
  var g = c.getContext('2d');

  // Cielo nocturno alrededor
  var fondo = g.createLinearGradient(0, 0, 0, H);
  fondo.addColorStop(0, '#0b1330'); fondo.addColorStop(1, '#1a1d4a');
  g.fillStyle = fondo; g.fillRect(0, 0, W, H);
  for(var i = 0; i < 160; i++){
    g.fillStyle = 'rgba(255, 240, 200, ' + (0.25 + Math.random() * 0.6).toFixed(2) + ')';
    g.beginPath(); g.arc(Math.random() * W, Math.random() * H, Math.random() * 1.8 + 0.4, 0, 6.283); g.fill();
  }

  var pw = 1120, ph = perg ? pw * perg.naturalHeight / perg.naturalWidth : 1560;
  var px = (W - pw) / 2, py = (H - ph) / 2;
  if(perg){
    g.save(); g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = 40; g.shadowOffsetY = 14;
    g.drawImage(perg, px, py, pw, ph); g.restore();
  } else {
    g.fillStyle = '#f6ecd2'; g.fillRect(px, py, pw, ph);
  }

  var cx = W / 2;
  var top = py + ph * 0.15;
  g.textAlign = 'center';

  g.fillStyle = '#b8862f'; g.font = '600 30px "Cinzel", serif';
  g.fillText('✦   ✦   ✦', cx, top);

  g.fillStyle = '#7a1f2b'; g.font = '700 58px "Cinzel", serif';
  g.fillText('Respuesta Real', cx, top + 78);
  g.font = '600 34px "Cinzel", serif'; g.fillStyle = '#9a6a22';
  g.fillText('de los Reyes Magos de Oriente', cx, top + 128);

  g.strokeStyle = 'rgba(176, 138, 74, .7)'; g.lineWidth = 2;
  g.beginPath(); g.moveTo(cx - 250, top + 160); g.lineTo(cx + 250, top + 160); g.stroke();

  g.fillStyle = '#8a5a1c'; g.font = '400 64px "Great Vibes", cursive';
  g.fillText('Para ' + datos.nombre, cx, top + 232);

  g.fillStyle = '#3d2710'; g.font = '600 36px "Cormorant Garamond", serif';
  var lineas = partirLineas(g, datos.texto, pw * 0.66);
  var y = top + 310;
  var alto = 50;
  lineas.forEach(function(l){ g.fillText(l, cx, y); y += alto; });

  // Firmas de los tres Reyes
  var fy = py + ph * 0.715;
  g.fillStyle = '#6b4a1c'; g.font = 'italic 600 28px "Cormorant Garamond", serif';
  g.fillText('Con todo nuestro cariño desde el Lejano Oriente', cx, fy);
  var firmas = [['Melchor', 0.27], ['Gaspar', 0.5], ['Baltasar', 0.73]];
  firmas.forEach(function(f){
    var x = px + pw * f[1];
    g.fillStyle = '#2b3f86'; g.font = '400 70px "Mrs Saint Delafield", "Great Vibes", cursive';
    g.fillText(f[0], x, fy + 80);
    g.strokeStyle = 'rgba(120, 86, 36, .55)'; g.lineWidth = 1.5;
    g.beginPath(); g.moveTo(x - 95, fy + 96); g.lineTo(x + 95, fy + 96); g.stroke();
    g.fillStyle = '#7a5a2a'; g.font = '600 20px "Cinzel", serif';
    g.fillText(f[0].toUpperCase(), x, fy + 124);
  });

  g.save(); g.textAlign = 'left'; g.fillStyle = '#7d5a2b'; g.font = '600 18px "Nunito", sans-serif';
  g.fillText('somoselfos.com', px + pw * 0.12, py + ph * 0.862);
  g.fillText('La Aldea del Lejano Oriente', px + pw * 0.12, py + ph * 0.882); g.restore();
  return c;
}

function nombreArchivo(nombre){
  return 'respuesta-reyes-magos-' + nombre.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') + '.png';
}

function iniciar(ctx){
  ctx.cuerpo.innerHTML = cartaHtml;
  var reyElegido = 'Los tres Reyes Magos';
  var generoElegido = null, generoManual = false;
  var chipsGenero = ctx.cuerpo.querySelectorAll('.genero-chip');
  function marcarGenero(g){
    generoElegido = g;
    chipsGenero.forEach(function(x){
      var on = x.getAttribute('data-g') === g;
      x.classList.toggle('activo', on);
      x.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }
  chipsGenero.forEach(function(ch){
    ch.addEventListener('click', function(){
      Sonido.clic();
      generoManual = true;
      marcarGenero(ch.getAttribute('data-g'));
    });
  });
  // Sugerencia discreta según el nombre, solo si aún no se ha elegido a mano
  ctx.cuerpo.querySelector('#c-nombre').addEventListener('input', function(e){
    if(generoManual) return;
    var sug = sugerirGenero(e.target.value);
    if(sug) marcarGenero(sug); else marcarGenero(null);
  });
  var chips = ctx.cuerpo.querySelectorAll('.rey-chip[data-rey]');
  chips.forEach(function(ch){
    ch.addEventListener('click', function(){
      Sonido.clic();
      chips.forEach(function(x){ x.classList.remove('activo'); });
      ch.classList.add('activo');
      reyElegido = ch.getAttribute('data-rey');
    });
  });

  var form = ctx.cuerpo.querySelector('#form-carta');
  form.addEventListener('submit', function(e){
    e.preventDefault();
    var nombre = (ctx.cuerpo.querySelector('#c-nombre').value || '').trim();
    if(!nombre){
      Sonido.error();
      ctx.cuerpo.querySelector('#c-nombre').focus();
      return;
    }
    var edad = (ctx.cuerpo.querySelector('#c-edad').value || '').trim();
    var portado = ctx.cuerpo.querySelector('#c-portado').value;
    var deseos = (ctx.cuerpo.querySelector('#c-deseos').value || '').trim();
    Sonido.magia();

    var fraseComportamiento = portado === 'fenomenal'
      ? 'Nuestra Estrella nos ha contado que este año has llenado tu casa de cariño y sonrisas.'
      : (portado === 'muy bien'
        ? 'Nos encanta saber que te has portado muy bien y hasta nos hemos reído con alguna travesura simpática.'
        : 'Estamos muy orgullosos de ver cuánto ayudas y lo mayor que te estás haciendo cada día.');
    var fraseDeseo = deseos
      ? 'Hemos guardado con muchísimo mimo tus deseos en el cofre dorado de la caravana real.'
      : 'Llevaremos una sorpresa muy especial elegida con todo el cariño del Lejano Oriente.';
    var fraseEdad = edad ? ' Con tus ' + edad + ' años brillas tanto como la Estrella que nos guía.' : '';
    var fraseRey = reyElegido === 'Los tres Reyes Magos' ? '' : ' ' + reyElegido + ' te manda un saludo muy especial.';
    var genero = generoElegido || 'neutro';
    var saludo = genero === 'nina'
      ? 'Querida ' + nombre + ', acabamos de recibir tu carta en nuestro campamento del desierto.'
      : (genero === 'nino'
        ? 'Querido ' + nombre + ', acabamos de recibir tu carta en nuestro campamento del desierto.'
        : '¡Hola, ' + nombre + '! Qué alegría recibir tu carta en nuestro campamento del desierto.');
    var parrafos = [
      saludo + fraseEdad,
      fraseComportamiento + ' ' + fraseDeseo + fraseRey,
      'Recuerda acostarte prontito la noche del 5 de enero y dejar agua fresca para los camellos, que llegan con mucha sed después de tan largo viaje siguiendo la Estrella.'
    ];
    var textoPlano = parrafos.join(' ');
    var datos = { nombre: nombre, texto: textoPlano };

    ctx.cuerpo.querySelector('#carta-espera').classList.add('oculto');
    var resp = ctx.cuerpo.querySelector('#carta-respuesta');
    resp.classList.remove('oculto');
    resp.innerHTML =
      '<div class="pergamino-real" id="pergamino-real">' +
        '<div class="perg-estrellas" aria-hidden="true">✦ ✦ ✦</div>' +
        '<h3 class="perg-titulo">Respuesta Real</h3>' +
        '<div class="perg-sub">de los Reyes Magos de Oriente</div>' +
        '<div class="perg-linea" aria-hidden="true"></div>' +
        '<div class="perg-para">Para ' + escapar(nombre) + '</div>' +
        '<div class="perg-bloque-texto">' + parrafos.map(function(p){ return '<p class="perg-texto">' + escapar(p) + '</p>'; }).join('') + '</div>' +
        '<div class="perg-cierre">Con todo nuestro cariño desde el Lejano Oriente</div>' +
        '<div class="perg-firmas">' +
          ['Melchor', 'Gaspar', 'Baltasar'].map(function(f){ return '<div class="perg-firma"><span>' + f + '</span><small>' + f + '</small></div>'; }).join('') +
        '</div>' +
        '<div class="perg-pie perg-pie-izq">Somos Elfos</div>' +
        '<div class="perg-pie perg-pie-der">La Aldea del Lejano Oriente</div>' +
      '</div>' +
      '<div class="carta-acciones">' +
        '<button type="button" id="btn-descargar-carta" class="btn-dorado">💾 Descargar respuesta</button>' +
        '<button type="button" id="btn-imprimir-carta" class="btn-suave">🖨️ Imprimir pergamino</button>' +
      '</div>';

    var cache = null;
    function obtener(){
      if(!cache) cache = dibujarPergamino(datos);
      return cache;
    }
    obtener();

    ctx.cuerpo.querySelector('#btn-descargar-carta').addEventListener('click', async function(){
      Sonido.magia();
      var c = await obtener();
      var a = document.createElement('a');
      a.download = nombreArchivo(nombre);
      a.href = c.toDataURL('image/png');
      a.click();
    });

    ctx.cuerpo.querySelector('#btn-imprimir-carta').addEventListener('click', async function(){
      Sonido.clic();
      var c = await obtener();
      var zona = document.getElementById('impresion-pergamino');
      if(!zona){
        zona = document.createElement('div');
        zona.id = 'impresion-pergamino';
        document.body.appendChild(zona);
      }
      zona.innerHTML = '';
      var im = document.createElement('img');
      im.alt = 'Respuesta de los Reyes Magos para ' + nombre;
      im.src = c.toDataURL('image/png');
      zona.appendChild(im);
      document.body.classList.add('imprimiendo-pergamino');
      var limpiar = function(){
        document.body.classList.remove('imprimiendo-pergamino');
        window.removeEventListener('afterprint', limpiar);
      };
      window.addEventListener('afterprint', limpiar);
      var lanzar = function(){ setTimeout(function(){ window.print(); }, 60); };
      if(im.complete) lanzar(); else im.onload = lanzar;
    });

    ctx.a('✉️ Carta enviada');
    try { resp.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch(e){}
  });
}

O.Modulos.carta = {
  titulo: 'Carta a los Reyes Magos',
  sub: 'Escríbeles tus deseos y recibe su respuesta mágica',
  iniciar: iniciar
};
})();
