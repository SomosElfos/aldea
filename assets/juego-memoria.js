/* Minijuego 4 · Memoria de Oriente */
(function(){
'use strict';
var O = window.Oriente, Sonido = O.Sonido;

var CARTAS = [
  { id: 'estrella', nom: 'Estrella de Oriente' },
  { id: 'corona', nom: 'Corona real' },
  { id: 'camello', nom: 'Camello real' },
  { id: 'regalo', nom: 'Regalo' },
  { id: 'farol', nom: 'Farol' },
  { id: 'palmera', nom: 'Palmera del oasis' },
  { id: 'cofre', nom: 'Cofre del tesoro' },
  { id: 'roscon', nom: 'Roscón de Reyes' },
  { id: 'pergamino', nom: 'Carta a los Reyes' },
  { id: 'incensario', nom: 'Incienso' },
  { id: 'mirra', nom: 'Mirra' },
  { id: 'copa', nom: 'Copa dorada' },
  { id: 'alfombra', nom: 'Alfombra mágica' },
  { id: 'luna', nom: 'Luna creciente' },
  { id: 'catalejo', nom: 'Catalejo' },
  { id: 'tambor', nom: 'Tambor de la Cabalgata' },
  { id: 'pluma', nom: 'Pluma real' },
  { id: 'tetera', nom: 'Tetera de Oriente' }
];
var PAREJAS = 6;
var timer = 0;
var ultimas = [];

function barajar(a){
  a = a.slice();
  for(var i = a.length - 1; i > 0; i--){
    var j = Math.floor(Math.random() * (i + 1));
    var t = a[i]; a[i] = a[j]; a[j] = t;
  }
  return a;
}

function elegirParejas(){
  // Primero las que no salieron la última vez, para que cada partida traiga dibujos diferentes
  var nuevas = barajar(CARTAS.filter(function(c){ return ultimas.indexOf(c.id) < 0; }));
  var repes = barajar(CARTAS.filter(function(c){ return ultimas.indexOf(c.id) >= 0; }));
  var elegidas = nuevas.concat(repes).slice(0, PAREJAS);
  ultimas = elegidas.map(function(c){ return c.id; });
  return elegidas;
}

function iniciar(ctx){
  if(timer){ clearInterval(timer); timer = 0; }
  var elegidas = elegirParejas();
  var mazo = barajar(elegidas.concat(elegidas));
  var abiertas = [], bloqueo = false, hechas = 0, t0 = 0;

  ctx.a('🐪 0/' + PAREJAS);
  ctx.b('⏱ 0 s');

  ctx.cuerpo.innerHTML =
    '<p style="text-align:center;margin:0 0 8px;color:#ffe6a1;font-size:14px">Toca dos tarjetas estrelladas para encontrar todas las parejas de Oriente</p>' +
    '<div class="memoria-rejilla" id="mem-rejilla"></div>';

  var rej = ctx.cuerpo.querySelector('#mem-rejilla');
  mazo.forEach(function(item, idx){
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'mem-carta';
    b.setAttribute('data-id', item.id);
    b.setAttribute('aria-label', 'Tarjeta ' + (idx + 1));
    b.innerHTML = '<span class="mem-in">' +
      '<span class="mem-cara mem-dorso" aria-hidden="true"><img src="assets/img/mem-estrella.webp" alt=""></span>' +
      '<span class="mem-cara mem-frente"><img class="mem-img" src="assets/img/mem-' + item.id + '.webp" alt="' + item.nom + '" draggable="false"><span class="mem-lbl">' + item.nom + '</span></span>' +
      '</span>';
    b.addEventListener('click', function(){
      if(bloqueo || b.classList.contains('vuelta') || b.classList.contains('pareja')) return;
      if(!t0){
        t0 = performance.now();
        timer = setInterval(function(){
          ctx.b('⏱ ' + Math.floor((performance.now() - t0) / 1000) + ' s');
        }, 500);
      }
      Sonido.clic();
      b.classList.add('vuelta');
      abiertas.push(b);
      if(abiertas.length < 2) return;

      var a = abiertas[0], c = abiertas[1];
      abiertas = [];
      if(a.getAttribute('data-id') === c.getAttribute('data-id')){
        hechas++;
        ctx.a('🐪 ' + hechas + '/' + PAREJAS);
        setTimeout(function(){
          a.classList.add('pareja'); c.classList.add('pareja');
          Sonido.magia();
        }, 220);
        if(hechas === PAREJAS){
          clearInterval(timer); timer = 0;
          var seg = Math.max(1, Math.round((performance.now() - t0) / 1000));
          setTimeout(function(){
            ctx.fin({
              titulo: '¡Memoria de Estrella!',
              puntos: '🐪 ' + PAREJAS + '/' + PAREJAS + ' parejas en ' + seg + ' s',
              mensaje: 'Has emparejado todos los recuerdos del Lejano Oriente. En la próxima partida te esperan dibujos diferentes.'
            });
          }, 900);
        }
      } else {
        bloqueo = true;
        setTimeout(function(){
          a.classList.remove('vuelta'); c.classList.remove('vuelta');
          bloqueo = false;
        }, 820);
      }
    });
    rej.appendChild(b);
  });
}

function parar(){ if(timer){ clearInterval(timer); timer = 0; } }

O.Modulos.memoria = {
  titulo: 'Memoria de Oriente',
  sub: 'Encuentra las seis parejas mágicas',
  iniciar: iniciar,
  parar: parar
};
})();
