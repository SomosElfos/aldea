/* Somos Elfos · Pantalla de cierre de Navidad · núcleo (JavaScript sin dependencias) */
(function(){
'use strict';
var $=function(s,r){return (r||document).querySelector(s);};
var FIN_INTRO=window.SOMOS_FIN_INTRO||15.0;     // segundo en el que termina el texto final del vídeo
var movilMQ=window.matchMedia('(max-aspect-ratio: 4/5), (max-width: 760px) and (min-height: 501px)');   // vertical (o ventana estrecha y alta); un móvil girado usa el diseño apaisado
var reducido=window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Sonido (música + efectos muy suaves, solo tras la primera interacción) ---------- */
var PISTAS={intro:'musica-fondo.mp3',aldea:'assets/musica/aldea.mp3',regalos:'assets/musica/regalos.mp3',galletas:'assets/musica/galletas.mp3',
  nieve:'assets/musica/nieve.mp3',cartas:'assets/musica/cartas.mp3',torre:'assets/musica/torre.mp3',espiritu:'assets/musica/espiritu.mp3',
  bosque:'assets/musica/bosque.mp3',campanas:'assets/musica/campanas.mp3',trineo:'assets/musica/trineo.mp3',arbol:'assets/musica/arbol.mp3',puzle:'assets/musica/puzle.mp3',caramelos:'assets/musica/caramelos.mp3'};
// volumen propio de algunas pistas: en «Campanas mágicas» la música queda casi en un susurro para oír bien las notas
var VOL_ESP={campanas:0.035};
var VOL_PISTA=0.2, VOL_INTRO=0.15, FUNDIDO=1.3;   // segundos de fundido entre secciones
var Sonido={
  quiere:true, estado:null, desbloqueado:false, ctx:null, btn:null, master:null, nombre:null, reps:[], pausado:false, reloj:0,
  init:function(){
    this.btn=$('#musica-btn'); var self=this;
    try{if(localStorage.getItem('somos-silencio')==='1')this.quiere=false;}catch(e){}
    function primero(e){
      if(self.desbloqueado)return; self.desbloqueado=true;
      ['pointerdown','touchstart','touchend','keydown'].forEach(function(t){document.removeEventListener(t,primero,true);});
      self.crearCtx();
      if(self.btn.contains(e.target))return;
      self.arranca();
    }
    ['pointerdown','touchstart','touchend','keydown'].forEach(function(t){document.addEventListener(t,primero,true);});
    this.btn.addEventListener('click',function(){
      self.desbloqueado=true; self.crearCtx();
      var suena=self.quiere&&!self.pausado&&self.suena();   // si el navegador la tenía bloqueada, el primer toque la enciende
      self.quiere=!suena;
      if(self.quiere)self.arranca(); else self.pausa(true);
      try{localStorage.setItem('somos-silencio',self.quiere?'0':'1');}catch(e){}
      self.pinta();
    });
    this.pinta();
    this.pista('intro');
  },
  suena:function(){for(var i=0;i<this.reps.length;i++){if(!this.reps[i].a.paused)return true;}return false;},
  pinta:function(){var on=this.quiere&&!this.pausado&&this.suena();   // estado real: solo 🎵 si de verdad está sonando
    if(this.estado===on)return; this.estado=on;
    this.btn.textContent=on?'🎵':'🔇'; this.btn.setAttribute('aria-pressed',on?'true':'false');
    this.btn.setAttribute('aria-label',on?'Silenciar la música':'Activar la música');},
  /* Cambia de pista con fundido cruzado. */
  pista:function(n){
    if(!PISTAS[n]||this.nombre===n)return; this.nombre=n;
    for(var i=0;i<this.reps.length;i++)this.reps[i].meta=0;
    this.nuevo(n,0);
  },
  nuevo:function(n,vol0){
    var a=new Audio(PISTAS[n]); a.preload='auto'; a.loop=false; var r={a:a,n:n,v:0,meta:(n==='intro'?VOL_INTRO:(VOL_ESP[n]!=null?VOL_ESP[n]:VOL_PISTA))};
    try{a.volume=0;}catch(e){} this.reps.push(r);
    if(this.quiere&&this.desbloqueado&&!this.pausado){var p=a.play(); if(p&&p.catch)p.catch(function(){});}
    else if(!this.desbloqueado){var q=a.play(); if(q&&q.catch)q.catch(function(){});}   // intento silencioso: el navegador lo bloquea hasta que haya un gesto
    this.arrancaReloj();
  },
  arranca:function(){this.pausado=false; for(var i=0;i<this.reps.length;i++){var r=this.reps[i]; if(r.meta>0&&r.a.paused){var p=r.a.play(); if(p&&p.catch)p.catch(function(){});}} this.arrancaReloj(); this.pinta();},
  pausa:function(todo){for(var i=0;i<this.reps.length;i++)this.reps[i].a.pause(); if(todo)this.pausado=false;},
  /* Silencia la música mientras suena un vídeo con su propio audio. */
  duck:function(si){this.pausado=!!si; if(si)this.pausa(false); else if(this.quiere&&this.desbloqueado)this.arranca(); this.pinta();},
  arrancaReloj:function(){var self=this; if(this.reloj)return; this.reloj=setInterval(function(){self.tic();},80);},
  tic:function(){
    var paso=0.08/FUNDIDO, nuevos=[];
    for(var i=this.reps.length-1;i>=0;i--){
      var r=this.reps[i], a=r.a;
      if(this.quiere&&this.desbloqueado&&!this.pausado&&r.meta>0&&a.paused&&!a.ended){var p=a.play(); if(p&&p.catch)p.catch(function(){});}
      var obj=r.meta*(this.quiere?1:0);
      if(a.paused&&r.meta>0)continue;                       // aún no suena
      r.v+= (obj>r.v?Math.min(paso*r.meta,obj-r.v):-Math.min(paso*VOL_PISTA,r.v-obj));
      try{a.volume=Math.max(0,Math.min(1,r.v));}catch(e){}
      if(r.meta===0&&r.v<=0.001){a.pause(); a.src=''; this.reps.splice(i,1); continue;}
      /* bucle con fundido cruzado: antes del final entra otra copia y esta se apaga */
      if(r.meta>0&&isFinite(a.duration)&&a.duration>FUNDIDO*3&&a.duration-a.currentTime<FUNDIDO+0.2){r.meta=0; nuevos.push(r.n);}
      else if(r.meta>0&&a.ended){r.meta=0; nuevos.push(r.n);}
    }
    for(var k=0;k<nuevos.length;k++){ if(nuevos[k]===this.nombre)this.nuevo(nuevos[k],0); }
    this.pinta();
    if(!this.reps.length){clearInterval(this.reloj); this.reloj=0;}
  },
  crearCtx:function(){
    if(this.ctx)return; var AC=window.AudioContext||window.webkitAudioContext; if(!AC)return;
    try{this.ctx=new AC(); this.master=this.ctx.createGain(); this.master.gain.value=0.8; this.master.connect(this.ctx.destination);}catch(e){this.ctx=null;}
  },
  activo:function(){return this.desbloqueado&&this.quiere&&this.ctx;},
  tono:function(f,t0,dur,tipo,g,f2){
    var c=this.ctx,o=c.createOscillator(),v=c.createGain(); o.type=tipo||'sine'; o.frequency.setValueAtTime(f,c.currentTime+t0);
    if(f2)o.frequency.exponentialRampToValueAtTime(f2,c.currentTime+t0+dur);
    v.gain.setValueAtTime(0.0001,c.currentTime+t0); v.gain.exponentialRampToValueAtTime(g,c.currentTime+t0+0.012); v.gain.exponentialRampToValueAtTime(0.0001,c.currentTime+t0+dur);
    o.connect(v); v.connect(this.master); o.start(c.currentTime+t0); o.stop(c.currentTime+t0+dur+0.05);
  },
  ruido:function(dur,g,tipo,f1,f2){
    var c=this.ctx,n=Math.floor(c.sampleRate*dur),b=c.createBuffer(1,n,c.sampleRate),d=b.getChannelData(0);
    for(var i=0;i<n;i++)d[i]=(Math.random()*2-1)*(1-i/n);
    var s=c.createBufferSource(); s.buffer=b; var fl=c.createBiquadFilter(); fl.type=tipo||'lowpass'; fl.frequency.setValueAtTime(f1,c.currentTime);
    if(f2)fl.frequency.exponentialRampToValueAtTime(f2,c.currentTime+dur);
    var v=c.createGain(); v.gain.value=g; s.connect(fl); fl.connect(v); v.connect(this.master); s.start();
  },
  campanita:function(){ if(!this.activo())return; var n=[1046,1568,2093]; for(var i=0;i<n.length;i++){this.tono(n[i],i*0.07,0.5,'sine',0.045);this.tono(n[i]*2.01,i*0.07,0.3,'sine',0.012);} },
  moneda:function(){ if(!this.activo())return; this.tono(1318,0,0.18,'sine',0.045); this.tono(1760,0.07,0.3,'sine',0.045); },
  tum:function(){ if(!this.activo())return; this.tono(120,0,0.22,'sine',0.07,60); this.ruido(0.12,0.03,'lowpass',500); },
  silbido:function(){ if(!this.activo())return; this.ruido(0.28,0.035,'bandpass',500,1600); },
  plaf:function(){ if(!this.activo())return; this.ruido(0.18,0.07,'lowpass',1400,300); },
  risa:function(){ if(!this.activo())return; for(var i=0;i<4;i++)this.tono(620+i*70,i*0.09,0.1,'triangle',0.04,760+i*70); },
  final:function(){ if(!this.activo())return; var n=[523,659,784,1046]; for(var i=0;i<n.length;i++){this.tono(n[i],i*0.12,0.7,'sine',0.04);this.tono(n[i]*2,i*0.12,0.4,'sine',0.012);} },
  fallo:function(){ if(!this.activo())return; this.ruido(0.1,0.02,'highpass',2500); }
};

/* ---------- Nieve suave de fondo ---------- */
var Nieve={cv:null,cx:null,p:[],raf:0,w:0,h:0,
  init:function(){this.cv=$('#nieve'); this.cx=this.cv.getContext('2d'); var self=this;
    function ajusta(){var d=Math.min(window.devicePixelRatio||1,2); self.w=window.innerWidth; self.h=window.innerHeight; self.cv.width=self.w*d; self.cv.height=self.h*d; self.cx.setTransform(d,0,0,d,0,0);}
    ajusta(); window.addEventListener('resize',ajusta);
    var n=reducido?40:110; for(var i=0;i<n;i++){var z=Math.random(); this.p.push({x:Math.random()*this.w,y:Math.random()*this.h,r:.8+z*2.6,v:14+z*40,s:Math.random()*6.28,a:.4+.55*z});}
    var t0=performance.now(); function bucle(t){var dt=Math.min((t-t0)/1000,.05); t0=t; var bc=document.body.classList; if(movilMQ.matches||bc.contains('en-aldea')||bc.contains('en-bosque'))self.pinta(dt,t/1000); self.raf=requestAnimationFrame(bucle);}   /* ronda 29: en escritorio la nieve no se pinta mientras está invisible (durante el tren), así no le quita fotogramas al vídeo */ this.raf=requestAnimationFrame(bucle);
  },
  pinta:function(dt,t){var c=this.cx; c.clearRect(0,0,this.w,this.h); c.fillStyle='#fff';
    for(var i=0;i<this.p.length;i++){var p=this.p[i]; p.y+=p.v*dt; if(p.y>this.h+6){p.y=-6;p.x=Math.random()*this.w;}
      var x=p.x+Math.sin(t*.7+p.s)*14; c.globalAlpha=p.a; c.beginPath(); c.arc(x,p.y,p.r,0,6.283); c.fill();}
    c.globalAlpha=1;}
};

/* ---------- Juegos ---------- */
/* r37: contador invisible GoatCounter. Si el script está bloqueado o no ha cargado, no hace nada y nunca da error. */
function contar(ruta,titulo){
  try{
    var cola=(window.__somosContarCola=window.__somosContarCola||[]);
    var g=window.goatcounter;
    if(!g||typeof g.count!=='function'){ if(cola.length<20)cola.push([ruta,titulo]); return; }
    while(cola.length){var c=cola.shift(); try{g.count({path:c[0],title:c[1],event:true});}catch(e){}}
    g.count({path:ruta,title:titulo,event:true});
  }catch(e){}
}
function nombreJuego(n){return (Juegos[n]&&Juegos[n].titulo)||n;}
var Juegos={};  // se rellenan en juego-*.js
var actual=null, cuerpo, barraTitulo, hudA, hudB, panelJuego;
function fin(o){
  Sonido.final();
  contar('fin-'+actual,'Fin: '+nombreJuego(actual));
  var d=document.createElement('div'); d.className='fin'; d.setAttribute('role','dialog'); d.setAttribute('aria-live','polite');
  d.innerHTML='<div class="tarjeta"><div class="estrella" aria-hidden="true">⭐</div><h2></h2><div class="puntos"></div><p></p><div class="botones"><button class="boton verde" data-a="otra">Jugar otra vez</button><button class="boton suave" data-a="volver">Volver a la aldea</button></div></div>';
  if(Juegos[actual]&&Juegos[actual].zona==='bosque')$('[data-a="volver"]',d).textContent='Volver al bosque';
  $('h2',d).textContent=o.titulo; $('.puntos',d).textContent=o.puntos; $('p',d).textContent=o.mensaje;
  d.addEventListener('click',function(e){var a=e.target.getAttribute&&e.target.getAttribute('data-a'); if(a==='otra')jugar(actual); else if(a==='volver')salir();});
  cuerpo.appendChild(d); var b=$('[data-a="otra"]',d); if(b)b.focus({preventScroll:true});
}
function jugar(nombre){
  if(actual&&Juegos[actual]&&Juegos[actual].parar)Juegos[actual].parar();
  actual=nombre; var j=Juegos[nombre]; if(!j)return;
  cuerpo.innerHTML=''; hudA.textContent=''; hudB.textContent='';
  barraTitulo.textContent=j.titulo; panelJuego.className='visible'; panelJuego.setAttribute('data-juego',nombre);
  $('#menu').classList.remove('visible'); Sonido.pista(nombre); document.body.classList.add('en-juego');
  var bq=$('#bosque'); if(bq)bq.classList.remove('visible');
  $('#juego-volver .ac-txt').textContent=j.zona==='bosque'?'Volver al bosque':'Volver a la aldea';
  $('#juego-fondo').style.backgroundImage='url('+(j.fondo||(movilMQ.matches?'assets/fondo-movil.webp':'assets/fondo-escritorio.webp'))+')';
  j.iniciar({cuerpo:cuerpo,a:function(t){hudA.textContent=t;},b:function(t){hudB.textContent=t;},fin:fin});
  contar('juego-'+nombre,'Juego: '+nombreJuego(nombre));
}
function salir(){
  if(actual&&Juegos[actual]&&Juegos[actual].parar)Juegos[actual].parar();
  var previo=actual, zona=Juegos[previo]&&Juegos[previo].zona; actual=null; cuerpo.innerHTML=''; panelJuego.className=''; document.body.classList.remove('en-juego');
  if(zona==='bosque'&&window.Somos.irBosque){window.Somos.irBosque(); var bb=$('[data-bjuego="'+previo+'"]'); if(bb)bb.focus({preventScroll:true}); return;}
  Sonido.pista('aldea'); mostrarMenu(); var b=$('[data-juego="'+previo+'"]'); if(b)b.focus({preventScroll:true});
}

/* ---------- Introducción y menú ---------- */
var escena,video,menu,saltar,menuMostrado=false;
function mostrarMenu(){
  menuMostrado=true; if(!actual)Sonido.pista('aldea'); escena.classList.add('sin-intro'); menu.classList.add('visible'); saltar.classList.remove('visible'); document.body.classList.add('en-aldea');
  if(window.Somos.Aldea)window.Somos.Aldea.mostrar();
  try{video.pause();}catch(e){}
}
function verOtraVez(){
  Sonido.pista('intro'); menu.classList.remove('visible'); escena.classList.remove('sin-intro'); menuMostrado=false; document.body.classList.remove('en-aldea');
  try{video.currentTime=0; var p=video.play(); if(p&&p.catch)p.catch(function(){mostrarMenu();});}catch(e){mostrarMenu();}
  setTimeout(function(){if(!menuMostrado)saltar.classList.add('visible');},1500);
}
/* Introducción a pantalla completa (object-fit: cover), sin bandas ni desenfoques. El título, el subtítulo y el logo son capas de la página (no van quemados en el vídeo)
   y se colocan dentro de un recuadro 16:9 (o 9:16 en vertical) que siempre cabe entero en la ventana, así nunca se recortan. */
var FIN_TITULO=8.5;
var introTextoListo=false;
function introTexto(mov){
  var box=document.getElementById('intro-texto'); if(!box)return;
  box.classList.toggle('movil',!!mov);
  box.querySelector('.it-txt').src=mov?'assets/intro-texto-movil.webp':'assets/intro-texto-escritorio.webp';
  box.querySelector('.it-logo').src=mov?'assets/intro-logo-movil.webp':'assets/intro-logo-escritorio.webp';
  if(introTextoListo)return; introTextoListo=true;
  var fin=false;
  function pos(){ var mov=movilMQ.matches, r=window.innerWidth/window.innerHeight; video.style.objectPosition=mov?'30% 50%':(fin?'50% 50%':(r>2.2?'50% 90%':(r>1.9?'50% 80%':'50% 60%'))); }
  video.style.transition='object-position 1.2s ease-in-out';
  pos(); window.addEventListener('resize',pos);
  video.addEventListener('timeupdate',function(){ var f=video.currentTime>=9.3; if(f!==fin){fin=f;pos();} });
  video.addEventListener('timeupdate',function(){ box.classList.toggle('sin-titulo',video.currentTime>=FIN_TITULO); });
}
function iniciarIntro(){
  var mov=movilMQ.matches;
  introTexto(mov);
  video.src=(mov?'cierre-movil-1080x1920.mp4?v=r34':'cierre-escritorio-1920x1080.mp4?v=r34');
  video.poster=mov?'poster-movil.jpg':'poster-escritorio.jpg';
  video.muted=true; video.loop=false; video.playsInline=true;
  function cambiaOrientacion(){
    var mv=movilMQ.matches, src=(mv?'cierre-movil-1080x1920.mp4?v=r34':'cierre-escritorio-1920x1080.mp4?v=r34'); if(video.getAttribute('src')===src)return;
    var t=video.currentTime, sonaba=!video.paused; introTexto(mv); video.poster=mv?'poster-movil.jpg':'poster-escritorio.jpg'; video.src=src;
    video.addEventListener('loadedmetadata',function f(){video.removeEventListener('loadedmetadata',f); try{video.currentTime=t;}catch(e){} if(sonaba&&!menuMostrado){var q=video.play(); if(q&&q.catch)q.catch(function(){});}});
  }
  if(movilMQ.addEventListener)movilMQ.addEventListener('change',cambiaOrientacion); else if(movilMQ.addListener)movilMQ.addListener(cambiaOrientacion);
  video.addEventListener('timeupdate',function(){if(!menuMostrado&&video.currentTime>=FIN_INTRO)mostrarMenu();});
  video.addEventListener('ended',function(){if(!menuMostrado)mostrarMenu();});
  video.addEventListener('error',function(){mostrarMenu();});
  if(reducido){mostrarMenu();return;}
  /* El vídeo arranca solo. La música intenta sonar desde el principio; si el navegador la bloquea, empieza sola con el primer toque, clic o tecla en cualquier sitio (sin ningún botón ni aviso). */
  setTimeout(function(){if(!menuMostrado)saltar.classList.add('visible');},1500);
  /* ronda 28: el tren espera a tener datos para llegar al final sin parones (canplaythrough) y arranca igualmente a los 10 s como mucho;
     el aviso de los 6 s solo salta si el vídeo no ha podido cargar nada, y si no, se espera como mucho 20 s en total */
  var arrancado=false;
  function arrancaVideo(){
    if(arrancado||menuMostrado)return; arrancado=true;
    var p=video.play(); if(p&&p.catch)p.catch(function(){setTimeout(mostrarMenu,1200);});
  }
  if(video.readyState>=4)arrancaVideo();
  else{
    video.addEventListener('canplaythrough',arrancaVideo);
    setTimeout(arrancaVideo,10000);   // tope de espera; en conexiones lentas el vídeo ya ha cargado casi entero
  }
  setTimeout(function(){
    if(menuMostrado||video.currentTime>=0.2)return;
    if(video.readyState===0&&video.networkState!==2){mostrarMenu();return;}   // si el vídeo no arranca ni se está cargando, el aviso nunca se pierde
    setTimeout(function(){if(!menuMostrado&&video.currentTime<0.2)mostrarMenu();},14000);
  },6000);
}

function arranque(){
  escena=$('#escena'); video=$('#intro'); menu=$('#menu'); saltar=$('#saltar'); panelJuego=$('#juego');
  cuerpo=$('#juego-cuerpo'); barraTitulo=$('#juego-titulo'); hudA=$('#hud-a'); hudB=$('#hud-b');
  Sonido.init(); Nieve.init();
  saltar.addEventListener('click',mostrarMenu);
  $('#ver-otra-vez').addEventListener('click',verOtraVez);
  $('#juego-volver').addEventListener('click',salir);
  document.addEventListener('keydown',function(e){if(e.key==='Escape'){if(actual)salir(); else if(document.body.classList.contains('en-bosque')&&window.Somos.salirBosque)window.Somos.salirBosque();}});
  var qs=new URLSearchParams(location.search), ver=qs.get('ver'), torre=qs.get('torre'); var enVuelo=!!(window.Somos&&window.Somos.Torre&&window.Somos.Torre.enDirecto&&window.Somos.Torre.enDirecto()); if(ver==='salida'||ver==='llegada'||torre==='fin'||torre==='demo'||torre==='pre'||enVuelo){mostrarMenu(); setTimeout(function(){jugar('torre');},enVuelo?80:400);} else iniciarIntro();
}
window.Somos={Sonido:Sonido,Juegos:Juegos,$:$,jugar:function(n){jugar(n);},salir:function(){salir();},contar:function(r,t){contar(r,t);},mostrarMenu:function(){mostrarMenu();},movil:function(){return movilMQ.matches;}};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',arranque);else arranque();
})();
