/* Torre de control del Polo Norte · seguimiento de Papá Noel en Nochebuena (mapa sin conexión, sin servicios externos) */
(function(){
'use strict';
var S=window.Somos;
var MAPA=window.SOMOS_MAPA, RUTA=window.SOMOS_RUTA;
var PARAM=new URLSearchParams(location.search).get('torre');
var VER=new URLSearchParams(location.search).get('ver');
var PREVIEW=!!window.SOMOS_PREVIEW||VER==='salida';
var VER_LLEGADA=VER==='llegada';   // ?ver=llegada: vista previa del vídeo de llegada de Papá Noel (final del 25 de diciembre)
var DEMO=PARAM==='demo', FORZAR=PARAM; // ?torre=demo (recorrido acelerado), ?torre=pre (abierta, antes de salir), ?torre=fin (abierta, ya terminado)
var APERTURA=new Date(2026,11,24,0,0,0).getTime();            // 24 de diciembre, hora local de quien visita
var SALIDA=Date.UTC(2026,11,24,10,0,0);                        // medianoche del huso más al este (UTC+14)
var DEMO_MS=230000, DEMO_ESPERA=3500, FIN_DEMO=6000, DEMO_CUENTA=10000, VIDEO_MAX_MIN=5;   // quien entra a partir de las 11:05 ya ve el mapa en directo, sin volver a empezar el vídeo de salida
var MESES=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];

/* ---------- utilidades ---------- */
function fmt(n){n=Math.round(n); var s=String(Math.abs(n)),o=''; while(s.length>3){o='.'+s.slice(-3)+o; s=s.slice(0,-3);} return (n<0?'-':'')+s+o;}
function fmtM(n){return fmt(n/1e6)+' M';}
function liso(x){x=Math.max(0,Math.min(1,x)); return x*x*(3-2*x);}
function abierta(){return true;}
var TIENE_VIDEO=true;   // vídeo de salida assets/salida-papa-noel.mp4 (póster assets/salida-papa-noel-poster.jpg)
function cuenta(ms){
  var m=Math.max(0,Math.floor(ms/60000)), d=Math.floor(m/1440), h=Math.floor(m%1440/60), mi=m%60, p=[];
  if(d)p.push(d+(d===1?' día':' días')); if(d||h)p.push(h+(h===1?' hora':' horas')); p.push(mi+(mi===1?' minuto':' minutos'));
  return p.length>1?p.slice(0,-1).join(', ')+' y '+p[p.length-1]:p[0];
}
S.Torre={dbg:function(){return st;},abierta:abierta,demo:DEMO,textoRotulo:function(){return DEMO?'Demostración · Salida de Papá Noel':(Date.now()>=SALIDA?'¡Sigue a Papá Noel por el mundo!':'Salida de Papá Noel · 24 dic, 11:00h');}};

/* ---------- datos de la ruta ---------- */
var paradas=[], paises={}, mundoTotal=0;
(function(){
  var peso={};
  RUTA.forEach(function(p){ paises[p[0]]=paises[p[0]]||{nombre:p[0],id:p[1],ninos:0,total:0,idxs:[]}; paises[p[0]].ninos+=p[2]; if(p[1])paises[p[0]].id=p[1];
    p[3].forEach(function(c){peso[p[0]]=(peso[p[0]]||0)+(c[3]||1);}); });
  RUTA.forEach(function(p){ p[3].forEach(function(c){
    var g=paises[p[0]].ninos*1e6*(c[3]||1)/peso[p[0]];
    var idxP=paradas.length; paradas.push({pais:p[0],ciudad:c[0],lat:c[1],lon:c[2],X:(c[2]+30)*10,Y:(84-c[1])*10,g:g}); paises[p[0]].total+=g; paises[p[0]].idxs.push(idxP); mundoTotal+=g;
  });});
})();
var N=paradas.length;
// instantes de llegada a cada parada: reales (medianoche solar de cada lugar) y de demostración
var treal=[], tdemo=[];
(function(){
  // hora real: medianoche solar de cada lugar, suavizada para que el orden sea siempre hacia el oeste (regresión isotónica)
  // y mezclada con un reparto uniforme de las paradas, para que ninguna zona pase «de golpe» y haya una parada visible cada pocos minutos
  var REF=paradas[0].lon, sol=paradas.map(function(p){return (REF-p.lon)/15*3600000;});   // primera parada (Kiritimati, UTC+14) a las 11:00
  var bl=[]; sol.forEach(function(v){ bl.push([v,1]); while(bl.length>1&&bl[bl.length-2][0]>bl[bl.length-1][0]){var b=bl.pop(),a=bl.pop(),w=a[1]+b[1]; bl.push([(a[0]*a[1]+b[0]*b[1])/w,w]);} });
  var iso=[]; bl.forEach(function(b){for(var k=0;k<b[1];k++)iso.push(b[0]);});
  var LAM=0.35, A=iso[0], B=iso[N-1];
  for(var q=0;q<N;q++)treal.push(SALIDA+(1-LAM)*iso[q]+LAM*(A+(B-A)*q/(N-1)));
  var minPaso=Math.min(45000,Math.floor(54000000/Math.max(1,N))); for(q=1;q<N;q++){ if(treal[q]<treal[q-1]+minPaso)treal[q]=treal[q-1]+minPaso; }
  (function(){ var t0=treal[0],t1=treal[N-1],gs=[],sg=0; for(var j=1;j<N;j++){var g=Math.min(7500,treal[j]-treal[j-1]); gs.push(g); sg+=g;} var k=(t1-t0)/Math.max(1,sg),ac=t0; treal[0]=ac; for(var j=1;j<N;j++){ac+=gs[j-1]*k; treal[j]=ac;} })();
  // demostración: reparto casi uniforme con algo más de tiempo en los saltos largos
  var d=[0]; for(var i=1;i<N;i++){var a=paradas[i-1],b=paradas[i]; var dist=Math.hypot(a.lon-b.lon,a.lat-b.lat); d.push(1+Math.min(dist,40)*0.012);}
  var cum=[0]; for(i=1;i<N;i++)cum.push(cum[i-1]+d[i]); var k=(DEMO_MS-DEMO_ESPERA-FIN_DEMO)/cum[N-1];
  for(i=0;i<N;i++)tdemo.push(DEMO_ESPERA+cum[i]*k);
})();
// salida desde el Polo Norte: primera «parada» del recorrido, sin regalos; de ahí vuela al primer sitio donde llega la noche (Kiritimati, UTC+14)
var POLO={pais:'Polo Norte',ciudad:'Polo Norte',lat:80,lon:205,X:(205+30)*10,Y:(84-80)*10,g:0,polo:true};
paises['Polo Norte']={nombre:'Polo Norte',id:0,ninos:0,total:0,idxs:[]};
paradas.unshift(POLO); N=paradas.length;
var paisPrimerIdx={}; Object.keys(paises).forEach(function(k){var pk=paises[k]; pk.idxs=pk.idxs.map(function(x){return x+1;}); if(pk.id&&pk.idxs.length){var mn=pk.idxs[0]; if(paisPrimerIdx[pk.id]===undefined||mn<paisPrimerIdx[pk.id])paisPrimerIdx[pk.id]=mn;}});
(function(){ var DR=4*60000, DD=4500;
  treal=[SALIDA].concat(treal.map(function(t){return t+DR;}));
  tdemo=[DEMO_ESPERA].concat(tdemo.map(function(t){return t+DD;})); })();
var tt=DEMO?tdemo:treal;
function activaDemo(){DEMO=true; tt=tdemo; S.Torre.demo=true;}
// regreso a casa: tras la última entrega (Honolulu), el trineo vuelve al Polo Norte
var ULT_ENTREGA=N-1;
(function(){
  var ult=paradas[ULT_ENTREGA], MW=MAPA.w, px=POLO.X;
  while(px-ult.X>MW/2)px-=MW; while(ult.X-px>MW/2)px+=MW;   // la copia del Polo Norte más cercana, para que la línea de regreso no cruce el mundo entero
  paradas.push({pais:'Polo Norte',ciudad:'Polo Norte',lat:POLO.lat,lon:POLO.lon,X:px,Y:POLO.Y,g:0,polo:true,regreso:true});
  N=paradas.length;
  (function(){
    var T_A=Date.UTC(2026,11,25,10,2,0), T_B=Date.UTC(2026,11,25,10,5,30), T_FIN=treal[ULT_ENTREGA];
    if(T_FIN>T_A){
      for(var k=0;k<=ULT_ENTREGA;k++){
        if(treal[k]>T_A) treal[k]=T_A+(treal[k]-T_A)*(T_B-T_A)/(T_FIN-T_A);
      }
    }
  })();
  treal.push(treal[ULT_ENTREGA]+60000);             // vuelo de vuelta acelerado (1 min)
  tdemo.push(tdemo[ULT_ENTREGA]+FIN_DEMO*0.75);     // en la demostración, unos segundos
})();
var FIN_REAL=treal[N-1]+5000;
S.Torre.enDirecto=function(){var c=Date.now(); return c>=SALIDA&&c<FIN_REAL;};

/* ---------- trayectoria suave (Catmull-Rom sobre longitud y latitud continuas) ---------- */
function P(i){i=Math.max(0,Math.min(N-1,i)); return paradas[i];}
function cr(a,b,c,d,t){var t2=t*t,t3=t2*t; return 0.5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t2+(-a+3*b-3*c+d)*t3);}
function pos(i,f){var a=P(i-1),b=P(i),c=P(i+1),d=P(i+2); return {X:cr(a.X,b.X,c.X,d.X,f),Y:cr(a.Y,b.Y,c.Y,d.Y,f)};}
var ESTELA_PASOS=3, RMIN=1e9, RMAX=-1e9; var estela=[]; (function(){for(var i=0;i<N-1;i++){for(var k=0;k<ESTELA_PASOS;k++){var q=pos(i,k/ESTELA_PASOS); q.i=i; estela.push(q);}} var u=P(N-1); estela.push({X:u.X,Y:u.Y,i:N-1}); estela.forEach(function(q){RMIN=Math.min(RMIN,q.X); RMAX=Math.max(RMAX,q.X);});})();

/* ---------- estado según el reloj ---------- */
function reloj(){return DEMO?st.dreloj:(FORZAR==='fin'?FIN_REAL+1:Date.now());}
function fin(){return DEMO?tt[N-1]+FIN_DEMO:FIN_REAL;}
function situa(c){
  if(c<tt[0])return {fase:'pre',i:0,f:0,X:paradas[0].X,Y:paradas[0].Y};
  if(c>=tt[N-1])return {fase:c>=fin()?'fin':'ultima',i:N-1,f:0,X:paradas[N-1].X,Y:paradas[N-1].Y};
  var lo=0,hi=N-1; while(hi-lo>1){var m=(lo+hi)>>1; if(tt[m]<=c)lo=m; else hi=m;}
  var f=(c-tt[lo])/(tt[lo+1]-tt[lo]), q=pos(lo,f); return {fase:'vuelo',i:lo,f:f,X:q.X,Y:q.Y};
}
function ventana(i){var a=i>0?tt[i]-tt[i-1]:1e12,b=i<N-1?tt[i+1]-tt[i]:1e12; return 0.35*Math.min(a,b,DEMO?4000:1800000);}
function repartidos(c,i){var v=ventana(i); return paradas[i].g*liso((c-(tt[i]-v))/(2*v));}

/* ---------- dibujo ---------- */
var st=null;
function regalo(c,x,y,s,col,pop){
  c.save(); c.translate(x,y); c.scale(pop,pop); var w=s;
  c.fillStyle=col[0]; c.strokeStyle='rgba(0,0,0,.45)'; c.lineWidth=1; c.fillRect(-w/2,-w/2,w,w); c.strokeRect(-w/2,-w/2,w,w);
  c.fillStyle=col[1]; c.fillRect(-w*.11,-w/2,w*.22,w); c.fillRect(-w/2,-w*.11,w,w*.22);
  c.beginPath(); c.arc(-w*.16,-w*.58,w*.17,0,6.283); c.arc(w*.16,-w*.58,w*.17,0,6.283); c.fill(); c.restore();
}
var COL=[['#e8192c','#ffe27a'],['#1fa04f','#ffffff'],['#2f7bff','#ffe27a'],['#ffb81c','#e8192c'],['#b13cff','#ffffff']];
var REGALO_SPR=null; function initRegaloSpr(){ if(REGALO_SPR)return REGALO_SPR; REGALO_SPR=COL.map(function(col){ var cv=document.createElement('canvas'); cv.width=cv.height=24; var cx=cv.getContext('2d'); regalo(cx,12,14,12,col,1); return cv; }); return REGALO_SPR; }
var brilloReno=null, brilloOro=null, brilloEstela=null;
function luz(c,x,y,r,col){var g=c.createRadialGradient(x,y,0,x,y,r); g.addColorStop(0,col); g.addColorStop(1,'rgba(255,210,110,0)'); c.fillStyle=g; c.beginPath(); c.arc(x,y,r,0,6.283); c.fill();}
// un reno de perfil mirando a la izquierda, con movimiento de galope
function reno(c,rx,ry,t,fase,rudolph,esc){
  c.save(); c.translate(rx,ry); c.scale(esc,esc);
  var gal=t*11+fase, salto=Math.sin(gal)*1.6;
  c.translate(0,salto);
  var p1=Math.sin(gal), p2=Math.sin(gal+Math.PI), p3=Math.sin(gal+Math.PI*.5), p4=Math.sin(gal-Math.PI*.5);
  // patas (dos pares, desfasados)
  c.strokeStyle='#6b3d1c'; c.lineWidth=2.3;
  c.beginPath();
  c.moveTo(-6,4); c.quadraticCurveTo(-7+p1*5,9,-9+p1*8,14);     // delantera
  c.moveTo(-3,4.5); c.quadraticCurveTo(-3+p3*5,9,-4+p3*8,14.5);
  c.moveTo(7,4); c.quadraticCurveTo(8+p2*5,9,6+p2*8,14);        // trasera
  c.moveTo(10,4.5); c.quadraticCurveTo(11+p4*5,9,10+p4*8,14.5);
  c.stroke();
  c.strokeStyle='#2a160a'; c.lineWidth=1.4;
  [[-9+p1*8,14],[-4+p3*8,14.5],[6+p2*8,14],[10+p4*8,14.5]].forEach(function(q){c.beginPath(); c.moveTo(q[0]-1.3,q[1]); c.lineTo(q[0]+1.3,q[1]); c.stroke();});
  // cola
  c.fillStyle='#f3e3c8'; c.beginPath(); c.ellipse(13.5,-1,2.6,1.8,-.6,0,6.283); c.fill();
  // cuerpo
  var cuerpo=c.createLinearGradient(0,-6,0,7); cuerpo.addColorStop(0,'#c98a4b'); cuerpo.addColorStop(.55,'#a5672f'); cuerpo.addColorStop(1,'#7c4720');
  c.fillStyle=cuerpo; c.beginPath(); c.ellipse(1,0,13,6.2,-.04,0,6.283); c.fill();
  c.fillStyle='rgba(255,236,200,.35)'; c.beginPath(); c.ellipse(-1,-2.6,9,2.2,-.05,0,6.283); c.fill();
  // cuello y cabeza
  c.fillStyle='#a5672f'; c.beginPath(); c.moveTo(-8,-3); c.quadraticCurveTo(-12,-8,-13,-11); c.lineTo(-8,-12); c.quadraticCurveTo(-7,-7,-4,-4); c.closePath(); c.fill();
  c.fillStyle='#b9773b'; c.beginPath(); c.ellipse(-13.5,-12.5,6,4.2,-.35,0,6.283); c.fill();
  c.fillStyle='#8a5226'; c.beginPath(); c.ellipse(-18.5,-13.8,3.2,2.2,-.25,0,6.283); c.fill(); // hocico
  // oreja
  c.fillStyle='#9a5c2c'; c.beginPath(); c.ellipse(-9.5,-16.2,3.2,1.4,-.9,0,6.283); c.fill();
  c.fillStyle='#f1c9a5'; c.beginPath(); c.ellipse(-9.6,-16.2,1.8,.7,-.9,0,6.283); c.fill();
  // ojo
  c.fillStyle='#1d0f06'; c.beginPath(); c.arc(-13.6,-13.6,1.05,0,6.283); c.fill();
  c.fillStyle='#fff'; c.beginPath(); c.arc(-13.9,-14,0.4,0,6.283); c.fill();
  // cornamenta dorada-marfil
  c.strokeStyle='#f0dcae'; c.lineWidth=1.7; c.lineCap='round';
  c.beginPath(); c.moveTo(-11.5,-16); c.quadraticCurveTo(-12,-22,-15,-25); c.moveTo(-12.3,-20.5); c.lineTo(-16.5,-21.5); c.moveTo(-13.5,-23); c.lineTo(-12,-27);
  c.moveTo(-10.5,-16.2); c.quadraticCurveTo(-8,-21,-6.5,-24.5); c.moveTo(-8.6,-20); c.lineTo(-4.5,-21); c.stroke();
  // nariz
  if(rudolph){
    var pulso=.8+.2*Math.sin(t*5);
    luz(c,-20.5,-13.8,11*pulso,'rgba(255,40,40,.85)');
    c.fillStyle='#ff2a2a'; c.beginPath(); c.arc(-20.6,-13.9,2.3,0,6.283); c.fill();
    c.fillStyle='#ffd0d0'; c.beginPath(); c.arc(-21.2,-14.5,0.8,0,6.283); c.fill();
  } else { c.fillStyle='#2a160a'; c.beginPath(); c.arc(-20.8,-14,1.2,0,6.283); c.fill(); }
  c.restore();
}
function trineo(c,x,y,S,dir,t,vacio){
  c.save(); c.translate(x,y); c.scale(dir*S/90,S/90); c.lineJoin='round'; c.lineCap='round';
  // halo dorado suave
  luz(c,-10,0,95,'rgba(255,214,120,.28)');
  var bob=Math.sin(t*3.2)*1.4; c.translate(0,bob);
  // ---- equipo de renos en fila (Rudolph delante) ----
  var renos=[[-118,-7,0,true,.92],[-94,-2,1.3,false,.96],[-70,2,2.6,false,1],[-47,5,3.9,false,1.02]];
  // riendas doradas
  c.strokeStyle='rgba(255,214,110,.95)'; c.lineWidth=1.1;
  c.beginPath(); c.moveTo(-16,4); c.quadraticCurveTo(-60,-2,-116,-12); c.stroke();
  c.beginPath(); c.moveTo(-16,6); c.quadraticCurveTo(-50,6,-92,-6); c.stroke();
  renos.forEach(function(r){ reno(c,r[0],r[1],t,r[2],r[3],r[4]); });
  c.save(); c.scale(-1,1);   // el trineo mira hacia los renos
  // ---- trineo rojo y dorado ----
  // patines
  c.strokeStyle='#f2c14e'; c.lineWidth=3;
  c.beginPath(); c.moveTo(-30,22); c.quadraticCurveTo(-8,24,30,22); c.quadraticCurveTo(46,20,44,8); c.quadraticCurveTo(43,3,38,4); c.stroke();
  c.strokeStyle='#b8860b'; c.lineWidth=1;
  c.beginPath(); c.moveTo(-28,23.2); c.quadraticCurveTo(-8,25,30,23.2); c.stroke();
  c.strokeStyle='#e0a416'; c.lineWidth=2.2;
  c.beginPath(); c.moveTo(-18,21.5); c.lineTo(-18,13); c.moveTo(20,21.5); c.lineTo(20,13); c.moveTo(2,22); c.lineTo(2,13); c.stroke();
  // cuerpo
  var rojo=c.createLinearGradient(0,-8,0,16); rojo.addColorStop(0,'#f0303f'); rojo.addColorStop(.5,'#d4142a'); rojo.addColorStop(1,'#8e0a1a');
  c.fillStyle=rojo; c.beginPath();
  c.moveTo(-22,-6); c.quadraticCurveTo(-26,2,-20,12); c.lineTo(26,13);
  c.quadraticCurveTo(40,12,40,-2); c.quadraticCurveTo(40,-12,32,-14); c.quadraticCurveTo(34,-4,28,-2); c.lineTo(-22,-6); c.closePath(); c.fill();
  c.strokeStyle='#ffd76a'; c.lineWidth=1.6; c.stroke();
  // franja dorada y volutas
  c.strokeStyle='#ffd76a'; c.lineWidth=1.4;
  c.beginPath(); c.moveTo(-20,6); c.quadraticCurveTo(4,8,30,6); c.stroke();
  c.lineWidth=1.1; c.beginPath(); c.moveTo(-8,1); c.quadraticCurveTo(-2,-4,4,1); c.quadraticCurveTo(10,6,16,1); c.stroke();
  c.fillStyle='#ffe9a0'; c.beginPath(); c.arc(4,1,1.6,0,6.283); c.fill();
  // respaldo trasero curvado
  c.strokeStyle='#ffd76a'; c.lineWidth=2.2; c.beginPath(); c.moveTo(32,-14); c.quadraticCurveTo(44,-20,46,-8); c.stroke();
  // ---- Papá Noel ----
  // cuerpo
  var traje=c.createLinearGradient(-6,-10,14,-10); traje.addColorStop(0,'#e8192c'); traje.addColorStop(1,'#b30d20');
  c.fillStyle=traje; c.beginPath(); c.moveTo(-7,-3); c.quadraticCurveTo(-9,-16,3,-18); c.quadraticCurveTo(17,-17,18,-3); c.closePath(); c.fill();
  c.fillStyle='#1b1b1b'; c.fillRect(-6,-7,22,3); // cinturón
  c.fillStyle='#ffd34d'; c.fillRect(2,-7.6,5,4.2);
  // brazo con riendas
  c.strokeStyle='#c8102e'; c.lineWidth=4; c.beginPath(); c.moveTo(-2,-13); c.quadraticCurveTo(-9,-11,-14,-6); c.stroke();
  c.fillStyle='#2a2a2a'; c.beginPath(); c.arc(-14.5,-5.5,2.2,0,6.283); c.fill();
  // cabeza
  c.fillStyle='#f6cfaa'; c.beginPath(); c.arc(4,-24,6,0,6.283); c.fill();
  // barba
  c.fillStyle='#ffffff'; c.beginPath(); c.moveTo(-2,-24); c.quadraticCurveTo(-3,-13,5,-12); c.quadraticCurveTo(12,-13,11,-24); c.quadraticCurveTo(6,-20,-2,-24); c.closePath(); c.fill();
  c.fillStyle='#f6cfaa'; c.beginPath(); c.arc(3.2,-25.2,1.6,0,6.283); c.fill(); // nariz
  c.fillStyle='#2b1a10'; c.beginPath(); c.arc(1.2,-26.5,.8,0,6.283); c.fill(); c.beginPath(); c.arc(6.4,-26.5,.8,0,6.283); c.fill();
  // gorro
  c.fillStyle='#e8192c'; c.beginPath(); c.moveTo(-3,-27); c.quadraticCurveTo(2,-42,15,-33); c.quadraticCurveTo(12,-29,11,-27); c.closePath(); c.fill();
  c.fillStyle='#ffffff'; c.beginPath(); c.arc(15.5,-33.5,2.8,0,6.283); c.fill();
  c.fillRect(-3.6,-29.4,15,3.4);
  c.restore();
  // saco de regalos detrás de Papá Noel (vacío en el viaje de vuelta al Polo Norte)
  if(!vacio){
    c.fillStyle='#1f8a4c'; c.strokeStyle='#0f5a30'; c.lineWidth=1; c.beginPath(); c.moveTo(-32,-4); c.quadraticCurveTo(-34,-19,-25,-21); c.quadraticCurveTo(-16,-19,-17,-4); c.closePath(); c.fill(); c.stroke();
    c.strokeStyle='#ffe27a'; c.lineWidth=1.4; c.beginPath(); c.moveTo(-31,-15); c.quadraticCurveTo(-25,-13,-19,-15); c.stroke();
    regalo(c,-27,-24,7,COL[0],1); regalo(c,-21,-20,5.5,COL[3],1);
  }
  c.restore();
}
function estrellaFija(c,x,y,r,col){c.fillStyle=col; c.beginPath(); for(var i=0;i<8;i++){var a=i*Math.PI/4,rr=i%2?r*.35:r; c.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr);} c.closePath(); c.fill();}

function ajustar(){
  var r=st.cv.getBoundingClientRect(), d=Math.min(window.devicePixelRatio||1,2); st.W=r.width; st.H=r.height; st.cv.width=Math.round(r.width*d); st.cv.height=Math.round(r.height*d); st.c.setTransform(d,0,0,d,0,0);
  st.estrellas=[]; var R=function(k){return (Math.sin(k*12.9898)*43758.5453)%1;}; for(var i=0;i<110;i++){st.estrellas.push({x:Math.abs(R(i+1))*st.W,y:Math.abs(R(i+200))*st.H,r:.6+Math.abs(R(i+400))*1.4,f:Math.abs(R(i+600))*6});}
}
function zoomObjetivo(){var W=st.W,H=st.H; if(st.vista==='todo'||(st.fase==='fin'&&st.vista!=='libre'))return Math.min(W/MAPA.w,H/MAPA.h); var base=W<700?W/430:Math.max(W/860,H/560); return base*(st.zUser||3.4);}
function bucle(now){
  if(!st)return; var dt=Math.min((now-st.last)/1000,.05); st.last=now; st.tt+=dt; if(DEMO)st.dreloj+=dt*1000*st.vel;
  var c=st.c,W=st.W,H=st.H, ck=reloj(), s=situa(ck); st.fase=s.fase;
  if(s.fase==='fin'&&!st.llegadaVista&&ctl&&!ctl.llegadaAbierta){st.llegadaVista=true; ctl.llegadaAbierta=true; botonLlegada(); var ctxL=st.ctx; mostrarLlegada(ctxL,function(){ if(ctl)ctl.llegadaAbierta=false; });}
  if(s.fase==='fin'&&st.llegadaVista)botonLlegada();
  if(s.fase==='vuelo')botonVerSalida();
  if(st.btnSalida){var verSal=s.fase==='vuelo'&&!ctl.salidaDiferido; if(st.btnSalida.style.display!==(verSal?'':'none'))st.btnSalida.style.display=verSal?'':'none';}
  var movil=W<700;
  // cámara
  var libre=(st.vista==='libre'), zo=zoomObjetivo(), todo=(st.vista==='todo'||(s.fase==='fin'&&!libre));
  // El mapa se repite cada MAPA.w: se sigue siempre la copia del trineo más cercana a la cámara (así nunca se cruza el mundo entero ni se pierde el trineo)
  var SXr=s.X, MW=MAPA.w;
  if(st.cam) SXr=s.X+MW*Math.round((st.cam.x-s.X)/MW);
  var cx=libre?(st.cam?st.cam.x:SXr):(todo?1800:SXr), cy=libre?(st.cam?st.cam.y:s.Y):(todo?MAPA.h/2:s.Y);
  if(!st.cam){st.cam={x:cx,y:cy,z:zo};} else {var k=1-Math.pow(0.0015,dt); if(!libre){st.cam.x+=(cx-st.cam.x)*k; st.cam.y+=(cy-st.cam.y)*k;} st.cam.z+=(zo-st.cam.z)*k;}
  var z=st.cam.z, camx=st.cam.x, camy=st.cam.y;
  // red de seguridad: el trineo no puede salirse de la zona segura central cuando la cámara lo sigue
  if(!todo&&!libre){
    var segX=Math.max(40,W*(movil?.22:.2))/z, segY=Math.max(40,H*.2)/z;
    var ddx=SXr-camx; if(ddx>segX)camx=st.cam.x=SXr-segX; else if(ddx<-segX)camx=st.cam.x=SXr+segX;
    var ddy=s.Y-camy; if(ddy>segY)camy=st.cam.y=s.Y-segY; else if(ddy<-segY)camy=st.cam.y=s.Y+segY;
  }
  var maxy=Math.max(0,MAPA.h-H/z)/2, arriba=todo?0:Math.min(140,H*.25/z); camy=MAPA.h/2+Math.max(-maxy-arriba,Math.min(maxy,camy-MAPA.h/2));
  var VLO=camx-W/2/z, VHI=camx+W/2/z;
  function rng(X,pad){return [Math.ceil((VLO-pad-X)/MW),Math.floor((VHI+pad-X)/MW)];}
  var sx=function(X){return (X-camx)*z+W/2;}, sy=function(Y){return (Y-camy)*z+H/2;};
  // mar y estrellas
  var g=c.createLinearGradient(0,0,0,H); g.addColorStop(0,'#071436'); g.addColorStop(1,'#0e2a5c'); c.fillStyle=g; c.fillRect(0,0,W,H);
  st.estrellas.forEach(function(e){c.globalAlpha=.35+.65*Math.abs(Math.sin(st.tt*1.3+e.f)); c.fillStyle='#fff'; c.beginPath(); c.arc(e.x,e.y,e.r,0,6.283); c.fill();}); c.globalAlpha=1;
  // banda de medianoche (zona por la que pasa Papá Noel)
  var bx=sx(SXr), bw=Math.max(40,300*z); var bg=c.createLinearGradient(bx-bw,0,bx+bw,0); bg.addColorStop(0,'rgba(255,210,120,0)'); bg.addColorStop(.5,'rgba(255,210,120,.13)'); bg.addColorStop(1,'rgba(255,210,120,0)'); c.fillStyle=bg; c.fillRect(bx-bw,0,bw*2,H);
  // tierra y países visitados en caché de tesela Retina (nítido a cualquier zoom y 60 fps fluidos)
  var actual=paradas[s.fase==='vuelo'&&s.f>.5?s.i+1:s.i], idAct=paises[actual.pais].id;
  var limPais=(s.fase==='fin'||s.fase==='ultima')?N:(s.fase==='pre'?-1:s.i);
  var nVisC=0;
  if(limPais>=0){
    Object.keys(paisPrimerIdx).forEach(function(id){ if(paisPrimerIdx[id]<=limPais)nVisC++; });
  }
  var visKey=(s.fase==='fin'||s.fase==='ultima')?'FIN':(s.fase==='pre'?'PRE':(nVisC+':'+idAct));
  if(st.visKey!==visKey){
    st.visKey=visKey;
    st.visPath=null;
    if(visKey!=='PRE'){
      var vp=new Path2D(), nV=0;
      Object.keys(paisPrimerIdx).forEach(function(id){
        if(!st.pp[id])return;
        if(visKey!=='FIN'&&String(id)===String(idAct))return;
        if(paisPrimerIdx[id]<=limPais){ vp.addPath(st.pp[id]); nV++; }
      });
      if(nV)st.visPath=vp;
    }
  }
  var dpr=Math.min(window.devicePixelRatio||1,2);
  var TW=Math.ceil(W*1.5), TH=Math.ceil(H*1.5);
  var VTOP=camy-H/2/z, VBOT=camy+H/2/z;
  var needTile=!st.tileBmp||st.tileVisKey!==visKey||st.tileW!==TW||st.tileH!==TH||st.tileDpr!==dpr;
  if(!needTile){
    var tx0=st.tileCx-TW/(2*st.tileZ), tx1=st.tileCx+TW/(2*st.tileZ);
    var ty0=st.tileCy-TH/(2*st.tileZ), ty1=st.tileCy+TH/(2*st.tileZ);
    var zr=z/st.tileZ;
    if(VLO<tx0||VHI>tx1||VTOP<ty0||VBOT>ty1) needTile=true;
    else if(zr>1.32||zr<0.74) needTile=true;
    else if(Math.abs(zr-1)>0.025&&Math.abs(z-zo)/Math.max(0.01,zo)<0.015&&!st.drag) needTile=true;
  }
  if(needTile){
    if(!st.tileBmp){ st.tileBmp=document.createElement('canvas'); st.tileCtx=st.tileBmp.getContext('2d'); }
    var pw=Math.round(TW*dpr), ph=Math.round(TH*dpr);
    if(st.tileBmp.width!==pw||st.tileBmp.height!==ph){ st.tileBmp.width=pw; st.tileBmp.height=ph; }
    st.tileCx=camx; st.tileCy=camy; st.tileZ=z; st.tileVisKey=visKey; st.tileW=TW; st.tileH=TH; st.tileDpr=dpr;
    var mc=st.tileCtx;
    mc.setTransform(1,0,0,1,0,0);
    mc.clearRect(0,0,pw,ph);
    var tm0=Math.floor((camx-TW/(2*z))/MW), tm1=Math.floor((camx+TW/(2*z))/MW);
    var lwBase=Math.max(0.18,0.85/z), lwVis=Math.max(0.2,0.95/z), lwAct=Math.max(0.26,1.25/z);
    for(var tm=tm0;tm<=tm1;tm++){
      mc.setTransform(dpr*z,0,0,dpr*z,dpr*(TW/2+(tm*MW-camx)*z),dpr*(TH/2-camy*z));
      mc.fillStyle='#2b5f52'; mc.fill(st.tierra);
      mc.lineWidth=lwBase; mc.strokeStyle='rgba(205,240,225,.58)'; mc.stroke(st.tierra);
      if(st.visPath){
        mc.fillStyle='rgba(255,218,105,.32)'; mc.fill(st.visPath);
        mc.strokeStyle='rgba(255,236,170,.72)'; mc.lineWidth=lwVis; mc.stroke(st.visPath);
      }
      if(visKey!=='PRE'&&visKey!=='FIN'&&idAct&&st.pp[idAct]){
        mc.fillStyle='rgba(255,224,130,.45)'; mc.fill(st.pp[idAct]);
        mc.strokeStyle='rgba(255,242,185,.95)'; mc.lineWidth=lwAct; mc.stroke(st.pp[idAct]);
      }
    }
  }
  var twWorld=TW/st.tileZ, thWorld=TH/st.tileZ;
  c.drawImage(st.tileBmp, sx(st.tileCx-twWorld/2), sy(st.tileCy-thWorld/2), twWorld*z, thWorld*z);
  // estela (solo tramos visibles en pantalla, sin redibujar 26.000 segmentos ocultos en cada fotograma)
  var fin_i=0; if(s.fase==='vuelo')fin_i=s.i*ESTELA_PASOS+Math.floor(Math.min(.999,s.f)*ESTELA_PASOS)+1; else if(s.fase!=='pre')fin_i=estela.length;
  if(fin_i>1){
    var eYMin=camy-H/2/z-40, eYMax=camy+H/2/z+40;
    var eStep=todo?Math.max(2,Math.floor(fin_i/500)):Math.max(1,Math.floor(fin_i/2500));
    var limE=Math.min(fin_i,estela.length);
    for(var m=Math.ceil((VLO-RMAX)/MW);m<=Math.floor((VHI-RMIN)/MW);m++){
      var oxE=m*MAPA.w, eXMin=VLO-oxE-40, eXMax=VHI-oxE+40;
      c.save(); c.beginPath();
      var prevIn=false, lastX=0, lastY=0, anySeg=false;
      for(var e=0;e<limE;e+=eStep){
        var q=estela[e], inV=(q.X>=eXMin&&q.X<=eXMax&&q.Y>=eYMin&&q.Y<=eYMax);
        if(inV){
          var pxE=sx(q.X+oxE), pyE=sy(q.Y);
          if(!prevIn){
            if(e>0){ var qp=estela[Math.max(0,e-eStep)]; c.moveTo(sx(qp.X+oxE),sy(qp.Y)); c.lineTo(pxE,pyE); }
            else c.moveTo(pxE,pyE);
          } else c.lineTo(pxE,pyE);
          anySeg=true;
        } else if(prevIn){
          c.lineTo(sx(q.X+oxE),sy(q.Y));
        }
        prevIn=inV; lastX=q.X; lastY=q.Y;
      }
      if(s.fase==='vuelo'&&(prevIn||(s.X>=eXMin&&s.X<=eXMax&&s.Y>=eYMin&&s.Y<=eYMax))){
        if(!prevIn) c.moveTo(sx(lastX+oxE),sy(lastY));
        c.lineTo(sx(s.X+oxE),sy(s.Y)); anySeg=true;
      }
      if(anySeg){ c.lineWidth=movil?2:2.5; c.strokeStyle='rgba(255,226,122,.85)'; c.setLineDash([2,6]); c.stroke(); c.setLineDash([]); }
      c.restore();
    }
  }
  // regalos dejados: miles de cajitas sobre tierra firme optimizadas a 60 fps (sin c.clip por fotograma)
  var spr=initRegaloSpr();
  var tam=todo?(movil?2.4:3.6):(movil?9.5:12.5), sprSz=tam*1.9, sprOx=sprSz*.5, sprOy=sprSz*.68;
  poloMarca(c,sx,sy,rng,z,todo,movil,W);
  var finTodo=(s.fase==='fin'||s.fase==='ultima'), iMax=finTodo?N-1:(s.fase==='vuelo'?s.i:0);
  if(iMax>=1){
    var visList=[];
    var spLim=todo?16:36;
    var yMin=camy-H/2/z-spLim, yMax=camy+H/2/z+spLim;
    var step=todo?Math.max(1,Math.floor(iMax/700)):1;
    for(var ii=1;ii<=iMax;ii+=step){
      if(!finTodo&&ck<tt[ii])break;
      var PP=paradas[ii]; if(PP.regreso)continue;
      if(PP.Y<yMin||PP.Y>yMax)continue;
      var rgi=rng(PP.X,spLim);
      if(rgi[0]<=rgi[1]) visList.push([ii,PP,rgi[0],rgi[1]]);
    }
    var nVis=visList.length;
    if(nVis>0){
      // Presupuesto fijo (~520 sprites visibles max) para 60 fps incluso con 500 ciudades en Asia o Europa
      var maxPts=todo?2:Math.max(2,Math.min(18,Math.floor(520/nVis)));
      var gSz=todo?(movil?4.2:5.8):(movil?9.5:12.5);
      var hitCtx=null, genN=0;
      for(var vi=0;vi<nVis;vi++){
        var it=visList[vi], idx=it[0], PP2=it[1], r0=it[2], r1=it[3];
        if(!PP2.pts&&genN<10){ genN++;
          if(!hitCtx){ c.save(); c.setTransform(1,0,0,1,0,0); hitCtx=c; }
          var pts=[], spM=28;
          for(var k=0;k<22&&pts.length<18;k++){
            var h1=Math.sin(idx*127.1+k*311.7)*43758.5453; h1=h1-Math.floor(h1);
            var h2=Math.sin(idx*269.5+k*183.3)*43758.5453; h2=h2-Math.floor(h2);
            var ang=h1*6.283185, rad=(0.15+Math.sqrt(h2)*0.85)*spM;
            var gx=PP2.X+Math.cos(ang)*rad, gy=PP2.Y+Math.sin(ang)*rad*0.78;
            var gxm=((gx%MAPA.w)+MAPA.w)%MAPA.w;
            if(c.isPointInPath(st.tierra,gxm,gy)) pts.push([gx,gy,(idx+k)%5,0.62+0.42*((idx+k)%3)/2]);
          }
          PP2.pts=pts;
        }
      }
      if(hitCtx) hitCtx.restore();
      for(var vj=0;vj<nVis;vj++){
        var it2=visList[vj], PP3=it2[1], r0b=it2[2], r1b=it2[3], pts3=PP3.pts;
        if(!pts3)continue;
        var kLim=Math.min(maxPts,pts3.length);
        for(var mb=r0b;mb<=r1b;mb++){
          var offX=mb*MAPA.w;
          for(var kb=0;kb<kLim;kb++){
            var pt=pts3[kb], px2=sx(pt[0]+offX), py2=sy(pt[1]);
            if(px2<-18||px2>W+18||py2<-18||py2>H+18)continue;
            var sz2=gSz*pt[3];
            c.drawImage(spr[pt[2]],px2-sz2*.5,py2-sz2*.68,sz2,sz2);
          }
        }
      }
    }
  }
  // Regalo principal destacado en cada parada exacta + destello al llegar (con sprites rápidos)
  var iStep=todo?Math.max(1,Math.floor(iMax/800)):1;
  for(var i=1;i<=iMax;i+=iStep){ if(!finTodo&&ck<tt[i])break;
    var P0=paradas[i], py=sy(P0.Y); if(P0.regreso)continue; if(py<-20||py>H+20)continue;
    var pop=1;
    if(!todo){ if(st.vis[i]===undefined)st.vis[i]=(ck-tt[i]>(DEMO?9000:600000))?-99:st.tt; pop=st.vis[i]<0?1:liso((st.tt-st.vis[i])/.6); }
    var rg=rng(P0.X,24/z); for(m=rg[0];m<=rg[1];m++){ var px=sx(P0.X+m*MAPA.w); if(px<-24||px>W+24)continue;
      var sSz=sprSz*pop;
      c.drawImage(spr[i%5],px-sSz*.5,py-sSz*.68,sSz,sSz);
      if(pop<1&&!todo){c.globalAlpha=1-pop; estrellaFija(c,px,py-tam,tam*(.6+pop),'#fff6c8'); c.globalAlpha=1;}
    }}
  // Regalos cayendo en directo desde el trineo (solo sobre tierra firme)
  if(!todo&&s.fase==='vuelo'&&s.i<ULT_ENTREGA){
    if(!st.caen)st.caen=[];
    if(!st.ultCae||st.tt-st.ultCae>0.22){
      st.ultCae=st.tt;
      c.save(); c.setTransform(1,0,0,1,0,0);
      var xm=((s.X%MAPA.w)+MAPA.w)%MAPA.w, sobreTierra=c.isPointInPath(st.tierra,xm,s.Y);
      c.restore();
      if(sobreTierra){
        st.caen.push({X:SXr+(Math.random()-.5)*(16/z),Y:s.Y,vy:26+Math.random()*24,vx:(Math.random()-.5)*20,t:0,dur:1.35,col:Math.floor(Math.random()*5)});
        if(st.caen.length>20)st.caen.shift();
      }
    }
    for(var ci=st.caen.length-1;ci>=0;ci--){
      var cg=st.caen[ci]; cg.t+=dt;
      if(cg.t>=cg.dur){st.caen.splice(ci,1); continue;}
      var p2=cg.t/cg.dur, al=p2<0.75?1:(1-p2)/0.25;
      var cx2=sx(cg.X)+cg.vx*cg.t, cy2=sy(cg.Y)+cg.vy*cg.t*cg.t;
      c.save(); c.globalAlpha=al;
      var cs=movil?10:13;
      c.drawImage(spr[cg.col],cx2-cs,cy2-cs,cs*2,cs*2);
      c.restore();
    }
  }
  // próxima parada (anillo y nombre)
  if(s.fase==='vuelo'||s.fase==='pre'){ var nx=paradas[s.fase==='pre'?1:s.i+1]; var rq=rng(nx.X,60/z); for(m=rq[0];m<=rq[1];m++){var qx=sx(nx.X+m*MAPA.w),qy=sy(nx.Y); if(qx<-60||qx>W+60)continue;
      var ph=(st.tt*1.2)%1; c.strokeStyle='rgba(255,240,170,'+(.9-ph*.85)+')'; c.lineWidth=2; c.beginPath(); c.arc(qx,qy,6+ph*(todo?12:22),0,6.283); c.stroke();
}}
  // trineo
  var dirx=-1; if(s.fase==='vuelo'){var q2=pos(s.i,Math.min(1,s.f+.03)); dirx=(q2.X-s.X)>0.05?1:-1; st.dir=dirx;} else dirx=st.dir||-1;
  var Ssz=todo?(movil?34:54):(movil?78:112);
  var rs=rng(SXr,160/z); for(m=rs[0];m<=rs[1];m++){var tx=sx(SXr+m*MAPA.w); if(tx<-160||tx>W+160)continue; trineo(c,tx,sy(s.Y)-Ssz*.12,Ssz,-dirx,st.tt,s.fase==='fin'||(s.fase==='vuelo'&&s.i>=ULT_ENTREGA));
    // polvo de estrellas y destellos detrás del trineo (detrás = lado contrario al avance)
    var esc=todo?.55:1, atras=-dirx;
    if(m===rs[0]){
      st.chispasT=(st.chispasT||0)+dt;
      if(st.chispasT>.04){st.chispasT=0;
        var bx=SXr+m*MAPA.w+atras*(Ssz*.3)/z;
        st.chispas.push({X:bx+(Math.random()-.5)*14*esc/z,Y:s.Y+(Math.random()-.45)*16*esc/z,vida:1.4+Math.random()*1.4,l:1,r:(3+Math.random()*5)*esc,giro:Math.random()*6.28,tw:Math.random()*6.28,vx:atras*(4+Math.random()*8)/z,vy:(Math.random()-.5)*4/z});
        if(Math.random()<.8)st.polvo.push({X:bx+atras*Math.random()*30/z+(Math.random()-.5)*6/z,Y:s.Y+(Math.random()-.5)*10/z,vida:2.2+Math.random()*1.6,l:1,r:(.7+Math.random()*1.6)*esc,m:m});
      }
    }
  }
  // estela dorada que sigue el recorrido detrás del trineo y se desvanece
  if(s.fase!=='fin'&&!todo){ var idxE=fin_i, pasos=movil?34:46;
    var re=rng(SXr,Ssz*3/z); for(m=re[0];m<=re[1];m++){ var ox=sx(m*MAPA.w)-sx(0); c.save(); c.translate(ox,0); c.lineCap='round';
      var prev=[sx(SXr),sy(s.Y)];
      for(var k=1;k<=pasos;k++){ var kk=idxE-1-k*0.9; if(kk<0)break; var k0=Math.floor(kk), fr=kk-k0, qa=estela[k0], qb=estela[Math.min(k0+1,estela.length-1)];
        var cur=[sx(qa.X+(qb.X-qa.X)*fr), sy(qa.Y+(qb.Y-qa.Y)*fr)], al=(1-k/pasos);
        c.strokeStyle='rgba(255,214,110,'+(al*al*.32).toFixed(3)+')'; c.lineWidth=Ssz*(.05+.22*al); c.beginPath(); c.moveTo(prev[0],prev[1]); c.lineTo(cur[0],cur[1]); c.stroke();
        c.strokeStyle='rgba(255,244,200,'+(al*al*.55).toFixed(3)+')'; c.lineWidth=Ssz*.035*al+.4; c.beginPath(); c.moveTo(prev[0],prev[1]); c.lineTo(cur[0],cur[1]); c.stroke();
        prev=cur; }
      c.restore(); } }
  // estela de polvo estelar (puntos suaves que se apagan despacio)
  for(var j=st.polvo.length-1;j>=0;j--){var pd=st.polvo[j]; pd.l-=dt/pd.vida; if(pd.l<=0){st.polvo.splice(j,1);continue;}
    var al=Math.sin(Math.min(1,pd.l)*Math.PI*.5)*.55; luz(c,sx(pd.X),sy(pd.Y),pd.r*3,'rgba(255,226,140,'+(al*.9).toFixed(3)+')'); c.globalAlpha=al; c.fillStyle='#fff4cc'; c.beginPath(); c.arc(sx(pd.X),sy(pd.Y),pd.r*(.6+.4*pd.l),0,6.283); c.fill();}
  c.globalAlpha=1;
  // destellos: estrellas de varios tamaños que titilan y se desvanecen suavemente, con halo dorado
  for(j=st.chispas.length-1;j>=0;j--){var sp=st.chispas[j]; sp.l-=dt/sp.vida; if(sp.l<=0){st.chispas.splice(j,1);continue;}
    sp.X+=sp.vx*dt; sp.Y+=sp.vy*dt;
    var fade=Math.pow(sp.l,1.4), tw=.65+.35*Math.sin(st.tt*7+sp.tw), px2=sx(sp.X), py2=sy(sp.Y)+(1-sp.l)*6;
    if(px2<-40||px2>W+40)continue;
    c.globalAlpha=fade*.8*tw; luz(c,px2,py2,sp.r*4,'rgba(255,214,110,.9)');
    c.globalAlpha=fade*tw; c.save(); c.translate(px2,py2); c.rotate(sp.giro+(1-sp.l)*.8); estrellaFija(c,0,0,sp.r*(.5+.5*sp.l+.2),'#fff3c0'); c.restore();}
  c.globalAlpha=1;
  if(st.chispas.length>90)st.chispas.splice(0,st.chispas.length-90);
  if(st.polvo.length>140)st.polvo.splice(0,st.polvo.length-140);
  // nombre de la próxima parada, encima del trineo y los renos para que no quede tapado
  if((s.fase==='vuelo'||s.fase==='pre')&&!todo){ var nxl=paradas[s.fase==='pre'?1:s.i+1];
    var rl=rng(nxl.X,60/z); for(m=rl[0];m<=rl[1];m++){var lx=sx(nxl.X+m*MAPA.w),ly=sy(nxl.Y); if(lx<-60||lx>W+60)continue;
      var ty=ly-(movil?30:44), tw2=0; c.font='800 '+(movil?12:14)+'px Nunito,sans-serif'; tw2=c.measureText(nxl.ciudad).width;
      // si el trineo está cerca, subir el rótulo por encima del equipo
      var slx=sx(SXr), sly=sy(s.Y); if(Math.abs(lx-slx)<Ssz*1.5+tw2/2&&Math.abs(ty-sly)<Ssz*.7) ty=sly-Ssz*.64-(movil?6:8);
      c.textAlign='center'; c.lineWidth=4; c.strokeStyle='rgba(5,10,40,.9)'; c.fillStyle='#fff3c4'; c.strokeText(nxl.ciudad,lx,ty); c.fillText(nxl.ciudad,lx,ty);}}
  st.trin={x:sx(SXr),y:sy(s.Y),W:W,H:H,i:s.i,fase:s.fase};   // para comprobar en las pruebas que el trineo siempre está a la vista
  panel(ck,s);
  st.raf=requestAnimationFrame(bucle);
}

/* ---------- marca del Polo Norte (poste de caramelo con su bola dorada) ---------- */
function poloMarca(c,sx,sy,rng,z,todo,movil,W){
  var P0=paradas[0], h=todo?(movil?16:24):(movil?34:46), w=h*.16, rr=rng(P0.X,80/z);
  for(var m=rr[0];m<=rr[1];m++){ var x=sx(P0.X+m*MAPA.w), y=sy(P0.Y); if(x<-80||x>W+80)continue;
    c.save(); luz(c,x,y-h*.5,h*1.1,'rgba(255,230,160,.28)');
    c.fillStyle='rgba(235,245,255,.85)'; c.beginPath(); c.ellipse(x,y,h*.55,h*.14,0,0,6.283); c.fill();
    c.save(); c.beginPath(); c.rect(x-w/2,y-h,w,h); c.clip(); c.fillStyle='#fff'; c.fillRect(x-w/2,y-h,w,h); c.fillStyle='#d62a35';
    for(var k=-2;k<10;k++){ c.beginPath(); var yy=y-h+k*w*1.4; c.moveTo(x-w/2,yy); c.lineTo(x+w/2,yy-w*.8); c.lineTo(x+w/2,yy-w*.8+w*.7); c.lineTo(x-w/2,yy+w*.7); c.closePath(); c.fill(); }
    c.restore(); c.fillStyle='#f4c64a'; c.beginPath(); c.arc(x,y-h-w*.55,w*.85,0,6.283); c.fill();
    c.font='800 '+(todo?(movil?10:12):(movil?12:14))+'px Nunito,sans-serif'; c.textAlign='center'; c.lineWidth=4; c.strokeStyle='rgba(5,10,40,.9)'; c.fillStyle='#fff3c4';
    c.strokeText('Polo Norte',x,y+(todo?14:22)); c.fillText('Polo Norte',x,y+(todo?14:22)); c.restore(); }
}
/* ---------- panel ---------- */
function panel(ck,s){
  var tot=0,pais=0,np=paradas[Math.min(N-1,s.i)].pais;
  var actual=paradas[s.fase==='vuelo'&&s.f>.5?s.i+1:s.i]; if(actual.polo&&!actual.regreso)actual=paradas[1]; np=actual.pais;
  var volviendo=s.fase==='vuelo'&&s.i===ULT_ENTREGA;   // tramo final de regreso al Polo Norte
  if(s.fase==='fin'||s.fase==='ultima'){ tot=mundoTotal; }
  else if(s.fase==='vuelo'){ for(var i=Math.max(0,s.i-1);i<=Math.min(N-1,s.i+2);i++)tot+=repartidos(ck,i); tot+=st.base[Math.max(0,s.i-1)]; }
  if(s.fase==='fin'||s.fase==='ultima'){ pais=paises[np].total; }
  else if(s.fase==='vuelo'){ var rp=0, idxs=paises[np].idxs||[]; for(var q=0;q<idxs.length;q++){ i=idxs[q]; if(tt[i]-ventana(i)>ck)break; rp+=repartidos(ck,i);} pais=rp; }
  var ult=s.fase==='vuelo'?paradas[s.i]:(s.fase==='pre'?null:paradas[N-1]), prox=s.fase==='vuelo'?paradas[s.i+1]:(s.fase==='pre'?paradas[1]:null);
  var e=st.e;
  e.mundo.textContent=fmt(tot); e.paisN.textContent=(np==='Polo Norte'&&s.fase!=='pre')?(volviendo?'Volviendo al Polo Norte':'Ha vuelto al Polo Norte'):'Regalos en '+(s.fase==='pre'?paradas[1].pais:np); e.pais.textContent=(np==='Polo Norte'&&s.fase!=='pre')?'🏠':fmt(pais);
  e.ult.textContent=ult?(ult.polo?'Polo Norte':ult.ciudad+', '+ult.pais):'—'; e.prox.textContent=prox?prox.ciudad+', '+prox.pais:'—';
  e.ultL.textContent=s.fase==='fin'||s.fase==='ultima'?'Última parada':'Última parada'; e.proxL.textContent='Próxima parada';
  var txt;
  if(s.fase==='pre'){ var falta=DEMO?Math.ceil((tt[0]-ck)/1000)+' s':cuenta(tt[0]-ck); txt='Papá Noel se está preparando. '+(DEMO?'Despega en '+falta+'.':'Sale en '+falta+'.'); }
  else if(s.fase==='fin'||s.fase==='ultima'){ txt='¡Misión cumplida! Papá Noel ha entregado '+fmt(mundoTotal)+' regalos por todo el mundo y ya ha regresado a casa, al Polo Norte. ¡Gracias por acompañarlo y feliz Navidad!'; }
  else if(volviendo)txt='¡Reparto terminado! Papá Noel vuelve a casa, al Polo Norte'+(DEMO?' · demostración acelerada':'.');
  else if(s.i===0)txt='¡Papá Noel ha despegado del Polo Norte! Vuela hacia '+paradas[1].ciudad+', donde ya es de noche'+(DEMO?' · demostración acelerada':'.');
  else txt='Papá Noel está sobrevolando '+np+(DEMO?' · demostración acelerada':'');
  if(txt!==st.txt){e.estado.textContent=txt; st.txt=txt;}
  var verZoom=s.fase!=='fin'; if(e.zoom.style.display!==(verZoom?'':'none'))e.zoom.style.display=verZoom?'':'none'; if(e.zCtrl&&e.zCtrl.style.display!==(verZoom?'flex':'none'))e.zCtrl.style.display=verZoom?'flex':'none';
  var bt=(st.vista==='todo'||st.vista==='libre')?'Seguir al trineo':'Ver todo el mapa'; if(bt!==st.bt){e.zoom.textContent=bt; st.bt=bt;}
  st.ctx.a('🎁 '+fmtM(tot)); st.ctx.b('');
}

/* ---------- cuenta atrás, vídeo de salida y mapa ---------- */
var ctl=null;
function limpiaCtl(){S.Sonido.duck(false); if(!ctl)return; if(ctl.iv)clearInterval(ctl.iv); if(ctl.to)clearTimeout(ctl.to); if(ctl.video){try{ctl.video.pause();}catch(e){}} }
function caja(n,et){return '<div class="torre-t"><b>'+n+'</b><span>'+et+'</span></div>';}
function pad(n){return n<10?'0'+n:''+n;}
function relojCuenta(ms){
  var t=Math.max(0,Math.floor(ms/1000)), d=Math.floor(t/86400), h=Math.floor(t%86400/3600), m=Math.floor(t%3600/60), sg=t%60;
  return (d?caja(d,d===1?'día':'días'):'')+caja(pad(h),h===1?'hora':'horas')+caja(pad(m),m===1?'minuto':'minutos')+caja(pad(sg),sg===1?'segundo':'segundos');
}
function mostrarCuenta(ctx){
  var d=document.createElement('div'); d.className='torre-cerrada'; d.setAttribute('data-fase','cuenta');
  d.innerHTML='<div class="torre-cerrada-tarjeta"><img src="assets/torre.webp" alt="" draggable="false"><h3>No te pierdas la salida de Papá Noel desde el Polo Norte</h3><p class="torre-cuando">El 24 de diciembre a las 11:00h</p><div class="torre-cuenta" role="timer" aria-live="off"></div><p class="torre-suave">Desde esta torre podrás seguir su viaje por todo el mundo, ver dónde deja los regalos y cuántos lleva entregados.</p></div>';
  if(PREVIEW){var pr=document.createElement('div'); pr.className='torre-prueba'; pr.innerHTML='<button type="button" class="boton verde torre-prueba-btn">🎬 Ver la salida de Papá Noel (prueba)</button><p>Solo en la versión de prueba. Primero se ve el vídeo y después el mapa con el recorrido acelerado.</p>'; d.querySelector('.torre-cerrada-tarjeta').appendChild(pr);
    pr.querySelector('button').addEventListener('click',function(){ if(!ctl)return; activaDemo(); if(ctl.iv)clearInterval(ctl.iv); d.remove(); mostrarSalida(ctx); });}
  ctx.cuerpo.appendChild(d); ctx.a('🎅 24 dic · 11:00h'); ctx.b('');
  var cu=d.querySelector('.torre-cuenta'), meta=DEMO?performance.now()+DEMO_CUENTA:SALIDA;
  function tic(){var f=DEMO?meta-performance.now():meta-Date.now(); if(f<=0){clearInterval(ctl.iv); d.remove(); mostrarSalida(ctx); return;} var h=relojCuenta(f); if(h!==ctl.ult){cu.innerHTML=h; ctl.ult=h;}}
  ctl.ult=''; tic(); if(ctl)ctl.iv=setInterval(tic,250);
}
/* ---------- reproducción con sonido desde el segundo 0 (salida, llegada y salida en diferido) ---------- */
var ESTILO_SONIDO=false;
function estiloSonido(){
  if(ESTILO_SONIDO)return; ESTILO_SONIDO=true;
  var css='.torre-escuchar{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);z-index:6;display:flex;flex-direction:column;align-items:center;gap:6px;min-width:min(78vw,340px);max-width:92%;padding:18px 26px;border-radius:26px;border:3px solid #ffe08a;background:linear-gradient(180deg,#f5384a,#c8102e);color:#fff;font-family:Nunito,sans-serif;font-weight:900;font-size:clamp(20px,4.6vw,30px);line-height:1.15;text-align:center;box-shadow:0 10px 34px rgba(0,0,0,.55),0 0 0 8px rgba(255,224,138,.22);cursor:pointer;animation:torreEscucha 1.4s ease-in-out infinite}'+
    '.torre-escuchar small{font-size:.58em;font-weight:800;color:#fff3c4}'+
    '@keyframes torreEscucha{0%,100%{transform:translate(-50%,-50%) scale(1)}50%{transform:translate(-50%,-50%) scale(1.05)}}'+
    '.torre-rever-salida{position:absolute;left:50%;transform:translateX(-50%);top:8px;z-index:4;max-width:calc(100% - 20px);padding:7px 14px;border-radius:999px;border:2px solid rgba(255,224,138,.85);background:rgba(8,16,48,.82);color:#fff3c4;font-family:Nunito,sans-serif;font-weight:800;font-size:clamp(12px,2.6vw,15px);line-height:1.2;text-align:center;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.35);white-space:normal}'+
    '.torre-rever-salida:hover{background:rgba(20,34,80,.92)}'+
    '.torre-reyes{position:absolute;inset:0;z-index:8;display:flex;align-items:center;justify-content:center;padding:18px;background:radial-gradient(ellipse at 50% 25%,rgba(34,48,108,.94),rgba(8,14,36,.97));animation:torreFadeIn .6s ease both}'+
    '@keyframes torreFadeIn{from{opacity:0}to{opacity:1}}'+
    '.torre-reyes-card{max-width:520px;width:100%;text-align:center;padding:26px 22px;border-radius:24px;background:linear-gradient(160deg,rgba(24,36,84,.96),rgba(13,20,52,.98));border:2px solid rgba(255,221,122,.65);box-shadow:0 22px 56px rgba(0,0,0,.62),0 0 36px rgba(255,213,90,.22);color:#fff8e6}'+
    '.torre-reyes-estrella{font-size:clamp(38px,7vw,54px);line-height:1;margin-bottom:10px;filter:drop-shadow(0 0 14px rgba(255,224,120,.85))}'+
    '.torre-reyes-card h3{margin:0 0 10px;font-size:clamp(20px,3.6vw,27px);color:#ffe58f;line-height:1.25}'+
    '.torre-reyes-card p{margin:0 0 18px;font-size:clamp(15px,2.4vw,17px);line-height:1.5;color:#eef3ff}'+
    '.torre-reyes-acciones{display:flex;flex-wrap:wrap;gap:10px;justify-content:center}';
  var stl=document.createElement('style'); stl.textContent=css; document.head.appendChild(stl);
}
// Arranca siempre en directo con sonido (muted=false, volume=1).
// Si el navegador bloquea el autoplay con audio (p. ej. enlace directo sin clic previo),
// el directo nunca se detiene: arranca reproduciendo y permite activar el sonido al tocar el botón o el vídeo.
function reproducirConSonido(v,pant,bs,carga){
  estiloSonido();
  function quitaCarga(){ if(carga&&carga.parentNode)carga.parentNode.removeChild(carga); }
  function activarAlToque(){
    if(!v.muted)return;
    v.muted=false; v.volume=1; S.Sonido.duck(true); bs.textContent='Silenciar';
    pant.removeEventListener('click',activarAlToque);
  }
  function arrancarSilenciado(){
    v.muted=true; S.Sonido.duck(false); bs.textContent='Activar sonido';
    pant.addEventListener('click',activarAlToque);
    var q=v.play(); if(q&&q.catch)q.catch(function(){});
  }
  v.addEventListener('playing',quitaCarga);
  v.muted=false; v.volume=1;
  S.Sonido.duck(true); bs.textContent='Silenciar';
  var p=v.play();
  if(p&&p.catch)p.catch(arrancarSilenciado);
  return {arrancarSilenciado:arrancarSilenciado};
}
function botonSonidoBarra(v,bs){
  bs.addEventListener('click',function(){
    v.muted=!v.muted; bs.textContent=v.muted?'Activar sonido':'Silenciar'; S.Sonido.duck(!v.muted);
    if(v.paused&&!v.ended){ var q=v.play(); if(q&&q.catch)q.catch(function(){}); }
  });
}
function mostrarSalida(ctx){
  if(!ctl)return;
  var d=document.createElement('div'); d.className='torre-salida'; d.setAttribute('data-fase','salida');
  d.innerHTML='<div class="torre-salida-pantalla"></div><div class="torre-salida-barra"><button type="button" class="boton suave t-sonido">Silenciar</button></div>';
  ctx.cuerpo.appendChild(d); ctx.a('🎅 ¡Salida!'); ctx.b('');
  var pant=d.querySelector('.torre-salida-pantalla'), bs=d.querySelector('.t-sonido'), ido=false;
  function irMapa(){if(ido||!ctl)return; ido=true; S.Sonido.duck(false); mostrarMapa(ctx);
    // fundido suave del vídeo (termina en un cielo estrellado) al mapa
    d.classList.add('se-va'); d.style.pointerEvents='none'; d.querySelector('.torre-salida-barra').style.visibility='hidden';
    setTimeout(function(){ if(ctl&&ctl.video){try{ctl.video.pause();}catch(e){}} d.remove(); },1700);}
  if(TIENE_VIDEO){
    var v=document.createElement('video'); v.src='assets/salida-papa-noel.mp4'; v.poster='assets/salida-papa-noel-poster.jpg'; v.muted=false; v.volume=1; v.playsInline=true; v.preload='auto'; v.setAttribute('playsinline',''); v.setAttribute('aria-label','Salida de Papá Noel desde el Polo Norte');
    pant.appendChild(v); ctl.video=v; v.addEventListener('ended',irMapa); v.addEventListener('error',irMapa);
    var carga=document.createElement('div'); carga.className='torre-cargando'; carga.setAttribute('role','status'); carga.innerHTML='<span class="torre-rueda" aria-hidden="true"></span><span>Cargando el vídeo…</span>'; pant.appendChild(carga);
    v.addEventListener('waiting',function(){if(!carga.parentNode&&!v.ended&&!pant.querySelector('.torre-escuchar'))pant.appendChild(carga);});
    botonSonidoBarra(v,bs);
    reproducirConSonido(v,pant,bs,carga);
  } else {
    bs.style.display='none';
    pant.innerHTML='<div class="torre-salida-hueco"><img src="assets/torre.webp" alt="" draggable="false"><h3>¡Papá Noel despega desde el Polo Norte!</h3><p class="torre-suave">Los renos ya están listos y el trineo, cargado de regalos. En unos segundos podrás seguir su viaje por el mapa.</p></div>';
    ctl.to=setTimeout(irMapa,DEMO?5000:8000);
  }
}
/* ---------- ver la salida en diferido durante el reparto ---------- */
function botonVerSalida(){
  if(!st||st.btnSalida||!TIENE_VIDEO)return;
  estiloSonido();
  var b=document.createElement('button'); b.type='button'; b.className='torre-rever-salida';
  b.textContent='¿Te perdiste la salida? No te preocupes, puedes verla aquí';
  b.setAttribute('aria-label','Ver el vídeo de la salida de Papá Noel');
  b.addEventListener('click',function(){ if(!ctl||!st||ctl.salidaDiferido)return; mostrarSalidaDiferido(); });
  (st.raiz.querySelector('.torre-mapa')||st.raiz).appendChild(b); st.btnSalida=b;
}
function mostrarSalidaDiferido(){
  if(!ctl||!st)return;
  ctl.salidaDiferido=true;
  var ctx=st.ctx;
  var d=document.createElement('div'); d.className='torre-salida torre-salida-diferido'; d.setAttribute('data-fase','salida-diferido');
  d.innerHTML='<div class="torre-salida-pantalla"></div><div class="torre-salida-barra"><button type="button" class="boton suave t-sonido">Silenciar</button><button type="button" class="boton verde t-saltar">Volver al mapa</button></div>';
  st.raiz.appendChild(d);
  var pant=d.querySelector('.torre-salida-pantalla'), bs=d.querySelector('.t-sonido'), bk=d.querySelector('.t-saltar'), ido=false;
  var v=document.createElement('video'); v.src='assets/salida-papa-noel.mp4'; v.poster='assets/salida-papa-noel-poster.jpg'; v.muted=false; v.volume=1; v.playsInline=true; v.preload='auto'; v.setAttribute('playsinline',''); v.setAttribute('aria-label','Salida de Papá Noel desde el Polo Norte');
  function cerrar(){ if(ido)return; ido=true; ctl.salidaDiferido=false; S.Sonido.duck(false);
    try{v.pause();}catch(e){}
    d.classList.add('se-va'); d.style.pointerEvents='none';
    setTimeout(function(){ d.remove(); },1500);}
  pant.appendChild(v); v.addEventListener('ended',cerrar); v.addEventListener('error',cerrar);
  bk.addEventListener('click',cerrar);
  var carga=document.createElement('div'); carga.className='torre-cargando'; carga.setAttribute('role','status'); carga.innerHTML='<span class="torre-rueda" aria-hidden="true"></span><span>Cargando el vídeo…</span>'; pant.appendChild(carga);
  botonSonidoBarra(v,bs);
  reproducirConSonido(v,pant,bs,carga);   // es un clic del usuario, así que arranca con sonido desde 0:00
}
/* ---------- vídeo de llegada de Papá Noel (final del 25 de diciembre) ---------- */
var LLEGADA_SRC='assets/llegada-papa-noel.mp4', LLEGADA_POSTER='assets/llegada-papa-noel-poster.jpg';
function mostrarLlegada(ctx,alTerminar){
  if(!ctl)return;
  var d=document.createElement('div'); d.className='torre-salida torre-llegada'; d.setAttribute('data-fase','llegada');
  d.innerHTML='<div class="torre-salida-pantalla"></div><div class="torre-salida-barra"><button type="button" class="boton suave t-sonido">Silenciar</button><button type="button" class="boton verde t-saltar">Ver el mapa</button></div>';
  ctx.cuerpo.appendChild(d); ctx.a('🎅 ¡Ha vuelto!'); ctx.b('');
  var pant=d.querySelector('.torre-salida-pantalla'), bs=d.querySelector('.t-sonido'), bk=d.querySelector('.t-saltar'), ido=false;
  var v=document.createElement('video'); v.src=LLEGADA_SRC; v.poster=LLEGADA_POSTER; v.muted=false; v.volume=1; v.playsInline=true; v.preload='auto'; v.setAttribute('playsinline',''); v.setAttribute('aria-label','Llegada de Papá Noel al Polo Norte');
  function mostrarAvisoReyes(){
    if(!ctl)return;
    estiloSonido();
    var av=document.createElement('div'); av.className='torre-reyes'; av.setAttribute('data-fase','aviso-reyes');
    av.innerHTML='<div class="torre-reyes-card">'
      +'<div class="torre-reyes-estrella" aria-hidden="true">✨ ⭐ ✨</div>'
      +'<p class="torre-navidad-firma" style="font-family:\'Great Vibes\',\'Cormorant Garamond\',Georgia,cursive;font-size:clamp(28px,5.2vw,44px);line-height:1.25;margin:6px 0 14px;background:linear-gradient(180deg,#fff7d6 0%,#ffd875 55%,#e4a63a 100%);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 2px 10px rgba(255,212,110,.38));font-weight:400">Somos Elfos les desea una Feliz Navidad y Próspero Año Nuevo</p>'
      +'<div style="width:120px;height:1px;margin:0 auto 14px;background:linear-gradient(90deg,transparent,rgba(255,220,130,.7),transparent)"></div>'
      +'<h3>¡Papá Noel ya está de vuelta en el Polo Norte!</h3>'
      +'<p>La magia de la Navidad sigue muy pronto. A partir del <strong>26 de diciembre</strong> podrás volver para seguir la <strong>Estrella de Oriente</strong>, disfrutar de <strong>nuevos minijuegos</strong> y escribir tu <strong>carta a los Reyes Magos</strong>.</p>'
      +'<div class="torre-reyes-acciones">'
      +'<button type="button" class="boton verde t-reyes-mapa">Ver el mapa del viaje</button>'
      +'<button type="button" class="boton suave t-reyes-otra">Volver a ver la llegada</button>'
      +'</div></div>';
    ctx.cuerpo.appendChild(av);
    av.querySelector('.t-reyes-mapa').addEventListener('click',function(){ av.remove(); if(ctl&&alTerminar)alTerminar(); });
    av.querySelector('.t-reyes-otra').addEventListener('click',function(){ av.remove(); mostrarLlegada(ctx,alTerminar); });
  }
  function cerrar(mostrarAviso){if(ido||!ctl)return; ido=true; S.Sonido.duck(false); if(ctl.video===v)ctl.video=null;
    try{v.pause();}catch(e){}
    d.classList.add('se-va'); d.style.pointerEvents='none'; d.querySelector('.torre-salida-barra').style.visibility='hidden';
    setTimeout(function(){ d.remove(); if(!ctl)return; if(mostrarAviso)mostrarAvisoReyes(); else if(alTerminar)alTerminar(); },1200);}
  bk.addEventListener('click',function(){cerrar(true);});
  pant.appendChild(v); ctl.video=v; v.addEventListener('ended',function(){cerrar(true);});
  var carga=document.createElement('div'); carga.className='torre-cargando'; carga.setAttribute('role','status'); carga.innerHTML='<span class="torre-rueda" aria-hidden="true"></span><span>Cargando el vídeo…</span>'; pant.appendChild(carga);
  v.addEventListener('error',function(){ if(carga.parentNode)carga.parentNode.removeChild(carga); cerrar();});
  botonSonidoBarra(v,bs);
  reproducirConSonido(v,pant,bs,carga);
}
function botonLlegada(){
  if(!st||st.btnLlegada)return;
  var b=document.createElement('button'); b.type='button'; b.className='boton verde torre-ver-llegada'; b.textContent='🎬 Ver la llegada de Papá Noel';
  b.setAttribute('aria-label','Ver el vídeo de la llegada de Papá Noel');
  b.style.cssText='position:absolute;left:50%;transform:translateX(-50%);top:10px;z-index:4;min-height:44px;padding:8px 18px;font-size:clamp(14px,2.2vw,17px);white-space:nowrap;max-width:calc(100% - 24px)';
  b.addEventListener('click',function(){ if(!ctl||!st)return; var ctx=st.ctx; b.style.display='none'; mostrarLlegada(ctx,function(){ b.style.display=''; }); });
  (st.raiz.querySelector('.torre-mapa')||st.raiz).appendChild(b); st.btnLlegada=b;
}
function mostrarMapa(ctx){
  if(!ctl)return; ctl.fase='mapa'; ctx.b('');
  var raiz=document.createElement('div'); raiz.className='torre'; raiz.setAttribute('data-fase','mapa');
  raiz.innerHTML='<div class="torre-mapa"><canvas class="torre-canvas"></canvas><button type="button" class="boton suave torre-zoom"></button><div class="torre-zoom-ctrl" style="position:absolute;right:14px;top:14px;display:flex;flex-direction:column;gap:8px;z-index:6"><button type="button" class="boton suave torre-zmas" aria-label="Acercar el mapa" title="Acercar" style="min-width:44px;min-height:44px;padding:0 12px;font-size:22px;font-weight:700;line-height:1">+</button><button type="button" class="boton suave torre-zmenos" aria-label="Alejar el mapa" title="Alejar" style="min-width:44px;min-height:44px;padding:0 12px;font-size:22px;font-weight:700;line-height:1">−</button></div></div>'+
   '<div class="torre-panel"><p class="torre-estado"></p><div class="torre-celdas">'+
   '<div class="torre-celda torre-celda-mundo"><span class="torre-et">Regalos entregados</span><b class="torre-v t-mundo"></b></div>'+
   '<div class="torre-celda"><span class="torre-et t-paisn"></span><b class="torre-v t-pais"></b></div>'+
   '<div class="torre-celda"><span class="torre-et t-ultl"></span><b class="torre-v torre-ciudad t-ult"></b></div>'+
   '<div class="torre-celda"><span class="torre-et t-proxl"></span><b class="torre-v torre-ciudad t-prox"></b></div></div></div>';
  ctx.cuerpo.appendChild(raiz);
  var cv=raiz.querySelector('.torre-canvas');
  st={ctx:ctx,raiz:raiz,cv:cv,c:cv.getContext('2d'),W:0,H:0,tt:0,t0:performance.now(),last:performance.now(),cam:null,vista:'seguir',zUser:3.4,vis:{},chispas:[],polvo:[],dir:-1,dreloj:0,vel:1,txt:'',bt:'',fase:'pre',
      e:{estado:raiz.querySelector('.torre-estado'),mundo:raiz.querySelector('.t-mundo'),paisN:raiz.querySelector('.t-paisn'),pais:raiz.querySelector('.t-pais'),ult:raiz.querySelector('.t-ult'),prox:raiz.querySelector('.t-prox'),ultL:raiz.querySelector('.t-ultl'),proxL:raiz.querySelector('.t-proxl'),zoom:raiz.querySelector('.torre-zoom'),zCtrl:raiz.querySelector('.torre-zoom-ctrl'),zMas:raiz.querySelector('.torre-zmas'),zMenos:raiz.querySelector('.torre-zmenos')}};
  st.tierra=new Path2D(); st.pp={}; Object.keys(MAPA.paises).forEach(function(k){var p=new Path2D(MAPA.paises[k]); st.pp[k]=p; st.tierra.addPath(p);});
  st.base=[0]; for(var i=1;i<N;i++)st.base.push(st.base[i-1]+paradas[i-1].g);
  st.e.zoom.addEventListener('click',function(){st.vista=(st.vista==='todo'||st.vista==='libre')?'seguir':'todo';});
  function cambiaZoom(mult){ if(st.vista==='todo')st.vista='seguir'; st.zUser=Math.max(0.65,Math.min(14,(st.zUser||3.4)*mult)); }
  st.e.zMas.addEventListener('click',function(){ cambiaZoom(1.35); });
  st.e.zMenos.addEventListener('click',function(){ cambiaZoom(1/1.35); });
  cv.addEventListener('wheel',function(ev){ ev.preventDefault(); cambiaZoom(ev.deltaY<0?1.18:1/1.18); },{passive:false});
  var pDist=0;
  cv.addEventListener('touchstart',function(ev){ if(ev.touches.length===2){ var dx=ev.touches[0].clientX-ev.touches[1].clientX,dy=ev.touches[0].clientY-ev.touches[1].clientY; pDist=Math.hypot(dx,dy); } },{passive:true});
  cv.addEventListener('touchmove',function(ev){ if(ev.touches.length===2&&pDist>0){ ev.preventDefault(); var dx=ev.touches[0].clientX-ev.touches[1].clientX,dy=ev.touches[0].clientY-ev.touches[1].clientY,nd=Math.hypot(dx,dy); if(nd>10){ cambiaZoom(nd/pDist); pDist=nd; } } },{passive:false});
  cv.addEventListener('touchend',function(ev){ if(ev.touches.length<2)pDist=0; drag=null; },{passive:true});
  cv.style.cursor='grab'; cv.style.touchAction='none';
  var drag=null;
  cv.addEventListener('mousedown',function(ev){ if(ev.button!==0)return; drag={x:ev.clientX,y:ev.clientY}; cv.style.cursor='grabbing'; });
  window.addEventListener('mousemove',function(ev){ if(!drag||!st||!st.cam)return; var dx=ev.clientX-drag.x,dy=ev.clientY-drag.y; drag.x=ev.clientX; drag.y=ev.clientY; if(Math.abs(dx)+Math.abs(dy)>0){ st.vista='libre'; st.cam.x-=dx/st.cam.z; st.cam.y=Math.max(0,Math.min(MAPA.h,st.cam.y-dy/st.cam.z)); } });
  window.addEventListener('mouseup',function(){ if(drag){ drag=null; cv.style.cursor='grab'; } });
  cv.addEventListener('touchstart',function(ev){ if(ev.touches.length===1){ drag={x:ev.touches[0].clientX,y:ev.touches[0].clientY}; } else drag=null; },{passive:true});
  cv.addEventListener('touchmove',function(ev){ if(ev.touches.length===1&&drag&&st&&st.cam){ ev.preventDefault(); var dx=ev.touches[0].clientX-drag.x,dy=ev.touches[0].clientY-drag.y; drag.x=ev.touches[0].clientX; drag.y=ev.touches[0].clientY; st.vista='libre'; st.cam.x-=dx/st.cam.z; st.cam.y=Math.max(0,Math.min(MAPA.h,st.cam.y-dy/st.cam.z)); } },{passive:false});
  if(DEMO){ var bv=document.createElement('button'); bv.type='button'; bv.className='boton suave torre-vel'; bv.textContent='Velocidad x1'; bv.setAttribute('aria-label','Cambiar la velocidad de la demostración');
    raiz.querySelector('.torre-mapa').appendChild(bv);
    bv.addEventListener('click',function(){st.vel=st.vel===1?5:1; bv.textContent='Velocidad x'+st.vel;}); }
  st.ajusta=ajustar; window.addEventListener('resize',ajustar); ajustar();
  st.raf=requestAnimationFrame(bucle);
}
function iniciar(ctx){
  ctl={fase:'cuenta'};
  var c=Date.now();
  if(VER==='salida'){activaDemo(); mostrarSalida(ctx); return;}
  if(VER_LLEGADA){FORZAR='fin'; mostrarLlegada(ctx,function(){ mostrarMapa(ctx); if(st)st.llegadaVista=true; }); return;}
  if(DEMO||FORZAR==='pre'||(!FORZAR&&c<SALIDA)){mostrarCuenta(ctx);}
  else if(!FORZAR&&c<SALIDA+VIDEO_MAX_MIN*60000){mostrarSalida(ctx);}
  else mostrarMapa(ctx);
}
function parar(){limpiaCtl(); ctl=null; if(!st)return; if(st.raf)cancelAnimationFrame(st.raf); if(st.ajusta)window.removeEventListener('resize',st.ajusta); st=null;}
S.Juegos.torre={titulo:'Torre de control del Polo Norte',fondo:'assets/fondo-escritorio.webp',iniciar:iniciar,parar:parar};
})();
