/* Juego 3 · ¡Bolas de nieve al elfo! */
(function(){
'use strict';
var S=window.Somos, Sonido=S.Sonido;
var DURACION=20;
// agujero del muñeco dentro de tablero.webp (600 x 863)
var AGUJERO={x:296.3/600,y:327.4/863,rx:81.5/600,ry:86/863};
var st=null;
var BOLAS='<b></b><b></b><b></b><b></b><b></b><b></b>';
function NV_LUCES(){ var col=['#ff5a6a','#ffd23f','#4cd07d','#4aa8ff','#ff9a3d'], b='', n=15; for(var i=0;i<=n;i++){var x=i/n*100, y=3+Math.sin(i/n*Math.PI)*0+(1-Math.pow(2*i/n-1,2))*0+ (Math.pow(2*i/n-1,2)*-7+7); b+='<i style="left:'+x.toFixed(1)+'%;top:'+(y*5).toFixed(1)+'%;--c:'+col[i%5]+';animation-delay:'+(-i*.37).toFixed(2)+'s"></i>';}
  return '<div class="nv-luces" aria-hidden="true"><svg viewBox="0 0 100 20" preserveAspectRatio="none"><path d="M-1 3 Q50 17 101 3" fill="none" vector-effect="non-scaling-stroke"/></svg>'+b+'</div>'; }
var PARES=[{n:'assets/elfo.webp',r:'assets/elfo-risa.webp'},{n:'assets/elfa.webp',r:'assets/elfa-risa.webp'}];   // un elfo y una elfa se turnan
function mensaje(p){
  if(p<4)return{t:'¡Qué risas nos hemos echado!',m:'Cada bola de nieve ha sacado una sonrisa a los elfos. ¡Ha sido un juego precioso!'};
  if(p<8)return{t:'¡Muy buena puntería!',m:'Los elfos se han reído un montón con tus bolas de nieve y quieren jugar otra vez.'};
  if(p<12)return{t:'¡Puntería del Polo Norte!',m:'Qué manera de lanzar. El muñeco de nieve y el elfo no paran de reír.'};
  return{t:'¡Eres la estrella de la nieve!',m:'Menuda puntería mágica. Los elfos te aplauden y Santa quiere contarlo en todo el Polo Norte.'};
}
function iniciar(ctx){
  var esc=document.createElement('div'); esc.className='nieve-escena';
  var tb=document.createElement('div'); tb.className='tablero';
  tb.innerHTML='<div class="caja"><img class="elfo" src="assets/elfo.webp" alt="" draggable="false"></div><img class="marco" src="assets/tablero.webp" alt="Tablero de feria pintado con un muñeco de nieve" draggable="false"><div class="risa" aria-hidden="true">¡Ji, ji, ji!</div>';
  esc.insertAdjacentHTML('afterbegin',NV_LUCES()); esc.appendChild(tb); esc.insertAdjacentHTML('beforeend','<div class="nv-suelo" aria-hidden="true"><i class="nv-monton a"></i><i class="nv-monton b"></i><div class="nv-pila izq">'+BOLAS+'</div><div class="nv-pila der">'+BOLAS+'</div></div>');
  var cv=document.createElement('canvas'); cv.className='canvas-juego'; cv.style.pointerEvents='none'; esc.appendChild(cv);
  ctx.cuerpo.appendChild(esc);
  var ayuda=document.createElement('div'); ayuda.className='ayuda-juego'; ayuda.textContent='Toca para lanzar bolas de nieve'; ctx.cuerpo.appendChild(ayuda);
  var elfo=tb.querySelector('.elfo'), risa=tb.querySelector('.risa'), c=cv.getContext('2d');
  // precarga de la imagen del elfo riendo
  var pre=new Image(); pre.src='assets/elfo-risa.webp'; var pre2=new Image(); pre2.src='assets/elfa-risa.webp'; var pre3=new Image(); pre3.src='assets/elfa.webp';
  st={ctx:ctx,esc:esc,tb:tb,elfo:elfo,risa:risa,cv:cv,c:c,W:0,H:0,estado:'oculto',tEst:0,dur:0,gap:0.9,puntos:0,t:0,bolas:[],manchas:[],acabado:false,raf:0,last:performance.now(),ultimo:0,pre:pre,par:PARES[0],k:0};
  function ajusta(){var d=Math.min(window.devicePixelRatio||1,2); var r=cv.getBoundingClientRect(); st.W=r.width; st.H=r.height; cv.width=r.width*d; cv.height=r.height*d; c.setTransform(d,0,0,d,0,0);}
  ajusta(); st.ajusta=ajusta; window.addEventListener('resize',ajusta);
  st.fn=function(e){
    if(st.acabado)return; if(e.target.closest&&e.target.closest('button'))return;
    var ahora=performance.now(); if(ahora-st.ultimo<160)return; st.ultimo=ahora; ayuda.classList.add('oculta');
    lanza(e.clientX,e.clientY);
  };
  esc.addEventListener('pointerdown',st.fn);
  ctx.a('❄️ 0'); ctx.b('⏱ '+DURACION+' s');
  st.raf=requestAnimationFrame(bucle);
}
function posAgujero(){var r=st.tb.getBoundingClientRect(),cr=st.cv.getBoundingClientRect(); return{x:r.left-cr.left+AGUJERO.x*r.width,y:r.top-cr.top+AGUJERO.y*r.height,rx:AGUJERO.rx*r.width,ry:AGUJERO.ry*r.height};}
function lanza(cx,cy){
  var cr=st.cv.getBoundingClientRect(); var tx=cx-cr.left,ty=cy-cr.top;
  var sx=st.W*(.5+(Math.random()-.5)*.06), sy=st.H+24;
  st.bolas.push({sx:sx,sy:sy,tx:tx,ty:ty,t:0,dur:.34,arco:Math.max(60,st.H*.16)});
  Sonido.silbido();
}
function elfoVisible(){return st.estado==='arriba'||st.estado==='risa'||(st.estado==='sube'&&st.tEst>.12)||(st.estado==='baja'&&st.tEst<.1);}
function llega(b){
  var h=posAgujero(); var dx=(b.tx-h.x)/(h.rx*1.12), dy=(b.ty-h.y)/(h.ry*1.12);
  if(elfoVisible()&&dx*dx+dy*dy<=1){ golpe(b); }
  else{ st.manchas.push({x:b.tx,y:b.ty,l:1.4,r:16+Math.random()*8,g:Array.apply(null,Array(7)).map(function(){return{a:Math.random()*6.283,d:8+Math.random()*22,r:2+Math.random()*4};})}); Sonido.plaf(); }
}
function golpe(b){
  // cada bola que acierta mientras el elfo está asomado cuenta; la risa se alarga un poco con cada golpe, con un tope
  st.puntos++;
  // los golpes NO alargan el tiempo del elfo: tiene su tiempo fijo (st.limite) y se esconde aunque le sigan dando
  if(st.estado!=='risa'){st.estado='risa'; st.tEst=0;}
  st.elfo.classList.remove('baja');
  st.elfo.src=st.par.r; st.elfo.classList.add('sube');
  st.risa.classList.add('on'); Sonido.plaf(); setTimeout(Sonido.risa.bind(Sonido),90);
  var h=posAgujero(); st.manchas.push({x:h.x,y:h.y,l:.9,r:30,g:Array.apply(null,Array(10)).map(function(){return{a:Math.random()*6.283,d:20+Math.random()*50,r:3+Math.random()*5};})});
  st.ctx.a('❄️ '+st.puntos);
}
function cambia(e){st.estado=e; st.tEst=0;}
function bucle(now){
  if(!st)return;
  var dt=Math.min((now-st.last)/1000,.05); st.last=now;
  if(!st.acabado){
    st.t+=dt; st.tEst+=dt; if(st.estado==='sube'||st.estado==='arriba'||st.estado==='risa')st.vivo=(st.vivo||0)+dt;
    st.ctx.b('⏱ '+Math.max(0,Math.ceil(DURACION-st.t))+' s');
    var el=st.elfo;
    switch(st.estado){
      case 'oculto': if(st.tEst>=st.gap){ st.k=(st.k+1)%2; st.par=PARES[st.k]; el.src=st.par.n; cambia('sube'); el.classList.remove('baja'); el.classList.add('sube'); st.dur=Math.max(.8,1.9-st.t*.026)*(.65+Math.random()*.7); st.vivo=0; st.limite=.28+st.dur;} break;
      case 'sube': if(st.tEst>.28)cambia('arriba'); break;
      case 'arriba': if(st.vivo>=st.limite){cambia('baja'); el.classList.add('baja'); el.classList.remove('sube');} break;
      case 'risa': if(st.vivo>=Math.max(st.limite,.45)&&st.tEst>=.3||st.vivo>=st.limite+.3){st.risa.classList.remove('on'); cambia('baja'); el.classList.add('baja'); el.classList.remove('sube');} break;
      case 'baja': if(st.tEst>.24){cambia('oculto'); st.gap=.35+Math.random()*.9;} break;
    }
    if(st.t>=DURACION){
      st.acabado=true; var m=mensaje(st.puntos);
      el.classList.add('baja'); el.classList.remove('sube'); st.risa.classList.remove('on');
      setTimeout(function(){ if(!st)return; st.ctx.fin({titulo:m.t,puntos:'❄️ '+st.puntos+(st.puntos===1?' bola certera':' bolas certeras'),mensaje:m.m}); },600);
    }
  }
  // dibujo
  var c=st.c; c.clearRect(0,0,st.W,st.H);
  for(var i=st.manchas.length-1;i>=0;i--){var m=st.manchas[i]; m.l-=dt; if(m.l<=0){st.manchas.splice(i,1);continue;}
    var a=Math.min(1,m.l/.8); c.globalAlpha=a; c.fillStyle='#fff'; c.beginPath(); c.arc(m.x,m.y,m.r*(1+(1.4-m.l)*.3),0,6.283); c.fill();
    m.g.forEach(function(g){c.beginPath(); c.arc(m.x+Math.cos(g.a)*g.d*(1+(1.4-m.l)*.5),m.y+Math.sin(g.a)*g.d*(1+(1.4-m.l)*.5),g.r,0,6.283); c.fill();});
    c.globalAlpha=1;}
  for(var j=st.bolas.length-1;j>=0;j--){var b=st.bolas[j]; b.t+=dt; var u=Math.min(1,b.t/b.dur);
    var x=b.sx+(b.tx-b.sx)*u, y=b.sy+(b.ty-b.sy)*u-b.arco*4*u*(1-u); var r=(1-u*.55)*Math.max(14,st.W*.025);
    var g=c.createRadialGradient(x-r*.3,y-r*.3,r*.1,x,y,r); g.addColorStop(0,'#ffffff'); g.addColorStop(.55,'#e4eefb'); g.addColorStop(1,'#a3bfe6');
    c.fillStyle=g; c.shadowColor='rgba(0,0,30,.4)'; c.shadowBlur=6; c.beginPath(); c.arc(x,y,r,0,6.283); c.fill(); c.shadowColor='transparent';
    if(u>=1){st.bolas.splice(j,1); llega(b);} }
  st.raf=requestAnimationFrame(bucle);
}
function parar(){ if(!st)return; cancelAnimationFrame(st.raf); window.removeEventListener('resize',st.ajusta); st=null; }
S.Juegos.nieve={titulo:'Diversión en la nieve',iniciar:iniciar,parar:parar};
})();
