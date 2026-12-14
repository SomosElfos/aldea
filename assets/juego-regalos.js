/* Juego 1 · Ayuda a los elfos a recoger los regalos */
(function(){
'use strict';
var S=window.Somos, Sonido=S.Sonido;
var DURACION=30;
var COLORES=[['#d62839','#ffd25a'],['#1f9d57','#fff2c4'],['#f2a81d','#d62839'],['#2f86d6','#ffffff'],['#a04fd6','#ffe27a']];
var st=null;
function rr(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath();}
function regalo(c,o){
  var s=o.s; c.save(); c.translate(o.x,o.y); c.rotate(o.rot);
  var col=o.dorado?['#ffc933','#fff6d0']:COLORES[o.c];
  // caja redondeada con volumen, brillo y sombra suave
  c.shadowColor='rgba(0,0,30,.45)'; c.shadowBlur=s*.25; c.shadowOffsetY=s*.08;
  var g=c.createLinearGradient(-s/2,-s/2,s/2,s/2); g.addColorStop(0,mezcla(col[0],'#ffffff',.28)); g.addColorStop(.55,col[0]); g.addColorStop(1,mezcla(col[0],'#000000',.3));
  c.fillStyle=g; rr(c,-s/2,-s*.42,s,s*.92,s*.16); c.fill(); c.shadowColor='transparent';
  // tapa
  var g2=c.createLinearGradient(0,-s/2-s*.04,0,-s*.28); g2.addColorStop(0,mezcla(col[0],'#ffffff',.35)); g2.addColorStop(1,mezcla(col[0],'#000000',.12));
  c.fillStyle=g2; rr(c,-s*.56,-s*.5,s*1.12,s*.24,s*.1); c.fill();
  // cinta con brillo
  var gc=c.createLinearGradient(-s*.1,0,s*.1,0); gc.addColorStop(0,mezcla(col[1],'#000000',.18)); gc.addColorStop(.45,mezcla(col[1],'#ffffff',.45)); gc.addColorStop(1,mezcla(col[1],'#000000',.18));
  c.fillStyle=gc; c.fillRect(-s*.09,-s*.5,s*.18,s); c.fillStyle=mezcla(col[1],'#000000',.08); c.fillRect(-s*.5,-s*.02,s,s*.15);
  // lazo de dos lazadas con hueco interior
  c.fillStyle=col[1]; c.strokeStyle=mezcla(col[1],'#000000',.35); c.lineWidth=Math.max(1,s*.03);
  [-1,1].forEach(function(k){c.beginPath(); c.moveTo(0,-s*.5); c.bezierCurveTo(k*s*.45,-s*.85,k*s*.5,-s*.42,0,-s*.5); c.fill(); c.stroke();
    c.fillStyle=mezcla(col[1],'#000000',.25); c.beginPath(); c.ellipse(k*s*.2,-s*.6,s*.06,s*.04,k*.6,0,6.283); c.fill(); c.fillStyle=col[1];});
  c.fillStyle=mezcla(col[1],'#ffffff',.3); c.beginPath(); c.arc(0,-s*.5,s*.08,0,6.283); c.fill(); c.stroke();
  // brillo
  c.fillStyle='rgba(255,255,255,.35)'; rr(c,-s*.42,-s*.22,s*.16,s*.4,s*.08); c.fill();
  c.fillStyle='rgba(255,255,255,.8)'; c.beginPath(); c.arc(-s*.33,-s*.27,s*.035,0,6.283); c.fill();
  if(o.dorado){c.fillStyle='#fff'; c.shadowColor='#fff3a0'; c.shadowBlur=s*.3; c.font='900 '+Math.round(s*.38)+'px Nunito,sans-serif'; c.textAlign='center'; c.textBaseline='middle'; c.fillText('★',s*.25,s*.22); c.shadowColor='transparent';}
  c.restore();
}
function mezcla(a,b,t){function h(x){return [parseInt(x.substr(1,2),16),parseInt(x.substr(3,2),16),parseInt(x.substr(5,2),16)];} var A=h(a),B=h(b); return 'rgb('+A.map(function(v,i){return Math.round(v+(B[i]-v)*t);}).join(',')+')';}
function carbon(c,o){
  var s=o.s; c.save(); c.translate(o.x,o.y); c.rotate(o.rot);
  c.shadowColor='rgba(0,0,20,.5)'; c.shadowBlur=8; c.shadowOffsetY=3;
  c.fillStyle='#23232b'; c.beginPath();
  var p=[[-.5,-.1],[-.3,-.45],[.05,-.5],[.45,-.25],[.5,.15],[.25,.48],[-.2,.45],[-.48,.2]];
  p.forEach(function(q,i){var x=q[0]*s,y=q[1]*s; if(i)c.lineTo(x,y); else c.moveTo(x,y);}); c.closePath(); c.fill(); c.shadowColor='transparent';
  c.fillStyle='rgba(255,255,255,.2)'; c.beginPath(); c.moveTo(-.3*s,-.35*s); c.lineTo(0,-.42*s); c.lineTo(-.1*s,-.15*s); c.closePath(); c.fill();
  c.fillStyle='#fff'; c.beginPath(); c.arc(-.12*s,.05*s,s*.06,0,6.283); c.arc(.14*s,.05*s,s*.06,0,6.283); c.fill();
  c.fillStyle='#23232b'; c.beginPath(); c.arc(-.12*s,.06*s,s*.03,0,6.283); c.arc(.14*s,.06*s,s*.03,0,6.283); c.fill();
  c.restore();
}
function saco(c,x,y,w,agita){
  c.save(); c.translate(x+(agita?Math.sin(agita*40)*4:0),y);
  var h=w*1.05;
  c.shadowColor='rgba(0,0,20,.5)'; c.shadowBlur=12; c.shadowOffsetY=5;
  var g=c.createLinearGradient(-w/2,0,w/2,0); g.addColorStop(0,'#b07c46'); g.addColorStop(.5,'#d19a5c'); g.addColorStop(1,'#a2713d');
  c.fillStyle=g; c.beginPath(); c.moveTo(-w*.26,0); c.bezierCurveTo(-w*.62,h*.25,-w*.62,h*.9,-w*.3,h); c.lineTo(w*.3,h); c.bezierCurveTo(w*.62,h*.9,w*.62,h*.25,w*.26,0); c.closePath(); c.fill(); c.shadowColor='transparent';
  c.strokeStyle='rgba(90,50,20,.45)'; c.lineWidth=2; c.setLineDash([5,5]); c.beginPath(); c.moveTo(-w*.2,h*.1); c.lineTo(-w*.28,h*.9); c.stroke(); c.setLineDash([]);
  // boca del saco y lazo
  c.fillStyle='#8a5a2c'; c.beginPath(); c.ellipse(0,0,w*.27,h*.07,0,0,6.283); c.fill();
  c.fillStyle='rgba(255,236,200,.18)'; c.beginPath(); c.ellipse(-w*.16,h*.42,w*.12,h*.3,-.15,0,6.283); c.fill();
  c.fillStyle='#2b8f4e'; c.beginPath(); c.moveTo(-w*.25,h*.66); c.lineTo(-w*.08,h*.7); c.lineTo(-w*.1,h*.86); c.lineTo(-w*.27,h*.82); c.closePath(); c.fill(); c.strokeStyle='rgba(255,240,200,.7)'; c.lineWidth=1.5; c.setLineDash([3,3]); c.stroke(); c.setLineDash([]);
  c.fillStyle='#1f8a4a'; c.beginPath(); c.ellipse(-w*.1,h*.1,w*.11,h*.065,.4,0,6.283); c.ellipse(w*.1,h*.1,w*.11,h*.065,-.4,0,6.283); c.fill();
  c.fillStyle='#ffd34d'; c.beginPath(); c.arc(0,h*.1,w*.04,0,6.283); c.fill();
  // carita
  c.fillStyle='#3b2412'; c.beginPath(); c.arc(-w*.12,h*.52,w*.035,0,6.283); c.arc(w*.12,h*.52,w*.035,0,6.283); c.fill();
  c.strokeStyle='#3b2412'; c.lineWidth=3; c.lineCap='round'; c.beginPath(); c.arc(0,h*.55,w*.1,.15*Math.PI,.85*Math.PI); c.stroke();
  c.fillStyle='rgba(255,120,120,.5)'; c.beginPath(); c.arc(-w*.2,h*.6,w*.05,0,6.283); c.arc(w*.2,h*.6,w*.05,0,6.283); c.fill();
  c.restore();
}

function mensaje(p){
  if(p<8)return{t:'¡Gracias por ayudar!',m:'Cada regalito cuenta y los elfos están encantados contigo. ¡Vuelve a jugar cuando quieras!'};
  if(p<18)return{t:'¡Qué manitas tienes!',m:'Los elfos están muy contentos con tu ayuda. Santa va a oír hablar de ti.'};
  if(p<30)return{t:'¡Eres un elfo de primera!',m:'Qué rapidez y qué cariño al recoger los regalos. ¡Los elfos te aplauden!'};
  return{t:'¡Eres un elfo de oro!',m:'Has llenado el saco de magia. Santa te manda un abrazo enorme y los elfos te dan las gracias de corazón.'};
}

function iniciar(ctx){
  var cv=document.createElement('canvas'); cv.className='canvas-juego'; ctx.cuerpo.appendChild(cv);
  var ayuda=document.createElement('div'); ayuda.className='ayuda-juego ayuda-alta'; ayuda.textContent='Arrastra el saco o usa las flechas para atrapar los regalos y evitar el carbón'; ctx.cuerpo.appendChild(ayuda);
  var c=cv.getContext('2d');
  st={cv:cv,c:c,ctx:ctx,W:0,H:0,items:[],pops:[],chispas:[],copos:[],t:0,puntos:0,sx:0,tx:0,agita:0,spawn:0.6,acabado:false,teclas:{},raf:0,last:performance.now()};
  function ajusta(){var d=Math.min(window.devicePixelRatio||1,2); var r=cv.getBoundingClientRect(); st.W=r.width; st.H=r.height; cv.width=r.width*d; cv.height=r.height*d; c.setTransform(d,0,0,d,0,0); st.unit=Math.max(38,Math.min(66,st.W*.075)); if(!st.sx){st.sx=st.tx=st.W/2;}}
  ajusta(); st.ajusta=ajusta; window.addEventListener('resize',ajusta);
  for(var i=0;i<50;i++)st.copos.push({x:Math.random()*st.W,y:Math.random()*st.H,r:1+Math.random()*2,v:20+Math.random()*30});
  function mueve(e){var r=cv.getBoundingClientRect(); st.tx=Math.max(0,Math.min(st.W,e.clientX-r.left));}
  st.fn={
    down:function(e){mueve(e); try{cv.setPointerCapture(e.pointerId);}catch(_){}; ayuda.classList.add('oculta');},
    move:mueve,
    kd:function(e){var k=e.key; if(k==='ArrowLeft'||k==='ArrowRight'||k==='a'||k==='d'||k==='A'||k==='D'){st.teclas[k.toLowerCase()]=1; e.preventDefault(); ayuda.classList.add('oculta');}},
    ku:function(e){delete st.teclas[e.key.toLowerCase()];}
  };
  cv.addEventListener('pointerdown',st.fn.down); cv.addEventListener('pointermove',st.fn.move);
  window.addEventListener('keydown',st.fn.kd); window.addEventListener('keyup',st.fn.ku);
  ctx.a('🎁 0'); ctx.b('⏱ '+DURACION+' s');
  st.raf=requestAnimationFrame(bucle);
}
function nuevo(){
  var u=st.unit, coal=Math.random()<(.16+Math.min(.1,st.t*.004)), dor=!coal&&Math.random()<.07;
  var s=u*(coal?0.95:(.85+Math.random()*.25));
  st.items.push({x:s+Math.random()*(st.W-2*s),y:-s,s:s,v:st.H*(.32+Math.random()*.2+st.t*.006),rot:(Math.random()-.5)*.6,vr:(Math.random()-.5)*1.4,c:Math.floor(Math.random()*COLORES.length),coal:coal,dorado:dor});
}
function emite(x,y,col,n){for(var i=0;i<n;i++){var a=Math.random()*6.283,v=60+Math.random()*140; st.chispas.push({x:x,y:y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-60,l:.7,col:col});}}
function texto(x,y,t,col){st.pops.push({x:x,y:y,t:t,col:col,l:1});}
function bucle(now){
  if(!st||st.acabado&&!st.fin){return;}
  var dt=Math.min((now-st.last)/1000,.05); st.last=now; var c=st.c,W=st.W,H=st.H;
  if(!st.acabado){
    st.t+=dt;
    var dir=(st.teclas.arrowright||st.teclas.d?1:0)-(st.teclas.arrowleft||st.teclas.a?1:0);
    if(dir)st.tx=Math.max(0,Math.min(W,st.tx+dir*W*.9*dt));
    st.sx+=(st.tx-st.sx)*Math.min(1,dt*14);
    st.spawn-=dt; if(st.spawn<=0){nuevo(); st.spawn=Math.max(.34,.85-st.t*.014)*(.8+Math.random()*.4);}
    var w=st.unit*2.5, sy=H-w*1.05-Math.max(14,H*.025)-6;
    for(var i=st.items.length-1;i>=0;i--){var it=st.items[i]; it.y+=it.v*dt; it.rot+=it.vr*dt;
      if(it.y>sy-it.s*.1&&it.y<sy+w*.35&&Math.abs(it.x-st.sx)<w*.42){
        if(it.coal){st.puntos=Math.max(0,st.puntos-2); st.agita=.35; Sonido.tum(); texto(it.x,sy-10,'¡Carbón!','#ff8a8a'); emite(it.x,sy,'#555',8);}
        else{var g=it.dorado?3:1; st.puntos+=g; Sonido.moneda(); texto(it.x,sy-10,'+'+g,'#ffe27a'); emite(it.x,sy,it.dorado?'#ffd23a':'#fff6c8',it.dorado?16:9);}
        st.items.splice(i,1); ctxHud(); continue;}
      if(it.y>H+it.s)st.items.splice(i,1);}
    if(st.agita>0)st.agita-=dt;
    ctxHud();
    if(st.t>=DURACION){st.acabado=true; st.fin=true; var m=mensaje(st.puntos); setTimeout(function(){ if(!st)return; st.ctx.fin({titulo:m.t,puntos:'🎁 '+st.puntos+(st.puntos===1?' regalo':' regalos'),mensaje:m.m});},500);}
  }
  c.clearRect(0,0,W,H);
  c.fillStyle='#fff'; for(var k=0;k<st.copos.length;k++){var f=st.copos[k]; f.y+=f.v*dt; if(f.y>H)f.y=-4; c.globalAlpha=.6; c.beginPath(); c.arc(f.x,f.y,f.r,0,6.283); c.fill();} c.globalAlpha=1;
  for(var j=0;j<st.items.length;j++){var o=st.items[j]; if(o.coal)carbon(c,o); else regalo(c,o);}
  var w2=st.unit*2.5, ys=H-w2*1.05-Math.max(14,H*.025)-6, dv=st.sx-(st.px==null?st.sx:st.px); if(Math.abs(dv)>.3)st.dir=dv>0?1:-1; st.px=st.sx;
  saco(c,st.sx,ys,w2,st.agita>0?st.agita:0);
  for(var q=st.chispas.length-1;q>=0;q--){var p=st.chispas[q]; p.x+=p.vx*dt; p.y+=p.vy*dt; p.vy+=260*dt; p.l-=dt; if(p.l<=0){st.chispas.splice(q,1);continue;} c.globalAlpha=Math.max(0,p.l/.7); c.fillStyle=p.col; c.beginPath(); c.arc(p.x,p.y,3,0,6.283); c.fill();} c.globalAlpha=1;
  for(var z=st.pops.length-1;z>=0;z--){var t=st.pops[z]; t.y-=50*dt; t.l-=dt*1.3; if(t.l<=0){st.pops.splice(z,1);continue;} c.globalAlpha=Math.min(1,t.l); c.font='900 '+Math.round(st.unit*.55)+'px Nunito,sans-serif'; c.textAlign='center'; c.lineWidth=5; c.strokeStyle='rgba(0,0,30,.8)'; c.strokeText(t.t,t.x,t.y); c.fillStyle=t.col; c.fillText(t.t,t.x,t.y);} c.globalAlpha=1;
  st.raf=requestAnimationFrame(bucle);
}
function ctxHud(){ if(!st)return; st.ctx.a('🎁 '+st.puntos); st.ctx.b('⏱ '+Math.max(0,Math.ceil(DURACION-st.t))+' s'); }
function parar(){
  if(!st)return; cancelAnimationFrame(st.raf); window.removeEventListener('resize',st.ajusta); window.removeEventListener('keydown',st.fn.kd); window.removeEventListener('keyup',st.fn.ku); st=null;
}
S.Juegos.regalos={titulo:'Taller de Santa',fondo:'assets/fondo-escritorio.webp',iniciar:iniciar,parar:parar};
})();
