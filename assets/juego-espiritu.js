/* Medidor de espíritu navideño · preguntas para niños, termómetro mágico y diploma descargable */
(function(){
'use strict';
var S=window.Somos, Sonido=S.Sonido;
var PREGUNTAS=[
  {q:'¿Qué es lo que más te gusta de la Navidad?',o:[['👨‍👩‍👧','Estar con mi familia',3],['🎁','Abrir los regalos',2],['🍪','Los dulces y la comida rica',1]]},
  {q:'¿Has ayudado en casa estos días?',o:[['🧹','Sí, ¡mucho!',3],['🍽️','Un poquito',2],['😴','Todavía no, pero voy a empezar',1]]},
  {q:'¿Qué dejarías para Papá Noel?',o:[['🥕','Galletas para él y zanahorias para los renos',3],['🍪','Leche y galletas',2],['🥛','Un vaso de leche',1]]},
  {q:'¿Qué villancico cantas más?',o:[['🔔','«Campana sobre campana»',3],['🐟','«Los peces en el río»',2],['🎄','«Navidad, Navidad»',2]]},
  {q:'¿Cómo decoras tu casa en Navidad?',o:[['🎄','Montamos el árbol y el belén juntos',3],['✨','Pongo luces y bolas en mi cuarto',2],['👀','Miro cómo lo decoran los demás',1]]},
  {q:'Si un amigo está triste en Navidad, ¿qué haces?',o:[['🤗','Le doy un abrazo y juego con él',3],['🎨','Le hago un dibujo',2],['😄','Le cuento un chiste',2]]}
];
var NIVELES=[
  {max:9, nivel:'elfo aprendiz', est:1, nivelFinal:62, msg:'Tu corazón ya brilla como una lucecita de Navidad, y cada día brillará un poquito más.'},
  {max:13,nivel:'elfo ayudante', est:2, nivelFinal:78, msg:'Ayudas, compartes y sonríes. ¡Tienes mucha magia dentro!'},
  {max:16,nivel:'elfo mayor', est:3, nivelFinal:91, msg:'Tu espíritu navideño llega muy alto. ¡Los elfos están orgullosos de ti!'},
  {max:99,nivel:'elfo estrella', est:4, nivelFinal:100, msg:'Tu espíritu navideño es tan grande que ilumina todo el Polo Norte.'}
];
var MAXP=PREGUNTAS.length*3;
var st=null;
function el(t,c,h){var e=document.createElement(t); if(c)e.className=c; if(h!=null)e.innerHTML=h; return e;}
function nivelDe(p){for(var i=0;i<NIVELES.length;i++){if(p<=NIVELES[i].max)return NIVELES[i];} return NIVELES[NIVELES.length-1];}
function estrellas(n){var t=''; for(var i=0;i<4;i++)t+=(i<n?'★':'☆'); return t;}
function iniciar(ctx){
  var raiz=el('div','esp'); 
  var termo=el('div','esp-termo','<svg class="esp-svg" viewBox="0 0 191 520" aria-hidden="true" focusable="false"><defs><linearGradient id="espVid" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a2148"/><stop offset=".5" stop-color="#5a2f4e"/><stop offset="1" stop-color="#8e3a36"/></linearGradient><linearGradient id="espLiq" gradientUnits="userSpaceOnUse" x1="0" y1="104" x2="0" y2="432"><stop offset="0" stop-color="#ffe45c"/><stop offset=".2" stop-color="#ffae2c"/><stop offset=".5" stop-color="#ff5a1f"/><stop offset=".8" stop-color="#e3162c"/><stop offset="1" stop-color="#b30f2a"/></linearGradient><linearGradient id="espCil" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#5a0010" stop-opacity=".45"/><stop offset=".3" stop-color="#fff" stop-opacity=".38"/><stop offset=".55" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#5a0010" stop-opacity=".4"/></linearGradient><radialGradient id="espBulboLuz" gradientUnits="userSpaceOnUse" cx="95" cy="414" r="24"><stop offset="0" stop-color="#fff6b0"/><stop offset=".4" stop-color="#ffd060" stop-opacity=".75"/><stop offset="1" stop-color="#ff9a30" stop-opacity="0"/></radialGradient><radialGradient id="espAura"><stop offset="0" stop-color="#fff4c0" stop-opacity=".95"/><stop offset=".4" stop-color="#ffd060" stop-opacity=".45"/><stop offset="1" stop-color="#ffb030" stop-opacity="0"/></radialGradient><linearGradient id="espOro" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff2b8"/><stop offset=".5" stop-color="#e2a638"/><stop offset="1" stop-color="#fff2b8"/></linearGradient><clipPath id="espForma"><path d="M83 382.07V116a12 12 0 0 1 24 0V382.07A25 25 0 1 1 83 382.07Z"/></clipPath></defs><image href="assets/termometro.webp" x="0" y="0" width="191" height="520"/><path d="M83 382.07V116a12 12 0 0 1 24 0V382.07A25 25 0 1 1 83 382.07Z" fill="url(#espVid)" stroke="#4a2410" stroke-width="7"/><g clip-path="url(#espForma)"><g class="esp-liq"><rect x="76" y="100" width="40" height="360" fill="url(#espLiq)"/><rect x="76" y="100" width="40" height="360" fill="url(#espCil)"/><circle class="esp-burb" cx="91" cy="380" r="1.6" fill="#fff6c0"/><circle class="esp-burb" cx="98" cy="372" r="1.1" fill="#fff6c0"/><circle class="esp-burb" cx="94" cy="392" r="1.6" fill="#fff6c0"/><circle class="esp-burb" cx="100" cy="398" r="1.1" fill="#fff6c0"/><circle class="esp-burb" cx="89" cy="402" r="1.6" fill="#fff6c0"/><circle class="esp-burb" cx="96" cy="420" r="1.1" fill="#fff6c0"/></g><rect class="esp-menisco" x="83" y="381" width="24" height="3.4" rx="1.7" fill="#fff3b0" opacity=".9"/><g stroke="#ffe9b0" stroke-opacity=".8" stroke-width=".9" fill="none"><path d="M98.5 368.4H104.5"/><path d="M98.5 354.8H104.5"/><path d="M98.5 341.2H104.5"/><path d="M95 327.6H104.5"/><path d="M98.5 314.0H104.5"/><path d="M98.5 300.4H104.5"/><path d="M98.5 286.8H104.5"/><path d="M95 273.2H104.5"/><path d="M98.5 259.6H104.5"/><path d="M98.5 246.0H104.5"/><path d="M98.5 232.4H104.5"/><path d="M95 218.8H104.5"/><path d="M98.5 205.2H104.5"/><path d="M98.5 191.6H104.5"/><path d="M98.5 178.0H104.5"/><path d="M95 164.4H104.5"/><path d="M98.5 150.8H104.5"/><path d="M98.5 137.2H104.5"/><path d="M98.5 123.6H104.5"/><path d="M95 110.0H104.5"/></g><circle class="esp-luz" cx="95" cy="404" r="25" fill="url(#espBulboLuz)"/><rect x="87" y="114" width="2.8" height="262" rx="1.4" fill="#fff" opacity=".4"/><ellipse cx="100.5" cy="118" rx="1.8" ry="3" fill="#fff" opacity=".7"/><ellipse cx="85.5" cy="393" rx="8" ry="4.6" transform="rotate(-38 85.5 393)" fill="#fff" opacity=".85"/><circle cx="102" cy="418" r="1.8" fill="#fff" opacity=".7"/></g><path d="M83 382.07V116a12 12 0 0 1 24 0V382.07A25 25 0 1 1 83 382.07Z" fill="none" stroke="url(#espOro)" stroke-width="2.6"/><circle class="esp-aura" cx="94" cy="26" r="36" fill="url(#espAura)"/><path class="esp-brilla" d="M94 2l2.2 7.8 7.8 2.2-7.8 2.2L94 22l-2.2-7.8L84 12l7.8-2.2z" fill="#fff"/><path class="esp-brilla b2" d="M128 26l1.6 5.4 5.4 1.6-5.4 1.6-1.6 5.4-1.6-5.4-5.4-1.6 5.4-1.6z" fill="#fff6c8"/><path class="esp-brilla b3" d="M62 40l1.4 4.6 4.6 1.4-4.6 1.4-1.4 4.6-1.4-4.6-4.6-1.4 4.6-1.4z" fill="#fff6c8"/></svg><div class="esp-chispas"></div>');
  termo.setAttribute('role','img'); termo.setAttribute('aria-label','Termómetro del espíritu navideño');
  var panel=el('div','esp-panel');
  raiz.appendChild(termo); raiz.appendChild(panel); ctx.cuerpo.appendChild(raiz);
  st={ctx:ctx,raiz:raiz,termo:termo,panel:panel,i:0,puntos:0,bloq:false,nombre:'',timer:0};
  nivel(0);
  intro();
}
function nivel(p){st.termo.style.setProperty('--n',String(p));}
function intro(){
  st.ctx.a('Medidor'); st.ctx.b('');
  var p=st.panel; p.innerHTML='';
  var c=el('div','esp-tarjeta esp-intro');
  c.innerHTML='<div class="esp-elfos" aria-hidden="true"><img src="assets/elfo-risa.webp" alt=""><img src="assets/elfa-risa.webp" alt=""></div><h2>¿Cuánto espíritu navideño tienes?</h2><p>Responde seis preguntas muy fáciles y el termómetro mágico lo descubrirá. No hay respuestas malas, ¡solo más o menos magia!</p>';
  var b=el('button','boton verde','¡Vamos allá!'); b.type='button'; b.addEventListener('click',function(){Sonido.campanita(); pregunta();}); c.appendChild(b);
  p.appendChild(c); b.focus({preventScroll:true});
}
function pregunta(){
  var P=PREGUNTAS[st.i], p=st.panel; st.bloq=false; p.innerHTML='';
  st.ctx.a('Pregunta '+(st.i+1)+' de '+PREGUNTAS.length); st.ctx.b('');
  var c=el('div','esp-tarjeta');
  var pun=el('div','esp-puntos'); pun.setAttribute('aria-hidden','true'); for(var k=0;k<PREGUNTAS.length;k++){pun.appendChild(el('span',k<st.i?'hecho':(k===st.i?'ahora':'')));} c.appendChild(pun);
  var h=el('h2','esp-pregunta'); h.textContent=P.q; c.appendChild(h);
  var ops=el('div','esp-opciones');
  P.o.forEach(function(o){
    var b=el('button','esp-op'); b.type='button';
    b.innerHTML='<span class="esp-emoji" aria-hidden="true"></span><span class="esp-texto"></span>'; b.querySelector('.esp-emoji').textContent=o[0]; b.querySelector('.esp-texto').textContent=o[1];
    b.addEventListener('click',function(){responde(b,o[2]);}); ops.appendChild(b);
  });
  c.appendChild(ops); p.appendChild(c);
  c.classList.add('entra');
}
function chispas(){
  var cont=st.termo.querySelector('.esp-chispas'); 
  for(var i=0;i<10;i++){var s=el('span','esp-chispa'); s.style.left=(10+Math.random()*80)+'%'; s.style.animationDelay=(Math.random()*.3)+'s'; cont.appendChild(s); (function(n){setTimeout(function(){if(n.parentNode)n.parentNode.removeChild(n);},1400);})(s);}
}
function responde(b,v){
  if(st.bloq)return; st.bloq=true; b.classList.add('elegida');
  var ops=st.panel.querySelectorAll('.esp-op'); for(var i=0;i<ops.length;i++){if(ops[i]!==b)ops[i].classList.add('apagada'); ops[i].disabled=true;}
  st.puntos+=v; st.i++;
  nivel(Math.round(st.puntos/MAXP*100)); chispas(); Sonido.campanita();
  st.timer=setTimeout(function(){ if(!st)return; if(st.i<PREGUNTAS.length)pregunta(); else resultado(); },1100);
}
function resultado(){
  try{if(S.contar)S.contar('fin-espiritu','Fin: Medidor de espíritu navideño');}catch(e){}   /* r37: contador */
  var N=nivelDe(st.puntos), p=st.panel; p.innerHTML='';
  st.ctx.a(''); st.ctx.b('');
  nivel(N.nivelFinal); chispas(); Sonido.final();
  var c=el('div','esp-tarjeta esp-resultado entra');
  c.innerHTML='<div class="esp-vitor" aria-hidden="true"><img class="v1" src="assets/elfo-risa.webp" alt=""><div class="esp-confeti"></div><img class="v2" src="assets/elfa-risa.webp" alt=""></div>'+
    '<p class="esp-est" aria-hidden="true"></p><h2 class="esp-nivel"></h2><p class="esp-msg"></p>'+
    '<div class="esp-nombre"><label for="esp-nom">Escribe tu nombre para el diploma (si quieres)</label><div class="esp-fila"><input id="esp-nom" type="text" maxlength="24" autocomplete="off" placeholder="Tu nombre"><button type="button" class="boton verde" id="esp-crear">Crear mi diploma</button></div></div>'+
    '<div class="esp-diploma" hidden></div><div class="esp-acciones"><button type="button" class="boton suave" id="esp-otra">Volver a jugar</button></div>';
  c.querySelector('.esp-est').textContent=estrellas(N.est);
  c.querySelector('.esp-nivel').textContent='¡Espíritu navideño de '+N.nivel+'!';
  c.querySelector('.esp-msg').textContent=N.msg;
  p.appendChild(c);
  var conf=c.querySelector('.esp-confeti'); for(var i=0;i<18;i++){var f=el('span'); f.style.left=(Math.random()*100)+'%'; f.style.animationDelay=(Math.random()*2)+'s'; f.style.background=['#ff4a4a','#ffd23f','#52e08a','#4aa8ff','#ff7ad9'][i%5]; conf.appendChild(f);}
  var inp=c.querySelector('#esp-nom');
  c.querySelector('#esp-crear').addEventListener('click',function(){st.nombre=(inp.value||'').replace(/\s+/g,' ').trim(); diploma(c,N);});
  inp.addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault(); st.nombre=(inp.value||'').replace(/\s+/g,' ').trim(); diploma(c,N);}});
  c.querySelector('#esp-otra').addEventListener('click',function(){st.i=0; st.puntos=0; nivel(0); intro();});
}
/* ---------- Diploma (se dibuja en un lienzo de 2480×1754, sin enviar nada a ningún sitio) ---------- */
function cargaImg(src){return new Promise(function(ok,ko){var i=new Image(); i.onload=function(){ok(i);}; i.onerror=ko; i.src=src;});}
function ajusta(cx,texto,max,fuente,tam,min){var t=tam; do{cx.font=fuente.replace('{s}',t); if(cx.measureText(texto).width<=max)break; t-=2;}while(t>(min||30)); return t;}
function espaciado(x,txt,cx,y,sp){ // texto centrado con separación entre letras
  var w=0,i,a=[]; for(i=0;i<txt.length;i++){a.push(x.measureText(txt[i]).width); w+=a[i]+(i<txt.length-1?sp:0);}
  var px=cx-w/2, ta=x.textAlign; x.textAlign='left'; for(i=0;i<txt.length;i++){x.fillText(txt[i],px,y); px+=a[i]+sp;} x.textAlign=ta; return w;
}
function oroGrad(x,x0,y0,x1,y1){var g=x.createLinearGradient(x0,y0,x1,y1); g.addColorStop(0,'#8a6314'); g.addColorStop(.22,'#d9ae4b'); g.addColorStop(.42,'#fbe8a0'); g.addColorStop(.6,'#c99a33'); g.addColorStop(.8,'#f0cf77'); g.addColorStop(1,'#8a6314'); return g;}
function pergamino(x,W,H){
  var g=x.createRadialGradient(W/2,H/2,H*.12,W/2,H/2,W*.62); g.addColorStop(0,'#fdf8ea'); g.addColorStop(.6,'#f6ecd2'); g.addColorStop(1,'#e6d4a6'); x.fillStyle=g; x.fillRect(0,0,W,H);
  // manchas suaves y fibras
  var seed=7; function r(){seed=(seed*16807)%2147483647; return seed/2147483647;}
  for(var i=0;i<26;i++){var cx=r()*W,cy=r()*H,rad=180+r()*420,gg=x.createRadialGradient(cx,cy,0,cx,cy,rad); gg.addColorStop(0,'rgba(176,134,58,'+(.035+r()*.04).toFixed(3)+')'); gg.addColorStop(1,'rgba(176,134,58,0)'); x.fillStyle=gg; x.fillRect(cx-rad,cy-rad,rad*2,rad*2);}
  x.lineWidth=1.4; for(i=0;i<700;i++){var fx=r()*W,fy=r()*H,a=r()*6.283,l=20+r()*70; x.strokeStyle='rgba(120,90,40,'+(.03+r()*.05).toFixed(3)+')'; x.beginPath(); x.moveTo(fx,fy); x.quadraticCurveTo(fx+Math.cos(a)*l*.5+r()*8,fy+Math.sin(a)*l*.5+r()*8,fx+Math.cos(a)*l,fy+Math.sin(a)*l); x.stroke();}
  // grano
  var gw=Math.round(W/4),gh=Math.round(H/4),c=document.createElement('canvas'); c.width=gw; c.height=gh; var cc=c.getContext('2d'), im=cc.createImageData(gw,gh), d=im.data;
  for(i=0;i<d.length;i+=4){var v=r(); d[i]=110; d[i+1]=80; d[i+2]=35; d[i+3]=v<.5?0:Math.round((v-.5)*34);} cc.putImageData(im,0,0); x.imageSmoothingEnabled=true; x.drawImage(c,0,0,W,H);
  // bordes envejecidos
  var vg=x.createRadialGradient(W/2,H/2,H*.45,W/2,H/2,W*.62); vg.addColorStop(0,'rgba(120,80,30,0)'); vg.addColorStop(1,'rgba(120,80,30,.28)'); x.fillStyle=vg; x.fillRect(0,0,W,H);
}
function hoja(x,L,Wd){ // hoja de acebo con el nervio a lo largo del eje +x
  var n=60,i,t,w,top=[],bot=[];
  for(i=0;i<=n;i++){t=i/n; w=Wd*Math.pow(Math.sin(Math.PI*Math.pow(t,.8)),.85)*(.72+.28*Math.abs(Math.cos(t*Math.PI*4.5))); top.push([t*L,-w]); bot.push([t*L,w]);}
  x.beginPath(); x.moveTo(0,0); top.forEach(function(p){x.lineTo(p[0],p[1]);}); for(i=n;i>=0;i--)x.lineTo(bot[i][0],bot[i][1]); x.closePath();
  var g=x.createLinearGradient(0,-Wd,0,Wd); g.addColorStop(0,'#2f8a52'); g.addColorStop(.5,'#1d5f3b'); g.addColorStop(1,'#144a2d'); x.fillStyle=g; x.fill();
  x.lineWidth=2.4; x.strokeStyle='#b8892b'; x.stroke();
  x.beginPath(); x.moveTo(0,0); x.lineTo(L*.92,0); x.lineWidth=2.2; x.strokeStyle='rgba(200,230,190,.75)'; x.stroke();
}
function baya(x,px,py,rd){var g=x.createRadialGradient(px-rd*.3,py-rd*.35,rd*.1,px,py,rd); g.addColorStop(0,'#ff8a8a'); g.addColorStop(.35,'#d3202f'); g.addColorStop(1,'#7e0f1c'); x.fillStyle=g; x.beginPath(); x.arc(px,py,rd,0,6.283); x.fill(); x.strokeStyle='#b8892b'; x.lineWidth=1.6; x.stroke(); x.fillStyle='rgba(255,255,255,.85)'; x.beginPath(); x.arc(px-rd*.35,py-rd*.4,rd*.22,0,6.283); x.fill();}
function ramita(x,px,py,ang,esc){x.save(); x.translate(px,py); x.rotate(ang); x.scale(esc,esc); [-0.55,0.1,0.75].forEach(function(a,k){x.save(); x.rotate(a); x.translate(4,0); hoja(x,118-k*6,30); x.restore();}); baya(x,6,-16,13); baya(x,-12,5,12.5); baya(x,12,10,12); x.restore();}
function copo(x,px,py,R,col,lw){
  x.save(); x.translate(px,py); x.strokeStyle=col; x.lineWidth=lw; x.lineCap='round';
  for(var k=0;k<6;k++){x.save(); x.rotate(k*Math.PI/3); x.beginPath(); x.moveTo(0,0); x.lineTo(R,0); x.stroke();
    [.4,.68].forEach(function(f,j){var bx=R*f,bl=R*(j?.2:.3); x.beginPath(); x.moveTo(bx,0); x.lineTo(bx+bl*.7,-bl); x.moveTo(bx,0); x.lineTo(bx+bl*.7,bl); x.stroke();});
    x.beginPath(); x.arc(R*1.04,0,lw*1.1,0,6.283); x.fillStyle=col; x.fill(); x.restore();}
  x.restore();
}
function espiral(x,cx,cy,r0,giros,dir,lw0){ // voluta de filigrana
  var pasos=90,i; x.lineCap='round';
  for(i=0;i<pasos;i++){var t0=i/pasos,t1=(i+1)/pasos,a0=dir*t0*giros*6.283,a1=dir*t1*giros*6.283,rr0=r0*(1-t0*.93),rr1=r0*(1-t1*.93);
    x.lineWidth=Math.max(1.2,lw0*(1-t0*.8)); x.beginPath(); x.moveTo(cx+Math.cos(a0)*rr0,cy+Math.sin(a0)*rr0); x.lineTo(cx+Math.cos(a1)*rr1,cy+Math.sin(a1)*rr1); x.stroke();}
  x.beginPath(); x.arc(cx+Math.cos(dir*giros*6.283)*r0*.07,cy+Math.sin(dir*giros*6.283)*r0*.07,lw0*.9,0,6.283); x.fillStyle=x.strokeStyle; x.fill();
}
function esquina(x,ox,oy,sx,sy,oro){
  x.save(); x.translate(ox,oy); x.scale(sx,sy); x.strokeStyle=oro; x.fillStyle=oro; x.lineCap='round';
  // marco ornamental en L con volutas
  x.lineWidth=5; x.beginPath(); x.moveTo(40,300); x.lineTo(40,110); x.quadraticCurveTo(40,40,110,40); x.lineTo(300,40); x.stroke();
  espiral(x,150,150,70,2.1,1,6); espiral(x,60,255,46,1.9,-1,5); espiral(x,255,60,46,1.9,-1,5);
  x.lineWidth=3.5; x.beginPath(); x.moveTo(92,150); x.bezierCurveTo(92,210,60,230,40,300); x.moveTo(150,92); x.bezierCurveTo(210,92,230,60,300,40); x.stroke();
  x.beginPath(); x.arc(40,40,11,0,6.283); x.fill(); x.restore();
}
function medallon(x,px,py,R,oro){x.save(); x.strokeStyle=oro; x.lineWidth=5; x.beginPath(); x.arc(px,py,R,0,6.283); x.stroke(); x.lineWidth=2; x.beginPath(); x.arc(px,py,R-11,0,6.283); x.stroke(); copo(x,px,py,R*.62,oro,4.5); x.restore();}
function marco(x,W,H){
  var oro=oroGrad(x,0,0,W,H), m=78;
  x.strokeStyle=oro; x.lineWidth=16; x.strokeRect(m,m,W-2*m,H-2*m);
  x.lineWidth=4; x.strokeRect(m+30,m+30,W-2*(m+30),H-2*(m+30));
  x.lineWidth=2; x.strokeRect(m+44,m+44,W-2*(m+44),H-2*(m+44));
  // línea de puntos finos entre los dos filetes
  x.fillStyle=oro; for(var px=m+110;px<W-m-110;px+=26){x.beginPath(); x.arc(px,m+37,2,0,6.283); x.fill(); x.beginPath(); x.arc(px,H-m-37,2,0,6.283); x.fill();} for(var py=m+110;py<H-m-110;py+=26){x.beginPath(); x.arc(m+37,py,2,0,6.283); x.fill(); x.beginPath(); x.arc(W-m-37,py,2,0,6.283); x.fill();}
  var o=m+14; esquina(x,o,o,1,1,oro); esquina(x,W-o,o,-1,1,oro); esquina(x,o,H-o,1,-1,oro); esquina(x,W-o,H-o,-1,-1,oro);
  // acebo en las cuatro esquinas, hacia dentro
  ramita(x,m+235,m+235,Math.PI/4,.95); ramita(x,W-m-235,m+235,Math.PI*3/4,.95); ramita(x,m+235,H-m-235,-Math.PI/4,.95); ramita(x,W-m-235,H-m-235,-Math.PI*3/4,.95);
  // medallones con copos en el centro de cada lado
  [[W/2,m+30],[m+30,H/2],[W-m-30,H/2]].forEach(function(p){x.fillStyle='#f6ecd2'; x.beginPath(); x.arc(p[0],p[1],48,0,6.283); x.fill(); medallon(x,p[0],p[1],48,oro);});
}
function estrella(x,px,py,R,oro){x.beginPath(); for(var i=0;i<10;i++){var a=-Math.PI/2+i*Math.PI/5,r=i%2?R*.42:R; x.lineTo(px+Math.cos(a)*r,py+Math.sin(a)*r);} x.closePath(); x.fillStyle=oro; x.fill();}
function sello(x,px,py,R,logo,oro){
  // cintas
  x.save(); [[-1,'#a3182a','#7a1020'],[1,'#1f6b43','#134a2d']].forEach(function(c){x.save(); x.translate(px,py+R*.4); x.rotate(c[0]*.28); var g=x.createLinearGradient(0,0,0,R*1.2); g.addColorStop(0,c[1]); g.addColorStop(1,c[2]); x.fillStyle=g; x.beginPath(); x.moveTo(-R*.32,0); x.lineTo(R*.32,0); x.lineTo(R*.32,R*1.1); x.lineTo(0,R*.92); x.lineTo(-R*.32,R*1.1); x.closePath(); x.fill(); x.strokeStyle=oro; x.lineWidth=3; x.stroke(); x.restore();}); x.restore();
  // cera dorada con borde festoneado
  x.save(); x.shadowColor='rgba(60,35,5,.45)'; x.shadowBlur=26; x.shadowOffsetY=10;
  var n=34; x.beginPath(); for(var i=0;i<=n*8;i++){var a=i/(n*8)*6.283, rr=R*(1+.045*Math.sin(a*n)+.012*Math.sin(a*7)); x.lineTo(px+Math.cos(a)*rr,py+Math.sin(a)*rr);} x.closePath();
  var g=x.createRadialGradient(px-R*.35,py-R*.4,R*.1,px,py,R*1.05); g.addColorStop(0,'#fff0b0'); g.addColorStop(.35,'#e2b84f'); g.addColorStop(.75,'#b98a28'); g.addColorStop(1,'#8a6314'); x.fillStyle=g; x.fill(); x.restore();
  x.strokeStyle='rgba(120,80,10,.7)'; x.lineWidth=4; x.beginPath(); x.arc(px,py,R*.86,0,6.283); x.stroke(); x.strokeStyle='rgba(255,240,170,.8)'; x.lineWidth=2.5; x.beginPath(); x.arc(px,py,R*.82,0,6.283); x.stroke();
  // medallón central crema con el logotipo
  var m=x.createRadialGradient(px,py,R*.1,px,py,R*.7); m.addColorStop(0,'#fffaf0'); m.addColorStop(1,'#f3e6c4'); x.fillStyle=m; x.beginPath(); x.arc(px,py,R*.68,0,6.283); x.fill(); x.strokeStyle='rgba(138,99,20,.9)'; x.lineWidth=4; x.stroke();
  if(logo){var lh=R*1.12,lw=lh*logo.width/logo.height; x.drawImage(logo,px-lw/2,py-lh*.52,lw,lh);} else {x.fillStyle='#a3182a'; x.font='700 '+Math.round(R*.28)+'px Cinzel, serif'; x.textAlign='center'; x.fillText('SE',px,py+R*.1);}
  var br=x.createLinearGradient(px-R,py-R,px+R,py+R); br.addColorStop(0,'rgba(255,255,255,.5)'); br.addColorStop(.5,'rgba(255,255,255,0)'); x.fillStyle=br; x.beginPath(); x.arc(px,py,R,0,6.283); x.fill();
}
function pintaDiploma(logo,nombre,N,fecha){
  var W=2480,H=1754,cv=document.createElement('canvas'); cv.width=W; cv.height=H; var x=cv.getContext('2d');
  x.imageSmoothingQuality='high'; x.textBaseline='alphabetic'; x.textAlign='center';
  pergamino(x,W,H); marco(x,W,H);
  var oro=oroGrad(x,W*.3,0,W*.7,H), tinta='#4b3a24', cx=W/2;
  // logotipo
  if(logo){var lh=172,lw=lh*logo.width/logo.height; x.drawImage(logo,Math.round(cx-lw/2),200,Math.round(lw),lh);}   // más abajo que el medallón superior del marco (acaba en y=156) y centrado else {x.fillStyle='#a3182a'; x.font='600 64px Cinzel, serif'; x.fillText('Somos Elfos',cx,240);}
  // título
  x.font='600 136px Cinzel, "Times New Roman", serif'; x.fillStyle=oro; x.shadowColor='rgba(90,60,10,.35)'; x.shadowBlur=3; x.shadowOffsetY=3; espaciado(x,'DIPLOMA',cx,498,22); x.shadowColor='transparent';
  x.font='500 52px Cinzel, "Times New Roman", serif'; x.fillStyle='#8f1d2c'; espaciado(x,'DE ESPÍRITU NAVIDEÑO',cx,574,13);
  // filete con copo
  x.strokeStyle=oro; x.lineWidth=3; x.beginPath(); x.moveTo(cx-520,626); x.lineTo(cx-48,626); x.moveTo(cx+48,626); x.lineTo(cx+520,626); x.stroke(); copo(x,cx,626,30,oro,3.5);
  x.fillStyle=tinta; x.font='italic 500 56px "Cormorant Garamond", Georgia, serif'; x.fillText('Los elfos de Somos Elfos conceden este diploma a',cx,704);
  var nom=nombre||'un elfo muy especial', t=ajusta(x,nom,1500,'{s}px "Guion","Great Vibes", cursive',210,90); var nb=704+34+t*.78; x.fillStyle='#1c4a32'; x.fillText(nom,cx,nb);
  var ln=nb+42; x.strokeStyle=oro; x.lineWidth=3; x.beginPath(); x.moveTo(cx-640,ln); x.lineTo(cx+640,ln); x.stroke();
  x.fillStyle=tinta; x.font='italic 500 52px "Cormorant Garamond", Georgia, serif'; x.fillText('por su magnífico',cx,ln+72);
  x.fillStyle='#8f1d2c'; var tt='Espíritu navideño de '+N.nivel, t2=ajusta(x,tt,1900,'600 {s}px "Cormorant Garamond", Georgia, serif',118,70); x.fillText(tt,cx,ln+72+t2*.95);
  var ye=ln+72+t2*.95+56; for(var i=0;i<4;i++)estrella(x,cx+(i-1.5)*74,ye,(i<N.est?26:26),i<N.est?oro:'rgba(176,134,58,.28)');
  x.fillStyle=tinta; x.font='italic 500 46px "Cormorant Garamond", Georgia, serif';
  var pal=N.msg.split(' '), lin='', yy=ye+78, ancho=1560;
  for(var q=0;q<pal.length;q++){var pr=lin?lin+' '+pal[q]:pal[q]; if(x.measureText(pr).width>ancho&&lin){x.fillText(lin,cx,yy); yy+=58; lin=pal[q];} else lin=pr;} x.fillText(lin,cx,yy);
  // pie: fecha · sello · firma
  var by=1470;
  sello(x,cx,by-18,100,logo,oro);
  x.strokeStyle=oro; x.lineWidth=2.5; x.beginPath(); x.moveTo(430,by+78); x.lineTo(960,by+78); x.moveTo(W-960,by+78); x.lineTo(W-430,by+78); x.stroke();
  x.fillStyle=tinta; x.font='500 54px "Cormorant Garamond", Georgia, serif'; x.fillText(fecha,695,by+40);
  x.font='italic 500 36px "Cormorant Garamond", Georgia, serif'; x.fillStyle='#7a6648'; x.fillText('Fecha',695,by+124); x.fillText('Papá Noel · Polo Norte',W-695,by+130);
  x.fillStyle='#1b2a52'; x.font='400 170px "Mrs Saint Delafield", "Guion", cursive'; x.fillText('Papá Noel',W-695,by+66);
  return cv;
}
function aBlob(cv,tipo,calidad){return new Promise(function(ok,ko){try{cv.toBlob(function(b){b?ok(b):ko(new Error('vacío'));},tipo,calidad);}catch(e){ko(e);}});}
/* PDF mínimo de una página A4 apaisada con el diploma (JPEG) a página completa */
function aPdf(cv){
  return aBlob(cv,'image/jpeg',.93).then(function(jb){return jb.arrayBuffer();}).then(function(buf){
    var jpg=new Uint8Array(buf), enc=new TextEncoder(), partes=[], pos=0, off=[];
    function add(s){var b=typeof s==='string'?enc.encode(s):s; partes.push(b); pos+=b.length;}
    add('%PDF-1.4\n'); off[1]=pos; add('1 0 obj\n<</Type/Catalog/Pages 2 0 R>>\nendobj\n'); off[2]=pos; add('2 0 obj\n<</Type/Pages/Kids[3 0 R]/Count 1>>\nendobj\n');
    off[3]=pos; add('3 0 obj\n<</Type/Page/Parent 2 0 R/MediaBox[0 0 841.89 595.28]/Resources<</XObject<</Im0 4 0 R>>>>/Contents 5 0 R>>\nendobj\n');
    off[4]=pos; add('4 0 obj\n<</Type/XObject/Subtype/Image/Width '+cv.width+'/Height '+cv.height+'/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length '+jpg.length+'>>\nstream\n'); add(jpg); add('\nendstream\nendobj\n');
    var cs='q 841.89 0 0 595.28 0 0 cm /Im0 Do Q'; off[5]=pos; add('5 0 obj\n<</Length '+cs.length+'>>\nstream\n'+cs+'\nendstream\nendobj\n');
    var xr=pos; add('xref\n0 6\n0000000000 65535 f \n'); for(var i=1;i<=5;i++)add(('0000000000'+off[i]).slice(-10)+' 00000 n \n');
    add('trailer\n<</Size 6/Root 1 0 R>>\nstartxref\n'+xr+'\n%%EOF');
    return new Blob(partes,{type:'application/pdf'});
  });
}
function diploma(c,N){
  var cont=c.querySelector('.esp-diploma'); cont.hidden=false; cont.innerHTML='<p class="esp-espera">Preparando tu diploma…</p>';
  var L=function(f){return document.fonts&&document.fonts.load?document.fonts.load(f,'Aáñ'):Promise.resolve();};
  var fuentes=Promise.all([L('600 40px Cinzel'),L('500 40px Cinzel'),L('500 40px "Cormorant Garamond"'),L('italic 500 40px "Cormorant Garamond"'),L('600 40px "Cormorant Garamond"'),L('40px Guion'),L('40px "Mrs Saint Delafield"')]).catch(function(){});
  var fecha=new Date().toLocaleDateString('es-ES',{day:'numeric',month:'long',year:'numeric'});
  Promise.all([fuentes,cargaImg('assets/logo.webp').catch(function(){return null;})]).then(function(r){
    var nombre=st&&st.nombre, cv=pintaDiploma(r[1],nombre,N,fecha);
    return aBlob(cv,'image/png').then(function(b){return {cv:cv,b:b};},function(){ cv=pintaDiploma(null,nombre,N,fecha); return aBlob(cv,'image/png').then(function(b){return {cv:cv,b:b};}); });
  }).then(function(o){
    var url=URL.createObjectURL(o.b), base='diploma-espiritu-navideno'+(st&&st.nombre?'-'+st.nombre.toLowerCase().replace(/[^a-z0-9áéíóúüñ]+/g,'-'):'');
    cont.innerHTML='';
    var im=el('img'); im.src=url; im.alt='Diploma de espíritu navideño'+(st&&st.nombre?' para '+st.nombre:''); cont.appendChild(im);
    var fila=el('div','esp-descargas'); cont.appendChild(fila);
    var a=el('a','boton azul','⬇️ Descargar imagen (PNG)'); a.href=url; a.download=base+'.png'; fila.appendChild(a);
    aPdf(o.cv).then(function(pb){var u2=URL.createObjectURL(pb), p=el('a','boton azul','📄 Descargar PDF'); p.href=u2; p.download=base+'.pdf'; fila.appendChild(p);}).catch(function(){});
    cont.scrollIntoView&&cont.scrollIntoView({behavior:'smooth',block:'nearest'});
  }).catch(function(){cont.innerHTML='<p>No he podido preparar el diploma en este navegador.</p>';});
}
function parar(){ if(!st)return; clearTimeout(st.timer); st=null; }
S.Juegos.espiritu={titulo:'Medidor de espíritu navideño',iniciar:iniciar,parar:parar};
})();
