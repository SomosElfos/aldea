/* Somos Elfos · La aldea del Polo Norte (plaza con cinco lugares, cada uno con su minijuego) */
(function(){
'use strict';
var S=window.Somos, $=S.$;
var reducido=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
var MARCO=(new URLSearchParams(location.search).get('marco')||'caramelo').toLowerCase();
// Coordenadas en % sobre cada ilustración: rótulo (x,y), zona tocable (x,y,w,h) y chimeneas
var SITIOS=[
  {id:'regalos',   icono:'🎁', nombre:'Taller de Santa',
    e:{s:[12.7,31], z:[0.5,17,22.5,52]}, m:{s:[26.6,27.4], z:[1,16,41,25]}},
  {id:'galletas',  icono:'🍪', nombre:'Cocina de Mamá Noel',
    e:{s:[30.5,21], z:[21.5,28,21,36]}, m:{s:[70,9.5], z:[58,19,38,22]}},
  {id:'nieve',     icono:'❄️', nombre:'Diversión en la nieve',
    e:{s:[53.6,78], z:[47.5,45,12.5,22]}, ed:{s:[53.6,60], z:[47.5,45,12.5,22]}, m:{s:[22,71], z:[6,49,33,17]}},
  {id:'cartas',    icono:'💌', nombre:'Oficina de cartas de Papá Noel',
    e:{s:[71.5,24], z:[60,28,21,41]}, m:{s:[70,46], z:[60,42,39,26]}},
  {id:'escondidos',icono:'🌲', nombre:'Bosque de los elfos',
    e:{s:[89.5,35.5], z:[81,39,17,32]}, m:{s:[54,69], z:[31,71,38,22]}},
  {id:'torre',     icono:'📡', nombre:'Torre de control del Polo Norte',
    e:{s:[44.5,17], z:[49,25,9,22]}, m:{s:[76,40], z:[41,29.5,16.5,17]},
    sprite:{e:{x:53.5,y:40.2,h:20}, m:{x:49.3,y:46.2,h:16.5}},   // m: mapa del móvil vertical (ronda 26), torre donde estaba el árbol de arriba
    colina:{e:{x:53.5,b:57.4,w:36,h:19.8}, m:null},
    // móvil (vertical y girado): la torre donde estaba el árbol de arriba, con su cartel al lado (rondas 18-19)
    movil:{s:[33.5,70], z:[40,54,11,22], sprite:{x:45.6,y:74.5,h:20}}},
    
  {id:'espiritu',  icono:'🌡️', nombre:'Medidor de espíritu navideño',
    e:{s:[68.5,82], z:[59.4,43,6.4,31]}, ed:{s:[68.5,58], z:[59.4,43,6.4,31]}, m:{s:[77,86], z:[70.5,60,13,21]},
    termo:{e:{x:62.6,b:74.5,h:30}, m:{x:77,b:81,h:20}}}
];
var VIDA={
  e:{humo:[[15.7,17.2],[27.9,26.2],[73.3,26.8]], brillos:[[3,27],[8,23],[14,21],[19,25],[22,34],[24,48],[29,31],[33,29],[37,31],[41,40],[44.6,46],[44.8,58],[44.3,66],[46,73],[51,49],[56,51],[63,40],[68,37],[75,37],[80,44],[85.5,42],[90,40],[94,45],[87,52],[92,56]],},
  m:{humo:[[31.2,16.4],[81.7,18.8],[86,41.6]], brillos:[[6,25],[12,22],[20,20],[30,21],[38,25],[62,26],[70,22],[80,21],[90,25],[49.5,33],[48,39],[52,43],[49.6,58],[47,64],[53,67],[66,47],[78,46],[92,48],[38,74],[62,74],[44,77],[57,77]],}
};
var CAMINA={
  e:[{s:'chico',y:84,h:15,x0:3,x1:97,v:2.6,ph:0},{s:'chica',y:93,h:17,x0:3,x1:97,v:2.2,ph:.55,dir:-1},{s:'chica',y:77.5,h:11.5,x0:50,x1:82,v:1.7,ph:.2,dir:-1},{s:'chico',y:89.5,h:13.5,x0:6,x1:46,v:2.0,ph:.8}],
  // ronda 32: solo escritorio (no el móvil girado). Cada elfo pasea en su propio tramo de suelo libre, sin cruzarse con otro,
  // con los pies sobre los adoquines y el tamaño según la profundidad (h = 15 + (y-84)*2/9). Orden de dibujo: del fondo al frente.
  ed:[{s:'chica',y:84,h:15,x0:61,x1:75,v:1.5,ph:.3,dir:-1},{s:'chico',y:86,h:15.44,x0:17,x1:32,v:1.7,ph:.1},{s:'chico',y:88,h:15.89,x0:81,x1:92,v:1.5,ph:.7},{s:'chica',y:90,h:16.33,x0:39,x1:54,v:1.8,ph:.55,dir:-1}],
  m:[{s:'chico',y:97.5,h:10.4,x0:4,x1:96,v:3.0,ph:0},{s:'chica',y:88.5,h:9.6,x0:37,x1:61,v:1.8,ph:.3,dir:-1},{s:'chico',y:76,h:8.6,x0:8,x1:27,v:1.6,ph:.6}]
};
var SPR_CAM={chico:{f:'assets/camina-chico.webp',a:165/293},chica:{f:'assets/camina-chica.webp',a:159/281}};
var walkers=[], walkRaf=0, walkT0=0;
function construirCaminantes(m,k){
  var cont=$('#aldea-camino'); cont.innerHTML=''; walkers=[];
  CAMINA[k||m].forEach(function(c,k){
    var sp=SPR_CAM[c.s], d=document.createElement('div'); d.className='caminante';
    d.innerHTML='<div class="caminante-sombra"></div><div class="caminante-cuerpo"><div class="caminante-sprite"></div></div>';
    d.querySelector('.caminante-sprite').style.backgroundImage='url('+sp.f+')';
    cont.appendChild(d);
    walkers.push({el:d,sp:d.querySelector('.caminante-sprite'),cu:d.querySelector('.caminante-cuerpo'),c:c,a:sp.a,x:c.x0+(c.x1-c.x0)*c.ph,dir:c.dir||1,fase:k*.37});
  });
  colocarCaminantes();
  ajustaRotuloTorre();
}
function colocarCaminantes(){
  if(!mapa)return; var w=mapa.clientWidth,h=mapa.clientHeight;
  walkers.forEach(function(k){var c=k.c; k.ph=c.h/100*h; k.pw=k.ph*k.a; k.el.style.width=k.pw+'px'; k.el.style.height=k.ph+'px';});
}
function pasoCaminantes(t){
  var dt=Math.min((t-walkT0)/1000,.05); walkT0=t;
  var bc=document.body.classList, oculto=modo&&modo.charAt(0)==='e'&&(!bc.contains('en-aldea')||bc.contains('en-juego')||bc.contains('en-bosque'));   // ronda 29: en escritorio no se mueven mientras la aldea no se ve (tren, juegos, bosque)
  if(mapa&&walkers.length&&!oculto){
    var w=mapa.clientWidth,h=mapa.clientHeight;
    walkers.forEach(function(k){
      var c=k.c; k.x+=k.dir*c.v*dt*(w/100)/(w/100)*1;                       // % del ancho por segundo
      if(k.x>c.x1){k.x=c.x1;k.dir=-1;} else if(k.x<c.x0){k.x=c.x0;k.dir=1;}
      var px=k.x/100*w, py=c.y/100*h, dist=c.v*dt/100*w;                     // píxeles recorridos
      k.fase+=dist/(k.ph*.95);                                              // un ciclo de 6 fotogramas por zancada doble
      var f=Math.floor((k.fase%1)*6)%6, rebote=Math.abs(Math.sin(k.fase*Math.PI*2))*k.ph*.028;
      k.el.style.transform='translate('+(px-k.pw/2).toFixed(1)+'px,'+(py-k.ph).toFixed(1)+'px)';
      k.sp.style.backgroundPosition=(f*20)+'% 0';
      k.cu.style.transform='translateY('+(-rebote).toFixed(1)+'px) scaleX('+k.dir+')';
    });
  }
  walkRaf=requestAnimationFrame(pasoCaminantes);
}
function empiezaCaminantes(){ if(walkRaf)return; walkT0=performance.now(); if(reducido){pasoCaminantes(walkT0+1); cancelAnimationFrame(walkRaf); walkRaf=-1; return;} walkRaf=requestAnimationFrame(pasoCaminantes); }
var modo=null, img, mapa, fondoTorreEl, frente, sitiosEl, vidaEl, cab, fondo, IW={e:1280,m:720}, IH={e:720,m:1280};
function abrir(id){ if(id==='escondidos'&&S.irBosque)S.irBosque(); else S.jugar(id); }
var telApaisadoMQ=window.matchMedia('(max-height: 500px) and (min-aspect-ratio: 4/5)');   // móvil girado: usa el diseño apaisado, pero con la torre en el sitio del móvil
function torreMovil(){return S.movil()||telApaisadoMQ.matches;}
/* ronda 29: en escritorio la capa de delante se dibuja solo en los tres recuadros donde hay algo (el resto es transparente),
   con la misma imagen y el mismo tamaño, así se ve igual pero la tarjeta gráfica mezcla un 18 % de la pantalla en vez de toda */
var TROZOS_FRENTE=[[40.35156, 42.5, 24.49219, 26.52778, 408.29346, 376.96335, -164.75279, -160.20942], [68.24219, 43.26389, 31.75781, 26.45833, 314.88315, 377.95276, -214.88315, -163.51706], [0.0, 53.88889, 17.42188, 15.83333, 573.99103, 631.57895, 0.0, -340.35088]];
function frenteTrozos(si){
  var c=document.getElementById('aldea-frente-trozos'); if(c)c.parentNode.removeChild(c); frente.style.display='';
  if(!si)return; c=document.createElement('div'); c.id='aldea-frente-trozos'; c.setAttribute('aria-hidden','true'); c.style.cssText='position:absolute;inset:0;pointer-events:none';
  TROZOS_FRENTE.forEach(function(t){var d=document.createElement('div'); d.style.cssText='position:absolute;overflow:hidden;pointer-events:none;left:'+t[0]+'%;top:'+t[1]+'%;width:'+t[2]+'%;height:'+t[3]+'%';
    var i=document.createElement('img'); i.src='assets/aldea-frente-escritorio.webp?v=r35'; i.alt=''; i.draggable=false; i.style.cssText='position:absolute;max-width:none;width:'+t[4]+'%;height:'+t[5]+'%;left:'+t[6]+'%;top:'+t[7]+'%'; d.appendChild(i); c.appendChild(d);});
  frente.parentNode.insertBefore(c,frente.nextSibling); frente.style.display='none';
}
/* ronda 30: en un ordenador con la ventana baja (o con zoom) la aldea usa el diseño apaisado del móvil girado; ahí la capa de delante
   deja ver siempre la franja por donde pasan las cabezas de los elfos. En el móvil girado de verdad (pantalla táctil) no cambia nada */
var MASCARA_CABEZAS="url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='2560' height='1440' viewBox='0 0 2560 1440' preserveAspectRatio='none'%3E%3Cfilter id='f' x='-10%25' y='-50%25' width='120%25' height='200%25'%3E%3CfeGaussianBlur stdDeviation='4'/%3E%3C/filter%3E%3Cmask id='m' maskUnits='userSpaceOnUse' x='0' y='0' width='2560' height='1440'%3E%3Crect width='2560' height='1440' fill='white'/%3E%3Cg fill='black' filter='url%28%23f%29'%3E%3Crect x='4' y='983' width='2552' height='119'/%3E%3Crect x='0' y='1082' width='2560' height='135'/%3E%3Crect x='1224' y='942' width='932' height='91'/%3E%3Crect x='88' y='1085' width='1155' height='107'/%3E%3C/g%3E%3Cg fill='black'%3E%3Crect x='4' y='983' width='2552' height='119'/%3E%3Crect x='0' y='1082' width='2560' height='135'/%3E%3Crect x='1224' y='942' width='932' height='91'/%3E%3Crect x='88' y='1085' width='1155' height='107'/%3E%3C/g%3E%3C/mask%3E%3Crect width='2560' height='1440' fill='white' mask='url%28%23m%29'/%3E%3C/svg%3E\")";
// ronda 31: ¿es un teléfono de verdad? (lado corto de la pantalla física < 600 px CSS y sin ratón). Ordenadores y portátiles táctiles, no.
function noEsTelefono(){ var sw=Math.min(screen.width||0,screen.height||0); return window.matchMedia('(hover: hover) and (pointer: fine)').matches||sw>=600; }
// ronda 31: en escritorio los carteles que caen sobre el paseo de los elfos («Diversión en la nieve», «Medidor de espíritu») tapaban la cabeza
// y la cara de los elfos al pasar. Esos carteles pasan a ir por detrás de los elfos; el resto, igual. Los elfos siguen pasando por detrás de casas y objetos.
function cartelesTrasElfos(){
  var els=[].slice.call(sitiosEl.querySelectorAll('.rotulo')), cam=$('#aldea-camino'), tz=document.getElementById('aldea-frente-trozos');
  var si=modo==='e'&&!!tz;
  cam.style.zIndex=si?'2':''; if(tz)tz.style.zIndex=si?'3':''; vidaEl.style.zIndex=si?'3':'';
  if(!si){els.forEach(function(e){e.style.zIndex='';}); return;}
  var r=mapa.getBoundingClientRect(), w=r.width, h=r.height, cams=CAMINA.ed, trz=TROZOS_FRENTE;
  els.forEach(function(e){
    var b=e.getBoundingClientRect(), x0=(b.left-r.left)/w*100, x1=(b.right-r.left)/w*100, y0=(b.top-r.top)/h*100, y1=(b.bottom-r.top)/h*100;
    var pisa=cams.some(function(c){var hw=c.h*h/w*(165/293)/2; return x1>c.x0-hw&&x0<c.x1+hw&&y1>c.y-c.h-1.5&&y0<c.y;});
    var tapa=trz.some(function(t){return x1>t[0]&&x0<t[0]+t[2]&&y1>t[1]&&y0<t[1]+t[3];});
    e.style.zIndex=(pisa&&!tapa)?'1':'4';
  });
}
function frenteCabezas(si){ var v=si?MASCARA_CABEZAS:''; frente.style.webkitMaskImage=v; frente.style.maskImage=v; frente.style.webkitMaskSize=si?'100% 100%':''; frente.style.maskSize=si?'100% 100%':''; frente.style.webkitMaskRepeat=si?'no-repeat':''; frente.style.maskRepeat=si?'no-repeat':''; }
function construir(m){
  var tm=torreMovil(), clave=m+(tm?'-tm':''); if(modo===clave)return; modo=clave;
  img.src=m==='m'?'assets/aldea-mapa-movil.webp':(tm?'assets/aldea-torre-movil.webp':'assets/aldea-escritorio.webp');
  var T=SITIOS[5], tc=(tm&&m==='e')?T.movil:null;
  sitiosEl.innerHTML=''; vidaEl.innerHTML='';
  SITIOS.forEach(function(s){
    var c=(s.id==='torre'&&tc)?tc:((m==='e'&&!tm&&s.ed)?s.ed:s[m]);   // ronda 32: carteles propios de escritorio fuera del paseo
    var z=document.createElement('div'); z.className='zona'; z.setAttribute('data-zona',s.id);
    z.style.left=c.z[0]+'%'; z.style.top=c.z[1]+'%'; z.style.width=c.z[2]+'%'; z.style.height=c.z[3]+'%';
    z.addEventListener('click',function(){abrir(s.id);});
    z.addEventListener('pointerenter',function(){b.classList.add('activo');}); z.addEventListener('pointerleave',function(){b.classList.remove('activo');});
    sitiosEl.appendChild(z);
    var b=document.createElement('button'); b.type='button'; b.className='rotulo cartel'; b.setAttribute('data-juego',s.id);
    b.style.left=c.s[0]+'%'; b.style.top=c.s[1]+'%';
    b.innerHTML='<span class="rotulo-icono cartel-medalla" aria-hidden="true"></span><span class="cartel-tabla"><span class="rotulo-texto cartel-nombre"></span></span><span class="cartel-poste" aria-hidden="true"></span>';
    b.querySelector('.rotulo-icono').textContent=s.icono; b.querySelector('.rotulo-texto').textContent=s.nombre;
    if(s.id==='torre'&&S.Torre){var sub=document.createElement('span'); sub.className='rotulo-sub'; sub.textContent=S.Torre.textoRotulo(); b.querySelector('.rotulo-texto').appendChild(sub); b.classList.add('rotulo-torre');}
    b.setAttribute('aria-label','Entrar en '+s.nombre);
    b.addEventListener('click',function(){abrir(s.id);});
    sitiosEl.appendChild(b);
  });
  var v=VIDA[m];
  fondoTorreEl.innerHTML=''; frente.src=m==='m'?'assets/aldea-frente-movil.webp':(tm?'assets/aldea-frente-torre-movil.webp':'assets/aldea-frente-escritorio.webp?v=r35');   // ronda 27: delante de los elfos que caminan
  frenteTrozos(m==='e'&&!tm);
  frenteCabezas(m==='e'&&tm&&noEsTelefono());   // ronda 31: no depende del ratón (portátiles táctiles); en un teléfono de verdad no se aplica
  var co=tc?null:SITIOS[5].colina[m]; if(co){var col=document.createElement('div'); col.className='colina'; col.innerHTML='<img src="assets/colina.webp" alt="" draggable="false">'; col.style.left=co.x+'%'; col.style.top=(co.b-co.h)+'%'; col.style.width=co.w+'%'; col.style.height=co.h+'%'; fondoTorreEl.appendChild(col);}
  var tw=tc?tc.sprite:SITIOS[5].sprite[m]; var tor=document.createElement('div'); tor.className='torre-casa'; tor.style.left=tw.x+'%'; tor.style.top=(tw.y-tw.h)+'%'; tor.style.height=tw.h+'%';
  tor.innerHTML='<img src="assets/torre.webp" alt="" draggable="false"><span class="torre-luz"></span><span class="torre-onda"></span><span class="torre-onda torre-onda2"></span>'; fondoTorreEl.appendChild(tor);
  if(m==='m'){var pie=document.createElement('div'); pie.className='torre-pie'; pie.style.left=tw.x+'%'; pie.style.top=(tw.y-1.1)+'%'; pie.style.width='11%'; pie.style.height='1.6%'; fondoTorreEl.appendChild(pie);}
  v.humo.forEach(function(p,k){var h=document.createElement('div'); h.className='humo'; h.style.left=p[0]+'%'; h.style.top=p[1]+'%';
    for(var i=0;i<4;i++){var q=document.createElement('span'); q.style.animationDelay=(-(i*1.6)-k*0.7)+'s'; h.appendChild(q);} vidaEl.appendChild(h);});
  v.brillos.forEach(function(p,k){var t=document.createElement('span'); t.className='brillo'; t.style.left=p[0]+'%'; t.style.top=p[1]+'%'; t.style.animationDelay=(-(k*0.37)%2.4)+'s'; t.style.animationDuration=(1.8+(k%5)*0.35)+'s'; vidaEl.appendChild(t);});
  construirCaminantes(m,(m==='e'&&!tm)?'ed':m);   // ronda 32: escritorio con sus propios recorridos
  construirTermo(m);
}
function construirTermo(m){
  var s=SITIOS[6], t=s.termo[m]; var d=document.createElement('div'); d.className='termo'; d.style.left=t.x+'%'; d.style.top=(t.b-t.h)+'%'; d.style.height=t.h+'%';
  var h='<span class="termo-brillo"></span>';
  for(var i=0;i<5;i++)h+='<span class="termo-chispa" style="top:'+(58+Math.random()*28).toFixed(0)+'%;margin-left:'+((Math.random()-.5)*60).toFixed(0)+'%;animation-delay:'+(-i*.65).toFixed(2)+'s"></span>';
  d.innerHTML='<img src="assets/termometro.webp" alt="" draggable="false">'+h; fondoTorreEl.appendChild(d);
}
function ajustaRotuloTorre(){
  // en ventanas bajas la cabecera llega más abajo: el rótulo de la torre se baja lo justo para no pisar el texto
  var lb=document.querySelector('.rotulo[data-juego="torre"]'), ds=document.querySelector('.aldea-textos .deseo'); if(!lb||!ds)return;
  lb.style.marginTop='0px'; if(S.movil())return;
  var r=mapa.getBoundingClientRect(), y=(torreMovil()?SITIOS[5].movil:SITIOS[5].e).s[1], top=r.top+y/100*r.height-lb.offsetHeight/2, bajo=ds.getBoundingClientRect().bottom+6;
  if(top<bajo)lb.style.marginTop=Math.round(bajo-top)+'px';
}
function mgMarco(){return MARCO==='ninguno'?0:(window.innerWidth<=760?11:16);}
function colocaMarco(l,t,w,h){
  var el=$('#marco'); if(!el)return;
  el.style.left=Math.round(l)+'px'; el.style.top=Math.round(t)+'px'; el.style.width=Math.round(w)+'px'; el.style.height=Math.round(h)+'px';
  if(MARCO==='luces')luces();
  colocaPista(l,t,w,h);
}
function colocaPista(l,t,w,h){
  // la pista «Toca una casita…» va en el bosque bajo el marco; si no cabe, sobre el borde inferior de la aldea
  var p=$('#pista-aldea'); if(!p)return; var mg=mgMarco(), H=window.innerHeight, ph=p.offsetHeight||32;
  var bajo=t+h+mg+(MARCO==='luces'?10:0), libre=H-bajo;
  p.style.bottom='auto'; p.style.transform='translate(-50%,-50%)';
  if(libre>=ph+8) p.style.top=Math.round(bajo+libre/2)+'px';
  else p.style.top=Math.round(t+h-mg-ph/2-6)+'px';
}
/* Vertical: la aldea es un panorama completo que se recorre con el dedo (sin recortar las casas). Apaisado o escritorio: la ilustración cubre la ventana. */
var panEl=null, PISTA_PAN='<span aria-hidden="true">👈</span> Desliza para recorrer la aldea <span aria-hidden="true">👉</span>', PISTA_TOCA='<span aria-hidden="true">✨</span> Toca una casita para jugar con los elfos';
function preparaPan(pan,w,W){
  var pista=$('#pista-aldea'); if(!panEl)return;
  if(!panEl._ok){panEl._ok=true; panEl._fr=.38;
    panEl.addEventListener('scroll',function(){
      if(!panEl.classList.contains('activa'))return; var mx=Math.max(1,panEl.scrollWidth-panEl.clientWidth); panEl._fr=panEl.scrollLeft/mx;
      if(panEl._swiped||performance.now()<panEl._quieto)return;
      if(Math.abs(panEl.scrollLeft-panEl._ini)>28){panEl._swiped=true; if(pista){pista.classList.remove('pan-hint'); pista.innerHTML=PISTA_TOCA;}}
    },{passive:true});
  }
  panEl.classList.toggle('activa',pan);
  if(pan){
    if(panEl._w!==w){ panEl._w=w; panEl._quieto=performance.now()+400; panEl.scrollLeft=Math.round(panEl._fr*Math.max(0,w-W)); panEl._ini=panEl.scrollLeft; }
    if(pista){ if(panEl._swiped){pista.classList.remove('pan-hint'); pista.innerHTML=PISTA_TOCA;} else {pista.classList.add('pan-hint'); pista.innerHTML=PISTA_PAN;} }
  } else {
    panEl._w=0; panEl.scrollLeft=0; if(pista){pista.classList.remove('pan-hint'); pista.innerHTML=PISTA_TOCA;}
  }
}
function colocar(){
  // móvil vertical (ronda 26): mapa de la aldea entero en una sola pantalla, sin deslizar; apaisado y escritorio como siempre
  var vmapa=S.movil(), pan=false, m=vmapa?'m':'e'; construir(m);
  var W=window.innerWidth,H=window.innerHeight, iw=IW[m], ih=IH[m], w, h, l, t;
  document.body.classList.toggle('aldea-pan',false); document.body.classList.toggle('aldea-vmapa',vmapa);
  if(vmapa){
    w=W; h=Math.round(w*ih/iw); if(h>H){h=H; w=Math.round(h*iw/ih);}
    l=Math.round((W-w)/2); t=H-h;
  } else {
    // pantalla completa: la ilustración cubre toda la ventana (como el claro del bosque)
    var sc=Math.max(W/iw,H/ih); w=iw*sc; h=ih*sc; l=(W-w)/2; t=-(h-H)*(H<=500?.42:.5);
  }
  mapa.style.width=w+'px'; mapa.style.height=h+'px';
  mapa.style.left=l+'px'; mapa.style.top=t+'px';
  mapa.style.setProperty('--u',(w/100)+'px');
  var mk=$('#marco'); if(mk)mk.style.display='none';
  var p=$('#pista-aldea'); if(p){p.style.bottom=''; p.style.top=''; p.style.transform='';}
  preparaPan(pan,w,W);
  colocarCaminantes();
  ajustaRotuloTorre();
  separaRotulos();
  cartelesTrasElfos();
}
function separaRotulos(){
  // separa los carteles para que ninguno se pise con otro, con la cabecera ni con la pista
  var els=[].slice.call(sitiosEl.querySelectorAll('.rotulo')); if(!els.length)return;
  els.forEach(function(e){e.style.marginLeft='0px'; e.style.marginTop=e.getAttribute('data-juego')==='torre'?(e.style.marginTop||'0px'):'0px';});
  var base=els.map(function(e){return parseFloat(e.style.marginTop)||0;});
  var cabR=cab.getBoundingClientRect(), pista=$('#pista-aldea'), pieR=(pista&&pista.offsetHeight)?pista.getBoundingClientRect():null;
  var gap=6, mr=mapa.getBoundingClientRect(), pan=S.movil(), LIM0=pan?mr.left+4:4, LIM1=pan?mr.right-4:window.innerWidth-4;
  for(var it=0;it<14;it++){
    var rs=els.map(function(e){return e.getBoundingClientRect();}), movido=false;
    for(var i=0;i<els.length;i++){
      if(rs[i].top<cabR.bottom+4){els[i].style.marginTop=((parseFloat(els[i].style.marginTop)||0)+cabR.bottom+4-rs[i].top)+'px'; movido=true;}
      if(pieR&&rs[i].bottom>pieR.top-6){els[i].style.marginTop=((parseFloat(els[i].style.marginTop)||0)-(rs[i].bottom-pieR.top+6))+'px'; movido=true;}
      if(rs[i].left<LIM0){els[i].style.marginLeft=((parseFloat(els[i].style.marginLeft)||0)+LIM0-rs[i].left)+'px'; movido=true;}
      if(rs[i].right>LIM1){els[i].style.marginLeft=((parseFloat(els[i].style.marginLeft)||0)-(rs[i].right-LIM1))+'px'; movido=true;}
    }
    rs=els.map(function(e){return e.getBoundingClientRect();});
    for(i=0;i<els.length;i++)for(var j=i+1;j<els.length;j++){
      var a=rs[i],b=rs[j];
      var ox=Math.min(a.right,b.right)-Math.max(a.left,b.left)+gap, oy=Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)+gap;
      if(ox<=gap-2||oy<=gap-2)continue;
      movido=true;
      if(oy<ox){ // separar en vertical
        var dir=(a.top+a.height/2)<=(b.top+b.height/2)?-1:1, d=oy/2;
        els[i].style.marginTop=((parseFloat(els[i].style.marginTop)||0)+dir*d)+'px'; els[j].style.marginTop=((parseFloat(els[j].style.marginTop)||0)-dir*d)+'px';
      } else {
        var dx=(a.left+a.width/2)<=(b.left+b.width/2)?-1:1, dd=ox/2;
        els[i].style.marginLeft=((parseFloat(els[i].style.marginLeft)||0)+dx*dd)+'px'; els[j].style.marginLeft=((parseFloat(els[j].style.marginLeft)||0)-dx*dd)+'px';
      }
      rs=els.map(function(e){return e.getBoundingClientRect();});
    }
    if(!movido)break;
  }
}
function mostrar(){if(!mapa)return; colocar(); setTimeout(colocar,60);}
function construirMarco(){
  var el=$('#marco'); if(!el)return; var tipo=MARCO; el.className='marco'; el.innerHTML='';
  document.body.setAttribute('data-marco',tipo);
  if(tipo==='ninguno'){document.documentElement.style.setProperty('--mg','0px'); return;}
  var nieve='<div class="nieve-marco"></div><i class="monton izq"></i><i class="monton der"></i>';
  if(tipo==='luces'){el.classList.add('luces'); el.innerHTML=nieve+'<svg class="luces-svg" aria-hidden="true"></svg>'; luces(); return;}
  el.innerHTML='<i class="barra t"></i><i class="barra b"></i><i class="barra l"></i><i class="barra r"></i><i class="cor a"></i><i class="cor b"></i><i class="cor c"></i><i class="cor d"></i>'+nieve;
}
function luces(){
  var el=$('#marco'); var svg=el&&el.querySelector('.luces-svg'); if(!svg)return;
  var fr=el.getBoundingClientRect(), W=fr.width, H=fr.height, mov=window.innerWidth<=760, m=mov?20:24, sag=mov?10:11, paso=mov?84:128;
  var cols=['#ff4a4a','#ffd23f','#52e08a','#4aa8ff','#ff7ad9','#ffa13a'];
  var cab='',cab2='',bom='',halos='',n=0;
  function swag(x0,y0,x1,y1,cx,cy){
    var d='M'+x0+','+y0+' Q'+cx+','+cy+' '+x1+','+y1; cab+='<path d="'+d+'"/>';
    var nb=Math.max(2,Math.round(Math.hypot(x1-x0,y1-y0)/(mov?30:40)));
    for(var i=1;i<=nb;i++){var t=i/(nb+1), u=1-t, px=u*u*x0+2*u*t*cx+t*t*x1, py=u*u*y0+2*u*t*cy+t*t*y1, col=cols[n%cols.length], f=n%3;
      bom+='<g><circle class="bombilla-halo f'+f+'" cx="'+px.toFixed(1)+'" cy="'+(py+(mov?6:8)).toFixed(1)+'" r="'+(mov?10:14)+'" fill="url(#h'+(n%cols.length)+')"/><ellipse cx="'+px.toFixed(1)+'" cy="'+(py+(mov?5:7)).toFixed(1)+'" rx="'+(mov?3:4.2)+'" ry="'+(mov?4.2:6)+'" fill="'+col+'" stroke="rgba(255,255,255,.7)" stroke-width=".8"/><rect x="'+(px-2).toFixed(1)+'" y="'+(py-1).toFixed(1)+'" width="4" height="'+(mov?3:4)+'" fill="#2a2a2a"/></g>'; n++;}
  }
  m=-m; sag=-sag;   // guirnalda por fuera del borde de la aldea
  var nx=Math.max(3,Math.round((W-2*m)/paso)), ny=Math.max(3,Math.round((H-2*m)/paso)), sx=(W-2*m)/nx, sy=(H-2*m)/ny, i;
  for(i=0;i<nx;i++){swag(m+i*sx,m,m+(i+1)*sx,m,m+(i+.5)*sx,m+2*sag); swag(m+i*sx,H-m,m+(i+1)*sx,H-m,m+(i+.5)*sx,H-m-2*sag);}
  for(i=0;i<ny;i++){swag(m,m+i*sy,m,m+(i+1)*sy,m+2*sag,m+(i+.5)*sy); swag(W-m,m+i*sy,W-m,m+(i+1)*sy,W-m-2*sag,m+(i+.5)*sy);}
  var defs='<defs>'+cols.map(function(c,k){return '<radialGradient id="h'+k+'"><stop offset="0" stop-color="'+c+'" stop-opacity=".95"/><stop offset=".45" stop-color="'+c+'" stop-opacity=".45"/><stop offset="1" stop-color="'+c+'" stop-opacity="0"/></radialGradient>';}).join('')+'</defs>';
  svg.setAttribute('viewBox','0 0 '+W+' '+H);
  svg.innerHTML=defs+'<g fill="none" stroke="#0f4a26" stroke-width="'+(mov?6:9)+'" stroke-linecap="round" style="filter:drop-shadow(0 2px 2px rgba(0,0,20,.5))">'+cab+'</g><g fill="none" stroke="#3aa05a" stroke-width="'+(mov?2.4:3.4)+'" stroke-dasharray="1.5 5" stroke-linecap="round">'+cab+'</g>'+bom;
}
function init(){
  panEl=$('#aldea-pan'); mapa=$('#mapa'); img=$('#aldea-img'); sitiosEl=$('#aldea-sitios'); vidaEl=$('#aldea-vida'); fondoTorreEl=$('#aldea-fondo-torre'); frente=$('#aldea-frente'); cab=$('.aldea-cabecera'); fondo=$('.aldea-fondo');
  construirMarco(); colocar(); empiezaCaminantes(); window.addEventListener('resize',function(){colocar();});
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(colocar);
}
S.Aldea={mostrar:mostrar,colocar:colocar,SITIOS:SITIOS};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
