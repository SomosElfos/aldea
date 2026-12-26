/* Minijuego 6 · Prepara la noche de Reyes
   Colocación 100% libre: cualquier objeto, las veces que se quiera, en cualquier punto del salón. */
(function(){
'use strict';
var O = window.Oriente, Sonido = O.Sonido;

/* Objetos para recibir a los Reyes. w = ancho en % del salón */
var CATALOGO = {
  zapatos: { nom: 'Zapatos limpios', img: 'noche-zapatos', w: 11 },
  agua: { nom: 'Agua para los camellos', img: 'noche-agua', w: 9 },
  leche: { nom: 'Leche o bebida calentita', img: 'noche-bebida', w: 6.5 },
  zanahorias: { nom: 'Zanahorias para los camellos', img: 'noche-zanahorias', w: 10 },
  polvorones: { nom: 'Polvorones y galletas', img: 'noche-galletas', w: 9 },
  farolillo: { nom: 'Farolillo encendido', img: 't-farol', w: 5.5 },
  estrella: { nom: 'Estrella dorada', img: 'mem-estrella', w: 7 },
  carta: { nom: 'Tu carta a los Reyes', img: 'noche-carta', w: 10 }
};
var ORDEN = ['zapatos', 'agua', 'leche', 'zanahorias', 'polvorones', 'farolillo', 'estrella', 'carta'];

var SALONES = [
  { id: 'clasico', nom: 'Salón con chimenea', img: 'salon-noche' },
  { id: 'balcon', nom: 'Salón del balcón estrellado', img: 'salon-azul' },
  { id: 'buhardilla', nom: 'Salón de la buhardilla mágica', img: 'salon-espejo' }
];

var salonElegido = 0;
/* Lo colocado se recuerda por salón mientras dura la visita */
var guardado = SALONES.map(function(){ return { piezas: [], siguiente: 1 }; });

var limpiarNoche = null;

function iniciar(ctx){
  if(limpiarNoche) limpiarNoche();
  montarSalon(ctx);
}

function limitar(v, a, b){ return Math.max(a, Math.min(b, v)); }

function montarSalon(ctx){
  if(limpiarNoche) limpiarNoche();
  var salon = SALONES[salonElegido];
  var estado = guardado[salonElegido];
  var piezas = estado.piezas;
  var seleccionado = null;   /* objeto de la bandeja elegido */
  var piezaSel = null;       /* uid de la pieza colocada seleccionada */
  var historial = [];
  var arrastre = null;       /* arrastre desde la bandeja */
  var mover = null;          /* arrastre de una pieza colocada */
  var ultimoToque = { uid: null, t: 0 };

  ctx.a('🌙 ' + piezas.length + (piezas.length === 1 ? ' detalle' : ' detalles'));
  ctx.b('Elige un objeto');

  var itemsHtml = ORDEN.map(function(id){
    var c = CATALOGO[id];
    return '<button type="button" class="noche-item" data-item="' + id + '">' +
      '<img src="assets/img/' + c.img + '.webp" alt="" draggable="false"><span>' + c.nom + '</span></button>';
  }).join('');

  ctx.cuerpo.innerHTML =
    '<div class="noche-wrap">' +
      '<div class="salon-col">' +
      '<div class="salon-selector reyes-chips" id="salon-selector" role="group" aria-label="Elige tu salón">' +
        SALONES.map(function(sl, i){ return '<button type="button" class="rey-chip salon-chip' + (i === salonElegido ? ' activo' : '') + '" data-s="' + i + '">' + sl.nom + '</button>'; }).join('') +
      '</div>' +
      '<div class="salon-escena salon-libre" id="salon-escena">' +
        '<img class="salon-fondo" src="assets/img/' + salon.img + '.webp" alt="' + salon.nom + ', salón navideño de noche con la Estrella de Oriente brillando fuera" draggable="false">' +
        '<div id="camellos-cielo" class="camellos-cielo oculto" aria-hidden="true">🐪 🐪 🐪</div>' +
        '<div class="salon-piezas" id="salon-piezas"></div>' +
        '<div class="salon-destellos" id="salon-destellos" aria-hidden="true"></div>' +
      '</div>' +
      '</div>' +
      '<div class="panel-magico">' +
        '<h3 style="margin:0 0 8px;font-family:Cinzel,serif;color:#ffe69e;font-size:19px">Todo listo antes de dormir</h3>' +
        '<p id="noche-msg" style="margin:0 0 12px;font-size:13.5px;color:#f1e4c9;line-height:1.45">Elige un objeto de la bandeja y toca el salón donde quieras ponerlo, o arrástralo hasta allí. Puedes repetir el mismo objeto todas las veces que quieras. Arrastra lo que ya está colocado para moverlo, y tócalo dos veces o usa la × para quitarlo.</p>' +
        '<div class="bandeja-items" id="bandeja-items">' + itemsHtml + '</div>' +
        '<div class="noche-acciones">' +
          '<button type="button" class="btn-suave noche-accion" id="noche-deshacer">↶ Deshacer</button>' +
          '<button type="button" class="btn-suave noche-accion" id="noche-limpiar">Limpiar todo</button>' +
          '<button type="button" class="btn-dorado noche-accion" id="noche-listo">¡Ya está listo!</button>' +
        '</div>' +
      '</div>' +
    '</div>';

  var escena = ctx.cuerpo.querySelector('#salon-escena');
  var capa = ctx.cuerpo.querySelector('#salon-piezas');
  var msg = ctx.cuerpo.querySelector('#noche-msg');

  ctx.cuerpo.querySelectorAll('.salon-chip').forEach(function(b){
    b.addEventListener('click', function(){
      var n = parseInt(b.getAttribute('data-s'), 10);
      if(n === salonElegido) return;
      Sonido.clic();
      salonElegido = n;
      montarSalon(ctx);
    });
  });

  function actualizarContador(){
    ctx.a('🌙 ' + piezas.length + (piezas.length === 1 ? ' detalle' : ' detalles'));
  }

  function seleccionar(id){
    seleccionado = id;
    piezaSel = null;
    pintarSeleccion();
    ctx.cuerpo.querySelectorAll('.noche-item').forEach(function(b){
      b.classList.toggle('sel', b.getAttribute('data-item') === id);
    });
    ctx.b('Toca el salón');
    msg.textContent = 'Ahora toca el salón donde quieras poner ' + CATALOGO[id].nom.toLowerCase() + ', o arrástralo hasta allí.';
  }

  function destellos(x, y){
    var caja = ctx.cuerpo.querySelector('#salon-destellos');
    if(!caja) return;
    for(var i = 0; i < 9; i++){
      var d = document.createElement('span');
      d.className = 'destello-magico';
      var ang = (i / 9) * Math.PI * 2, dist = 26 + Math.random() * 26;
      d.style.left = x + '%'; d.style.top = y + '%';
      d.style.setProperty('--dx', (Math.cos(ang) * dist).toFixed(1) + 'px');
      d.style.setProperty('--dy', (Math.sin(ang) * dist).toFixed(1) + 'px');
      caja.appendChild(d);
      (function(n){ setTimeout(function(){ if(n.parentNode) n.remove(); }, 950); })(d);
    }
  }

  function nodoPieza(uid){ return capa.querySelector('.salon-pieza[data-uid="' + uid + '"]'); }
  function buscar(uid){ for(var i = 0; i < piezas.length; i++) if(piezas[i].uid === uid) return piezas[i]; return null; }

  function crearNodo(p, animar){
    var c = CATALOGO[p.id];
    var n = document.createElement('div');
    n.className = 'salon-pieza' + (animar ? ' aparece' : '');
    n.setAttribute('data-uid', p.uid);
    n.style.left = p.x + '%'; n.style.top = p.y + '%'; n.style.width = c.w + '%';
    n.innerHTML = '<img class="salon-objeto" src="assets/img/' + c.img + '.webp" alt="' + c.nom + '" draggable="false">' +
      '<button type="button" class="pieza-quitar" aria-label="Quitar ' + c.nom + '">×</button>';
    capa.appendChild(n);
    return n;
  }

  function pintarSeleccion(){
    capa.querySelectorAll('.salon-pieza').forEach(function(n){
      n.classList.toggle('sel', n.getAttribute('data-uid') === String(piezaSel));
    });
  }

  function redibujar(){
    capa.innerHTML = '';
    piezas.forEach(function(p){ crearNodo(p, false); });
    pintarSeleccion();
    actualizarContador();
  }

  function punto(clientX, clientY){
    var r = escena.getBoundingClientRect();
    return { x: limitar((clientX - r.left) / r.width * 100, 3, 97), y: limitar((clientY - r.top) / r.height * 100, 4, 96),
      dentro: clientX >= r.left && clientX <= r.right && clientY >= r.top && clientY <= r.bottom };
  }

  function colocar(id, x, y){
    var p = { uid: estado.siguiente++, id: id, x: x, y: y };
    piezas.push(p);
    crearNodo(p, true);
    historial.push({ tipo: 'poner', pieza: p });
    piezaSel = null;
    pintarSeleccion();
    destellos(x, y);
    Sonido.magia();
    actualizarContador();
    ctx.b(seleccionado ? 'Sigue colocando' : 'Elige un objeto');
    msg.textContent = '¡Qué bonito! Has puesto ' + CATALOGO[id].nom.toLowerCase() + '. Puedes poner más, moverlos o elegir otro objeto.';
    return p;
  }

  function quitar(uid){
    var i = -1;
    piezas.forEach(function(p, k){ if(p.uid === uid) i = k; });
    if(i < 0) return;
    var p = piezas.splice(i, 1)[0];
    historial.push({ tipo: 'quitar', pieza: p, indice: i });
    var n = nodoPieza(uid);
    if(n) n.remove();
    if(piezaSel === uid) piezaSel = null;
    Sonido.clic();
    actualizarContador();
    msg.textContent = 'Has quitado ' + CATALOGO[p.id].nom.toLowerCase() + '. Si te arrepientes, pulsa Deshacer.';
  }

  function deshacer(){
    var h = historial.pop();
    if(!h){ msg.textContent = 'Todavía no hay nada que deshacer.'; return; }
    if(h.tipo === 'poner'){
      piezas = piezas.filter(function(p){ return p.uid !== h.pieza.uid; });
      estado.piezas = piezas;
    } else if(h.tipo === 'quitar'){
      piezas.splice(Math.min(h.indice, piezas.length), 0, h.pieza);
    } else if(h.tipo === 'mover'){
      var p = buscar(h.uid);
      if(p){ p.x = h.x0; p.y = h.y0; }
    } else if(h.tipo === 'limpiar'){
      piezas = h.antes.slice();
      estado.piezas = piezas;
    }
    piezaSel = null;
    redibujar();
    Sonido.clic();
  }

  function limpiarTodo(){
    if(!piezas.length){ msg.textContent = 'El salón ya está vacío.'; return; }
    historial.push({ tipo: 'limpiar', antes: piezas.slice() });
    piezas = [];
    estado.piezas = piezas;
    piezaSel = null;
    redibujar();
    Sonido.clic();
    msg.textContent = 'Salón limpio. Puedes volver a decorarlo como quieras.';
  }

  redibujar();

  /* Bandeja: tocar para elegir, arrastrar para soltar en cualquier punto */
  ctx.cuerpo.querySelectorAll('.noche-item').forEach(function(btn){
    var id = btn.getAttribute('data-item');
    btn.addEventListener('click', function(){
      if(btn.dataset.arrastrado === '1'){ btn.dataset.arrastrado = ''; return; }
      Sonido.clic();
      seleccionar(id);
    });
    btn.addEventListener('pointerdown', function(e){
      arrastre = { id: id, x0: e.clientX, y0: e.clientY, movido: false, fantasma: null };
    });
  });

  function moverArrastre(e){
    if(mover){
      var pt = punto(e.clientX, e.clientY);
      if(!mover.movido && Math.hypot(e.clientX - mover.x0, e.clientY - mover.y0) > 5) mover.movido = true;
      if(mover.movido){
        var p = buscar(mover.uid);
        if(p){
          p.x = limitar(mover.px0 + (e.clientX - mover.x0) / mover.w * 100, 3, 97);
          p.y = limitar(mover.py0 + (e.clientY - mover.y0) / mover.h * 100, 4, 96);
          var n = nodoPieza(p.uid);
          if(n){ n.style.left = p.x + '%'; n.style.top = p.y + '%'; }
        }
      }
      return;
    }
    if(!arrastre || !ctx.cuerpo.contains(escena)) return;
    if(!arrastre.movido && Math.hypot(e.clientX - arrastre.x0, e.clientY - arrastre.y0) > 8){
      arrastre.movido = true;
      seleccionar(arrastre.id);
      var f = document.createElement('img');
      f.src = 'assets/img/' + CATALOGO[arrastre.id].img + '.webp';
      f.className = 'noche-fantasma';
      document.body.appendChild(f);
      arrastre.fantasma = f;
    }
    if(arrastre.fantasma){
      arrastre.fantasma.style.left = e.clientX + 'px';
      arrastre.fantasma.style.top = e.clientY + 'px';
    }
  }

  function soltarArrastre(e){
    if(mover){
      var m = mover; mover = null;
      var p = buscar(m.uid);
      if(m.movido && p){
        if(Math.abs(p.x - m.px0) > 0.05 || Math.abs(p.y - m.py0) > 0.05) historial.push({ tipo: 'mover', uid: p.uid, x0: m.px0, y0: m.py0 });
        msg.textContent = 'Has movido ' + CATALOGO[p.id].nom.toLowerCase() + '.';
      } else if(p){
        /* toque simple: seleccionar; segundo toque seguido: quitar */
        var ahora = Date.now();
        if(ultimoToque.uid === m.uid && ahora - ultimoToque.t < 420){
          ultimoToque = { uid: null, t: 0 };
          quitar(m.uid);
        } else {
          ultimoToque = { uid: m.uid, t: ahora };
          piezaSel = m.uid;
          seleccionado = null;
          ctx.cuerpo.querySelectorAll('.noche-item').forEach(function(b){ b.classList.remove('sel'); });
          pintarSeleccion();
        }
      }
      return;
    }
    if(!arrastre) return;
    var a = arrastre; arrastre = null;
    if(a.fantasma) a.fantasma.remove();
    if(!a.movido) return;
    var btn = ctx.cuerpo.querySelector('.noche-item[data-item="' + a.id + '"]');
    if(btn){ btn.dataset.arrastrado = '1'; setTimeout(function(){ btn.dataset.arrastrado = ''; }, 60); }
    var pt = punto(e.clientX, e.clientY);
    if(pt.dentro) colocar(a.id, pt.x, pt.y);
    else { Sonido.error(); msg.textContent = 'Suelta el objeto dentro del salón, donde tú quieras.'; }
  }

  window.addEventListener('pointermove', moverArrastre);
  window.addEventListener('pointerup', soltarArrastre);
  window.addEventListener('pointercancel', soltarArrastre);

  capa.addEventListener('pointerdown', function(e){
    var q = e.target.closest('.pieza-quitar');
    var n = e.target.closest('.salon-pieza');
    if(!n) return;
    e.preventDefault();
    e.stopPropagation();
    var uid = parseInt(n.getAttribute('data-uid'), 10);
    if(q){ quitar(uid); return; }
    var p = buscar(uid);
    if(!p) return;
    var r = escena.getBoundingClientRect();
    mover = { uid: uid, x0: e.clientX, y0: e.clientY, px0: p.x, py0: p.y, w: r.width, h: r.height, movido: false };
    n.parentNode.appendChild(n);
  });

  escena.addEventListener('click', function(e){
    if(e.target.closest('.salon-pieza')) return;
    if(!seleccionado){
      if(piezaSel !== null){ piezaSel = null; pintarSeleccion(); }
      return;
    }
    var pt = punto(e.clientX, e.clientY);
    colocar(seleccionado, pt.x, pt.y);
  });

  ctx.cuerpo.querySelector('#noche-deshacer').addEventListener('click', deshacer);
  ctx.cuerpo.querySelector('#noche-limpiar').addEventListener('click', limpiarTodo);
  ctx.cuerpo.querySelector('#noche-listo').addEventListener('click', function(){
    if(!piezas.length){
      Sonido.error();
      msg.textContent = 'Coloca al menos un detalle en el salón antes de terminar.';
      return;
    }
    Sonido.magia();
    var cam = ctx.cuerpo.querySelector('#camellos-cielo');
    if(cam) cam.classList.remove('oculto');
    var total = piezas.length;
    setTimeout(function(){
      ctx.fin({
        titulo: '¡Todo preparado para Sus Majestades!',
        puntos: '🌙 ' + total + (total === 1 ? ' detalle listo' : ' detalles listos'),
        mensaje: 'Mira por la ventana, ya brilla la Estrella de Oriente y se acercan los tres camellos. Ahora a dormir muy prontito.'
      });
    }, 1400);
  });

  limpiarNoche = function(){
    window.removeEventListener('pointermove', moverArrastre);
    window.removeEventListener('pointerup', soltarArrastre);
    window.removeEventListener('pointercancel', soltarArrastre);
  };
}

function parar(){
  if(limpiarNoche){ limpiarNoche(); limpiarNoche = null; }
  document.querySelectorAll('.noche-fantasma').forEach(function(f){ f.remove(); });
}

O.Modulos.noche = {
  titulo: 'Prepara la noche de Reyes',
  sub: 'Coloca cada detalle donde tú quieras antes de dormir',
  iniciar: iniciar,
  parar: parar
};
})();
