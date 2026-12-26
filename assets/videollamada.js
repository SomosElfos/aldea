/* Videollamada real con los Reyes Magos (vídeos con labios sincronizados, 100% en el dispositivo) */
(function(){
'use strict';
var O = window.Oriente, Sonido = O.Sonido;
var BASE = 'assets/video/reyes/';
var CLIPS = {
  'inicio-a': BASE + 'inicio-a.mp4',
  'inicio-b': BASE + 'inicio-b.mp4',
  'resp-bien': BASE + 'resp-bien.mp4',
  'resp-regular': BASE + 'resp-regular.mp4',
  'despedida-tres-reyes': BASE + 'despedida-tres-reyes.mp4'
};
var streamLocal = null, timerCuenta = null, timerTimbre = null, timerTurno = null;
var reconocedor = null, escuchando = false;

function pararReconocimiento(){
  escuchando = false;
  if(reconocedor){
    try { reconocedor.onresult = null; reconocedor.onend = null; reconocedor.onerror = null; reconocedor.abort(); } catch(e){}
    reconocedor = null;
  }
}

function limpiarRecursos(){
  if(timerCuenta){ clearInterval(timerCuenta); timerCuenta = null; }
  if(timerTimbre){ clearInterval(timerTimbre); timerTimbre = null; }
  if(timerTurno){ clearTimeout(timerTurno); timerTurno = null; }
  pararReconocimiento();
  if(streamLocal){
    try { streamLocal.getTracks().forEach(function(t){ t.stop(); }); } catch(e){}
    streamLocal = null;
  }
  var vs = document.querySelectorAll('#modal-cuerpo video');
  vs.forEach(function(v){ try { v.pause(); } catch(e){} });
}

function elegir(a, b){ return Math.random() < 0.5 ? a : b; }

function normalizar(t){
  return (t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9ñ ]+/g, ' ').replace(/\s+/g, ' ').trim();
}

/* Devuelve 'bien', 'regular' o null según lo que diga el peque */
function clasificar(texto){
  var t = ' ' + normalizar(texto) + ' ';
  var regular = [' regular', ' mal ', ' malito', ' malita', ' asi asi', ' mas o menos', ' fatal', ' regularcillo', ' poquito mal'];
  var bien = [' bien', ' genial', ' super', ' bueno', ' buena', ' fenomenal', ' estupend', ' guay', ' perfect', ' maravill', ' excelente'];
  var esRegular = regular.some(function(p){ return t.indexOf(p) >= 0; });
  if(esRegular) return 'regular';
  var esBien = bien.some(function(p){ return t.indexOf(p) >= 0; });
  if(/ no (me he portado |me porte |fui |he sido |soy )?(muy )?bien/.test(t)) return 'regular';
  return esBien ? 'bien' : null;
}

function iniciar(ctx){
  limpiarRecursos();
  var estado = { nombre: '', espera: 0, saludo: '', respuesta: '', despedida: '', fase: '' };

  function pintarConfig(){
    limpiarRecursos();
    estado.fase = 'config';
    ctx.a('📹 Videollamada'); ctx.b('');
    ctx.cuerpo.innerHTML =
      '<div class="llamada-wrap panel-magico">' +
        '<div style="display:flex;flex-wrap:wrap;gap:16px;align-items:center;margin-bottom:14px">' +
          '<img src="assets/img/reyes-videollamada-real.webp" alt="Melchor, Gaspar y Baltasar saludando" style="width:130px;height:98px;object-fit:cover;border-radius:14px;border:1.5px solid var(--oro)">' +
          '<div style="flex:1;min-width:220px">' +
            '<h3 style="margin:0 0 6px;font-family:Cinzel,serif;color:#ffe7a0;font-size:21px">Videollamada con los Reyes Magos</h3>' +
            '<p style="margin:0;font-size:14px;color:#f1e4c9;line-height:1.45">Prepara la sorpresa y dale el móvil o el ordenador al peque. En unos instantes sonará una llamada mágica de Melchor, Gaspar y Baltasar, que hablarán con él o con ella en directo.</p>' +
          '</div>' +
        '</div>' +
        '<div class="campo"><label for="v-nombre" style="color:#ffe6a1">Nombre del niño o la niña (opcional)</label><input id="v-nombre" type="text" maxlength="32" placeholder="Para que los Reyes sepan quién les espera"></div>' +
        '<div class="campo"><label style="color:#ffe6a1">Cuándo suena la llamada</label>' +
          '<div class="reyes-chips" id="v-tiempos">' +
            '<button type="button" class="rey-chip activo" data-s="0">Ahora mismo</button>' +
            '<button type="button" class="rey-chip" data-s="5">En 5 segundos</button>' +
            '<button type="button" class="rey-chip" data-s="10">En 10 segundos</button>' +
          '</div>' +
        '</div>' +
        '<p class="aviso-privacidad">🔒 Privacidad total. La cámara delantera solo se muestra en tu propia pantalla para que el peque se vea en directo, nunca se graba ni se envía a ningún servidor. Si permites el micrófono, la respuesta del peque se reconoce en su propio navegador.</p>' +
        '<div style="margin-top:14px;display:flex;justify-content:center">' +
          '<button type="button" id="v-lanzar" class="btn-dorado" style="font-size:16px;padding:13px 26px">📞 Iniciar llamada mágica</button>' +
        '</div>' +
      '</div>';

    var chips = ctx.cuerpo.querySelectorAll('#v-tiempos .rey-chip');
    chips.forEach(function(b){
      b.addEventListener('click', function(){
        Sonido.clic();
        chips.forEach(function(x){ x.classList.remove('activo'); });
        b.classList.add('activo');
        estado.espera = parseInt(b.getAttribute('data-s'), 10) || 0;
      });
    });

    var btnLanzar = ctx.cuerpo.querySelector('#v-lanzar');
    btnLanzar.addEventListener('click', function(){
      Sonido.clic();
      estado.nombre = (ctx.cuerpo.querySelector('#v-nombre').value || '').trim();
      btnLanzar.disabled = true;
      btnLanzar.textContent = '🎤 Preparando micrófono y cámara...';
      function continuar(){
        if(estado.espera > 0){
          pintarCuentaAtras(estado.espera);
        } else {
          pintarEntrante();
        }
      }
      if(navigator.mediaDevices && navigator.mediaDevices.getUserMedia){
        navigator.mediaDevices.getUserMedia({ audio: true, video: { facingMode: 'user' } })
          .then(function(s){
            // Guardar permiso concedido: detenemos solo la pista de audio (SpeechRecognition usa su propio micro) y conservamos la cámara para no volver a pedir permiso
            s.getAudioTracks().forEach(function(t){ try { t.stop(); } catch(e){} });
            var vTracks = s.getVideoTracks();
            if(vTracks.length){
              streamLocal = new MediaStream(vTracks);
            }
            continuar();
          })
          .catch(function(){
            navigator.mediaDevices.getUserMedia({ audio: true })
              .then(function(sa){
                sa.getTracks().forEach(function(t){ try { t.stop(); } catch(e){} });
                continuar();
              })
              .catch(function(){ continuar(); });
          });
      } else {
        continuar();
      }
    });
  }

  function pintarCuentaAtras(seg){
    var queda = seg;
    estado.fase = 'cuenta';
    ctx.cuerpo.innerHTML =
      '<div class="llamada-wrap llamada-entrante">' +
        '<div style="font-size:52px;margin-bottom:8px">✨</div>' +
        '<h3 style="font-family:Cinzel,serif;font-size:24px;margin:0 0 8px;color:#fff6dc">Dales el móvil ya</h3>' +
        '<p style="color:#ffe29d;margin:0 0 14px">Los Reyes Magos están conectando desde el Lejano Oriente...</p>' +
        '<div id="v-seg" style="font-family:Cinzel,serif;font-size:62px;font-weight:800;color:#ffd56b">' + queda + '</div>' +
      '</div>';
    timerCuenta = setInterval(function(){
      queda--;
      var el = ctx.cuerpo.querySelector('#v-seg');
      if(queda <= 0){
        clearInterval(timerCuenta); timerCuenta = null;
        pintarEntrante();
      } else if(el){ el.textContent = String(queda); Sonido.clic(); }
    }, 1000);
  }

  function pintarEntrante(){
    estado.fase = 'entrante';
    Sonido.timbre();
    timerTimbre = setInterval(function(){ Sonido.timbre(); }, 2600);
    ctx.a('📞 Llamada entrante');
    ctx.cuerpo.innerHTML =
      '<div class="llamada-wrap llamada-entrante">' +
        '<div class="avatar-anillo"><img src="assets/img/reyes-videollamada-real.webp" alt="Los Reyes Magos"></div>' +
        '<p style="margin:0;color:#ffd980;font-weight:800;letter-spacing:.06em;text-transform:uppercase;font-size:12px">Videollamada entrante desde Oriente</p>' +
        '<h3 style="font-family:Cinzel,serif;font-size:28px;margin:6px 0 6px;color:#fff8e6">Melchor, Gaspar y Baltasar</h3>' +
        '<p style="margin:0 0 22px;color:#e7dcf5;font-size:14px">' + (estado.nombre ? 'Preguntan por ' + estado.nombre : 'Quieren saludaros antes de la noche de Reyes') + '</p>' +
        '<div style="display:flex;gap:14px;justify-content:center;flex-wrap:wrap">' +
          '<button type="button" id="v-contestar" class="btn-contestar">📹 Responder</button>' +
          '<button type="button" id="v-rechazar" class="btn-carmesi">✕ Colgar</button>' +
        '</div>' +
      '</div>';

    ctx.cuerpo.querySelector('#v-contestar').addEventListener('click', function(){
      if(timerTimbre){ clearInterval(timerTimbre); timerTimbre = null; }
      Sonido.magia();
      pintarActiva();
    });
    ctx.cuerpo.querySelector('#v-rechazar').addEventListener('click', function(){
      Sonido.clic();
      pintarConfig();
    });
  }

  function pintarActiva(){
    var camGuardada = streamLocal;
    streamLocal = null;
    limpiarRecursos();
    streamLocal = camGuardada;
    estado.saludo = elegir('inicio-a', 'inicio-b');
    estado.despedida = 'despedida-tres-reyes';
    estado.respuesta = '';
    ctx.a('🟢 En directo con Oriente'); ctx.b('');

    ctx.cuerpo.innerHTML =
      '<div class="llamada-wrap vr-wrap">' +
        '<div class="vr-escena" id="vr-escena">' +
          '<video class="vr-video" id="vr-video" playsinline webkit-playsinline preload="auto" poster="assets/img/reyes-videollamada-real.webp"></video>' +
          '<div class="vr-directo"><span class="vr-punto"></span> En directo desde la tienda de los Reyes</div>' +
          '<div class="vr-quien" id="vr-quien">Melchor</div>' +
          '<div class="llamada-pip vr-pip" id="v-pip">' +
            '<div class="pip-fallback"><div style="font-size:30px">⭐</div><div>Tu camarita mágica</div></div>' +
          '</div>' +
          '<button type="button" class="vr-tocar oculto" id="vr-tocar">▶ Toca para ver a los Reyes</button>' +
          '<div class="vr-fin oculto" id="vr-fin" aria-live="polite">' +
            '<div class="vr-fin-estrella" aria-hidden="true">✨⭐✨</div>' +
            '<h3>¡Hasta muy pronto!</h3>' +
            '<p>Los Reyes Magos te mandan un abrazo enorme desde el Lejano Oriente y siguen la Estrella hacia tu casa.</p>' +
            '<div class="vr-fin-acciones">' +
              '<button type="button" class="btn-dorado" id="vr-repetir">📞 Volver a llamar</button>' +
              '<button type="button" class="btn-suave" id="vr-volver">Volver a la aldea</button>' +
            '</div>' +
          '</div>' +
        '</div>' +
        '<div class="vr-panel" id="vr-panel" aria-live="polite"></div>' +
        '<div class="vr-pie">' +
          '<span class="aviso-privacidad">🔒 Tu cámara funciona únicamente en tu dispositivo, sin grabarse ni enviarse a ningún sitio.</span>' +
          '<button type="button" id="v-colgar" class="btn-carmesi vr-colgar">Finalizar</button>' +
        '</div>' +
      '</div>';

    var video = ctx.cuerpo.querySelector('#vr-video');
    var panel = ctx.cuerpo.querySelector('#vr-panel');
    var quien = ctx.cuerpo.querySelector('#vr-quien');
    var tocar = ctx.cuerpo.querySelector('#vr-tocar');

    // Precarga del resto de clips para que la secuencia sea fluida
    Object.keys(CLIPS).forEach(function(k){
      try { var p = document.createElement('link'); p.rel = 'preload'; p.as = 'video'; p.href = CLIPS[k]; document.head.appendChild(p); } catch(e){}
    });

    function reproducir(clip, etiqueta, alTerminar){
      quien.textContent = etiqueta;
      tocar.classList.add('oculto');
      video.onended = function(){ video.onended = null; alTerminar(); };
      video.src = CLIPS[clip];
      video.currentTime = 0;
      var pr = video.play();
      if(pr && pr.catch){
        pr.catch(function(){
          tocar.classList.remove('oculto');
          tocar.onclick = function(){
            tocar.classList.add('oculto');
            video.play().catch(function(){});
          };
        });
      }
    }

    function faseSaludo(){
      estado.fase = 'saludo';
      panel.innerHTML = '<p class="vr-texto">👑 Melchor te está saludando desde el Lejano Oriente...</p>';
      reproducir(estado.saludo, 'Melchor', faseTurno);
    }

    function faseTurno(){
      estado.fase = 'turno';
      quien.textContent = 'Los Reyes te escuchan';
      panel.innerHTML =
        '<p class="vr-texto" id="vr-pregunta">🎤 Ahora te toca a ti. Cuéntales a los Reyes cómo te has portado este año.</p>' +
        '<p class="vr-oido" id="vr-oido"></p>' +
        '<div class="vr-botones">' +
          '<button type="button" class="btn-dorado vr-resp" data-r="bien">⭐ ¡Me he portado genial!</button>' +
          '<button type="button" class="btn-suave vr-resp" data-r="regular">🌙 Regular, puedo mejorar</button>' +
        '</div>';
      panel.querySelectorAll('.vr-resp').forEach(function(b){
        b.addEventListener('click', function(){
          Sonido.clic();
          responder(b.getAttribute('data-r'));
        });
      });
      escuchar();
    }

    function ponerOido(txt){
      var o = ctx.cuerpo.querySelector('#vr-oido');
      if(o) o.textContent = txt || '';
    }

    function escuchar(){
      var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
      if(!SR){
        ponerOido('Toca uno de los botones para contestar a los Reyes.');
        return;
      }
      try { reconocedor = new SR(); } catch(e){ ponerOido('Toca uno de los botones para contestar a los Reyes.'); return; }
      reconocedor.lang = 'es-ES';
      reconocedor.interimResults = true;
      reconocedor.continuous = true;
      reconocedor.maxAlternatives = 3;
      escuchando = true;
      ponerOido('Te escuchamos... habla con los Reyes o toca un botón.');
      reconocedor.onresult = function(ev){
        if(estado.fase !== 'turno') return;
        var texto = '';
        for(var i = 0; i < ev.results.length; i++){
          for(var j = 0; j < ev.results[i].length; j++){
            texto += ' ' + ev.results[i][j].transcript;
          }
        }
        var r = clasificar(texto);
        if(r){
          ponerOido('Los Reyes te han oído decir «' + normalizar(texto).slice(0, 60) + '»');
          responder(r);
        }
      };
      reconocedor.onerror = function(ev){
        if(estado.fase !== 'turno') return;
        if(ev && (ev.error === 'not-allowed' || ev.error === 'service-not-allowed' || ev.error === 'audio-capture')){
          escuchando = false;
          ponerOido('Toca uno de los botones para contestar a los Reyes.');
        }
      };
      reconocedor.onend = function(){
        if(escuchando && estado.fase === 'turno'){
          timerTurno = setTimeout(function(){
            if(escuchando && estado.fase === 'turno' && reconocedor){
              try { reconocedor.start(); } catch(e){}
            }
          }, 350);
        }
      };
      try { reconocedor.start(); } catch(e){ ponerOido('Toca uno de los botones para contestar a los Reyes.'); }
    }

    function responder(r){
      if(estado.fase !== 'turno') return;
      estado.fase = 'respuesta';
      pararReconocimiento();
      if(timerTurno){ clearTimeout(timerTurno); timerTurno = null; }
      estado.respuesta = r === 'regular' ? 'resp-regular' : 'resp-bien';
      panel.innerHTML = '<p class="vr-texto">👑 Gaspar te está contestando...</p>';
      reproducir(estado.respuesta, 'Gaspar', faseDespedida);
    }

    function faseDespedida(){
      estado.fase = 'despedida';
      panel.innerHTML = '<p class="vr-texto">👑 Los tres Reyes se despiden de ti con mucho cariño...</p>';
      reproducir(estado.despedida, 'Melchor, Gaspar y Baltasar', faseCierre);
    }

    function faseCierre(){
      estado.fase = 'cierre';
      quien.textContent = 'Melchor, Gaspar y Baltasar';
      panel.innerHTML = '';
      var fin = ctx.cuerpo.querySelector('#vr-fin');
      fin.classList.remove('oculto');
      Sonido.magia();
      ctx.a('✨ Llamada terminada');
      fin.querySelector('#vr-repetir').addEventListener('click', function(){ Sonido.clic(); pintarActiva(); });
      fin.querySelector('#vr-volver').addEventListener('click', function(){ O.cerrar(false); });
    }

    // Cámara delantera local (reutiliza el permiso ya pedido antes de llamar)
    function montarCamara(s){
      if(!ctx.cuerpo.querySelector('#v-pip') || estado.fase === 'config'){ s.getTracks().forEach(function(t){ t.stop(); }); return; }
      streamLocal = s;
      var v = document.createElement('video');
      v.autoplay = true; v.muted = true; v.playsInline = true; v.srcObject = s;
      var pip = ctx.cuerpo.querySelector('#v-pip');
      pip.innerHTML = ''; pip.appendChild(v);
    }
    if(streamLocal && streamLocal.getVideoTracks().length){
      montarCamara(streamLocal);
    } else if(navigator.mediaDevices && navigator.mediaDevices.getUserMedia){
      navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: false })
        .then(montarCamara)
        .catch(function(){
          var pip = ctx.cuerpo.querySelector('#v-pip');
          if(pip) pip.innerHTML = '<div class="pip-fallback"><div style="font-size:32px">🌟</div><div>Saludando con mucha magia</div></div>';
        });
    }

    ctx.cuerpo.querySelector('#v-colgar').addEventListener('click', function(){
      Sonido.clic();
      pintarConfig();
    });

    faseSaludo();
  }

  pintarConfig();
}

O.Modulos.videollamada = {
  titulo: 'Videollamada con los Reyes Magos',
  sub: 'Habla en directo con Melchor, Gaspar y Baltasar',
  iniciar: iniciar,
  parar: limpiarRecursos
};
})();
