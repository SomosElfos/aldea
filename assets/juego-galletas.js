/* Juego · Cocina de Mamá Noel (decora galletas y hornéalas en un minuto) */
(function(){
'use strict';
var S=window.Somos, Sonido=S.Sonido;
var DURACION=60;
var ING=[
  {id:'rosa',     tipo:'glaseado', nombre:'Glaseado rosa',     color:'#ff86bd', borde:'#e0569a'},
  {id:'blanco',   tipo:'glaseado', nombre:'Glaseado blanco',   color:'#fbfbff', borde:'#cfd6ea'},
  {id:'choco',    tipo:'glaseado', nombre:'Chocolate',         color:'#6e3b1e', borde:'#4a2410'},
  {id:'verde',    tipo:'glaseado', nombre:'Glaseado verde',    color:'#4fcf78', borde:'#25a052'},
  {id:'fideos',   tipo:'topping',  nombre:'Fideos rojos y verdes'},
  {id:'estrellas',tipo:'topping',  nombre:'Estrellas de azúcar'},
  {id:'bastones', tipo:'topping',  nombre:'Bastoncitos de caramelo'},
  {id:'perlas',   tipo:'topping',  nombre:'Perlas doradas'},
  {id:'corazones',tipo:'topping',  nombre:'Corazones rojos'},
  {id:'cereza',   tipo:'topping',  nombre:'Cereza'}
];
var POR_ID={}; ING.forEach(function(i){POR_ID[i.id]=i;});
var st=null, imgHorno=null;

/* ---------- dibujo ---------- */
function rnd(seed){var s=seed%2147483647; if(s<=0)s+=2147483646; return function(){s=s*16807%2147483647; return (s-1)/2147483646;};}
function estrella(c,x,y,r,col,borde){c.beginPath(); for(var i=0;i<10;i++){var a=-Math.PI/2+i*Math.PI/5,rr=i%2?r*.45:r; c.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr);} c.closePath(); c.fillStyle=col; c.fill(); if(borde){c.lineWidth=Math.max(1,r*.12); c.strokeStyle=borde; c.stroke();}}
function corazon(c,x,y,r,rot){c.save(); c.translate(x,y); c.rotate(rot); c.beginPath(); c.moveTo(0,r*.35); c.bezierCurveTo(-r*1.1,-r*.35,-r*.45,-r*1.05,0,-r*.42); c.bezierCurveTo(r*.45,-r*1.05,r*1.1,-r*.35,0,r*.35); c.closePath();
  c.fillStyle='#e8192c'; c.fill(); c.fillStyle='rgba(255,255,255,.45)'; c.beginPath(); c.arc(-r*.32,-r*.42,r*.16,0,6.283); c.fill(); c.restore();}
function baston(c,x,y,r,rot){c.save(); c.translate(x,y); c.rotate(rot); c.lineCap='round';
  c.beginPath(); c.moveTo(0,r); c.lineTo(0,-r*.35); c.arc(r*.38,-r*.35,r*.38,Math.PI,0); c.lineWidth=r*.36; c.strokeStyle='#ffffff'; c.stroke();
  c.setLineDash([r*.2,r*.22]); c.strokeStyle='#e01e2e'; c.lineWidth=r*.36; c.stroke(); c.setLineDash([]);
  c.lineWidth=Math.max(1,r*.06); c.strokeStyle='rgba(120,0,10,.35)'; c.restore();}
function perla(c,x,y,r){var g=c.createRadialGradient(x-r*.35,y-r*.35,r*.1,x,y,r); g.addColorStop(0,'#fff6c8'); g.addColorStop(.45,'#ffd34d'); g.addColorStop(1,'#c88a06'); c.fillStyle=g; c.beginPath(); c.arc(x,y,r,0,6.283); c.fill();}
function cereza(c,x,y,r){
  c.strokeStyle='#3d7a1e'; c.lineWidth=Math.max(1.5,r*.14); c.lineCap='round'; c.beginPath(); c.moveTo(x+r*.1,y-r*.7); c.quadraticCurveTo(x+r*.3,y-r*1.4,x+r*.75,y-r*1.55); c.stroke();
  c.fillStyle='#48a32a'; c.beginPath(); c.ellipse(x+r*.62,y-r*1.38,r*.36,r*.16,-.5,0,6.283); c.fill();
  var g=c.createRadialGradient(x-r*.35,y-r*.35,r*.1,x,y,r); g.addColorStop(0,'#ff8a8a'); g.addColorStop(.4,'#e3122a'); g.addColorStop(1,'#8e0012'); c.fillStyle=g; c.beginPath(); c.arc(x,y,r,0,6.283); c.fill();
  c.fillStyle='rgba(255,255,255,.75)'; c.beginPath(); c.ellipse(x-r*.35,y-r*.38,r*.22,r*.13,-.6,0,6.283); c.fill();}
function base(c,x,y,r,horneada){
  c.save(); c.shadowColor='rgba(40,15,0,.45)'; c.shadowBlur=r*.18; c.shadowOffsetY=r*.07;
  var g=c.createRadialGradient(x-r*.2,y-r*.25,r*.2,x,y,r); g.addColorStop(0,horneada?'#f0b664':'#f4cf8e'); g.addColorStop(.75,horneada?'#d48b3a':'#e2ad62'); g.addColorStop(1,horneada?'#a8601f':'#c48a43');
  function borde(cy,k){c.beginPath(); for(var i=0;i<=48;i++){var a=i/48*6.283, rr=r*k*(1+Math.sin(a*7)*.018); c.lineTo(x+Math.cos(a)*rr,cy+Math.sin(a)*rr);} c.closePath();}
  c.fillStyle=horneada?'#8f4f18':'#b27a3a'; borde(y+r*.09,1); c.fill(); c.shadowColor='transparent';
  c.fillStyle=g; borde(y,1); c.fill();
  var g3=c.createRadialGradient(x,y,r*.55,x,y,r); g3.addColorStop(0,'rgba(190,110,40,0)'); g3.addColorStop(1,horneada?'rgba(150,70,15,.5)':'rgba(180,110,40,.35)'); c.fillStyle=g3; borde(y,1); c.fill();
  c.fillStyle='rgba(255,250,230,.35)'; c.beginPath(); c.ellipse(x-r*.35,y-r*.42,r*.28,r*.12,-.5,0,6.283); c.fill(); c.restore();
  var R=rnd(7); c.fillStyle='rgba(140,80,20,.28)'; for(var k=0;k<18;k++){var a2=R()*6.283,d=Math.sqrt(R())*r*.9; c.beginPath(); c.arc(x+Math.cos(a2)*d,y+Math.sin(a2)*d,r*.025,0,6.283); c.fill();}
}
function glaseado(c,x,y,r,ing){
  var rr=r*.84; c.save();
  c.beginPath(); for(var i=0;i<=60;i++){var a=i/60*6.283, w=rr*(1+Math.sin(a*5)*.04+Math.sin(a*9+1)*.025); c.lineTo(x+Math.cos(a)*w,y+Math.sin(a)*w);} c.closePath();
  c.fillStyle=ing.color; c.fill(); c.lineWidth=Math.max(1.5,r*.035); c.strokeStyle=ing.borde; c.stroke();
  c.clip(); var g=c.createRadialGradient(x-rr*.4,y-rr*.45,rr*.05,x-rr*.3,y-rr*.35,rr*.9); g.addColorStop(0,'rgba(255,255,255,.55)'); g.addColorStop(.5,'rgba(255,255,255,.08)'); g.addColorStop(1,'rgba(255,255,255,0)'); c.fillStyle=g; c.fillRect(x-rr,y-rr,rr*2,rr*2);
  c.restore();
}
// posiciones fijas por tipo para que no se pisen
function sitios(seed,n,r0,r1,ang0,ang1){var R=rnd(seed),p=[]; for(var i=0;i<n;i++){var a=ang0+(ang1-ang0)*(i+.2+R()*.6)/n, d=r0+(r1-r0)*(.25+R()*.75); p.push([Math.cos(a)*d,Math.sin(a)*d,R()]);} return p;}
function toppings(c,x,y,r,lista){
  var tops=lista.filter(function(id){return POR_ID[id].tipo==='topping'&&id!=='cereza';});
  var conCereza=lista.indexOf('cereza')>=0;
  var r0=conCereza?.3:.08, n=tops.length||1;
  tops.forEach(function(id,k){
    var a0=k/n*6.283+.4, a1=(k+1)/n*6.283+.4;
    if(id==='fideos'){var p=sitios(11+k,Math.round(30/n)+6,r*r0,r*.68,a0,a1); p.forEach(function(q,i){c.save(); c.translate(x+q[0],y+q[1]); c.rotate(q[2]*6.283); c.fillStyle=i%2?'#e31b2c':'#1aa64a'; var L=r*.13,Wd=r*.045; c.beginPath(); c.moveTo(-L/2+Wd/2,-Wd/2); c.arcTo(L/2,-Wd/2,L/2,Wd/2,Wd/2); c.arcTo(L/2,Wd/2,-L/2,Wd/2,Wd/2); c.arcTo(-L/2,Wd/2,-L/2,-Wd/2,Wd/2); c.arcTo(-L/2,-Wd/2,L/2,-Wd/2,Wd/2); c.fill(); c.restore();});}
    if(id==='estrellas'){sitios(21+k,Math.round(9/n)+2,r*(r0+.04),r*.64,a0,a1).forEach(function(q){estrella(c,x+q[0],y+q[1],r*.1,'#ffd23a','#d99a00');});}
    if(id==='perlas'){sitios(31+k,Math.round(16/n)+3,r*r0,r*.68,a0,a1).forEach(function(q){perla(c,x+q[0],y+q[1],r*.05);});}
    if(id==='corazones'){sitios(41+k,Math.round(7/n)+2,r*(r0+.05),r*.62,a0,a1).forEach(function(q){corazon(c,x+q[0],y+q[1],r*.11,q[2]-.5);});}
    if(id==='bastones'){sitios(51+k,Math.round(5/n)+1,r*(r0+.08),r*.58,a0,a1).forEach(function(q){baston(c,x+q[0],y+q[1],r*.15,q[2]*2-1);});}
  });
  if(conCereza)cereza(c,x,y+r*.04,r*.17);
}
function galleta(c,x,y,r,lista,horneada){
  base(c,x,y,r,horneada);
  var gl=lista.filter(function(id){return POR_ID[id].tipo==='glaseado';})[0];
  if(gl)glaseado(c,x,y,r,POR_ID[gl]);
  toppings(c,x,y,r,lista);
}
function icono(ing,px){
  var cv=document.createElement('canvas'),d=Math.min(window.devicePixelRatio||1,2); cv.width=cv.height=px*d; cv.style.width=cv.style.height=px+'px';
  var c=cv.getContext('2d'); c.scale(d,d); var r=px/2;
  // cuenco
  var g=c.createLinearGradient(0,r*.6,0,px); g.addColorStop(0,'#ffffff'); g.addColorStop(1,'#d9e2f2');
  c.fillStyle='rgba(0,0,30,.18)'; c.beginPath(); c.ellipse(r,px*.86,r*.82,r*.14,0,0,6.283); c.fill();
  c.fillStyle=g; c.beginPath(); c.moveTo(px*.08,r*1.02); c.quadraticCurveTo(r,px*1.08,px*.92,r*1.02); c.closePath(); c.fill();
  c.strokeStyle='#c41e2d'; c.lineWidth=px*.035; c.beginPath(); c.moveTo(px*.12,r*1.12); c.quadraticCurveTo(r,px*.98,px*.88,r*1.12); c.stroke();
  if(ing.tipo==='glaseado'){c.fillStyle=ing.color; c.beginPath(); c.ellipse(r,r*1.02,r*.84,r*.3,0,0,6.283); c.fill(); c.beginPath(); c.moveTo(r*.45,r*.95); c.quadraticCurveTo(r*.7,r*.25,r,r*.35); c.quadraticCurveTo(r*1.3,r*.25,r*1.55,r*.95); c.closePath(); c.fill();
    c.strokeStyle=ing.borde; c.lineWidth=1.5; c.stroke(); c.fillStyle='rgba(255,255,255,.6)'; c.beginPath(); c.ellipse(r*.8,r*.6,r*.12,r*.07,-.6,0,6.283); c.fill();}
  else{c.save(); c.beginPath(); c.rect(0,0,px,r*1.05); c.clip();
    var cx=r,cy=r*.9;
    if(ing.id==='fideos'){var R=rnd(5); for(var i=0;i<16;i++){c.save(); c.translate(cx+(R()-.5)*r*1.2,cy+(R()-.5)*r*.5); c.rotate(R()*6.28); c.fillStyle=i%2?'#e31b2c':'#1aa64a'; c.fillRect(-r*.12,-r*.04,r*.24,r*.08); c.restore();}}
    if(ing.id==='estrellas'){estrella(c,cx-r*.38,cy,r*.22,'#ffd23a','#d99a00'); estrella(c,cx+r*.38,cy+r*.02,r*.22,'#ffd23a','#d99a00'); estrella(c,cx,cy-r*.22,r*.26,'#ffd23a','#d99a00');}
    if(ing.id==='bastones'){baston(c,cx-r*.3,cy,r*.34,-.3); baston(c,cx+r*.3,cy-r*.02,r*.34,.35);}
    if(ing.id==='perlas'){[[-.45,.05],[-.15,.08],[.15,.06],[.45,.05],[-.3,-.2],[0,-.18],[.3,-.2],[0,-.42]].forEach(function(q){perla(c,cx+q[0]*r,cy+q[1]*r,r*.16);});}
    if(ing.id==='corazones'){corazon(c,cx-r*.33,cy,r*.26,-.3); corazon(c,cx+r*.33,cy,r*.26,.3); corazon(c,cx,cy-r*.25,r*.28,0);}
    if(ing.id==='cereza'){cereza(c,cx,cy-r*.02,r*.36);}
    c.restore();}
  return cv;
}

/* ---------- recetas ---------- */
function receta(n){
  if(n===0)return['rosa','fideos','cereza'];
  var R=Math.random, gl=['rosa','blanco','choco','verde'][Math.floor(R()*4)];
  var tops=['fideos','estrellas','bastones','perlas','corazones','cereza'].sort(function(){return R()-.5;});
  var k=n<2?2:(R()<.55?2:3);
  if(gl==='blanco'){} 
  return [gl].concat(tops.slice(0,k));
}
function nombreLista(l){return l.map(function(id){return POR_ID[id].nombre;});}

function mensaje(n){
  if(n<3)return{t:'¡Qué galletas tan bonitas!',m:'Mamá Noel dice que cada galleta hecha con cariño es la más rica del Polo Norte. ¡Gracias por ayudar en la cocina!'};
  if(n<6)return{t:'¡Qué bien huele la cocina!',m:'Las galletas han salido doradas y riquísimas. Los elfos ya se están relamiendo.'};
  if(n<10)return{t:'¡Repostería de primera!',m:'Mamá Noel está encantada con tus galletas. ¡Qué manos tan mágicas!'};
  return{t:'¡Estrella de la cocina!',m:'Has llenado la bandeja de galletas mágicas. Mamá Noel te guarda la más grande con un vaso de leche.'};
}

/* ---------- juego ---------- */
function iniciar(ctx){
  if(!imgHorno){imgHorno=new Image(); imgHorno.src='assets/horno.webp';}
  var cuerpo=ctx.cuerpo;
  var raiz=document.createElement('div'); raiz.className='cocina';
  raiz.innerHTML='<div class="cocina-escena"><canvas class="cocina-canvas"></canvas>'+
    '<div class="pedido" aria-live="polite"><div class="pedido-titulo">Pedido nº <span class="pedido-num">1</span></div><div class="pedido-cuerpo"><canvas class="pedido-galleta"></canvas><ul class="pedido-lista"></ul></div></div>'+
    '<div class="cocina-aviso" aria-live="polite"></div></div>'+
    '<div class="bandeja" role="group" aria-label="Ingredientes"></div>';
  cuerpo.appendChild(raiz);
  var ayuda=document.createElement('div'); ayuda.className='ayuda-juego ayuda-arriba'; ayuda.textContent='Toca los ingredientes del pedido para decorar la galleta'; raiz.querySelector('.cocina-escena').appendChild(ayuda);
  var bandeja=raiz.querySelector('.bandeja');
  ING.forEach(function(ing){
    var b=document.createElement('button'); b.type='button'; b.className='ingrediente'; b.setAttribute('data-ing',ing.id);
    b.appendChild(icono(ing,46)); var t=document.createElement('span'); t.textContent=ing.nombre; b.appendChild(t);
    b.addEventListener('click',function(){tocar(ing.id,b);}); bandeja.appendChild(b);
  });
  var cv=raiz.querySelector('.cocina-canvas'), c=cv.getContext('2d');
  st={ctx:ctx,raiz:raiz,cv:cv,c:c,ayuda:ayuda,aviso:raiz.querySelector('.cocina-aviso'),W:0,H:0,t:0,hechas:0,n:0,rec:null,puestos:[],
      estado:'llega',tEst:0,hornadas:[],copos:[],chispas:[],acabado:false,raf:0,last:performance.now(),pops:[]};
  function ajusta(){var d=Math.min(window.devicePixelRatio||1,2),r=cv.getBoundingClientRect(); st.W=r.width; st.H=r.height; cv.width=r.width*d; cv.height=r.height*d; c.setTransform(d,0,0,d,0,0); geo(); pintaPedido();}
  st.ajusta=ajusta; window.addEventListener('resize',ajusta);
  nuevoPedido(); ajusta();
  ctx.a('🍪 0'); ctx.b('⏱ '+DURACION+' s');
  st.raf=requestAnimationFrame(bucle);
}
function geo(){
  var W=st.W,H=st.H, movil=W<700;
  var hH=Math.min(H*(movil?.5:.66),W*(movil?.42:.3)); var hW=hH*456/520;
  st.horno={x:W-hW-(movil?4:W*.04),y:H-hH-(movil?H*.04:H*.06),w:hW,h:hH};
  st.cintaY=st.horno.y+hH*.6; st.cintaX1=st.horno.x+hW*.16;
  st.r=Math.min(movil?W*.2:W*.1,H*.2,(st.cintaX1)*.22);
  st.px=movil?Math.max(st.r+10,st.cintaX1*.42):Math.max(W*.36,st.r+20); st.py=st.cintaY-st.r*.35;
}
function nuevoPedido(){
  st.rec=receta(st.n); st.puestos=[]; st.n++;
  st.raiz.querySelector('.pedido-num').textContent=st.n;
  pintaPedido();
}
function pintaPedido(){
  if(!st||!st.rec)return;
  var pc=st.raiz.querySelector('.pedido-galleta'), d=Math.min(window.devicePixelRatio||1,2), px=pc.getBoundingClientRect().width||84;
  pc.width=pc.height=px*d; var c=pc.getContext('2d'); c.setTransform(d,0,0,d,0,0); c.clearRect(0,0,px,px); galleta(c,px/2,px/2+2,px*.44,st.rec,false);
  var ul=st.raiz.querySelector('.pedido-lista'); ul.innerHTML='';
  st.rec.forEach(function(id){var li=document.createElement('li'); li.textContent=POR_ID[id].nombre; if(st.puestos.indexOf(id)>=0)li.className='hecho'; ul.appendChild(li);});
}
function aviso(t){st.aviso.textContent=t; st.aviso.classList.remove('on'); void st.aviso.offsetWidth; st.aviso.classList.add('on');}
function tocar(id,b){
  if(!st||st.acabado)return; st.ayuda.classList.add('oculta');
  if(st.estado!=='decorar'){return;}
  if(st.puestos.indexOf(id)>=0){aviso('¡Ese ya está puesto!'); return;}
  if(st.rec.indexOf(id)<0){b.classList.remove('mal'); void b.offsetWidth; b.classList.add('mal'); Sonido.fallo(); aviso('¡Esa no va en esta galleta!'); return;}
  st.puestos.push(id); Sonido.moneda(); b.classList.remove('bien'); void b.offsetWidth; b.classList.add('bien');
  for(var i=0;i<10;i++){var a=Math.random()*6.283,v=60+Math.random()*120; st.chispas.push({x:st.px,y:st.py-st.r*.2,vx:Math.cos(a)*v,vy:Math.sin(a)*v-80,l:.6});}
  pintaPedido();
  if(st.puestos.length===st.rec.length){st.estado='cinta'; st.tEst=0; aviso('¡Lista! Al horno'); Sonido.campanita();}
}
function bucle(now){
  if(!st)return;
  var dt=Math.min((now-st.last)/1000,.05); st.last=now; st.tEst+=dt;
  if(!st.acabado){
    st.t+=dt; st.ctx.b('⏱ '+Math.max(0,Math.ceil(DURACION-st.t))+' s');
    if(st.t>=DURACION){st.acabado=true; var m=mensaje(st.hechas); setTimeout(function(){if(!st)return; st.ctx.fin({titulo:m.t,puntos:'🍪 '+st.hechas+(st.hechas===1?' galleta horneada':' galletas horneadas'),mensaje:m.m});},700);}
  }
  var c=st.c,W=st.W,H=st.H,h=st.horno; c.clearRect(0,0,W,H);
  // cinta
  var y=st.cintaY, x1=st.cintaX1, ch=Math.max(16,st.r*.32);
  c.fillStyle='#5b5f6e'; c.fillRect(0,y-2,x1,ch+4);
  c.fillStyle='#2d303a'; c.fillRect(0,y,x1,ch);
  var off=(st.t*90)%28; c.fillStyle='#454957'; for(var xx=-28+off;xx<x1;xx+=28){c.fillRect(xx,y+2,14,ch-4);}
  c.fillStyle='#8a8fa0'; for(var rx=12;rx<x1;rx+=Math.max(40,x1/8)){c.beginPath(); c.arc(rx,y+ch+6,6,0,6.283); c.fill();}
  c.fillStyle='rgba(255,255,255,.18)'; c.fillRect(0,y-2,x1,3);
  // galleta en juego
  var gx=st.px, gy=st.py;
  if(st.estado==='llega'){var u=Math.min(1,st.tEst/.55); gx=-st.r+(st.px+st.r)*(1-Math.pow(1-u,3)); if(u>=1){st.estado='decorar'; st.tEst=0;}}
  if(st.estado==='cinta'){var u2=Math.min(1,st.tEst/1.0); var e=u2*u2*(3-2*u2); gx=st.px+(x1+st.r*.4-st.px)*e;
    if(u2>=1){st.hornadas.push({t:0,rec:st.rec.slice()}); st.hechas++; st.ctx.a('🍪 '+st.hechas); st.estado='llega'; st.tEst=0; if(!st.acabado)nuevoPedido();}}
  var esc=st.estado==='cinta'?Math.max(.0,1-Math.max(0,(gx-(x1-st.r*1.2))/(st.r*1.6))):1;
  if(st.estado==='cinta'&&gx>x1-st.r*1.4){c.save(); c.beginPath(); c.rect(0,0,x1+2,H); c.clip();}
  galleta(c,gx,gy,st.r,st.estado==='llega'?[]:(st.estado==='cinta'?st.rec:st.puestos),false);
  if(st.estado==='cinta'&&gx>x1-st.r*1.4)c.restore();
  // horno
  var calor=0; st.hornadas.forEach(function(o){o.t+=dt; calor=Math.max(calor,o.t<1.6?Math.sin(Math.min(1,o.t/1.6)*Math.PI):0);});
  if(imgHorno&&imgHorno.complete&&imgHorno.naturalWidth){
    if(calor>0){var cxh=h.x+h.w*.57,cyh=h.y+h.h*.6,gr=c.createRadialGradient(cxh,cyh,h.w*.05,cxh,cyh,h.w*.75); gr.addColorStop(0,'rgba(255,170,60,'+(.55*calor)+')'); gr.addColorStop(1,'rgba(255,120,30,0)'); c.fillStyle=gr; c.fillRect(h.x-h.w*.3,h.y-h.h*.2,h.w*1.6,h.h*1.4);}
    c.drawImage(imgHorno,h.x,h.y,h.w,h.h);
    if(calor>0){var wx=h.x+h.w*.6,wy=h.y+h.h*.555,wr=h.w*.21, enH=st.hornadas.filter(function(o){return o.t<1.6;})[0]; var g2=c.createRadialGradient(wx,wy,wr*.1,wx,wy,wr); g2.addColorStop(0,'rgba(255,240,160,'+(.85*calor)+')'); g2.addColorStop(1,'rgba(255,150,40,'+(.25*calor)+')'); c.fillStyle=g2; c.beginPath(); c.arc(wx,wy,wr,0,6.283); c.fill();
      // galleta dentro, horneándose
      c.save(); c.beginPath(); c.arc(wx,wy,wr*.92,0,6.283); c.clip(); if(enH){galleta(c,wx,wy+wr*.08,wr*.62,enH.rec,enH.t>.8);} c.fillStyle='rgba(255,170,60,'+(.28*calor)+')'; c.fillRect(wx-wr,wy-wr,wr*2,wr*2); c.restore(); c.globalAlpha=1;
      // ondas de calor
      c.strokeStyle='rgba(255,255,255,'+(.5*calor)+')'; c.lineWidth=3; c.lineCap='round';
      for(var k=0;k<3;k++){var bx=h.x+h.w*(.3+k*.2), by=h.y-6-((st.t*40+k*12)%30); c.beginPath(); c.moveTo(bx,by+18); c.bezierCurveTo(bx-8,by+12,bx+8,by+6,bx,by); c.stroke();}
      c.font='900 '+Math.round(Math.max(18,h.w*.13))+'px Nunito,sans-serif'; c.textAlign='center'; c.lineWidth=6; c.strokeStyle='rgba(60,10,0,.85)'; c.fillStyle='#fff3c4'; c.globalAlpha=Math.min(1,calor*2);
      c.strokeText('¡Al horno!',h.x+h.w*.5,h.y-h.h*.08); c.fillText('¡Al horno!',h.x+h.w*.5,h.y-h.h*.08); c.globalAlpha=1;}
  }
  st.hornadas=st.hornadas.filter(function(o){ if(o.t>=1.6&&!o.ding){o.ding=true; Sonido.campanita(); st.pops.push({x:h.x+h.w*.5,y:h.y,t:0,rec:o.rec});} return o.t<1.7;});
  // galleta horneada que sale volando con brillo
  for(var p=st.pops.length-1;p>=0;p--){var q=st.pops[p]; q.t+=dt; var u3=q.t/1.1; if(u3>=1){st.pops.splice(p,1);continue;}
    var px=q.x-u3*h.w*.4, py=q.y-Math.sin(u3*Math.PI)*h.h*.35-u3*20; c.globalAlpha=1-Math.max(0,(u3-.7)/.3); galleta(c,px,py,st.r*.42,q.rec||[],true); estrella(c,px+st.r*.4,py-st.r*.35,st.r*.14,'#fff6c8'); c.globalAlpha=1;}
  for(var j=st.chispas.length-1;j>=0;j--){var s=st.chispas[j]; s.x+=s.vx*dt; s.y+=s.vy*dt; s.vy+=240*dt; s.l-=dt; if(s.l<=0){st.chispas.splice(j,1);continue;} c.globalAlpha=s.l/.6; estrella(c,s.x,s.y,5,'#ffe27a'); c.globalAlpha=1;}
  st.raf=requestAnimationFrame(bucle);
}
function parar(){if(!st)return; cancelAnimationFrame(st.raf); window.removeEventListener('resize',st.ajusta); st=null;}
S.Juegos.galletas={titulo:'Cocina de Mamá Noel',fondo:'assets/cocina.webp',iniciar:iniciar,parar:parar};
S.Galletas={galleta:galleta,ING:ING};
})();
