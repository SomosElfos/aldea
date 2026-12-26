/* Minijuego 3 · Regalos escondidos en tres escenarios del Lejano Oriente */
(function(){
'use strict';
var O = window.Oriente, Sonido = O.Sonido;

var OBJETOS = {
  corona: { nom: 'Corona dorada', img: 't-corona' },
  catalejo: { nom: 'Catalejo real', img: 't-catalejo' },
  pergaminos: { nom: 'Pergaminos', img: 't-pergaminos' },
  leon: { nom: 'León de peluche', img: 't-leon' },
  elefante: { nom: 'Elefantito azul', img: 't-elefante' },
  tetera: { nom: 'Tetera dorada', img: 't-tetera' },
  cofre: { nom: 'Cofre de joyas', img: 't-cofre' },
  farol: { nom: 'Farol encendido', img: 't-farol' },
  regalo: { nom: 'Regalo con lazo', img: 'mem-regalo' },
  estrella: { nom: 'Estrella de Oriente', img: 'mem-estrella' },
  roscon: { nom: 'Roscón de Reyes', img: 'mem-roscon' },
  tambor: { nom: 'Tambor de la cabalgata', img: 'mem-tambor' },
  luna: { nom: 'Luna dorada', img: 'mem-luna' },
  copa: { nom: 'Copa real', img: 'mem-copa' },
  mirra: { nom: 'Tarro de mirra', img: 'mem-mirra' },
  incensario: { nom: 'Incensario', img: 'mem-incensario' },
  camello: { nom: 'Camello de juguete', img: 'mem-camello' },
  pluma: { nom: 'Pluma mágica', img: 'mem-pluma' },
  zapatos: { nom: 'Zapatitos', img: 'noche-zapatos' },
  carta: { nom: 'Carta a los Reyes', img: 'noche-carta' },
  galletas: { nom: 'Polvorones', img: 'noche-galletas' },
  piruleta: { nom: 'Piruleta', img: 'piruleta' }
};

/* Cada escenario tiene su propia mezcla de tesoros.
   x, y en % de la imagen, w = ancho del objeto en % del ancho de la imagen */
var ESCENARIOS = [
  { id: 'campamento', nom: 'El campamento real', img: 'campamento-escondidos', propios: true, objetos: [
    { id: 'farol', x: 21.5, y: 63.5, w: 3.2 },
    { id: 'pergaminos', x: 12.5, y: 70.5, w: 4.2 },
    { id: 'catalejo', x: 47.5, y: 58.5, w: 3.6 },
    { id: 'tetera', x: 56.5, y: 66.0, w: 3.0 },
    { id: 'elefante', x: 90.5, y: 58.0, w: 3.4 },
    { id: 'corona', x: 33.0, y: 46.5, w: 3.0 },
    { id: 'leon', x: 24.0, y: 66.5, w: 3.6 },
    { id: 'cofre', x: 86.0, y: 90.5, w: 4.4 }
  ]},
  { id: 'patio', nom: 'El patio del Palacio de Oriente', img: 'patio-palacio', propios: true, objetos: [
    { id: 'regalo', x: 7.5, y: 40.0, w: 3.4 },
    { id: 'tambor', x: 22.0, y: 28.5, w: 3.2 },
    { id: 'incensario', x: 31.5, y: 55.5, w: 2.8 },
    { id: 'zapatos', x: 16.0, y: 50.5, w: 3.6 },
    { id: 'copa', x: 50.0, y: 40.5, w: 2.4 },
    { id: 'estrella', x: 68.5, y: 22.0, w: 2.8 },
    { id: 'mirra', x: 93.0, y: 42.0, w: 2.8 },
    { id: 'carta', x: 84.0, y: 60.5, w: 3.6 }
  ]},
  { id: 'oasis', nom: 'El oasis nocturno', img: 'oasis-noche', propios: true, objetos: [
    { id: 'luna', x: 42.0, y: 16.5, w: 3.2 },
    { id: 'camello', x: 25.5, y: 64.0, w: 3.6 },
    { id: 'roscon', x: 14.0, y: 88.5, w: 3.8 },
    { id: 'pluma', x: 9.5, y: 24.0, w: 2.6 },
    { id: 'galletas', x: 88.5, y: 84.0, w: 3.8 },
    { id: 'piruleta', x: 76.5, y: 56.5, w: 2.2 },
    { id: 'regalo', x: 20.0, y: 50.0, w: 3.2 },
    { id: 'farol', x: 93.5, y: 62.0, w: 2.6 }
  ]}
];

var ultimoEscenario = -1;

function elegirEscenario(){
  var opciones = ESCENARIOS.map(function(_, i){ return i; }).filter(function(i){ return i !== ultimoEscenario; });
  var i = opciones[Math.floor(Math.random() * opciones.length)];
  ultimoEscenario = i;
  return i;
}

function iniciar(ctx){
  var idxEsc = elegirEscenario();
  var hallados = {}, nHallados = 0, t0 = performance.now();

  function montar(){
    var esc = ESCENARIOS[idxEsc];
    hallados = {}; nHallados = 0; t0 = performance.now();
    ctx.a('🔍 0/' + esc.objetos.length);
    ctx.b('');

    var selector = ESCENARIOS.map(function(e, i){
      return '<button type="button" class="rey-chip esc-chip' + (i === idxEsc ? ' activo' : '') + '" data-e="' + i + '">' + e.nom + '</button>';
    }).join('');

    var tesoros = esc.objetos.map(function(t){
      var o = OBJETOS[t.id];
      return '<img class="tesoro-oculto" data-tid="' + t.id + '" src="assets/img/' + o.img + '.webp" alt="" draggable="false" style="left:' + t.x + '%;top:' + t.y + '%;width:' + t.w + '%">';
    }).join('');

    var chips = esc.objetos.map(function(t){
      var o = OBJETOS[t.id];
      return '<span class="tesoro-chip" data-tid="' + t.id + '"><img src="assets/img/' + o.img + '.webp" alt=""> ' + o.nom + '</span>';
    }).join('');

    ctx.cuerpo.innerHTML =
      '<div class="escondidos-wrap">' +
        '<div class="esc-selector reyes-chips" id="esc-selector">' + selector + '</div>' +
        '<div class="escena-busca" id="escena-busca">' +
          '<img src="assets/img/' + esc.img + '.webp" alt="' + esc.nom + ', lleno de tesoros escondidos" draggable="false">' +
          (esc.propios ? tesoros : '') +
        '</div>' +
        '<div style="display:flex;flex-wrap:wrap;gap:10px;justify-content:space-between;align-items:center">' +
          '<div class="lista-tesoros" id="lista-tesoros">' + chips + '</div>' +
          '<button type="button" id="btn-pista" class="btn-suave" style="white-space:nowrap">✨ Pista mágica</button>' +
        '</div>' +
      '</div>';

    ctx.cuerpo.querySelectorAll('.esc-chip').forEach(function(b){
      b.addEventListener('click', function(){
        var n = parseInt(b.getAttribute('data-e'), 10);
        if(n === idxEsc) return;
        Sonido.clic();
        idxEsc = n; ultimoEscenario = n;
        montar();
      });
    });

    var escena = ctx.cuerpo.querySelector('#escena-busca');
    escena.addEventListener('click', function(e){
      var r = escena.getBoundingClientRect();
      var px = ((e.clientX - r.left) / r.width) * 100;
      var py = ((e.clientY - r.top) / r.height) * 100;
      var encontrado = null;
      for(var i = 0; i < esc.objetos.length; i++){
        var t = esc.objetos[i];
        if(hallados[t.id]) continue;
        var img = escena.querySelector('.tesoro-oculto[data-tid="' + t.id + '"]');
        var altoPct = img && img.naturalWidth ? t.w * (img.naturalHeight / img.naturalWidth) * (r.width / r.height) : t.w;
        var radio = Math.max(t.w, altoPct) * 0.62 + 1.2;
        if(Math.abs(px - t.x) <= radio && Math.abs(py - t.y) <= radio * (r.width / r.height)){ encontrado = t; break; }
      }
      if(!encontrado){ Sonido.clic(); return; }
      hallados[encontrado.id] = true;
      nHallados++;
      Sonido.magia();
      ctx.a('🔍 ' + nHallados + '/' + esc.objetos.length);
      ctx.b('');
      var im = escena.querySelector('.tesoro-oculto[data-tid="' + encontrado.id + '"]');
      if(im) im.classList.add('hallado');
      var viejaPista = escena.querySelector('.marca-pista');
      if(viejaPista) viejaPista.remove();
      var chip = ctx.cuerpo.querySelector('.tesoro-chip[data-tid="' + encontrado.id + '"]');
      if(chip) chip.classList.add('ok');
      if(nHallados === esc.objetos.length){
        var seg = Math.max(1, Math.round((performance.now() - t0) / 1000));
        setTimeout(function(){
          ctx.fin({
            titulo: '¡Ojo de Paje Real!',
            puntos: '🔍 ' + esc.objetos.length + '/' + esc.objetos.length + ' tesoros en ' + seg + ' s',
            mensaje: 'Has encontrado todos los tesoros escondidos en ' + esc.nom.toLowerCase() + '. Pulsa «Jugar otra vez» para buscar en otro escenario.'
          });
        }, 700);
      }
    });

    ctx.cuerpo.querySelector('#btn-pista').addEventListener('click', function(){
      var pendiente = null;
      for(var i = 0; i < esc.objetos.length; i++){
        if(!hallados[esc.objetos[i].id]){ pendiente = esc.objetos[i]; break; }
      }
      if(!pendiente) return;
      Sonido.clic();
      var vieja = escena.querySelector('.marca-pista');
      if(vieja) vieja.remove();
      var p = document.createElement('div');
      p.className = 'marca-pista';
      p.style.left = pendiente.x + '%';
      p.style.top = pendiente.y + '%';
      escena.appendChild(p);
      ctx.b('');
      setTimeout(function(){ if(p.parentNode) p.remove(); }, 3200);
    });
  }

  montar();
}

O.Modulos.escondidos = {
  titulo: 'Regalos escondidos',
  sub: 'Busca los tesoros en el campamento, el palacio y el oasis',
  iniciar: iniciar
};
})();
