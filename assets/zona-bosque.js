/* Somos Elfos · Claro del bosque de los elfos: una zona nueva de la aldea con varios minijuegos */
(function(){
'use strict';
var S=window.Somos, $=S.$, Sonido=S.Sonido;
var JUEGOS=[
  {id:'caramelos',icono:'🍬',nombre:'La caramelería de los elfos',txt:'Acierta y llena el cuenco',e:[15,68],m:[24,54]},
  {id:'campanas',icono:'🔔',nombre:'Campanas mágicas',txt:'Repite la melodía',e:[33,68],m:[76,55]},
  {id:'trineo',icono:'🛷',nombre:'El trineo de los renos',txt:'Vuela esquivando nubes',e:[50,67.5],m:[50,67]},
  {id:'arbol',icono:'🎄',nombre:'Decora el árbol',txt:'Recuerda cada adorno',e:[69,68.5],m:[26,90]},
  {id:'puzle',icono:'🎁',nombre:'El regalo revuelto',txt:'Gira las piezas',e:[88,68],m:[74,91]}

];
// chimeneas (humo) y ventanas (brillo) sobre cada ilustración, en % de la imagen
var HUMOS={e:[[72.5,35],[95.5,36],[30.5,25]],m:[[75,19],[87,56],[16.5,60]]};
var TITILAN={e:[[9.5,38],[18,32],[22,52],[32,52],[53,53],[73,46],[90,44],[94,52],[70,59]],m:[[15,22],[53,53],[73,36],[28,64],[22,76],[74,80],[16,76],[83,82]]};
var LUCES={e:[[78.6,40.5],[77.4,45],[80,44.5],[76.6,49.5],[79.2,49],[81.4,49.5],[75.8,54],[78,53.5],[80.3,54.5],[82.2,53.5],[75.2,58.5],[77.6,59],[79.8,58.5],[82.4,59],[83.8,57.5],[76.4,63],[79,64],[81.4,63.5]],
 m:[[73.2,62.3],[71.5,64.5],[75.0,64.3],[69.8,66.8],[72.6,67.1],[75.6,66.6],[77.4,67.6],[68.6,69.4],[71.2,69.6],[74.0,69.2],[76.6,69.8],[78.4,68.9]]};
var CASA_CAR={e:[80.5,96.5,16],m:[50,97.5,30]};   // caramelería: centro x, base y y ancho en % de la ilustración
var IMG={e:{f:'assets/claro-escritorio.webp',w:1280,h:720,fy:.85},m:{f:'assets/claro-mapa-movil.webp',w:720,h:1280,fy:.5}};
var sec=null, construido='';
function construir(){
  sec=document.createElement('section'); sec.id='bosque'; sec.setAttribute('aria-labelledby','bosque-titulo');
  sec.innerHTML='<div class="bq-fondo" aria-hidden="true"></div><div class="bq-pan"><div class="bq-mapa"><img class="bq-img" alt="" draggable="false"><div class="bq-vida" aria-hidden="true"></div><nav class="bq-sitios" aria-label="Juegos del bosque"></nav></div></div><div class="bq-velo" aria-hidden="true"></div>'+
   '<header class="bq-cabecera"><h1 id="bosque-titulo">El claro de los elfos</h1><p class="bq-sub">En lo más profundo del bosque los elfos han preparado sus juegos favoritos</p></header>'+
   '<div class="bq-pasean" aria-hidden="true"></div><p class="bq-pista"><span aria-hidden="true">✨</span> Elige un cartel para jugar</p>';
  document.body.insertBefore(sec,$('#juego'));
  var pas=sec.querySelector('.bq-pasean');
  [['chico','bq-camina1'],['chica','bq-camina2']].forEach(function(c){var d=document.createElement('div'); d.className='bq-elfo '+c[1]; d.style.backgroundImage='url(assets/camina-'+c[0]+'.webp)'; pas.appendChild(d);});
  window.addEventListener('resize',function(){if(sec.classList.contains('visible')){coloca(true); ajustaBosque();}});
}
function ajustaBosque(){
  // si la ilustración se recorta por los lados o por abajo, los carteles se meten hacia dentro para que se vean enteros
  if(!sec)return; var els=[].slice.call(sec.querySelectorAll('.bq-cartel'));
  els.forEach(function(e){e.style.marginLeft='0px'; e.style.marginTop='0px';});
  var W=window.innerWidth,H=window.innerHeight, pista=sec.querySelector('.bq-pista'), pr=pista&&pista.offsetHeight?pista.getBoundingClientRect():null, mr=sec.querySelector('.bq-mapa').getBoundingClientRect(), pan=S.movil(), X0=pan?mr.left:0, X1=pan?mr.right:W;
  for(var it=0;it<8;it++){
    var mov=false;
    els.forEach(function(e){var r=e.getBoundingClientRect(), dx=0, dy=0;
      if(r.left<X0+6)dx=X0+6-r.left; else if(r.right>X1-6)dx=X1-6-r.right;
      if(pr&&pr.top<H&&r.bottom>pr.top-6)dy=pr.top-6-r.bottom; else if(r.bottom>H-6)dy=H-6-r.bottom;
      if(dx){e.style.marginLeft=((parseFloat(e.style.marginLeft)||0)+dx)+'px'; mov=true;}
      if(dy){e.style.marginTop=((parseFloat(e.style.marginTop)||0)+dy)+'px'; mov=true;}});
    var rs=els.map(function(e){return e.getBoundingClientRect();});
    for(var i=0;i<els.length;i++)for(var j=i+1;j<els.length;j++){var a=rs[i],b=rs[j];
      var ox=Math.min(a.right,b.right)-Math.max(a.left,b.left)+6, oy=Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)+6;
      if(ox<=4||oy<=4)continue; mov=true;
      var l=a.left+a.width/2<=b.left+b.width/2?els[i]:els[j], rr=l===els[i]?els[j]:els[i];
      l.style.marginLeft=((parseFloat(l.style.marginLeft)||0)-ox/2)+'px'; rr.style.marginLeft=((parseFloat(rr.style.marginLeft)||0)+ox/2)+'px';
      rs=els.map(function(e){return e.getBoundingClientRect();});}
    if(!mov)break;
  }
}
function lucesArbol(m){
  // lucecitas de colores que parpadean sobre el árbol decorado que hay entre la cabaña de los adornos y la de los regalos
  var vida=sec.querySelector('.bq-vida'), cols=['#ff5a5a','#ffd24a','#6dff8f','#6fb8ff','#ff9ae8','#ffb347'];
  var pts=LUCES[m];
  pts.forEach(function(p,k){var l=document.createElement('span'); l.className='bq-luz-arbol'; l.style.left=p[0]+'%'; l.style.top=p[1]+'%'; l.style.background=cols[k%cols.length]; l.style.color=cols[k%cols.length]; l.style.animationDelay=(-(k*0.37)%2.2)+'s'; l.style.animationDuration=(1.1+(k%4)*0.35)+'s'; vida.appendChild(l);});

}
function lucesCarameleria(m){
  // destello suave de las lucecitas del árbol de la caramelería (solo escritorio/panorama, que usa esa ilustración)
  if(m!=='e')return; var vida=sec.querySelector('.bq-vida');
  var pts=[[10.47,48.4],[10.87,51.35],[12.42,52.71],[14.36,52.34],[15.94,50.33],[17.03,47.43],[5.86,19.03],[8.38,21.7],[11.17,23.31],[14.1,23.58],[16.98,22.57],[19.63,20.29],[21.96,17.03],[24.05,13.27],[11.09,42.43],[12.29,43.63],[13.66,43.56],[14.84,42.29]];
  pts.forEach(function(p,k){var l=document.createElement('span'); l.className='bq-luz-caram'; l.style.left=p[0]+'%'; l.style.top=p[1]+'%'; l.style.animationDelay=(-(k*0.53)%3.1)+'s'; l.style.animationDuration=(2.2+(k%5)*0.45)+'s'; vida.appendChild(l);});
}
var PISTA_PAN_B='<span aria-hidden="true">👈</span> Desliza para ver todo el claro <span aria-hidden="true">👉</span>', PISTA_ELIGE_B='<span aria-hidden="true">✨</span> Elige un cartel para jugar';
function geometria(m){
  // vertical: panorama completo que se recorre con el dedo; apaisado y escritorio: la ilustración cubre la pantalla y los carteles van en % de la ilustración
  var mp=sec.querySelector('.bq-mapa'), pn=sec.querySelector('.bq-pan'), pista=sec.querySelector('.bq-pista'), I=IMG[m], W=window.innerWidth, H=window.innerHeight, pan=S.movil(), w, h, l, t;
  // móvil vertical (ronda 26): el claro entero en una sola pantalla, sin deslizar
  pan=false; var vmapa=(m==='m');
  document.body.classList.toggle('bosque-pan',false); document.body.classList.toggle('bosque-vmapa',vmapa);
  if(vmapa){
    w=W; h=Math.round(w*I.h/I.w); if(h>H){h=H; w=Math.round(h*I.w/I.h);}
    l=Math.round((W-w)/2); t=H-h;
  } else {var s=Math.max(W/I.w,H/I.h); w=I.w*s; h=I.h*s; l=(W-w)/2; t=-(h-H)*(H<=500?.7:I.fy);}
  mp.style.width=w+'px'; mp.style.height=h+'px'; mp.style.left=l+'px'; mp.style.top=t+'px'; mp.style.setProperty('--u',(w/100)+'px');
  if(!pn._ok){pn._ok=true; pn._fr=.5;
    pn.addEventListener('scroll',function(){
      if(!pn.classList.contains('activa'))return; var mx=Math.max(1,pn.scrollWidth-pn.clientWidth); pn._fr=pn.scrollLeft/mx;
      if(pn._swiped||performance.now()<pn._quieto)return;
      if(Math.abs(pn.scrollLeft-pn._ini)>28){pn._swiped=true; if(pista){pista.classList.remove('pan-hint'); pista.innerHTML=PISTA_ELIGE_B;}}
    },{passive:true});
  }
  pn.classList.toggle('activa',pan);
  if(pan){
    if(pn._w!==w){pn._w=w; pn._quieto=performance.now()+400; pn.scrollLeft=Math.round(pn._fr*Math.max(0,w-W)); pn._ini=pn.scrollLeft;}
    if(pista){if(pn._swiped){pista.classList.remove('pan-hint'); pista.innerHTML=PISTA_ELIGE_B;} else {pista.classList.add('pan-hint'); pista.innerHTML=PISTA_PAN_B;}}
  } else {pn._w=0; pn.scrollLeft=0; if(pista){pista.classList.remove('pan-hint'); pista.innerHTML=PISTA_ELIGE_B;}}
}
function coloca(fuerza){
  var m=S.movil()?'m':'e'; geometria(m); if(construido===m&&!fuerza)return; if(construido===m)return; construido=m;
  var nav=sec.querySelector('.bq-sitios'), vida=sec.querySelector('.bq-vida'); nav.innerHTML=''; vida.innerHTML='';
  sec.querySelector('.bq-img').src=IMG[m].f; sec.querySelector('.bq-fondo').style.backgroundImage=m==='m'?'url(assets/claro-mapa-movil.webp)':'url(assets/bosque-escritorio.webp)';
  HUMOS[m].forEach(function(p,k){var h=document.createElement('div'); h.className='humo'; h.style.left=p[0]+'%'; h.style.top=p[1]+'%'; for(var i=0;i<4;i++){var q=document.createElement('span'); q.style.animationDelay=(-(i*1.6)-k*0.9)+'s'; h.appendChild(q);} vida.appendChild(h);});
  lucesArbol(m); lucesCarameleria(m);
  TITILAN[m].forEach(function(p,k){var t=document.createElement('span'); t.className='brillo'; t.style.left=p[0]+'%'; t.style.top=p[1]+'%'; t.style.animationDelay=(-(k*0.43)%2.4)+'s'; t.style.animationDuration=(1.8+(k%4)*0.4)+'s'; vida.appendChild(t);});
  for(var k=0;k<14;k++){var f=document.createElement('span'); f.className='bq-luciernaga'; f.style.left=(5+Math.random()*90)+'%'; f.style.top=(45+Math.random()*48)+'%'; f.style.animationDelay=(-Math.random()*6)+'s'; f.style.animationDuration=(4+Math.random()*4)+'s'; vida.appendChild(f);}
  JUEGOS.forEach(function(j,i){
    var b=document.createElement('button'); b.type='button'; b.className='cartel bq-cartel'; b.setAttribute('data-bjuego',j.id);
    b.style.left=j[m][0]+'%'; b.style.top=j[m][1]+'%'; b.style.animationDelay=(i*.08)+'s';
    b.innerHTML='<span class="cartel-medalla" aria-hidden="true"></span><span class="cartel-tabla"><span class="cartel-nombre"></span><span class="cartel-txt"></span></span><span class="cartel-poste" aria-hidden="true"></span>';
    var md=b.querySelector('.cartel-medalla'); if(j.img)md.innerHTML='<img src="'+j.img+'" alt="" draggable="false">'; else md.textContent=j.icono;
    b.querySelector('.cartel-nombre').textContent=j.nombre; b.querySelector('.cartel-txt').textContent=j.txt;
    b.setAttribute('aria-label','Jugar a '+j.nombre);
    b.addEventListener('click',function(){S.jugar(j.id);}); nav.appendChild(b);
  });
}
function irBosque(){
  if(!sec)construir(); sec.classList.add('visible'); coloca(); ajustaBosque(); setTimeout(ajustaBosque,900);
  $('#menu').classList.remove('visible'); document.body.classList.add('en-bosque'); sec.classList.add('visible');
  Sonido.pista('bosque');
}
function salirBosque(){ if(!sec)return; sec.classList.remove('visible'); document.body.classList.remove('en-bosque'); S.mostrarMenu(); Sonido.pista('aldea'); var b=document.querySelector('.rotulo[data-juego="escondidos"]'); if(b)b.focus({preventScroll:true}); }
S.irBosque=irBosque; S.salirBosque=salirBosque;
document.addEventListener('DOMContentLoaded',function(){var b=$('#bosque-volver'); if(b)b.addEventListener('click',salirBosque);});
if(document.readyState!=='loading'){var b0=$('#bosque-volver'); if(b0)b0.addEventListener('click',salirBosque);}

/* ---------- utilidades comunes ---------- */
function intro(ctx,icono,titulo,texto,boton,cb){
  var d=document.createElement('div'); d.className='fin bq-intro';
  d.innerHTML='<div class="tarjeta"><div class="estrella" aria-hidden="true"></div><h2></h2><p></p><div class="botones"><button class="boton verde" type="button"></button></div></div>';
  d.querySelector('.estrella').textContent=icono; d.querySelector('h2').textContent=titulo; d.querySelector('p').textContent=texto; var b=d.querySelector('button'); b.textContent=boton;
  b.addEventListener('click',function(){d.remove(); cb();}); ctx.cuerpo.appendChild(d); b.focus({preventScroll:true});
}
function tono(f,dur,g){ g=g||.11; if(Sonido.activo()){Sonido.tono(f,0,dur||.6,'sine',g); Sonido.tono(f*2.01,0,(dur||.6)*.6,'sine',g*.3); Sonido.tono(f*3,0,(dur||.6)*.4,'triangle',g*.12);} }
function mezcla(a){for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t;}return a;}

/* ---------- 1 · Campanas mágicas (repite la melodía) ---------- */
var C=null;
var SVG_CAMPANA='<svg class="cp-svg" viewBox="0 0 100 124" aria-hidden="true"><defs><linearGradient id="cpG" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity=".6"/><stop offset=".4" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".42"/></linearGradient><linearGradient id="cpO" x1="0" x2="1"><stop offset="0" stop-color="#ffe9a0"/><stop offset=".5" stop-color="#f2b632"/><stop offset="1" stop-color="#b8780e"/></linearGradient></defs>'
 +'<path d="M50 14 C27 14 26 38 24 58 C22 72 14 82 8 92 H92 C86 82 78 72 76 58 C74 38 73 14 50 14Z" style="fill:var(--c)" stroke="#7a4c0a" stroke-width="3" stroke-linejoin="round"/>'
 +'<path d="M50 14 C27 14 26 38 24 58 C22 72 14 82 8 92 H92 C86 82 78 72 76 58 C74 38 73 14 50 14Z" fill="url(#cpG)"/>'
 +'<rect x="5" y="88" width="90" height="13" rx="6.5" fill="url(#cpO)" stroke="#8a5a0a" stroke-width="3"/>'
 +'<circle cx="50" cy="108" r="9.5" fill="url(#cpO)" stroke="#8a5a0a" stroke-width="3"/><ellipse cx="46" cy="105" rx="3" ry="2" fill="#fff" opacity=".7"/>'
 +'<ellipse cx="37" cy="44" rx="5" ry="18" fill="#fff" opacity=".5" transform="rotate(8 37 44)"/><circle cx="33" cy="70" r="2.6" fill="#fff" opacity=".6"/>'
 +'<circle cx="50" cy="12" r="6" fill="url(#cpO)" stroke="#8a5a0a" stroke-width="2.5"/>'
 +'<path d="M50 8 C40 -2 30 4 34 12 C40 14 46 12 50 8Z" fill="#2f9a52" stroke="#1d6a35" stroke-width="2"/><path d="M50 8 C60 -2 70 4 66 12 C60 14 54 12 50 8Z" fill="#37b062" stroke="#1d6a35" stroke-width="2"/>'
 +'<circle cx="46" cy="9" r="3.4" fill="#e0283a" stroke="#8e1020" stroke-width="1.2"/><circle cx="54" cy="9" r="3.4" fill="#e0283a" stroke="#8e1020" stroke-width="1.2"/><circle cx="50" cy="5.5" r="3.4" fill="#f04050" stroke="#8e1020" stroke-width="1.2"/></svg>';
var CAMP=[{c:'#e0303f',n:'roja',f:523},{c:'#27a35c',n:'verde',f:659},{c:'#3a6fe0',n:'azul',f:784},{c:'#f0b84a',n:'dorada',f:1046}];
function campanasIni(ctx){
  var z=document.createElement('div'); z.className='cp-zona';
  z.innerHTML='<p class="cp-estado" aria-live="polite"></p><div class="cp-rejilla"></div>'; ctx.cuerpo.appendChild(z);
  var rej=z.querySelector('.cp-rejilla'), est=z.querySelector('.cp-estado');
  C={ctx:ctx,seq:[],pos:0,turno:false,ronda:0,botones:[],est:est,timers:[],fin:false};
  CAMP.forEach(function(k,i){var b=document.createElement('button'); b.type='button'; b.className='cp-campana'; b.style.setProperty('--c',k.c); b.setAttribute('aria-label','Campana '+k.n);
    b.innerHTML=SVG_CAMPANA; b.addEventListener('pointerdown',function(e){e.preventDefault(); pulsa(i);}); b.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault(); pulsa(i);}}); rej.appendChild(b); C.botones.push(b);});
  ctx.a('🔔 Ronda 0'); ctx.b('⭐ 0');
  intro(ctx,'🔔','Campanas mágicas','Las campanas del trineo tocan una melodía. Escúchala, mira cuáles brillan y repítela en el mismo orden. Cada ronda suma una nota más.','¡A sonar!',function(){C.est.textContent='Escucha…'; siguiente();});
}
function ilumina(i,ms){var b=C.botones[i]; b.classList.add('on'); tono(CAMP[i].f,.7); C.timers.push(setTimeout(function(){b.classList.remove('on');},ms||420));}
function siguiente(){
  if(!C)return; C.seq.push(Math.floor(Math.random()*4)); C.ronda=C.seq.length; C.ctx.a('🔔 Ronda '+C.ronda); C.turno=false; C.pos=0; C.est.textContent='Escucha la melodía…';
  var vel=Math.max(330,640-C.ronda*25);
  C.seq.forEach(function(n,k){C.timers.push(setTimeout(function(){if(C)ilumina(n,vel*.7);},700+k*vel));});
  C.timers.push(setTimeout(function(){if(!C)return; C.turno=true; C.est.textContent='¡Ahora tú!';},700+C.seq.length*vel));
}
function pulsa(i){
  if(!C||!C.turno||C.fin)return; ilumina(i,260);
  if(C.seq[C.pos]!==i){C.fin=true; C.turno=false; C.botones[i].classList.add('mal'); var r=C.ronda-1; if(Sonido.activo())Sonido.tono(196,0,.5,'triangle',.05);
    var t=r>=8?'¡Oído de elfo músico!':(r>=4?'¡Qué bien suenan las campanas!':'¡Las campanas te esperan!');
    var m=r>=8?'Has recordado melodías larguísimas. Los renos ya bailan al compás.':(r>=4?'Los elfos tararean contigo cada melodía. Un poquito más y formas parte de la orquesta del Polo Norte.':'Cada intento afina el oído. Vuelve a probar y verás cómo crece la melodía.');
    C.timers.push(setTimeout(function(){if(C)C.ctx.fin({titulo:t,puntos:'🔔 '+r+(r===1?' melodía completa':' melodías completas'),mensaje:m});},900)); return;}
  C.pos++;
  if(C.pos===C.seq.length){C.turno=false; C.ctx.b('⭐ '+C.ronda); C.est.textContent='¡Muy bien!'; if(Sonido.activo())Sonido.campanita(); C.timers.push(setTimeout(siguiente,900));}
}
function campanasPar(){if(!C)return; C.timers.forEach(clearTimeout); C=null;}
S.Juegos.campanas={titulo:'Campanas mágicas',zona:'bosque',fondo:'assets/bosque-escritorio.webp',iniciar:campanasIni,parar:campanasPar};

/* dibujo del trineo con renos y Papá Noel, el mismo de la Torre de control */
function regalo(c,x,y,s,col,pop){
  c.save(); c.translate(x,y); c.scale(pop,pop); var w=s;
  c.fillStyle=col[0]; c.strokeStyle='rgba(0,0,0,.45)'; c.lineWidth=1; c.fillRect(-w/2,-w/2,w,w); c.strokeRect(-w/2,-w/2,w,w);
  c.fillStyle=col[1]; c.fillRect(-w*.11,-w/2,w*.22,w); c.fillRect(-w/2,-w*.11,w,w*.22);
  c.beginPath(); c.arc(-w*.16,-w*.58,w*.17,0,6.283); c.arc(w*.16,-w*.58,w*.17,0,6.283); c.fill(); c.restore();
}
var COL=[['#e8192c','#ffe27a'],['#1fa04f','#ffffff'],['#2f7bff','#ffe27a'],['#ffb81c','#e8192c'],['#b13cff','#ffffff']];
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
function trineo(c,x,y,S,dir,t){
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
  // saco de regalos detrás de Papá Noel
  c.fillStyle='#1f8a4c'; c.strokeStyle='#0f5a30'; c.lineWidth=1; c.beginPath(); c.moveTo(-32,-4); c.quadraticCurveTo(-34,-19,-25,-21); c.quadraticCurveTo(-16,-19,-17,-4); c.closePath(); c.fill(); c.stroke();
  c.strokeStyle='#ffe27a'; c.lineWidth=1.4; c.beginPath(); c.moveTo(-31,-15); c.quadraticCurveTo(-25,-13,-19,-15); c.stroke();
  regalo(c,-27,-24,7,COL[0],1); regalo(c,-21,-20,5.5,COL[3],1);
  c.restore();
}

function estrellaFija(c,x,y,r,col){c.fillStyle=col; c.beginPath(); for(var i=0;i<8;i++){var a=i*Math.PI/4,rr=i%2?r*.35:r; c.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr);} c.closePath(); c.fill();}
function dibujaTrineoJuego(c,x,y,S,t,dir){ trineo(c,x,y,S,dir||1,t); }

/* ---------- 2 · El trineo de los renos (vuela libre por el cielo) ---------- */
var SKYIMG=new Image(); SKYIMG.src='assets/trineo-cielo.webp';
function estrellaT(c,x,y,r,t){ c.save(); c.translate(x,y); c.rotate(Math.sin(t*2)*.2); c.shadowColor='rgba(255,222,120,.95)'; c.shadowBlur=r*.9;
  var g=c.createRadialGradient(-r*.2,-r*.25,r*.1,0,0,r*1.1); g.addColorStop(0,'#fffbd0'); g.addColorStop(.5,'#ffd84a'); g.addColorStop(1,'#f0a020');
  c.fillStyle=g; c.strokeStyle='#c27a0a'; c.lineWidth=r*.11; c.lineJoin='round'; c.beginPath();
  for(var i=0;i<10;i++){var a=-Math.PI/2+i*Math.PI/5, rr=i%2?r*.52:r; c.lineTo(Math.cos(a)*rr,Math.sin(a)*rr);} c.closePath(); c.fill(); c.shadowColor='transparent'; c.stroke();
  c.fillStyle='rgba(255,255,255,.75)'; c.beginPath(); c.ellipse(-r*.25,-r*.38,r*.17,r*.08,-.6,0,6.283); c.fill();
  c.fillStyle='#7a4a10'; c.beginPath(); c.arc(-r*.2,r*.02,r*.07,0,6.283); c.arc(r*.2,r*.02,r*.07,0,6.283); c.fill();
  c.strokeStyle='#7a4a10'; c.lineWidth=r*.06; c.lineCap='round'; c.beginPath(); c.arc(0,r*.08,r*.15,.2*Math.PI,.8*Math.PI); c.stroke();
  c.fillStyle='rgba(255,120,110,.45)'; c.beginPath(); c.arc(-r*.34,r*.14,r*.08,0,6.283); c.arc(r*.34,r*.14,r*.08,0,6.283); c.fill(); c.restore(); }
var REG_T=[['#e0303f','#ffe28a'],['#27a35c','#fff2c4'],['#3a7be0','#ffffff'],['#a04fd6','#ffe27a']];
function regaloT(c,x,y,s,f,t){ var col=REG_T[Math.floor(f)%4]; c.save(); c.translate(x,y); c.rotate(Math.sin(t*2.4+f)*.12); c.shadowColor='rgba(255,220,130,.8)'; c.shadowBlur=s*.5;
  var g=c.createLinearGradient(-s/2,-s/2,s/2,s/2); g.addColorStop(0,col[0]); g.addColorStop(1,'rgba(0,0,0,.55)'); c.fillStyle=col[0]; rrT(c,-s/2,-s*.4,s,s*.9,s*.16); c.fill(); c.shadowColor='transparent'; c.fillStyle=g; c.globalAlpha=.4; rrT(c,-s/2,-s*.4,s,s*.9,s*.16); c.fill(); c.globalAlpha=1;
  c.fillStyle=col[0]; rrT(c,-s*.56,-s*.5,s*1.12,s*.24,s*.1); c.fill(); c.fillStyle='rgba(255,255,255,.28)'; rrT(c,-s*.56,-s*.5,s*1.12,s*.1,s*.05); c.fill();
  c.fillStyle=col[1]; c.fillRect(-s*.09,-s*.5,s*.18,s*.98);
  [-1,1].forEach(function(k){c.beginPath(); c.moveTo(0,-s*.5); c.bezierCurveTo(k*s*.5,-s*.9,k*s*.55,-s*.4,0,-s*.5); c.fill();}); c.beginPath(); c.arc(0,-s*.5,s*.08,0,6.283); c.fill();
  c.fillStyle='rgba(255,255,255,.5)'; rrT(c,-s*.4,-s*.2,s*.12,s*.4,s*.06); c.fill(); c.restore(); }
function rrT(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath();}
function nubeT(c,x,y,s,t){ c.save(); c.translate(x,y); c.shadowColor='rgba(160,140,255,.75)'; c.shadowBlur=s*.4;
  var g=c.createLinearGradient(0,-s*.45,0,s*.4); g.addColorStop(0,'#9a8ad8'); g.addColorStop(1,'#3d3478'); c.fillStyle=g; c.beginPath();
  [[-.34,.06,.26],[-.06,-.14,.34],[.3,-.02,.28],[.12,.12,.28],[-.2,.14,.25]].forEach(function(q){c.moveTo(q[0]*s+q[2]*s,q[1]*s); c.arc(q[0]*s,q[1]*s,q[2]*s,0,6.283);}); c.fill(); c.shadowColor='transparent';
  c.fillStyle='rgba(255,255,255,.2)'; c.beginPath(); c.ellipse(-s*.12,-s*.24,s*.18,s*.08,-.4,0,6.283); c.fill();
  c.fillStyle='#fff'; c.beginPath(); c.ellipse(-s*.13,0,s*.075,s*.09,0,0,6.283); c.ellipse(s*.13,0,s*.075,s*.09,0,0,6.283); c.fill();
  c.fillStyle='#2a2150'; c.beginPath(); c.arc(-s*.11,s*.01,s*.04,0,6.283); c.arc(s*.15,s*.01,s*.04,0,6.283); c.fill();
  c.strokeStyle='#2a2150'; c.lineWidth=s*.035; c.lineCap='round'; c.beginPath(); c.moveTo(-s*.22,-s*.1); c.lineTo(-s*.06,-s*.05); c.moveTo(s*.22,-s*.1); c.lineTo(s*.06,-s*.05); c.stroke();
  c.beginPath(); c.arc(0,s*.17,s*.06,1.15*Math.PI,1.85*Math.PI); c.stroke();
  if(Math.sin(t*7)>.55){c.fillStyle='#ffe35a'; c.shadowColor='#fff3a0'; c.shadowBlur=s*.25; c.beginPath(); c.moveTo(-s*.03,s*.3); c.lineTo(s*.09,s*.3); c.lineTo(s*.01,s*.45); c.lineTo(s*.1,s*.45); c.lineTo(-s*.08,s*.7); c.lineTo(-s*.03,s*.5); c.lineTo(-s*.1,s*.5); c.closePath(); c.fill();}
  c.restore(); }
var T=null, DUR_T=45;
function trineoIni(ctx){
  var z=document.createElement('div'); z.className='tr-zona'; var cv=document.createElement('canvas'); cv.className='canvas-juego'; z.appendChild(cv); ctx.cuerpo.appendChild(z);
  T={ctx:ctx,cv:cv,z:z,c:cv.getContext('2d'),W:0,H:0,x:0,y:0,tx:0,ty:0,obj:[],t:0,vidas:3,pts:0,raf:0,last:0,on:false,inv:0,sig:.6,fondo:0,fin:false,estrellas:[],chispas:[],drag:false,keys:{},dir:-1,giro:-1,ultx:0};
  for(var i=0;i<60;i++)T.estrellas.push({x:Math.random(),y:Math.random()*.9,r:Math.random()*1.6+.4});
  function aj(){var d=Math.min(window.devicePixelRatio||1,2),r=cv.getBoundingClientRect(); T.W=r.width; T.H=r.height; cv.width=r.width*d; cv.height=r.height*d; T.c.setTransform(d,0,0,d,0,0);
    if(!T.x){T.x=T.tx=T.W*.34; T.ultx=T.x; T.y=T.ty=T.H*.5;} T.x=lim(T.x,T.W); T.tx=lim(T.tx,T.W);}
  aj(); T.aj=aj; window.addEventListener('resize',aj);
  // arrastrar con el dedo o el ratón: el trineo sigue al dedo
  function pos(e){var r=cv.getBoundingClientRect(); return {x:e.clientX-r.left,y:e.clientY-r.top};}
  z.addEventListener('pointerdown',function(e){if(!T)return; e.preventDefault(); T.drag=true; var p=pos(e); T.tx=p.x; T.ty=p.y-escT()*.12; try{z.setPointerCapture(e.pointerId);}catch(_){}});
  z.addEventListener('pointermove',function(e){if(!T||!T.drag)return; var p=pos(e); T.tx=p.x; T.ty=p.y-escT()*.12;});
  z.addEventListener('pointerup',function(){if(T)T.drag=false;}); z.addEventListener('pointercancel',function(){if(T)T.drag=false;});
  T.key=function(e){var k=e.key; if(k==='ArrowUp'||k==='ArrowDown'||k==='ArrowLeft'||k==='ArrowRight'){e.preventDefault(); if(T)T.keys[k]=true;}};
  T.keyUp=function(e){if(T)T.keys[e.key]=false;};
  document.addEventListener('keydown',T.key); document.addEventListener('keyup',T.keyUp);
  ctx.a('⭐ 0'); ctx.b('❤️❤️❤️ · ⏱ '+DUR_T+' s');
  T.raf=requestAnimationFrame(bucleT);
  intro(ctx,'🛷','El trineo de los renos','Ayuda a Papá Noel y a sus renos a volar por el cielo. Arrastra el dedo por la pantalla o usa las cuatro flechas para mover el trineo arriba, abajo, adelante y atrás. Recoge estrellas y regalos y esquiva las nubes de tormenta.','¡A volar!',function(){T.on=true; T.last=performance.now();});
}
function lim(x,W){var S=escT(), m=Math.min(S*1.2,W*.3); return Math.max(m,Math.min(W-m,x));}
function escT(){return Math.max(52,Math.min(T.W,T.H)*(T.W<700?.23:.2));}
function bucleT(now){
  if(!T)return; var dt=T.last?Math.min((now-T.last)/1000,.05):0; T.last=now; var c=T.c,W=T.W,H=T.H, S=escT();
  // teclado: las cuatro flechas
  var vx=(T.keys.ArrowRight?1:0)-(T.keys.ArrowLeft?1:0), vy=(T.keys.ArrowDown?1:0)-(T.keys.ArrowUp?1:0);
  if(vx||vy){T.drag=false; T.tx+=vx*W*.75*dt; T.ty+=vy*H*.9*dt;}
  T.tx=lim(T.tx,W); T.ty=Math.max(H*.12+S*.3,Math.min(H*.9-S*.1,T.ty));
  var k=Math.min(1,dt*(T.drag?14:8)); T.x+=(T.tx-T.x)*k; T.y+=(T.ty-T.y)*k;
  var R=S*.42;   // radio de choque del trineo
  if(T.on&&!T.fin){
    T.t+=dt; T.inv=Math.max(0,T.inv-dt); var vel=W*(.3+T.t*.006);
    T.sig-=dt; if(T.sig<=0){var tipo=Math.random()<.42?'nube':(Math.random()<.7?'estrella':'regalo'); T.obj.push({x:W+50,y:H*(.14+Math.random()*.74),t:tipo,vivo:true,f:Math.random()*6}); T.sig=Math.max(.38,.95-T.t*.011)*(.6+Math.random()*.6);}
    T.obj.forEach(function(o){o.x-=vel*dt*(o.t==='nube'?1.1:1);});
    T.obj.forEach(function(o){if(!o.vivo)return; var dx=(o.x-(T.x+S*.05))/ (S*.62), dy=(o.y-T.y)/(S*.42);
      if(dx*dx+dy*dy<1){
        if(o.t==='nube'){if(T.inv>0)return; o.vivo=false; T.vidas--; T.inv=1.2; if(Sonido.activo())Sonido.tum();}
        else {o.vivo=false; T.pts+=o.t==='regalo'?3:1; chispaT(o.x,o.y); if(Sonido.activo())Sonido.moneda();}
      }});
    T.obj=T.obj.filter(function(o){return o.vivo&&o.x>-80;});
    T.ctx.a('⭐ '+T.pts); T.ctx.b('❤️'.repeat(Math.max(0,T.vidas))+' · ⏱ '+Math.max(0,Math.ceil(DUR_T-T.t))+' s');
    if(T.vidas<=0||T.t>=DUR_T){T.fin=true; var p=T.pts, gan=T.vidas>0;
      var t=p>=40?'¡Piloto estrella del Polo Norte!':(p>=20?'¡Qué vuelo tan bonito!':'¡Los renos quieren volar otra vez!');
      var m=(gan?'Has llegado al final del viaje. ':'Las nubes de tormenta eran muchas, pero los renos lo han pasado en grande. ')+'Cada estrella que recoges ilumina el camino de Papá Noel.';
      setTimeout(function(){if(T)T.ctx.fin({titulo:t,puntos:'⭐ '+p+(p===1?' punto':' puntos'),mensaje:m});},700);}
  }
  T.fondo+=dt;
  var g=c.createLinearGradient(0,0,0,H); g.addColorStop(0,'#0b1540'); g.addColorStop(.7,'#1d3a7a'); g.addColorStop(1,'#3a5c9e'); c.fillStyle=g; c.fillRect(0,0,W,H);
  if(SKYIMG.complete&&SKYIMG.naturalWidth){ // cielo pintado que se desliza; se refleja una copia sí y otra no para que enlace sin cortes
    var ih=H, iw=H*SKYIMG.naturalWidth/SKYIMG.naturalHeight; if(iw<W){iw=W; ih=W*SKYIMG.naturalHeight/SKYIMG.naturalWidth;}
    var off=(T.fondo*Math.max(10,W*.03))%(iw*2);
    for(var kk=-1;kk<=Math.ceil(W/iw)+1;kk++){var px=kk*iw-off; c.save(); if(((kk%2)+2)%2){c.translate(px+iw,H-ih); c.scale(-1,1); c.drawImage(SKYIMG,0,0,iw,ih);} else c.drawImage(SKYIMG,px,H-ih,iw,ih); c.restore();}
  }
  c.fillStyle='#fff'; T.estrellas.forEach(function(s){var x=((s.x*W-T.fondo*26)%W+W)%W; c.globalAlpha=.25+.45*Math.sin(T.fondo*2+s.x*20)*Math.sin(T.fondo*2+s.x*20); c.beginPath(); c.arc(x,s.y*H*.7,s.r*.8,0,6.283); c.fill();}); c.globalAlpha=1;
  var fs=Math.max(28,Math.min(54,H*.085)); c.textAlign='center'; c.textBaseline='middle';
  T.obj.forEach(function(o){var y=o.y+Math.sin(T.fondo*4+o.f)*4;
    if(o.t==='nube')nubeT(c,o.x,o.y,fs*1.6,T.fondo+o.f); else if(o.t==='regalo')regaloT(c,o.x,y,fs*.9,o.f,T.fondo); else estrellaT(c,o.x,y,fs*.55,T.fondo+o.f);});
  // estela de destellos detrás del trineo
  if(T.on&&Math.random()<.9)T.chispas.push({x:T.x-(T.giro<0?-1:1)*S*.62,y:T.y+S*.08+(Math.random()-.5)*S*.25,v:S*(.8+Math.random()*.8),vida:1,r:S*(.02+Math.random()*.035),f:Math.random()*6});
  T.chispas.forEach(function(p){p.x-=(p.v+W*.25)*dt; p.vida-=dt*1.1; p.y+=Math.sin(T.fondo*6+p.f)*8*dt;});
  T.chispas=T.chispas.filter(function(p){return p.vida>0;});
  T.chispas.forEach(function(p){c.save(); c.globalAlpha=Math.max(0,p.vida)*.9; c.fillStyle=p.f>3?'#fff6cf':'#ffd76a'; c.shadowColor='#ffe9a0'; c.shadowBlur=8; estrellaFija(c,p.x,p.y,p.r*(.5+p.vida*.7),'#ffe9a0'); c.restore();});
  // trineo ilustrado con renos y Papá Noel, con suave balanceo de vuelo
  var bob=Math.sin(T.fondo*3.2)*S*.035, incl=(T.ty-T.y)/Math.max(1,H)*.5;
  // mira hacia donde avanza: a la derecha por defecto (los renos delante, tirando del trineo); si retrocede hacia la izquierda, se da la vuelta
  var vxn=T.x-T.ultx; T.ultx=T.x;
  if(T.tx>T.x+S*.06||vxn>S*.004)T.dir=-1; else if(T.tx<T.x-S*.06||vxn<-S*.004)T.dir=1;   // dir -1 = mira a la derecha (dibujo reflejado), 1 = mira a la izquierda
  T.giro+=(T.dir-T.giro)*Math.min(1,dt*10);
  { c.save(); if(T.inv>0&&Math.floor(T.inv*10)%2)c.globalAlpha=.45;   // tras un golpe parpadea pero nunca desaparece
    c.save(); c.translate(T.x,T.y+bob); c.scale(T.giro<0?-1:1,1); c.rotate(Math.max(-.18,Math.min(.18,incl))*(T.giro<0?-1:1));
    if(Math.abs(T.giro)<1)c.globalAlpha*=Math.max(.25,Math.abs(T.giro));
    dibujaTrineoJuego(c,0,0,S,T.fondo,1);
    c.restore();
    c.restore();
  }
  T.raf=requestAnimationFrame(bucleT);
}
function chispaT(x,y){for(var i=0;i<8;i++)T.chispas.push({x:x,y:y,v:-S_rnd()*40,vida:1,r:3+Math.random()*3,f:Math.random()*6});}
function S_rnd(){return Math.random();}
function trineoPar(){if(!T)return; cancelAnimationFrame(T.raf); window.removeEventListener('resize',T.aj); document.removeEventListener('keydown',T.key); document.removeEventListener('keyup',T.keyUp); T=null;}
S.Juegos.trineo={titulo:'El trineo de los renos',zona:'bosque',fondo:'assets/bosque-escritorio.webp',iniciar:trineoIni,parar:trineoPar};

/* ---------- 3 · Decora el árbol (memoria de adornos) ---------- */
var A=null;
// adornos dibujados en SVG (viewBox 40×40)
var ADORNOS=[
  {n:'bola roja',s:'<circle cx="20" cy="23" r="13" fill="#d8283a"/><circle cx="20" cy="23" r="13" fill="url(#arB)"/><ellipse cx="15" cy="18" rx="4" ry="2.6" fill="#fff" opacity=".75"/><rect x="16.5" y="7" width="7" height="4" rx="1" fill="#f0c060"/>'},
  {n:'bola azul',s:'<circle cx="20" cy="23" r="13" fill="#2f7fe0"/><circle cx="20" cy="23" r="13" fill="url(#arB)"/><path d="M8 24 Q20 30 32 24" stroke="#fff" stroke-width="1.6" fill="none" opacity=".8"/><ellipse cx="15" cy="18" rx="4" ry="2.6" fill="#fff" opacity=".75"/><rect x="16.5" y="7" width="7" height="4" rx="1" fill="#f0c060"/>'},
  {n:'estrella',s:'<polygon points="20,3 24.7,14.5 37,15.2 27.5,23 30.6,35 20,28.3 9.4,35 12.5,23 3,15.2 15.3,14.5" fill="#ffd23f" stroke="#c98a10" stroke-width="1.4" stroke-linejoin="round"/><polygon points="20,9 22.5,15.8 18,15.8" fill="#fff6c0" opacity=".8"/>'},
  {n:'bastón de caramelo',s:'<path d="M25 37 V15 a6.5 6.5 0 0 0 -13 0 v2" stroke="#fff" stroke-width="6.5" fill="none" stroke-linecap="round"/><path d="M25 37 V15 a6.5 6.5 0 0 0 -13 0 v2" stroke="#e0283a" stroke-width="6.5" fill="none" stroke-linecap="butt" stroke-dasharray="3.2 3.6"/>'},
  {n:'lazo',s:'<path d="M20 20 L6 11 Q3 20 6 28 Z" fill="#d8283a" stroke="#8e1020" stroke-width="1.2"/><path d="M20 20 L34 11 Q37 20 34 28 Z" fill="#d8283a" stroke="#8e1020" stroke-width="1.2"/><path d="M18 22 L12 37 L16 35 L19 38 L20 23 Z M22 22 L28 37 L24 35 L21 38 L20 23 Z" fill="#c01c30"/><circle cx="20" cy="20" r="4.2" fill="#f04050" stroke="#8e1020" stroke-width="1.2"/>'},
  {n:'campana',s:'<path d="M20 6 C11 6 11 16 10 24 L7 30 H33 L30 24 C29 16 29 6 20 6 Z" fill="#f2b632" stroke="#a86a0c" stroke-width="1.4"/><circle cx="20" cy="32.5" r="3.4" fill="#c98a10"/><path d="M15 12 Q14 18 13.5 24" stroke="#fff3c0" stroke-width="2" fill="none" opacity=".8"/><path d="M14 5 Q20 1 26 5" stroke="#2f8f4e" stroke-width="3" fill="none"/>'},
  {n:'piña',s:'<ellipse cx="20" cy="22" rx="10" ry="14" fill="#7a4520"/><path d="M11 16 Q20 22 29 16 M10.5 22 Q20 28 29.5 22 M12 28 Q20 34 28 28 M14 11 Q20 15 26 11" stroke="#c8874a" stroke-width="2" fill="none"/><path d="M20 8 L16 3 M20 8 L24 3 M20 8 V2" stroke="#2f8f4e" stroke-width="2.4" stroke-linecap="round"/>'},
  {n:'tira de luces',s:'<path d="M3 12 Q20 26 37 12" stroke="#2c5a2c" stroke-width="1.8" fill="none"/><ellipse cx="9" cy="20" rx="3.6" ry="5.4" fill="#ff5a6a"/><ellipse cx="20" cy="24" rx="3.6" ry="5.4" fill="#ffd23f"/><ellipse cx="31" cy="20" rx="3.6" ry="5.4" fill="#4aa8ff"/><circle cx="9" cy="20" r="7" fill="#ff5a6a" opacity=".25"/><circle cx="20" cy="24" r="7" fill="#ffd23f" opacity=".25"/><circle cx="31" cy="20" r="7" fill="#4aa8ff" opacity=".25"/>'}
];
function svgAdorno(k){return '<svg viewBox="0 0 40 40" aria-hidden="true"><defs><radialGradient id="arB" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".35"/></radialGradient></defs>'+ADORNOS[k].s+'</svg>';}
// huecos repartidos por toda la copa del árbol (triángulo de la ilustración: punta 50,15 · base 12..88 a la altura 81)
var HUECOS=(function(){var h=[],filas=[20,26,32,38,44,50,56,62,68,74,80];
  filas.forEach(function(y,f){var hw=(y-14)/(82-14)*38*.82, n=Math.max(1,Math.round(hw*2/11)), paso=n>1?hw*2/(n-1):0, x0=50-hw;
    for(var i=0;i<n;i++){var x=n>1?x0+i*paso:50; if(f%2&&n>1)x+= (i<n-1?paso*.0:0); h.push([+x.toFixed(1),y]);}});
  return h;})();
var LUCES_ARB=[[50,24],[47,30],[54,31],[43,38],[58,38],[50,41],[39,48],[62,47],[47,49],[54,50],[34,57],[66,57],[44,58],[56,58],[30,68],[70,68],[37,74],[63,74],[50,76],[42,68],[58,69]];
var RONDAS=[8,11,14,17,20], TIPOS_RONDA=[4,5,6,7,8];
function arbolIni(ctx){
  var z=document.createElement('div'); z.className='ar-zona';
  z.innerHTML='<p class="cp-estado ar-estado" aria-live="polite"></p><div class="ar-escena"><div class="ar-arbol"><img class="ar-img" src="assets/arbol-navidad.webp" alt="" draggable="false"><div class="ar-luces" aria-hidden="true"></div></div><div class="ar-mandos"><div class="ar-paleta" role="radiogroup" aria-label="Adornos"></div><button type="button" class="boton suave ar-pista" aria-label="Pista: ver dónde va el adorno elegido">💡 Pista</button><button type="button" class="boton verde ar-listo">¡Listo!</button></div></div>';
  var lc=z.querySelector('.ar-luces'); LUCES_ARB.forEach(function(p,k){var s=document.createElement('span'); s.className='ar-luz'; s.style.left=p[0]+'%'; s.style.top=p[1]+'%'; s.style.animationDelay=(-k*.29)+'s'; s.style.animationDuration=(1.2+(k%5)*.3)+'s'; lc.appendChild(s);});
  ctx.cuerpo.appendChild(z);
  A={ctx:ctx,z:z,ronda:0,pts:0,total:0,sel:0,patron:[],pon:[],huecos:[],fase:'',timers:[],tipos:4,pistas:0,errores:{}};
  z.querySelector('.ar-listo').addEventListener('click',comprueba);
  z.querySelector('.ar-pista').addEventListener('click',pistaArbol);
  ctx.a('🎄 Ronda 0/'+RONDAS.length); ctx.b('⭐ 0');
  intro(ctx,'🎄','Decora el árbol','Los elfos colgarán bolas, estrellas, bastones de caramelo, lazos, campanas, piñas y tiras de luces durante unos segundos. Fíjate bien en dónde va cada adorno. Luego elige un adorno abajo y toca el hueco donde iba. En cada hueco verás la sombra suave de su adorno y, si dudas, el botón 💡 Pista te enseña dónde va el adorno elegido. Si te equivocas, vuelve a tocar el hueco para cambiarlo. Cuando acabes pulsa ¡Listo!','¡A decorar!',ronda);
}
function pintaPal(){
  var pal=A.z.querySelector('.ar-paleta'); pal.innerHTML='';
  for(var i=0;i<A.tipos;i++){(function(i){var b=document.createElement('button'); b.type='button'; b.className='ar-color ar-tipo'; b.innerHTML=svgAdorno(i); b.setAttribute('role','radio'); b.setAttribute('aria-label',ADORNOS[i].n); b.title=ADORNOS[i].n;
    b.addEventListener('click',function(){A.sel=i; marcaPal();}); pal.appendChild(b);})(i);}
  marcaPal();
}
function marcaPal(){A.z.querySelectorAll('.ar-tipo').forEach(function(b,i){b.classList.toggle('sel',i===A.sel); b.setAttribute('aria-checked',i===A.sel?'true':'false');});}
function fantasma(b,k){b.innerHTML=svgAdorno(A.patron[k]); b.classList.remove('puesta'); b.classList.add('fantasma');}
function destella(k,cls,ms){var b=A.z.querySelectorAll('.ar-hueco')[k]; if(!b)return; b.classList.remove(cls); void b.offsetWidth; b.classList.add(cls); if(ms)A.timers.push(setTimeout(function(){b.classList.remove(cls);},ms));}
function pistaArbol(){ if(!A||A.fase!=='pon')return; var n=0;
  A.patron.forEach(function(p,k){ if(p===A.sel&&A.pon[k]!==p){destella(k,'destello',2200); n++;} });
  if(n){A.pistas++; A.rpistas++; A.z.querySelector('.ar-estado').textContent=n===1?'¡Mira cómo brilla el hueco de '+ADORNOS[A.sel].n+'!':'¡Mira cómo brillan los huecos de '+ADORNOS[A.sel].n+'!';}
  else A.z.querySelector('.ar-estado').textContent='Ese adorno ya está en su sitio. Prueba con otro';
  if(Sonido.activo())Sonido.campanita(); }
function ponAdorno(b,t){ if(t<0){b.innerHTML=''; b.classList.remove('puesta');} else {b.innerHTML=svgAdorno(t); b.classList.add('puesta');} }
function ronda(){
  if(!A)return; var n=RONDAS[A.ronda]; A.tipos=TIPOS_RONDA[A.ronda]; if(A.sel>=A.tipos)A.sel=0; pintaPal();
  A.ctx.a('🎄 Ronda '+(A.ronda+1)+'/'+RONDAS.length);
  var arb=A.z.querySelector('.ar-arbol'); arb.querySelectorAll('.ar-hueco').forEach(function(h){h.remove();});
  var idx=mezcla(HUECOS.map(function(_,i){return i;})).slice(0,n); A.huecos=idx;
  // todos los tipos de la ronda aparecen al menos una vez
  var pat=[]; for(var q=0;q<n;q++)pat.push(q<A.tipos?q:Math.floor(Math.random()*A.tipos)); A.patron=mezcla(pat); A.pon=idx.map(function(){return -1;});
  idx.forEach(function(h,k){var b=document.createElement('button'); b.type='button'; b.className='ar-hueco muestra'; b.style.left=HUECOS[h][0]+'%'; b.style.top=HUECOS[h][1]+'%'; b.setAttribute('aria-label','Hueco '+(k+1)); ponAdorno(b,A.patron[k]); b.classList.add('muestra');
    b.addEventListener('click',function(ev){ev.preventDefault(); if(!A||A.fase!=='pon')return; A.pon[k]=A.pon[k]===A.sel?-1:A.sel; b.classList.remove('fantasma','pulsa','destello'); if(A.pon[k]<0)fantasma(b,k); else ponAdorno(b,A.pon[k]);
      if(A.pon[k]>=0&&A.pon[k]!==A.patron[k]){ var t=A.pon[k]; A.errores[t]=(A.errores[t]||0)+1;
        if(A.errores[t]>=2){ A.errores[t]=0; A.patron.forEach(function(p,q){ if(p===t&&A.pon[q]!==t)destella(q,'pulsa',3600); }); A.z.querySelector('.ar-estado').textContent='Mira los huecos que brillan, ahí va '+ADORNOS[t].n; } } if(Sonido.activo())Sonido.tono(880+A.sel*90,0,.25,'sine',.04);}); arb.appendChild(b);});
  A.fase='mira'; A.z.querySelector('.ar-estado').textContent='Mira bien dónde va cada adorno…'; A.z.classList.add('mirando');
  var seg=3000+n*420;
  A.timers.push(setTimeout(function(){if(!A)return; A.fase='pon'; A.z.classList.remove('mirando'); arb.querySelectorAll('.ar-hueco').forEach(function(b,k){b.classList.remove('muestra'); ponAdorno(b,-1); fantasma(b,k);}); A.rpistas=0; A.errores={}; A.z.querySelector('.ar-estado').textContent='¡Ahora decora tú! Elige un adorno y toca su hueco';},seg));
}
function comprueba(){
  if(!A||A.fase!=='pon')return; A.fase='ver'; var ok=0, hs=A.z.querySelectorAll('.ar-hueco');
  A.patron.forEach(function(p,k){var b=hs[k]; b.classList.remove('fantasma','pulsa','destello'); if(A.pon[k]===p){ok++; b.classList.add('bien');} else {b.classList.add('mal'); ponAdorno(b,p);}});
  var extra=(ok===A.patron.length&&!A.rpistas)?3:0; A.pts+=ok+extra; A.total+=A.patron.length; A.ctx.b('⭐ '+A.pts); if(Sonido.activo()){ok===A.patron.length?Sonido.campanita():Sonido.moneda();}
  A.z.querySelector('.ar-estado').textContent=ok===A.patron.length?(extra?'¡Perfecto y sin pistas! +3 estrellas':'¡Perfecto! Todos en su sitio'):('Has acertado '+ok+' de '+A.patron.length);
  A.ronda++;
  A.timers.push(setTimeout(function(){if(!A)return; if(A.ronda<RONDAS.length)ronda(); else {var r=A.pts/A.total;
    var t=r>=.9?'¡El árbol más bonito del bosque!':(r>=.6?'¡Qué árbol tan alegre!':'¡Un árbol lleno de cariño!');
    A.ctx.fin({titulo:t,puntos:'⭐ '+A.pts+' estrellas · '+A.pistas+(A.pistas===1?' pista usada':' pistas usadas'),mensaje:'Los elfos han encendido las luces y el árbol brilla en todo el claro. ¡Gracias por ayudarnos a decorarlo!'});}},2200));
}
function arbolPar(){if(!A)return; A.timers.forEach(clearTimeout); A=null;}
S.Juegos.arbol={titulo:'Decora el árbol',zona:'bosque',fondo:'assets/bosque-escritorio.webp',iniciar:arbolIni,parar:arbolPar};

/* ---------- 4 · El regalo revuelto (gira las piezas) ---------- */
var P=null, NIV=[3,3,4,4], NPZ=4;
// bolsa de dibujos: cada partida usa cuatro distintos y la siguiente toma otros cuatro (se guarda en el navegador)
var PZ_POOL=[
  {u:'assets/puzle-8.webp',n:'El establo de los renos'},{u:'assets/puzle-pasteleros.webp',n:'Los elfos pasteleros'},
  {u:'assets/puzle-saco.webp',n:'El saco de los regalos'},{u:'assets/puzle-arbol.webp',n:'Decorando el árbol'},
  {u:'assets/puzle-envolviendo.webp',n:'Envolviendo regalos'},{u:'assets/puzle-juguetes.webp',n:'El taller de juguetes'},
  {u:'assets/puzle-chocolate.webp',n:'Chocolate caliente'},{u:'assets/puzle-trineo.webp',n:'Cargando el trineo'}
];
var PZ_IMG=[], PZ_NOM=[];
function pzCola(){var c=null; try{c=JSON.parse(localStorage.getItem('somos-puzle-cola2')||'null');}catch(_){}
  if(!c||!c.orden||c.orden.length!==PZ_POOL.length){c={orden:[0].concat(mezcla(PZ_POOL.map(function(_,i){return i;}).slice(1))),pos:0};}
  return c;}
function pzGuarda(c){try{localStorage.setItem('somos-puzle-cola2',JSON.stringify(c));}catch(_){}}
function pzElige(){var c=pzCola(); if(c.pos+NPZ>c.orden.length){var resto=c.orden.slice(c.pos), nuevo=mezcla(PZ_POOL.map(function(_,i){return i;}).filter(function(i){return resto.indexOf(i)<0;})); c={orden:resto.concat(nuevo),pos:0};}
  var set=c.orden.slice(c.pos,c.pos+NPZ); pzGuarda(c); P.cola=c; PZ_IMG=set.map(function(k){return PZ_POOL[k].u;}); PZ_NOM=set.map(function(k){return PZ_POOL[k].n;});}
function puzleIni(ctx){
  var z=document.createElement('div'); z.className='pz-zona'; z.innerHTML='<p class="cp-estado pz-estado" aria-live="polite"></p><div class="pz-tablero"></div><div class="pz-guia"><span>Así debe quedar</span><img alt="Dibujo terminado"></div>'; ctx.cuerpo.appendChild(z);
  P={ctx:ctx,z:z,nivel:0,giros:0,total:0,t0:0,timers:[]};
  pzElige(); PZ_IMG.forEach(function(u){var im=new Image(); im.src=u;});
  ctx.a('🧩 Puzle 1/'+NPZ); ctx.b('🔄 0');
  intro(ctx,'🎁','El regalo revuelto','Un viento travieso ha revuelto cuatro dibujos de los elfos. Toca cada pieza para girarla hasta que el dibujo vuelva a verse bien. Cada puzle es una imagen distinta y van siendo un poquito más difíciles. Cuantos menos giros, mejor. Cuando vuelvas al bosque te esperarán otros cuatro dibujos nuevos.','¡A ordenar!',function(){P.t0=performance.now(); nivel();});
}
function nivel(){
  var n=NIV[P.nivel], url=PZ_IMG[P.nivel], tb=P.z.querySelector('.pz-tablero'); tb.innerHTML=''; tb.style.gridTemplateColumns='repeat('+n+',1fr)'; P.giros=0;
  P.ctx.a('🧩 Puzle '+(P.nivel+1)+'/'+NPZ); P.ctx.b('🔄 0'); P.z.querySelector('.pz-guia img').src=url;
  P.z.querySelector('.pz-estado').textContent='Toca las piezas para girarlas';
  for(var i=0;i<n*n;i++){(function(i){var r=1+Math.floor(Math.random()*3); var b=document.createElement('button'); b.type='button'; b.className='pz-pieza'; b.dataset.r=r;
    b.style.backgroundImage='url('+url+')'; b.style.backgroundSize=(n*100)+'% '+(n*100)+'%'; b.style.backgroundPosition=((i%n)/(n-1)*100)+'% '+(Math.floor(i/n)/(n-1)*100)+'%'; b.style.transform='rotate('+(r*90)+'deg)'; b.setAttribute('aria-label','Pieza '+(i+1));
    b.addEventListener('click',function(){if(!P||P.z.classList.contains('hecho'))return; var rr=+b.dataset.r+1; b.dataset.r=rr; b.style.transform='rotate('+(rr*90)+'deg)'; P.giros++; P.total++; P.ctx.b('🔄 '+P.giros); if(Sonido.activo())Sonido.tono(700+(rr%4)*90,0,.15,'triangle',.035); revisa();});
    tb.appendChild(b);})(i);}
}
function revisa(){
  var ok=Array.prototype.every.call(P.z.querySelectorAll('.pz-pieza'),function(b){return (+b.dataset.r)%4===0;}); if(!ok)return;
  P.z.classList.add('hecho'); if(Sonido.activo())Sonido.campanita();
  var k=P.nivel+1; P.z.querySelector('.pz-estado').textContent=k<NPZ?('¡Puzle '+k+' de '+NPZ+' completado!'):'¡Los cuatro puzles completados!';
  P.nivel++;
  if(P.nivel<NPZ){
    P.timers.push(setTimeout(function(){if(!P)return;
      var d=document.createElement('div'); d.className='fin bq-intro pz-paso';
      d.innerHTML='<div class="tarjeta"><img class="pz-mini" alt=""><h2></h2><p></p><div class="botones"><button class="boton verde" type="button">Siguiente puzle</button></div></div>';
      d.querySelector('.pz-mini').src=PZ_IMG[k-1]; d.querySelector('h2').textContent='¡Puzle '+k+' de '+NPZ+' completado!';
      d.querySelector('p').textContent='Has recompuesto «'+PZ_NOM[k-1]+'» en '+P.giros+' giros. El siguiente es «'+PZ_NOM[k]+'»'+(NIV[k]>NIV[k-1]?' y tiene piezas más pequeñas.':'.');
      var b=d.querySelector('button'); b.addEventListener('click',function(){d.remove(); P.z.classList.remove('hecho'); nivel();});
      P.z.appendChild(d); b.focus({preventScroll:true});
    },1100));
  } else {
    P.timers.push(setTimeout(function(){if(!P)return; var s=Math.round((performance.now()-P.t0)/1000), g=P.total;
      var t=g<=80?'¡Manos mágicas de elfo!':(g<=130?'¡Qué buen ojo de elfo!':'¡Lo has conseguido!');
      if(P.cola){P.cola.pos+=NPZ; pzGuarda(P.cola);} P.ctx.fin({titulo:t,puntos:'🧩 4 de 4 puzles · 🔄 '+g+' giros en '+s+' s',mensaje:'¡Enhorabuena! Has recompuesto los cuatro dibujos, uno distinto tras otro. Los elfos aplauden tu paciencia y tu magia. La próxima vez te esperan cuatro dibujos nuevos.'});},1500));
  }
}
function puzlePar(){if(!P)return; P.timers.forEach(clearTimeout); P=null;}
S.Juegos.puzle={titulo:'El regalo revuelto',zona:'bosque',fondo:'assets/bosque-escritorio.webp',iniciar:puzleIni,parar:puzlePar};

/* ---------- 6 · La caramelería de los elfos (bolas de nieve a las cintas) ---------- */
var K=null, K_DUR=45, K_CAP=24;
var K_COSAS=['galleta','chocolate','baston','jengibre','regalo','bola'];
var K_IMG=null;
function kCarga(){ if(K_IMG)return; K_IMG={}; K_COSAS.concat(['dispensador','cuenco']).forEach(function(n){var im=new Image(); im.src='assets/car-'+n+'.webp'; K_IMG[n]=im;}); var f=new Image(); f.src='assets/carameleria-interior.webp'; K_IMG.fondo=f; }
function kOk(n){var im=K_IMG[n]; return im&&im.complete&&im.naturalWidth>0;}
// dibuja una imagen centrada en (x,y) con un tamaño máximo (caja cuadrada)
function kSprite(c,n,x,y,caja,rot){ if(!kOk(n))return; var im=K_IMG[n], s=caja/Math.max(im.naturalWidth,im.naturalHeight), w=im.naturalWidth*s, h=im.naturalHeight*s; c.save(); c.translate(x,y); if(rot)c.rotate(rot); c.drawImage(im,-w/2,-h/2,w,h); c.restore(); }
function carIni(ctx){
  kCarga();
  var z=document.createElement('div'); z.className='tr-zona kc-zona'; var cv=document.createElement('canvas'); cv.className='canvas-juego'; z.appendChild(cv); ctx.cuerpo.appendChild(z);
  var mejor=0; try{mejor=+localStorage.getItem('somos-caramelos-mejor')||0;}catch(_){}
  K={ctx:ctx,cv:cv,c:cv.getContext('2d'),W:0,H:0,cintas:[],bolas:[],caen:[],chis:[],textos:[],pts:0,cuenco:0,llenos:0,t:0,on:false,fin:false,raf:0,last:0,mejor:mejor,fiesta:0,vaciar:0,aciertos:0,tiros:0,sem:[]};
  for(var q=0;q<K_CAP+8;q++)K.sem.push({a:Math.random()*6.283,u:Math.random(),v:Math.random()});
  function aj(){var d=Math.min(window.devicePixelRatio||1,2),r=cv.getBoundingClientRect(); K.W=r.width; K.H=r.height; cv.width=r.width*d; cv.height=r.height*d; K.c.setTransform(d,0,0,d,0,0); kCintas();}
  aj(); K.aj=aj; window.addEventListener('resize',aj);
  cv.addEventListener('pointerdown',function(e){ if(!K||!K.on)return; var r=cv.getBoundingClientRect(); kLanza(e.clientX-r.left,e.clientY-r.top); });
  ctx.a('🍬 0'); ctx.b('⏱ '+K_DUR+' s · 🏆 '+mejor);
  K.raf=requestAnimationFrame(kBucle);
  intro(ctx,'🍬','La caramelería de los elfos','En la caramelería las cintas mágicas llevan cartelitos con galletas, chocolate, bastones, hombrecitos de jengibre, regalos y bolas de Navidad. Toca un cartelito para lanzarle una bola de nieve. Cada acierto hace caer bastones de caramelo en el cuenco y cuando el cuenco se llena ganas un gran premio. Tienes cuarenta y cinco segundos.','¡A lanzar!',function(){ if(!K)return; K.on=true; K.t=0; });
}
function kCintas(){
  if(!K)return; var mov=K.W<700, ys=mov?[.12,.28,.44]:[.13,.30,.47];
  var prev=K.cintas; K.cintas=ys.map(function(y,i){var c=prev[i]||{obj:[],sig:.3+i*.5}; c.y=y*K.H; c.dir=i%2?-1:1; c.v=(mov?55:85)+i*(mov?12:20); return c;});
}
function kTam(){return Math.max(26,Math.min(K.W,K.H)*(K.W<700?.09:.085));}
function kLanza(x,y){
  K.tiros++; var sx=K.W*.5, sy=K.H-14;
  K.bolas.push({sx:sx,sy:sy,tx:x,ty:y,t:0,dur:.32});
  if(Sonido.activo())Sonido.silbido&&Sonido.silbido();
}
// colocación del dispensador y del cuenco (abajo a la izquierda)
function kCuenco(){var mov=K.W<700, bw=mov?K.W*.3:Math.min(K.W*.13,K.H*.26), bh=bw*196/246, x=mov?K.W*.19:K.W*.11, dh=mov?K.H*.2:K.H*.22, dw=dh*170/276, by=K.H-6;
  return {x:x,y:by,w:bw,h:bh,rim:by-bh*.78,dh:dh,dw:dw,dy:by-bh-dh*.5-K.H*.012,sx:x+dw*.12,sy:by-bh-K.H*.012-dh*.1};}
function kBucle(ts){
  if(!K)return; var dt=Math.min(.05,(ts-(K.last||ts))/1000); K.last=ts; var c=K.c,W=K.W,H=K.H,R=kTam();
  if(K.on&&!K.fin){K.t+=dt; var q=Math.max(0,Math.ceil(K_DUR-K.t)); K.ctx.b('⏱ '+q+' s · 🏆 '+Math.max(K.mejor,K.pts)); if(K.t>=K_DUR)kFin();}
  var vel=1+Math.min(1,K.t/K_DUR)*.6;
  K.cintas.forEach(function(ci,i){
    ci.sig-=dt; if(K.on&&ci.sig<=0){ci.sig=(1.3+Math.random()*1.1)/vel; ci.obj.push({x:ci.dir>0?-R:W+R,t:K_COSAS[Math.floor(Math.random()*K_COSAS.length)],vivo:true,cae:0});}
    ci.obj.forEach(function(o){o.x+=ci.dir*ci.v*vel*dt; if(!o.vivo)o.cae+=dt;});
    ci.obj=ci.obj.filter(function(o){return o.x>-R*2&&o.x<W+R*2&&o.cae<.6;});
  });
  K.bolas.forEach(function(b){b.t+=dt; if(b.t>=b.dur&&!b.hecho){b.hecho=true; kImpacto(b.tx,b.ty);}});
  K.bolas=K.bolas.filter(function(b){return b.t<b.dur+.05;});
  var cu=kCuenco();
  K.caen.forEach(function(p){p.vy+=900*dt; p.y+=p.vy*dt; p.x+=(p.tx-p.x)*Math.min(1,dt*4); p.r+=p.vr*dt; if(p.y>=cu.rim-Math.min(1,K.cuenco/K_CAP)*cu.h*.5&&!p.dentro){p.dentro=true; K.cuenco=Math.min(K_CAP,K.cuenco+1); if(K.cuenco>=K_CAP&&!K.fiesta)kLleno();}});
  K.caen=K.caen.filter(function(p){return !p.dentro;});
  if(K.fiesta){K.fiesta-=dt; if(K.fiesta<=0){K.fiesta=0; K.vaciar=.8;}}
  if(K.vaciar){K.vaciar-=dt; K.cuenco=Math.max(0,K.cuenco-K_CAP*dt/.8); if(K.vaciar<=0){K.vaciar=0;K.cuenco=0;}}
  // ---- dibujo ----
  c.clearRect(0,0,W,H);
  if(kOk('fondo')){var im=K_IMG.fondo, s=Math.max(W/im.naturalWidth,H/im.naturalHeight), w=im.naturalWidth*s, h=im.naturalHeight*s; c.drawImage(im,(W-w)/2,(H-h)/2,w,h);} else {c.fillStyle='#2a1a30'; c.fillRect(0,0,W,H);}
  var vg=c.createLinearGradient(0,0,0,H); vg.addColorStop(0,'rgba(8,10,40,.42)'); vg.addColorStop(.55,'rgba(8,10,40,.18)'); vg.addColorStop(1,'rgba(8,10,40,.5)'); c.fillStyle=vg; c.fillRect(0,0,W,H);
  K.cintas.forEach(function(ci,ii){
    var y=ci.y, bt=y+R*.62, bh=R*.34, off=(ts/1000)*ci.v*ci.dir;
    // sombra y soporte de madera
    c.fillStyle='rgba(5,5,25,.4)'; c.beginPath(); c.roundRect(-4,bt+bh*.9,W+8,bh*.5,6); c.fill();
    var gm=c.createLinearGradient(0,bt,0,bt+bh); gm.addColorStop(0,'#4a3550'); gm.addColorStop(.5,'#2c2036'); gm.addColorStop(1,'#1b1326'); c.fillStyle=gm; c.beginPath(); c.roundRect(-4,bt,W+8,bh,bh/2); c.fill();
    // rieles dorados
    c.strokeStyle='#f0c060'; c.lineWidth=2.5; c.beginPath(); c.moveTo(0,bt+1.5); c.lineTo(W,bt+1.5); c.stroke(); c.strokeStyle='#a8742a'; c.lineWidth=1.5; c.beginPath(); c.moveTo(0,bt+bh-1.5); c.lineTo(W,bt+bh-1.5); c.stroke();
    // rayas rojiblancas que avanzan
    c.save(); c.beginPath(); c.rect(0,bt+bh*.22,W,bh*.56); c.clip(); var per=26; for(var rx=(off%per)-per*2; rx<W+per; rx+=per){c.fillStyle='rgba(255,255,255,.16)'; c.beginPath(); c.moveTo(rx,bt+bh*.78); c.lineTo(rx+per*.35,bt+bh*.78); c.lineTo(rx+per*.35+bh*.3,bt+bh*.22); c.lineTo(rx+bh*.3,bt+bh*.22); c.closePath(); c.fill();} c.restore();
    // luces doradas en el borde
    for(var lx=((off*.0)%38)+10; lx<W; lx+=38){var al=.55+.45*Math.sin(ts/260+lx*.07+ii); c.fillStyle='rgba(255,214,120,'+al.toFixed(2)+')'; c.shadowColor='#ffd678'; c.shadowBlur=8; c.beginPath(); c.arc(lx,bt+bh+4,2.2,0,7); c.fill(); c.shadowBlur=0;}
    ci.obj.forEach(function(o){
      var cae=o.cae>0, oy=y+(cae?o.cae*o.cae*400:0); if(cae)c.globalAlpha=Math.max(0,1-o.cae/.6);
      // poste
      c.fillStyle='#6a3f1e'; c.fillRect(o.x-R*.05,oy+R*.3,R*.1,R*.38);
      // cartelito de madera con marco dorado y nieve encima
      var pw=R*1.3, ph=R*1.08, px=o.x-pw/2, py=oy-R*.64;
      c.shadowColor='rgba(0,0,20,.55)'; c.shadowBlur=10; c.shadowOffsetY=3;
      var gp=c.createLinearGradient(0,py,0,py+ph); gp.addColorStop(0,'#fff6dc'); gp.addColorStop(1,'#f0d9a8'); c.fillStyle=gp; c.beginPath(); c.roundRect(px,py,pw,ph,R*.2); c.fill(); c.shadowBlur=0; c.shadowOffsetY=0;
      c.strokeStyle='#d99a2e'; c.lineWidth=Math.max(3,R*.1); c.stroke(); c.strokeStyle='#8a5a1a'; c.lineWidth=1; c.beginPath(); c.roundRect(px+R*.07,py+R*.07,pw-R*.14,ph-R*.14,R*.14); c.stroke();
      c.fillStyle='#fff'; c.beginPath(); c.ellipse(o.x,py+R*.02,pw*.4,R*.12,0,Math.PI,0); c.fill(); c.beginPath(); c.arc(o.x-pw*.18,py,R*.1,0,7); c.arc(o.x+pw*.1,py-R*.02,R*.12,0,7); c.fill();
      kSprite(c,o.t,o.x,py+ph*.54,R*.98); c.globalAlpha=1;
    });
  });
  // dispensador y cuenco
  var lleno=K.cuenco/K_CAP;
  c.fillStyle='rgba(5,5,25,.35)'; c.beginPath(); c.ellipse(cu.x,cu.y,cu.w*.62,cu.h*.12,0,0,7); c.fill();
  // repisa dorada del dispensador
  c.fillStyle='#8a5a1a'; c.beginPath(); c.roundRect(cu.x-cu.dw*.7,cu.dy+cu.dh*.5,cu.dw*1.4,cu.h*.09+4,4); c.fill(); c.fillStyle='#f0c060'; c.fillRect(cu.x-cu.dw*.7,cu.dy+cu.dh*.5,cu.dw*1.4,2.5);
  kSprite(c,'dispensador',cu.x,cu.dy,cu.dh);
  kSprite(c,'cuenco',cu.x,cu.y-cu.h/2,cu.w*1.0);
  var n=Math.floor(K.cuenco);
  for(var k2=0;k2<n;k2++){var s2=K.sem[k2], fila=Math.floor(k2/5), col=k2%5; var px=cu.x+((col-2)/2+(s2.u-.5)*.3)*cu.w*.36, py=cu.rim+cu.h*.12-fila*cu.h*.11+(s2.v-.5)*cu.h*.05; kSprite(c,'baston',px,py,cu.w*.34,(s2.a%1.6)-.8);}
  if(n>0&&kOk('cuenco')){ // el frente del cuenco tapa la parte baja de los bastones
    var imb=K_IMG.cuenco, sb=cu.w/Math.max(imb.naturalWidth,imb.naturalHeight), bw2=imb.naturalWidth*sb, bh2=imb.naturalHeight*sb, top=cu.y-cu.h/2-bh2/2+bh2*.5;
    c.save(); c.beginPath(); c.rect(cu.x-bw2,top+bh2*.0,bw2*2,bh2); c.clip(); c.beginPath(); c.rect(cu.x-bw2,cu.rim+cu.h*.18,bw2*2,bh2); c.clip(); c.drawImage(imb,cu.x-bw2/2,cu.y-cu.h/2-bh2/2,bw2,bh2); c.restore();}
  // etiqueta del cuenco
  var lw=cu.w*.62, lh=Math.max(16,R*.38), lx2=cu.x-lw/2, ly2=cu.y-lh-2;
  c.fillStyle='rgba(30,16,40,.8)'; c.strokeStyle='#f0c060'; c.lineWidth=1.5; c.beginPath(); c.roundRect(lx2,ly2-cu.h*.0,lw,lh,lh/2); c.fill(); c.stroke();
  c.fillStyle='#fff3c4'; c.font='800 '+Math.round(lh*.62)+'px Nunito,sans-serif'; c.textAlign='center'; c.textBaseline='middle'; c.fillText(Math.round(lleno*100)+'%',cu.x,ly2+lh/2+1); c.textBaseline='alphabetic';
  if(K.fiesta){c.save(); c.globalAlpha=.35+.25*Math.sin(ts/90); c.shadowColor='#ffe27a'; c.shadowBlur=30; c.fillStyle='#ffe27a'; c.beginPath(); c.ellipse(cu.x,cu.rim,cu.w*.5,cu.h*.2,0,0,7); c.fill(); c.restore();}
  K.caen.forEach(function(p){kSprite(c,'baston',p.x,p.y,R*.62,p.r);});
  // montoncito de nieve del lanzador
  var gn=c.createRadialGradient(W*.5,H-6,4,W*.5,H-6,R*1.3); gn.addColorStop(0,'#ffffff'); gn.addColorStop(.7,'#dfe9ff'); gn.addColorStop(1,'rgba(190,210,245,0)'); c.fillStyle=gn; c.beginPath(); c.ellipse(W*.5,H-2,R*1.25,R*.6,0,Math.PI,0); c.fill();
  K.bolas.forEach(function(b){var k=Math.min(1,b.t/b.dur), x=b.sx+(b.tx-b.sx)*k, y=b.sy+(b.ty-b.sy)*k-Math.sin(k*Math.PI)*Math.min(90,H*.12), r=R*.3*(1-k*.45); c.fillStyle='#fff'; c.shadowColor='rgba(190,215,255,.95)'; c.shadowBlur=10; c.beginPath(); c.arc(x,y,r,0,7); c.fill(); c.shadowBlur=0;});
  K.chis.forEach(function(s){s.v-=dt*1.6; s.x+=s.dx*dt; s.y+=s.dy*dt; s.dy+=200*dt; c.globalAlpha=Math.max(0,s.v); c.fillStyle=s.col; c.beginPath(); c.arc(s.x,s.y,s.r,0,7); c.fill();}); c.globalAlpha=1; K.chis=K.chis.filter(function(s){return s.v>0;});
  K.textos.forEach(function(t){t.v-=dt*.9; t.y-=40*dt; c.globalAlpha=Math.max(0,Math.min(1,t.v*1.5)); c.fillStyle=t.col||'#ffe27a'; c.font='800 '+t.s+'px Nunito,sans-serif'; c.textAlign='center'; c.strokeStyle='rgba(60,10,30,.85)'; c.lineWidth=4; c.strokeText(t.txt,t.x,t.y); c.fillText(t.txt,t.x,t.y);}); c.globalAlpha=1; K.textos=K.textos.filter(function(t){return t.v>0;});
  K.raf=requestAnimationFrame(kBucle);
}
function kImpacto(x,y){
  var R=kTam(), mejorO=null, md=1e9;
  K.cintas.forEach(function(ci){ci.obj.forEach(function(o){ if(!o.vivo)return; var d=Math.hypot(o.x-x,(ci.y-R*.1)-y); if(d<R*.85&&d<md){md=d; mejorO={o:o,y:ci.y};}});});
  if(!mejorO){ for(var i=0;i<7;i++)K.chis.push({x:x,y:y,dx:(Math.random()-.5)*160,dy:-Math.random()*120,r:2+Math.random()*3,v:.8,col:'#eef4ff'}); return; }
  var o=mejorO.o; o.vivo=false; o.cae=.001; K.aciertos++; K.pts+=10; K.ctx.a('🍬 '+K.pts);
  for(var j=0;j<14;j++)K.chis.push({x:o.x,y:mejorO.y-R*.2,dx:(Math.random()-.5)*260,dy:-Math.random()*220,r:2+Math.random()*3.5,v:1,col:['#ffd23f','#ff6a7a','#fff','#8ff0a0'][j%4]});
  K.textos.push({txt:'+10',x:o.x,y:mejorO.y-R,s:Math.round(R*.6),v:1});
  if(Sonido.activo()){Sonido.moneda&&Sonido.moneda();}
  var cu=kCuenco();
  for(var k=0;k<3;k++)K.caen.push({x:cu.sx+(Math.random()-.5)*4,y:cu.sy-k*16,vy:0,tx:cu.x+(Math.random()-.5)*cu.w*.4,r:Math.random()*6,vr:(Math.random()-.5)*8});
}
function kLleno(){
  K.fiesta=1.4; K.llenos++; K.pts+=100; K.ctx.a('🍬 '+K.pts);
  var cu=kCuenco(); K.textos.push({txt:'¡Cuenco lleno! +100',x:K.W/2,y:K.H*.58,s:Math.round(kTam()*.9),v:1.8,col:'#fff3a0'});
  for(var j=0;j<60;j++)K.chis.push({x:cu.x,y:cu.rim,dx:(Math.random()-.5)*520,dy:-200-Math.random()*380,r:2+Math.random()*4,v:1.4,col:['#ffd23f','#ff6a7a','#fff','#8ff0a0','#7fd0ff'][j%5]});
  if(Sonido.activo())Sonido.campanita&&Sonido.campanita();
}
function kFin(){
  K.fin=true; K.on=false; var p=K.pts, rec=p>K.mejor; if(rec){try{localStorage.setItem('somos-caramelos-mejor',String(p));}catch(_){}}
  var t=p>=450?'¡Maestra caramelera del Polo Norte!':(p>=250?'¡Qué puntería tan dulce!':(p>=100?'¡Los elfos están encantados!':'¡Los elfos quieren jugar otra vez!'));
  setTimeout(function(){ if(!K)return; K.ctx.fin({titulo:t,puntos:'🍬 '+p+' puntos · 🥣 '+K.llenos+(K.llenos===1?' cuenco lleno':' cuencos llenos')+' · 🏆 Mejor marca '+(rec?p:K.mejor)+(rec?' · ¡Nuevo récord!':''),mensaje:'Has acertado '+K.aciertos+(K.aciertos===1?' cartelito':' cartelitos')+' y los elfos ya tienen bastones de caramelo para toda la Navidad. ¡Gracias por ayudarnos en la caramelería!'}); },700);
}
function carPar(){if(!K)return; cancelAnimationFrame(K.raf); window.removeEventListener('resize',K.aj); K=null;}
S.Juegos.caramelos={titulo:'La caramelería de los elfos',zona:'bosque',fondo:'assets/bosque-escritorio.webp',iniciar:carIni,parar:carPar};
})();
