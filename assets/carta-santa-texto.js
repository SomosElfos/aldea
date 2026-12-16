/* Somos Elfos · «Escribe tu carta a Santa» · generador de la respuesta de Papá Noel.
   Todo ocurre en el navegador: no se envía nada a ningún sitio y no se guarda nada. */
(function(raiz){
'use strict';
var ACC={'á':'a','à':'a','ä':'a','â':'a','é':'e','è':'e','ë':'e','ê':'e','í':'i','ì':'i','ï':'i','î':'i','ó':'o','ò':'o','ö':'o','ô':'o','ú':'u','ù':'u','ü':'u','û':'u','ñ':'n','ç':'c'};
/* normaliza carácter a carácter (misma longitud), así se puede recortar el texto original en las mismas posiciones */
function plano(s){var o='';for(var i=0;i<s.length;i++){var c=s.charAt(i),l=c.toLowerCase();if(l.length!==1)l=c;o+=ACC[l]||l;}return o;}
function al(a){return a[Math.floor(Math.random()*a.length)];}
function mezcla(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t;}return a;}

/* ---------- Palabras que nunca se repiten en la carta ---------- */
var FEAS=['mierda','puta','puto','putas','putos','joder','jode','jodido','jodida','cono','gilipollas','gilipolla','cabron','cabrona','capullo','capulla','idiota','imbecil','estupido','estupida','subnormal','mamon','hostia','hostias','ostia','ostias','polla','pollas','culo','caca','pedo','pedos','pis','tonto','tonta','tontos','tontas','marica','maricon','zorra','follar','cojones','cojon','pene','teta','tetas','sexo','porno','mearse','cagar','cago','retrasado','retrasada','feo','fea','gordo','gorda','burro','burra','bobo','boba','pringado','pringada','asco','matar','mato','muerto','muerta'];
var NO_ECO=['pistola','escopeta','rifle','arma','armas','cuchillo','navaja','espada','metralleta','bomba','granada','cerveza','vino','alcohol','tabaco','cigarro','cigarros','vaper','vape','droga','drogas','dinero','euros','pasta','money','movil','telefono','iphone','tablet','tableta','ordenador','portatil','novio','novia','beso','besos','gta','duty','kombat','resident','evil','casino','apuesta','apuestas','tarjeta','calle','avenida','piso','portal','numero','direccion','correo','email','whatsapp','instagram','tiktok','youtube'].concat(FEAS);
/* Regalos que se pueden repetir tal cual (juguetes y cosas claramente para niños) */
var JUGUETES=['bici','bicis','bicicleta','bicicletas','bisi','bisicleta','patin','patines','patinete','patinetes','monopatin','skate','muneca','munecas','muneco','munecos','peluche','peluches','osito','ositos','oso','pelota','pelotas','balon','balones','lego','legos','playmobil','playmobils','clicks','puzle','puzles','puzzle','puzzles','rompecabezas','juego','juegos','juguete','juguetes','coche','coches','cochecito','cochecitos','teledirigido','tren','trenes','cocinita','casita','casa de munecas','castillo','dinosaurio','dinosaurios','robot','robots','cuento','cuentos','libro','libros','comic','comics','tebeo','pinturas','colores','rotuladores','ceras','acuarelas','plastilina','slime','disfraz','disfraces','mochila','estuche','gorro','bufanda','guantes','pijama','zapatillas','camiseta','sudadera','vestido','falda','pulsera','pulseras','collar','diadema','abalorios','consola','videojuego','videojuegos','nintendo','switch','playstation','play','xbox','camara','microscopio','telescopio','guitarra','piano','teclado','tambor','bateria','flauta','ukelele','karaoke','microfono','canasta','porteria','raqueta','cometa','trineo','globo','globos','kit','magia','experimentos','manualidades','unicornio','unicornios','barbie','barbies','pokemon','pikachu','cartas','cromos','album','figura','figuras','superheroe','superheroes','spiderman','batman','minecraft','mario','peppa','frozen','gormiti','hot','wheels','nenuco','nancy','reborn','marioneta','titeres','pizarra','tienda','caballito','balancin','columpio','tobogan','hinchable','patito','yoyo','peonza','canicas','domino','parchis','ajedrez','oca','dardos','futbolin','scalextric','pista','garaje','granja','barco','avion','helicoptero','cohete','nave','tractor','camion','excavadora','grua','ambulancia','bomberos','policia','muneca','carrito','sillita','biberon','sonajero','mantita','cojin','lampara','reloj','auriculares','altavoz','mando','drone','dron','walkie','prismaticos','lupa','mapa','globo terraqueo','pecera','casco','rodilleras','esqui','snow','tabla','surf','bolsa','bolso','monedero','gafas','paraguas','botas','chandal','camisetas','calcetines','bufandas','gorros','pinza','pinzas','coletero','lacasitos','chuches','chocolate','caramelos','golosinas','turron','galletas','sorpresa','sorpresas','unicornio'];
var MASCOTAS={perro:['un perrito','m'],perrito:['un perrito','m'],perrita:['una perrita','f'],cachorro:['un cachorrito','m'],cachorrito:['un cachorrito','m'],gato:['un gatito','m'],gatito:['un gatito','m'],gatita:['una gatita','f'],conejo:['un conejito','m'],conejito:['un conejito','m'],hamster:['un hámster','m'],tortuga:['una tortuga','f'],pez:['un pececito','m'],peces:['unos pececitos','mp'],pececito:['un pececito','m'],caballo:['un caballo','m'],poni:['un poni','m'],pony:['un poni','m'],pajaro:['un pajarito','m'],periquito:['un periquito','m'],loro:['un loro','m'],cobaya:['una cobaya','f'],cerdito:['un cerdito','m'],mascota:['una mascota','f'],mascotas:['una mascota','f']};
var MASC_MIA={perro:['tu perro','m'],perrito:['tu perrito','m'],perrita:['tu perrita','f'],perra:['tu perrita','f'],gato:['tu gato','m'],gatito:['tu gatito','m'],gata:['tu gata','f'],gatita:['tu gatita','f'],conejo:['tu conejito','m'],coneja:['tu conejita','f'],hamster:['tu hámster','m'],tortuga:['tu tortuga','f'],pez:['tu pececito','m'],peces:['tus pececitos','mp'],caballo:['tu caballo','m'],yegua:['tu yegua','f'],poni:['tu poni','m'],pajaro:['tu pajarito','m'],periquito:['tu periquito','m'],loro:['tu loro','m'],cobaya:['tu cobaya','f'],mascota:['tu mascota','f']};
var FAMILIA={mama:'tu mamá',madre:'tu mamá',papa:'tu papá',padre:'tu papá',padres:'tus papás',papas:'tus papás',hermano:'tu hermano',hermana:'tu hermana',hermanito:'tu hermanito',hermanita:'tu hermanita',hermanos:'tus hermanos',hermanas:'tus hermanas',abuelo:'tu abuelo',abuela:'tu abuela',abuelito:'tu abuelito',abuelita:'tu abuelita',abuelos:'tus abuelos',bisabuelo:'tu bisabuelo',bisabuela:'tu bisabuela',yayo:'tu yayo',yaya:'tu yaya',yayos:'tus yayos',tito:'tu tito',tita:'tu tita',tio:'tu tío',tia:'tu tía',tios:'tus tíos',primo:'tu primo',prima:'tu prima',primos:'tus primos',primas:'tus primas',amigo:'tu amigo',amiga:'tu amiga',amigos:'tus amigos',amigas:'tus amigas',profe:'tu profe',maestra:'tu maestra',maestro:'tu maestro'};
var PLURAL_FAM=/^tus /;

function palabras(s){return s.split(/[^a-z0-9ñ@]+/).filter(Boolean);}
function tieneFea(n){var w=palabras(n);for(var i=0;i<w.length;i++){if(FEAS.indexOf(w[i])>=0)return true;}return false;}
function hay(n,lista){var w=palabras(n);for(var i=0;i<w.length;i++){if(lista.indexOf(w[i])>=0)return w[i];}
  for(var j=0;j<lista.length;j++){if(lista[j].indexOf(' ')>0&&n.indexOf(lista[j])>=0)return lista[j];}return null;}

/* ---------- Nombre y edad ---------- */
function limpiaNombre(s){
  s=String(s||'').normalize('NFC').replace(/[\u2018\u2019\u02BC\uFF07]/g,"'").replace(/[^\p{L}\p{M}' \-]/gu,' ').replace(/\s+/g,' ').trim(); /* r39: cualquier letra latina con tildes o signos, apóstrofos y guiones */
  if(!s)return '';
  var w=s.split(' ').slice(0,3).filter(function(x){return x.length<=16;});
  s=w.join(' '); if(!s||s.length<2||s.length>32)return '';
  if(tieneFea(plano(s)))return '';
  if(/^(papa noel|santa|santa claus|nadie|anonimo|yo)$/.test(plano(s)))return '';
  return s.split(' ').map(function(p){return p.split(/([-'])/).map(function(q){return q.charAt(0).toUpperCase()+q.slice(1).toLowerCase();}).join('');}).join(' '); /* r39: mayúscula también tras el apóstrofo (O'Neill) */
}
function limpiaEdad(s){var m=String(s==null?'':s).match(/\d{1,3}/); if(!m)return null; var e=parseInt(m[0],10); if(e<1||e>110)return null; return e;}

/* ---------- Deseos que se pueden citar ---------- */
var ARTIC=/^(un|una|unos|unas|el|la|los|las|mas|muchos|muchas|muchisimos|muchisimas|algun|alguna|algunos|algunas|otro|otra|otros|otras|dos|tres|cuatro|cinco|varios|varias|nuevo|nueva|nuevos|nuevas)\b/;
var DISPARADORES=/\b(quiero|kiero|qiero|quisiera|querria|me gustaria(?: mucho)?(?: tener)?|me encantaria(?: tener)?|me haria (?:mucha )?ilusion|te pido|pido|me traigas|me traes|traeme|me puedes traer|me podrias traer|deseo|mi regalo (?:es|seria)|para navidad|por navidad|ojala me traigas|tambien)\b/g;
function recortaInicio(n,o){
  var re=[/^(que )?(me )?(traigas|traiga|traes|regales|regale|compres|des|traeras|trajeras|pudieras traer|puedas traer)\s+/,/^(quiero|kiero|quisiera|me gustaria(?: mucho)?(?: tener)?|me encantaria(?: tener)?|te pido|pido|me haria (?:mucha )?ilusion|tener|para navidad|por navidad|de regalo|este ano|esta navidad|mucho|muchisimo|pedirte|te pido|por favor|porfa|tambien|ademas|y|e)\s+/];
  var cambio=true;
  while(cambio){cambio=false;for(var i=0;i<re.length;i++){var m=n.match(re[i]); if(m){n=n.slice(m[0].length);o=o.slice(m[0].length);cambio=true;}}}
  return [n,o];
}
function recortaFinal(n,o){
  var m=n.match(/\s+(por favor|porfa|porfavor|porfi|gracias|de verdad|pliss|plis)\s*$/); if(m){n=n.slice(0,n.length-m[0].length);o=o.slice(0,o.length-m[0].length);}
  return [n.replace(/[\s'"«»()\-]+$/,''),o.replace(/[\s'"«»()\-]+$/,'')];
}
function piezaValida(n){
  if(!n||n.length>44)return false;
  var w=palabras(n); if(!w.length||w.length>7)return false;
  if(/[0-9@#\/]/.test(n))return false;
  if(hay(n,NO_ECO))return false;
  if(!hay(n,JUGUETES))return false;
  if(!ARTIC.test(n)&&JUGUETES.indexOf(w[0])<0)return false;
  return true;
}
function presenta(o){
  o=o.replace(/\s+/g,' ').trim();
  var m=o.match(/^(\S+)(.*)$/); if(!m)return o;
  var p=m[1]; if(ARTIC.test(plano(p))||JUGUETES.indexOf(plano(p))>=0&&!/^[A-ZÁÉÍÓÚ]{2,}/.test(p)&&p!==p.toUpperCase())p=p.charAt(0).toLowerCase()+p.slice(1);
  var r=p+m[2]; if(r===r.toUpperCase()&&r.length>3)r=r.toLowerCase();
  var pl=plano(p).toLowerCase();
  if(!ARTIC.test(pl)&&JUGUETES.indexOf(pl)>=0&&['plastilina','slime','chocolate','chuches','caramelos','golosinas','magia','lacasitos','turron','galletas'].indexOf(pl)<0){
    var FEM=['bici','bicis','bisi','moto','nave','red','torre','camara','play','switch','nintendo','xbox','playstation','tablet']; var art=FEM.indexOf(pl)>=0?(/s$/.test(pl)?'unas':'una'):/as$/.test(pl)?'unas':(/a$/.test(pl)?'una':(/(os|es|s)$/.test(pl)?'unos':'un')); if(pl==='lego')art='un'; r=art+' '+r;}
  return r;
}
function trocea(n,o,desde,hasta,salida,deseos){
  var segN=n.slice(desde,hasta), segO=o.slice(desde,hasta);
  var corte=/(\s*,\s*|\s+y\s+|\s+e\s+|\s+o\s+|\s+ni\s+|\s+tambien\s+|\s+ademas\s+)/g, m, ini=0, partes=[];
  while((m=corte.exec(segN))){partes.push([segN.slice(ini,m.index),segO.slice(ini,m.index)]); ini=m.index+m[0].length;}
  partes.push([segN.slice(ini),segO.slice(ini)]);
  partes.forEach(function(pp){
    var pn=pp[0].replace(/^\s+/,''), po=pp[1].slice(pp[1].length-pn.length);
    var r=recortaInicio(pn,po); r=recortaFinal(r[0],r[1]); pn=r[0].trim(); po=r[1].trim();
    if(!pn)return;
    var w=palabras(pn);
    if(/^que\b/.test(pn)){deseos.push(pn);return;}
    if(/^[a-z]+(ar|er|ir)\b/.test(pn)&&!ARTIC.test(pn)&&JUGUETES.indexOf(w[0])<0)return;
    salida.material=(salida.material||0)+1;
    for(var i=0;i<w.length&&i<4;i++){
      if(/^herman/.test(w[i])&&w.length<=4){deseos.push('hermanito');return;}
      if(MASCOTAS[w[i]]&&w.length<=5&&!hay(pn,['peluche','juguete','juego','disfraz','figura','figuras','cuento','libro','robot'])){deseos.push('mascota:'+w[i]);return;}
    }
    if(piezaValida(pn))salida.push(presenta(po)); else if(w.length<=7&&!hay(pn,NO_ECO.filter(function(x){return FEAS.indexOf(x)<0;}))&&!tieneFea(pn)&&hay(pn,JUGUETES))salida.push(null);
  });
}
function extraeDeseos(n,o){
  var items=[], deseos=[], m, hubo=false, fin=/[.!?;:\n]|\s+porque\s|\s+para que\s|\s+pero\s|\s+ya que\s|\s+gracias|\s+se que\s|\s+aunque\s/g;
  DISPARADORES.lastIndex=0;
  while((m=DISPARADORES.exec(n))){
    var desde=m.index+m[0].length; fin.lastIndex=desde; var f=fin.exec(n), hasta=f?f.index:n.length;
    var antes=items.length, mat=items.material||0; trocea(n,o,desde,hasta,items,deseos); if(items.length>antes||(items.material||0)>mat&&m[1]!=='tambien')hubo=true;
  }
  /* listas sin verbo («una bici, unos patines») en frases cortas */
  var re=/[^.!?;\n]+/g, s;
  while((s=re.exec(n))){
    var fr=s[0]; if(palabras(fr).length>14)continue;
    if(/\b(quiero|kiero|pido|gustaria|encantaria|traigas|traeme|deseo|tengo|tiene|tienen|quiere|quieren|pide|piden|era|fue|tenia|juega|jugamos|juego con)\b/.test(fr))continue;
    var tmp=[]; trocea(n,o,s.index,s.index+fr.length,tmp,[]);
    tmp.forEach(function(x){if(x)items.push(x);});
    if(tmp.some(function(x){return x;}))hubo=true;
  }
  var vistos={}, buenos=[], otros=0;
  items.forEach(function(x){if(x===null){otros++;return;} var k=plano(x); if(vistos[k])return; vistos[k]=1; buenos.push(x);});
  otros+=Math.max(0,(items.material||0)-items.length); /* cosas pedidas que no se repiten, pero que cuentan */
  return {lista:buenos, otros:otros, deseos:deseos, pide:hubo||buenos.length>0||otros>0};
}
function listaBonita(a){if(a.length===1)return a[0]; var ult=a[a.length-1], y=/^(i|hi)/i.test(plano(ult))&&!/^(hie|hia|hio|hiu)/.test(plano(ult))?' e ':' y '; return a.slice(0,-1).join(', ')+y+ult;}

/* ---------- Temas ---------- */
var R={
  muerte:/\b(murio|murieron|ha muerto|han muerto|se ha muerto|se han muerto|se murio|se murieron|fallecio|ha fallecido|fallecieron|han fallecido|descanse en paz|en paz descanse|esta muerto|esta muerta|estan muertos|estan muertas|descansa en paz|descansen en paz|su muerte|la muerte de mi|la muerte de su|desde que murio)\b/,
  muerteSuave:/\b(esta en el cielo|estan en el cielo|se fue al cielo|se fueron al cielo|se ha ido al cielo|se han ido al cielo|ahora esta en el cielo|esta con los angeles|se nos fue|nos dejo para siempre|nos dejaron para siempre|ya no esta con nosotros|ya no estan con nosotros|perdimos a (mi|mis|nuestr[oa]s?)|perdi a (mi|mis)|ya no esta$|ya no estan$|es una estrella del cielo|se convirtio en estrella|es una estrellita)\b/,
  echo:/\b(echo de menos|echo mucho de menos|extrano|extrano mucho|anoro|me acuerdo mucho de|ojala estuviera|ojala estuvieran|que vuelva|quiero ver a)\b/,
  enfermo:/\b(enferm[oa]s?|enfermedad|esta en el hospital|estan en el hospital|ingresad[oa]s?|cancer|malit[oa]s?|se cure|se curen|se ponga buen[oa]|se pongan buen[oa]s|se recupere|se recuperen|curarse|curarla|curarlo|le van a operar|la van a operar|lo van a operar|le operan|le han operado|la han operado|lo han operado|quimio)\b/,
  yoEnfermo:/\b(estoy (muy )?(enferm[oa]|malit[oa]|en el hospital|ingresad[oa])|tengo (una )?enfermedad|me van a operar|me operan)\b/,
  separados:/\b(separad[oa]s?|se han separado|se separaron|divorci\w*|ya no viven juntos|no viven juntos|dos casas|vuelvan a estar juntos|esten juntos otra vez|se vuelvan a querer|vuelvan a vivir juntos|mis padres vuelvan)\b/,
  dinero:/\b(no tenemos dinero|no hay dinero|no tienen dinero|no tiene dinero|no pueden comprar|no puede comprar|somos pobres|sin trabajo|en el paro|perdio (su|el) trabajo|no llegamos a fin de mes|poco dinero|no tenemos casa|desahucio)\b/,
  acoso:/\b(((se|de)\s+)?(meten|mete|meterse|metan|metia|metian|metio|metieron|metiendo|meta)\s+(mucho\s+|siempre\s+|todo el (dia|rato|tiempo)\s+)?conmigo|(se\s+)?(burlan|burla|burlarse|burlen|burlando|burlaban|burlaron)\s+(mucho\s+|siempre\s+)?de mi|(se\s+)?(rien|rie|reirse|rian|riendo|reian|rieron)\s+(mucho\s+|siempre\s+)?de mi|me\s+(insultan|insulta|insultaron|insultaban|insultando)|me\s+(empujan|empuja|empujaron|empujaban)|me\s+molestan|me\s+(dicen|dijo|dijeron|decian)\s+(cosas\s+)?(feas|malas|horribles)|me\s+llaman\s+(cosas|de todo|por motes|con motes|tont[oa]|gord[oa]|fe[oa]|bicho|raro|rara|enano|enana)|me\s+ponen\s+motes|bully?ing|buling|bullyng|bulling|acoso|acosan|me acosan|nadie\s+(quiere\s+)?(jugar|juega)\s+conmigo|no\s+tengo\s+(amig[oa]s)|me\s+dejan\s+sol[oa]|no\s+me\s+dejan\s+jugar|me\s+ignoran)\b/,
  acosoGrave:/\b(acoso|acosan|me acosan|bully?ing|buling|bullyng|bulling)\b/,
  miedoCasa:/\b(miedo en casa|miedo en mi casa|tengo miedo (de|a) (mi |estar en |volver a )?(casa|mi casa|mi papa|mi padre|mi mama|mi madre|mi padrastro|mi madrastra)|me da miedo (estar en |volver a |ir a )?(casa|mi casa)|en casa (tengo miedo|me dan miedo|me gritan|gritan mucho|hay gritos|se pelean y me da miedo)|no me siento (segur[oa]|bien) en casa)\b/,
  peligro:/\b(me pegan|me pega|me hace dano|me hacen dano|me han hecho dano|me hacen cosas|me toca donde|me tocan (donde|ahi|mis partes|aunque|y no)|alguien me toca|me toca y no me gusta|me toca aunque no quier\w*|me quiero morir|quiero morirme|quiero desaparecer|hacerme dano|me hago dano|me corto (los brazos|el brazo|las piernas|la piel|las munecas)|me hago cortes|nadie me quiere|me maltrat\w*|abus\w*|me encierra\w*|me amenaza\w*|me castigan sin comer|no me dan de comer)\b/,
  miedo:/\b(tengo (mucho )?miedo|me da (mucho )?miedo|estoy asustad[oa]|me asusta|pesadillas)\b/,
  solo:/\b(me siento sol[oa]|estoy sol[oa]|muy sol[oa]|no tengo a nadie|sin nadie)\b/,
  triste:/\b(triste|tristeza|lloro mucho|lloro|estoy llorando|ganas de llorar|me hace llorar|me pongo a llorar|quiero llorar|me echo a llorar|estoy mal|me siento mal|me da (mucha )?pena|tengo (mucha )?pena|siento (mucha )?pena|estoy con pena|deprimid[oa])\b/,
  paz:/\b(paz|guerra|guerras|ninos que no tienen|ninos pobres|todos los ninos|todo el mundo sea feliz|nadie pase hambre|el planeta|los animales abandonados|que todos sean felices|los que no tienen|personas sin hogar)\b/,
  bien:/\b(me he portado (muy )?bien|me porto (muy )?bien|he sido (muy )?buen[oa]|soy (muy )?buen[oa]|he ayudado|ayudo en casa|ayudo a mi|me he esforzado|he estudiado mucho|saco buenas notas|recojo mi cuarto|obedezco)\b/,
  regular:/\b(a veces me enfado|me enfado|me he portado mal|me porto mal|no me he portado|me he portado regular|un poco mal|regular|me peleo|nos peleamos|he sido mal[oa]|soy mal[oa]|desobedezco|no hago caso|grito|me castigan|castigad[oa])\b/,
  cole:/\b(cole|colegio|escuela|instituto|insti|clase|profe|profesora|profesor|maestra|maestro|deberes|notas|examen|examenes|guarde|guarderia)\b/,
  amigos:/\b(amig[oa]s?|mejor amig[oa])\b/,
  renos:/\b(reno|renos|rodolfo|rudolph|trineo)\b/,
  elfos:/\b(elfo|elfos|elfa|elfas|duende|duendes|ayudantes)\b/,
  reparto:/\b(como (repartes|reparte|llevas|haces|puedes|lo haces|entras|entra|consigues|vas)|en una (sola )?noche|todas las casas|todo el mundo en|chimenea|por donde entras|como sabes)\b/,
  existe:/\b(existes|eres real|eres de verdad|de verdad existes|eres tu de verdad|son los padres|son mis padres)\b/,
  edadSanta:/\b(cuantos anos tienes|que edad tienes|eres muy mayor)\b/,
  casa:/\b(polo norte|frio|donde vives|tu casa|mama noel|tu mujer|senora claus)\b/,
  comida:/\b(galleta|galletas|leche|zanahoria|zanahorias|turron|chocolate|que comes|que te gusta comer|te dejare|te voy a dejar)\b/,
  comoEstas:/\b(como estas|que tal estas|que tal)\b/,
  gracias:/\b(gracias|muchas gracias)\b/,
  quiero:/\b(te quiero|te quiero mucho|te adoro|eres el mejor)\b/,
  pregunta:/\?/
};
var R_PERSONA=/\b(bisabuel[oa]s?|abuelit[oa]s?|abuel[oa]s?|yay[oa]s?|mama|madre|papa|padres|padre|papas|herman[oa]s?|hermanit[oa]s?|tit[oa]s?|ti[oa]s?|prim[oa]s?|amig[oa]s?|profe|maestr[oa])\b/;
var R_MASCOTA=/\b(perr[oa]s?|perrit[oa]s?|gat[oa]s?|gatit[oa]s?|conej[oa]s?|hamster|tortuga|pez|peces|caballo|yegua|poni|pony|pajaro|periquito|loro|cobaya|mascota)\b/;

function quien(fr,re,dic){var m=fr.match(re); if(!m)return null; var k=m[1]; return dic[k]||dic[k.replace(/s$/,'')]||null;}
function frases(n){return n.split(/[.!?\n]+/).map(function(x){return x.trim();}).filter(Boolean);}

function analiza(n){
  var t={}, fs=frases(n);
  Object.keys(R).forEach(function(k){t[k]=R[k].test(n);});
  t.duelo=null; t.dueloMascota=null; t.extrana=null; t.enfermoQuien=null; t.fam=[]; t.mascotas=[];
  fs.forEach(function(fr){
    var per=quien(fr,R_PERSONA,FAMILIA), mas=R_MASCOTA.test(fr)?quien(fr,R_MASCOTA,MASC_MIA):null;
    if(R.muerte.test(fr)||(R.muerteSuave.test(fr)&&(per||mas))){ if(mas&&!per)t.dueloMascota=t.dueloMascota||mas; else t.duelo=t.duelo||per||'*'; }
    else if(R.echo.test(fr)&&per)t.extrana=t.extrana||per;
    if(R.enfermo.test(fr)&&!R.yoEnfermo.test(fr))t.enfermoQuien=t.enfermoQuien||per||'*';
  });
  /* menciones normales de familia y mascotas */
  var w=palabras(n);
  for(var i=0;i<w.length;i++){
    var pre=w[i-1]||'';
    if(FAMILIA[w[i]]&&/^(mi|mis|con|y|a)$/.test(pre)&&!/^(amig|profe|maestr)/.test(w[i])){var f=FAMILIA[w[i]]; if(t.fam.indexOf(f)<0)t.fam.push(f);}
    if(MASC_MIA[w[i]]&&/^(mi|mis)$/.test(pre)){var g=MASC_MIA[w[i]]; if(!t.mascotas.some(function(x){return x[0]===g[0];}))t.mascotas.push(g);}
  }
  var mt=n.match(/\b(?:tengo|tenemos|tiene|tienen)\s+(?:un|una|dos|tres)\s+(perr\w*|gat\w*|conej\w*|hamster|tortuga|pajaro|periquito|loro|cobaya|caballo|poni|pony)\b/);
  if(mt&&MASC_MIA[mt[1]]&&!t.mascotas.some(function(x){return x[0]===MASC_MIA[mt[1]][0];}))t.mascotas.push(MASC_MIA[mt[1]]);
  if(t.enfermoQuien===null&&t.enfermo&&!t.yoEnfermo)t.enfermoQuien='*';
  if(t.peligro){var soloEmocion=/\b(nadie me quiere)\b/.test(n)&&!/\b(me pegan|me pega|dano|me tocan|morir|desaparecer|me corto|maltrat|abus|encierra|amenaza|comer)\b/.test(n); t.grave=!soloEmocion; t.nadieMeQuiere=soloEmocion;}
  return t;
}

/* ---------- Banco de frases ---------- */
function G(g){return function(s){return s.replace(/\{o\}/g,g==='a'?'a':'o').replace(/\{e\}/g,g==='a'?'a':'e').replace(/\{un\}/g,g==='a'?'una':'un');};}
function elige(lista,g){var ok=lista.filter(function(s){return g||!/\{(o|e|un)\}/.test(s);}); return G(g)(al(ok.length?ok:lista));}
function cap(s){return s.charAt(0).toUpperCase()+s.slice(1);}

var SALUDO_N=['Querid{o} {N},','Mi querid{o} {N},','¡Hola, {N}!','¡Hola, hola, {N}!','Querid{o} {N}, estrellita del Polo Norte,','{N}, mi pequeña gran estrella,'];
var SALUDO_0=['¡Hola desde el Polo Norte!','¡Hola, corazón valiente!','Querid{o} amig{o} del alma,','¡Hola, estrellita del Polo Norte!'];
var APERTURA=[
 '¡Qué alegría tan grande me ha dado recibir tu carta! Llegó esta mañana al Polo Norte, metida en un saco lleno de nieve, y los elfos de la oficina de correos vinieron corriendo a traérmela con las mejillas coloradas de la emoción.',
 'Tu carta ha llegado sana y salva a mi casita del Polo Norte. La he leído despacito, junto a la chimenea y con una taza de chocolate caliente, y no he podido dejar de sonreír.',
 'Esta mañana, mientras los renos desayunaban, una de mis elfas entró en el taller agitando un sobre y gritando «¡Ha llegado una carta muy especial!». Era la tuya, y tenía toda la razón.',
 'Acabo de terminar de leer tu carta y todavía tengo el corazón calentito. Los elfos la han colgado un ratito junto al árbol grande del taller para que brillara con las luces.',
 '¡Jo, jo, jo! Tu carta ha volado hasta el Polo Norte más rápido que una estrella fugaz, y los elfos del correo mágico me la han traído con muchísimo cuidado para que no se arrugara ni una esquina.',
 'Hoy en el Polo Norte nevaba muchísimo, pero tu carta llegó seca y calentita, como si viniera envuelta en un abrazo. La he leído con mis gafas de ver de cerca y con toda mi atención.',
 'Cada carta que llega al Polo Norte trae un poquito de luz, y la tuya ha iluminado mi despacho entero. La he leído dos veces, porque la primera se me escapó una sonrisa enorme y quise disfrutarla otra vez.',
 'Mamá Noel me ha traído tu carta en una bandeja, junto a un plato de galletas de jengibre, y te confieso que me he olvidado de las galletas de tanto como me ha gustado leerte.'];
var APERTURA_SUAVE=[
 'Tu carta ha llegado al Polo Norte y la he leído despacito, junto a la chimenea, con todo el cariño del mundo.',
 'He recibido tu carta y la he leído con muchísima atención, palabra por palabra, sentado junto al fuego de mi casita del Polo Norte.',
 'Gracias por escribirme y por contarme cosas tan importantes. He leído tu carta despacito y con todo mi cariño.'];
function frEdad(e,g){
  if(e==null)return '';
  if(e<=3)return al(['¡Con '+e+(e===1?' añito':' añitos')+' y ya escribiendo a Papá Noel! Seguro que alguien de tu familia te ha ayudado, así que mándale también un saludo mágico de mi parte.','¡'+e+(e===1?' añito':' añitos')+'! Los elfos han dado saltos de alegría al saber que alguien tan pequeñito ya nos escribe.']);
  if(e<=6)return elige(['¡'+e+' años! Qué bien se nota en tu carta lo mucho que estás creciendo.','Me cuentas que tienes '+e+' años, una edad maravillosa, llena de juegos, preguntas y descubrimientos. Los elfos dicen que a tu edad se ve la magia mejor que nadie.','Con '+e+' años ya escribes cartas preciosas. ¡Qué mayor te estás haciendo!','¡Qué mayor estás ya, con '+e+' años! Seguro que el año que viene me escribes una carta todavía más larga.'],g);
  if(e<=9)return elige(['Con '+e+' años ya sabes un montón de cosas, y se nota en lo bien que me lo has contado todo.',e+' años es la edad perfecta para ser ayudante honorari{o} de los elfos del taller.','¡'+e+' años! Los elfos me han dicho que a esa edad se tienen las mejores ideas del mundo.'],g);
  if(e<=12)return elige(['Con '+e+' años podrías trabajar en el taller con los elfos, porque tienes ese brillo especial de quien cuida la magia.','Con '+e+' años ya eres casi '+'{un} ayudante oficial del Polo Norte, y escribes de maravilla.','¡'+e+' años! Ya sabes que la magia no es solo cosa de pequeños, y por eso tu carta me ha hecho tanta ilusión.'],g);
  if(e<=17)return al(['Hay quien dice que a los '+e+' años uno ya es mayor para escribir a Papá Noel, pero yo sé un secreto, nunca se es mayor para la magia. De hecho, las cartas como la tuya son de las que más ilusión me hacen.','Con '+e+' años, que te sientes a escribirme demuestra que la ilusión sigue viva dentro de ti, y eso es lo más bonito que existe.']);
  return 'Nunca se es mayor para escribir a Papá Noel, y me ha hecho muchísima ilusión leerte.';
}
function qn(q,def){return q&&q!=='*'?q:def;}

/* ---------- Países: teléfonos de ayuda (v9) ----------
   Regla: solo se dice un número si está comprobado en una fuente oficial o en la lista de miembros de Child Helpline International (CHI,
   childhelplineinternational.org/helplines) y/o en la guía de líneas de ayuda de UNICEF para América Latina y el Caribe
   (unicef.org/lac/lineas-de-ayuda-casos-violencia). Si no hay línea de infancia comprobada, solo se da el número de emergencias.
   «Otro país» no lleva ningún número, solo el consejo de hablar con un adulto de confianza.
   emerg.a = cómo se dice el número de emergencias («al 112»). inf.a / inf.b = cómo se nombra la línea de infancia. gratis y h24 solo si la fuente lo dice. */
var PAISES={
 ES:{n:'España',de:'España',emerg:{a:'al 112'},inf:{a:'al 116 111',b:'al Teléfono ANAR, 116 111',gratis:true,h24:true}}, /* 112: número europeo de emergencias; 116 111: Fundación ANAR, miembro de CHI */
 MX:{n:'México',de:'México',emerg:{a:'al 911'},inf:{a:'a la Línea de la Vida, 800 911 2000',gratis:true,h24:true,donde:'donde hay personas que escuchan y apoyan a los niños y adolescentes'}}, /* 911: UNICEF LAC; Línea de la Vida: Secretaría de Salud (gob.mx), apoyo emocional a niñas, niños y adolescentes, 24 h y gratuita. México no figura en la lista de CHI */
 AR:{n:'Argentina',de:'Argentina',emerg:{a:'al 911'},inf:{a:'a la Línea 102',gratis:true}}, /* 911: argentina.gob.ar/seguridad/911emergencias; Línea 102: CHI y UNICEF LAC (gratuita y confidencial) */
 CO:{n:'Colombia',de:'Colombia',emerg:{a:'al 123'},inf:{a:'a la Línea 141 del ICBF'}}, /* 123: línea única de emergencias (funcionpublica.gov.co); 141: ICBF, CHI y UNICEF LAC */
 CL:{n:'Chile',de:'Chile',emerg:{a:'al 133 (Carabineros) o al 131 (ambulancia)'},inf:{a:'al Fonoinfancia, 800 200 818',gratis:true}}, /* 131/133: gob.cl y consulado.gob.cl; Fonoinfancia (Fundación Integra): CHI y UNICEF LAC, línea gratuita */
 PE:{n:'Perú',de:'Perú',emerg:{a:'al 105 (Policía) o al 106 (ambulancia)'},inf:{a:'a la Línea 100',gratis:true,h24:true}}, /* 105: gob.pe/institucion/pnp; 106 SAMU: gob.pe; Línea 100: Ministerio de la Mujer, gob.pe (gratuita, 24 h). Perú no figura en CHI */
 VE:{n:'Venezuela',de:'Venezuela',emerg:{a:'al 911'},inf:{a:'al Ministerio Público, 0800 347 2200 (0800-FISCA-00)',donde:'donde atienden los casos de violencia contra niños, niñas y adolescentes'}}, /* 911: ven911.gob.ve; 0800-FISCA-00: mp.gob.ve y UNICEF LAC. Venezuela no figura en CHI */
 EC:{n:'Ecuador',de:'Ecuador',emerg:{a:'al 911'},inf:null}, /* 911: ECU 911 (ecu911.gob.ec) y UNICEF LAC. Sin línea de infancia comprobada, solo emergencias */
 GT:{n:'Guatemala',de:'Guatemala',emerg:{a:'al 110 (Policía Nacional Civil)'},inf:{a:'a la Procuraduría General de la Nación, 1584',donde:'donde atienden los casos de violencia contra niños, niñas y adolescentes'}}, /* 110: conred.gob.gt/numeros-de-emergencia; 1584: pgn.gob.gt (directorio) */
 CU:{n:'Cuba',de:'Cuba',emerg:{a:'al 106 (Policía) o al 104 (ambulancia)'},inf:null}, /* 106: UNICEF LAC (PNR); 104/105/106: Embajada de España en La Habana (exteriores.gob.es). Sin línea de infancia comprobada */
 BO:{n:'Bolivia',de:'Bolivia',emerg:{a:'al 110 (Policía)'},inf:{a:'a la Línea 156',gratis:true}}, /* 110: policia.bo; Línea 156: CHI y UNICEF LAC (gratuita) */
 DO:{n:'República Dominicana',de:'la República Dominicana',emerg:{a:'al 911'},inf:{a:'a la Línea Familiar CONTIGO, 809-636-3507'}}, /* 911: 911.gob.do; Línea Familiar CONTIGO (ISAMT): CHI y UNICEF LAC */
 HN:{n:'Honduras',de:'Honduras',emerg:{a:'al 911'},inf:{a:'a la Línea 110 de la DINAF',gratis:true,donde:'donde atienden los casos de maltrato a niños, niñas y adolescentes'}}, /* 911: Decreto 58-2015 (tsc.gob.hn); Línea 110 DINAF: UNICEF Honduras (gratuita) */
 PY:{n:'Paraguay',de:'Paraguay',emerg:{a:'al 911'},inf:{a:'al Fono Ayuda, 147'}}, /* 911: paraguay.gov.py; Fono Ayuda 147: CHI y UNICEF LAC */
 SV:{n:'El Salvador',de:'El Salvador',emerg:{a:'al 911'},inf:{a:'a la Línea 119 del CONAPINA',h24:true}}, /* 911: ACNUR El Salvador; 119: conapina.gob.sv/servicios/denuncias y UNICEF LAC (24 h) */
 NI:{n:'Nicaragua',de:'Nicaragua',emerg:{a:'al 118 (Policía)'},inf:{a:'a la Línea 133 del Ministerio de la Familia'}}, /* 118: policia.gob.ni; Línea 133: CHI y UNICEF LAC */
 CR:{n:'Costa Rica',de:'Costa Rica',emerg:{a:'al 911'},inf:{a:'a la Línea 1147 del PANI'}}, /* 911: Sistema de Emergencias 9-1-1; Línea 1147 PANI: CHI y UNICEF LAC */
 PA:{n:'Panamá',de:'Panamá',emerg:{a:'al 911'},inf:{a:'a la SENNIAF, 6378-3466',donde:'donde atienden los casos de maltrato a niños, niñas y adolescentes'}}, /* 911: sume911.pa; SENNIAF 6378-3466: UNICEF LAC y senniaf.gob.pa */
 UY:{n:'Uruguay',de:'Uruguay',emerg:{a:'al 911'},inf:{a:'a la Línea Azul del INAU, 0800 5050'}}, /* 911: gub.uy (Ministerio del Interior); Línea Azul: CHI y UNICEF LAC */
 PR:{n:'Puerto Rico',de:'Puerto Rico',emerg:{a:'al 911'},inf:{a:'a la Línea de Maltrato a Menores, 1-800-981-8333',h24:true,donde:'donde atienden los casos de maltrato a niños, niñas y adolescentes'},Lx:'También puedes llamar gratis al 988, a cualquier hora, o a la Línea PAS, 1-800-981-0023, donde hay personas muy buenas que escuchan, y si alguna vez estás en peligro, al 911.'}, /* 911: dsp.pr.gov; Departamento de la Familia (adfan.pr.gov); 988 y Línea PAS: ASSMCA (lineapas.assmca.pr.gov) */
 US:{n:'Estados Unidos',de:'Estados Unidos',emerg:{a:'al 911'},inf:{a:'a la línea contra el maltrato infantil de Childhelp, 1-800-422-4453'},Lx:'También puedes llamar o escribir al 988, a cualquier hora, donde hay personas muy buenas que escuchan, y si alguna vez estás en peligro, al 911.'}, /* 911; Childhelp 1-800-422-4453: CHI; 988 Suicide & Crisis Lifeline (llamada o mensaje, 24 h): 988lifeline.org */
 /* ---------- v10: países de Europa (además de España, que va la primera) ----------
    Emergencias: 112 es el número europeo de emergencias (Comisión Europea, digital-strategy.ec.europa.eu/en/policies/112), que funciona en toda la UE y también en países de fuera como Suiza, Liechtenstein, Noruega, Islandia, Andorra y Mónaco.
    Líneas de infancia: lista de miembros de Child Helpline International (CHI), childhelplineinternational.org/helplines, salvo que se indique otra fuente oficial. */
 AL:{n:'Albania',de:'Albania',emerg:{a:'al 112'},inf:{a:'a la línea ALO 116 111'}}, /* CHI: ALO 116 Albania, 116111. 112 europeo */
 DE:{n:'Alemania',de:'Alemania',emerg:{a:'al 112'},inf:{a:'a la Nummer gegen Kummer, 116 111'}}, /* CHI: Kinder- und Jugendtelefon, Nummer gegen Kummer, 116 111; 112: gesund.bund.de */
 AD:{n:'Andorra',de:'Andorra',emerg:{a:'al 112'},inf:null}, /* 112: emergencias (govern.ad, policia.ad). La línea 175 de Infancia (govern.ad) es para avisar de situaciones de riesgo, no una línea de escucha para niños, así que no se da */
 AT:{n:'Austria',de:'Austria',emerg:{a:'al 112'},inf:{a:'a Rat auf Draht, 147'}}, /* CHI: 147 Rat Auf Draht. 112 europeo */
 BE:{n:'Bélgica',de:'Bélgica',emerg:{a:'al 112'},inf:{a:'a la línea AWEL, 102, o a Écoute-Enfants, 103',gratis:true}}, /* CHI: Jongerenlijn AWEL 102; 103: línea francófona Écoute-enfants (vlaanderen.be); 112: vlaanderen.be */
 BA:{n:'Bosnia y Herzegovina',de:'Bosnia y Herzegovina',emerg:{a:'al 112'},inf:{a:'al Plavi Telefon, 0800 503 05'}}, /* CHI: Plavi Telefon (Blue phone), 080050305. 112 europeo */
 BG:{n:'Bulgaria',de:'Bulgaria',emerg:{a:'al 112'},inf:{a:'al 116 111',gratis:true,h24:true}}, /* CHI: National Telephone Line for Children 116 111; 112: mvr.bg/112 */
 CY:{n:'Chipre',de:'Chipre',emerg:{a:'al 112'},inf:{a:'al 116 111',gratis:true}}, /* CHI: Call 116111 Cyprus; 112/199: visitpolis.cy */
 HR:{n:'Croacia',de:'Croacia',emerg:{a:'al 112'},inf:{a:'al Hrabri Telefon, 116 111'}}, /* CHI: Hrabritelefon, 116111. 112 europeo */
 DK:{n:'Dinamarca',de:'Dinamarca',emerg:{a:'al 112'},inf:{a:'a la BørneTelefonen, 116 111'}}, /* CHI: BørneTelefonen (Børns Vilkår), 116111. 112: único número de emergencias (Comisión Europea) */
 SK:{n:'Eslovaquia',de:'Eslovaquia',emerg:{a:'al 112'},inf:{a:'a la Linka detskej istoty, 116 111'}}, /* CHI: Linka Detskej Istoty, 116111 (0800 500 500). 112 europeo */
 SI:{n:'Eslovenia',de:'Eslovenia',emerg:{a:'al 112'},inf:{a:'al teléfono TOM, 116 111'}}, /* CHI: TOM (ZPMS), 116 111. 112 europeo */
 EE:{n:'Estonia',de:'Estonia',emerg:{a:'al 112'},inf:{a:'a Lasteabi, 116 111'}}, /* CHI: Lasteabi, 116111. 112: único número de emergencias (Comisión Europea) */
 FI:{n:'Finlandia',de:'Finlandia',emerg:{a:'al 112'},inf:{a:'al 116 111'}}, /* CHI: Lasten ja Nuorten Puhelin (Mannerheim League), 116111. 112: único número de emergencias (Comisión Europea) */
 FR:{n:'Francia',de:'Francia',emerg:{a:'al 112'},inf:{a:'al 119 (Allô Enfance en Danger)',gratis:true,h24:true}}, /* CHI: 119 - Allô Enfance en Danger (SNATED); 112 y 119: service-public.gouv.fr (119 gratuito y 24 h) */
 GR:{n:'Grecia',de:'Grecia',emerg:{a:'al 112'},inf:{a:'al 116 111 o al 1056 (The Smile of the Child)'}}, /* CHI: The Smile of the Child, 1056 and 116111. 112 europeo */
 HU:{n:'Hungría',de:'Hungría',emerg:{a:'al 112'},inf:{a:'a la Kék Vonal, 116 111'}}, /* CHI: Lelkisegély-vonal, Kék Vonal, 116111. 112 europeo */
 IE:{n:'Irlanda',de:'Irlanda',emerg:{a:'al 112 o al 999'},inf:{a:'a Childline, 1800 66 66 66',gratis:true,h24:true}}, /* CHI: Childline Ireland (ISPCC), 1800 66 66 66; 112/999: gov.ie; Childline gratuita y 24 h: childline.ie */
 IS:{n:'Islandia',de:'Islandia',emerg:{a:'al 112'},inf:{a:'al Hjálparsíminn de la Cruz Roja, 1717',gratis:true,h24:true,donde:'donde hay personas que escuchan y apoyan a quien lo necesita'}}, /* CHI: Red Cross Helpline 1717; 112: island.is. Línea de apoyo emocional general, no solo infantil */
 IT:{n:'Italia',de:'Italia',emerg:{a:'al 112'},inf:{a:'al Telefono Azzurro, 19696'}}, /* CHI: Telefono Azzurro, 19696; 112: salute.gov.it */
 LV:{n:'Letonia',de:'Letonia',emerg:{a:'al 112'},inf:{a:'al 116 111'}}, /* CHI: Bērnu un Pusaudžu Uzticības Tālrunis 116111. 112 europeo */
 LI:{n:'Liechtenstein',de:'Liechtenstein',emerg:{a:'al 112'},inf:{a:'al 147 (Pro Juventute)',gratis:true,h24:true}}, /* CHI: Switzerland / Liechtenstein, Pro Juventute 147; 112: landespolizei.li; 147 gratuito y 24 h: llv.li */
 LT:{n:'Lituania',de:'Lituania',emerg:{a:'al 112'},inf:{a:'a Vaikų linija, 116 111'}}, /* CHI: Vaiku Linija, 116111. 112 europeo */
 LU:{n:'Luxemburgo',de:'Luxemburgo',emerg:{a:'al 112'},inf:{a:'al Kanner-Jugendtelefon, 116 111'}}, /* CHI: Kanner Jugendtelefon (KJT), 116111. 112 europeo */
 MK:{n:'Macedonia del Norte',de:'Macedonia del Norte',emerg:{a:'al 112'},inf:null}, /* CHI: Alo Bushavko, +389 70 390 632 (número largo, no de servicio corto; no se da para no dar un número mal transcrito). 112 europeo. Solo emergencias */
 MT:{n:'Malta',de:'Malta',emerg:{a:'al 112'},inf:{a:'al 116 111'}}, /* CHI: Support Line 179, 116 111; 112: pulizija.gov.mt */
 MD:{n:'Moldavia',de:'Moldavia',emerg:{a:'al 112'},inf:{a:'al Telefonul Copilului, 116 111'}}, /* CHI: Telefonul Copilului 116111 Moldova. 112 europeo */
 MC:{n:'Mónaco',de:'Mónaco',emerg:{a:'al 112'},inf:null}, /* 112: emergencias (pompiers.gouv.mc). Sin línea de infancia propia comprobada (el 119 es de Francia), solo emergencias */
 ME:{n:'Montenegro',de:'Montenegro',emerg:{a:'al 112'},inf:{a:'al 116 111'}}, /* CHI: National Child Helpline of Montenegro, 116111. 112 europeo */
 NO:{n:'Noruega',de:'Noruega',emerg:{a:'al 112'},inf:{a:'al Alarmtelefonen, 116 111'}}, /* CHI: Alarmtelefonen for barn og unge, 116111; 112: nkom.no */
 NL:{n:'Países Bajos',de:'los Países Bajos',emerg:{a:'al 112'},inf:{a:'a la Kindertelefoon, 0800 0432',gratis:true}}, /* CHI: De Kindertelefoon, 0800 0432; 112: rijksoverheid.nl; gratuita: kindertelefoon.nl */
 PL:{n:'Polonia',de:'Polonia',emerg:{a:'al 112'},inf:{a:'al 116 111'}}, /* CHI: Telefon Zaufania, 116111. 112 europeo */
 PT:{n:'Portugal',de:'Portugal',emerg:{a:'al 112'},inf:{a:'al SOS Criança e Jovem, 116 111'}}, /* CHI: SOS Criança e Jovem (Instituto de Apoio à Criança), 116111. 112: único número de emergencias (Comisión Europea) */
 GB:{n:'Reino Unido',de:'el Reino Unido',emerg:{a:'al 999 o al 112'},inf:{a:'a Childline, 0800 1111',gratis:true,h24:true}}, /* CHI: Childline UK (NSPCC), 0800 1111; 999 y 112: gov.uk/guidance/999-and-112; Childline 24 h: childline.org.uk */
 CZ:{n:'República Checa',de:'la República Checa',emerg:{a:'al 112'},inf:{a:'a la Linka bezpečí, 116 111'}}, /* CHI: Linka Bezpečí, 116111. 112 europeo */
 RO:{n:'Rumanía',de:'Rumanía',emerg:{a:'al 112'},inf:{a:'al Telefonul Copilului, 116 111'}}, /* CHI: Telefonul Copilului – Romania, 116111. 112: único número de emergencias (Comisión Europea) */
 RS:{n:'Serbia',de:'Serbia',emerg:{a:'al 112'},inf:{a:'a la NADEL, 116 111'}}, /* CHI: NADEL - Nacionalna Dečija Linija, 116111. 112 europeo */
 SE:{n:'Suecia',de:'Suecia',emerg:{a:'al 112'},inf:{a:'a BRIS, 116 111'}}, /* CHI: BRIS, 116111. 112: único número de emergencias (Comisión Europea) */
 CH:{n:'Suiza',de:'Suiza',emerg:{a:'al 112'},inf:{a:'al 147 (Pro Juventute)'}}, /* CHI: Switzerland / Liechtenstein, Pro Juventute 147; 112: ch.ch */
 UA:{n:'Ucrania',de:'Ucrania',emerg:{a:'al 112'},inf:{a:'a la línea para niños y jóvenes, 116 111'}}, /* CHI: The National Toll-Free Hotline for Children and Youth (La Strada Ukraine), 0 800 500 225 or 116 111. 112 europeo */
 OTRO:{n:'Otro país',de:'',emerg:null,inf:null} /* sin números: solo consejo de hablar con un adulto de confianza */
};
var EUROPA=['AL','DE','AD','AT','BE','BA','BG','CY','HR','DK','SK','SI','EE','FI','FR','GR','HU','IE','IS','IT','LV','LI','LT','LU','MK','MT','MD','MC','ME','NO','NL','PL','PT','GB','CZ','RO','RS','SE','CH','UA'], AMERICA=['AR','BO','CL','CO','CR','CU','EC','SV','US','GT','HN','MX','NI','PA','PY','PE','PR','DO','UY','VE'];
var ORDEN_PAISES=['ES'].concat(EUROPA,AMERICA,['OTRO']);
/* v10: lista para el desplegable, en grupos. España va la primera, luego Europa y América por orden alfabético, y al final «Otro país» */
var GRUPOS_PAISES=[{g:'',l:['ES']}].concat([{g:'Europa',l:EUROPA},{g:'América',l:AMERICA},{g:'',l:['OTRO']}]);
var paisAct=PAISES.ES;
function ayuda(p,k){
  var i=p.inf, e=p.emerg, gr=i&&i.gratis?'gratis ':'', hr=i&&i.h24?' a cualquier hora':'', dn;
  if(k==='A'){ if(i)return 'Si alguna vez no sabes a quién decírselo, en '+p.de+' puedes llamar '+gr+i.a+', '+(i.donde||'donde hay personas muy buenas que escuchan y ayudan a los niños')+hr+'.'; return e?'Y si estás en peligro ahora mismo, llama '+e.a+'.':''; }
  if(k==='L'){ if(p.Lx)return p.Lx; var s=''; if(i)s='También puedes llamar '+gr+i.a+(i.h24?', a cualquier hora':'')+', '+(i.donde||'donde hay personas muy buenas que escuchan a los niños')+(e?', y si alguna vez estás en peligro, '+e.a+'.':'.'); else if(e)s='Si alguna vez estás en peligro, llama '+e.a+'.'; return s; }
  if(k==='N'){ return i?'Y si alguna vez no sabes a quién decírselo, en '+p.de+' puedes llamar '+gr+i.a+', '+(i.donde||'donde hay personas que escuchan a los niños')+hr+'.':''; }
  if(k==='C'){ return i?'Y si necesitas hablar con alguien, puedes llamar '+gr+(i.b||i.a)+', '+(i.donde||'donde hay personas muy buenas que escuchan a los niños y les ayudan')+'.':''; }
  return '';
}
function A(s){ return s.replace(/ \{AYUDA_([ALNC])\}/g,function(m,k){var x=ayuda(paisAct,k); return x?' '+x:'';}); }
var PAIS_MENCION=[
 '¡Y qué ilusión que me escribas desde {P}! Los renos dicen que el cielo de {P} es de los más bonitos que ven en Nochebuena.',
 'Me ha hecho muchísima ilusión ver que tu carta viene desde {P}. ¡Cuánto ha viajado para llegar hasta el Polo Norte!',
 'Y un saludo enorme para todos los niños de {P}, de parte mía y de todos los elfos.'];
var P={
 peligro:['Hay algo en tu carta que me ha hecho pensar mucho en ti, y quiero decírtelo con todo mi cariño. Nadie tiene derecho a hacerte daño ni a hacerte sentir mal, y tú no tienes la culpa de nada. Por favor, cuéntaselo cuanto antes a una persona mayor en la que confíes mucho, por ejemplo alguien de tu familia, tu profe o tu médico. Ellos sabrán ayudarte. {AYUDA_A}'],
 autolesion:['Lo que me cuentas es muy importante y me ha hecho pensar mucho en ti. Cuando uno se siente tan mal, no tiene que llevarlo sin ayuda. Por favor, cuéntaselo hoy mismo a una persona mayor en la que confíes mucho, alguien de tu familia, tu profe o tu médico, para que te puedan ayudar y cuidar. {AYUDA_L} Tú importas muchísimo, y en el Polo Norte te tenemos en el corazón.'],
 nadieMeQuiere:['Me dices que sientes que nadie te quiere, y quiero que sepas que lo he leído con muchísimo cariño. Eres una persona valiosa y especial, y en el Polo Norte te tenemos en el corazón. Cuando uno se siente así es muy importante no guardárselo dentro, así que cuéntaselo a una persona mayor en la que confíes, alguien de tu familia o tu profe, porque hablarlo ayuda muchísimo. {AYUDA_N}'],
 acoso:['He leído tu carta con muchísima atención, y he leído muy bien lo que me cuentas. Quiero que sepas que no es culpa tuya, nunca lo es, y que nadie merece que le traten así. Eres una persona valiosa y maravillosa tal y como eres. Cuando pasa algo así, es muy importante contárselo a un adulto de confianza, como mamá, papá o tu profe. Contarlo no es chivarse, es ser muy valiente.','Lo que me cuentas lo he leído con todo mi cariño, y me ha llegado al corazón. No es culpa tuya, y nadie merece que le hagan sentir mal. Tú vales muchísimo. Cuando pasa algo así, es muy importante contárselo a un adulto de confianza, como mamá, papá o tu profe, que ellos pueden ayudarte y cuidarte.'],
 acosoGrave:['He leído tu carta con muchísima atención, y he leído muy bien lo que me cuentas. Quiero que sepas que no es culpa tuya, nunca lo es, y que nadie merece que le traten así. Cuando pasa algo así, es muy importante contárselo a un adulto de confianza, como mamá, papá o tu profe, para que puedan ayudarte y cuidarte. {AYUDA_C}'],
 miedoCasa:['He leído tu carta con muchísima atención, y he leído que a veces tienes miedo en casa. Quiero que sepas que no es culpa tuya y que mereces sentirte segur{o}. Es muy importante contárselo a un adulto de confianza, como tu profe o alguien de tu familia en quien confíes. {AYUDA_C}'],
 duelo:['Me has contado que echas mucho de menos a {Q}, y quiero que sepas que he leído esas líneas despacito y con muchísimo cariño. Cuando alguien a quien queremos ya no está, el corazón se queda con un huequito que duele, y es normal sentirse triste, sobre todo en Navidad. Pero el amor no se va. Sigue contigo en cada recuerdo bonito, en cada abrazo que os disteis y en todo lo bueno que compartisteis.','Lo que me cuentas de {Q} me ha llegado muy dentro. Echar de menos a alguien es la forma que tiene el corazón de decir cuánto lo quiere. Esta Navidad, cuando estés con tu familia, acordaos juntos de los momentos felices, de las risas y de los abrazos, porque esos recuerdos son un tesoro que nadie os puede quitar.'],
 dueloCierre:['Y si un día la pena se hace grande, no la guardes para ti. Cuéntaselo a alguien de tu familia o a una persona mayor que te quiera, porque compartir la tristeza la hace un poquito más pequeña.','Si te pones triste, está bien llorar y está bien pedir un abrazo. Busca a alguien de tu familia que te quiera y cuéntale cómo te sientes, porque hablarlo ayuda mucho.'],
 dueloMascota:['Siento muchísimo lo de {Q}. Los animalitos que queremos son parte de nuestra familia, y es normal sentir tanta pena cuando ya no están. Gracias por haberle dado tanto cariño, porque seguro que fue muy feliz a tu lado. Guarda sus recuerdos como un tesoro y, cuando estés triste, cuéntaselo a tu familia, que también le quería.','Lo que me cuentas de {Q} me ha dado mucha ternura. Los animalitos nos regalan su cariño sin pedir nada a cambio, y tú le diste un hogar lleno de amor. Es normal echarle de menos. Acuérdate de sus travesuras y de los ratos bonitos juntos, que esos se quedan para siempre en tu corazón.'],
 extrana:['Me cuentas que echas de menos a {Q}. Echar de menos a alguien significa que lo quieres muchísimo. Te mando un abrazo enorme de oso polar, de esos que duran todo el día, para que te acompañe y te recuerde lo mucho que te quieren.','Se nota cuánto quieres a {Q} y lo mucho que le echas de menos. Te envío un abrazo calentito desde el Polo Norte. Un dibujo, una canción o un recuerdo bonito también son una forma preciosa de sentir cerca a quien queremos.'],
 enfermo:['Me cuentas que {Q} no se encuentra bien, y te mando un abrazo enorme. Me encantaría arreglarlo todo con un poquito de polvo de estrellas, pero de eso se encargan los médicos y las enfermeras, que son unos ayudantes maravillosos. Lo que sí puedo hacer es mandaros todo mi cariño, y los elfos han encendido una lucecita en el taller pensando en vosotros. Tus abrazos y tu compañía también reconfortan muchísimo.','Lo que me cuentas de {Q} me ha emocionado. Se nota que tienes un corazón enorme. No tengo una magia que cure, eso es cosa de los médicos, que lo hacen lo mejor que saben, pero sí te mando ánimo y muchísimo cariño. Estar cerca, hacer un dibujo o dar un abrazo es una forma preciosa de cuidar a quien queremos.'],
 enfermoPl:['Me cuentas que {Q} no se encuentran bien, y te mando un abrazo enorme. Me encantaría arreglarlo todo con un poquito de polvo de estrellas, pero de eso se encargan los médicos y las enfermeras, que son unos ayudantes maravillosos. Lo que sí puedo hacer es mandaros todo mi cariño, y los elfos han encendido una lucecita en el taller pensando en vosotros.'],
 yoEnfermo:['Me cuentas que no te encuentras bien, y te mando un abrazo enorme y muchísimos ánimos. Haz caso a los médicos y a tu familia, que te cuidan con todo su cariño. Los elfos han dejado una lucecita encendida en el taller pensando en ti.'],
 separados:['Me cuentas que tus papás ya no viven juntos. Quiero decirte algo muy importante, no es culpa tuya, nunca lo es. Los mayores a veces toman decisiones difíciles, pero lo que no cambia es lo mucho que te quieren. Y la magia de la Navidad sabe encontrar a cada niño, tenga una casa o tenga dos.','Lo que me cuentas de tus papás me ha llegado al corazón. A veces las familias cambian, y es normal sentirse triste o con un lío por dentro. Pero tú no tienes la culpa de nada, y el cariño que te tienen sigue ahí. Habla con ellos de cómo te sientes, que seguro que les ayuda saberlo.'],
 separadosDeseo:['Sé que te gustaría que volvieran a estar juntos. Eso no lo puede decidir la magia, son cosas de los mayores, pero sí te digo que su amor por ti está siempre ahí.'],
 dinero:['Me ha emocionado mucho lo que me cuentas de tu casa. La Navidad más bonita no está en las tiendas ni dentro de los paquetes. Está en los abrazos, en las risas de la familia y en momentos como este, en que te has sentado a escribirme con todo tu corazón. Tu familia te quiere muchísimo, y ese cariño vale más que cualquier cosa.','Gracias por contarme lo que pasa en casa. Eres una persona muy generosa por pensar en los tuyos. La magia de la Navidad está en estar juntos, en cuidarse y en compartir, y en eso tu familia ya es riquísima.'],
 miedo:['Me cuentas que a veces tienes miedo. Todos tenemos miedo alguna vez, ¡hasta yo, cuando el trineo cruza una tormenta de nieve! Lo que mejor funciona es contárselo a alguien mayor que te quiera, porque en compañía los miedos se hacen pequeñitos.'],
 triste:['He leído tu carta con muchísima atención, y he leído que estás triste. Gracias por contármelo, eso es de valientes. Te mando el abrazo más calentito del Polo Norte. No te guardes la pena dentro, cuéntale cómo te sientes a alguien en quien confíes, como mamá, papá o tu profe, porque hablar ayuda muchísimo.','Siento que estés triste, y he leído tu carta despacito y con mucho cariño. Lo que sientes importa mucho, y no tienes que llevarlo sin ayuda. Habla con alguien en quien confíes, y mientras tanto aquí te dejo un abrazo enorme de parte de los elfos y mía.'],
 solo:['Me cuentas que a veces te sientes sin nadie, y te mando un abrazo enorme. Quiero que sepas que eres importante y que mucha gente se alegra de que estés en el mundo. Habla con alguien mayor en quien confíes de cómo te sientes, que hablarlo ayuda mucho.'],
 bien:['Me cuentas que te has portado muy bien y que has puesto mucho de tu parte, y eso me llena de alegría. Ayudar, compartir y tratar bien a los demás es lo que hace brillar de verdad a una persona.','¡Qué bien que te hayas esforzado tanto este año! Se nota en cada línea de tu carta. Los elfos dicen que la gente amable deja un rastro de purpurina por donde pasa.','Ya veo que ayudas y que te esfuerzas, y eso tiene muchísimo mérito. Sigue así, que la bondad es la magia más poderosa que existe.'],
 regular:['Me cuentas que a veces te enfadas o que no siempre te portas como te gustaría. Gracias por decírmelo con tanta sinceridad. ¿Sabes una cosa? A todos nos pasa, a los niños, a los mayores y hasta a los elfos cuando se les enreda el papel de regalo. Lo importante es tu buen corazón y las ganas de intentarlo cada día.','Gracias por contarme que algunos días son más difíciles que otros. Eso nos pasa a todos, también a mí cuando se me enredan las riendas del trineo. Lo que de verdad cuenta es que lo sigues intentando, y eso dice mucho de ti.'],
 familia:['Me ha encantado que me hables de {F}. {MANDA} un abrazo de oso polar de mi parte.','Se nota muchísimo lo que quieres a {F}. En el Polo Norte decimos que una familia que se quiere tiene su propia magia.','Dales a {F} muchos recuerdos de mi parte y de todos los elfos del taller.'],
 mascota:['¿Y qué me dices de {M}? Dale una caricia de mi parte, que los renos han preguntado mucho por {L}.','Los renos se han puesto contentísimos al saber de {M}. Dale un achuchón muy fuerte de parte de todos.'],
 cole:['Me alegra saber cosas de tu cole. Aprender es una aventura mágica, y los elfos me piden que te diga que ellos también tuvieron que practicar mucho para envolver regalos sin que se les escapara el lazo.','Qué bien que me cuentes cosas del cole. Los elfos más sabios del taller dicen que cada cosa que aprendes es como una lucecita nueva que se enciende dentro de ti.'],
 amigos:['Qué suerte tener amigos con los que reír y jugar. Un buen amigo vale más que todos los juguetes del taller.','Me encanta que me hables de tus amigos. Cuidar la amistad es una de las cosas más bonitas que se pueden hacer.'],
 renos:['Me preguntas por mis renos. Están estupendos, calentitos en su establo, comiendo musgo del bosque y zanahorias crujientes. Cometa es el más presumido, Bailarín no para de dar saltitos y Relámpago ya está practicando vueltas para Nochebuena.','Mis renos te mandan muchos saludos. Ahora están entrenando cada noche bajo la aurora boreal, porque para volar tan alto hace falta mucha práctica y un poquito de polvo de estrellas.'],
 elfos:['Me preguntas por los elfos. En el taller hay tantísimos que ni yo sé contarlos sin equivocarme. Llevan su gorro rojo de punta, su peto o su vestido verde y unas botas rojas que hacen tip, tap por todo el taller. Te mandan saludos y alguna que otra risita.','Los elfos del taller están muy atareados, cantando villancicos mientras pintan, cosen y envuelven. Cuando les he dicho que preguntabas por ellos, se han puesto tan contentos que se les ha caído un lazo al suelo.'],
 reparto:['Me preguntas cómo consigo visitar tantas casas en una sola noche. Es un secreto muy bien guardado, pero te daré una pista. Esa noche el tiempo se estira como un hilo de caramelo y los renos vuelan más rápido que el viento del norte.','¿Cómo lo hago? Pues con un mapa estrellado que preparan los elfos, unos renos muy rápidos y una magia que solo funciona en Nochebuena. Lo demás es un secreto del Polo Norte.'],
 existe:['Me preguntas si soy de verdad. Mira esta carta que tienes entre las manos. Mientras haya alguien que crea en la ilusión, en la bondad y en la alegría de compartir, la magia de Papá Noel seguirá viva.','¿Que si existo? Existo en cada carta como la tuya, en cada abrazo de Navidad y en cada gesto bonito que haces por los demás. La magia está ahí para quien la quiera ver.'],
 edadSanta:['¿Que cuántos años tengo? Tantos que mi barba ha perdido la cuenta, pero por dentro me siento tan joven como tú.'],
 casa:['En el Polo Norte hace muchísimo frío, pero mi casa es muy calentita, con una chimenea enorme y Mamá Noel preparando galletas de jengibre que huelen de maravilla.','Aquí arriba todo está cubierto de nieve y por las noches el cielo se llena de luces verdes y moradas. Es un sitio precioso para preparar la Navidad.'],
 comida:['Ah, y me encantan las galletas, y un vasito de leche me da fuerzas para todo el viaje. Los renos, por si acaso, prefieren las zanahorias.'],
 comoEstas:['Estoy muy bien, gracias por preguntar. Con muchísimo trabajo, pero muy contento.'],
 pregunta:['Me has hecho preguntas muy buenas. Algunas respuestas son secretos del Polo Norte, pero te diré que aquí todo funciona con mucha ilusión, mucho trabajo en equipo y un poquito de polvo de estrellas.']
};
var REGALO_LISTA=[
 'He leído con mucha atención tus deseos, {L}. Se los he contado a los elfos del taller, que lo han apuntado todo con su pluma más brillante en el Gran Libro de los Deseos. La magia de la Navidad tiene sus propios caminos y no siempre sé lo que traerá cada Nochebuena, pero los elfos y yo haremos todo lo posible para que tengas una Navidad muy feliz.',
 'Así que te haría ilusión {L}. ¡Qué bien te has explicado! Los elfos ya están revisando el Gran Libro de los Deseos. No te puedo prometer nada, porque es la magia la que decide, pero tu deseo ha llegado a muy buen sitio.',
 'Tu lista ha pasado ya por la mesa de los elfos, {L}. La hemos leído en voz alta y en el taller se ha oído un «¡oooh!» de ilusión. Cada Nochebuena la magia hace su propio reparto, y aunque no te puedo decir lo que traerá, sí te digo que tu carta está en las mejores manos.',
 'Me cuentas que te gustaría {L}. Lo he copiado con mi letra más bonita en el Gran Libro de los Deseos, y los elfos se han quedado pensativos y sonrientes. La magia de la Navidad es caprichosa y sorprendente, así que no sé qué traerá, pero haremos todo lo que esté en nuestras manos.'];
var REGALO_UNO=[
 'He leído con mucha atención tu deseo, {L}. Se lo he contado a los elfos del taller, que lo han apuntado con su pluma más brillante en el Gran Libro de los Deseos. La magia de la Navidad tiene sus propios caminos y no siempre sé lo que traerá cada Nochebuena, pero los elfos y yo haremos todo lo posible para que tengas una Navidad muy feliz.',
 'Así que te haría ilusión {L}. ¡Qué bien te has explicado! Los elfos ya están revisando el Gran Libro de los Deseos. No te puedo prometer nada, porque es la magia la que decide, pero tu deseo ha llegado a muy buen sitio.',
 'Me cuentas que te gustaría {L}. Lo he copiado con mi letra más bonita en el Gran Libro de los Deseos, y los elfos se han quedado pensativos y sonrientes. La magia de la Navidad es caprichosa y sorprendente, así que no sé qué traerá, pero haremos todo lo que esté en nuestras manos.'];
var REGALO_GEN=[
 'He apuntado tus deseos en el Gran Libro de los Deseos con mi pluma más bonita, y los elfos ya los han leído con mucha ilusión. La magia de la Navidad decide en cada casa lo que trae la Nochebuena, pero tu carta ha llegado a muy buen sitio.',
 'Tus deseos ya están en el taller, guardados con cuidado entre lazos y papel de colores. No te puedo decir lo que traerá la magia esta Navidad, pero sí que los elfos y yo haremos todo lo posible.'];
var MAS=[' Y el resto de tu carta también lo he leído con muchísima atención.',' Todo lo demás que me cuentas también ha quedado guardado en el taller.'];
var DESEO_MASCOTA=['Me cuentas que te haría mucha ilusión tener {X}. Los animalitos son seres vivos que necesitan muchos cuidados y mucho cariño todos los días, por eso no viajan en mi trineo. Es una decisión muy importante que se toma en familia, con calma. ¡Pero qué bonito es que quieras cuidar de un animalito!'];
var DESEO_HERMANO=['También me hablas de un hermanito. ¡Qué corazón tan grande tienes para querer compartir! Pero eso no se fabrica en el taller de los elfos, es algo muy especial que se decide en cada familia. Lo que sí sé es que tienes muchísimo cariño para dar.'];
var DESEO_PAZ=['Y me ha emocionado muchísimo que, además de pensar en ti, pienses en los demás. Desear que todo el mundo sea feliz es el deseo más bonito que puede tener alguien. Los elfos lo han colgado en lo más alto del árbol del Polo Norte, para que brille muy fuerte.'];
var CORTA=['Tu carta era cortita, pero ¿sabes? A veces las cartas más pequeñas guardan las ilusiones más grandes. Me ha encantado saber de ti, y los elfos han colgado tu carta junto a la chimenea del taller.','Me ha hecho mucha ilusión que te acordaras de escribirme. No hace falta escribir mucho para que una carta sea especial, y la tuya lo es.'];
var SIN_REGALOS=['Me ha encantado que tu carta hable de cosas tan bonitas. Eso demuestra que la verdadera magia de la Navidad ya vive dentro de ti.','Me gusta mucho cómo me lo has contado todo. Leer tu carta ha sido como sentarse a charlar un ratito junto al fuego.'];
var GRACIAS=['Y gracias a ti por tus palabras tan bonitas. Las guardo en el cajón de las cosas más importantes.','Gracias por tu cariño, me ha llegado hasta la punta de la barba.'];
var QUIERO=['Yo también te mando muchísimo cariño desde aquí arriba.','Y yo también te quiero mucho, de parte mía y de todo el Polo Norte.'];
var ELFOS_N=['Canela','Pimpín','Chispita','Turrón','Mazapán','Copito','Cascabel','Piruleta','Jengibre','Brillo','Polvorón','Anís'];
var CIERRE=[
 'Ahora tengo que volver al taller, que los elfos me llaman para revisar los lazos. Sigue siendo como eres, con ese corazón tan bonito, y disfruta mucho de estos días con los tuyos.',
 'Te deseo una Navidad llena de risas, abrazos y chocolate caliente. En Nochebuena, mira al cielo un ratito, que a lo mejor ves una lucecita roja cruzando entre las estrellas.',
 'Cuídate mucho, sé amable con todo el mundo y no dejes nunca de creer en la magia, porque la magia también cree en ti.',
 'Que estos días estén llenos de juegos, de abrazos y de momentos bonitos. Y recuerda que la Navidad brilla más cuando la compartimos.'];
var CIERRE_SUAVE=['Quiero que sepas que pienso en ti y que en el Polo Norte siempre hay una lucecita encendida para quien la necesita. Cuídate mucho y deja que los que te quieren te cuiden.','Te mando todo mi cariño y el de los elfos del taller. Que esta Navidad encuentres muchos abrazos y momentos de calma junto a quienes te quieren.'];
var FIRMA_ANTES=['Con todo mi cariño,','Un abrazo enorme desde el Polo Norte,','Con cariño y mucha magia,','Tu amigo que te quiere,'];
var PD=['Los renos te mandan un saludo con la nariz.','Mamá Noel dice que tu carta es de las más bonitas que ha visto este año.','Si una noche oyes un cascabel a lo lejos, puede que sea uno de mis renos practicando.','Guarda esta carta en un sitio especial, que lleva un poquito de polvo de estrellas.','Los elfos querían dibujarte algo en el sobre, pero se pusieron a jugar con la purpurina y ya no hubo manera.','Dice Copito, el elfo más pequeño, que le ha encantado tu letra.'];
var PD_SUAVE=['En el Polo Norte siempre hay una lucecita encendida pensando en ti.','Los elfos te mandan un abrazo de esos que calientan el corazón.'];

/* Quita las frases con temas delicados, para que no se confundan con deseos ni con cosas bonitas (mismo largo en n y en o) */
function limpiaSensibles(n,o){
  var re=[R.peligro,R.acoso,R.acosoGrave,R.miedoCasa], partes=n.split(/([.!?\n]+)/), pos=0, n2='', o2='';
  for(var i=0;i<partes.length;i++){
    var s=partes[i], os=o.substr(pos,s.length); pos+=s.length;
    if(i%2===0&&re.some(function(r){return r.test(s);})){ i++; pos+=(partes[i]||'').length; continue; }
    n2+=s; o2+=os;
  }
  return [n2,o2];
}
var CIERRE_MAGICO=['Y en Nochebuena, mira al cielo un ratito, que a lo mejor ves una lucecita roja cruzando entre las estrellas.','Los renos y yo te esperamos en Nochebuena con el trineo bien cargado de ilusión.','Los elfos te mandan un saludo enorme, y yo, un abrazo de parte de todo el Polo Norte.'];
function generar(d){
  d=d||{}; var g=d.genero==='a'?'a':(d.genero==='o'?'o':'');
  var nombre=limpiaNombre(d.nombre), edad=limpiaEdad(d.edad);
  paisAct=d.pais==null||d.pais===''?PAISES.ES:(PAISES[d.pais]||PAISES.OTRO);
  var o=String(d.texto||'').slice(0,4000), n=plano(o);
  var t=analiza(n), lp=limpiaSensibles(n,o), tv=analiza(lp[0]), dz=extraeDeseos(lp[0],lp[1]);
  var grave=!!(t.peligro), sensible=grave||t.acoso||t.miedoCasa||t.duelo||t.dueloMascota||t.enfermoQuien||t.yoEnfermo||t.separados||t.dinero||t.triste||t.solo||t.miedo;
  var res={nombre:nombre, edad:edad, parrafos:[], ecos:dz.lista.slice(0,4), temas:[], destacados:[], pais:paisAct.n};
  /* 1. saludo, gracias y apertura */
  res.saludo=nombre?elige(SALUDO_N,g).replace('{N}',nombre):elige(SALUDO_0,g);
  if(/\{N\}/.test(res.saludo))res.saludo=res.saludo.replace('{N}','');
  var ap=sensible?al(APERTURA_SUAVE):al(APERTURA), fe=grave?'':frEdad(edad,g);
  var pm=(paisAct.de&&Math.random()<0.7)?' '+al(PAIS_MENCION).replace(/\{P\}/g,paisAct.de).replace(/\bde el\b/g,'del'):'';
  res.parrafos.push(ap+(fe?' '+fe:'')+pm);
  /* 2. sus cosas bonitas: portarse bien, familia, mascotas, cole, amigos */
  var vida=[];
  if(tv.bien)vida.push(['bien',al(P.bien)]);
  if(tv.regular)vida.push(['regular',al(P.regular)]);
  var fam=tv.fam.filter(function(f){return f!==t.duelo&&f!==t.enfermoQuien&&f!==t.extrana;});
  if(fam.length&&!(t.peligro||t.miedoCasa||t.separados))vida.push(['familia',al(P.familia).replace('{F}',listaBonita(fam.slice(0,3)).replace(/^tu /,'tu ')).replace('Dales a tu ','Dale a tu ').replace('{MANDA}',(fam.length>1||/^tus /.test(fam[0]))?'Mándales':'Mándale')]);
  if(tv.mascotas.length&&!t.dueloMascota){var mm=tv.mascotas[0]; vida.push(['mascota',al(P.mascota).replace('{M}',mm[0]).replace('{L}',mm[1]==='f'?'ella':(mm[1]==='mp'?'ellos':'él'))]);}
  if(tv.cole)vida.push(['cole',al(P.cole)]);
  if(tv.amigos&&!fam.length)vida.push(['amigos',al(P.amigos)]);
  var ORD={bien:0,familia:1,mascota:2,cole:3,amigos:4,regular:5}; vida.sort(function(a,b){return ORD[a[0]]-ORD[b[0]];});
  var vv=vida.slice(0,4); for(var iv=0;iv<vv.length;iv+=2){ var gr2=vv.slice(iv,iv+2); res.parrafos.push(gr2.map(function(x){return x[1];}).join(' ')); gr2.forEach(function(x){res.temas.push(x[0]);}); }
  /* preguntas */
  var pr=[]; ['existe','renos','elfos','reparto','edadSanta','casa','comoEstas'].forEach(function(k){if(t[k]&&(k!=='renos'&&k!=='elfos'&&k!=='casa'||t.pregunta||/\b(como|cuantos|cuantas|donde|que|por que|quien)\b/.test(n)))pr.push(k);});
  if(t.comida&&/\b(galleta|galletas|leche|zanahoria|zanahorias|te dejare|te voy a dejar|que comes)\b/.test(n))pr.push('comida');
  var lim=grave?1:(sensible?2:3), usadas=pr.slice(0,lim);
  if(!usadas.length&&t.pregunta&&!grave&&!sensible)usadas=['pregunta'];
  if(usadas.length){res.parrafos.push(usadas.map(function(k){return al(P[k]);}).join(' ')); res.temas=res.temas.concat(usadas);}
  /* 3. deseos y regalos (siempre, también en cartas con temas delicados) */
  var des=[];
  if(dz.lista.length){var L=dz.lista.slice(0,4), txt=al(L.length>1?REGALO_LISTA:REGALO_UNO).replace('{L}',listaBonita(L)); if(dz.lista.length>4||dz.otros>0)txt+=al(MAS); des.push(txt); res.temas.push('regalos');}
  else if(dz.pide&&(dz.otros>0||!dz.deseos.length)){des.push(al(REGALO_GEN)); res.temas.push('regalos-general');}
  var masc=null; dz.deseos.forEach(function(x){if(/^mascota:/.test(x)&&!masc)masc=MASCOTAS[x.slice(8)];});
  if(masc){des.push(al(DESEO_MASCOTA).replace('{X}',masc[0])); res.temas.push('deseo-mascota');}
  if(dz.deseos.indexOf('hermanito')>=0||/\b(quiero|pido|gustaria|traigas) (tener )?(un |una )?(hermanit[oa]|hermano|hermana)\b/.test(lp[0])){des.push(al(DESEO_HERMANO)); res.temas.push('deseo-hermano');}
  if(t.paz){des.push(al(DESEO_PAZ)); res.temas.push('paz');}
  if(des.length)res.parrafos.push(des.slice(0,2).join(' '));
  if(!des.length&&!dz.pide&&!sensible&&palabras(n).length>=8){res.parrafos.push(al(SIN_REGALOS));}
  /* carta casi vacía */
  if(palabras(n).length<5&&res.parrafos.length<=1){res.parrafos.push(al(CORTA)); res.temas.push('corta');}
  /* 4. párrafo de cuidado (como mucho dos, lo más importante primero), con el teléfono del país */
  var del=[];
  if(t.peligro){ if(/\b(morir|morirme|desaparecer|hacerme dano|me hago dano|me corto|matarme)\b/.test(n))del.push(['autolesion',A(al(P.autolesion)),1]); else if(t.grave)del.push(['peligro',(t.acoso?'Siento mucho lo que me cuentas de los niños del cole, porque nadie merece que le traten así. ':'')+A(al(P.peligro)),1]); else del.push(['nadieMeQuiere',A(al(P.nadieMeQuiere)),1]); }
  if(!t.peligro){ if(t.acosoGrave)del.push(['acoso',A(al(P.acosoGrave)),1]); else if(t.acoso)del.push(['acoso',al(P.acoso),0]); }
  if(t.miedoCasa&&!t.peligro)del.push(['miedoCasa',A(G(g)(al(P.miedoCasa))),1]);
  if(t.duelo){var q=qn(t.duelo,'esa persona tan especial'); del.push(['duelo',al(P.duelo).replace(/\{Q\}/g,q)+' '+al(P.dueloCierre),0]);}
  if(t.dueloMascota)del.push(['dueloMascota',al(P.dueloMascota).replace(/\{Q\}/g,t.dueloMascota[0]),0]);
  if(t.yoEnfermo)del.push(['yoEnfermo',al(P.yoEnfermo),0]);
  if(t.enfermoQuien&&!t.yoEnfermo){var qe=qn(t.enfermoQuien,'alguien a quien quieres'); var pl=PLURAL_FAM.test(qe); del.push(['enfermo',(pl?al(P.enfermoPl):al(P.enfermo)).replace(/\{Q\}/g,qe),0]);}
  if(t.separados){var ds=al(P.separados); if(/(vuelvan|esten juntos|vuelvan a vivir|se vuelvan a querer|mis padres vuelvan)/.test(n))ds+=' '+al(P.separadosDeseo); del.push(['separados',ds,0]);}
  if(t.dinero)del.push(['dinero',al(P.dinero),0]);
  if(t.extrana&&!t.duelo)del.push(['extrana',al(P.extrana).replace(/\{Q\}/g,t.extrana),0]);
  if(t.miedo&&!t.peligro&&!t.miedoCasa)del.push(['miedo',al(P.miedo),0]);
  if(t.solo&&!t.peligro)del.push(['solo',al(P.solo),0]);
  if(t.triste&&!t.peligro&&!t.duelo&&!t.dueloMascota&&!t.acoso&&!t.separados&&!t.enfermoQuien&&!t.solo)del.push(['triste',al(P.triste),0]);
  del.slice(0,2).forEach(function(x){ if(x[2])res.destacados.push(res.parrafos.length); res.parrafos.push(x[1]); res.temas.push(x[0]);});
  /* 5. despedida mágica */
  var e1=mezcla(ELFOS_N), extra=[];
  if(t.gracias)extra.push(al(GRACIAS)); if(t.quiero)extra.push(al(QUIERO));
  var cierre;
  if(grave||t.duelo||t.dueloMascota||t.acoso||t.miedoCasa||t.triste||t.solo){cierre=al(CIERRE_SUAVE)+' '+al(CIERRE_MAGICO);}
  else{cierre=al(CIERRE)+' '+al(['Los elfos del taller te mandan un saludo enorme, sobre todo '+e1[0]+' y '+e1[1]+', que han insistido en firmar contigo.','Por cierto, '+e1[0]+' y '+e1[1]+', dos elfos muy traviesos del taller, me han pedido que te mande muchos recuerdos.','Los elfos te mandan saludos, y '+e1[0]+' dice que tu carta es su favorita de hoy.']);}
  if(nombre&&Math.random()<0.6)cierre=cierre.replace(/^(Sigue|Cuídate|Te deseo|Que estos|Quiero|Te mando|Ahora)/,function(m){return nombre+', '+m.charAt(0).toLowerCase()+m.slice(1);});
  if(extra.length)cierre=extra.join(' ')+' '+cierre;
  res.parrafos.push(cierre);
  res.despedida=al(FIRMA_ANTES);
  res.pd='P. D. '+(sensible?al(PD_SUAVE):al(PD));
  var hoy=d.fecha?new Date(d.fecha):new Date(); var MES=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
  res.fecha='Polo Norte, '+hoy.getDate()+' de '+MES[hoy.getMonth()]+' de '+hoy.getFullYear();
  res.firma='Papá Noel';
  res.grave=grave;
  return res;
}
var api={generar:generar,paises:ORDEN_PAISES.map(function(c){return {c:c,n:PAISES[c].n};}),gruposPaises:GRUPOS_PAISES.map(function(x){return {g:x.g,l:x.l.map(function(c){return {c:c,n:PAISES[c].n};})};}),_plano:plano,_extraeDeseos:function(o){return extraeDeseos(plano(o),o);},_analiza:function(o){return analiza(plano(o));},_ayuda:function(c,k){return ayuda(PAISES[c],k);},_paises:PAISES,_limpiaNombre:limpiaNombre,_limpiaEdad:limpiaEdad,_tieneFea:function(o){return tieneFea(plano(String(o||'')));}};
if(typeof module!=='undefined'&&module.exports)module.exports=api; else raiz.CartaSantaTexto=api;
})(typeof window!=='undefined'?window:this);
