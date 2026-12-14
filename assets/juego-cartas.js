/* Juego · Oficina de cartas de Papá Noel (memoria de parejas) */
(function(){
'use strict';
var S=window.Somos, Sonido=S.Sonido;
var DIBUJOS=['reno','muneco','estrella','regalo','calcetin','baston','galleta','bola'];
var NOMBRES={reno:'Reno',muneco:'Muñeco de nieve',estrella:'Estrella',regalo:'Regalo',calcetin:'Calcetín',baston:'Bastón de caramelo',galleta:'Galleta de jengibre',bola:'Bola de Navidad'};
var PAREJAS=6, st=null;
function mensaje(seg){
  var t=seg<=45?'¡Memoria de reno mágico!':(seg<=100?'¡Qué buena memoria!':'¡Todas las cartas en su sitio!');
  return{t:t,m:'Has encontrado las seis parejas en '+seg+(seg===1?' segundo':' segundos')+'. Papá Noel ya puede leer todas las cartas gracias a ti.'};
}
function iniciar(ctx){
  var zona=document.createElement('div'); zona.className='cartas-zona';
  var rej=document.createElement('div'); rej.className='cartas-rejilla'; zona.appendChild(rej); ctx.cuerpo.appendChild(zona);
  var ayuda=document.createElement('div'); ayuda.className='ayuda-juego'; ayuda.textContent='Toca dos sobres para encontrar las parejas'; ctx.cuerpo.appendChild(ayuda);
  var elegidos=DIBUJOS.slice().sort(function(){return Math.random()-.5;}).slice(0,PAREJAS);
  var mazo=elegidos.concat(elegidos).sort(function(){return Math.random()-.5;});
  st={ctx:ctx,zona:zona,rej:rej,ayuda:ayuda,abiertas:[],bloqueo:false,hechas:0,t0:0,timer:0,acabado:false};
  mazo.forEach(function(d,i){
    var b=document.createElement('button'); b.type='button'; b.className='carta'; b.setAttribute('data-d',d); b.setAttribute('aria-label','Sobre '+(i+1));
    b.innerHTML='<span class="carta-in"><span class="carta-cara carta-dorso"></span><span class="carta-cara carta-frente"><img alt="" draggable="false"></span></span>';
    b.querySelector('img').src='assets/carta-'+d+'.webp';
    b.addEventListener('click',function(){abrir(b);}); rej.appendChild(b);
  });
  function ajusta(){
    var r=zona.getBoundingClientRect(), W=r.width-24, H=r.height-12-64, n=mazo.length;
    var best=null; [[4,3],[3,4],[6,2],[2,6]].forEach(function(g){var cols=g[0],rows=g[1],gap=Math.max(8,Math.min(16,W*.02));
      var cw=Math.min((W-gap*(cols-1))/cols,((H-gap*(rows-1))/rows)*0.8); if(!best||cw>best.cw)best={cols:cols,cw:cw,gap:gap};});
    var cw=Math.max(54,Math.min(best.cw,170));
    rej.style.gridTemplateColumns='repeat('+best.cols+','+cw+'px)'; rej.style.setProperty('--cw',cw+'px'); rej.style.setProperty('--ch',(cw*1.25)+'px'); rej.style.setProperty('--hueco',best.gap+'px');
  }
  st.ajusta=ajusta; window.addEventListener('resize',ajusta); ajusta();
  ctx.a('💌 0/'+PAREJAS); ctx.b('⏱ 0 s');
}
function abrir(b){
  if(!st||st.acabado||st.bloqueo||b.classList.contains('vuelta')||b.classList.contains('pareja'))return;
  if(!st.t0){st.t0=performance.now(); st.timer=setInterval(function(){if(st&&!st.acabado)st.ctx.b('⏱ '+Math.floor((performance.now()-st.t0)/1000)+' s');},500);}
  st.ayuda.classList.add('oculta');
  b.classList.add('vuelta'); b.setAttribute('aria-label',NOMBRES[b.getAttribute('data-d')]); Sonido.fallo();
  st.abiertas.push(b);
  if(st.abiertas.length<2)return;
  var a=st.abiertas[0],c=st.abiertas[1]; st.abiertas=[];
  if(a.getAttribute('data-d')===c.getAttribute('data-d')){
    setTimeout(function(){a.classList.add('pareja'); c.classList.add('pareja'); Sonido.campanita();},300);
    st.hechas++; st.ctx.a('💌 '+st.hechas+'/'+PAREJAS);
    if(st.hechas===PAREJAS){st.acabado=true; clearInterval(st.timer); var seg=Math.max(1,Math.round((performance.now()-st.t0)/1000)), m=mensaje(seg);
      setTimeout(function(){if(!st)return; st.ctx.fin({titulo:m.t,puntos:'💌 '+PAREJAS+'/'+PAREJAS+' en '+seg+' s',mensaje:m.m});},1200);}
  } else {
    st.bloqueo=true;
    setTimeout(function(){a.classList.remove('vuelta'); c.classList.remove('vuelta'); a.setAttribute('aria-label','Sobre'); c.setAttribute('aria-label','Sobre'); if(st)st.bloqueo=false;},950);
  }
}
function parar(){if(!st)return; clearInterval(st.timer); window.removeEventListener('resize',st.ajusta); st=null;}
S.Juegos.cartas={titulo:'Oficina de cartas de Papá Noel',fondo:'assets/correos.webp',iniciar:iniciar,parar:parar};
})();
