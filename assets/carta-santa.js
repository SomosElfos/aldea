/* Somos Elfos · «Escribe tu carta a Santa» · pantalla, animación, carta, impresión y descarga (sin dependencias).
   Lo que escribe el niño no sale nunca de su pantalla: ni servidor, ni inteligencia artificial, ni contador. */
(function(){
'use strict';
var S=window.Somos, T=window.CartaSantaTexto; if(!S||!T)return;
var $=function(s,r){return (r||document).querySelector(s);};
var reducido=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function svgUrl(s){return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(s);}

/* ---------- Adornos vectoriales (los mismos para la pantalla, la impresión y la imagen descargable) ---------- */
var HOJA='M0,0 C12,-10 22,-4 30,-15 C36,-5 46,-9 54,-19 C58,-8 68,-8 78,-15 C80,-5 90,-3 100,0 C90,3 80,5 78,15 C68,8 58,8 54,19 C46,9 36,5 30,15 C22,4 12,10 0,0 Z';
function hoja(tr){return '<g transform="'+tr+'"><path d="'+HOJA+'" fill="url(#h)" stroke="#0e4220" stroke-width="1.2"/><path d="M4,0 Q50,-2 96,0" stroke="rgba(255,255,255,.4)" stroke-width="1.6" fill="none"/></g>';}
function baya(x,y,r){return '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="url(#b)" stroke="#5e0810" stroke-width=".8"/><circle cx="'+(x-r*.35)+'" cy="'+(y-r*.35)+'" r="'+(r*.28)+'" fill="#fff" opacity=".75"/>';}
var DEFS='<defs><linearGradient id="h" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3a9d55"/><stop offset="1" stop-color="#135a2b"/></linearGradient><radialGradient id="b" cx=".35" cy=".35" r=".75"><stop offset="0" stop-color="#ff7b7b"/><stop offset=".5" stop-color="#d01f2e"/><stop offset="1" stop-color="#7d0b14"/></radialGradient><linearGradient id="o" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f3cf78"/><stop offset=".5" stop-color="#b9862f"/><stop offset="1" stop-color="#e7b85a"/></linearGradient></defs>';
var COPO='<path d="M0-10V10M-8.66-5L8.66 5M-8.66 5L8.66-5M0-6l-3-3M0-6l3-3M0 6l-3 3M0 6l3 3M-5.2-3l-4.1 0.8M-5.2-3l-1-4M5.2 3l4.1-0.8M5.2 3l1 4M5.2-3l4.1-.8M5.2-3l1-4M-5.2 3l-4.1.8M-5.2 3l-1 4" stroke="#8fb0d4" stroke-width="1.3" stroke-linecap="round" fill="none"/>';
var ESQUINA=svgUrl('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">'+DEFS+
 '<path d="M20 150 C20 80 44 40 80 28 C110 18 130 20 158 20" fill="none" stroke="url(#o)" stroke-width="3" stroke-linecap="round"/>'+
 '<path d="M158 20 c12 0 16 9 9 13 c-6 3 -10 -2 -7 -6" fill="none" stroke="url(#o)" stroke-width="2.4" stroke-linecap="round"/>'+
 '<path d="M20 150 c0 12 9 16 13 9 c3 -6 -2 -10 -6 -7" fill="none" stroke="url(#o)" stroke-width="2.4" stroke-linecap="round"/>'+
 '<path d="M30 112 C34 76 54 52 92 40" fill="none" stroke="url(#o)" stroke-width="1.3" opacity=".8"/>'+
 hoja('translate(40 40) rotate(-8) scale(.95)')+hoja('translate(40 40) rotate(98) scale(.95)')+hoja('translate(40 40) rotate(45) scale(1.05)')+
 baya(40,40,10)+baya(57,33,9)+baya(33,57,9)+
 '<g transform="translate(118 72) scale(.9)">'+COPO+'</g><g transform="translate(74 122) scale(.65)">'+COPO+'</g>'+
 '<path d="M150 46 l3 7 7 3 -7 3 -3 7 -3 -7 -7 -3 7 -3z" fill="url(#o)"/><path d="M46 150 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2z" fill="url(#o)"/></svg>');
var DIVISOR=svgUrl('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 40">'+DEFS+
 '<path d="M10 20 H140 M220 20 H350" stroke="url(#o)" stroke-width="1.6"/><path d="M30 24 H130 M230 24 H330" stroke="url(#o)" stroke-width=".8" opacity=".7"/>'+
 '<path d="M140 20 l5 -4 5 4 -5 4z M210 20 l5 -4 5 4 -5 4z" fill="url(#o)"/><circle cx="6" cy="20" r="2.5" fill="url(#o)"/><circle cx="354" cy="20" r="2.5" fill="url(#o)"/>'+
 hoja('translate(178 22) rotate(200) scale(.36)')+hoja('translate(182 22) rotate(-20) scale(.36)')+
 '<path d="M180 4 l4.2 9.2 10 1 -7.6 6.6 2.3 9.8 -8.9 -5.2 -8.9 5.2 2.3 -9.8 -7.6 -6.6 10 -1z" fill="url(#o)" stroke="#8a5d17" stroke-width=".6"/>'+baya(172,27,3.6)+baya(188,27,3.6)+'</svg>');
var LACRE=(function(){var p='',n=72; for(var i=0;i<=n;i++){var a=i/n*Math.PI*2, r=54+3.2*Math.sin(a*9)+1.8*Math.sin(a*23+1); p+=(i?'L':'M')+(60+r*Math.cos(a)).toFixed(2)+' '+(60+r*Math.sin(a)).toFixed(2);}
 return svgUrl('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><defs><radialGradient id="l" cx=".38" cy=".34" r=".8"><stop offset="0" stop-color="#e5414c"/><stop offset=".55" stop-color="#a5121f"/><stop offset="1" stop-color="#5e0710"/></radialGradient></defs>'+
 '<path d="'+p+'Z" fill="url(#l)"/><circle cx="60" cy="60" r="40" fill="none" stroke="#5e0710" stroke-width="3" opacity=".55"/><circle cx="60" cy="60" r="37" fill="none" stroke="#f3a3a0" stroke-width="1.2" opacity=".45"/>'+
 '<g fill="#f6b8a8" opacity=".5">'+[0,1,2,3,4,5,6,7,8,9,10,11].map(function(k){var a=k/12*Math.PI*2;return '<circle cx="'+(60+45.5*Math.cos(a)).toFixed(1)+'" cy="'+(60+45.5*Math.sin(a)).toFixed(1)+'" r="1.6"/>';}).join('')+'</g>'+
 '<ellipse cx="44" cy="38" rx="16" ry="9" fill="#fff" opacity=".16" transform="rotate(-30 44 38)"/></svg>');})();
var ACEBO=svgUrl('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 140 90">'+DEFS+hoja('translate(70 50) rotate(190) scale(.68)')+hoja('translate(70 50) rotate(-12) scale(.68)')+baya(66,52,8)+baya(79,49,7.5)+baya(72,62,7.5)+'</svg>');
var FLORITURA=svgUrl('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 46"><path d="M8 30 C60 4 112 44 160 22 S246 4 292 24" fill="none" stroke="#7d1020" stroke-width="2.2" stroke-linecap="round"/><path d="M62 37 C122 46 200 42 250 31" fill="none" stroke="#7d1020" stroke-width="1.2" stroke-linecap="round" opacity=".75"/><path d="M286 20 c7 -2 9 5 4 7 c-4 1 -5 -3 -3 -4" fill="none" stroke="#7d1020" stroke-width="1.6"/></svg>');
var COPO1=svgUrl('<svg xmlns="http://www.w3.org/2000/svg" viewBox="-12 -12 24 24">'+COPO+'</svg>');
var COPOS_POS=[[9,22,22],[90,19,18],[6,48,16],[94,44,22],[8,76,18],[92,72,16],[30,93,14],[70,94,16],[50,12,12]];
function copos(){return COPOS_POS.map(function(c){return '<svg x="'+c[0]+'%" y="'+c[1]+'%" width="'+c[2]+'" height="'+c[2]+'" viewBox="-12 -12 24 24" overflow="visible">'+COPO+'</svg>';}).join('');}

/* ---------- La carta (HTML) ---------- */
/* Papá Noel de la pantalla de cierre (ya está en la aldea): se recorta a su cara y su barba, sin archivos nuevos */
var SANTA_IMG='assets/salida-papa-noel-poster.jpg', SANTA_REC=[120,0,960,1080];
function htmlCarta(r){
  var cuerpo=r.parrafos.map(function(p,ip){var h=esc(p); (r.ecos||[]).forEach(function(e){var ee=esc(e); var i=h.indexOf(ee); if(i>=0)h=h.slice(0,i)+'<em class="cs-eco">'+ee+'</em>'+h.slice(i+ee.length);}); var cl=[]; if(/^[A-Za-zÁÉÍÓÚÑáéíóúñ]/.test(p))cl.push('capital'); if((r.destacados||[]).indexOf(ip)>=0)cl.push('cs-cuida'); return '<p'+(cl.length?' class="'+cl.join(' ')+'"':'')+'>'+h+'</p>';}).join('');
  return '<div class="cs-hoja">'+
   '<i class="cs-baston" aria-hidden="true"></i><i class="cs-oro" aria-hidden="true"></i>'+
   '<svg class="cs-copos" aria-hidden="true">'+copos()+'</svg>'+
   ['tl','tr','bl','br'].map(function(k){return '<img class="cs-esq '+k+'" src="'+ESQUINA+'" alt="" aria-hidden="true">';}).join('')+
   '<header class="cs-membrete"><div class="cs-santa"><img src="'+SANTA_IMG+'" alt="Papá Noel"></div><div><div class="cs-mem-sup">Taller de los elfos</div><div class="cs-mem-polo">Polo Norte</div><div class="cs-mem-inf">Oficina de cartas de Papá Noel</div></div></header>'+
   '<img class="cs-divisor" src="'+DIVISOR+'" alt="" aria-hidden="true">'+
   '<p class="cs-fecha">'+esc(r.fecha)+'</p>'+
   '<p class="cs-saludo">'+esc(r.saludo)+'</p>'+
   '<div class="cs-cuerpo">'+cuerpo+'</div>'+
   '<div class="cs-pie"><div class="cs-lacre" aria-hidden="true"><img class="cs-acebo-lacre" src="'+ACEBO+'" alt=""><img src="'+LACRE+'" alt=""><span>PN</span></div>'+
   '<div class="cs-firma-bloque"><p class="cs-desp">'+esc(r.despedida)+'</p><p class="cs-firma">'+esc(r.firma)+'</p><img class="cs-floritura" src="'+FLORITURA+'" alt=""><p class="cs-firma-sub">Santa Claus · Polo Norte</p></div></div>'+
   '<p class="cs-pd">'+esc(r.pd)+'</p>'+
   '<img class="cs-logo-pie" src="assets/logo.webp" alt="Somos Elfos">'+
  '</div>';
}

/* ---------- La Oficina de cartas: la misma escena de siempre (correos.webp) con dos sitios para tocar ----------
   El buzón abre «Escribe tu carta a Santa» y el escritorio de la derecha (pluma, tintero y tapete rojo) abre el juego de parejas de siempre.
   En el suelo del centro, bajo la ventana, hay dos sacos grandes de cartas, un árbol de Navidad y dos sacos de regalos (capas transparentes con sombra: correos-v4-*.webp). Los carteles de cada sitio también se pueden tocar, igual que el dibujo.
   En pantallas estrechas la escena se puede desplazar de lado con el dedo, y hay botones de flecha que llevan de un sitio al otro.
   Coordenadas en píxeles de la imagen original (2560 x 1440). */
var IMG_W=2560, IMG_H=1440;
var ZONA_VISIBLE={x0:110,x1:1010,y0:300,y1:1370};   // pantallas estrechas: vista inicial con el buzón, igual que antes
var ZONA_DERECHA={x0:1620,x1:2500};                  // pantallas estrechas: vista del escritorio
var SITIOS=[
  {id:'carta', x:180,y:450,w:455,h:840, et:'Escribe tu carta a Santa', sub:'y él te responderá', ico:'✉️', pos:'arriba', aria:'Buzón de Papá Noel. Escribe tu carta a Santa y él te responderá'},
  {id:'juego', x:1680,y:745,w:545,h:525, et:'Juego de parejas', sub:'ordena los sobres', ico:'💌', pos:'arriba', aria:'Escritorio de Papá Noel. Juego de parejas de sobres'}
];
var SACOS_EXTRA=[   // v7: arbol mas alto en la esquina del fondo a la derecha, junto al escritorio, con sacos de regalos a su alrededor (algunos reflejados y con otro tono). Pixeles de la imagen original
  {src:'assets/correos-v4-arbol.webp',x:1384,y:484,w:522,h:643,luces:true},
  {src:'assets/correos-v4-l2.webp',x:803,y:709,w:394,h:361},
  {src:'assets/correos-v4-r2.webp',x:1321,y:856,w:229,h:232,espejo:true,tono:'hue-rotate(-10deg) saturate(1.00) brightness(1.04)'},
  {src:'assets/correos-v4-l2.webp',x:1112,y:813,w:348,h:311,espejo:true,tono:'hue-rotate(8deg) saturate(0.95) brightness(1.06)'}, // v9: un saco de cartas algo mayor en el hueco del suelo, entre el saco remendado y el de regalos verde (capa reutilizada, reflejada y con otro tono)
  {src:'assets/correos-v4-l4.webp',x:903,y:777,w:384,h:366},
  {src:'assets/correos-v4-r1.webp',x:1392,y:845,w:276,h:286,tono:'hue-rotate(0deg) saturate(1.00) brightness(0.95)'},
  {src:'assets/correos-v4-r2.webp',x:1609,y:913,w:183,h:186},
  {src:'assets/correos-v4-r1.webp',x:1537,y:948,w:226,h:235,espejo:true,tono:'hue-rotate(6deg) saturate(1.05) brightness(1.06)'}
];
var LUCES_ARBOL=[[49.3,27.1,'b',0.00,2.20],[45.7,30.6,'o',0.37,2.73],[53.3,33.0,'b',0.74,3.26],[43.1,37.1,'d',1.11,3.79],[53.4,38.5,'o',1.48,4.32],[47.4,41.1,'b',1.85,2.45],[40.5,43.4,'v',2.22,2.98],[58.2,42.7,'b',2.59,3.51],[42.5,47.1,'o',2.96,4.04],[50.6,48.3,'b',0.23,4.57],[59.5,49.0,'d',0.60,2.70],[37.6,52.0,'b',0.97,3.23],[47.4,52.7,'o',1.34,3.76],[64.1,53.9,'b',1.71,4.29],[43.1,57.2,'b',2.08,2.42],[54.3,56.7,'v',2.45,2.95],[33.9,59.7,'o',2.82,3.48],[39.7,62.1,'b',0.09,4.01],[50.3,60.7,'d',0.46,4.54],[60.3,60.2,'b',0.83,2.67],[67.5,63.0,'o',1.20,3.20],[35.9,66.0,'b',1.57,3.73],[44.8,67.2,'o',1.94,4.26],[47.4,68.8,'b',2.31,2.39],[57.2,66.7,'b',2.68,2.92],[64.9,68.8,'v',3.05,3.45],[31.9,70.5,'d',0.32,3.98],[41.7,71.9,'b',0.69,4.51],[53.4,72.6,'o',1.06,2.64],[61.8,71.6,'b',1.43,3.17],[70.4,70.0,'b',1.80,3.70]];   // lucecitas del arbol: x e y en % de la capa del arbol, color, retraso y duracion del parpadeo
var jugarOriginal=S.jugar, oficina=null, pan=null;
function aplicaPan(){ if(!oficina||!pan)return; var l=$('.cs-of-lienzo',oficina); l.style.transform='translate('+(pan.base+pan.x)+'px,'+pan.oy+'px)';
  var der=pan.x<pan.min/2; oficina.classList.toggle('cs-viendo-derecha',der); oficina.classList.toggle('cs-viendo-izquierda',!der); }
function limita(x){ return Math.max(pan.min,Math.min(0,x)); }
function mueveA(destino,animar){ if(!pan)return; var l=$('.cs-of-lienzo',oficina); l.classList.toggle('cs-anima',!!animar&&!reducido); pan.x=limita(destino); aplicaPan(); if(animar)setTimeout(function(){l.classList.remove('cs-anima');},520); }
function colocaOficina(){
  if(!oficina)return; var W=window.innerWidth, H=window.innerHeight, Z=ZONA_VISIBLE, barra=70, m=16;
  var sc=Math.max(W/IMG_W,H/IMG_H), zw=(Z.x1-Z.x0)*sc, zh=(Z.y1-Z.y0)*sc, ox, oy;
  if(zw+2*m<=W&&zh+barra<=H){ oficina.classList.remove('cs-encajada','cs-pan');
    ox=W/2-IMG_W*sc/2; oy=H/2-IMG_H*sc/2;
    ox=Math.min(Math.max(ox,W-m-Z.x1*sc),m-Z.x0*sc); ox=Math.min(0,Math.max(W-IMG_W*sc,ox));
    oy=Math.min(Math.max(oy,H-m-Z.y1*sc),barra-Z.y0*sc); oy=Math.min(0,Math.max(H-IMG_H*sc,oy));
    pan=null;
  } else {
    oficina.classList.add('cs-encajada','cs-pan'); sc=Math.min((W-2*m)/(Z.x1-Z.x0),(H-barra-m)/(Z.y1-Z.y0)); ox=W/2-(Z.x0+Z.x1)/2*sc; oy=barra+(H-barra)/2-(Z.y0+Z.y1)/2*sc;
    var base=Math.min(0,ox), der=Math.min(0,Math.max(W-IMG_W*sc,W/2-(ZONA_DERECHA.x0+ZONA_DERECHA.x1)/2*sc));
    var antes=pan?pan.x/(pan.min||1):0;
    pan={base:base,oy:oy,x:0,min:Math.min(0,der-base),sc:sc};
    pan.x=limita(antes*pan.min);
  }
  var l=$('.cs-of-lienzo',oficina); l.style.width=IMG_W*sc+'px'; l.style.height=IMG_H*sc+'px';
  if(pan)aplicaPan(); else { l.style.transform='translate('+ox+'px,'+oy+'px)'; oficina.classList.remove('cs-viendo-derecha','cs-viendo-izquierda'); }
  oficina.style.setProperty('--sc',sc);
}
function arrastreOficina(d){
  var act=null, movido=false;
  d.addEventListener('pointerdown',function(e){ if(!pan||e.button>0)return; act={id:e.pointerId,x0:e.clientX,y0:e.clientY,px:pan.x,t0:performance.now(),vx:0,lx:e.clientX,lt:performance.now()}; movido=false; });
  d.addEventListener('pointermove',function(e){ if(!act||e.pointerId!==act.id||!pan)return; var dx=e.clientX-act.x0, dy=e.clientY-act.y0;
    if(!movido&&Math.abs(dx)>7&&Math.abs(dx)>Math.abs(dy)*0.8){ movido=true; try{d.setPointerCapture(e.pointerId);}catch(x){} d.classList.add('cs-arrastrando'); }
    if(movido){ var t=performance.now(); act.vx=(e.clientX-act.lx)/Math.max(1,t-act.lt); act.lx=e.clientX; act.lt=t; pan.x=limita(act.px+dx); aplicaPan(); if(e.cancelable)e.preventDefault(); } });
  function fin(e){ if(!act||e.pointerId!==act.id)return; d.classList.remove('cs-arrastrando');
    if(movido&&pan){ var destino=pan.x+act.vx*180; mueveA(destino<pan.min/2?pan.min:0,true); }
    act=null; }
  d.addEventListener('pointerup',fin); d.addEventListener('pointercancel',fin);
  d.addEventListener('click',function(e){ if(movido){ e.stopPropagation(); e.preventDefault(); movido=false; } },true);
  d.addEventListener('focusin',function(e){ if(!pan)return; var h=e.target.closest&&e.target.closest('.cs-hot'); if(!h)return; mueveA(h.classList.contains('cs-hot-juego')?pan.min:0,true); });
}
function cerrarOficina(volverFoco){ if(!oficina)return; oficina.remove(); oficina=null; document.body.classList.remove('cs-en-oficina'); document.removeEventListener('keydown',teclaOficina,true); window.removeEventListener('resize',colocaOficina);
  if(volverFoco){var b=$('[data-juego="cartas"]'); if(b)b.focus({preventScroll:true});} }
function teclaOficina(e){ if(e.key==='Escape'){e.stopPropagation(); cerrarOficina(true);} }
function pc(v,t){return (v/t*100).toFixed(3)+'%';}
function abrirOficina(){
  if(oficina)return;
  var d=document.createElement('div'); d.className='cs-oficina cs-retoque'; d.setAttribute('role','dialog'); d.setAttribute('aria-modal','true'); d.setAttribute('aria-labelledby','cs-of-t');
  var chispas='';
  for(var i=0;i<9;i++){ chispas+='<i style="left:'+(10+Math.random()*80).toFixed(1)+'%;top:'+(8+Math.random()*80).toFixed(1)+'%;animation-delay:'+(Math.random()*3).toFixed(2)+'s"></i>'; }
  d.innerHTML='<div class="cs-of-fondo" aria-hidden="true"></div>'+
   '<div class="cs-of-lienzo"><img class="cs-of-img" src="assets/correos.webp" alt="Oficina de cartas de Papá Noel, con el buzón rojo, sacos llenos de cartas y estanterías con sobres" draggable="false">'+
   SACOS_EXTRA.map(function(s){ var pos='left:'+pc(s.x,IMG_W)+';top:'+pc(s.y,IMG_H)+';width:'+pc(s.w,IMG_W)+';height:'+pc(s.h,IMG_H); return '<img class="cs-saco-extra" src="'+s.src+'" alt="" aria-hidden="true" draggable="false" style="'+pos+(s.espejo?';transform:scaleX(-1)':'')+(s.tono?';filter:'+s.tono:'')+'">'+(s.luces?'<span class="cs-luces" aria-hidden="true" style="'+pos+'">'+LUCES_ARBOL.map(function(l){return '<i class="cs-lz-'+l[2]+'" style="left:'+l[0]+'%;top:'+l[1]+'%;animation-delay:-'+l[3]+'s;animation-duration:'+l[4]+'s"></i>';}).join('')+'</span>':''); }).join('')+
   '<div class="cs-of-luz" aria-hidden="true"></div>'+
   SITIOS.map(function(s){ return '<button type="button" class="cs-hot cs-hot-'+s.id+'" data-op="'+s.id+'" aria-label="'+esc(s.aria)+'" style="left:'+pc(s.x,IMG_W)+';top:'+pc(s.y,IMG_H)+';width:'+pc(s.w,IMG_W)+';height:'+pc(s.h,IMG_H)+'">'+
     '<span class="cs-aura" aria-hidden="true"></span>'+(s.id==='carta'?'<span class="cs-brillos" aria-hidden="true">'+chispas+'</span>':'')+
     '<span class="cs-etiqueta cs-et-'+s.pos+'"><span class="cs-et-ico" aria-hidden="true">'+s.ico+'</span><span class="cs-et-txt"><b>'+esc(s.et)+'</b><small>'+esc(s.sub)+'</small></span></span></button>'; }).join('')+
   '</div>'+
   '<header class="cs-of-barra"><h2 id="cs-of-t">Oficina de cartas de Papá Noel</h2></header>'+
   '<button type="button" class="accion cs-of-volver"><span class="ac-ico" aria-hidden="true">←</span><span class="ac-txt">Volver a la aldea</span></button>'+
   '<button type="button" class="cs-pan-btn cs-pan-der" aria-label="Ver el escritorio, juego de parejas"><span>💌 Juego de parejas</span><b aria-hidden="true">›</b></button>'+
   '<button type="button" class="cs-pan-btn cs-pan-izq" aria-label="Ver el buzón, escribe tu carta a Santa"><b aria-hidden="true">‹</b><span>✉️ Escribe tu carta</span></button>'+
   '<p class="cs-of-pista"><span aria-hidden="true">✨</span> <span class="cs-pista-fija">Toca el buzón para escribir tu carta a Santa</span><span class="cs-pista-pan">Desliza para ver el escritorio</span></p>';
  d.addEventListener('click',function(e){
    if(e.target.closest('.cs-of-volver')){cerrarOficina(true);return;}
    if(e.target.closest('.cs-pan-der')){if(pan)mueveA(pan.min,true);return;}
    if(e.target.closest('.cs-pan-izq')){if(pan)mueveA(0,true);return;}
    var op=e.target.closest('[data-op]'); if(!op)return;
    S.Sonido.campanita(); cerrarOficina(false);
    if(op.getAttribute('data-op')==='juego')jugarOriginal('cartas'); else jugarOriginal('carta-santa');
  });
  document.body.appendChild(d); oficina=d; document.body.classList.add('cs-en-oficina');
  document.addEventListener('keydown',teclaOficina,true); window.addEventListener('resize',colocaOficina); arrastreOficina(d); colocaOficina();
  var f=$('.cs-hot-carta',d); if(f)f.focus({preventScroll:true});
}
S.jugar=function(n){ if(n==='cartas'&&!document.body.classList.contains('en-juego')){abrirOficina();return;} jugarOriginal(n); };

/* ---------- Pantalla para escribir ---------- */
var st=null;
function iniciar(ctx){
  var tit=$('#juego-titulo'); if(tit)tit.textContent='Escribe tu carta a Santa';
  S.Sonido.pista('cartas');
  st={ctx:ctx,timers:[],datos:{nombre:'',edad:'',genero:'',pais:'ES',texto:''},vv:null};
  if(window.CartaSantaChat)pintaEleccion(); else pintaFormulario();
}
function titulo(t){ var tit=$('#juego-titulo'); if(tit)tit.textContent=t; }
/* v11 · elegir entre escribir la carta o chatear con Papá Noel */
function pintaEleccion(){
  limpiaTimers(); var c=st.ctx.cuerpo; c.innerHTML=''; titulo('Escribe o chatea con Papá Noel');
  var libre=window.CartaSantaChat.disponible();
  var z=document.createElement('div'); z.className='cs-zona';
  z.innerHTML='<div class="cs-eleccion"><h2 class="cs-el-tit">¿Qué te apetece hacer?</h2><p class="cs-el-sub">Papá Noel lee todas las cartas y, a ratitos, también se conecta al chat mágico.</p>'+
   '<div class="cs-el-cards">'+
   '<button type="button" class="cs-el-card cs-el-carta"><span class="cs-el-ico cs-el-ico-elfos"><img src="assets/elfo.webp" alt=""><img src="assets/elfa.webp" alt=""></span><b>Escribir mi carta</b><span class="cs-el-txt">Escribe tu carta y Papá Noel te contestará con otra que podrás guardar o imprimir.</span><span class="cs-el-boton">✍️ Escribir</span></button>'+
   '<button type="button" class="cs-el-card cs-el-chat" aria-label="'+(libre?'Papá Noel está en línea. Chatea con él un ratito':'Papá Noel está ocupado. Vuelve mañana')+'"><span class="cs-el-ico cs-el-ico-chat"><svg class="cs-el-icono" viewBox="0 0 96 96" aria-hidden="true" focusable="false"><defs><radialGradient id="csIcoG" cx="38%" cy="32%" r="75%"><stop offset="0" stop-color="#d9404a"/><stop offset="1" stop-color="#7d1620"/></radialGradient></defs><circle cx="48" cy="48" r="43" fill="url(#csIcoG)" stroke="#e3b04b" stroke-width="5"/><circle cx="48" cy="48" r="37" fill="none" stroke="#f7e3a8" stroke-width="1.2" opacity=".55"/><path d="M27 35h40a8 8 0 0 1 8 8v17a8 8 0 0 1-8 8H44l-13 10v-10h-4a8 8 0 0 1-8-8V43a8 8 0 0 1 8-8z" fill="#fffaf0" stroke="#e3b04b" stroke-width="2.2" stroke-linejoin="round"/><circle cx="36" cy="51.5" r="3.6" fill="#a3202c"/><circle cx="47" cy="51.5" r="3.6" fill="#a3202c"/><circle cx="58" cy="51.5" r="3.6" fill="#a3202c"/><path d="M57 36c2-9 9-16 20-17-2 5-1 11 1 17z" fill="#c8202e" stroke="#7d1620" stroke-width="1"/><rect x="54" y="33" width="27" height="6.5" rx="3.2" fill="#fff" stroke="#e3b04b" stroke-width="1"/><circle cx="77.5" cy="18.5" r="4.2" fill="#fff" stroke="#e3b04b" stroke-width="1"/><path d="M21 20l1.6 3.6 3.6 1.6-3.6 1.6L21 30.4l-1.6-3.6-3.6-1.6 3.6-1.6z" fill="#ffd36b"/></svg></span><b class="cs-el-linea"><i class="cs-el-dot'+(libre?'':' cs-ocupado')+'"></i>'+(libre?'Papá Noel está en línea':'Papá Noel está ocupado')+'</b><span class="cs-el-txt">'+(libre?'Tiene un ratito para charlar contigo, como en un chat de verdad.':'Hoy ya ha charlado contigo. ¡Vuelve mañana!')+'</span><span class="cs-el-boton">'+(libre?'Chatea con él un ratito':'Vuelve mañana')+'</span></button>'+
   '</div></div>';
  c.appendChild(z);
  $('.cs-el-carta',z).addEventListener('click',function(){ S.Sonido.campanita(); titulo('Escribe tu carta a Santa'); pintaFormulario(); });
  $('.cs-el-chat',z).addEventListener('click',function(){ S.Sonido.campanita(); abreChat(); });
}
function abreChat(){
  limpiaTimers(); titulo('Chatea con Papá Noel');
  S.contar('chat-santa','Chat con Papá Noel');
  st.chat=window.CartaSantaChat.abrir(st.ctx.cuerpo,{santa:SANTA_IMG,sonido:function(){ try{S.Sonido.tum();}catch(e){} },alCerrar:function(){ window.CartaSantaChat.parar(); st.chat=null; S.Sonido.campanita(); pintaEleccion(); },alCarta:function(){ window.CartaSantaChat.parar(); st.chat=null; S.Sonido.campanita(); titulo('Escribe tu carta a Santa'); pintaFormulario(); },alFin:function(){ S.contar('fin-chat-santa','Fin: Chat con Papá Noel'); }});
}
function limpiaTimers(){ if(!st)return; st.timers.forEach(clearTimeout); st.timers=[]; }
function despues(ms,fn){ var id=setTimeout(function(){ if(st)fn(); },ms); st.timers.push(id); }
function pintaFormulario(){
  limpiaTimers(); var c=st.ctx.cuerpo; c.innerHTML=''; var dd=st.datos;
  var z=document.createElement('div'); z.className='cs-zona';
  z.innerHTML='<button type="button" class="cs-carta-cerrar" aria-label="Cerrar carta" title="Cerrar carta"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg></button>'+'<form class="cs-papel" autocomplete="off" novalidate>'+
   '<img class="cs-elfo-asoma cs-elfa-asoma" src="assets/elfa.webp" alt=""><img class="cs-elfo-asoma" src="assets/elfo.webp" alt="">'+
   '<p class="cs-encabezado">Querido Papá Noel,</p>'+
   '<div class="cs-fila"><label class="cs-campo cs-nombre"><span>Me llamo</span><input id="cs-nombre" name="nombre" maxlength="30" autocomplete="off" autocapitalize="words" spellcheck="false" placeholder="tu nombre" enterkeyhint="next"></label>'+
   '<label class="cs-campo cs-edad"><span>y tengo</span><input id="cs-edad" name="edad" inputmode="numeric" pattern="[0-9]*" maxlength="2" autocomplete="off" placeholder="?" enterkeyhint="next"><span>años</span></label></div>'+
   '<div class="cs-genero" role="group" aria-label="Para que Papá Noel te escriba bien"><span>Papá Noel te escribirá como a</span><button type="button" data-g="o" aria-pressed="false">un niño</button><button type="button" data-g="a" aria-pressed="false">una niña</button><button type="button" data-g="n" aria-pressed="false">prefiero no responder</button></div>'+
   '<label class="cs-campo cs-pais"><span>¿Desde qué país me escribes?</span><select id="cs-pais" name="pais" aria-label="País desde el que escribes">'+(T.gruposPaises||[{g:'',l:T.paises}]).map(function(G){ var o=G.l.map(function(x){return '<option value="'+x.c+'">'+x.n+'</option>';}).join(''); return G.g?'<optgroup label="'+G.g+'">'+o+'</optgroup>':o; }).join('')+'</select></label>'+
   '<label for="cs-texto" class="cs-pregunta">¿Qué le quieres pedir o contar a Santa?</label>'+
   '<textarea id="cs-texto" class="cs-texto" name="texto" maxlength="2000" placeholder="Escribe aquí tu carta…" enterkeyhint="enter"></textarea><span class="cs-cuenta" aria-hidden="true"></span>'+
   '<p class="cs-privado">🔒 Tu carta es secreta y solo la leerá Papá Noel. No se guarda ni se envía a ningún otro sitio.</p>'+
   '<button type="submit" class="boton roja cs-enviar">✉️ Enviar mi carta a Papá Noel</button><p class="cs-aviso" aria-live="polite"></p></form>';
  c.appendChild(z); st.zona=z;
  var f=$('form',z), n=$('#cs-nombre',z), e=$('#cs-edad',z), t=$('#cs-texto',z), cuenta=$('.cs-cuenta',z), pa=$('#cs-pais',z);
  n.value=dd.nombre; e.value=dd.edad; t.value=dd.texto; pa.value=dd.pais||'ES'; pa.addEventListener('change',function(){dd.pais=pa.value;});
  [].forEach.call(z.querySelectorAll('.cs-genero button'),function(b){ if(b.getAttribute('data-g')===dd.genero)b.setAttribute('aria-pressed','true');
    b.addEventListener('click',function(){ var on=b.getAttribute('aria-pressed')!=='true'; [].forEach.call(z.querySelectorAll('.cs-genero button'),function(x){x.setAttribute('aria-pressed','false');}); b.setAttribute('aria-pressed',on?'true':'false'); dd.genero=on?b.getAttribute('data-g'):''; S.Sonido.moneda(); }); });
  e.addEventListener('input',function(){e.value=e.value.replace(/[^0-9]/g,'').slice(0,2);});
  function cuentaTxt(){var q=2000-t.value.length; cuenta.textContent=q<200?q+' letras más':'';}
  t.addEventListener('input',cuentaTxt); cuentaTxt();
  n.addEventListener('keydown',function(ev){if(ev.key==='Enter'){ev.preventDefault();e.focus();}});
  e.addEventListener('keydown',function(ev){if(ev.key==='Enter'){ev.preventDefault();t.focus();}});
  /* que el teclado del móvil no tape lo que se escribe */
  z.addEventListener('focusin',function(ev){ var el=ev.target; if(!/INPUT|TEXTAREA/.test(el.tagName))return; setTimeout(function(){ try{el.scrollIntoView({block:el.tagName==='TEXTAREA'?'start':'center',behavior:'smooth'});}catch(x){el.scrollIntoView();} },320); });
  ajustaTeclado();
  var xc=$('.cs-carta-cerrar',z); if(xc)xc.addEventListener('click',function(){ dd.nombre=n.value; dd.edad=e.value; dd.texto=t.value; dd.pais=pa.value; S.Sonido.campanita(); pintaEleccion(); });
  f.addEventListener('submit',function(ev){ ev.preventDefault();
    dd.nombre=n.value; dd.edad=e.value; dd.texto=t.value; dd.pais=pa.value;
    if(!dd.texto.trim()){ $('.cs-aviso',z).textContent='¡Ups! ¡Por los cascabeles de Rodolfo! No has escrito nada en la carta.'; t.focus(); return; }
    if(document.activeElement)document.activeElement.blur();
    enviar();
  });
}
function ajustaTeclado(){
  var vv=window.visualViewport; if(!vv||st.vv)return;
  var fn=function(){ if(!st||!st.zona)return; var tapado=Math.max(0,window.innerHeight-vv.height-vv.offsetTop); st.zona.style.paddingBottom=tapado>60?(tapado+30)+'px':''; };
  vv.addEventListener('resize',fn); vv.addEventListener('scroll',fn); st.vv=fn;
}

/* ---------- Envío: el sobre vuela al Polo Norte y vuelve con la respuesta ---------- */
function chispas(cont,x,y,n){ for(var i=0;i<n;i++){ var s=document.createElement('i'); s.className='cs-chispa'; var a=Math.random()*6.283, d=50+Math.random()*120; s.style.left=x+'px'; s.style.top=y+'px'; s.style.setProperty('--dx',Math.cos(a)*d+'px'); s.style.setProperty('--dy',Math.sin(a)*d+'px'); s.style.animationDelay=(Math.random()*.25)+'s'; cont.appendChild(s); setTimeout(function(x){return function(){x.remove();};}(s),1600);} }
function sobreHTML(santa){ return '<div class="cs-sobre'+(santa?' santa':'')+'"><div class="s-fondo"></div><div class="s-carta"></div><div class="s-frente"></div><div class="s-solapa"></div><div class="s-sello"><img src="'+LACRE+'" alt=""><span>'+(santa?'PN':'♥')+'</span></div></div>'; }
function enviar(){
  var r=T.generar({nombre:st.datos.nombre,edad:st.datos.edad,genero:st.datos.genero,pais:st.datos.pais,texto:st.datos.texto});
  st.res=r;
  if(reducido){ muestraCarta(false); return; }
  var c=st.ctx.cuerpo; c.innerHTML='';
  var esc1=document.createElement('div'); esc1.className='cs-escena'; esc1.innerHTML='<p class="cs-estado">¡Tu carta está lista!</p>'+sobreHTML(false)+'<button type="button" class="cs-saltar">Saltar ⏭</button>';
  c.appendChild(esc1);
  $('.cs-saltar',esc1).addEventListener('click',function(){ muestraCarta(false); });
  S.Sonido.campanita();
  despues(900,function(){ $('.cs-estado',esc1).textContent='¡Volando hacia el Polo Norte!'; esc1.classList.add('vuela'); S.Sonido.silbido(); var b=$('.cs-sobre',esc1).getBoundingClientRect(), cr=esc1.getBoundingClientRect(); chispas(esc1,b.left-cr.left+b.width/2,b.top-cr.top+b.height/2,18); });
  despues(2350,function(){ var s=$('.cs-sobre',esc1); s.outerHTML='<div class="cs-pluma" aria-hidden="true">🪶</div>'; esc1.classList.remove('vuela'); $('.cs-estado',esc1).textContent='Papá Noel está leyendo tu carta…'; });
  despues(4300,function(){ $('.cs-estado',esc1).textContent='…y te está escribiendo la respuesta'; });
  despues(5900,function(){ var p=$('.cs-pluma',esc1); if(p)p.outerHTML=sobreHTML(true); $('.cs-estado',esc1).textContent='¡Ha llegado carta del Polo Norte!'; esc1.classList.add('llega'); S.Sonido.tum(); });
  despues(7200,function(){ var s=$('.cs-sobre',esc1); var b=s.getBoundingClientRect(), cr=esc1.getBoundingClientRect(); chispas(esc1,b.left-cr.left+b.width/2,b.top-cr.top+b.height*.6,22); s.classList.add('abierto'); S.Sonido.campanita(); });
  despues(7950,function(){ $('.cs-sobre',esc1).classList.add('saca'); });
  despues(8900,function(){ muestraCarta(true); });
}
function muestraCarta(animar){
  if(!st)return; limpiaTimers(); if(!st.res)st.res=T.generar(st.datos);
  var c=st.ctx.cuerpo; c.innerHTML='';
  var z=document.createElement('div'); z.className='cs-zona cs-resp';
  z.innerHTML='<button type="button" class="cs-carta-cerrar" aria-label="Cerrar carta" title="Cerrar carta"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg></button>'+'<article class="cs-carta'+(animar?' revela':'')+'" id="cs-carta" aria-label="Carta de Papá Noel">'+htmlCarta(st.res)+'</article>'+
   '<div class="cs-botones"><button type="button" class="boton verde cs-imprimir">🖨️ Imprimir carta</button><button type="button" class="boton azul cs-descargar">⬇️ Descargar imagen</button><button type="button" class="boton suave cs-otra">✍️ Escribir otra carta</button></div>'+
   '<p class="cs-nota">La carta se imprime en una hoja A4 a todo color. También puedes descargarla como imagen.</p>';
  c.appendChild(z); st.zona=z; z.scrollTop=0;
  var xl=$('.cs-carta-cerrar',z); if(xl)xl.addEventListener('click',function(){ S.Sonido.campanita(); pintaEleccion(); });
  $('.cs-imprimir',z).addEventListener('click',imprimir);
  $('.cs-descargar',z).addEventListener('click',function(){ descargar(this); });
  $('.cs-otra',z).addEventListener('click',function(){ st.datos.texto=''; st.res=null; pintaFormulario(); });
  if(animar){ S.Sonido.final(); var cr=z.getBoundingClientRect(); setTimeout(function(){ if(st&&st.zona===z)chispas(z,cr.width/2,120,26); },500); }
  S.contar('fin-carta-santa','Fin: Carta a Santa');
}

/* ---------- Impresión: una sola hoja A4, solo la carta ---------- */
function preparaImpresion(){
  if(!st||!st.res)return false;
  var p=document.getElementById('cs-print'); if(p)p.remove();
  p=document.createElement('div'); p.id='cs-print'; p.setAttribute('aria-hidden','true');
  p.innerHTML='<div class="cs-carta">'+htmlCarta(st.res)+'</div>'; document.body.appendChild(p);
  var h=$('.cs-hoja',p), fs=19;
  h.style.setProperty('--fs',fs+'px');
  while(fs>11&&h.scrollHeight>h.clientHeight+1){ fs-=.25; h.style.setProperty('--fs',fs+'px'); }
  document.body.classList.add('cs-imprime');
  return true;
}
function finImpresion(){ document.body.classList.remove('cs-imprime'); }
function imprimir(){
  if(!preparaImpresion())return;
  var imgs=[].slice.call(document.querySelectorAll('#cs-print img')), faltan=imgs.filter(function(i){return !i.complete;});
  var lanza=function(){ setTimeout(function(){ try{window.print();}catch(e){} },120); };
  if(!faltan.length)lanza(); else { var n=faltan.length; faltan.forEach(function(i){ var ok=function(){ if(--n===0)lanza(); }; i.addEventListener('load',ok); i.addEventListener('error',ok); }); }
}
window.addEventListener('beforeprint',function(){ if(st&&st.res&&!document.body.classList.contains('cs-imprime'))preparaImpresion(); });
window.addEventListener('afterprint',finImpresion);

/* ---------- Descargar como imagen (dibujada en el propio navegador) ---------- */
function carga(src){ return new Promise(function(ok){ var i=new Image(); i.onload=function(){ok(i);}; i.onerror=function(){ok(null);}; i.src=src; }); }
function envuelve(cx,txt,ancho,sangria){ var w=txt.split(/\s+/), lineas=[], l=[], lw=0, sp=cx.measureText(' ').width;
  for(var i=0;i<w.length;i++){ var ww=cx.measureText(w[i]).width, lim=ancho-(lineas.length?0:sangria); if(l.length&&lw+sp+ww>lim){lineas.push({p:l,w:lw}); l=[w[i]]; lw=ww;} else {lw+=(l.length?sp:0)+ww; l.push(w[i]);} }
  if(l.length)lineas.push({p:l,w:lw}); return lineas; }
function dibuja(r,imgs){
  var W=1240,H=1754,mm=W/210,cv=document.createElement('canvas'); cv.width=W; cv.height=H; var cx=cv.getContext('2d');
  var g=cx.createRadialGradient(W/2,H*.38,0,W/2,H*.38,H*.75); g.addColorStop(0,'#fffcf3'); g.addColorStop(.5,'#fbf1d8'); g.addColorStop(.85,'#efdcae'); g.addColorStop(1,'#e3c78f'); cx.fillStyle=g; cx.fillRect(0,0,W,H);
  var nz=document.createElement('canvas'); nz.width=nz.height=160; var nx=nz.getContext('2d'), id=nx.createImageData(160,160);
  for(var i=0;i<id.data.length;i+=4){ var v=Math.random(); id.data[i]=115; id.data[i+1]=78; id.data[i+2]=30; id.data[i+3]=v*26; } nx.putImageData(id,0,0); cx.fillStyle=cx.createPattern(nz,'repeat'); cx.fillRect(0,0,W,H);
  /* borde de bastón de caramelo */
  var o=6*mm, b=3.2*mm; cx.save(); cx.beginPath(); cx.rect(o,o,W-2*o,H-2*o); cx.rect(o+b,o+b,W-2*(o+b),H-2*(o+b)); cx.clip('evenodd');
  var cols=['#c41e2d','#fffaf0','#1f7a3e','#fffaf0'], anchos=[13,9,13,9], k=0; for(var x=-H;x<W+H;){ var aw=anchos[k%4]; cx.fillStyle=cols[k%4]; cx.beginPath(); cx.moveTo(x,0); cx.lineTo(x+aw,0); cx.lineTo(x+aw-H,H); cx.lineTo(x-H,H); cx.fill(); x+=aw; k++; }
  cx.restore(); cx.strokeStyle='#c9973f'; cx.lineWidth=2.5; cx.strokeRect(11.5*mm,11.5*mm,W-23*mm,H-23*mm); cx.globalAlpha=.55; cx.lineWidth=1.2; cx.strokeRect(11.5*mm+7,11.5*mm+7,W-23*mm-14,H-23*mm-14); cx.globalAlpha=1;
  /* copos y esquinas */
  if(imgs.copo){ cx.globalAlpha=.5; COPOS_POS.forEach(function(c){ var s=c[2]*1.9; cx.drawImage(imgs.copo,W*c[0]/100,H*c[1]/100,s,s); }); cx.globalAlpha=1; }
  if(imgs.esq){ var e=38*mm, m=2.5*mm; [[1,1,m,m],[-1,1,W-m,m],[1,-1,m,H-m],[-1,-1,W-m,H-m]].forEach(function(q){ cx.save(); cx.translate(q[2],q[3]); cx.scale(q[0],q[1]); cx.drawImage(imgs.esq,0,0,e,e); cx.restore(); }); }
  /* membrete */
  var y=19*mm+6; cx.textAlign='center'; cx.textBaseline='alphabetic';
  if(imgs.santa){ var mx=W/2-392, my=y+72, rx=84, ry=95; cx.save(); cx.shadowColor='rgba(80,40,0,.4)'; cx.shadowBlur=14; cx.shadowOffsetY=5; cx.beginPath(); cx.ellipse(mx,my,rx+8,ry+8,0,0,6.2832); cx.fillStyle='#f7e3a8'; cx.fill(); cx.restore();
    cx.beginPath(); cx.ellipse(mx,my,rx+3,ry+3,0,0,6.2832); cx.fillStyle='#8b1a24'; cx.fill();
    cx.save(); cx.beginPath(); cx.ellipse(mx,my,rx,ry,0,0,6.2832); cx.clip(); cx.drawImage(imgs.santa,SANTA_REC[0],SANTA_REC[1],SANTA_REC[2],SANTA_REC[3],mx-rx,my-ry,2*rx,2*ry); cx.restore();
    cx.beginPath(); cx.ellipse(mx,my,rx,ry,0,0,6.2832); cx.lineWidth=5; cx.strokeStyle='#d9a441'; cx.stroke(); }
  var ew=64, eb=y+142; /* el elfo y la elfa juntos, a la misma altura de pies */
  cx.fillStyle='#1f6b3a'; cx.font='700 16px "CS Cinzel", serif'; try{cx.letterSpacing='5px';}catch(x){} cx.fillText('TALLER DE LOS ELFOS',W/2,y+26); try{cx.letterSpacing='3px';}catch(x){}
  var gg=cx.createLinearGradient(0,y+40,0,y+110); gg.addColorStop(0,'#e9b84f'); gg.addColorStop(.55,'#a8731f'); gg.addColorStop(1,'#d9a441'); cx.fillStyle=gg; cx.font='700 66px "CS Cinzel", serif'; cx.fillText('POLO NORTE',W/2,y+104); try{cx.letterSpacing='0px';}catch(x){}
  cx.fillStyle='#8b1a24'; cx.font='italic 600 27px "CS Cormorant", serif'; cx.fillText('Oficina de cartas de Papá Noel',W/2,y+142);
  if(imgs.div)cx.drawImage(imgs.div,W/2-290,y+176,580,64);
  var top=y+256, izq=21*mm, ancho=W-42*mm, abajo=H-15*mm-90;
  /* bloque de firma y posdata con un tamaño que quepa */
  function medidas(fs){ cx.font='500 '+fs+'px "CS Cormorant", serif'; var lh=fs*1.5, h=fs*.9*1.6+fs*2.05*1.25+6, bloques=[];
    r.parrafos.forEach(function(p,ix){ var ls=envuelve(cx,p,ancho,ix?fs*1.4:0); bloques.push(ls); h+=ls.length*lh+fs*.72; });
    cx.font='italic 600 '+(fs*.92)+'px "CS Cormorant", serif'; var pd=envuelve(cx,r.pd,ancho,0); h+=fs*3.4*1.05+fs*1.6+fs*1.2+40+pd.length*fs*.92*1.45+20;
    return {h:h,bl:bloques,pd:pd,lh:lh}; }
  var fs=30, M=medidas(fs); while(fs>15&&top+M.h>abajo){ fs-=.5; M=medidas(fs); }
  cx.textAlign='right'; cx.fillStyle='#6b4423'; cx.font='italic 600 '+(fs*.9)+'px "CS Cormorant", serif'; y=top+fs*.9; cx.fillText(r.fecha,izq+ancho,y); y+=fs*.7;
  cx.textAlign='left'; cx.fillStyle='#9e1a2b'; cx.font=(fs*2.05)+'px "CS Vibes", cursive'; y+=fs*2.05*1.05; cx.fillText(r.saludo,izq,y); y+=fs*.55;
  cx.fillStyle='#3b2412'; cx.font='500 '+fs+'px "CS Cormorant", serif'; var sp=cx.measureText(' ').width;
  M.bl.forEach(function(ls,ix){ if((r.destacados||[]).indexOf(ix)>=0){ var bt=y+M.lh-fs*1.05, bh=ls.length*M.lh+fs*.3; cx.save(); cx.fillStyle='rgba(247,226,170,.55)'; cx.fillRect(izq-18,bt,ancho+30,bh); cx.fillStyle='#1f6b3a'; cx.fillRect(izq-18,bt,6,bh); cx.restore(); }
    ls.forEach(function(L,j){ y+=M.lh; var x0=izq+(j===0&&ix?fs*1.4:0), lim=ancho-(j===0&&ix?fs*1.4:0), ult=j===ls.length-1, extra=(!ult&&L.p.length>1)?(lim-L.w)/(L.p.length-1):0, xx=x0;
      L.p.forEach(function(w){ cx.fillText(w,xx,y); xx+=cx.measureText(w).width+sp+extra; }); }); y+=fs*.72; });
  /* firma */
  var fx=izq+ancho*.66; y+=fs*.6; cx.textAlign='center'; cx.fillStyle='#3b2412'; cx.font='italic 600 '+(fs*1.02)+'px "CS Cormorant", serif'; cx.fillText(r.despedida,fx,y+fs);
  cx.fillStyle='#7d1020'; cx.font=(fs*3.4)+'px "CS Firma", "CS Vibes", cursive'; cx.fillText(r.firma,fx,y+fs+fs*3.0);
  if(imgs.flor)cx.drawImage(imgs.flor,fx-fs*7,y+fs+fs*3.1,fs*14,fs*14*46/300);
  cx.fillStyle='#1f6b3a'; cx.font='700 '+(fs*.62)+'px "CS Cinzel", serif'; try{cx.letterSpacing='4px';}catch(x){} cx.fillText('SANTA CLAUS · POLO NORTE',fx,y+fs+fs*3.1+fs*14*46/300+fs*1.0); try{cx.letterSpacing='0px';}catch(x){}
  var ls2=fs*4.8, lx=izq+ls2*.75, ly=y+fs*2.6; cx.save(); cx.translate(lx,ly); cx.rotate(-.17); if(imgs.acebo)cx.drawImage(imgs.acebo,-ls2*.85,ls2*.05,ls2*.75,ls2*.75*90/140); if(imgs.lacre)cx.drawImage(imgs.lacre,-ls2/2,-ls2/2,ls2,ls2);
  cx.fillStyle='#f7c98a'; cx.font='700 '+(ls2*.26)+'px "CS Cinzel", serif'; cx.textBaseline='middle'; cx.fillText('PN',0,2); cx.restore(); cx.textBaseline='alphabetic';
  y+=fs+fs*3.1+fs*14*46/300+fs*1.6;
  cx.textAlign='left'; cx.fillStyle='#5d3a1c'; cx.font='italic 600 '+(fs*.92)+'px "CS Cormorant", serif'; M.pd.forEach(function(L){ y+=fs*.92*1.45; cx.fillText(L.p.join(' '),izq,y); });
  if(imgs.logo){ var lw=15*mm; cx.drawImage(imgs.logo,W/2-lw/2,H-14*mm-lw*imgs.logo.height/imgs.logo.width,lw,lw*imgs.logo.height/imgs.logo.width); }
  return cv;
}
function descargar(btn){
  if(!st||!st.res)return; var r=st.res, txt=btn.innerHTML; btn.disabled=true; btn.textContent='Preparando la imagen…';
  var fuentes=['500 30px "CS Cormorant"','italic 600 30px "CS Cormorant"','40px "CS Vibes"','60px "CS Firma"','700 40px "CS Cinzel"'];
  Promise.all([Promise.all(fuentes.map(function(f){return document.fonts?document.fonts.load(f).catch(function(){}):null;})),
    carga(ESQUINA),carga(DIVISOR),carga(LACRE),carga(ACEBO),carga(FLORITURA),carga(COPO1),carga('assets/elfo.webp'),carga(SANTA_IMG),carga('assets/logo.webp'),carga('assets/elfa.webp')]).then(function(a){
    var cv=dibuja(r,{esq:a[1],div:a[2],lacre:a[3],acebo:a[4],flor:a[5],copo:a[6],elfo:a[7],santa:a[8],elfa:a[10],logo:a[9]});
    var nombre='carta-de-papa-noel'+(r.nombre?'-'+T._plano(r.nombre).replace(/[^a-z0-9]+/g,'-'):'')+'.png';
    var fin=function(){btn.disabled=false; btn.innerHTML=txt;};
    var baja=function(url){ var a=document.createElement('a'); a.href=url; a.download=nombre; document.body.appendChild(a); a.click(); setTimeout(function(){a.remove();},500); };
    if(cv.toBlob)cv.toBlob(function(bl){ if(!bl){baja(cv.toDataURL('image/png'));fin();return;} var u=URL.createObjectURL(bl); baja(u); setTimeout(function(){URL.revokeObjectURL(u);},8000); fin(); },'image/png');
    else { baja(cv.toDataURL('image/png')); fin(); }
  }).catch(function(){ btn.disabled=false; btn.innerHTML=txt; });
}

function parar(){ if(!st)return; limpiaTimers(); if(window.CartaSantaChat)window.CartaSantaChat.parar(); if(st.vv&&window.visualViewport){window.visualViewport.removeEventListener('resize',st.vv); window.visualViewport.removeEventListener('scroll',st.vv);} var p=document.getElementById('cs-print'); if(p)p.remove(); finImpresion(); st=null; }
S.Juegos['carta-santa']={titulo:'Carta a Santa',fondo:'assets/correos.webp',iniciar:iniciar,parar:parar};
window.CartaSanta={_preparaImpresion:preparaImpresion,_dibuja:function(){ return st&&st.res?dibuja:null; },_estado:function(){return st;},abrirOficina:abrirOficina,_retoque:function(si){var o=document.querySelector('.cs-oficina'); if(o)o.classList.toggle('cs-retoque',!!si);},_descargarDataURL:function(){
  if(!st||!st.res)return Promise.resolve(null); var r=st.res; var fuentes=['500 30px "CS Cormorant"','italic 600 30px "CS Cormorant"','40px "CS Vibes"','60px "CS Firma"','700 40px "CS Cinzel"'];
  return Promise.all([Promise.all(fuentes.map(function(f){return document.fonts.load(f);})),carga(ESQUINA),carga(DIVISOR),carga(LACRE),carga(ACEBO),carga(FLORITURA),carga(COPO1),carga('assets/elfo.webp'),carga(SANTA_IMG),carga('assets/logo.webp'),carga('assets/elfa.webp')]).then(function(a){
    return dibuja(r,{esq:a[1],div:a[2],lacre:a[3],acebo:a[4],flor:a[5],copo:a[6],elfo:a[7],santa:a[8],elfa:a[10],logo:a[9]}).toDataURL('image/png'); }); }};
})();
