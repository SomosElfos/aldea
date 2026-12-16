/* Somos Elfos · Chatear con Papá Noel (v11).
   Conversación con respuestas preparadas, todo en el navegador. Sin servidor, sin IA y sin datos que salgan del dispositivo.
   Solo se guarda en localStorage del propio navegador el día del último chat y qué saludos y despedidas se usaron. */
(function(){
'use strict';
var T=window.CartaSantaTexto;
var CLAVE='somoselfos-chat-santa';
function al(a){return a[Math.floor(Math.random()*a.length)];}
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function pl(s){return T._plano(String(s||'')).replace(/\s+/g,' ').trim();}
var GEN={
 bienvenido:['Bienvenido','Bienvenida','Te doy la bienvenida'],
 amigo:['mi amigo','mi amiga','alguien muy especial'],
 solito:['tú solito','tú solita','sin ayuda'],
 pequenito:['pequeñito','pequeñita','joven'],
 calentito:['calentito','calentita','a gusto'],
 orgulloso:['orgullosos','orgullosas','felices'],
 campeones:['Sois unos campeones','Sois unas campeonas','Sois geniales'],
 companero:['buen compañero','buena compañera','parte de un buen equipo'],
 enfadado:['enfadado','enfadada','de mal humor'],
 tesoro:['el tesoro','el tesoro','un tesoro'],
 campeon:['campeón','campeona','lo estás haciendo genial'],
 solo:['solo','sola','sin nadie que te quiera cerca'],
 estupendo:['estupendo','estupenda','de maravilla'],
 sano:['sano','sana','con energía']
};
function genero(s,g){return s.replace(/\{g:(\w+)\}/g,function(m,k){var t=GEN[k];if(!t)return '';return g==='a'?t[1]:g==='o'?t[0]:t[2];});}
function capi(s){return s.replace(/^([¡¿]?)(\S)/,function(m,a,b){return a+b.toUpperCase();});}
function hoy(){var d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();}
function leeLS(){try{return JSON.parse(localStorage.getItem(CLAVE)||'{}')||{};}catch(e){return {};}}
function guardaLS(o){try{localStorage.setItem(CLAVE,JSON.stringify(o));}catch(e){}}

/* ================= BANCOS ================= */
var NOMBRE_OTRA=['¡Hola, hola! ¿Y cómo te llamas? Así lo apunto en mi libreta mágica.','Jo, jo, jo, aún no sé tu nombre. ¿Me lo dices?','Me encantaría saber cómo te llamas. ¿Me lo cuentas?'];
var NOMBRE_SIN=['No pasa nada, te llamaré estrellita del Polo Norte.','Bueno, no importa, para mí serás {g:amigo} del chat mágico.'];
var NOMBRE_OK=[
 '¡{N}! Qué nombre tan bonito. Ya lo he apuntado en mi libreta mágica.',
 '¡Hola, {N}! Encantado de conocerte. Los elfos y las elfas te mandan un saludo enorme.',
 '{N}, ¡me encanta tu nombre! Rodolfo dice que suena a campanita.',
 '¡Qué alegría, {N}! Ya tenía ganas de hablar contigo.',
 '¡{N}! Lo he escrito con mi pluma dorada para que no se me olvide.',
 'Encantadísimo, {N}. Mamá Noel dice que es un nombre precioso.',
 '¡Jo, jo, jo! Hola, {N}. ¡Qué bien que estés aquí!',
 '¡{N}, qué nombre tan especial! Hay una estrella del Polo Norte que brilla igual.'];
var PIDE_EDAD=['¿Cuántos años tienes?','Y dime, ¿cuántos años tienes ya?','¿Me cuentas cuántos años tienes?','¿Y cuántos años cumpliste en tu último cumpleaños?'];
var EDAD_OK_P=['¡{E} años! Qué mayor estás ya.','¡{E} años! Justo la edad en la que la magia brilla más fuerte.','¡{E} añitos! Los renos dicen que es una edad estupenda.'];
var EDAD_OK_M=['¡{E} años! Qué bien, ya sabes escribirme {g:solito}.','¡{E} años ya! Qué rápido crecéis, el año pasado eras más {g:pequenito}.','¡{E} años! Una edad estupenda para ayudar a los elfos y a las elfas.','¡Ya tienes {E} años! Lo apunto en mi libreta.'];
var EDAD_OK_G=['¡{E} años! Me encanta que sigas creyendo en la magia de la Navidad.','¡{E} años! La gente mayor también tiene sitio en el Polo Norte.','¡{E} años! Qué bien que vengas a charlar conmigo.'];
var EDAD_NO=['¡Bueno, no importa! La magia no entiende de años.','No pasa nada, en el Polo Norte los años se cuentan en copos de nieve.'];
var PIDE_PAIS=['¿Desde qué país me escribes? Elígelo aquí abajo, así mis renos saben por dónde volar.','Y ahora dime, ¿desde qué país me escribes? Lo puedes elegir aquí abajo.','¿En qué país vives? Escoge tu país aquí abajo para que lo marque en mi mapa mágico.'];
var PAIS_OTRA=['Elígelo en la lista de aquí abajo, así mis renos no se pierden.'];
var PAIS_OK=[
 '¡{P}! Qué bonito. Ya lo he marcado con una estrella en mi mapa mágico.',
 '¡Desde {P}! Los renos dicen que el cielo de {P} es de los más bonitos que ven en Nochebuena.',
 '¡{P}! Cometa se ha puesto muy contento, le encanta volar por allí.',
 'Qué ilusión que me escribas desde {P}. ¡Un saludo enorme para todos los niños y niñas de allí!',
 '¡{P}! Mis renos ya están practicando el aterrizaje.',
 '¡Anda, {P}! Me encanta pasar por allí en mi trineo.'];
var PAIS_OK_0=['¡Qué bien! Ya lo he marcado en mi mapa mágico.','¡Estupendo! Mis renos conocen todos los caminos del mundo.'];

/* Temas. re se compara con el texto sin acentos y en minúsculas */
var TEMAS=[
 {id:'adios',re:/\b(adios|chao|chau|hasta luego|hasta manana|hasta pronto|me tengo que ir|tengo que irme|me voy|nos vemos|bye|me despido|buenas noches)\b/,r:[]},
 {id:'existe',re:/\b(eres real|existes|no existes|eres de verdad|eres mentira|no eres real|son los padres|son tus padres|eres un robot|eres una maquina|eres una ia|eres una inteligencia|eres un ordenador|eres falso|eres de mentira|de verdad eres)\b/,q:'magia',r:[
  'Jo, jo, jo, aquí estoy, escribiéndote con mis dedos gordotes y un poco de magia. La Navidad existe mientras haya alguien que crea en ella, y tú me estás leyendo, ¿verdad?',
  'Mira, te cuento un secreto. La magia de la Navidad no se ve, se siente. Como cuando estás en casa {g:calentito} y todos están juntos. Eso es de verdad, y ahí estoy yo.',
  'Hay personas que dicen que no existo, y no me enfado. Yo sigo repartiendo ilusión cada Navidad, y los elfos y las elfas siguen trabajando en el taller.',
  'Soy tan real como la ilusión que sientes en Nochebuena. Y esa ilusión, créeme, es de las cosas más reales que hay.',
  'Jo, jo, jo, te escribo desde el ordenador mágico del taller, que lo inventó una elfa muy lista. Real, real, ¡tan real como los copos de nieve!']},
 {id:'comoEstas',re:/\b(como estas|que tal estas|como te va|que tal tu|que tal el polo|como esta usted|estas bien|que haces|que estas haciendo)\b/,r:[
  '¡Estoy fenomenal! Un poco cansado de tanto revisar cartas, pero muy feliz de hablar contigo.',
  'Muy bien, gracias por preguntar. Hoy he probado tres juguetes nuevos y me he reído muchísimo.',
  'Estoy contentísimo. Mamá Noel ha hecho galletas de jengibre y huele todo el taller a Navidad.',
  'De maravilla. Acabo de dar un paseo en trineo para comprobar que los renos están en forma.',
  'Estoy bien, con la barba un poco congelada porque hoy ha nevado muchísimo. ¡Pero feliz!',
  'Ahora mismo, charlando contigo, ¡que es lo mejor que me ha pasado hoy!']},
 {id:'edadSanta',re:/\b(cuantos anos tienes|que edad tienes|eres muy viejo|eres viejo|eres mayor|tu edad|cuando naciste|cuantos anos tiene)\b/,r:[
  'Jo, jo, jo, tengo tantos años que perdí la cuenta. ¡Mi barba ya era blanca cuando tus abuelos eran pequeños!',
  'Eso es un secreto del Polo Norte. Digamos que tengo muchísimos años, pero el corazón de un niño.',
  'Mamá Noel dice que tengo más años que copos de nieve hay en el tejado. ¡Y eso son muchos!',
  'Soy mayor, mayor, pero la magia de la Navidad me mantiene con ganas de jugar.']},
 {id:'santaNombre',re:/\b(como te llamas|cual es tu nombre|eres santa|eres papa noel|eres santa claus)\b/,r:[
  'Me llaman Papá Noel, Santa Claus, San Nicolás... ¡tengo nombres en todos los idiomas del mundo!',
  '¡Soy Papá Noel! Aunque en otros países me llaman Santa Claus o Père Noël.',
  'Papá Noel, para servirte. Con barba blanca, traje rojo y una barriga que se mueve cuando me río, ¡jo, jo, jo!']},
 {id:'casa',re:/\b(donde vives|polo norte|tu casa|como es tu casa|tu taller|el taller|donde esta tu casa|donde estas)\b/,r:[
  'Vivo en el Polo Norte, en una casita de madera con el tejado lleno de nieve y una chimenea que nunca se apaga.',
  'Mi casa está al lado del taller, donde los elfos y las elfas hacen los juguetes. ¡Se oyen martillitos todo el día!',
  'En el Polo Norte hace mucho frío, pero dentro de casa siempre estamos calentitos con chocolate y mantas.',
  'Desde mi ventana se ven las auroras boreales, unas luces de colores que bailan en el cielo. ¡Son preciosas!',
  'El taller es enorme, tiene cintas de envolver regalos, una sala de pruebas de juguetes y un rincón para leer cartas.']},
 {id:'renos',re:/\b(renos?|rodolfo|rudolph|rudolf|cometa|cupido|trueno|relampago|bailarin|danzarin|nariz roja)\b/,q:'reno',r:[
  'Mis renos son los mejores del mundo. Rodolfo lleva la nariz roja que brilla en la niebla y guía al resto.',
  '¡Los renos están en el establo comiendo musgo mágico! Así pueden volar toda la noche de Nochebuena.',
  'Cometa es el más rápido, Bailarín el más gracioso y Rodolfo el más valiente. ¡Los quiero a todos!',
  'Los renos entrenan cada día dando vueltas al Polo Norte. Ahora mismo Trueno está haciendo piruetas.',
  'Rodolfo te manda un saludo. Bueno, en realidad ha movido la nariz, pero yo sé que era un saludo.',
  'A mis renos les encantan las zanahorias. Si dejas alguna en Nochebuena, ¡te lo agradecerán muchísimo!']},
 {id:'elfos',re:/\b(elfos?|elfas?|duendes?|ayudantes|tus ayudantes)\b/,q:'elfos',r:[
  'Los elfos y las elfas trabajan cantando villancicos, pintando juguetes y envolviendo regalos con lazos de colores.',
  'En el taller hay elfos y elfas de todo tipo. Hay una elfa que inventa juguetes y un elfo que prueba todos los columpios.',
  'Mis elfos y elfas llevan peto o vestido verde, camiseta de rayas rojas y blancas y un gorro rojo de punta. ¡Van guapísimos!',
  'Los elfos y las elfas son muy trabajadores, pero también muy bromistas. ¡Ayer me escondieron las gafas!',
  'Cada noche los elfos y las elfas leen cartas conmigo junto a la chimenea. ¡Les encanta!']},
 {id:'mamaNoel',re:/\b(mama noel|tu mujer|tu esposa|senora claus|senora noel|mama claus|estas casado)\b/,r:[
  'Mamá Noel es la persona más buena del Polo Norte. Hace las mejores galletas y cuida de todos.',
  'Mamá Noel te manda un beso. Ahora mismo está tejiendo bufandas para los renos.',
  'Mamá Noel me ayuda a leer las cartas y siempre me dice cuáles le han hecho sonreír más.',
  'Mamá Noel manda en la cocina del Polo Norte. ¡Su chocolate caliente es mágico!']},
 {id:'trineo',re:/\b(trineo|como vuelas|vuelas|volar|vuela)\b/,r:[
  'Mi trineo es rojo y dorado, con cascabeles que suenan tilín, tilín. Los elfos lo pulen cada día.',
  'El trineo vuela gracias a los renos y a un poquito de polvo de estrellas. ¡Es muy emocionante!',
  'Este año hemos puesto luces nuevas al trineo, para que se vea bien entre las nubes.',
  'Cuando vuelo en el trineo se ve todo el mundo iluminado. ¡Es lo más bonito que hay!']},
 {id:'reparto',re:/\b(como repartes|como entras|chimenea|en una noche|todos los ninos|como llegas|como haces|a todas las casas|como lo haces|no tengo chimenea|por donde entras|como cabes)\b/,r:[
  'Esa noche la magia hace que el tiempo vaya más despacio. Así me da tiempo a visitar todas las casas.',
  'Si no hay chimenea no pasa nada. La magia de la Navidad encuentra siempre un camino.',
  'Es un secreto del Polo Norte, pero te lo cuento bajito. Los renos vuelan rapidísimo y yo me hago pequeñito cuando hace falta.',
  'Los elfos y las elfas preparan un mapa mágico con todas las casas y yo lo sigo estrella a estrella.',
  'Me ayuda la magia, ¡y mucho chocolate caliente para aguantar toda la noche despierto!']},
 {id:'galletas',re:/\b(galletas?|leche|zanahorias?|te dejo|dejarte|te voy a dejar|turron|polvorones)\b/,q:'galletas',r:[
  '¡Mmm, galletas! Son mi debilidad. Y la leche calentita me da fuerzas para seguir repartiendo.',
  'Si me dejas galletas, te prometo que no dejaré ni una miga. ¡Bueno, quizá alguna para los renos!',
  'Las zanahorias para los renos son un detalle precioso. ¡Rodolfo siempre las busca primero!',
  'Mamá Noel me dice que no coma tantas galletas, pero en Nochebuena hace una excepción. ¡Jo, jo, jo!']},
 {id:'nieve',re:/\b(nieve|nevar|nieva|nevado|muneco de nieve|frio|hielo|copos?|esquiar|bolas de nieve)\b/,q:'nieve',r:[
  'En el Polo Norte siempre hay nieve. Ayer los elfos y las elfas hicieron un muñeco de nieve más alto que yo.',
  '¡Me encanta la nieve! Las batallas de bolas de nieve con los elfos son lo más divertido del invierno.',
  'Aquí hace tanto frío que hasta mi barba se llena de escarcha. Pero con un buen gorro se está de maravilla.',
  'Cada copo de nieve es distinto, igual que cada niño y cada niña. ¡Por eso me gustan tanto!']},
 {id:'nochebuena',re:/\b(nochebuena|noche buena|24 de diciembre|cuando vienes|cuando llegas|cuanto falta|cuando es navidad|vas a venir|vendras|vienes a mi casa)\b/,q:'nochebuena',r:[
  'En Nochebuena salgo con mi trineo cuando los niños y las niñas están dormidos. ¡Por eso hay que irse pronto a la cama!',
  'Ya falta poquito para Nochebuena. En el taller está todo el mundo nervioso y contento.',
  'La noche del 24 es la más mágica del año. Mira por la ventana antes de dormir, a lo mejor ves una lucecita roja.',
  'En Nochebuena tengo que ser muy silencioso. Si oyes cascabeles, ¡cierra los ojos y duérmete!']},
 {id:'reyes',re:/\b(reyes magos|reyes|melchor|gaspar|baltasar|6 de enero|seis de enero)\b/,r:[
  'Los Reyes Magos son muy amigos míos. Cada año nos mandamos postales y nos repartimos el trabajo.',
  '¡Melchor, Gaspar y Baltasar! Hablamos muchísimo para que a ningún niño ni a ninguna niña le falte ilusión.',
  'Los Reyes vienen en camello y yo en trineo. ¡Somos un equipo estupendo!',
  'Este año los Reyes Magos me han dicho que tienen mucho trabajo. Nos ayudamos entre todos.']},
 {id:'carta',re:/\b(carta|cartas|te escribi|te he escrito|te escribire|recibiste|has leido)\b/,r:[
  'Las cartas son mi tesoro. Las leo todas con mis gafas y una taza de chocolate.',
  'Si me escribes una carta, la guardaré en el armario de las cartas especiales.',
  'Me encantan las cartas. Cuando terminemos de charlar, puedes escribirme una aquí en la oficina de correos.',
  'Los elfos y las elfas clasifican las cartas por colores. ¡Hay montañas y montañas!']},
 {id:'arbol',re:/\b(arbol|adornos|belen|decorar|decoracion|luces|estrella|bolas de navidad|espumillon)\b/,q:'arbol',r:[
  'El árbol del Polo Norte es enorme y tiene una estrella que se ve desde muy lejos.',
  '¡Qué bonito es decorar el árbol en familia! Es una de las cosas que más me gustan de la Navidad.',
  'Los elfos y las elfas ponen las luces del árbol y yo coloco la estrella, que soy el más alto.',
  'Las luces de Navidad me ayudan a encontrar las casas desde el cielo. ¡Brillan muchísimo!']},
 {id:'regalos',re:/\b(regalos?|que me vas a traer|me traeras|me traes|traerme|me vas a traer|juguetes?|sorpresa)\b/,q:'deseos',r:[
  'Los regalos son siempre una sorpresa. No te puedo prometer nada, porque la magia es la que decide, pero lo pensaré con mucho cariño.',
  'Eso es un secreto del taller, jo, jo, jo. ¡Lo bonito es la sorpresa!',
  'Los elfos y las elfas están envolviendo regalos día y noche. No te puedo contar cuáles, que si no ya no es magia.',
  'Lo más importante de los regalos no es lo grande que sean, sino el cariño con el que se dan.',
  'Yo siempre hablo con la magia antes de decidir. No puedo prometer nada, pero sé que tienes un corazón enorme.']},
 {id:'portadoBien',re:/\b(me he portado (muy |super |requete)?bien|me porto (muy )?bien|he sido (muy )?buen[oa]|soy (muy )?buen[oa]|me he portado genial)\b/,r:[
  '¡Eso me encanta! Los elfos y las elfas me lo habían contado y se alegraron muchísimo por ti.',
  '¡Qué bien! Portarse bien es ayudar, compartir y ser amable, y se nota que tú lo haces.',
  'Me alegra mucho saberlo. Ser amable con los demás es la mejor magia que existe.',
  '¡Bravo! Lo apunto en mi libreta con una estrella dorada al lado.']},
 {id:'portarse',re:/\b(me he portado|me porto|portado|he sido buen[oa]|soy buen[oa]|me portare|portarme|travies[oa]|castigad[oa]|castigo|carbon|lista de buenos|lista de malos|me pelee|me pelie|he sido mal[oa])\b/,r:[
  'Todo el mundo hace alguna travesura, ¡yo también! Lo importante es intentar hacerlo mejor cada día.',
  'Los elfos y las elfas me han contado que te esfuerzas mucho. ¡Eso es lo que más cuenta!',
  'Portarse bien es ayudar en casa, compartir y pedir perdón cuando nos equivocamos. ¿A que es fácil?',
  'En el Polo Norte no hay carbón para los niños y las niñas que lo intentan. ¡Y tú lo intentas!',
  'Me alegra mucho saberlo. Ser amable con los demás es la mejor magia que existe.',
  'Si alguna vez te equivocas, pide perdón y sigue adelante. Eso es de personas valientes.']},
 {id:'mascota',re:/\b(perr[oa]s?|perrit[oa]s?|gat[oa]s?|gatit[oa]s?|conej[oa]s?|conejit[oa]s?|hamster|tortugas?|pez|peces|pajar[oa]s?|periquitos?|loros?|cobayas?|caballos?|poni|pony|canarios?|huron|cachorr[oa]s?|serpientes?|culebras?|piton|pitones|boa|lagartos?|lagartijas?|iguanas?|geckos?|camaleon|camaleones|ranas?|sapos?|tarantulas?|ratones|raton|ratas?|ratitas?|cerdit[oa]s?|cerdos?|cabras?|ovejas?|gallinas?|pollitos?|patos?|erizos?|chinchillas?|ardillas?|axolotes?|ajolotes?|cangrejos?|caracoles|caracol|insectos? palo|grillos?|dragones|dragon|unicornios?|dinosaurios?|mascotas?)\b/,q:'mascota',r:[
  '¡Me encantan los animales! En el Polo Norte tenemos renos, osos polares y un búho que lee las cartas conmigo.',
  'Los animales son los mejores amigos. Siempre están ahí cuando los necesitamos.',
  'A mis renos les encanta oír historias de mascotas. ¡Cuéntame más!',
  'Cuidar de un animal es una responsabilidad muy bonita. ¡Eso dice mucho de ti!']},
 {id:'hermanos',re:/\b(herman[oa]s?|hermanit[oa]s?|mellizos?|gemel[oa]s?)\b/,q:'hermanos',r:[
  'Los hermanos y las hermanas a veces discuten, pero se quieren muchísimo. ¡Eso pasa también entre los elfos!',
  'Tener hermanos es tener compañeros de juegos para siempre.',
  'Qué bonito. Cuida de tus hermanos y deja que ellos te cuiden a ti.',
  'En el taller hay elfos y elfas que son hermanos y siempre se ayudan con los juguetes más difíciles.']},
 {id:'bebe',re:/\b(un bebe en casa|bebe nuevo|hermanit[oa] bebe|vamos a tener un bebe|va a tener un bebe|va a nacer|embarazada|un hermanito nuevo|una hermanita nueva|hermanita nueva)\b/,r:[
  '¡Un bebé! Es la mejor noticia del mundo. Seguro que vas a cuidarlo muchísimo.',
  'Los bebés traen mucha alegría. Y tú vas a enseñarle muchas cosas.',
  'Qué ilusión. Mamá Noel ya está tejiendo unos patucos chiquititos.']},
 {id:'abuelos',re:/\b(abuel[oa]s?|yay[oa]s?|abu|tata|nonn[oa])\b/,q:'nochebuena',r:[
  'Los abuelos y las abuelas son tesoros. Saben las mejores historias y dan los mejores abrazos.',
  '¡Un abrazo muy grande para tus abuelos de mi parte!',
  'A mí también me encanta escuchar a los mayores. Siempre tienen algo bonito que contar.',
  'Con los abuelos la Navidad sabe todavía mejor, ¿verdad?']},
 {id:'familia',re:/\b(mama|papa|mis padres|mi madre|mi padre|familia|prim[oa]s?|ti[oa]s|mi tio|mi tia)\b/,q:'nochebuena',r:[
  'La familia es lo más bonito de la Navidad. Estar juntos es el mejor regalo.',
  'Dale un abrazo muy fuerte a tu familia de mi parte.',
  'Seguro que en tu casa os queréis muchísimo. Eso se nota hasta en el Polo Norte.',
  'Ayuda mucho en casa estos días, que en Navidad hay mucho que preparar.']},
 {id:'cole',re:/\b(cole|colegio|escuela|clase|profe|profesor[a]?|maestr[oa]|seño|deberes|examen|examenes|notas|matematicas|lengua|ingles|recreo|guarderia|instituto)\b/,q:'cole',r:[
  'El cole es un sitio estupendo para aprender y hacer amigos. ¡Los elfos y las elfas también van a la escuela del taller!',
  'Aprender cosas nuevas es como abrir un regalo cada día.',
  'Si algún día algo del cole te cuesta, no pasa nada. Con paciencia todo se consigue.',
  'Un aplauso para tu profe, que seguro que trabaja mucho. ¡Ser profe es de las cosas más bonitas!',
  'En la escuela del Polo Norte los elfos aprenden a hacer juguetes y las elfas a pilotar el trineo de pruebas.']},
 {id:'amigos',re:/\b(amig[oa]s?|mejor amig[oa]|amiguit[oa]s?|compis?|companer[oa]s?)\b/,q:'amigos',r:[
  'Los amigos son un tesoro. Cuídalos y diviértete mucho con ellos.',
  '¡Qué bien tener amigos! Compartir juegos es lo mejor.',
  'Mis mejores amigos son los renos y los elfos y elfas del taller. ¡Nos reímos muchísimo!',
  'Un buen amigo te escucha, te ayuda y juega contigo. ¡Seguro que tú eres así!']},
 {id:'deporte',re:/\b(futbol|baloncesto|basket|natacion|nadar|gimnasia|danza|ballet|tenis|patinar|patinaje|karate|judo|taekwondo|deporte|correr|bici|bicicleta|voley|balonmano|hockey|equitacion|padel|escalada)\b/,q:'deporte',r:[
  '¡Qué bien! Hacer deporte es divertidísimo. Los elfos y las elfas juegan partidos en la nieve cada tarde.',
  'Me encanta. Yo practico deporte cargando sacos de regalos, ¡jo, jo, jo!',
  'Moverse y jugar es salud. ¡Sigue así!',
  'Los renos entrenan cada día, igual que tú. ¡{g:campeones}!',
  'Lo más importante del deporte es divertirse y ser {g:companero}.']},
 {id:'juegos',re:/\b(jugar|juego|juegos|videojuegos?|consola|minecraft|fortnite|roblox|lego|munecas?|peluches?|puzzles?|escondite|pilla pilla|tablet|play|nintendo|switch|cartas)\b/,q:'juego',r:[
  '¡Jugar es lo mejor! En el taller probamos todos los juguetes antes de repartirlos.',
  'Me encanta jugar. Mi juego favorito es el escondite con los elfos y las elfas, ¡aunque siempre me encuentran por la barriga!',
  'Jugar con otros niños y niñas es todavía más divertido. ¡Compartir multiplica la diversión!',
  'Los juegos de construir son mis favoritos. ¡Una vez hice un castillo de bloques más alto que Rodolfo!']},
 {id:'musica',re:/\b(cantar|canto|canta|cancion|canciones|cancioncitas?|musica|bailar|baile|bailo|bailes|danza|ballet|tocar|piano|guitarra|flauta|violin|bateria|villancicos?)\b/,q:'cancion',r:[
  '¡Qué marcha! Los elfos y las elfas también bailan sin parar mientras envuelven regalos.',
  '¡Jo, jo, jo! La música es pura magia. En el taller cantamos villancicos todo el día.',
  '¡Me encanta! Yo bailo con Mamá Noel delante de la chimenea, aunque a veces piso a algún reno.',
  'Bailar y cantar alegra el corazón. ¡Los renos mueven las orejas cuando oyen música!',
  'Qué bonito. Cuando suena una canción alegre en el Polo Norte, hasta los copos de nieve bailan.']},
 {id:'lectura',re:/\b(leer|leo|lectura|libros?|cuentos?|comics?|tebeos?)\b/,q:'cuento',r:[
  'Leer es como viajar sin moverse. ¡Mi libro favorito es uno de cuentos de Navidad!',
  '¡Qué bien! En el Polo Norte tenemos una biblioteca llena de cuentos para las noches de nieve.',
  'Los cuentos son pura magia. Mamá Noel me lee uno cada noche antes de dormir.']},
 {id:'arte',re:/\b(dibujar|dibujo|dibujos|pintar|pinto|manualidades|teatro|disfraz|disfraces|plastilina|colorear)\b/,q:'dibujo',r:[
  '¡Qué bonito! En el Polo Norte tenemos una pared llena de dibujos de niños y niñas.',
  'El arte es pura magia. Los elfos y las elfas pintan los juguetes con muchísimo cuidado.',
  'Me encanta que tengas tanta imaginación. ¡Eso es un superpoder!']},
 {id:'comida',re:/\b(comida|comer|pizza|macarrones|pasta|chocolate|helado|chuches|caramelos|golosinas|dulces?|fruta|tortilla|hamburguesa|patatas|lentejas|croquetas|sushi|tarta|pastel|pollo|sopa|paella)\b/,q:'comida',r:[
  '¡Mmm, qué rico! Me ha entrado hambre solo de leerlo.',
  'A mí me encanta el chocolate caliente y las galletas de Mamá Noel. ¡Y la sopa de los días de nieve!',
  'Comer bien da mucha energía. ¡Yo necesito muchísima para repartir regalos!',
  'Los elfos y las elfas hacen unas tartas de fresa riquísimas. ¡Algún día te guardo un trozo!']},
 {id:'cumple',re:/\b(cumpleanos|cumple|mi santo|fiesta de cumple|velas)\b/,r:[
  '¡Los cumpleaños son mágicos! Soplar las velas y pedir un deseo es precioso.',
  '¡Feliz cumpleaños por adelantado o con retraso! En el Polo Norte lo celebramos con galletas.',
  'Qué bonito. Cada cumpleaños es una vuelta más alrededor del sol llena de aventuras.']},
 {id:'chiste',re:/\b(chiste|chistes|algo gracioso|adivinanza|hazme reir|cuentame algo)\b/,r:[
  'Ahí va uno. ¿Qué le dice un reno a otro? ¡Qué cuernos más bonitos tienes! Jo, jo, jo.',
  '¿Por qué Papá Noel no usa ascensor? ¡Porque prefiere la chimenea! Jo, jo, jo.',
  'Adivinanza. Blanco por dentro, rojo por fuera, con barba y barriga, ¿quién será? ¡Jo, jo, jo, soy yo!',
  '¿Sabes qué le dijo el muñeco de nieve a la zanahoria? ¡No metas la nariz donde no te llaman!',
  '¿Cuál es el reno más maleducado? ¡Rodolfo, porque siempre va con la nariz por delante! Jo, jo, jo.',
  '¿Qué hacen los elfos y las elfas después de clase? ¡Los deberes de gnomo! Jo, jo, jo, este es malísimo.']},
 {id:'risa',re:/^(ja|je|ji|jo|xd|lol|ha)[ajeihox ]*$/,r:[
  '¡Jo, jo, jo! Me encanta cuando te ríes.','¡Ja, ja! Tu risa ha llegado hasta el Polo Norte.','¡Jo, jo, jo! Contigo me lo paso en grande.','¡Ji, ji! Los elfos y las elfas también se están riendo.']},
 {id:'teQuiero',re:/\b(te quiero|te adoro|eres el mejor|me caes bien|me gustas|eres genial|eres guay|te quiero mucho|eres muy bueno|me encantas)\b/,r:[
  '¡Ay, qué bonito! Yo también te tengo mucho cariño. Me has hecho sonreír de oreja a oreja.',
  'Jo, jo, jo, me he puesto colorado como mi traje. ¡Muchas gracias!',
  'Eso es lo más bonito que me han dicho hoy. Lo voy a guardar en mi corazón.',
  'Tú sí que eres genial. ¡Gracias por alegrarme el día!',
  '¡Ay, qué alegría! Yo también te quiero mucho. Lo apunto con letras doradas en mi libreta.',
  '¡Qué bonito! Me has dejado la barba llena de sonrisas. Yo también te quiero un montón.',
  'Y los elfos y las elfas también te quieren mucho, ¡me lo acaban de decir a gritos!']},
 {id:'carinoExtra',re:/\b(un beso|besos|besito|besitos|un abrazo|abrazos|abrazote)\b/,r:[
  '¡Ay, qué beso y qué abrazo tan bonitos! Te los devuelvo desde el Polo Norte con mucho cariño.',
  '¡Muac! Beso recibido. Los elfos y las elfas también te mandan uno bien grande.',
  '¡Un abrazo enorme para ti! De esos que calientan aunque esté nevando.']},
 {id:'gracias',re:/\b(gracias|muchas gracias|thank)\b/,r:['¡De nada! Es un placer charlar contigo.','¡A ti! Me lo estoy pasando de maravilla.','No hay de qué. Para eso estamos los amigos del Polo Norte.','¡Gracias a ti! Hablar contigo me alegra toda la tarde.','¡De nada, de nada! Los elfos y las elfas también te dan las gracias por venir.','¡Qué educado eres! Da gusto charlar con alguien tan amable.']},
 {id:'feliz',re:/\b(contento|contenta|feliz(?! (navidad|ano|nochebuena|dia|cumple))|alegre|genial|estupendo|muy bien|fenomenal|super bien|me siento bien|estoy bien|bien gracias)\b/,r:[
  '¡Qué alegría! Que estés bien es lo que más me importa.','¡Me encanta saberlo! La felicidad se contagia hasta el Polo Norte.','Así me gusta, con una sonrisa grande como un trineo.','¡Estupendo! Los elfos y las elfas están dando saltos de alegría.']},
 {id:'enfado',re:/\b(enfadad[oa]|enfado|rabia|cabread[oa]|me enfade|furios[oa]|estoy harto|estoy harta)\b/,r:[
  'Todos nos enfadamos alguna vez, hasta yo cuando se me enreda la barba. Respira hondo, cuenta hasta diez y luego habla con alguien que te quiera.',
  'Enfadarse es normal. Lo importante es no hacer daño a nadie y contarlo para que se pase.',
  'Cuando me enfado, doy un paseo por la nieve y se me pasa. ¿Por qué no lo hablas con mamá, papá o alguien de confianza?']},
 {id:'mudanza',re:/\b(mudanza|mudarnos|mudamos|me mudo|casa nueva|cole nuevo|colegio nuevo|nueva ciudad|otra ciudad|otro pais|nos vamos a vivir)\b/,r:[
  'Cambiar de casa da un poco de miedo y también mucha emoción. No te preocupes, la magia de la Navidad sabe encontrarte allá donde estés.',
  'Una casa nueva es una aventura nueva. Al principio cuesta, pero pronto harás nuevos amigos y amigas.',
  'Mis renos ya han apuntado tu nueva dirección mágica, sin que tengas que decirme nada. ¡No te perderemos de vista!']},
 {id:'navidad',re:/\b(navidad|navidades|villancicos?|vacaciones|fiestas|feliz navidad|merry)\b/,q:'navidad',r:[
  '¡Feliz Navidad también para ti! Es mi época favorita del año, claro.',
  'La Navidad es estar juntos, compartir y sonreír. ¡Y cantar villancicos aunque se desafine!',
  'En vacaciones aprovecha para jugar mucho, dormir bien y abrazar a tu familia.',
  'Me encanta la Navidad porque todo el mundo es un poquito más amable.']},
 {id:'traje',re:/\b(traje|barba|gorro|gafas|barriga|botas|rojo|tu ropa)\b/,r:[
  'Mi traje rojo me lo hizo Mamá Noel, con botones dorados y un cinturón negro muy grande.',
  'Mi barba es blanca y suave como la nieve. ¡A veces se me quedan migas de galleta!',
  'Uso gafas para leer las cartas. Sin ellas confundiría una bici con una tortuga, ¡jo, jo, jo!']},
 {id:'meVes',re:/\b(me ves|me estas viendo|me vigilas|me espias|nos ves|como sabes|sabes todo)\b/,r:[
  'No te vigilo, no te preocupes. La magia de la Navidad me susurra cosas bonitas de los niños y las niñas, nada más.',
  'Yo no veo a nadie a escondidas. Lo que sé es lo que me contáis en las cartas y en este chat.',
  'Solo sé lo que tú quieras contarme. ¡Y me encanta que me cuentes cosas!']},
 {id:'magia',re:/\b(magia|magic[oa]|polvo de estrellas|hechizo|varita)\b/,r:[
  'La magia de la Navidad está en los pequeños gestos, como un abrazo o compartir un juguete.',
  'El polvo de estrellas es lo que hace volar a los renos. Lo recogemos en las noches claras.',
  'La magia está en todas partes cuando uno sabe mirar con el corazón.']},
 {id:'color',re:/\b(color favorito|tu color|que color)\b/,q:'color',r:['Mi color favorito es el rojo, claro, ¡como mi traje! Aunque el verde de los elfos y las elfas también me encanta.','¡El rojo! Y el blanco de la nieve, y el dorado de las estrellas...']},
 {id:'comidaSanta',re:/\b(que comes|tu comida favorita|que te gusta comer|que cenas|que desayunas)\b/,r:['¡Las galletas de Mamá Noel! Y el chocolate caliente con nubecitas.','Desayuno gachas de avena con miel y canela. ¡Hay que tener energía para el taller!']},
 {id:'animalesPolo',re:/\b(oso polar|osos polares|pinguinos?|focas?|buho|lobos?)\b/,r:['En el Polo Norte tenemos osos polares muy dormilones y un búho que se llama Copito.','Los osos polares son mis vecinos. ¡A veces vienen a pedir galletas!']}
];

/* Respuestas a deseos (nunca se promete nada) */
var DESEO_R=[
 '¡Qué buena idea, {D}! Lo apunto en mi libreta mágica. No te puedo prometer nada, porque la magia es la que decide, pero lo pensaré con mucho cariño.',
 '{D}, ¡apuntado! Los elfos y las elfas ya lo saben. Recuerda que yo no puedo prometer nada, la magia decide.',
 'Mmm, {D}... Me parece un deseo precioso. Lo guardaré en mi corazón y se lo contaré a la magia de la Navidad.',
 '¡Anda, {D}! Ya está en mi lista de deseos. No sé si podrá ser, pero la ilusión ya la tienes.',
 'Me encanta que me lo cuentes. Lo he escrito con mi pluma dorada, {D}. La magia decidirá, ¿vale?',
 'He mirado en mi libreta y he escrito {D} con letras bien grandes. No prometo nada, que en el Polo Norte las sorpresas son sorpresas.'];
var DESEO_ANIMAL=['Un animalito es un regalo muy especial, porque hay que cuidarlo toda la vida. Eso lo tiene que hablar la familia, y yo siempre escucho a los mayores.','Las mascotas no viajan en el trineo, porque se marearían con tanto volar. Ese deseo hay que hablarlo con tu familia.'];
var DESEO_PANTALLA=['Esos aparatos los decido siempre junto con las familias, para que se usen bien. No te puedo prometer nada.','Las pantallas son divertidas, pero también lo es jugar fuera. Lo pensaré con tu familia, ¿vale?'];
var DESEO_BONITO=['Ese es de los deseos más bonitos que se pueden pedir. Lo guardo en mi corazón.','Qué deseo tan bonito. Esos son los que más me gustan, porque salen del corazón.'];
var DESEO_MUCHOS=['¡Vaya lista! Los elfos y las elfas se han quedado con la boca abierta. Ya sabes que no puedo traerlo todo, pero la magia lo pensará.'];

/* Preguntas para seguir la conversación, con lo que se responde si dicen sí o no */
var PREG={
 deseos:{q:['¿Qué te gustaría pedir esta Navidad?','¿Qué regalo te hace más ilusión este año?','Cuéntame, ¿qué te gustaría encontrar debajo del árbol?']},
 mascota:{q:['¿Vive algún animalito contigo?','¿Tienes perro, gato o algún otro animal en casa?','¿Tienes alguna mascota en casa?','¿Hay algún animalito en tu casa?'],si:['¡Qué bien! ¿Qué animalito es y cómo se llama?'],no:['Pues los renos te mandan saludos igualmente. ¡Ellos pueden ser tus mascotas del Polo Norte!','No pasa nada, aquí en el Polo Norte tenemos animales para compartir contigo.']},
 hermanos:{q:['¿Vives con algún hermanito o hermanita?','¿Tienes hermanos o hermanas?','¿Cuántos sois en casa? ¿Tienes hermanos o hermanas?'],si:['¡Qué bonito! ¿Cómo se llaman?'],no:['Pues seguro que tienes primos, amigos o amigas que son casi como hermanos.','Entonces eres {g:tesoro} de tu casa. ¡Qué bien!']},
 portarse:{q:['¿Has hecho alguna cosa buena este año que quieras contarme?','Los elfos me cuentan cosas... ¿qué tal te has portado?','¿Qué tal te has portado este año?','¿Has ayudado mucho en casa este año?'],si:['¡Eso me encanta! Ayudar en casa es la mejor magia.','¡Lo sabía! Los elfos y las elfas me lo habían contado.'],no:['No pasa nada, todavía hay tiempo de ayudar un poquito. ¡Tú puedes!','Lo importante es intentarlo cada día. Seguro que mañana lo haces genial.']},
 cole:{q:['¿Quién es tu profe favorito o tu profe favorita?','¿Qué es lo más divertido que has hecho en el cole este año?','¿Qué es lo que más te gusta del cole?','¿Qué asignatura te gusta más?'],si:['¡Qué bien que te guste!'],no:['A veces cuesta, pero seguro que hay algo que te gusta, aunque sea el recreo. ¡Jo, jo, jo!']},
 comida:{q:['Si pudieras comer una cosa cada día, ¿qué sería?','¿Qué te gusta más, lo dulce o lo salado?','¿Cuál es tu comida favorita?','¿Qué es lo que más te gusta comer?']},
 juego:{q:['¿Cuál es tu juguete favorito de todos?','¿A qué juegas cuando llueve y no puedes salir?','¿A qué te gusta más jugar?','¿Cuál es tu juego favorito?']},
 deporte:{q:['¿Te gusta algún deporte?','¿Haces algún deporte o alguna actividad después del cole?'],si:['¡Genial! ¿Cuál?'],no:['No pasa nada, hay mil formas de divertirse.']},
 arbol:{q:['¿Qué adorno de tu árbol te gusta más?','¿Quién pone la estrella en lo alto de tu árbol?','¿Ya habéis puesto el árbol de Navidad en casa?','¿Cómo es el árbol de Navidad de tu casa?'],si:['¡Seguro que ha quedado precioso! Los renos lo verán desde el cielo.'],no:['¡Pues todavía hay tiempo! Poner el árbol en familia es de lo más bonito.']},
 galletas:{q:['¿Qué crees que le gusta más a Rodolfo, las zanahorias o las galletas?','¿Me vas a dejar galletas y leche en Nochebuena?','¿Dejarás alguna zanahoria para los renos?'],si:['¡Bien! Rodolfo y yo te lo agradecemos muchísimo.','¡Jo, jo, jo, qué ilusión! No dejaré ni una miga.'],no:['No pasa nada, con tu cariño ya tengo suficiente.']},
 nieve:{q:['Si nevara mañana, ¿qué es lo primero que harías?','¿Te gustan más las bolas de nieve o los muñecos de nieve?','¿Ha nevado alguna vez donde vives?','¿Has hecho alguna vez un muñeco de nieve?'],si:['¡Qué suerte! La nieve es pura magia.'],no:['Pues ojalá algún día lo veas. ¡Es como un manto de azúcar!']},
 reno:{q:['¿Qué nombre le pondrías a un reno nuevo?','¿Cuál es tu reno favorito?','¿Te gustaría montar en mi trineo con los renos?'],si:['¡Jo, jo, jo! Los renos estarían encantados.'],no:['Normal, ¡da un poco de vértigo! Yo me agarro fuerte al trineo.']},
 nochebuena:{q:['¿Qué se cena en tu casa en Nochebuena?','¿Cuál es tu recuerdo favorito de la Navidad?','¿Con quién vas a pasar la Nochebuena?','¿Qué hacéis en tu casa en Navidad?']},
 amigos:{q:['¿Cómo se llama tu mejor amigo o tu mejor amiga?','¿Qué es lo que más te gusta hacer con tus amigos?','¿Tienes un mejor amigo o una mejor amiga?','¿A qué jugáis tus amigos y tú?'],si:['¡Qué bien! Los buenos amigos son un regalo.'],no:['Ya llegará, y mientras tanto, aquí tienes a Papá Noel.']},
 color:{q:['Si pudieras pintar mi trineo, ¿de qué color lo pintarías?','¿Cuál es tu color favorito?']},
 elfos:{q:['¿Te gustaría ser elfo o elfa por un día en el taller?'],si:['¡Te guardo un gorro rojo de punta! Serías {g:estupendo} envolviendo regalos.'],no:['¡Jo, jo, jo! Bueno, siempre puedes venir de visita.']},
 navidad:{q:['¿Qué es lo que más te gusta hacer en Navidad?','¿Qué es lo que más te gusta de la Navidad?']},
 dibujo:{q:['¿Te gusta dibujar o pintar?','¿Te gusta que te lean cuentos antes de dormir?'],si:['¡Qué bonito! La imaginación es un superpoder.'],no:['No pasa nada, cada persona tiene sus cosas favoritas.']},
 superpoder:{q:['Si pudieras tener un superpoder, ¿cuál elegirías?','¿Qué superpoder te gustaría tener? Yo tengo el de bajar por las chimeneas.']},
 mayor:{q:['¿Qué te gustaría ser de mayor?','Cuando seas mayor, ¿a qué te quieres dedicar?']},
 peli:{q:['¿Cuál es tu peli favorita?','¿Qué dibujos animados te gustan más?']},
 animalFav:{q:['¿Cuál es tu animal favorito de todo el mundo?','Si pudieras ser un animal por un día, ¿cuál serías?']},
 cancion:{q:['¿Qué canción te gusta cantar o bailar?','¿Te gusta bailar? ¿Qué canción es la que más te gusta?']},
 viaje:{q:['Si pudieras viajar a cualquier sitio del mundo, ¿adónde irías?','¿Cuál es el sitio más bonito en el que has estado?']},
 risa:{q:['¿Qué es lo que más te hace reír?','¿Te sabes algún chiste? ¡A mí me encantan!']},
 cuento:{q:['¿Tienes algún cuento o libro favorito?','¿Cuál es el cuento que más te gusta que te lean?']},
 regalarOtro:{q:['Y si tú pudieras hacerle un regalo a alguien, ¿a quién se lo harías y qué le regalarías?','¿Hay alguien de tu familia a quien te gustaría darle una sorpresa esta Navidad?']},
 estacion:{q:['¿Qué te gusta más, el verano o el invierno?','¿Qué prefieres, la playa o la montaña?']},
 elfoTaller:{q:['Si vinieras a mi taller, ¿qué juguete te gustaría fabricar con los elfos y las elfas?','¿Qué crees que hacen los elfos y las elfas cuando yo no miro?']},
 abrazo:{q:['¿A quién le darías el abrazo más grande del mundo?','¿Quién es la persona que mejor te cuida?']},
 magia:{q:['Si tuvieras un poquito de magia de la Navidad, ¿qué harías con ella?','¿Y tú crees en la magia de la Navidad?'],si:['¡Lo sabía! Mientras creas, la magia seguirá viva.'],no:['No pasa nada. La magia es paciente y siempre deja la puerta abierta.']}
};
/* Respuestas cuando contestan a una pregunta con algo que no reconocemos */
var RESP_A={
 superpoder:['¡Qué superpoder tan chulo! Con eso me ayudarías muchísimo en Nochebuena.','¡Jo, jo, jo! Me lo apunto, por si algún día necesito ayuda con los regalos.'],
 mayor:['¡Qué bonito! Seguro que lo vas a hacer de maravilla.','¡Me encanta! Si alguna vez quieres trabajar en el Polo Norte, aquí también hay sitio.'],
 peli:['¡Esa me encanta! Los elfos y las elfas la ponen en el taller cuando descansan.','¡Qué buena elección! La veré con la señora Claus junto a la chimenea.'],
 animalFav:['¡Qué animal tan bonito! Les diré a los renos que tienen competencia.','¡Me encanta! Es uno de mis favoritos también.'],
 cancion:['¡Jo, jo, jo! Me la voy a aprender para cantarla en el trineo.','¡Qué marcha! Los renos van a bailar al oírla.'],
 viaje:['¡Qué sitio tan bonito! Yo paso volando por allí cada Nochebuena.','¡Qué ilusión! Ojalá puedas ir algún día.'],
 risa:['¡Jo, jo, jo! Me encanta reír contigo. ¡La risa es la mejor magia!','¡Ja, ja, ja! Se lo contaré a los elfos y a las elfas, que les encanta reír.'],
 cuento:['¡Qué cuento tan bonito! La señora Claus me lee cuentos antes de dormir, ¿sabes?','¡Me encanta! Los cuentos llenan la cabeza de magia.'],
 regalarOtro:['¡Qué corazón tan bonito tienes! Pensar en los demás es la magia más grande de la Navidad.','¡Ay, qué detalle! Eso me ha llegado al corazón.'],
 estacion:['¡Buena elección! Aunque yo, claro, soy más de nieve. ¡Jo, jo, jo!','¡A mí también me gusta! Bueno, yo con tanta barba paso un poco de calor en verano.'],
 elfoTaller:['¡Jo, jo, jo! Los elfos y las elfas estarían encantados de tenerte en el taller.','¡Qué imaginación! Seguro que tienes razón, son muy traviesos.'],
 abrazo:['¡Qué bonito! Dale ese abrazo de mi parte también.','¡Ay, qué tierno! Los abrazos son el mejor regalo del mundo.'],
 deseos:['¡Qué ilusión! Lo apunto en mi libreta, aunque ya sabes que la magia es la que decide.'],
 comida:['¡Mmm, qué rico! Se lo diré a Mamá Noel, a ver si aprende a hacerlo.','¡Me ha entrado hambre! Buena elección.'],
 juego:['¡Qué divertido! Algún día jugaré a eso con los elfos y las elfas.','¡Me apunto! Suena genial.'],
 cole:['¡Qué bien! Aprender cosas que te gustan es lo mejor.'],
 color:['¡Qué color tan bonito! Le diré a una elfa que pinte algo de ese color.'],
 nochebuena:['¡Qué bonito! Estar en familia es lo mejor de la Navidad.','¡Seguro que lo pasáis genial juntos!'],
 navidad:['¡A mí también me encanta! Tienes muy buen gusto.'],
 reno:['¡Jo, jo, jo! Los renos se han puesto muy contentos al leerte.','Se lo contaré a los renos esta noche, ¡les va a encantar!'],
 mascota:['¡Qué bonito! Los animales nos dan muchísimo cariño.'],
 hermanos:['¡Qué bonito! Un abrazo enorme para tu familia.'],
 deporte:['¡Genial! Sigue así, {g:campeon}.'],
 portarse:['Me alegra que me lo cuentes. Lo importante es intentarlo cada día.']
};
var ORDEN_PREG=['deseos','mascota','hermanos','portarse','galletas','reno','cole','arbol','comida','nochebuena','juego','nieve','amigos','elfos','navidad','deporte','dibujo','color','magia','superpoder','mayor','peli','animalFav','cancion','viaje','risa','cuento','regalarOtro','estacion','elfoTaller','abrazo'];

var GENERO_OK=['¡Apuntado en mi libreta mágica!','¡Estupendo, así te escribo bien!','¡Perfecto! Gracias por decírmelo.'];
var ACK_RE=/^(ok|okey|okay|vale|vale vale|bueno|bueno vale|de acuerdo|genial|guay|aja|mmm+|hmm+|ah|ahh|oh|vaya|bien|perfecto|si vale)$/;
var ACK=['¡Estupendo!','¡Jo, jo, jo, muy bien!','¡Perfecto!','¡Me encanta!','¡Así me gusta!','¡Qué bien!'];
var FALLBACK=[
 '¡Qué interesante! Me encanta leer todo lo que me cuentas.',
 'Jo, jo, jo, eso no lo sabía. ¡Cada día aprendo algo nuevo!',
 'Los elfos y las elfas se han acercado a leer tu mensaje. ¡Les ha encantado!',
 'Me lo apunto en mi libreta mágica para acordarme.',
 '¡Anda! Qué cosas tan curiosas me cuentas.',
 'Mmm, déjame que me rasque la barba y lo piense... ¡Qué interesante!',
 'Me encanta hablar contigo. Escribes de maravilla.',
 'Rodolfo ha movido la nariz al leerlo, eso es que le gusta.',
 '¡Qué bonito! Mamá Noel dice que le encantaría conocerte.',
 'Eso me ha hecho sonreír. ¡Gracias por contármelo!',
 'Jo, jo, jo, tienes una imaginación enorme.',
 'Hasta el búho del taller ha abierto los ojos para leerte.',
 'Lo que me cuentas es muy importante para mí.',
 '¡Qué bien me lo estoy pasando charlando contigo!',
 'Uy, qué interesante. Se lo contaré a los renos esta noche.',
 'Eso merece una galleta de premio. ¡Ñam!',
 'Me encanta tu forma de contar las cosas.',
 'Los cascabeles del trineo han sonado solos, ¡eso es buena señal!',
 'Lo he leído dos veces de lo que me ha gustado.',
 'Jo, jo, jo, ¡qué alegría me das!',
 'Mmm, me pongo las gafas para leerlo bien... ¡Me encanta!',
 'Una elfa del taller dice que tienes mucha gracia escribiendo.',
 '¡Qué mensaje tan bonito! Lo voy a leer otra vez junto a la chimenea.',
 'Me encanta cuando me cuentas cosas así. ¡Sigue, sigue!',
 'Los renos han levantado las orejas al oír tu mensaje. ¡Les ha encantado!',
 'Jo, jo, jo, hablar contigo es como abrir un regalo lleno de sorpresas.',
 'Una elfa ha apuntado lo que me cuentas en el libro de las conversaciones bonitas.',
 '¡Qué bien te explicas! Se nota que tienes muchas cosas interesantes que contar.',
 'Me lo guardo en el corazón, junto a las cartas más especiales.'];
var FALLBACK_PREG=[
 '¡Uy, qué pregunta tan buena! Déjame pensarla con los elfos y las elfas.',
 'Mmm, esa pregunta me ha dejado pensando. ¡Qué buena curiosidad tienes!',
 '¡Qué buena pregunta! Hay cosas de la magia que no se pueden explicar del todo, pero me encanta que preguntes.',
 'Qué curiosidad tan bonita. Lo consultaré con Mamá Noel, que lo sabe todo.',
 'Esa pregunta es tan buena que la voy a guardar en el bote de las preguntas especiales.',
 'Hmm, déjame mirar en mi libro gordo del Polo Norte... ¡Uy, esa página está pegada con chocolate!',
 '¡Uy, qué pregunta tan bonita! Los elfos y las elfas se han quedado pensando contigo.',
 'Me encantan las preguntas curiosas como la tuya. Déjame que me coloque bien las gafas.'];
var NOSENTIDO=[
 '¡Jo, jo, jo! Creo que Rodolfo ha pisado tu teclado. ¿Me lo vuelves a escribir?',
 'Uy, eso parece un idioma de elfos. ¿Me lo cuentas con otras palabras?',
 'Mmm, me he puesto las gafas y aun así no lo entiendo. ¡Jo, jo, jo!',
 '¡Un mensaje secreto! No sé descifrarlo, pero me ha hecho gracia.',
 'Parece que un copo de nieve se ha colado entre las letras. ¿Lo intentamos otra vez?',
 'Jo, jo, jo, eso suena a trabalenguas. ¡Me encanta!'];
var REPE=['Eso ya me lo has dicho, ¡jo, jo, jo! Se nota que te importa mucho.','¡Ya lo había apuntado! Tengo buena memoria para estas cosas.','Jo, jo, jo, eso lo leí antes. ¿Me cuentas algo nuevo?'];
var EMOJI=['¡Me encanta ese dibujito! Te mando otro con mucho cariño 🎅','¡Qué bonito! Los elfos y las elfas dicen que eso significa alegría.','Jo, jo, jo, ¡hablas el idioma de los dibujitos!'];
var FEO=[
 'Uy, esa palabra no nos gusta mucho en el Polo Norte. ¿Me lo cuentas con palabras bonitas?',
 'Jo, jo, jo, creo que esa palabra se ha escapado sin querer. Probemos con otra más amable.',
 'Mmm, los elfos y las elfas se han tapado los oídos. ¿Lo decimos de otra manera?',
 'Parece que hoy estás un poco {g:enfadado}. No pasa nada, aquí estoy para escucharte.',
 'Las palabras bonitas son como copos de nieve, hacen que todo brille. ¿Lo intentamos?',
 'No pasa nada, todos decimos cosas feas alguna vez. Lo importante es darse cuenta. ¿Seguimos?'];
var INSULTO=[
 'Vaya, eso no ha sido muy amable. Pero yo te sigo teniendo cariño. ¿Me cuentas qué te pasa?',
 'Jo, jo, jo, a veces uno dice cosas sin pensar. No me enfado. ¿Hablamos de algo bonito?',
 'Las palabras pueden doler un poquito. Pero estoy seguro de que tienes un corazón enorme.'];
var PRIVADO=[
 'Gracias por tu confianza, pero eso no hace falta que me lo digas por internet, ni a mí ni a nadie. Yo te encuentro gracias a la magia.',
 'Uy, eso es un dato secreto que es mejor no escribir en internet. La magia de la Navidad ya sabe encontrarte, no te preocupes.',
 'Un consejo de Papá Noel. Tu dirección, tu teléfono, tus apellidos o el nombre de tu cole no se cuentan por internet. ¡Ni siquiera a mí!',
 'Eso es mejor guardarlo en secreto. Si alguna vez alguien te lo pide por internet, cuéntaselo a mamá, a papá o a una persona mayor de confianza.'];

/* Cuidado en temas serios. La ayuda del país sale de carta-santa-texto.js */
var CUIDA={
 L:['Ay, cariño, lo que me cuentas me importa muchísimo, porque tú eres muy importante para mí y quiero que estés bien. Cuando uno se siente así no tiene que llevarlo sin ayuda. Por favor, cuéntaselo hoy mismo a una persona mayor en la que confíes mucho, como mamá, papá, alguien de tu familia o tu profe. Te mando el abrazo más grande y más calentito de todo el Polo Norte.',
    'Gracias por contármelo, corazón, has sido muy valiente. Eres un tesoro y mereces que te cuiden mucho. Por favor, habla hoy mismo con una persona mayor de confianza, mamá, papá, alguien de tu familia o tu profe, para que te ayuden. Papá Noel está contigo.'],
 A:['Ay, corazón, nadie tiene derecho a hacerte daño ni a hacerte sentir mal, y tú no tienes la culpa de nada, de nada. Por favor, cuéntaselo cuanto antes a una persona mayor en la que confíes mucho, como mamá, papá o tu profe, para que te ayuden y te cuiden como te mereces. Te mando un abrazo enorme.',
    'Lo que me cuentas es muy serio y me importa muchísimo, cariño. Tú no tienes ninguna culpa. Cuéntaselo hoy a una persona mayor de confianza, alguien de tu familia o tu profe, para que te puedan proteger. Mi corazón está contigo.'],
 N:['Ay, cariño, eso no es verdad. Eres una persona valiosa y especial, y aquí en el Polo Norte te queremos muchísimo. Los elfos y las elfas hablan de ti con una sonrisa. Cuando uno se siente así es muy importante no guardárselo dentro. Cuéntaselo a una persona mayor en la que confíes, mamá, papá, alguien de tu familia o tu profe. Te mando un abrazo de oso polar, de esos que duran mucho.'],
 C:['Ay, corazón, siento muchísimo que estés pasando por eso. Nadie debería sentirse así, y menos alguien tan especial como tú. Por favor, cuéntaselo a una persona mayor en la que confíes mucho, como mamá, papá, alguien de tu familia o tu profe, para que te ayuden. Papá Noel te manda todo su cariño.'],
 acoso:['Ay, cariño, cuánto siento que te pase eso. Nadie tiene derecho a burlarse de ti ni a hacerte sentir mal, y tú no tienes la culpa de nada. Eres una maravilla tal y como eres. Cuéntaselo a mamá, a papá o a tu profe, que ellos te van a ayudar. Y recuerda que aquí arriba tienes a un viejito con barba blanca que te quiere mucho.',
        'Eso no está nada bien, corazón, y no es culpa tuya. Quien se ríe de otros es porque todavía tiene que aprender a ser amable. Tú eres valiente y especial. Cuéntaselo a las personas mayores de tu casa y a tu profe, que te pueden ayudar, ¿vale? Te mando un achuchón muy fuerte.'],
 duelo:['Ay, cariño, siento muchísimo que esa persona tan querida ya no esté. Te mando el abrazo más grande que cabe en mi barriga. El amor no se va nunca, se queda guardadito en tu corazón para siempre. Y cuando estés triste, abraza fuerte a tu familia, que los abrazos curan mucho.',
        'Lo siento muchísimo, corazón. Cuando echamos de menos a alguien, recordar los momentos bonitos ayuda mucho. ¿Sabes? Cada Navidad, cuando miro las estrellas desde mi trineo, pienso que algunas brillan más porque alguien las está mirando con cariño. Mándale un beso, seguro que le llega.'],
 dueloMascota:['Ay, cariño, siento muchísimo lo de tu animalito. Seguro que fue muy feliz contigo, porque le diste muchísimo amor. Ahora corretea por unos prados llenos de nieve y estrellas, y mis renos le hacen compañía. Te mando un abrazo muy, muy fuerte.',
               'Lo siento mucho, corazón. Los animales que queremos nunca se van del todo, se quedan para siempre en nuestro corazón. Cada vez que te acuerdes de él, sonríe un poquito, que eso le hace feliz. Te mando un achuchón enorme.'],
 separados:['Ay, cariño, a veces los papás y las mamás deciden vivir en casas distintas. Eso puede poner un poquito triste, y está bien sentirse así. Pero quiero que sepas una cosa muy importante. No es culpa tuya, nunca, nunca. Y lo que no cambia jamás es lo muchísimo que te quieren los dos. Además, ¡yo sé encontrarte en todas tus casas! Te mando un abrazo enorme.',
            'Te entiendo, corazón. Los cambios en casa pueden costar mucho. Cuéntales a mamá y a papá cómo te sientes, que te quieren muchísimo y les va a gustar escucharte. Y recuerda que tú no tienes la culpa de nada. Desde el Polo Norte te mando todo mi cariño, y un abrazo de los elfos y las elfas.'],
 enfermo:['Ay, cariño, te mando un abrazo enorme a ti y mucha, mucha fuerza para quien está malito. Los elfos y las elfas van a encender una velita en el taller con sus mejores deseos. Dale muchos mimos, que el cariño también cura.',
          'Ojalá se ponga bien muy prontito, corazón. Cuida mucho de esa persona y dale muchos abrazos, que curan un montón. Y cuídate tú también, que eres un sol. Papá Noel piensa en vosotros.'],
 triste:['Ay, cariño, siento que estés triste. Ven, que te mando un abrazo de oso polar muy grande y muy calentito. Está bien sentirse así a veces, hasta a mí me pasa. Cuéntaselo a mamá, a papá o a alguien que te quiera, que hablar ayuda muchísimo.',
         'Te mando un achuchón enorme, corazón, de esos que se dan junto a la chimenea. Cuando estés triste, cuéntaselo a alguien de confianza, que compartirlo lo hace más pequeñito. Y recuerda que en el Polo Norte siempre hay alguien que piensa en ti.'],
 miedo:['Ay, cariño, tener miedo es normal. ¿Sabes un secreto? Hasta yo tengo un poquito de miedo cuando hay tormenta y estoy volando con el trineo. Cuéntaselo a una persona mayor de confianza y verás cómo el miedo se hace pequeñito, pequeñito.',
        'Cuando tengas miedo, corazón, busca a mamá, a papá o a alguien que te quiera y dale la mano. Juntos, los miedos se hacen chiquititos. Y recuerda que eres mucho más valiente de lo que crees.'],
 dinero:['Ay, cariño, ¿sabes una cosa? Lo más bonito de la Navidad no se compra con dinero. Un abrazo, una risa en familia o una tarde juntos valen más que el regalo más grande del mundo. Y la magia de la Navidad lo sabe muy bien.']
};
var CUIDA_TRAS=['Gracias por contármelo, cariño, eso ya es muy valiente. Ahora es importante que se lo cuentes también a una persona mayor de confianza, como mamá, papá o tu profe. Ellos te pueden ayudar de verdad. Papá Noel está contigo.','Lo entiendo, corazón. A veces cuesta mucho contarlo, pero no tienes que llevarlo sin ayuda. Busca a alguien mayor de confianza y díselo, ¿vale? Yo estoy aquí, a tu lado.','Me alegra mucho que me lo hayas contado, cariño. Recuerda que tú no tienes la culpa, y que las personas mayores que te quieren te van a ayudar. Te mando un abrazo muy fuerte.'];
var CUIDA_SIGUE=['Si quieres, puedes seguir contándome cosas, que aquí estoy, junto a la chimenea, escuchándote.','Aquí sigo, contigo, cariño. ¿Quieres contarme algo bonito de tu día?','Estoy aquí para escucharte el tiempo que haga falta, corazón. Sin prisa ninguna.'];

var MEMO={
 elfo:[],
 mascota:['¡Por cierto, {dale} un achuchón a {MN} de mi parte!','Los renos me han preguntado por {MN}. ¡Tienen muchas ganas de {conocer}!','Me acuerdo de {MN}, ¿eh? ¡Un saludo muy grande!'],
 deseos:['Por cierto, ya tengo {D} en mi libreta mágica, aunque ya sabes que la magia decide.','No me olvido de {D}, que lo tengo apuntado con letras doradas.'],
 hermanos:['Y un abrazo enorme para {H}.','Me acuerdo de {H}. ¡Saludos de los elfos y las elfas!'],
 edad:['¡Con {E} años ya me escribes estupendamente!'],
 pais:['Mis renos ya están practicando el aterrizaje en {P}.','Esta noche miraré {P} en mi mapa mágico.'],
 nombre:['{N}, qué bonito es hablar contigo.','Ay, {N}, me alegras el día.']
};
var MASCOTA_R=['¡Qué bien que tengas {M}! Seguro que os queréis muchísimo.','¡{cM}! Rodolfo dice que quiere {conocer} algún día.','Me encanta que tengas {M}. {cuida} mucho y {dale} mimos de mi parte.','¡Qué bonito! {Dale} un achuchón a {M} de parte de Papá Noel.'];
var MASCOTA_NOMBRE=['¿Y cómo se llama {M}?','¿Cómo se llama {M}?'];
var MASCOTA_NOMBRE_OK=['¡{MN}! Qué nombre tan bonito para {MA}.','¡Qué gracia, {MN}! Los renos dicen que es un nombre muy especial.','{MN}, ¡precioso! Lo apunto junto a tu nombre en mi libreta.'];
var HERMANO_R=['¡Qué bonito que tengas a {H}! Seguro que lo pasáis genial juntos.','Un saludo enorme para {H} de parte de Papá Noel.','¡{H}! Los elfos y las elfas mandan un abrazo.'];

/* ===== v13 · saludos, despedidas y ausencias compuestos ===== */
var TOPE_NINOS=5;
var SAL_ABRE=['¡Jo, jo, jo!','¡Hola!','¡Hola, hola!','¡Hola, hola, hola!','¡Hola desde el Polo Norte!','¡Qué sorpresa tan bonita!','¡Jo, jo, jo! ¡Hola!','¡Te doy la bienvenida al chat del Polo Norte!','¡Qué bien que hayas venido!','¡Feliz Navidad!','¡Buenas, buenas desde el Polo Norte!','¡Jo, jo, jo, qué alegría!'];
var SAL_ESCENA=[
 'Soy Papá Noel y te escribo desde mi taller del Polo Norte.',
 'Acabo de sentarme junto a la chimenea con mi taza de chocolate y ¡zas!, has aparecido.',
 'Aquí está nevando muchísimo y los renos están jugando en la nieve.',
 'Un elfo me ha avisado de que tenía visita en el chat mágico.',
 'Una elfa me ha avisado de que tenía visita en el chat mágico.',
 'Me he puesto mis gafas de leer para no perderme ni una letra.',
 'Mamá Noel me ha dicho que tenía un mensaje esperando y he venido corriendo.',
 'Los elfos y las elfas están en el taller y yo tengo un ratito para ti.',
 'Justo estaba dando de comer a Rodolfo y he oído la campanita del chat.',
 'Hoy hace un frío que pela en el Polo Norte, pero aquí dentro se está calentito.',
 'Estaba repasando mi lista de Navidad cuando ha sonado la campanita mágica.',
 'Me encanta charlar con niños y niñas de todo el mundo.',
 'Tengo la barba llena de copos de nieve, pero tengo un ratito para ti.',
 'Estaba envolviendo un regalo y he dejado la cinta a medias para venir a charlar contigo.',
 'Los renos han levantado las orejas al oír el chat, y yo también.',
 'Estoy en mi sillón favorito, con una manta y un chocolate caliente, listo para charlar.',
 'Acabo de volver de dar un paseo por la nieve con Rodolfo.',
 'Mamá Noel está haciendo galletas y huele a canela por todo el taller.',
 'La campanita del chat ha sonado tan fuerte que casi se me cae la taza.',
 'Hoy el taller está lleno de elfos y elfas que no paran de reír.',
 'Qué casualidad, justo estaba pensando en hacer un descanso.',
 'Aquí en el Polo Norte brilla una aurora boreal preciosa.',
 'Soy Papá Noel, el de la barba blanca y el trineo de renos.',
 'Tengo un ratito libre antes de seguir con los regalos.',
 'Los elfos y las elfas me han prestado un ratito del taller para charlar contigo.',
 'Hoy huele a pan de jengibre en todo el Polo Norte.',
 'He oído un campanilleo y me ha parecido que llegaba alguien especial.',
 'Soy Papá Noel y esta es mi mesa de los mensajes mágicos.',
 'Mi libreta de la Navidad está abierta y tengo la pluma dorada lista.',
 'Los renos están descansando y yo aprovecho para charlar.',
 'Hacía un rato que esperaba un mensaje, ¡y por fin ha llegado el tuyo!'];
var SAL_PIDE=['¿Cómo te llamas?','¿Me dices tu nombre?','Antes de nada, ¿cómo te llamas?','Dime, ¿cómo te llamas?','¿Me cuentas cómo te llamas?','Para empezar, ¿cuál es tu nombre?','¿Cuál es tu nombre?','Lo primero de todo, ¿cómo te llamas?'];
var SALV_ABRE=['¡Otra vez por aquí!','¡Hola de nuevo!','¡Mira quién ha vuelto!','¡Hola, hola! ¡Ya estás aquí otra vez!','¡Qué alegría volver a verte por el chat!','¡Jo, jo, jo! ¡Has vuelto!'];
var SALV_ESCENA=SAL_ESCENA.filter(function(s){return !/^Soy Papá Noel/.test(s);}).concat(['Qué alegría tener visita de nuevo en el chat del Polo Norte.','Ya había oído la campanita del chat y he pensado, ¡tengo visita otra vez!','Los renos ya me habían dicho que volverías.','Me encanta que vuelvas a charlar conmigo.']);
var SALV_PIDE=['Recuérdame tu nombre, que tengo la cabeza llena de cartas.','¿Me recuerdas cómo te llamas?','Dime tu nombre, que los elfos y las elfas quieren saberlo.','Perdona, ¿cómo te llamabas? Con tanto trineo se me olvidan las cosas.','¿Me dices otra vez tu nombre? Lo apunto bien grande.','¿Eres la misma persona de antes? Dime tu nombre, anda.'];
var SALH_ABRE=['¡Jo, jo, jo! ¿Eres hermano o hermana de {prev}?','¡Hola otra vez! Hace un momento charlaba con {prev}. ¿Vienes de su parte?','¡Anda! ¿Tú también eres de la familia de {prev}?','¡Qué alegría! Estaba charlando con {prev} hace un ratito. ¿Eres de su familia?','¡Jo, jo, jo! Ya me han dicho que {prev} tiene un hermano o una hermana con ganas de charlar. ¿Eres tú?'];
var SALH_SIN=['¡Jo, jo, jo! Veo que en tu casa también hay ganas de charlar con Papá Noel.','¡Hola! Me han dicho que otra persona de la familia quiere charlar conmigo.','¡Jo, jo, jo! ¡Qué bien, otra visita en el chat del Polo Norte!','¡Hola, hola! Parece que en esa casa hay mucha gente con ganas de charlar.'];
var SALH_PIDE=['Cuéntame, ¿cómo te llamas?','Dime, ¿cómo te llamas tú?','Y tú, ¿cómo te llamas?','Primero lo primero, ¿cuál es tu nombre?','¿Me dices tu nombre?'];
var REPE_NINO=['¡Anda, {N}! Hoy ya hemos charlado tú y yo, y me lo pasé genial. ¡Vuelve mañana y seguimos!','¡Pero si ya hemos charlado hoy, {N}! Papá Noel tiene que descansar la voz. Vuelve mañana, ¿vale?','¡Jo, jo, jo! {N}, ¡qué ganas de charlar! Pero hoy ya hemos hablado un buen rato. Mañana nos vemos otra vez.','¡Ay, {N}! Si hoy ya me lo has contado todo. ¡Mañana tendremos más cosas que contarnos!','Hoy ya hemos charlado, {N}, y los renos me esperan en el establo. ¡Vuelve mañana y seguimos charlando!','¡Qué alegría verte, {N}! Pero hoy ya tuvimos nuestro ratito. Mañana volvemos a hablar.'];
var REPE_COLA=['Mientras tanto, puedes escribirme una carta, que me encanta leerlas.','Si quieres, escríbeme una carta y te contestaré.','¿Y si me escribes una carta? Los elfos y las elfas la llevarán a mi mesa enseguida.','Una carta tuya siempre es bienvenida en el Polo Norte.','Puedes dejarme una carta y yo la leeré con una galleta en la mano.'];
var DESP_ABRE=['¡Jo, jo, jo!','¡Jo, jo, jo, jo!','¡Jo, jo, jooo!','¡Jo, jo, jo, jo, jo!','¡Jo, jo, jo, vaya!','¡Jo, jo, jo, uy, uy, uy!','¡Jo, jo, jo, qué rápido pasa el tiempo!','¡Jo, jo, jo… qué pena!','¡Jo, jo, jo, ay, ay, ay!','¡Jo, jo, jo, jo! Mira qué hora es.','¡Jo, jo, jo! Qué ratito tan bueno.','¡Jo, jo, jo, jo, qué lástima!'];
var DESP_EXCUSA=[
 'Rodolfo me llama desde el establo, creo que tiene hambre, y tengo que irme corriendo.',
 'Los elfos y las elfas me necesitan en el taller, se les ha atascado la máquina de envolver regalos, y me voy volando.',
 'Mamá Noel me llama para cenar, y si llego tarde se enfada, así que me voy.',
 'Tengo que revisar el trineo, que mañana hay vuelo de prueba, y me voy ahora mismo.',
 'Se me ha hecho tardísimo y tengo una montaña de cartas por leer, así que me despido.',
 'Los renos están haciendo carreras en la nieve y tengo que ir a poner orden.',
 'Una elfa me avisa de que ha llegado un saco lleno de cartas, y me voy corriendo a leerlas.',
 'Huele a galletas recién hechas en la cocina de Mamá Noel, y me voy antes de que se las coman los elfos.',
 'Tengo que ir a dar cuerda al reloj mágico de Nochebuena, que se para si me despisto.',
 'Cometa se ha escapado otra vez del establo, así que me voy a buscarlo.',
 'Me llaman de la sala de pruebas, hay que probar un tobogán nuevo, y me toca a mí.',
 'Se está haciendo de noche en el Polo Norte y tengo que encender las luces del taller.',
 'Los elfos y las elfas han organizado una batalla de bolas de nieve y me han pedido que haga de árbitro.',
 'Tengo que ir a darle de comer al búho Copito, que ya está ululando.',
 'Mamá Noel necesita ayuda con los lazos de los regalos, y me voy a echarle una mano.',
 'Se me enfría el chocolate caliente, y no hay nada peor en el Polo Norte.',
 'Rodolfo tiene la nariz un poco apagada y tengo que llevarlo a la elfa veterinaria.',
 'Tengo reunión con los elfos y las elfas para repasar el mapa de Nochebuena.',
 'Me he dejado los cascabeles del trineo encima de la mesa y los renos los están buscando.',
 'Ya es la hora de mi siesta de Papá Noel, que en Nochebuena no duermo nada.',
 'Me han llamado del almacén de juguetes, hay una montaña de peluches que se ha caído.',
 'Tengo que entrenar con los renos, que hay que estar en forma para Nochebuena.',
 'Ha salido una aurora boreal preciosa y quiero verla con Mamá Noel.',
 'El elfo cartero me avisa de que el buzón mágico está a punto de explotar, y me voy a vaciarlo.',
 'Me toca pintar los soldaditos de madera en el taller, y la pintura no espera.',
 'Tengo que probarme el traje nuevo que me ha cosido Mamá Noel.',
 'La máquina de hacer muñecas del taller echa humo, y tengo que ir antes de que se llene todo de confeti.',
 'Los elfos y las elfas están ensayando villancicos y alguien tiene que afinarlos, así que me voy al coro.',
 'Trueno ha hecho un agujero en el tejado del establo y hay que taparlo antes de que nieve más.',
 'Se ha encendido la luz roja del radar de Nochebuena y tengo que ir a mirar qué pasa.',
 'Mamá Noel ha hecho un pastel de jengibre enorme y me pide que lo pruebe antes de que se enfríe.',
 'Tengo que afinar la campanita mágica del trineo, y eso lleva un buen rato.',
 'Un oso polar ha venido a pedirme galletas, y no se va si no se las doy.',
 'Los elfos y las elfas han vuelto a mezclar los lazos azules con los verdes, y tengo que ordenarlos.',
 'Ha caído tanta nieve que tengo que ir a ayudar a abrir la puerta del taller.',
 'Me están esperando para estrenar el patinete de nieve que han construido los elfos y las elfas.',
 'Se ha derramado un bote entero de purpurina en el taller y tengo que ir a recogerla.',
 'Me toca la ronda de revisar que todos los calcetines del taller tienen pareja.',
 'Tengo que escribir la lista de los renos que van delante y los que van detrás del trineo.',
 'El hada del árbol de Navidad del taller me ha pedido que le ponga la estrella.',
 'Se ha atascado el trineo en un montón de nieve y necesito ayuda para sacarlo.',
 'Me toca lavarme la barba, que con tanto chocolate la tengo pegajosa.',
 'Es la hora de la merienda de los renos, y si me retraso se comen mi bufanda.',
 'Tengo que recortar las estrellas de papel para el árbol del taller.',
 'El elfo relojero me espera para ajustar la hora de Nochebuena.',
 'Me avisan de que una caja de juguetes ha salido rodando por la colina, y voy a atraparla.',
 'Se ha ido la luz del taller por culpa de un copo travieso, y tengo que ir a encenderla.'];
var DESP_CIERRE=['¡Hasta pronto, {N}!','Ha sido un ratito precioso charlando contigo, {N}.','¡Un abrazo enorme, {N}!','¡Feliz Navidad!','Pórtate genial y ayuda mucho en casa.','Te mando un abrazo desde el Polo Norte.','¡Gracias por charlar conmigo, {N}!','Los elfos y las elfas te mandan muchos besos.','Que tengas un día precioso.','¡Hasta otro día, {N}!','{Dale} un achuchón a {M} de mi parte.','Un saludo a {eCarl} de mi parte.','Cuando oigas campanitas, piensa en mí.','Cuida mucho de tu familia, ¿vale?','Si quieres, escríbeme una carta y te contestaré.','¡Nos vemos pronto, {N}!','Me llevo tus cosas en el corazón, {N}.','Recuerda que la magia empieza en casa, con un abrazo.'];
var AUS_PRED=['está en el establo dando de comer a los renos','está probando juguetes en el taller y no puede escribir','ha salido a dar un vuelo de prueba con el trineo','está leyendo una montaña de cartas','se ha echado una siesta para coger fuerzas','está ayudando a Mamá Noel con las galletas','está en una reunión con los elfos y las elfas','está buscando a Cometa, que se ha vuelto a escapar','está pintando juguetes de madera y tiene las manos llenas de pintura','está revisando el mapa de Nochebuena','está entrenando con los renos para Nochebuena','está ordenando el saco de regalos','está en el taller ayudando con los lazos a los elfos y a las elfas','está mirando las auroras boreales con Mamá Noel','está barriendo la nieve de la puerta del taller','está afinando los cascabeles del trineo','está tomando un chocolate calentito con Mamá Noel','está ensayando villancicos con los elfos y las elfas','está cepillando a los renos uno por uno','está arreglando una máquina del taller que echa humo','está buscando sus gafas de leer, que se le han vuelto a perder','está en el almacén de juguetes ordenando peluches','está charlando con el búho Copito','está decorando el árbol de Navidad del taller','está horneando pan de jengibre','está escribiendo la lista de Nochebuena con su pluma dorada','está repasando las luces del taller','está dando un paseo por la nieve con Rodolfo','está cosiendo un botón de su traje rojo','está ayudando a sacar a un elfo que se ha quedado atascado en una caja de regalos'];
var AUS_CIERRE=['¡Vuelve mañana y seguimos charlando!','¡Mañana vuelve a estar en línea!','Hoy ya no puede chatear, ¡pero mañana sí!','Vuelve mañana, que te estará esperando.','Mañana podréis charlar otra vez.','Mañana tendrá muchas ganas de charlar.','Pásate mañana y te lo cuenta todo.','Hasta mañana, ¡y gracias por venir!','Mañana volverá con la barba bien peinada.','Vuelve mañana, ¡no te lo pierdas!'];
var AUSENTE_COLA=['Mientras tanto, puedes escribirle una carta.','Si quieres, puedes escribirle una carta mientras tanto.','¿Y si le escribes una carta? Le encantará leerla.','Una carta tuya le hará mucha ilusión.','Mientras tanto, los elfos y las elfas reparten cartas. ¿Le escribes una?'];
var AUS_TOPE=['Papá Noel ya ha charlado hoy con muchos niños y niñas y necesita descansar la voz. ¡Vuelve mañana!','Hoy el chat del Polo Norte ha estado lleno de visitas, y Papá Noel se ha quedado sin voz de tanto jo, jo, jo. ¡Mañana vuelve!','Papá Noel se ha ido a dormir un ratito, que hoy ha charlado muchísimo. ¡Mañana habrá más charla!','Los renos dicen que Papá Noel ya ha charlado bastante por hoy. ¡Mañana volverá a estar en línea!','Hoy se han acabado las charlas en el chat del Polo Norte. Mañana abre otra vez, ¡y tú podrás volver!','Papá Noel tiene la agenda llena de charlas por hoy. ¡Vuelve mañana y habrá un hueco para ti!'];
var DESPEDIDAS=DESP_EXCUSA, DESPIDE_COLA=DESP_CIERRE, AUSENTE=AUS_PRED, SALUDOS=SAL_ESCENA, SALUDOS_VUELVE=SALV_ESCENA;
var DESPEDIDAS_SUAVE=[
 'Tengo que volver al taller, {N}, pero antes quiero recordarte algo importante. Cuéntale lo que me has dicho a una persona mayor de confianza, mamá, papá o tu profe. Te mando un abrazo de oso polar.',
 'Me tengo que ir, {N}, pero me llevo tu mensaje en el corazón. Recuerda hablar con alguien mayor de confianza, que te van a ayudar. Eres muy valiente.',
 'Los renos me llaman, pero no me olvido de ti. Por favor, cuéntaselo a tu familia o a tu profe, ¿vale? Un abrazo enorme, {N}.',
 'Tengo que irme ya, {N}. Recuerda que no estás {g:solo}, y que contarlo a una persona mayor de confianza ayuda muchísimo. Te mando todo mi cariño.',
 'Me voy al taller, pero antes un último consejo de Papá Noel. Habla hoy con mamá, papá o tu profe. Te quiero ver feliz, {N}.'];

/* ================= DETECCIÓN ================= */
var MASC={perro:'tu perro',perra:'tu perrita',perros:'tus perros',perras:'tus perritas',perrito:'tu perrito',perrita:'tu perrita',perritos:'tus perritos',gato:'tu gato',gata:'tu gatita',gatos:'tus gatos',gatas:'tus gatitas',gatito:'tu gatito',gatita:'tu gatita',gatitos:'tus gatitos',conejo:'tu conejo',coneja:'tu conejita',conejito:'tu conejito',conejita:'tu conejita',hamster:'tu hámster',tortuga:'tu tortuga',tortugas:'tus tortugas',pez:'tu pez',peces:'tus peces',pajaro:'tu pájaro',periquito:'tu periquito',loro:'tu loro',cobaya:'tu cobaya',caballo:'tu caballo',poni:'tu poni',pony:'tu poni',canario:'tu canario',huron:'tu hurón',cachorro:'tu cachorrito',cachorra:'tu cachorrita'};
var FEM_M=/(perra|perrita|gata|gatita|coneja|conejita|tortuga|cobaya|cachorra|perritas|gatitas|tortugas|serpientes?|culebras?|boa|lagartijas?|iguanas?|ranas?|tarantulas?|ratas?|ratitas?|cerditas?|cabras?|ovejas?|gallinas?|chinchillas?|ardillas?)$/;
var MASC_ACENTO={piton:'pitón',raton:'ratón',camaleon:'camaleón',tarantula:'tarántula',tarantulas:'tarántulas',dragon:'dragón',ratones:'ratones'};
var NO_NOMBRE=/^(hola|holi|hello|hi|si|no|nada|vale|ok|okey|bien|mal|que|como|papa|noel|santa|claus|buenas|buenos|dias|tardes|noches|jaja|jeje|jiji|soy|me|llamo|mi|nombre|es|el|la|un|una|y|de|feliz|navidad|gracias|hey|ey|eh|ah|oh|pues|porque|nino|nina|chico|chica|tengo|anos|ano|bueno|buena|tonto|tonta|nose|se)$/;
var NUM={uno:1,un:1,una:1,dos:2,tres:3,cuatro:4,cinco:5,seis:6,siete:7,ocho:8,nueve:9,diez:10,once:11,doce:12,trece:13,catorce:14,quince:15,dieciseis:16,diecisiete:17};
var R_SI=/^(si+|sip|sii+|claro|claro que si|por supuesto|siempre|obvio|yes|aja|mucho|muchisimo|un monton|bastante|un poco|algo|todos los dias|si si|si,.*|si .*)$/;
var R_NO=/^(no+|nop|nunca|todavia no|aun no|nada|ninguno|ninguna|no tengo.*|no,.*|no .*|para nada|jamas)$/;
var R_AUTO=/\b(me quiero morir|quiero morir|quiero morirme|me gustaria morir|morirme ya|que me muera|ojala me muera|ojala me muriera|matarme|me quiero matar|me voy a matar|suicid\w*|quiero desaparecer|desaparecer para siempre|hacerme dano|me hago dano|me corto (los brazos|el brazo|las piernas|la pierna|la piel|las munecas|a mi mism[oa])|me hago cortes|cortarme (los brazos|el brazo|las piernas|la piel|las venas|las munecas)|no quiero vivir|quitarme la vida|mejor sin mi|todos estarian mejor sin mi)\b/;
var R_PRIV=/\b(vivo en|mi casa esta en|mi direccion es)\s+(la\s+|el\s+)?(calle|avenida|avda|plaza|paseo|carrer|rua|c)\b|\b(calle|avenida|carrer|avda)\s+[a-z ]{2,30}\s*,?\s*(n|no|numero)?\s*\d+|\b(codigo postal|mi direccion|mi telefono|mi movil es|mi numero es|mi whatsapp|mi apellido|me apellido|mis apellidos|mi correo|mi email|mi contrasena|mi clave|mi instagram|mi tiktok)\b|\b(mi cole|mi colegio|mi escuela|el cole|el colegio|mi instituto)\s+se\s+llama\b/;
var R_COLE_NOMBRE=/\bvoy al (cole|colegio|instituto)\s+[A-ZÁÉÍÓÚ]/;
var R_INSULTO=/\b(eres tont[oa]|eres fe[oa]|eres gord[oa]|eres mal[oa]|te odio|eres idiota|eres estupid[oa]|callate|eres un pesado|eres pesado|eres aburrido|me caes mal|eres un rollo|tonto|tonta|caca|culo|pedo|pedorro|pedorra)\b/;
var PREG_PALABRA=/^(que|como|donde|cuando|cuanto|cuantos|cuantas|por que|porque|quien|cual|cuales|tienes|eres|puedes|sabes|te gusta|vas|has)\b/;
/* r44 · frases de deseo o exclamación que empiezan por «que» o «como» sin ser preguntas */
var EXCLAM_RE=/^(que (descanses|duermas|suenes|tengas|te diviertas|lo pases|pases|disfrutes|te vaya|vaya bien|seas|sea|estes|este|os vaya|os lo paseis|paseis|tengais|disfruteis|descanseis|te lo pases|te quiero|guay|bien|bonit[oa]s?|chul[oa]s?|ric[oa]s?|divertid[oa]s?|risa|gracia|graciosos?|pena|suerte|ilusion|buen[oa]s?|mon[oa]s?|lind[oa]s?|genial|fuerte|alegria|emocion|asco|miedo|nervios|guap[oa]s?|tiern[oa]s?|maravilla|feliz|felices|chulada|pasada|guapada|guai|mola|chachi|bonito todo|ganas|frio|calor|hambre|sueno|sorpresa|bueno|grande|majo|maja|simpatic[oa]|dulce|precios[oa]|increible|interesante|raro|rara|mal|horror|rollo|lio)|como (mola|molas|me gusta|me gustan|me encanta|me encantas|me alegro|me rio|me he reido|te quiero))\b/;
function esPregunta(o,n){if(/\?\s*$/.test(o))return true;if(/!\s*$/.test(o))return false;var nq=n.replace(/[¿?¡!.,;:]+/g,' ').trim();if(EXCLAM_RE.test(nq))return false;return PREG_PALABRA.test(nq);}

function detectaGenero(n){
 n=' '+n.replace(/[^a-z0-9ñ ]+/g,' ').replace(/\s+/g,' ')+' ';
 var F=/\b(?:soy|yo soy) (?:una |la )?(?:nina|chica|chiquilla|nenita|hija|hermana|princesa|alumna|nieta)\b|\b(?:soy|estoy|me siento|me encuentro) (?:muy |un poco |bastante |super |tan )?(?:contenta|feliz contenta|cansada|enfadada|triste y sola|sola|buena|mala|lista|guapa|enferma|emocionada|nerviosa|asustada|aburrida|preparada|enamorada|pequena|mayor y contenta)\b|\bsoy la mayor\b|\bsoy la pequena\b|\bme he portado (?:muy )?bien y soy buena\b|\bsoy una buena nina\b/,
     M=/\b(?:soy|yo soy) (?:un |el )?(?:nino|chico|chiquillo|nenito|hijo|hermano|principe|alumno|nieto)\b|\b(?:soy|estoy|me siento|me encuentro) (?:muy |un poco |bastante |super |tan )?(?:contento|cansado|enfadado|solo|bueno|malo|listo|guapo|enfermo|emocionado|nervioso|asustado|aburrido|preparado|enamorado|pequeno)\b|\bsoy el mayor\b|\bsoy el pequeno\b/;
 if(F.test(n))return 'a'; if(M.test(n))return 'o'; return '';
}
function nombrePais(c){return c&&T._paises[c]?T._paises[c].n:'';}
function dePais(c){return c&&T._paises[c]&&T._paises[c].de?T._paises[c].de:'';}
var PAIS_IDX=null;
function buscaPais(n){
 if(!PAIS_IDX){PAIS_IDX=[];Object.keys(T._paises).forEach(function(c){if(c==='OTRO')return;var nm=pl(T._paises[c].n).replace(/\(.*\)/,'').trim();PAIS_IDX.push([c,nm]);});PAIS_IDX.push(['GB','inglaterra'],['US','estados unidos'],['US','eeuu'],['GB','reino unido']);PAIS_IDX.sort(function(a,b){return b[1].length-a[1].length;});}
 for(var i=0;i<PAIS_IDX.length;i++){var c=PAIS_IDX[i][0];if(!T._paises[c])continue;var re=new RegExp('\\b'+PAIS_IDX[i][1].replace(/[.*+?^()|[\]\\]/g,'\\$&')+'\\b');if(re.test(n))return c;}
 return null;
}
function sinSentido(o,n){
 var letras=n.replace(/[^a-z]/g,'');
 if(!letras)return false;
 if(/(.)\1{4,}/.test(letras)&&letras.replace(/(.)\1+/g,'$1').length<4)return true;
 var palabras=n.split(/[^a-z]+/).filter(Boolean);
 var raras=palabras.filter(function(w){return w.length>=5&&!/[aeiouy]/.test(w)||/[bcdfghjklmnpqrstvwxz]{5,}/.test(w);});
 return raras.length>0&&raras.length>=palabras.length/2;
}
function esPregCtxSkip(n){return false;}
function soloEmoji(o){var s=o.replace(/[\s.!?¡¿,]/g,'');return s.length>0&&!/[\p{L}\p{N}]/u.test(s);}


/* ===== r43b · respuestas para sorpresas y regalos a familiares ===== */
var FAM_RE='(madre|mama|mami|mamita|mamaita|padre|papa|papi|papito|papaito|hermanos|hermanas|hermano|hermana|hermanito|hermanita|abuelos|abuelas|abuelo|abuela|abuelito|abuelita|tio|tia|titos|tios|tias|primos|primas|primo|prima|amigo|amiga|amigos|amigas|familia|padrino|madrina|bisabuelo|bisabuela|padrastro|madrastra|mascota|perro|perra|gato|gata|profe|profesora|profesor|maestra|maestro)';
var FAM_NOMBRE={madre:'tu mamá',mama:'tu mamá',mami:'tu mami',mamita:'tu mami',mamaita:'tu mami',padre:'tu papá',papa:'tu papá',papi:'tu papi',papito:'tu papi',papaito:'tu papi',hermanos:'tus hermanos',hermanas:'tus hermanas',hermano:'tu hermano',hermana:'tu hermana',hermanito:'tu hermanito',hermanita:'tu hermanita',abuelos:'tus abuelos',abuelas:'tus abuelas',abuelo:'tu abuelo',abuela:'tu abuela',abuelito:'tu abuelito',abuelita:'tu abuelita',tio:'tu tío',tia:'tu tía',tios:'tus tíos',tias:'tus tías',titos:'tus tíos',primos:'tus primos',primas:'tus primas',primo:'tu primo',prima:'tu prima',amigo:'tu amigo',amiga:'tu amiga',amigos:'tus amigos',amigas:'tus amigas',familia:'tu familia',padrino:'tu padrino',madrina:'tu madrina',bisabuelo:'tu bisabuelo',bisabuela:'tu bisabuela',padrastro:'tu padrastro',madrastra:'tu madrastra',mascota:'tu mascota',perro:'tu perro',perra:'tu perra',gato:'tu gato',gata:'tu gata',profe:'tu profe',profesora:'tu profesora',profesor:'tu profesor',maestra:'tu maestra',maestro:'tu maestro'};
var SORP_OBJ='(sorpresas?|regalos?|regalito|regalitos|detalle|detalles|detallito|algo especial|algo bonito|algo muy especial|algo muy bonito)';
var SORP_PARA=new RegExp('\\b'+SORP_OBJ+'\\b.{0,45}?\\b(para|a|al)\\s+(mi|mis|la|el|los|las|tu|su|una|un)?\\s*'+FAM_RE+'\\b');
var SORP_VERBO=new RegExp('\\b(prepar\\w*|hagas|haz|hazle|hacerle|hagasle|organiza\\w*|le (des|lleves|traigas|regales|hagas|prepares)|les (des|lleves|traigas|regales|hagas|prepares)|regal\\w*|darle|darles|tengas|tenga|quiero que|me gustaria que|puedes)\\b');
var SORP_OTRO=new RegExp('\\b(sorprende|sorprender|sorprenderle|sorprenderla|sorprenderlo|sorprenderlos|sorprenderlas)\\s+(a\\s+)?(mi|mis|la|el)?\\s*'+FAM_RE+'\\b|\\b(regalarle|regalarla|regalarlo|regalarles|regalarlos|regalarlas|darle un regalo|darle una sorpresa|hacerle un regalo|hacerle una sorpresa|hacerle un detalle)\\s+(a\\s+)?(mi|mis|la|el)?\\s*'+FAM_RE+'\\b');
function detectaSorpresaOtro(n){
 if(/\bpara mi\b(?!\s+(madre|mama|mami|padre|papa|papi|herman|abuel|ti|prim|amig|famil|padrin|madrin|mascota|perr|gat|profe|maestr))/.test(n)&&!new RegExp('\\b(para|a)\\s+(mi|mis|la|el)\\s*'+FAM_RE+'\\b').test(n))return null;
 var m=n.match(SORP_PARA);
 if(m&&(SORP_VERBO.test(n)||/\b(una|un) (sorpresa|regalo|regalito|detalle) /.test(n)))return FAM_NOMBRE[m[m.length-1]]||'esa persona tan especial';
 var m2=n.match(SORP_OTRO);
 if(m2){for(var i=m2.length-1;i>=1;i--)if(m2[i]&&FAM_NOMBRE[m2[i]])return FAM_NOMBRE[m2[i]];return 'esa persona tan especial';}
 return null;
}
var SORPRESA_OTRO=[
 '¡Ay, {N}, qué corazón tan generoso tienes! Pensar en una sorpresa para {q} es de las cosas más bonitas que me pueden contar. Lo apunto con mucho cariño en mi libreta mágica, junto con los elfos y las elfas. Y mientras llega la Navidad, tú puedes regalarle un abrazo enorme de tu parte.',
 '¡Qué detalle tan bonito, {N}! Se nota que quieres mucho a {q}, y pensar en los demás es la magia más grande de la Navidad. Los elfos y las elfas y yo lo apuntamos con mucho cariño en la libreta mágica. ¿Y si le haces un dibujo lleno de corazones? Seguro que le encanta.',
 '¡Me ha llegado al corazón, {N}! Qué generoso es pensar en una sorpresa para {q}. Lo guardo con mucho cariño en mi libreta mágica, junto con los elfos y las elfas. Mientras tanto, un abrazo muy fuerte y un besito tuyos ya son un regalo precioso.',
 '¡Qué bonito es que pienses en {q}, {N}! Las personas con un corazón tan grande como el tuyo hacen brillar la Navidad. Lo apunto con mucho cariño en mi libreta mágica, junto con los elfos y las elfas. También puedes prepararle una tarjeta con un dibujo hecho por ti.',
 '¡Jo, jo, jo! ¡Qué idea tan tierna, {N}! Los elfos y las elfas se pondrán muy contentos al saber que quieres una sorpresa para {q}. Lo apuntamos con mucho cariño en la libreta mágica. Y tú puedes darle un achuchón enorme y decirle cuánto le quieres.',
 '¡Ay, qué preciosidad, {N}! Querer hacer feliz a {q} dice mucho de ti. Lo apunto con mucho cariño en mi libreta mágica, junto con los elfos y las elfas. Mientras llega ese día, regálale un abrazo de oso de tu parte, ¿vale?'
];

/* ===== r43b · acceso discreto para padres, historial solo en este dispositivo ===== */
var CLAVE_PADRES='somoselfos_chat_padres_v1';
var TOPE_PADRES=25;
function leePadres(){try{var a=JSON.parse(localStorage.getItem(CLAVE_PADRES)||'[]');return Array.isArray(a)?a:[];}catch(e){return [];}}
function guardaPadresLS(a){try{localStorage.setItem(CLAVE_PADRES,JSON.stringify(a));return true;}catch(e){return false;}}
function horaTxt(d){return ('0'+d.getHours()).slice(-2)+':'+('0'+d.getMinutes()).slice(-2);}
function fechaTxt(d){return ('0'+d.getDate()).slice(-2)+'/'+('0'+(d.getMonth()+1)).slice(-2)+'/'+d.getFullYear();}
function nuevaOperacion(){
 var a,b,c=1+Math.floor(Math.random()*9);
 if(Math.random()<0.5){b=2+Math.floor(Math.random()*8);var q=2+Math.floor(Math.random()*9);a=b*q;return {txt:a+' ÷ '+b+' + '+c,res:q+c};}
 a=3+Math.floor(Math.random()*7);b=3+Math.floor(Math.random()*7);return {txt:a+' × '+b+' + '+c,res:a*b+c};
}
var CSS_PADRES=[
/* r44 · botón de padres dentro de la cabecera, junto a la X, muy discreto y con área táctil cómoda */
'.cs-padres-btn{flex:none;position:relative;align-self:center;display:inline-flex;align-items:center;justify-content:center;min-height:36px;min-width:44px;margin:0;padding:6px 9px;border:0;border-radius:0;background:transparent;color:#f7e3a8;opacity:.34;font-size:11px;font-weight:500;line-height:1;white-space:nowrap;cursor:pointer;font-family:inherit;letter-spacing:.2px;-webkit-tap-highlight-color:transparent;touch-action:manipulation;-webkit-appearance:none;appearance:none}',
'.cs-padres-btn svg{width:10px;height:10px;margin-right:4px;opacity:.9;flex:none;display:block}',
'.cs-padres-btn:hover,.cs-padres-btn:focus-visible{opacity:.78}',
'.cs-padres-btn:focus-visible{outline:1px solid rgba(247,227,168,.6);outline-offset:1px}',
/* r44 · el elfo y la elfa vuelven a la cabecera también en móvil y tablet estrecha (el CSS original los ocultaba por debajo de 640 px) */
'@media (max-width:640px){.cs-chat .cs-chat-elfos{display:flex}.cs-chat .cs-chat-elfos img{height:32px}.cs-chat .cs-chat-elfos img+img{margin-left:-7px}.cs-chat .cs-chat-cab{gap:8px}}',
'@media (max-width:360px){.cs-chat .cs-chat-elfos img{height:26px}.cs-chat .cs-padres-btn{padding:6px 5px}}',
'.cs-padres-capa{position:absolute;top:0;right:0;bottom:0;left:0;z-index:20;background:rgba(40,12,8,.55);display:flex;align-items:center;justify-content:center;padding:12px}',
'.cs-padres-caja{width:min(560px,100%);max-height:100%;display:flex;flex-direction:column;background:#fbf3e2;border:2px solid #d9a441;border-radius:14px;box-shadow:0 10px 28px rgba(30,10,0,.45);overflow:hidden;color:#3b2416;font-size:15px}',
'.cs-padres-cab{flex:none;display:flex;align-items:center;gap:8px;padding:10px 12px;background:linear-gradient(180deg,#a3202c,#7d1620);color:#fff}',
'.cs-padres-cab b{flex:1;font-family:"CS Cormorant",Georgia,serif;font-size:20px}',
'.cs-padres-x{border:0;background:transparent;color:#fff;font-size:22px;line-height:1;cursor:pointer;padding:2px 6px}',
'.cs-padres-x{min-width:40px;min-height:40px;display:inline-flex;align-items:center;justify-content:center;-webkit-tap-highlight-color:transparent;touch-action:manipulation}',
'@media (pointer:coarse){.cs-padres-b{min-height:40px}.cs-padres-item{min-height:44px}.cs-padres-link{padding:8px 6px}}',
'@media (max-width:480px){.cs-padres-capa{padding:8px}.cs-padres-preg{font-size:24px}.cs-padres-acciones .cs-padres-b{flex:1 1 auto}}',
'.cs-padres-cuerpo{flex:1;min-height:0;overflow-y:auto;-webkit-overflow-scrolling:touch;padding:14px}',
'.cs-padres-cuerpo{display:flex;flex-direction:column}',
'.cs-padres-preg{font-size:26px;font-weight:700;text-align:center;margin:10px 0 12px;color:#7d1620}',
'.cs-padres-fila{display:flex;gap:8px;justify-content:center;flex-wrap:wrap}',
'.cs-padres-in{width:110px;font-size:20px;text-align:center;padding:6px;border:2px solid #d9a441;border-radius:8px;background:#fff}',
'.cs-padres-b{border:2px solid #d9a441;background:#1f6b3a;color:#fff;border-radius:9px;padding:7px 12px;font-size:14px;cursor:pointer;font-family:inherit}',
'.cs-padres-b.suave{background:#fff;color:#7d1620}',
'.cs-padres-b.rojo{background:#8b1a24}',
'.cs-padres-link{display:block;margin:12px auto 0;border:0;background:transparent;color:#8a6a4a;font-size:12.5px;text-decoration:underline;cursor:pointer;font-family:inherit}',
'.cs-padres-aviso{text-align:center;color:#8b1a24;min-height:20px;margin:8px 0 0;font-size:14px}',
'.cs-padres-nota{font-size:12.5px;color:#7a5a40;text-align:center;margin:0 0 6px}',
'.cs-padres-item{display:flex;align-items:center;gap:8px;width:100%;text-align:left;border:1.5px solid #e2c98f;background:#fff;border-radius:10px;padding:9px 11px;margin:0 0 8px;cursor:pointer;font-family:inherit;font-size:14.5px;color:#3b2416}',
'.cs-padres-item span{flex:1}',
'.cs-padres-item small{color:#7a5a40}',
'.cs-padres-acciones{display:flex;gap:8px;flex-wrap:wrap;margin:10px 0 0;position:sticky;bottom:-14px;background:#fbf3e2;padding:8px 0 10px;margin-top:auto}',
'.cs-padres-conv{background:#fff;border:1.5px solid #e2c98f;border-radius:10px;padding:10px}',
'.cs-padres-m{max-width:85%;padding:7px 11px;border-radius:12px;margin:0 0 7px;line-height:1.35;word-wrap:break-word}',
'.cs-padres-m small{display:block;font-size:10.5px;opacity:.65;margin-top:2px}',
'.cs-padres-m.santa{background:#f3e3c3;margin-right:auto}',
'.cs-padres-m.nino{background:#dcefdc;margin-left:auto}',
'.cs-padres-conv{display:flex;flex-direction:column}',
'.cs-padres-conf{margin-top:10px;padding:9px;border:1.5px dashed #c0392b;border-radius:9px;background:#fff6f4;font-size:14px}'
].join('');
function cssPadres(){if(document.getElementById('cs-padres-css'))return;var s=document.createElement('style');s.id='cs-padres-css';s.textContent=CSS_PADRES;document.head.appendChild(s);}

/* ================= MOTOR ================= */
function Chat(cont,op){
 this.cont=cont; this.op=op||{}; this.timers=[]; this.usadas={}; this.cola=[]; this.ocupado=false; this.vivo=true;
 this.mem={nombre:'',g:'',edad:null,pais:'',mascota:null,deseos:[],hermanos:[],elfo:null,elfoHablado:false,temas:{},preg:{},memo:{},serio:0,ult:''};
 this.fase='nombre'; this.trasSerio=0; this.n=0; this.intentosNombre=0; this.intentosPais=0; this.ctx=null;
 this.limite=12+Math.floor(Math.random()*4); this.nCharla=0; this.avisoPrevio=false; this.enDespedida=false; this.trasLimite=false; this.despGen=0; this.extraTras=0;
 this.ls=leeLS();
}
var C=Chat.prototype;
C.t=function(fn,ms){var self=this;var id=setTimeout(function(){if(self.vivo)fn();},ms);this.timers.push(id);return id;};
C.parar=function(){this.vivo=false;this.timers.forEach(clearTimeout);this.timers=[];};
C.necesita=function(s){var m=this.mem;
 if(/\{eCarl\}/.test(s)&&!m.elfo)return false;
 if(/\{(M|MN|MA|cM|conocer|cuida|dale|Dale)\}/.test(s)&&!m.mascota)return false;
 if(/\{eN\}/.test(s)&&!(m.elfo&&m.elfo.nombre))return false;
  if(/\{H\}/.test(s)&&!m.hermanos.length)return false;
 if(/\{D\}/.test(s)&&!m.deseos.length)return false;
 if(/\{E\}/.test(s)&&!m.edad)return false;
 if(/\{P\}/.test(s)&&!dePais(m.pais))return false;
 if(!m.g&&/\{g:(solito|pequenito|calentito|companero|campeon|estupendo)\}/.test(s))return false;
 return true;};
C.rellena=function(s){var m=this.mem,g=m.g;
 s=s.replace(/\{o\}/g,g==='a'?'a':'o').replace(/\{e\}/g,g==='a'?'a':'e').replace(/\{un\}/g,g==='a'?'una':'un');
 var ef=m.elfo||{g:'',nombre:''}, eg=ef.g;
 var eEl=eg==='a'?'tu elfa':eg==='o'?'tu elfo':'tu elfo o tu elfa';
 var eCarl=ef.nombre||eEl;
 s=s.replace(/\{eCarl\}/g,eCarl).replace(/\{elfo\}/g,ef.nombre&&Math.random()<0.5?ef.nombre:eEl).replace(/\{eN\}/g,ef.nombre||eEl).replace(/\{etu\}/g,eEl)
  .replace(/\{etravieso\}/g,eg==='a'?'traviesa':eg==='o'?'travieso':'travieso o traviesa').replace(/\{eorgullo\}/g,eg==='a'?'orgullosa':eg==='o'?'orgulloso':'feliz').replace(/\{equerido\}/g,eg==='a'?'querida':eg==='o'?'querido':'a gusto').replace(/\{econtento\}/g,eg==='a'?'contenta':eg==='o'?'contento':'feliz');
 if(!ef.nombre)s=s.replace(/\{eCarl\}/g,eEl);
 if(m.mascota){var mm=m.mascota; var pron=mm.plural?(mm.fem?'las':'los'):(mm.fem?'la':'lo'); s=s.replace(/\{cM\}/g,capi(mm.d+(mm.nombre?' '+mm.nombre:''))).replace(/\{conocer\}/g,(mm.plural?'conocer'+pron:pron==='la'?'conocerla':'conocerlo')).replace(/\{cuida\}/g,'Cuída'+pron).replace(/\{dale\}/g,(mm.plural?'dales':'dale')).replace(/\{Dale\}/g,(mm.plural?'Dales':'Dale')).replace(/\{MN\}/g,mm.nombre||mm.d).replace(/\{MA\}/g,mm.d).replace(/\{M\}/g,mm.d+(mm.nombre?' '+mm.nombre:'')).replace(/\{x\}/g,(mm.plural?'':(mm.fem?'la':'lo')));}
 if(m.hermanos.length){var h=m.hermanos; var txt=h.length>1?'tus hermanos':(h[0].t?'tu '+h[0].t+(h[0].n?' '+h[0].n:''):(h[0].n||'tus hermanos')); s=s.replace(/\{H\}/g,txt);}
 if(m.deseos.length){var d=m.deseos.slice(0,3); s=s.replace(/\{D\}/g,d.length>1?d.slice(0,-1).join(', ')+' y '+d[d.length-1]:d[0]);}
 s=s.replace(/\{E\}/g,String(m.edad)).replace(/\{P\}/g,dePais(m.pais));
 if(m.nombre)s=s.replace(/\{N\}/g,m.nombre);
 else s=s.replace(/\s*,\s*\{N\}(?=[\s!?.,]|$)/g,'').replace(/\{N\},\s*/g,'').replace(/\{N\}\s*/g,'');
 s=s.replace(/^([¡¿]?)\s*,\s*/,'$1').replace(/\s+([!?.,])/g,'$1');
 s=genero(s,g);
 s=s.replace(/([.!?]\s+)([a-záéíóúñ])/g,function(m0,a,b){return a+b.toUpperCase();});
 return capi(s);};
C.elige=function(lista){var self=this;
 var ok=lista.filter(function(s){return self.necesita(s);});
 if(!ok.length)return '';
 var nuevas=ok.filter(function(s){return !self.usadas[s];});
 var s=al(nuevas.length?nuevas:ok); this.usadas[s]=1; return this.rellena(s);};
/* elige evitando las últimas usadas en sesiones anteriores (para saludos, despedidas y ausencias) */
C.eligeLS=function(lista,clave,guarda){var ult=this.ls[clave]||[];var libres=[];for(var i=0;i<lista.length;i++)if(ult.indexOf(i)<0&&this.necesita(lista[i]))libres.push(i);if(!libres.length)for(var j=0;j<lista.length;j++)libres.push(j);var k=al(libres);ult=ult.filter(function(x){return x!==k;});ult.push(k);while(ult.length>Math.min(guarda,lista.length-1))ult.shift();this.ls[clave]=ult;this.usadas[lista[k]]=1;return this.rellena(lista[k]);};

/* ---- interfaz ---- */
C.monta=function(ausente){
 var self=this,op=this.op;
 var z=document.createElement('div'); z.className='cs-zona cs-zona-chat';
 z.innerHTML='<section class="cs-chat" aria-label="Chat con Papá Noel">'+
  '<header class="cs-chat-cab"><div class="cs-chat-foto"><img src="'+esc(op.santa||'')+'" alt="Papá Noel"></div>'+
  '<div class="cs-chat-quien"><b>Papá Noel</b><span class="cs-chat-estado"><i class="cs-punto"></i><span class="cs-estado-txt">Conectando…</span></span></div>'+
  '<div class="cs-chat-elfos" aria-hidden="true"><img src="assets/elfo.webp" alt=""><img src="assets/elfa.webp" alt=""></div>'+
  '<button type="button" class="cs-chat-cerrar" aria-label="Cerrar chat" title="Cerrar chat"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg></button></header>'+
  '<div class="cs-chat-lista" role="log" aria-live="polite"></div>'+
  '<div class="cs-chat-rapidas"></div>'+
  '<form class="cs-chat-pie" autocomplete="off"><input class="cs-chat-in" maxlength="200" autocomplete="off" spellcheck="true" enterkeyhint="send" placeholder="Escribe tu mensaje…" aria-label="Tu mensaje para Papá Noel"><button type="submit" class="cs-chat-env" aria-label="Enviar">Enviar</button></form>'+
 '</section>';
 this.cont.innerHTML=''; this.cont.appendChild(z);
 this.z=z; this.lista=z.querySelector('.cs-chat-lista'); this.rap=z.querySelector('.cs-chat-rapidas'); this.form=z.querySelector('.cs-chat-pie'); this.inp=z.querySelector('.cs-chat-in'); this.btn=z.querySelector('.cs-chat-env');
 this.estadoTxt=z.querySelector('.cs-estado-txt'); this.cab=z.querySelector('.cs-chat-cab');
 this.form.addEventListener('submit',function(e){e.preventDefault();self.envia();});
 this.cerrado=false; this.z.querySelector('.cs-chat-cerrar').addEventListener('click',function(){self.cerrar();});
 cssPadres(); if(!ausente){this.padresNueva();this.padresMonta();}
 this.bloquea(true);
};
C.estado=function(cl,txt){this.cab.className='cs-chat-cab'+(cl?' cs-'+cl:'');this.estadoTxt.textContent=txt;};
C.bloquea=function(si){this.ocupado=si;this.btn.disabled=si;this.inp.placeholder=si?'Papá Noel está escribiendo…':'Escribe tu mensaje…';};
C.baja=function(){var l=this.lista;l.scrollTop=l.scrollHeight;};
C.burbuja=function(quien,txt,cl){var d=document.createElement('div');d.className='cs-msg cs-msg-'+quien+(cl?' '+cl:'');d.innerHTML='<p>'+esc(txt)+'</p>';this.lista.appendChild(d);this.baja();if(quien==='santa'||quien==='nino')this.padresApunta(quien,txt);return d;};
C.sistema=function(txt,cl){var d=document.createElement('div');d.className='cs-msg-sis'+(cl?' '+cl:'');d.textContent=txt;this.lista.appendChild(d);this.baja();return d;};
C.escribe=function(textos,fin){
 var self=this; textos=textos.filter(Boolean); this.bloquea(true);
 var i=0;
 function sig(){
  if(i>=textos.length){if(fin&&fin.cierra){fin();return;}self.estado('online','En línea');self.bloquea(false);if(fin)fin();else if(window.matchMedia&&!window.matchMedia('(pointer:coarse)').matches)self.inp.focus();return;}
  var tx=textos[i++];
  self.estado('escribe','escribiendo…');
  var tip=document.createElement('div');tip.className='cs-msg cs-msg-santa cs-tecleando';tip.setAttribute('aria-label','Papá Noel está escribiendo');
  tip.innerHTML='<span class="cs-tec-txt">Papá Noel está escribiendo</span><span class="cs-puntos"><i></i><i></i><i></i></span>';
  self.lista.appendChild(tip);self.baja();
  var ms=Math.max(1100,Math.min(4300,650+tx.length*24))+Math.random()*350;
  if(self.op.rapido)ms=self.op.rapido;
  self.t(function(){tip.remove();self.burbuja('santa',tx);if(self.op.sonido)self.op.sonido();self.t(sig,i<textos.length?(self.op.rapido?30:450):0);},ms);
 }
 sig();
};
C.rapidas=function(items){var self=this;this.rap.innerHTML='';items.forEach(function(it){var b=document.createElement('button');b.type='button';b.className='cs-rapida';b.textContent=it.t;b.addEventListener('click',function(){if(self.ocupado)return;it.fn();});self.rap.appendChild(b);});};
C.selectorPais=function(){
 var self=this;this.rap.innerHTML='';
 var s=document.createElement('select');s.className='cs-chat-pais';s.setAttribute('aria-label','Tu país');
 var h='<option value="">Elige tu país…</option>';
 T.gruposPaises.forEach(function(g){h+='<optgroup label="'+esc(g.g)+'">'+g.l.map(function(p){return '<option value="'+p.c+'">'+esc(p.n)+'</option>';}).join('')+'</optgroup>';});
 s.innerHTML=h;
 var b=document.createElement('button');b.type='button';b.className='cs-rapida cs-rapida-ok';b.textContent='Este es mi país';
 b.addEventListener('click',function(){if(self.ocupado||!s.value)return;var c=s.value;self.rap.innerHTML='';self.burbuja('nino',c==='OTRO'?'Te escribo desde otro país':'Te escribo desde '+nombrePais(c));self.ponPais(c);});
 this.rap.appendChild(s);this.rap.appendChild(b);
};

C.registraNino=function(){var ls=this.ls; if(ls.dia!==hoy()){ls.ninos={};}ls.dia=hoy(); if(!ls.ninos)ls.ninos={};
 var k=this.claveNino()||('anonimo'+Object.keys(ls.ninos).length); if(!ls.ninos[k])ls.ninos[k]={n:this.mem.nombre||''}; ls.actualNombre=this.mem.nombre||'';};
C.cuantosNinos=function(){return Object.keys((this.ls&&this.ls.ninos)||{}).length;};
C.nuevoHermano=function(){var prev=this.ls.actualNombre||'';this.ls.fin=false;guardaLS(this.ls);var op=this.op;this.parar();var o2={};for(var k in op)o2[k]=op[k];o2.hermano=true;o2.hermanoDe=prev;window.CartaSantaChat.abrir(this.cont,o2);};
C.cerrar=function(){
 if(this.cerrado)return; this.cerrado=true; this.parar();
 var finVisible=!!this.z.querySelector('.cs-chat-fin');
 if(!this.ausenteFlag&&!finVisible&&this.n>=2){this.registraNino();this.ls.fin=true;this.ls.dia=hoy();guardaLS(this.ls);}
 if(this.op.alCerrar)this.op.alCerrar();
};
C.empieza=function(){
 var self=this; var ls=this.ls;
 if(location.search.indexOf('chatreset')>=0){try{localStorage.removeItem(CLAVE);}catch(e){} ls=this.ls={};}
 if(ls.dia!==hoy()){ls.ninos={};ls.fin=false;} if(!ls.ninos)ls.ninos={};
 if(ls.dia===hoy()&&ls.fin&&!this.op.hermano){return this.ausente();}
 this.monta(false);
 var vuelve=!!ls.visitas;
 ls.visitas=(ls.visitas||0)+1; ls.dia=hoy(); ls.fin=false; guardaLS(ls);
 this.t(function(){self.estado('online','En línea');self.sistema('Papá Noel está en línea','cs-sis-online');if(self.op.sonido)self.op.sonido();
  self.t(function(){self.escribe([self.saludo(vuelve)],function(){self.rapidasGenero();});},self.op.rapido?30:600);},self.op.rapido?30:900);
};
C.compone=function(partes,nino){var self=this,r=[];partes.forEach(function(p){r.push(nino?self.eligeNino(p[0],p[1],p[2]):self.eligeLS(p[0],p[1],p[2]));});return r.join(' ');};
C.eligeNino=function(l,c,g){var ls=this.ls,nk=Object.keys(ls).filter(function(k){return k.indexOf('|')>0;});if(nk.length>150)nk.slice(0,nk.length-120).forEach(function(k){delete ls[k];});return this.eligeLS(l,c+'|'+(this.claveNino()||'x'),g);};
C.claveNino=function(){var n=pl(this.mem.nombre||'').split(' ')[0];return n||'';};
C.saludo=function(vuelve){
 var op=this.op,prev=op.hermanoDe||'',t;
 if(op.hermano){
  t=prev?this.compone([[SALH_ABRE,'sha',2],[SALH_PIDE,'shp',2]]).replace(/\{prev\}/g,prev):this.compone([[SALH_SIN,'shs',2],[SALH_PIDE,'shp',2]]);
  return t;}
 if(vuelve&&Math.random()<0.5)return this.compone([[SALV_ABRE,'sva',2],[SALV_ESCENA,'sve',8],[SALV_PIDE,'svp',2]]);
 return this.compone([[SAL_ABRE,'sa',4],[SAL_ESCENA,'se',10],[SAL_PIDE,'sp',3]]);
};
C.rapidasGenero=function(){var self=this;if(this.mem.g){this.rap.innerHTML='';return;}
 this.rapidas([{t:'Soy un niño',fn:function(){self.ponGenero('o',true);}},{t:'Soy una niña',fn:function(){self.ponGenero('a',true);}},{t:'Prefiero no responder',fn:function(){self.ponGenero('n',true);}}]);};
C.ponGenero=function(g,boton){this.mem.g=g;this.rap.innerHTML='';if(boton){this.burbuja('nino',g==='a'?'Soy una niña':g==='n'?'Prefiero no responder':'Soy un niño');this.escribe([g==='n'?al(['¡Muy bien, como tú prefieras!','¡Perfecto, sin problema! Lo importante es que estés aquí.']):al(['¡Apuntado en mi libreta mágica!','¡Estupendo, así te escribo bien!','¡Perfecto! Gracias por decírmelo.'])]);}};
C.ausente=function(){
 this.monta(true); this.ausenteFlag=true; var self=this;
 this.estado('ausente','Ocupado');
 this.sistema('Papá Noel no está disponible ahora','cs-sis-off');
 var topeAlc=this.cuantosNinos()>=TOPE_NINOS;
 var txt; if(topeAlc)txt=this.eligeLS(AUS_TOPE,'at',3); else{var pr=this.eligeLS(AUS_PRED,'ap',12);txt='Papá Noel '+pr.charAt(0).toLowerCase()+pr.slice(1)+'. '+this.eligeLS(AUS_CIERRE,'ac',4);} guardaLS(this.ls);
 var d=this.burbuja('santa',txt,'cs-msg-nota'); d.querySelector('p').insertAdjacentHTML('beforeend','<br><small>'+esc(al(AUSENTE_COLA))+'</small>');
 this.finUI(true);
};
C.finUI=function(ausente){
 var self=this; this.rap.innerHTML=''; this.form.remove();
 var f=document.createElement('div');f.className='cs-chat-fin';
 var hay=this.cuantosNinos()<TOPE_NINOS;
 f.innerHTML=(hay?'<button type="button" class="cs-boton cs-boton-suave cs-chat-hermano">Ahora quiere hablar mi hermano o mi hermana</button>':'')+'<button type="button" class="cs-boton cs-chat-carta">✍️ Escribir una carta a Papá Noel</button>';
 f.querySelector('.cs-chat-carta').addEventListener('click',function(){if(self.op.alCarta)self.op.alCarta();});
 var hb=f.querySelector('.cs-chat-hermano'); if(hb)hb.addEventListener('click',function(){self.nuevoHermano();});
 this.z.querySelector('.cs-chat').appendChild(f);
};
C.desconecta=function(){
 var self=this; this.bloquea(true); this.inp.disabled=true;
 this.registraNino(); this.ls.fin=true; this.ls.dia=hoy(); guardaLS(this.ls);
 this.t(function(){self.estado('off','Desconectado');self.sistema('Papá Noel se ha desconectado','cs-sis-off');self.finUI(false);if(self.op.alFin)self.op.alFin();},self.op.rapido?30:900);
};

C.envia=function(){
 if(this.ocupado||!this.vivo)return; var o=this.inp.value.replace(/\s+/g,' ').trim(); if(!o)return;
 this.inp.value=''; this.burbuja('nino',o); this.n++;
 if(this.fase==='libre')this.nCharla=(this.nCharla||0)+1;
 var resp=this.procesa(o);
 var self=this;
 if(resp.despedida){ this.escribe(resp.txt,function(){self.armaDespedida(resp.final);}); }
 else if(resp.sigueDespedida){ this.escribe(resp.txt,function(){self.armaDespedida(false);}); }
 else if(resp.fin&&this.trasLimite&&!resp.repetido){ this.extraTras=(this.extraTras||0)+1;
  if(this.extraTras===3){ this.escribe(resp.txt.filter(function(t,i,a){return i<a.length-1||!/\?\s*$/.test(t);}).concat([self.elige(DESP_TRAS_EXTRA).replace(/\{n\}/g,self.mem.nombre||'cariño')]),function(){self.armaDespedida(true);}); }
  else { this.escribe(resp.txt,function(){self.armaDespedida(true);}); } }
 else if(resp.fin){ var cierra=function(){self.desconecta();}; cierra.cierra=true;
  if(resp.repetido)this.escribe(resp.txt.concat([this.elige(REPE_COLA)]),cierra);
  else this.cierreTierno(resp.txt); }
 else if(this.trasLimite&&this.fase==='libre'&&!resp.fin){
  this.extraTras=(this.extraTras||0)+1;
  if(this.extraTras===3){ this.escribe(resp.txt.filter(function(t,i,a){return i<a.length-1||!/\?\s*$/.test(t);}).concat([self.elige(DESP_TRAS_EXTRA).replace(/\{n\}/g,self.mem.nombre||'cariño')]),function(){self.armaDespedida(true);}); }
  else { this.escribe(resp.txt,function(){self.armaDespedida(true);}); }
 }
 else this.escribe(resp.txt);
};
var AVISO_IRSE=['Ay, {n}, qué a gustito estoy charlando contigo… pero me tengo que ir un momentito.','Uy, {n}, se me ha pasado el tiempo volando contigo, y ahora me están llamando.','Ay, cariño, qué pena me da, pero tengo que dejarte un ratito.','Jo, jo, jo, {n}, me encantaría quedarme mucho más, pero me reclaman en el taller.','Ay, corazón, ojalá pudiera seguir charlando contigo toda la tarde, pero me tengo que ir.'];
var ADIOS_TIERNO=['Hablamos muy prontito, ¿vale, {n}? Y la noche del 24 pasaré por tu casa de puntillas, sin hacer ruido. Te mando un abrazo de oso polar enorme.','Me ha encantado hablar contigo, {n}. Nos vemos la noche del 24, aunque tú estarás durmiendo y soñando. ¡Un besito muy fuerte!','Gracias por este ratito tan bonito, {n}. Me lo guardo en el corazón hasta Nochebuena. ¡Hasta muy pronto!','Pórtate muy bien y dale muchos abrazos a tu familia, {n}. Cuando oigas campanitas en el cielo, seré yo diciéndote hola.','Te mando un abrazo calentito desde el Polo Norte, {n}. Hablamos muy pronto, y la noche del 24 dejaré un poquito de magia en tu casa.','Ha sido precioso charlar contigo, {n}. Los elfos y las elfas y yo te mandamos un montón de besitos. ¡Nos vemos muy pronto!'];

/* ===== r43 · despedidas sin cortes, avisos suaves y más variedad ===== */
var DESP_RE=/\b(adios|adiosito|chao|chau|chao pescao|hasta luego|hasta manana|hasta pronto|hasta otra|hasta otro dia|hasta la proxima|me tengo que ir|me tengo que marchar|tengo que irme|tengo que marcharme|me marcho|ya me marcho|nos marchamos|nos tenemos que ir|me voy(?! a (portar|pedir|poner|hacer|comprar|vestir|disfrazar|acordar|esforzar|ir de|ir a la playa|ir al cole|ir de vacaciones))|nos vamos ya|nos vemos|bye|bye bye|me despido|buenas noches|dulces suenos|felices suenos|que descanses|que duermas bien|que suenes bonito|un besito)\b|^descansa\b|\bdescansa (mucho|bien|un poco|santa|papa noel)\b/;
var DESC_RE=/\b(que descanses|que duermas bien|que duermas|dulces suenos|felices suenos|que suenes|buenas noches)\b|^descansa\b|\bdescansa (mucho|bien|un poco|santa|papa noel)\b/;
var DESC_R=['¡Gracias{nm}! Tú también descansa mucho y que tengas dulces sueños llenos de copos de nieve y estrellitas.','¡Ay, qué cariñito{nm}! Que duermas como un osito polar, calentito y feliz. Yo descansaré junto a la chimenea.','¡Gracias, corazón! Dulces sueños{nm}. Esta noche les pediré a las estrellas que te cuiden mientras duermes.'];
var CARINO_RE=/\b(te quiero|te queremos|te adoro|me encantas|beso|besos|besito|besitos|besazo|besazos|besote|abrazo|abrazos|abrazote|abrazotes|achuchon|achuchones|gracias)\b/;
var DESP_NINO=[
 '¡Ay{nm}, qué alegría haberte tenido por aquí! Ha sido un ratito precioso.',
 '¡Hasta pronto{nm}! Me lo he pasado genial charlando contigo.',
 '¡Qué bien lo hemos pasado{nm}! Los elfos y las elfas te dicen adiós con la mano desde la ventana del taller.',
 '¡Jo, jo, jo{nm}! Vuelve cuando quieras, que en el Polo Norte siempre hay un ratito para ti.',
 '¡Adiós{nm}! Me llevo tu sonrisa guardada en mi saco de los recuerdos bonitos.'];
var DESP_OTRA_VEZ=[
 '¡Adiós, adiós{nm}! Aquí sigo un ratito más por si quieres decirme algo.',
 '¡Hasta muy pronto{nm}! Me ha encantado hablar contigo.',
 '¡Nos vemos muy prontito{nm}! Que tengas unos sueños llenos de estrellitas.'];
var DESP_SIGUE=[
 '¡Aquí sigo{nm}! Me encanta leerte.',
 '¡Te leo{nm}! Qué gusto da charlar contigo.',
 '¡Jo, jo, jo! Dime, dime{nm}, que soy todo oídos bajo mi gorro.'];
var CAR_QUIERO=[
 '¡Y yo a ti también te quiero muchísimo, {n}! Me has puesto el corazón calentito como la chimenea.',
 '¡Ay, {n}, yo también te quiero un montón! Los elfos y las elfas se han puesto a aplaudir al leerlo.',
 '¡Qué bonito, {n}! Yo también te quiero mucho, mucho, hasta la última estrella del cielo.',
 'Tu te quiero ha llegado volando hasta el Polo Norte y me ha hecho sonreír de oreja a oreja. ¡Yo también te quiero, {n}!'];
var CAR_BESO=[
 '¡Y yo te mando un beso enorme, {n}, que cruza montañas nevadas hasta llegar a ti!',
 '¡Muac! Aquí tienes un beso de Papá Noel con olor a galletas de jengibre, {n}.',
 'Te devuelvo tu beso multiplicado por mil, {n}, y los renos te mandan otro con sus cascabeles.'];
var CAR_ABRAZO=[
 '¡Y yo te doy un abrazo de oso polar, {n}, grande, suave y muy calentito!',
 'Te mando un abrazo enorme desde el Polo Norte, {n}, de esos que quitan el frío.',
 '¡Abrazo recibido y abrazo devuelto, {n}! Los elfos y las elfas también te mandan uno.'];
var CAR_GRACIAS=[
 '¡Gracias a ti, {n}, por este ratito tan bonito!',
 '¡A ti, {n}! Ha sido un placer enorme charlar contigo.',
 'De nada, {n}. Hablar contigo es uno de mis momentos favoritos de la Navidad.'];
var AVISO_PREVIO=[
 'Por cierto, {n}, pronto tendré que ir a ayudar a los elfos y las elfas al taller. ¿Quieres contarme algo más antes de despedirnos?',
 'Oye, {n}, los elfos y las elfas me van a necesitar dentro de un ratito. Antes de despedirnos, ¿hay algo más que te apetezca contarme?',
 '{n}, qué a gusto estoy charlando contigo. Pronto tendré que volver con los elfos y las elfas, ¿quieres contarme alguna cosita más antes de decirnos adiós?',
 'Antes de que se me haga la hora de ayudar a los elfos y las elfas, {n}, ¿quieres contarme algo más? ¡Te escucho con mucho cariño!'];
var DESP_LIMITE=[
 'Ha sido precioso charlar contigo, {n}. Ahora los elfos y las elfas me esperan en el taller, pero aquí sigo un ratito por si quieres decirme algo más. ¡Te mando un abrazo enorme!',
 'Qué bien lo hemos pasado, {n}. Me voy acercando al taller con los elfos y las elfas, aunque todavía me quedo un poquito por aquí. Si quieres decirme algo más, te leo con mucho cariño.',
 'Gracias por este ratito tan bonito, {n}. Los elfos y las elfas me están esperando, pero no tengo prisa por dejarte. Cuéntame lo que quieras antes de despedirnos. ¡Un abrazo muy fuerte!'];
var DESP_TRAS_EXTRA=[
 'Me ha encantado seguir charlando un poquito más contigo, {n}. Ahora sí, los elfos y las elfas me esperan. ¡Te mando un abrazo enorme y muchos besitos!'];
var DESP_ULTIMA=[
 'Te dejo un abrazo calentito desde el Polo Norte, {n}. Si quieres decirme algo más, aquí sigo un ratito. ¡Feliz Navidad!',
 'Los elfos y las elfas y yo te mandamos muchos besitos, {n}. Me quedo un ratito más por si quieres despedirte. ¡Hasta muy pronto!'];
ADIOS_TIERNO.push('Que duermas muy bien, {n}, y sueñes con copos de nieve y regalos envueltos con lazos dorados. ¡Un abrazo enorme!','Los renos, los elfos y las elfas te mandan un saludo con la mano, {n}. ¡Hasta muy prontito!','Me ha encantado conocerte un poquito más, {n}. Cuídate mucho y sonríe, que la Navidad está cerquita.','Un besito muy fuerte, {n}. Cuando veas brillar una estrella esta noche, piensa que te estoy saludando desde el Polo Norte.');
C.adiosTierno=function(){var n=this.mem.nombre||'cariño';return this.elige(ADIOS_TIERNO).replace(/\{n\}/g,n)+' ¡Feliz Navidad!';};
C.cierreTierno=function(previo){
 var self=this, n=this.mem.nombre||'cariño';
 if(this.mem.serio>=2){
  this.escribe((previo||[]).concat([this.despedida()]),function(){self.armaDespedida(true);});
  return;}
 this.trasLimite=true; this.extraTras=0;
 this.escribe((previo||[]).concat([this.elige(DESP_LIMITE).replace(/\{n\}/g,n)]),function(){self.armaDespedida(true);});
};
C.msDespedida=function(){var ms=this.op.esperaDespedidaMs||window.CartaSantaChat._esperaDespedidaMs;return ms||(75000+Math.floor(Math.random()*15001));};
/* r43, la despedida no corta de golpe. El campo sigue activo y solo se desconecta tras 75 a 90 segundos sin mensajes del peque. */
C.armaDespedida=function(final){
 var self=this; this.enDespedida=true; if(final)this.despFinal=true;
 var gen=++this.despGen;
 this.t(function(){
  if(self.despGen!==gen||!self.enDespedida)return;
  if(self.ocupado){self.armaDespedida(false);return;}
  if(self.despFinal){
   self.enDespedida=false;
   var cierra=function(){self.desconecta();}; cierra.cierra=true;
   self.registraNino(); self.ls.fin=true; self.ls.dia=hoy(); guardaLS(self.ls);
   self.escribe([self.adiosTierno()],cierra);
  } else {
   self.despFinal=true;
   self.escribe([self.elige(DESP_ULTIMA).replace(/\{n\}/g,self.mem.nombre||'cariño')],function(){self.armaDespedida(true);});
  }
 },this.msDespedida());
};
C.esDespedida=function(o,n){
 if(/\?\s*$/.test(o))return false;
 if(!DESP_RE.test(n))return false;
 var w=n.split(/\s+/).filter(Boolean);
 if(w.length<=6)return true;
 if(w.length>22)return false;
 if(/\b(ayer|manana|luego fui|cuando|porque|dijo|dice|dije)\b/.test(n)&&!CARINO_RE.test(n))return false;
 return DESP_RE.test(w.slice(0,4).join(' '))||CARINO_RE.test(n)||w.length<=10;
};
C.carino=function(n){
 var c=[], nm=this.mem.nombre?', '+this.mem.nombre:'';
 if(/\b(te quiero|te queremos|te adoro|te quiero mucho|me encantas)\b/.test(n))c.push(this.elige(CAR_QUIERO));
 if(/\b(beso|besos|besito|besitos|besazo|besazos|besote)\b/.test(n))c.push(this.elige(CAR_BESO));
 if(/\b(abrazo|abrazos|abrazote|abrazotes|achuchon|achuchones)\b/.test(n))c.push(this.elige(CAR_ABRAZO));
 if(/\b(gracias|muchas gracias)\b/.test(n))c.push(this.elige(CAR_GRACIAS));
 return c.join(' ').replace(/\{n\}/g,this.mem.nombre||'cariño');
};
C.respuestaDespedida=function(n,durante){
 var nm=this.mem.nombre?', '+this.mem.nombre:'', c=this.carino(n), base;
 if(DESC_RE.test(n))base=this.elige(DESC_R);
 else if(durante){
  if(DESP_RE.test(n)&&!c)base=this.elige(DESP_OTRA_VEZ);
  else if(c)base='';
  else base=this.elige(DESP_SIGUE);
 } else base=this.elige(DESP_NINO);
 var t=(base+(c?' '+c:'')).trim().replace(/\{nm\}/g,nm).replace(/\{n\}/g,this.mem.nombre||'cariño');
 return t;
};
C.despedida=function(){if(this.mem.serio>=2)return this.eligeLS(DESPEDIDAS_SUAVE,'ds',2);return this.compone([[DESP_ABRE,'do',5],[DESP_EXCUSA,'dx',30],[DESP_CIERRE,'dc',8]],true);};
C.ultimo=function(){return (this.nCharla||0)>=this.limite;};

/* ---- comprobaciones comunes a todas las fases ---- */
/* r44 · palabras que en la carta se filtran pero que en el chat son cotidianas («mi perro está gordo», «qué asco de lluvia») solo cuentan como feas si van dirigidas a Papá Noel */
var FEA_SUAVE=/\b(feo|fea|gordo|gorda|burro|burra|bobo|boba|asco|muerto|muerta|matar|mato|pis)\b/g;
function feaChat(n){var nn=String(n||'');if(!/\b(eres|estas|pareces|santa|papa noel)\b/.test(nn))nn=nn.replace(FEA_SUAVE,' ');return T._tieneFea(nn);}
C.seguridad=function(o,n){
 var m=this.mem,partes=[];
 if(R_PRIV.test(n)||R_COLE_NOMBRE.test(o)||/\d[\d .-]{6,}\d/.test(o)||/\S+@\S+\.\S+/.test(o))partes.push(this.elige(PRIVADO));
 var t=T._analiza(o), k=null;
 if(R_AUTO.test(n))k='L'; else if(t.peligro&&t.grave)k='A'; else if(t.nadieMeQuiere)k='N'; else if(t.acosoGrave||t.miedoCasa)k='C';
 if(k){m.serio=2;this.trasSerio=2;var p=m.pais||'ES';var ay=T._ayuda(p,k==='L'?'L':k==='A'?'A':k==='N'?'N':'C');partes.push(this.elige(CUIDA[k])+(ay?' '+ay:''));return {partes:partes,serio:2};}
 var sk=null;
 if(t.acoso)sk='acoso'; else if(t.dueloMascota)sk='dueloMascota'; else if(t.duelo)sk='duelo'; else if(t.separados)sk='separados'; else if(t.enfermoQuien)sk='enfermo'; else if(t.dinero)sk='dinero'; else if(t.triste||t.solo)sk='triste'; else if(t.miedo)sk='miedo';
 if(sk){if(sk==='acoso'){m.serio=Math.max(m.serio,2);this.trasSerio=2;}else m.serio=Math.max(m.serio,1);partes.push(this.elige(CUIDA[sk]));return {partes:partes,serio:sk==='acoso'?2:1};}
 if(feaChat(n))partes.push(this.elige(FEO)); else if(R_INSULTO.test(n))partes.push(this.elige(INSULTO));
 return {partes:partes,serio:0,feo:partes.length>0};
};
/* memoria: mascotas, hermanos, género, país */
C.aprende=function(o,n){
 var m=this.mem;
 var gg=detectaGenero(n); if(gg)m.g=gg;
 var marca=R_MARCA.test(n);
 if(R_ELFOS.test(n)||marca){
  if(!m.elfo)m.elfo={g:'',nombre:''};
  if(/\belfas?\b|\belfa\b/.test(n)&&!/\belfos\b/.test(n))m.elfo.g='a'; else if(/\belfos?\b/.test(n)&&!/\belfas?\b/.test(n)&&!/\belfos\b/.test(n))m.elfo.g='o';
  var en=o.match(/(?:se\s+llama|llamad[oa]|nombre\s+es)\s+([\p{L}]{2,15})/iu);
  if(!en)en=o.match(/\b(?:mi|nuestro|nuestra|el|la)\s+(?:elf[oa]|elf)\s+([\p{Lu}][\p{Ll}]{1,14})\b/u);
  if(en&&!ELF_NO_NOMBRE.test(pl(en[1]))&&!NO_NOMBRE.test(pl(en[1]))&&!T._tieneFea(en[1])&&!R_MARCA.test(pl(en[1]))){var nn=T._limpiaNombre(en[1]); if(nn&&pl(nn)!==pl(m.nombre||'')&&nn!==m.elfo.nombre){m.elfo.nombre=nn;m.elfo.nuevoNombre=true;}}
 }
 var mm=n.match(/\b(mi|mis|un|una|dos|tres|cuatro)\s+(perr(?:o|a|os|as|ito|ita|itos|itas)|gat(?:o|a|os|as|ito|ita|itos|itas)|conej(?:o|a|ito|ita)|hamster|tortugas?|pez|peces|pajaro|periquito|loro|cobaya|caballo|poni|pony|canario|huron|cachorr[oa]|serpientes?|culebras?|piton|pitones|boa|lagartos?|lagartijas?|iguanas?|geckos?|camaleon|camaleones|ranas?|sapos?|tarantulas?|ratones|raton|ratas?|ratitas?|cerdit[oa]s?|cerdos?|cabras?|ovejas?|gallinas?|pollitos?|patos?|erizos?|chinchillas?|ardillas?|axolotes?|ajolotes?|cangrejos?|caracoles|caracol|insectos? palo|grillos?|dragones|dragon|unicornios?|dinosaurios?)\b/);
 if(mm&&(/\b(mi|mis)\b/.test(mm[1])||/\b(tengo|tenemos)\b/.test(n)||/^(mascota|mascotaTipo)$/.test(this.ctx||'')&&/^\s*(si|sip|claro|vale)?[\s,!.]*(un|una|dos|tres|cuatro)\b/.test(n))&&!/\bno tengo\b/.test(n)&&!/\b(quiero|pido|me gustaria|deseo)\b/.test(n.slice(0,mm.index))){
  var tipo=mm[2],nuevo=!m.mascota||m.mascota.tipo!==tipo; if(nuevo)m.mascota={tipo:tipo,d:MASC[tipo]||('tu '+(MASC_ACENTO[tipo]||tipo)),nombre:'',fem:FEM_M.test(tipo),plural:/^tus /.test(MASC[tipo]||'')||/^(dos|tres|cuatro|mis)$/.test(mm[1])||/s$/.test(tipo)&&!/^(hamster|peces)$/.test(tipo)||tipo==='peces'};if(m.mascota.plural&&!/^tus /.test(m.mascota.d))m.mascota.d=m.mascota.d.replace(/^tu /,'tus ')+(/[aeiou]$/.test(m.mascota.d)?'s':'es');
  var resto=o.slice(mm.index+mm[0].length); var nm=resto.match(/^\s*(?:,\s*)?(?:que\s+)?(?:se\s+llama|llamad[oa])\s+([A-Za-zÁÉÍÓÚÜÑáéíóúüñ]{2,15})/i)||resto.match(/^\s+([A-ZÁÉÍÓÚÑ][a-záéíóúüñ]{1,14})\b/);
  if(nm&&!NO_NOMBRE.test(pl(nm[1]))){m.mascota.nombre=T._limpiaNombre(nm[1]);}
 }
 var hm=n.match(/\b(mi|mis|un|una|dos|tres)\s+(herman(?:o|a|os|as|ito|ita|itos|itas))\b/);
 if(hm&&!/\bno tengo\b/.test(n)){var tt=hm[2],pluralH=/s$/.test(tt)||/^(dos|tres)$/.test(hm[1]);var resto2=o.slice(hm.index+hm[0].length);var hn=resto2.match(/^\s*(?:,\s*)?(?:que\s+)?(?:se\s+llama|se\s+llaman)\s+([A-Za-zÁÉÍÓÚÜÑáéíóúüñ]{2,15})/i)||resto2.match(/^\s+([A-ZÁÉÍÓÚÑ][a-záéíóúüñ]{1,14})\b/);
  var nomH=hn&&!NO_NOMBRE.test(pl(hn[1]))?T._limpiaNombre(hn[1]):'';
  if(pluralH)m.hermanos=[{t:'hermanos',n:''},{t:'',n:''}]; else if(!m.hermanos.some(function(h){return h.t===tt;}))m.hermanos.push({t:tt,n:nomH});}
 if(!m.pais){var c=buscaPais(n);if(c&&this.fase!=='nombre')m.pais=c;}
};
C.deseos=function(o,n,forzar){
 var d=T._extraeDeseos(o);
 if((!d.lista||!d.lista.length)&&forzar&&n.split(' ').length<=12)d=T._extraeDeseos('Quiero '+o);
 var lista=(d.lista||[]).filter(function(x){return !T._tieneFea(x)&&x.length<=40;});
 return {lista:lista,bonito:(d.deseos||[]).length>0};
};

C.procesa=function(o){
 var n=pl(o).replace(/([a-z])\1{2,}/g,'$1'), m=this.mem, out=[];
 if(this.enDespedida){
  this.enDespedida=false; this.despGen++;
  var esDespW=this.esDespedida(o,n), cariW=CARINO_RE.test(n)&&n.split(/\s+/).length<=10&&!/\?\s*$/.test(o);
  var cortoW=n.split(/\s+/).length<=4&&/^(vale|si|ok|okey|igualmente|tu tambien|feliz navidad|jo jo jo|buenas|hasta otra)$/.test(n);
  if(esDespW||cariW||cortoW||!/[a-z]{3,}/.test(n)){
   return {txt:[this.respuestaDespedida(n,true)],sigueDespedida:true};}
  /* pregunta nueva o ganas de seguir charlando, se trata con naturalidad */
 }
 var fin=this.ultimo();
 var TIT_RE=/\b(el |los )?patit[oa]s? fe[oa]s?\b|\bla bella y la bestia\b|\bel lobo feroz\b|\bla bruja (fea|piruja)\b|\bel ogro\b|\bel monstruo de colores\b|\bmonstruos?,? s\.?a\.?\b|\bel grufalo\b|\bmi villano favorito\b/g;
 if(TIT_RE.test(n)){o=o.replace(/patit([oa])s? fe([oa])s?/gi,'patit$1').replace(/bella y la bestia/gi,'bella').replace(/bruja fea/gi,'bruja');n=pl(o).replace(/([a-z])\1{2,}/g,'$1');}
 var seg=this.seguridad(o,n);
 this.aprende(o,n);
 if(seg.serio){out=out.concat(seg.partes);this.ctx=null;
  if(fin)return {txt:out,fin:true};
  out.push(this.fase==='libre'?this.elige(CUIDA_SIGUE):this.preguntaFase());
  return {txt:out};}
 if(this.fase!=='nombre'&&this.fase!=='libre'&&!seg.partes.length){var soP=this.sorpresaOtro(o,n);if(soP){out.push(soP);if(fin)return {txt:out,fin:true};out.push(this.preguntaFase());return {txt:out};}}
 if(this.fase!=='nombre'&&(this.ctx==='deseos'||/\b(quiero|pido|pedirte|me gustaria|deseo|traeme|regalame|me traigas|me traes|traerme)\b/.test(n))){
  for(var ide=0;ide<DESEO_ESP.length;ide++){if(DESEO_ESP[ide][0].test(n)){
   m.preg.deseos=1; out.push(this.elige(DESEO_ESP[ide][1]).replace(/\{n\}/g,m.nombre?', '+m.nombre:''));
   if(fin)return {txt:out,fin:true};
   m.deseoEsp=(m.deseoEsp||0)+1;
   if(m.deseoEsp<=2&&!m.deseos.length){this.ctx='deseos';out.push(this.elige(['¿Y hay algún juguete o regalo que te haga mucha ilusión?','Y dime, ¿qué juguete te gustaría encontrar debajo del árbol?','¿Y algún regalo que mis elfos y elfas puedan fabricar en el taller?']));}
   else {this.ctx=null;out.push(this.fase==='libre'?this.siguientePregunta():this.preguntaFase());}
   return {txt:out};}}
 }
 var nn=n.replace(/([a-z])\1{2,}/g,'$1'), tq=null;
 if(this.fase!=='nombre'&&!seg.serio&&nn.split(/\s+/).length<=12&&!/\b(te odio|caca|culo|pedo|idiota|estupid|imbecil|callate|me caes mal)/.test(nn)){for(var tk in TONTEO){if(TONTEO[tk].re.test(nn)&&tonteoASanta(nn)){var resto=nn;for(var tk2 in TONTEO)resto=resto.replace(new RegExp(TONTEO[tk2].re.source,'g'),' ');if(!T._tieneFea(resto))tq=tk;break;}}}
 if(tq&&seg.feo)seg.partes.pop();
 if(seg.partes.length&&seg.feo&&!tq){out=out.concat(seg.partes);if(fin)return {txt:out,fin:true};out.push(this.fase==='libre'?this.siguientePregunta():this.preguntaFase());return {txt:out};}
 out=out.concat(seg.partes);
 if(this.mem.nombre&&this.fase!=='nombre'&&NOMBRE_MAL.test(n)&&!/\?\s*$/.test(o)){var viejo=this.mem.nombre;this.mem.nombre=null;this.corrigeNombre=true;this.faseAntes=this.fase;this.fase='nombre';this.intentosNombre=0;
  out.push(this.elige(['¡Ay, perdona! Se me han cruzado las cartas. ¿Cómo te llamas tú?','¡Uy, qué despiste el mío! Perdona. Dime otra vez tu nombre, que esta vez lo apunto bien.','¡Jo, jo, jo, perdona! Me he liado. ¿Cuál es tu nombre?']));return {txt:out};}
 if(!tq&&this.fase!=='nombre'&&!seg.serio&&COME_ELFOS.test(nn)){tq='come';}
 if(tq&&this.fase==='libre'&&detectaSorpresaOtro(nn))tq=null;
 if(!tq&&this.fase!=='nombre'&&!seg.serio&&/\b(dragon|dragones|unicornios?|dinosaurios?)\b/.test(nn)&&(/\b(tengo|mi|mis|tenemos)\b/.test(nn)||/^(mascota|mascotaTipo)$/.test(this.ctx||''))){tq='fantasia';}
 if(tq||(this.fase!=='nombre'&&BROMA_SANTA.test(nn)&&!/\?\s*$/.test(o))){
  out.push(this.elige(tq==='come'?COME_RESP:tq==='fantasia'?FANT_RESP:tq?TONTEO[tq].r:BROMA_RESP).replace(/\{n\}/g,this.mem.nombre?', '+this.mem.nombre:''));
  if(fin)return {txt:out,fin:true};
  if(this.fase==='libre'){if(tq==='come'||tq==='fantasia')this.ctx=null;var qb=this.ultimaQ&&this.ctx?'Pero dime, '+(this.ultimaQ.charAt(0)!=='¿'&&this.ultimaQ.lastIndexOf('¿')>0?this.ultimaQ.slice(this.ultimaQ.lastIndexOf('¿')):this.ultimaQ).replace(/^(¿)(Y |Y dime, |Cuéntame, )?(.)/,function(_,q,y,c){return q+c.toLowerCase();}):this.siguientePregunta(false);if(qb)out.push(qb.replace(/^Pero dime, ¿/,'Pero dime, ¿'));}else out.push(this.preguntaFase());
  return {txt:out};}
 if(this.fase==='nombre')return this.faseNombre(o,n,out,fin);
 if(this.fase==='edad')return this.faseEdad(o,n,out,fin);
 if(this.fase==='pais')return this.fasePais(o,n,out,fin);
 return this.libre(o,n,out,fin);
};
C.preguntaFase=function(){if(this.fase==='nombre')return '¿Me dices tu nombre?';if(this.fase==='edad')return this.elige(PIDE_EDAD);if(this.fase==='pais'){var s=this;this.t(function(){s.selectorPais();},50);return this.elige(PAIS_OTRA);}return '';};
C.faseNombre=function(o,n,out,fin){
 var m=this.mem;
 this.aprende(o,n);
 var cand=null, mt=o.match(/(?:me llamo|mi nombre es|me llaman|me dicen)\s+([\p{L}'’\- ]{2,40})/iu)||o.match(/(?:^|\s)soy\s+([\p{L}'’\-]{2,20})/iu);
 if(mt){cand=mt[1].split(/\s+y\s+|\s+tengo\s+|[,.!]/)[0];}
 else{var w=n.replace(/[^a-z\s'-]/g,' ').trim().split(/\s+/).filter(Boolean);if(w.length&&w.length<=3&&!/\d/.test(o)&&!w.every(function(x){return NO_NOMBRE.test(x);}))cand=o.replace(/^(hol+a+s?|holi+s?|hey+|ey+|hi|hello|buen[oa]s+(\s+(dias|días|tardes|noches))?)[\s,!.]*/i,'').replace(/\b(querid[oa]\s+)?(pap[aá]\s*noel(ito)?|santa(\s+claus)?|san\s+nicol[aá]s)\b[\s,!.]*/ig,' ').trim();if(!cand)cand=null;}
 if(cand){var limpio=T._limpiaNombre(cand.trim().split(/\s+/).slice(0,2).join(' '));if(limpio&&!/\b(santa|papa|noel|claus|papanoel)\b/.test(pl(limpio))&&!/^(a|o|y|e|de|el|la)$/i.test(limpio.split(' ')[0])&&!sinSentido(limpio,pl(limpio))&&!NO_NOMBRE.test(pl(limpio.split(' ')[0]))&&!T._tieneFea(limpio)&&!R_INSULTO.test(pl(limpio)))m.nombre=limpio;}
 var e=o.match(/\b(\d{1,2})\s*(anos|años|añitos)?\b/i); if(e&&/tengo|anos|años/i.test(o)){var ed=T._limpiaEdad(e[1]);if(ed)m.edad=ed;}
 if(!m.nombre){this.intentosNombre++;if(sinSentido(o,n))out.push(this.elige(NOSENTIDO));if(this.intentosNombre<2){out.push(this.elige(NOMBRE_OTRA));return {txt:out};}out.push(this.elige(NOMBRE_SIN));}
 else if(this.yaHablo()){out.push(this.elige(REPE_NINO));this.repetido=true;return {txt:out,fin:true,repetido:true};}
 else if(this.corrigeNombre){this.corrigeNombre=false;out.push('¡Ahora sí! Encantado de conocerte, '+m.nombre+'.');var fa=this.faseAntes||'edad';this.fase=fa;if(fin)return {txt:out,fin:true};
  if(fa==='libre'){var q=this.siguientePregunta(false);if(q)out.push(q);return {txt:out};}
  if(fa==='edad'&&m.edad){out.push(this.edadOk());this.fase='pais';}
  out.push(this.preguntaFase());return {txt:out};}
 else out.push(this.elige(NOMBRE_OK));
 if(fin)return {txt:out,fin:true};
 if(m.edad){out.push(this.edadOk());this.fase='pais';out.push(this.elige(PIDE_PAIS));var s=this;this.t(function(){s.selectorPais();},60);return {txt:out,trasPais:true};}
 this.fase='edad'; out.push(this.elige(PIDE_EDAD)); return {txt:out};
};
C.yaHablo=function(){var k=this.claveNino();var h=!!(k&&this.ls&&this.ls.ninos&&this.ls.ninos[k]);if(h&&this.ls.ninos[k].n)this.mem.nombre=this.ls.ninos[k].n;return h;};
C.edadOk=function(){var e=this.mem.edad;return this.elige(e<=5?EDAD_OK_P:e<=12?EDAD_OK_M:EDAD_OK_G);};
C.faseEdad=function(o,n,out,fin){
 var m=this.mem, ed=null, d=o.match(/\d{1,3}/);
 if(d)ed=T._limpiaEdad(d[0]); else{var w=n.split(/\s+/);for(var i=0;i<w.length;i++)if(NUM[w[i]]&&!/^(un|una|uno)$/.test(w[i])&&(w.length<=3||/anos|tengo/.test(n))||NUM[w[i]]&&/^(un|una|uno)$/.test(w[i])&&/^(anos|anitos)$/.test(w[i+1]||'')){ed=NUM[w[i]];break;}}
 if(!ed&&detectaGenero(n)&&!/\d/.test(o)){out.push(this.elige(GENERO_OK));if(fin)return {txt:out,fin:true};out.push(this.elige(PIDE_EDAD));return {txt:out};}
 if(!ed&&!m.nombre&&/^[A-ZÁÉÍÓÚÑ][\p{L}'-]{1,20}$/u.test(o)&&!NO_NOMBRE.test(n)&&!sinSentido(o,n)&&!T._tieneFea(o)){m.nombre=T._limpiaNombre(o);if(m.nombre){if(this.yaHablo()){out.push(this.elige(REPE_NINO));this.repetido=true;return {txt:out,fin:true,repetido:true};}out.push(this.elige(NOMBRE_OK));out.push(this.elige(PIDE_EDAD));return {txt:out};}}
 if(ed){m.edad=ed;out.push(this.edadOk());}else out.push(this.elige(EDAD_NO));
 if(fin)return {txt:out,fin:true};
 this.rap.innerHTML='';
 if(m.pais){this.fase='libre';out.push(this.paisOk());out.push(this.siguientePregunta(true));return {txt:out};}
 this.fase='pais'; out.push(this.elige(PIDE_PAIS)); var s=this; this.t(function(){s.selectorPais();},60); return {txt:out};
};
C.paisOk=function(){return this.mem.pais&&this.mem.pais!=='OTRO'?this.elige(PAIS_OK):this.elige(PAIS_OK_0);};
C.fasePais=function(o,n,out,fin){
 var c=buscaPais(n);
 if(c){this.mem.pais=c;this.rap.innerHTML='';this.fase='libre';out.push(this.paisOk());if(fin)return {txt:out,fin:true};out.push(this.siguientePregunta(true));return {txt:out};}
 if(!this.mem.edad&&/^\d{1,2}( anos| anitos)?$/.test(n)&&T._limpiaEdad(n)){this.mem.edad=T._limpiaEdad(n);out.push(this.edadOk());if(fin)return {txt:out,fin:true};out.push(this.elige(PIDE_PAIS));var s2=this;this.t(function(){s2.selectorPais();},60);return {txt:out};}
 if(detectaGenero(n)&&!buscaPais(n)){out.push(this.elige(GENERO_OK));if(fin)return {txt:out,fin:true};out.push(this.elige(PIDE_PAIS));var s3=this;this.t(function(){s3.selectorPais();},60);return {txt:out};}
 this.intentosPais++;
 if(this.intentosPais<2){out.push(this.elige(PAIS_OTRA));if(fin)return {txt:out,fin:true};return {txt:out};}
 this.mem.pais='OTRO';this.rap.innerHTML='';this.fase='libre';out.push(this.paisOk());if(fin)return {txt:out,fin:true};out.push(this.siguientePregunta(true));return {txt:out};
};
C.ponPais=function(c){this.mem.pais=c;this.fase='libre';this.escribe([this.paisOk(),this.siguientePregunta(true)]);};

C.siguientePregunta=function(primera){ var r=this._sigPregunta(primera); this.marcaCtx(r); if(r)this.ultimaQ=r; return r; };
C.marcaCtx=function(q){ if(!q)return; if(this.ctx==='reno')this.ctx=/montar/.test(q)?'reno':'renoCual'; };
C._sigPregunta=function(primera){
 var m=this.mem,self=this;
 if(primera&&!m.preg.deseos&&!m.deseos.length){m.preg.deseos=1;this.ctx='deseos';return this.elige(PREG.deseos.q);}
 if(m.elfoHablado){var le=ELF_ORDEN.filter(function(k){return !m.preg[k]&&!(k==='elfoNombre'&&m.elfo&&m.elfo.nombre);});
  if(le.length&&Math.random()<0.9){var ke=le[0];m.preg[ke]=1;this.ctx=ke;return this.elige(ELF_PREG[ke].q);}}
 if(m.mascota&&!m.mascota.nombre&&!m.mascota.plural&&!m.preg.mascotaNombre){m.preg.mascotaNombre=1;this.ctx='mascotaNombre';return this.elige(MASCOTA_NOMBRE);}
 if(!this.ordenSes){var rs=ORDEN_PREG.slice(1);for(var ii=rs.length-1;ii>0;ii--){var jj=Math.floor(Math.random()*(ii+1));var tt=rs[ii];rs[ii]=rs[jj];rs[jj]=tt;}this.ordenSes=['deseos'].concat(rs);}
 var lista=this.ordenSes.filter(function(k){if(m.preg[k]||m.temas[k])return false;if(k==='deseos'&&m.deseos.length)return false;if(k==='mascota'&&m.mascota)return false;if(k==='hermanos'&&m.hermanos.length)return false;return true;});
 if(!lista.length){this.ctx=null;return '';}
 var k=Math.random()<0.6?lista[0]:al(lista.slice(0,4));
 m.preg[k]=1;this.ctx=k;return this.elige(PREG[k].q);
};
C.memoria=function(){
 var m=this.mem,claves=[];
 if(m.elfo&&!m.memo.elfo)claves.push('elfo');
 if(m.mascota&&!m.memo.mascota)claves.push('mascota');
 if(m.deseos.length&&!m.memo.deseos)claves.push('deseos');
 if(m.hermanos.length&&!m.memo.hermanos)claves.push('hermanos');
 if(m.edad&&!m.memo.edad&&m.edad<=12)claves.push('edad');
 if(dePais(m.pais)&&!m.memo.pais)claves.push('pais');
 if(m.nombre&&!m.memo.nombre)claves.push('nombre');
 if(!claves.length)return '';var k=al(claves);m.memo[k]=1;return this.elige(MEMO[k]);
};
C.libre=function(o,n,out,fin){
 var m=this.mem,self=this,ctx=this.ctx,dicho='',tema=null,memoHecha=false,enContexto=false,protesta=false,sinPregunta=false,keepCtx=null,preguntada=false;
 this.ctx=null; var avisoPend=this.avisoPend; this.avisoPend=false;
 n=n.replace(/^(bueno |pues |yo )?(creo que|supongo que|pienso que|diria que)\s+(?=(si|no)\b)/,'');
 if(!ctx&&this.ultCtx&&!m.pregHechaDespues)ctx=null;
 var ctxPrev=ctx||this.ultCtx||'';
 var antesMascota=m.mascota&&m.mascota.tipo, antesH=m.hermanos.length;
 this.aprende(o,n);
 var repetido=n===m.ult&&n.length>3; m.ult=n;
 var esPreg=esPregunta(o,n);
 if(repetido)dicho=this.elige(REPE);
 else if(soloEmoji(o))dicho=this.elige(EMOJI);
 else if(sinSentido(o,n))dicho=this.elige(NOSENTIDO);
 if(!dicho&&YA_DICHO.test(n)&&n.split(' ').length<=8){
  var prevO=this.prevO||'', cM=/^mascota/.test(ctxPrev||'');
  if(cM&&m.mascota&&!m.mascota.nombre){var nn=this.nombresMascotas(prevO);if(nn.length){m.mascota.nombre=nn.join(', ').replace(/, ([^,]*)$/,' y $1');}}
  var rec=cM&&m.mascota&&m.mascota.nombre?(' Es verdad, '+m.mascota.nombre+'. ¡Qué nombres tan bonitos!'):' Es verdad, me lo habías contado. ¡Qué despiste el mío!';
  dicho=this.elige(PERDON)+rec;enContexto=true;m.temas[cM?'mascota':(ctxPrev||'x')]=1;if(cM){m.preg.mascota=1;m.preg.mascotaNombre=1;}
 }
 if(!dicho&&PROTESTA.test(n)){protesta=true;var cprot=/\b(montar|trineo)\b/.test(n)?'reno':/\belf/.test(n)?'elfoLugar':ctxPrev; if(cprot==='reno'&&!/montar/.test(ctxPrev||'')&&ctxPrev!=='reno'){} dicho=this.elige(PERDON)+' '+(cprot&&CLARIF[cprot]?CLARIF[cprot]:cprot&&/^elfo/.test(cprot)?ELF_PREG[cprot].clarif:this.elige(ACLARA_SIN));sinPregunta=true;enContexto=true;}
 if(!dicho&&this.esDespedida(o,n)){
   out.push(this.respuestaDespedida(n,false));
   return {txt:out,despedida:true,final:false};}
 if(!dicho&&!protesta){var so=this.sorpresaOtro(o,n);if(so){dicho=so;enContexto=true;}}
 /* r44 · tras el aviso de que pronto se va, un «no» es una despedida tranquila */
 if(!dicho&&avisoPend&&/^(no|nop|nada|no nada|nada mas|no gracias|no gracias santa|no papa noel|ya esta|eso es todo|no nada mas|no ya esta)$/.test(n.replace(/[¿?¡!.,;:]+/g,' ').replace(/\s+/g,' ').trim())){out.push(this.respuestaDespedida(n,false));return {txt:out,despedida:true,final:false};}
 /* r44 · preguntas a Papá Noel («¿cuál es tu color favorito?») y preguntas de vuelta («¿y el tuyo?») */
 var spTema=null;
 if(!dicho&&!protesta&&/^que (te diviertas|lo pases bien|lo pases genial|te vaya bien|tengas (un )?buen dia|tengas (una )?(feliz|buena) navidad|tengas suerte|tengas buen viaje|tengas un buen viaje|disfrutes)\b/.test(n.replace(/[¿?¡!.,;:]+/g,' ').trim())){dicho=this.elige(['¡Muchas gracias{nm}! Igualmente para ti, que lo pases genial.','¡Ay, gracias, corazón! Con un deseo tan bonito, seguro que hoy en el taller todo sale de maravilla.']).replace(/\{nm\}/g,m.nombre?', '+m.nombre:'');enContexto=true;}
 if(!dicho&&!protesta){var sp=this.preguntaSanta(o,n,ctx);if(sp){dicho=sp.r;enContexto=true;spTema=sp.tema;if(sp.reask){sinPregunta=true;keepCtx=ctx;}}}
 /* r44 · respuesta a «si pudieras hacerle un regalo a alguien» */
 if(!dicho&&!protesta&&ctx==='regalarOtro'&&!esPreg&&!NO_RE.test(n)&&!NOSE_RE.test(n)){var rgp=this.regaloPara(n);if(rgp){dicho=rgp;enContexto=true;m.temas.regalarOtro=1;}}
 /* elfos y elfas que viajan a las casas */
 var marca=R_MARCA.test(n), hablaElfo=(R_ELFOS.test(n)||marca)&&!/\b(taller)\b/.test(n);
 var subAct=(!hablaElfo&&m.elfoHablado&&this.n-(m.elfoUlt||0)<=3)?subElfo(n):'';
 if(!dicho&&!protesta&&!hablaElfo&&((ctx&&/^elfo/.test(ctx))||(subAct&&SUB_FUERTES[subAct]))){
  var er=this.respondeElfoCtx(ctx||'',o,n); if(er){dicho=er;enContexto=true;m.elfoHablado=true;}
 }
 if(!dicho&&hablaElfo&&!protesta){dicho=this.respondeElfo(o,n,marca);enContexto=true;m.elfoHablado=true;m.temas.elfos=1;}
 /* respuesta a la pregunta anterior */
 if(!dicho&&ctx==='mascotaNombre'&&m.mascota&&!m.mascota.nombre&&!subElfo(n)&&!R_ELFOS.test(n)){var w=o.replace(/^(se llama|es|pues)\s+/i,'').split(/[\s,.!]+/)[0];if(w&&w.length<=15&&!NO_NOMBRE.test(pl(w))&&!T._tieneFea(w)){m.mascota.nombre=T._limpiaNombre(w);if(m.mascota.nombre){dicho=this.elige(MASCOTA_NOMBRE_OK);m.memo.mascota=0;}}}
 if(!dicho&&ctx&&!protesta&&ctx==='mascotaNombrePl'&&m.mascota){var nms=(o.match(/[A-ZÁÉÍÓÚÑ][a-záéíóúüñ]{1,14}/g)||[]).filter(function(x){return !NO_NOMBRE.test(pl(x))&&!T._tieneFea(x);});
  if(nms.length){dicho=nms.length>1?'¡'+nms.slice(0,4).join(', ').replace(/, ([^,]*)$/,' y $1')+'! Qué nombres tan bonitos, y qué gracia que sean tantos.':'¡'+nms[0]+'! Qué nombre tan bonito.';enContexto=true;m.temas.mascota=1;}}
 if(!dicho&&ctx&&!protesta){var itemD=false;
  if(ctx==='deseos'){var dz0=this.deseos(o,n,true);itemD=dz0.lista.some(function(x){return !/(sorpresa|^un monton|^montones|muchas cosas|^cosas|^todo|^nada|^algo|muchisim|de todo|mil cosas|lo que (quieras|tu))/.test(pl(x));});}
  var fr=this.respondeForma(ctx,o,n,itemD);
  if(fr){dicho=fr.r;enContexto=true;m.temas[ctx]=1;if(ctx==='deseos')m.preg.deseos=1;if(fr.ctx){this.ctx=fr.ctx;preguntada=true;}else if(fr.k){sinPregunta=true;keepCtx=ctx;}}}
 if(!dicho&&!(OPEN_CTX[ctx]&&!/\b(quiero|pido|pedir|pedirte|me gustaria que me|deseo|traeme|regalame|me traigas)\b/.test(n))){var dz=this.deseos(o,n,ctx==='deseos'||ctx==='regalos');
  if((dz.lista.length||dz.bonito)&&!/\?\s*$/.test(o)&&!/^(tienes|eres|como|que|donde|cuantos|cuantas|puedes|sabes)\b/.test(n)){m.temas.deseos=1;m.preg.deseos=1;
   if(dz.lista.length){dz.lista.forEach(function(x){if(m.deseos.indexOf(x)<0)m.deseos.push(x);});var ln=pl(dz.lista.join(' '));
    if(/\b(perr|gat|conej|hamster|tortuga|mascota|cachorr|pez|poni|caballo)/.test(ln)&&!antesMascota)dicho=this.elige(DESEO_ANIMAL);
    else if(/\b(movil|tablet|consola|ordenador|play|playstation|switch|nintendo|iphone|telefono|xbox)/.test(ln+' '+n))dicho=this.elige(DESEO_R)+' '+this.elige(DESEO_PANTALLA);
    else if(dz.lista.length>=4)dicho=this.elige(DESEO_MUCHOS);
    else dicho=this.elige(DESEO_R);
    m.memo.deseos=1;}
   else dicho=this.elige(DESEO_BONITO);}}
 if(!dicho&&m.mascota&&m.mascota.tipo!==antesMascota){dicho=this.elige(MASCOTA_R);m.memo.mascota=1;m.temas.mascota=1;m.preg.mascota=1;}
 if(!dicho&&m.hermanos.length>antesH){dicho=this.elige(HERMANO_R);m.temas.hermanos=1;m.preg.hermanos=1;m.memo.hermanos=1;}
 if(!dicho&&ctx&&CLARIF[ctx]&&/^(ok|okey|okay|vale|bien|mmm+|mm+|hm+|hmm+|ah|aha|genial|guay|uf|jo|vale vale|bueno)$/.test(n)){
  var mmT=/^(mm+|mmm+|hm+|hmm+|uf|jo|ah|aha)$/.test(n);
  if(!m.clarifDicha)m.clarifDicha={};
  if(!m.clarifDicha[ctx]){m.clarifDicha[ctx]=1;protesta=true;dicho=this.elige(mmT?ACK_PREF_MM:ACK_PREF_OK)+CLARIF[ctx];sinPregunta=true;enContexto=true;}
  else{dicho=this.elige(mmT?ACK_MM:ACK_OK);}
 }
 if(!dicho&&ctx&&CTXQ[ctx]&&!esPregCtxSkip(n)){var ntt=n.replace(/\b(papa noel|papa noelito|santa claus|santa)\b/g,' ');var otro=this.otroTema(ntt,n,o,ctx)||(this.mem.mascota&&this.mem.mascota.tipo!==antesMascota)||(this.mem.hermanos.length>antesH);var rc=this.respondeCtx(ctx,o,n,esPreg,otro);if(rc){dicho=rc;enContexto=true;m.temas[ctx]=1;if(/^(si|s[ií])/.test(n)&&ctx==='mascota'){} if(ctx==='mascota'&&SI_RE.test(n)&&!ACK_RE.test(n)&&n.split(' ').length<=3)this.ctx='mascotaTipo';if(ctx==='hermanos'&&SI_RE.test(n)&&n.split(' ').length<=3)this.ctx='hermanosNom';if(ctx==='deporte'&&SI_RE.test(n)&&n.split(' ').length<=3)this.ctx='deporteCual';}}
 if(!dicho&&ctx&&PREG[ctx]){var p=PREG[ctx];
  if(p.si&&R_SI.test(n)&&n.split(' ').length<=5){dicho=this.elige(p.si);if(ctx==='mascota')this.ctx='mascotaTipo';if(ctx==='hermanos')this.ctx='hermanosNom';if(ctx==='deporte')this.ctx='deporteCual';m.temas[ctx]=1;}
  else if(p.no&&R_NO.test(n)&&n.split(' ').length<=6){dicho=this.elige(p.no);m.temas[ctx]=1;}}
 var nt=n.replace(/\b(papa noel|papa noelito|santa claus|santa)\b/g,' ');
 if(!dicho){for(var i=1;i<TEMAS.length;i++){if(TEMAS[i].re.test(nt)&&TEMAS[i].r.length){tema=TEMAS[i];break;}}
  if(tema){dicho=this.elige(tema.r);m.temas[tema.id]=1;if(tema.id==='renos'||tema.id==='trineo')m.renoUlt=this.n;if(tema.q)m.temas[tema.q]=m.temas[tema.q]||0;}}
 if(!dicho&&ACK_RE.test(n))dicho=this.elige(ACK);
 if(!dicho&&ctx==='deseos'&&!esPreg){if(!m.deseoSinObj)m.deseoSinObj=0;m.deseoSinObj++;
  if(m.deseoSinObj<=2){dicho=this.elige(DESEO_SIN_OBJETO);sinPregunta=true;keepCtx='deseos';enContexto=true;}
  else{dicho=this.elige(['Vale, no pasa nada. Cuando se te ocurra algo, me lo cuentas.','Sin prisa, ya me lo contarás.']);enContexto=true;}}
 if(!dicho&&ctx&&RESP_A[ctx]&&!esPreg){dicho=this.elige(RESP_A[ctx]);m.temas[ctx]=1;}
 if(!dicho&&ctx==='hermanosNom'){var hn=o.split(/[\s,.!y]+/).filter(function(x){return /^[A-ZÁÉÍÓÚÑ]/.test(x)&&!NO_NOMBRE.test(pl(x));});if(hn.length){m.hermanos=hn.length>1?[{t:'hermanos',n:''},{t:'',n:''}]:[{t:'',n:T._limpiaNombre(hn[0])}];dicho=hn.length>1?'¡Qué nombres tan bonitos! Un abrazo para todos.':'¡'+T._limpiaNombre(hn[0])+'! Qué nombre tan bonito. Dale un abrazo de mi parte.';m.memo.hermanos=1;}}
 if(!dicho&&ACK_RE.test(n))dicho=this.elige(ACK);
 var tras=this.trasSerio>0; if(this.trasSerio>0)this.trasSerio--;
 if(!dicho&&esPreg&&!tras){dicho=this.elige(FALLBACK_PREG);if(ctxPrev&&CLARIF[ctxPrev]&&Math.random()<0.7)dicho+=' '+CLARIF[ctxPrev];sinPregunta=true;}
 if(!dicho)dicho=this.elige(tras?CUIDA_TRAS:FALLBACK);
 if(!dicho&&false)dicho='';
 out.push(dicho);
 if(fin)return {txt:out,fin:true};
 /* recuerdo de algo que ha contado */
 var fueFallback=!tema&&!enContexto;
 if(!tras&&!protesta&&!enContexto&&!fueFallback&&Math.random()<0.4){var mem=this.memoria();if(mem){out[out.length-1]+=' '+mem;}}
 /* siguiente pregunta */
 var q='';
 if(preguntada||this.ctx==='mascotaTipo')q='';
 else if(this.ctx==='hermanosNom'||this.ctx==='deporteCual')q='';
 else if(sinPregunta){q='';var cp=/\b(montar|trineo)\b/.test(n)&&protesta?'reno':ctxPrev;this.ctx=keepCtx||(protesta&&cp&&(CTXQ[cp]||ELF_PREG[cp])?cp:null);}
 else if(tema&&tema.q&&PREG[tema.q]&&!m.preg[tema.q]&&Math.random()<0.6){m.preg[tema.q]=1;this.ctx=tema.q;q=this.elige(PREG[tema.q].q);this.marcaCtx(q);}
 else q=this.siguientePregunta(false);
 if(!fin&&!this.avisoPrevio&&this.limite-(this.nCharla||0)<=2&&this.limite-(this.nCharla||0)>0){
  this.avisoPrevio=true; q=this.elige(AVISO_PREVIO).replace(/\{n\}/g,m.nombre||'cariño'); this.ctx=null; this.avisoPend=true;}
 if(q)out.push(q);
 if(ctx)this.ultCtx=ctx; if(q)this.ultCtx=this.ctx||this.ultCtx;
 var tcz=spTema||ctx||(tema&&(tema.q||tema.id))||null; if(tcz){this.temaCharla=tcz;this.temaCharlaN=this.n;}
 this.prevO=o;
 return {txt:out};
};

/* ===== v12 · contexto de las preguntas ===== */
/* ===== r44 · Papá Noel contesta a sus propias preguntas favoritas y a las preguntas de vuelta ===== */
var SANTA_FAV={
 color:['Mi color favorito es el rojo de mi traje, claro. Y también me encantan el verde de los elfos y las elfas y el blanco de la nieve.','¡El rojo, como mi traje! Aunque el verde de los elfos y las elfas y el blanco de la nieve me gustan muchísimo también.'],
 comida:['Me chiflan las galletas de jengibre y el chocolate caliente, y sobre todo las galletas con canela que hace Mamá Noel. ¡Mmm!','Lo que más me gusta son las galletas con canela de Mamá Noel, mojadas en un chocolate bien calentito. ¡Y las de jengibre!'],
 animal:['Mis animales favoritos son los renos, sobre todo Rodolfo con su nariz roja. Y también los osos polares que viven cerquita del taller.','¡Los renos! Rodolfo es muy especial. Y los osos polares del Polo Norte, que a veces vienen a pedirnos galletas.'],
 juego:['Lo que más me gusta es hacer muñecos de nieve y jugar con los renos, los elfos y las elfas. ¡Al escondite siempre me pillan por la barriga!','En mi tiempo libre hago muñecos de nieve y juego con los renos, los elfos y las elfas. ¡Nos lo pasamos en grande!'],
 deporte:['Mi deporte favorito es pasear en trineo por el cielo estrellado. Y jugar en la nieve con los elfos y las elfas, que corren muchísimo.','¡Volar en trineo! Y las carreras en la nieve con los elfos y las elfas, aunque siempre me ganan.'],
 cancion:['Me encantan los villancicos. Los cantamos en el taller mientras los elfos y las elfas envuelven regalos, y los renos mueven las orejas al ritmo.'],
 cuento:['Mis favoritos son los cuentos de Navidad que Mamá Noel me lee junto a la chimenea, con una manta y un chocolate caliente.'],
 peli:['Me encantan las películas de Navidad. Las vemos junto a la chimenea con los elfos y las elfas, con chocolate caliente y mantas.'],
 dibujo:['A mí me encanta dibujar mapas del cielo para no perderme con el trineo. ¡Y los elfos y las elfas pintan los juguetes de mil colores!'],
 cole:['Yo fui a la escuela del Polo Norte, y lo que más me gustaba era la clase de construir juguetes. ¡Y el recreo en la nieve!'],
 hermanos:['Yo no tengo hermanos, pero los elfos y las elfas del taller son como mi gran familia. ¡Somos un montón!'],
 mascota:['Mis animalitos son los renos. Les doy zanahorias cada mañana y Rodolfo siempre quiere una más.'],
 navidad:['Lo que más me gusta de la Navidad es ver la ilusión de los niños y las niñas. Y la noche del 24, cuando vuelo por el cielo repartiendo magia.'],
 nochebuena:['En Nochebuena yo estoy volando con mis renos por todo el mundo. Y cuando vuelvo, Mamá Noel me espera con un chocolate calentito.'],
 nieve:['Mi estación favorita es el invierno, ¡claro! Con mucha nieve para hacer muñecos y deslizarme en trineo.'],
 reno:['¡Uy, los quiero a todos! Pero Rodolfo es muy especial, con esa nariz roja que nos guía cuando hay niebla.'],
 renosNombres:['Mis renos se llaman Rodolfo, Cometa, Cupido, Trueno, Relámpago, Bailarín y Danzarín, y hay alguno más. ¡Rodolfo es el que guía con su nariz roja!'],
 amigos:['Mis mejores amigos son Mamá Noel, los renos y los elfos y las elfas del taller. ¡Nos reímos muchísimo juntos!'],
 superpoder:['Mi superpoder es la magia de la Navidad, que me deja visitar todas las casas en una sola noche.'],
 regalo:['A mí me encantaría regalarle a Mamá Noel una manta nueva bien calentita. Y lo que más deseo es que todos los niños y las niñas tengan una Navidad feliz.'],
 arbol:['En el Polo Norte tenemos un árbol gigante con una estrella dorada en la punta, y lo decoran los elfos y las elfas.'],
 viaje:['Mi viaje favorito es el de Nochebuena, volando con los renos por encima de todas las casas del mundo.'],
 mayor:['Yo quiero seguir siendo Papá Noel toda la vida, ¡es el trabajo más bonito del mundo!'],
 elfos:['Me encantaría que vinieras al taller un día. Los elfos y las elfas te enseñarían a envolver regalos con lazos dorados.'],
 generico:['A mí me encanta todo lo que tiene que ver con la Navidad, los renos, la nieve y los elfos y las elfas del taller.']
};
var FAV_DE={color:'color',animalFav:'animal',animalesPolo:'animal',mascota:'mascota',mascotaTipo:'mascota',mascotaNombre:'mascota',juego:'juego',juegos:'juego',musica:'cancion',cancion:'cancion',lectura:'cuento',cuento:'cuento',arte:'dibujo',dibujo:'dibujo',comida:'comida',comidaSanta:'comida',galletas:'comida',deporte:'deporte',deporteCual:'deporte',peli:'peli',cole:'cole',hermanos:'hermanos',hermanosNom:'hermanos',navidad:'navidad',nochebuena:'nochebuena',nieve:'nieve',estacion:'nieve',reno:'reno',renoCual:'reno',renos:'reno',amigos:'amigos',superpoder:'superpoder',regalarOtro:'regalo',deseos:'regalo',regalos:'regalo',arbol:'arbol',viaje:'viaje',mayor:'mayor',elfos:'elfos',elfoTaller:'elfos'};
var FAV_FEM={comida:1,peli:1,cancion:1};
/* preguntas directas a Papá Noel, se miran antes que los temas generales */
var SANTA_PREG=[
 ['renosNombres',/\b(como se llaman (tus|los) renos|nombres? de (tus|los) renos|cuantos renos tienes)\b/],
 ['color',/\b(tu color( favorito| preferido)?|que colou?r te gusta|que color es el que mas te gusta|cual es el color que mas te gusta|de que color te gusta|te gusta el color)\b/],
 ['comida',/\b(tu comida( favorita| preferida)?|tu plato favorito|tu postre favorito|que te gusta comer|que te gusta mas comer|que es lo que mas te gusta comer|que comes|que cenas|que desayunas|que comida te gusta)\b/],
 ['animal',/\b(tu animal( favorito| preferido)?|que animal te gusta|que animales te gustan|cual es el animal que mas te gusta)\b/],
 ['deporte',/\b(tu deporte( favorito| preferido)?|que deporte te gusta|que deportes te gustan|haces deporte|te gusta el futbol)\b/],
 ['peli',/\b(tu peli( favorita)?|tu pelicula( favorita)?|que peli te gusta|que pelicula te gusta|que pelis te gustan|que peliculas te gustan|tus dibujos favoritos|que dibujos te gustan)\b/],
 ['cancion',/\b(tu cancion( favorita)?|tu villancico( favorito)?|que cancion te gusta|que canciones te gustan|que musica te gusta|te gusta cantar|te gusta bailar)\b/],
 ['cuento',/\b(tu cuento( favorito)?|tu libro( favorito)?|que cuento te gusta|que libro te gusta|que cuentos te gustan|te gusta leer)\b/],
 ['reno',/\b(tu reno( favorito| preferido)|cual es tu reno|que reno te gusta)\b/],
 ['juego',/\b(a que te gusta jugar|a que te gusta mas jugar|a que juegas|tu juego( favorito| preferido)?|tu juguete( favorito| preferido)?|que haces en tu tiempo libre|que haces cuando no trabajas|que haces para divertirte|te gusta jugar)\b/],
 ['nieve',/\b(tu estacion favorita|que estacion te gusta)\b/],
 ['superpoder',/\b(tu superpoder|que superpoder tienes)\b/],
 ['navidad',/\b(que es lo que mas te gusta de la navidad|que te gusta mas de la navidad)\b/],
 ['edadSanta',/\b(cuantos anos tienes|que edad tienes|cuando naciste)\b/],
 ['casa',/\b(donde vives|donde esta tu casa|como es tu casa)\b/],
 ['generico',/\btu \w+ (favorit[oa]|preferid[oa])\b/]];
var YTU_SOLO=/^(y\s+(tu|a ti|tu que|tu cual|a ti que|usted|vos)|(y\s+)?(el tuyo|la tuya|los tuyos|las tuyas|cual es el tuyo|cual es la tuya|el tuyo cual es|la tuya cual es|cual te gusta a ti|que te gusta a ti|tu que|y tu que))(\s+(santa|papa noel|papa noelito|santa claus))?$/;
var YTU_FIN=/(^|\s)(y (a )?ti|y tu|y el tuyo|y la tuya|y los tuyos|y las tuyas)(\s+(santa|papa noel))?$/;
var REGALO_PARA=['¡Qué detalle tan bonito para {q}! Pensar en los demás es la magia más grande de la Navidad.','¡Ay, qué regalo tan precioso para {q}! Se nota que tienes un corazón enorme, y eso me ha llegado al alma.','¡Qué idea tan bonita! Seguro que a {q} le haría muchísima ilusión. Los elfos y las elfas se han emocionado al leerlo.'];
C.temaFav=function(k){return k&&FAV_DE[k]?FAV_DE[k]:null;};
C.reAsk=function(pre){var q=this.ultimaQ||'';if(!q)return '';if(q.charAt(0)!=='¿'&&q.lastIndexOf('¿')>0)q=q.slice(q.lastIndexOf('¿'));q=q.replace(/^(¿)(Y |Y dime, |Cuéntame, |Pero dime, )?(.)/,function(_,a,y,c){return a+c.toLowerCase();});return q.charAt(0)==='¿'?pre+q:'';};
C.preguntaSanta=function(o,n,ctx){
 var nq=n.replace(/[¿?¡!.,;:]+/g,' ').replace(/\b(papa noel|papa noelito|santa claus|santa)\b/g,' ').replace(/\s+/g,' ').trim(), k=null, tema=null;
 for(var i=0;i<SANTA_PREG.length;i++){if(SANTA_PREG[i][1].test(nq)){k=SANTA_PREG[i][0];break;}}
 var r='';
 if(k){
  if(k==='edadSanta'||k==='casa'){for(var j=0;j<TEMAS.length;j++)if(TEMAS[j].id===k){r=this.elige(TEMAS[j].r);break;}}
  else r=this.elige(SANTA_FAV[k]);
  tema=k==='animal'?'animalFav':k==='renosNombres'?'reno':k;
 } else {
  var solo=YTU_SOLO.test(nq), fin=!solo&&YTU_FIN.test(nq)&&nq.split(' ').length<=14;
  if(!solo&&!fin)return null;
  var t=null, actual=this.temaFav(ctx);
  if(solo){
   var previo=(this.temaCharlaN!=null&&this.n-this.temaCharlaN<=2)?this.temaFav(this.temaCharla):null;
   t=previo||actual;
   if(previo&&actual&&previo!==actual){var fem=/\b(la tuya|las tuyas)\b/.test(nq), masc=/\b(el tuyo|los tuyos)\b/.test(nq);
    if(fem&&!FAV_FEM[previo]&&FAV_FEM[actual])t=actual; else if(masc&&FAV_FEM[previo]&&!FAV_FEM[actual])t=actual;}
  } else {
   var resto=nq.replace(YTU_FIN,'').trim();
   for(var x=1;x<TEMAS.length;x++){if(TEMAS[x].re.test(resto)&&FAV_DE[TEMAS[x].id]){t=FAV_DE[TEMAS[x].id];break;}}
   t=actual||t;
   if(ctx&&RESP_A[ctx]){r=this.elige(RESP_A[ctx])+' ';}
  }
  if(!t)t='generico';
  r+=this.elige(SANTA_FAV[t]||SANTA_FAV.generico);
  tema=t;
  if(fin){return {r:r,tema:ctx||tema,reask:false};}
 }
 var reask=false;
 if(ctx&&(CTXQ[ctx]||PREG[ctx])&&this.ultimaQ){
  var mismo=this.temaFav(ctx)===(FAV_DE[tema]||tema);
  var rq=this.reAsk(mismo?'Y tú, ':this.elige(['Pero cuéntame, ','Y ahora dime tú, ','Y volviendo a lo de antes, ']));
  if(rq){r+=' '+rq;reask=true;}
 }
 return {r:r,tema:tema,reask:reask};
};
C.regaloPara=function(n){
 var mm=n.match(new RegExp('\\b'+FAM_RE+'\\b')), q=mm?FAM_NOMBRE[mm[1]]:'';
 if(q)return this.elige(REGALO_PARA).replace(/\{q\}/g,q);
 var nq=n.replace(/[¿?¡!.,;:]+/g,' ').trim(); if(EXCLAM_RE.test(nq)||nq.split(/\s+/).length<2)return '';
 return this.elige(RESP_A.regalarOtro);
};
var CLARIF={
 deseos:'Te preguntaba qué te gustaría pedir esta Navidad. ¡Cuéntamelo, que lo apunto en mi libreta!',
 mascota:'Te preguntaba si tienes alguna mascota en casa, como un perro, un gato o un pececito.',
 mascotaTipo:'Te preguntaba qué animalito tienes y cómo se llama.',
 mascotaNombre:'Te preguntaba cómo se llama tu mascota.',
 hermanos:'Te preguntaba si tienes hermanos o hermanas.',
 hermanosNom:'Te preguntaba cómo se llaman tus hermanos o hermanas.',
 portarse:'Te preguntaba qué tal te has portado este año, si has ayudado en casa y has sido amable.',
 cole:'Te preguntaba qué es lo que más te gusta del cole.',
 comida:'Te preguntaba cuál es tu comida favorita.',
 juego:'Te preguntaba a qué te gusta más jugar.',
 deporte:'Te preguntaba si te gusta algún deporte.',
 deporteCual:'Te preguntaba qué deporte te gusta.',
 arbol:'Te preguntaba si ya habéis puesto el árbol de Navidad en casa.',
 galletas:'Te preguntaba si me vas a dejar galletas y leche en Nochebuena.',
 nieve:'Te preguntaba si ha nevado alguna vez donde vives.',
 reno:'Te preguntaba si te gustaría montar en mi trineo con los renos.',
 renoCual:'Te preguntaba cuál es tu reno favorito.',
 nochebuena:'Te preguntaba con quién vas a pasar la Nochebuena.',
 amigos:'Te preguntaba si tienes un mejor amigo o una mejor amiga.',
 color:'Te preguntaba cuál es tu color favorito.',
 elfos:'Te preguntaba si te gustaría ser elfo o elfa por un día en el taller.',
 navidad:'Te preguntaba qué es lo que más te gusta de la Navidad.',
 dibujo:'Te preguntaba si te gusta dibujar o pintar.',
 magia:'Te preguntaba si tú crees en la magia de la Navidad.'
};
var CTXQ={
 deseos:{tema:'lo que quieres pedir',
  si:['¡Claro que sí! Cuéntame qué te gustaría pedir y lo apunto en mi libreta mágica. Aunque ya sabes, la magia es la que decide.'],
  no:['No pasa nada si no sabes qué pedir. A veces lo más bonito de la Navidad es la sorpresa.'],
  pre:['¡Claro! Puedes pedirme lo que quieras, y yo se lo contaré a la magia de la Navidad. No puedo prometer nada, pero lo pensaré con mucho cariño.'],
  otr:['¡Qué ilusión! Lo apunto en mi libreta, aunque ya sabes que la magia es la que decide.']},
 mascota:{tema:'tu mascota',
  si:['¡Qué bien! ¿Qué animalito es y cómo se llama?'],
  no:['No pasa nada, los renos te mandan saludos igualmente. ¡Ellos pueden ser tus mascotas del Polo Norte!'],
  pre:['¡Claro! Si tienes mascota, cuéntame cuál es y cómo se llama. Y si no tienes, también está bien.'],
  otr:['¡Qué bonito! Los animales nos dan muchísimo cariño.']},
 mascotaTipo:{tema:'tu mascota',
  si:['¡Qué bien! ¿Y qué animalito es?'],no:['No pasa nada, ¡los renos te mandan saludos igualmente!'],
  pre:['¡Claro! Cuéntame qué animalito es y cómo se llama.'],otr:['¡Qué bonito! Los animales nos dan muchísimo cariño.']},
 mascotaNombre:{tema:'el nombre de tu mascota',
  si:[],no:['No pasa nada, a veces las mascotas tienen nombres secretos. ¡Jo, jo, jo!'],
  pre:['¡Claro que puedes! ¿Cómo se llama?'],otr:['¡Qué bonito! Seguro que tu mascota es muy especial.']},
 hermanos:{tema:'tus hermanos',
  si:['¡Qué bonito! ¿Cómo se llaman?'],
  no:['Pues seguro que tienes primos, amigos o amigas que son casi como hermanos. ¡Y siempre me tienes a mí!'],
  pre:['¡Claro que puedes contármelo! ¿Tienes hermanos o hermanas?'],
  otr:['¡Qué bonito! Un abrazo enorme para tu familia.']},
 hermanosNom:{tema:'tus hermanos',si:[],no:[],pre:['¡Claro! ¿Cómo se llaman?'],otr:['¡Qué bonito! Un abrazo enorme para tu familia.']},
 portarse:{tema:'cómo te has portado',
  si:['¡Eso me encanta! Ayudar en casa y ser amable es la mejor magia.'],
  no:['No pasa nada, todavía hay tiempo de ayudar un poquito. ¡Tú puedes!'],
  pre:['¡Claro! Cuéntame, ¿has ayudado en casa o has sido amable con los demás?'],
  otr:['Me alegra que me lo cuentes. Lo importante es intentarlo cada día.']},
 cole:{tema:'el cole',
  si:['¡Qué bien que te guste! ¿Y qué es lo que más te gusta?'],
  no:['A veces cuesta, pero seguro que hay algo que te gusta, aunque sea el recreo. ¡Jo, jo, jo!'],
  pre:['¡Claro! Cuéntame qué es lo que más te gusta del cole, aunque sea el recreo.'],
  otr:['¡Qué bien! Aprender cosas que te gustan es lo mejor.']},
 comida:{tema:'tu comida favorita',
  si:['¡Qué bien! ¿Y cuál es tu comida favorita?'],no:['No pasa nada, seguro que hay algo que te gusta comer.'],
  pre:['¡Claro! ¿Cuál es tu comida favorita?'],
  otr:['¡Mmm, qué rico! Se lo diré a Mamá Noel, a ver si aprende a hacerlo.']},
 juego:{tema:'tus juegos',
  si:['¡Genial! ¿Y a qué te gusta jugar?'],no:['No pasa nada, hay mil cosas divertidas que hacer.'],
  pre:['¡Claro! ¿A qué te gusta más jugar?'],
  otr:['¡Qué divertido! Algún día jugaré a eso con los elfos y las elfas.']},
 deporte:{tema:'el deporte',
  si:['¡Genial! ¿Y cuál es tu deporte favorito?'],no:['No pasa nada, hay mil formas de divertirse y moverse.'],
  pre:['¡Claro! ¿Qué deporte te gusta?'],otr:['¡Genial! Moverse y jugar es muy bueno para estar {g:sano}.']},
 deporteCual:{tema:'el deporte',si:[],no:[],pre:['¡Claro! ¿Qué deporte haces?'],otr:['¡Genial! Sigue así, {g:campeon}.']},
 arbol:{tema:'el árbol de Navidad',
  si:['¡Seguro que ha quedado precioso! Los renos lo verán desde el cielo.'],
  no:['¡Pues todavía hay tiempo! Poner el árbol en familia es de lo más bonito.'],
  pre:['¡Claro! ¿Ya habéis puesto el árbol en casa? ¿Cómo es?'],
  otr:['¡Qué bonito! Los árboles de Navidad llenan las casas de luz y de ilusión.']},
 galletas:{tema:'las galletas de Nochebuena',
  si:['¡Bien! Rodolfo y yo te lo agradecemos muchísimo.'],
  no:['No pasa nada, con tu cariño ya tengo suficiente.'],
  pre:['¡Claro! Si quieres, puedes dejarme unas galletas y un vaso de leche, y una zanahoria para los renos. ¡Nos encantará!'],
  otr:['¡Mmm! Solo de pensarlo me entra hambre. ¡Gracias por acordarte de mí!']},
 nieve:{tema:'la nieve',
  si:['¡Qué suerte! La nieve es pura magia.'],
  no:['Pues ojalá algún día la veas. ¡Es como un manto de azúcar!'],
  pre:['¡Claro! ¿Ha nevado alguna vez donde vives? ¿Has hecho un muñeco de nieve?'],
  otr:['¡La nieve es preciosa! En el Polo Norte tenemos muchísima.']},
 reno:{tema:'montar en mi trineo',
  si:['¡Me encantaría llevarte! En Nochebuena vuelo tan deprisa que solo pueden subir los elfos y las elfas, pero esa noche, si oyes los cascabeles, piensa que te mando un saludo desde el cielo. ¡Y en tus sueños te guardo un sitio en el trineo!'],
  no:['¡Normal, da un poco de vértigo! Yo también me agarro fuerte al trineo. ¡Jo, jo, jo!'],
  pre:['¡Ojalá pudiera llevarte esta misma noche! Pero en Nochebuena el trineo va tan rápido y tan cargado que solo suben los elfos y las elfas. Lo que sí puedo hacer es guardarte un sitio en tus sueños, y esa noche, si oyes cascabeles, será mi saludo para ti.'],
  otr:['¡Qué ilusión! En Nochebuena vuelo tan deprisa que solo pueden subir los elfos y las elfas, pero en tus sueños te guardo un sitio en el trineo. ¡Y esa noche, escucha los cascabeles!']},
 renoCual:{tema:'los renos',
  si:[],no:[],pre:['¡Claro! ¿Cuál es tu reno favorito? Rodolfo, Cometa, Trueno...'],
  otr:['¡Muy buena elección! Se lo diré a los renos, se pondrán contentísimos.']},
 nochebuena:{tema:'la Nochebuena',
  si:['¡Qué bien! Seguro que lo pasáis genial.'],no:['No pasa nada, lo importante es pasarlo bien.'],
  pre:['¡Claro! ¿Con quién vas a pasar la Nochebuena?'],
  otr:['¡Qué bonito! Estar en familia es lo mejor de la Navidad.']},
 amigos:{tema:'tus amigos',
  si:['¡Qué bien! Los buenos amigos son un regalo. ¿Cómo se llama?'],
  no:['No pasa nada, ya llegará, y mientras tanto aquí tienes a Papá Noel.'],
  pre:['¡Claro! ¿Tienes un mejor amigo o una mejor amiga? ¿A qué jugáis?'],
  otr:['¡Qué bien! Compartir juegos con los amigos es lo mejor.']},
 color:{tema:'tu color favorito',
  si:[],no:[],pre:['¡Claro! ¿Cuál es tu color favorito?'],
  otr:['¡Qué color tan bonito! Le diré a una elfa que pinte algo de ese color.']},
 elfos:{tema:'ser elfo o elfa por un día',
  si:['¡Te guardo un gorro rojo de punta! Serías {g:estupendo} envolviendo regalos. Y mientras llega ese día, puedes ayudar en casa como un elfo o una elfa de verdad.'],
  no:['¡Jo, jo, jo! Bueno, siempre puedes venir de visita al taller en tus sueños.'],
  pre:['¡Ojalá pudieras venir ya! De momento te guardo un gorro rojo de punta, y puedes ser elfo o elfa en casa ayudando a tu familia. ¡Eso también es magia!'],
  otr:['¡Qué bonito! Ser elfo o elfa es trabajar con alegría y ayudar a los demás.']},
 navidad:{tema:'la Navidad',
  si:['¡A mí también me encanta la Navidad!'],no:[],
  pre:['¡Claro! ¿Qué es lo que más te gusta de la Navidad?'],
  otr:['¡A mí también me encanta! Tienes muy buen gusto.']},
 dibujo:{tema:'dibujar y pintar',
  si:['¡Qué bonito! La imaginación es un superpoder.'],
  no:['No pasa nada, cada persona tiene sus cosas favoritas.'],
  pre:['¡Claro! ¿Te gusta dibujar o pintar? ¿Qué dibujas?'],
  otr:['¡Qué bonito! En el Polo Norte tenemos una pared llena de dibujos.']},
 magia:{tema:'la magia de la Navidad',
  si:['¡Lo sabía! Mientras creas, la magia seguirá viva.'],
  no:['No pasa nada. La magia es paciente y siempre deja la puerta abierta.'],
  pre:['¡Claro! ¿Y tú crees en la magia de la Navidad?'],
  otr:['La magia de la Navidad está en los pequeños gestos, como un abrazo o compartir.']}
};
var PROTESTA=/\b(por que me (lo )?preguntas|para que me (lo )?preguntas|porque preguntas|no entiendo|no te entiendo|no lo entiendo|no entendi|no he entendido|no tiene sentido|no me has contestado|no me contestas|no me respondes|no has respondido|no me has respondido|que dices|no se que dices|que quieres decir|como que|no me escuchas|no me has escuchado|no me estas escuchando|estas tonto|no me haces caso|no me contestaste)\b|^pero\b|^y eso que|^que\?*$|^\?+$/;
/* r44 · las bromitas sobre Papá Noel solo cuentan si van dirigidas a él, no si el peque habla de su abuela, su perro o de sí mismo */
function tonteoASanta(nn){if(/\b(mi|mis|estoy|estamos|mio|mia|nuestro|nuestra|esta|estan|tiene|tienen|es muy|era)\b/.test(nn)&&!/\b(eres|estas|pareces|santa|papa noel|tu barriga|tu barba|tu nariz)\b/.test(nn))return false;return /\b(eres|estas|pareces|tienes|te has puesto|te ves|santa|papa noel|tu|vaya|que|muy)\b/.test(nn)||nn.split(/\s+/).length<=2;}
var TONTEO={
 tonto:{re:/\b(tont[oa]s?|tontit[oa]|tontin|tontorr[oó]n|tontorrona|bob[oa]|bobit[oa]|bobalic[oó]n|mem[oa]|lel[oa]|burr[oa]|borric[oa]|zoquete|cabez[oó]n|cabezota|torpe|patos[oa]|lent[oa]|payas[oa]|merluz[oa])\b/,r:[
  '¡Jo, jo, jo! ¿Tonto yo? Bueno, a lo mejor un poquito{n}, pero soy el tonto más alegre de todo el Polo Norte.',
  '¡Jo, jo, jo! Los elfos me dicen lo mismo cuando me pongo los calcetines al revés. ¡Y hoy me los he puesto al revés dos veces!',
  '¡Ay{n}, qué risa! La señora Claus dice que soy un poco bobito, sobre todo cuando me como las galletas de los renos sin darme cuenta.',
  '¡Jo, jo, jo! Ya, ya, a veces meto la pata como un reno patinando en el hielo. ¡Menos mal que tengo a mis elfos para ayudarme!',
  '¡Jo, jo, jo! Puede ser{n}. Esta mañana he buscado mis gafas durante una hora y las llevaba puestas en la nariz.']},
 gordo:{re:/\b(gord[oa]|gordit[oa]|gordinflon|gordinflas|barrig[oó]n|barrigudo|tripon|tripa gorda|bola|rechoncho|panzon)\b/,r:[
  '¡Jo, jo, jo! Es que la señora Claus hace unas galletas de jengibre tan ricas que no puedo parar. ¡Y mi barriga es perfecta para que se sienten los elfos!',
  '¡Jo, jo, jo! Mi barriga es mágica{n}. Ahí guardo toda la risa de la Navidad, por eso cuando me río se mueve como un flan.',
  '¡Ay{n}, me has pillado! Es que cada Nochebuena me como un montón de galletas que me dejáis. ¡Están todas riquísimas!']},
 pesado:{re:/\b(pesad[oa]|plasta|pesadit[oa]|aburrid[oa]|rollo|rollazo|muermo|cansin[oa]|cotill[oa]|preguntas mucho|preguntas demasiado)\b/,r:[
  '¡Jo, jo, jo! Es verdad, pregunto mucho{n}. Es que me encanta conocer a los niños y niñas que me escriben. ¡Prometo no ser tan preguntón!',
  '¡Uy, perdona{n}! Los elfos dicen que soy más curioso que un reno delante de una zanahoria.',
  '¡Jo, jo, jo! La señora Claus también me dice que soy un poco pesadito. Pero es que me lo paso tan bien hablando contigo...']},
 viejo:{re:/\b(viej[oa]|viejit[oa]|vejestorio|eres un abuel[oa]|eres un abuelit[oa]|pareces un abuel[oa]|carcamal|anciano|arrugad[oa]|sordo)\b/,r:[
  '¡Jo, jo, jo! Viejito sí que soy{n}, ¡tengo tantos años que ya no me caben las velas en la tarta! Pero tengo el corazón más joven que un copo de nieve recién caído.',
  '¡Jo, jo, jo! Llevo muchísimas Navidades repartiendo regalos, pero sigo subiéndome al trineo de un salto. Bueno... casi de un salto.',
  '¡Ay{n}, qué gracia! Mi barba es blanca de tanto mirar la nieve, pero todavía me sé el nombre de todos mis renos de memoria.']},
 feo:{re:/\b(fe[oa]|feit[oa]|feucho|horroros[oa]|barbud[oa]|peludo|barba fea)\b/,r:[
  '¡Jo, jo, jo! Pues la señora Claus dice que soy el más guapo del Polo Norte. Y mis renos también, aunque a lo mejor es para que les dé más zanahorias.',
  '¡Jo, jo, jo! Puede que mi barba esté un poco despeinada{n}. Es que con el viento del trineo no hay peine que aguante.',
  '¡Ay{n}, qué risa! Mi nariz se pone roja como un tomate con el frío del Polo Norte. ¡Es que aquí hace muchísimo frío!']}
};
var OPEN_CTX={peli:1,cancion:1,cuento:1,animalFav:1,viaje:1,superpoder:1,mayor:1,comida:1,juego:1,color:1,elfoTaller:1,abrazo:1,regalarOtro:1,risa:1,estacion:1,reno:1,amigos:1,cole:1,nochebuena:1,navidad:1,dibujo:1,deporte:1,deporteCual:1,mascota:1,mascotaTipo:1,mascotaNombre:1,hermanos:1,hermanosNom:1};
var COME_ELFOS=/\b(com(e|er|en|erse|emos|io|ia|eria|erte|erme)|se (los |las |le )?(come|comen|comio|zampa|traga)|zampar?|tragar?|devora[rn]?|mord(er|e|io)|muerde)\b.{0,25}\b(elf[oa]s?|elfit[oa]s?|renos?|rodolfo|papa noel|santa|ti|duendes?)\b|\b(elf[oa]s?|renos?)\b.{0,20}\b(a la brasa|asad[oa]s?|frit[oa]s?|para cenar|de comida|para comer)\b/;
var COME_RESP=['¡Socorro! ¡Jo, jo, jo! Voy a avisar a los elfos y a las elfas de que, si van a tu casa, lleven una bolsa de galletas para tu mascota. ¡Así se comerá las galletas y no a ellos!','¡Ay, madre mía! Los elfos y las elfas se han escondido todos dentro de un calcetín de Navidad. ¡Jo, jo, jo! Dile a tu mascota que los elfos saben a canela y a purpurina, y que la purpurina da mucho hipo.','¡Jo, jo, jo! ¡Qué miedo! Rodolfo ha dicho que este año aterriza en el tejado de al lado, por si acaso. Pero seguro que en el fondo es muy buena y solo quiere mimos.','¡Uy, uy, uy! Se lo voy a contar a los elfos y a las elfas, pero bajito, que si no se asustan y se les caen los regalos. ¡Jo, jo, jo! Menos mal que los elfos corren muy rápido.'];
var FANT_RESP=['¡Jo, jo, jo! ¡Qué maravilla! En el Polo Norte también tenemos animales mágicos, pero que no se entere Rodolfo, que se pone celoso.','¡Hala! Eso sí que es una mascota mágica. Dile que se porte bien, que los elfos y las elfas querrán conocerla.','¡Jo, jo, jo! ¡Me encanta tu imaginación! Seguro que tu casa es la más mágica de todo el barrio.'];
var BROMA_SANTA=/\b(no te enteras|no te enteras de nada|no te enteras de la pelicula|estas (muy |super |un poco |mas )?(loco|chalado|chiflado|majara|zumbado|pirado)|que loco estas|eres (un |muy )?(loco|despistado|desastre)|estas como una cabra|que despistado|estas (muy |un poco )?despistado|estas (muy )?(viejo|sordo|mayor)|te falla la cabeza|estas en la luna|estas en las nubes)\b/;
var BROMA_RESP=['¡Jo, jo, jo! Puede que sí{n}. Llevo tantos siglos rodeado de elfos traviesos que a veces se me mezclan las ideas como los fideos en la sopa de la señora Claus.','¡Jo, jo, jo! Tienes razón{n}, a veces estoy en las nubes. ¡Es lo que tiene volar tanto en trineo! Pero un poquito de locura navideña nunca viene mal.','¡Jo, jo, jo! ¡Me has pillado{n}! La señora Claus dice lo mismo, que tengo la cabeza llena de purpurina y cascabeles. Pero te prometo que lo importante lo apunto todo en mi libreta mágica.'];
var NOMBRE_MAL=/\b(ese es tu nombre|es tu nombre|ese no es mi nombre|no es mi nombre|no me llamo (asi|eso|santa|papa noel)|yo no me llamo|no el mio|no es el mio|ese eres tu|santa eres tu|tu eres santa|yo no soy santa|no soy santa|te has equivocado de nombre|mi nombre no es)\b/;
var YA_DICHO=/\b(ya te lo (he )?dicho|ya te lo dije|te lo acabo de decir|ya lo he dicho|ya lo dije|lo acabo de decir|ya te he dicho|ya te lo he contado|te lo he dicho|ya te lo conte)\b/;
var PERDON=['¡Uy, perdona, a veces se me enredan las barbas!','¡Ay, tienes razón! Perdona, se me han cruzado los cascabeles.','¡Ups! Perdona, creo que me he liado con tantas cartas.','¡Jo, jo, jo, perdona! A veces se me escapan los renos y las ideas.'];
var ACLARA_SIN=['¡Uy, perdona! ¿Me lo cuentas de otra manera? Me encanta escucharte.','¡Ay, perdona! Cuéntame un poquito más, que quiero entenderte bien.'];
var NOSE_RE=/^(no se|nose|ni idea|no lo se|no se que decir|no se que pedirte|no sabria que decir)\b/;
var SI_RE=/^(si+|sip|sii+|claro|claro que si|por supuesto|siempre|obvio|yes|aja|mucho|muchisimo|un monton|bastante|un poco|algo|todos los dias|me encantaria|me gustaria|quiero|vale|ok|si si)\b/;
var NO_RE=/^(no+|nop|nunca|todavia no|aun no|nada|ninguno|ninguna|para nada|jamas|no quiero)\b/;
var PUEDO_RE=/\b(puedo|podria|podre|podriamos|me llevas|me llevarias|me dejas|me dejarias|dejame)\b/;


var SUB_FUERTES={canela:1,mascota:1,notocar:1,noMovio:1,travesura:1,quedar:1,vuelta:1,informe:1,noche:1,malhumor:1,llegada:1,notas:1};
var SUB_PREG={esconde:'elfoLugar',travesura:'elfoTravesura',llegada:'elfoLlegada',comoEsta:'elfoFeliz',nombre:'elfoNombre'};
function subElfo(n){
 if(/\bcanela\b/.test(n)&&!/\b(se llama|llamada|llamado)\b/.test(n))return 'canela';
 if(/\b(gato|gata|perro|perra|mascota|gatito|gatita|perrito|perrita|conejo|hamster)\b/.test(n)&&/\b(toca|toco|tocado|tocaron|mordio|muerde|tumbo|tiro|jugo|cogio|cogido|araño|rasgo)\b/.test(n))return 'mascota';
 if(/\b(tocar|toco|toque|tocado|tocamos|tocan|toca|coger|cojo|cogio|cogido|cogerlo|cogerla)\b/.test(n))return 'notocar';
 if(/\b(no se movio|no se ha movido|no se mueve|sigue igual|mismo sitio|no cambio|no ha cambiado|quieto|quieta|no aparecio|no la encuentro|no lo encuentro)\b/.test(n))return 'noMovio';
 if(/\b(mal humor|malhumor|enfadad[oa]|se enfada|portado mal|se porta mal|malo|mala|castigad|behaving badly|behaves badly|bad mood|gruñon|gruñona|gruno|enfado)\b/.test(n))return 'malhumor';
 if(/\b(travesura|travesuras|travies[oa]s?|harina|papel higienico|papel del bano|chocolate|broma|bromas|trastada|trastadas|lio|desastre|ensucio|manchado)\b/.test(n))return 'travesura';
 if(/\b(nota|notas|notita|notitas)\b|\b(le|la|lo) (escribo|escribi|dejo|deje|dibujo|dibuje)\b|\bdeja (una |un )?(nota|carta|dibujo|mensaje)/.test(n))return 'notas';
 if(/\b(amigo|amiga|amigos|amigas|otro elfo|otra elfa)\b/.test(n))return 'amigos';
 if(/\b(quedarse|se quede|quedar|quedarnos|para siempre|no quiero que se vaya|no se vaya)\b/.test(n))return 'quedar';
 if(/\b(vuelve|volver|volvera|se va|se ira|regresa|nochebuena|despedida|va al polo|se marcha)\b/.test(n))return 'vuelta';
 if(/\b(informa|informar|te cuenta|le cuenta|chiva|espia|vigila|reporta|contar a papa noel|cuenta a papa noel|te dice)\b/.test(n))return 'informe';
 if(/\b(noche|noches|mueve|mueven|moverse|se movio|se mueve|vuela|volando)\b/.test(n))return 'noche';
 if(/\b(esta bien|como esta|feliz|contento|contenta|triste|esta mal|esta contento|esta contenta)\b/.test(n))return 'comoEsta';
 if(/\b(esconde|esconden|escondite|escondido|escondida|aparece|aparecio|aparecen|donde esta|encontre|encuentra|buscar|buscamos|nevera|estaba en la|estaba encima|encima de)\b/.test(n))return 'esconde';
 if(/\b(llego|llega|llegado|llegaron|vino|vinieron|cuando viene|cuando llega|aparecio en casa|primer dia|empezo|dia 1|1 de diciembre)\b/.test(n))return 'llegada';
 if(/\b(taller|trabajan|hacen los juguetes)\b/.test(n))return 'taller';
 return '';
}
C.respondeElfo=function(o,n,marca){
 var m=this.mem, e=m.elfo||{}, sub;
 if(e.nuevoNombre){sub='nombre';e.nuevoNombre=false;} else sub=subElfo(n)||'general';
 if(sub==='nombre'&&!e.nombre)sub='general';
 var r=this.elige(ELF[sub]);
 if(SUB_PREG[sub])m.preg[SUB_PREG[sub]]=1;
 if(marca&&sub!=='general'&&Math.random()<0.6)r=this.elige(ELF_MARCA)+' '+r;
 if(sub==='notocar'&&/\b(sin querer|lo toque|la toque|lo he tocado|la he tocado|toque|toco|tocado)\b/.test(n)&&!/\b(que pasa|que pasaria|si toco|si lo toco|si la toco)\b/.test(n))r+=' '+this.elige(ELF.canela);
 m.elfoUlt=this.n;
 return r;
};
C.respondeElfoCtx=function(ctx,o,n){
 var m=this.mem, pal=n.split(' ').length, sub=subElfo(n);
 m.elfoUlt=this.n;
 if(ctx==='elfoFeliz'&&pal<=6&&!sub){
  if(SI_RE.test(n)&&!ACK_RE.test(n)){m.preg.elfoFeliz=1;return '¡Qué alegría! Los elfos y las elfas felices son los que hacen las travesuras más divertidas.';}
  if(NO_RE.test(n)){m.preg.elfoFeliz=1;return this.elige(ELF.malhumor);}
 }
 if(ctx==='elfoNombre'&&(!sub||pal<=2)){
  if(NO_RE.test(n)&&pal<=6)return 'No pasa nada, puedes llamarle como más te guste. ¡Seguro que le encanta cualquier nombre cariñoso!';
  var w=o.replace(/^(se llama|es|pues|mi elfo se llama|mi elfa se llama)\s+/i,'').split(/[\s,.!?]+/).filter(Boolean)[0];
  if(w&&w.length<=15&&!ELF_NO_NOMBRE.test(pl(w))&&!NO_NOMBRE.test(pl(w))&&!T._tieneFea(w)&&!/\d/.test(w)&&!sinSentido(w,pl(w))&&!/^(si|no|vale|ok)$/.test(pl(w))){
   if(!m.elfo)m.elfo={g:'',nombre:''}; m.elfo.nombre=T._limpiaNombre(w); m.preg.elfoNombre=1; return this.elige(ELF.nombre);}
 }
 if(sub&&ELF[sub]&&sub!=='nombre'){if(SUB_PREG[sub])m.preg[SUB_PREG[sub]]=1;return this.elige(ELF[sub]);}
 if(NOSE_RE.test(n))return 'No pasa nada si no te acuerdas, ¡ya lo verás otro día!';
 if(/^(elfoLugar|elfoTravesura|elfoLlegada)$/.test(ctx)&&pal>=2&&pal<=14&&!ACK_RE.test(n)&&!/\?\s*$/.test(o)){var s2=ctx==='elfoLugar'?'esconde':ctx==='elfoTravesura'?'travesura':'llegada';m.preg[ctx]=1;return this.elige(ELF[s2]);}
 return '';
};

/* ===== v13 · entender la forma de la respuesta (no sé, muchas cosas, varios, más o menos...) ===== */
var F_NOSE=/\b(no se|nose|ni idea|no lo se|no me acuerdo|no estoy segur[oa]|no sabria|no sabria decir|sin saber|no lo tengo claro|no tengo claro|estoy pensando|lo estoy pensando|dejame pensar|todavia no se|aun no se|ahora mismo no se|no lo he pensado|no he pensado|no me sale|no se me ocurre ninguno)\b/;
var F_INDEC=/\b(un monton|montones|muchas cosas|muchisimas cosas|muchos regalos|mil cosas|tantas cosas|varias cosas|de todo|por donde empezar|por donde empiezo|no se que pedir|no se que pedirte|no se que elegir|no se elegir|no me decido|no se decidirme|no se cual elegir|se me ocurren muchas|tengo muchas|tengo muchos|me gusta todo|me gustan todos|me gustan todas|me gusta de todo|todo me gusta|cuesta elegir|dificil elegir|que dificil|no se me ocurre|nada en especial|cualquiera|muchisimas|muchisimos|muchas|muchos)\b/;
var F_NADA=/^(nada|nada de nada|nada gracias|nada por ahora|ninguno|ninguna|ninguna cosa|no hay nada)$|\b(no quiero nada|no necesito nada|no pido nada|ya tengo de todo|ya tengo todo|no me gusta nada|no tengo ninguno|no tengo ninguna)\b/;
var F_TODO=/^(todo|todo todo|todos|todas|quiero todo|lo quiero todo|todo lo que|todo lo que me puedas traer|todos los regalos|todo lo del mundo|me gusta todo|me gustan todos|me gustan todas)\b/;
var F_SORP=/\b(sorpresa|lo que quieras|lo que me traigas|lo que tu elijas|lo que decidas|lo que tu quieras|me da igual|cualquier cosa|lo que sea|lo que a ti te parezca|lo que me quieras traer)\b/;
var F_HEDGE=/\b(creo|supongo|mas o menos|a veces|regular|un poco|un poquito|depende|asi asi|casi siempre|casi|intento|lo intento|procuro|quizas|quiza|tal vez|puede ser|ni bien ni mal|no del todo|mas bien|normalito|normal|a medias)\b/;
var F_POS=/^(bien|muy bien|super bien|genial|perfecto|requetebien|fenomenal|estupendamente|de maravilla|bien bien|muy bien gracias|bien gracias|buenisimo|buenisima)$|\b(me he portado (muy |super )?bien|muy bien|super bien|requetebien|de maravilla|estupendamente|fenomenal)\b/;
var F_NEG=/^(mal|fatal|muy mal|malisimo|malisima|horrible|un desastre|bastante mal|regular tirando a mal)$|\b(me he portado (muy |bastante |un poco )?mal|no me he portado bien|no muy bien|me porto mal|fatal|malisim[oa])\b/;
var F_PLUR=/\b([2-9]|[1-9]\d+|once|quince|veinte|varios|varias|unos cuantos|unas cuantas|mas de uno|mas de una|bastantes|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|doce|montones|muchos|muchas|un monton|gatos|perros|conejos|peces|pajaros|tortugas|hamsters|cobayas|loros|periquitos|caballos|ponis)\b/;
var FORMA_ABIERTA=/^(deseos|comida|juego|color|cole|nochebuena|navidad|renoCual|deporteCual|hermanosNom|mascotaNombre|mascotaTipo)$/;
var FORMA_PLURAL=/^(mascota|mascotaTipo|hermanos|amigos|deporte|elfoLugar|elfoTravesura)$/;
var PET_PAL={perro:1,perros:1,perra:1,perras:1,perrito:1,perritos:1,perrita:1,perritas:1,gato:1,gatos:1,gata:1,gatas:1,gatito:1,gatitos:1,gatita:1,gatitas:1,conejo:1,conejos:1,coneja:1,hamster:1,hamsters:1,tortuga:1,tortugas:1,pez:1,peces:1,pajaro:1,pajaros:1,periquito:1,periquitos:1,loro:1,loros:1,cobaya:1,cobayas:1,caballo:1,caballos:1,poni:1,ponis:1,canario:1,canarios:1};
var AYUDA_ABIERTA={
 deseos:'Piensa en lo que más te ha hecho sonreír últimamente y empieza por ahí.',
 comida:'Piensa en lo que pedirías si hoy fuera tu cumpleaños.',
 juego:'Piensa en lo que haces cuando tienes un ratito libre.',
 color:'Mira a tu alrededor y fíjate en lo que más te llama la atención.',
 cole:'Piensa en el recreo, en tus amigos o en alguna clase divertida.',
 nochebuena:'Piensa en quién se sienta cerca de ti en la mesa.',
 navidad:'Piensa en lo primero que te viene a la cabeza cuando oyes villancicos.',
 renoCual:'Rodolfo, Cometa, Trueno... ¿cuál te suena más?',
 deporteCual:'Piensa en lo que más te gusta hacer cuando sales a jugar fuera.',
 mascotaTipo:'Puede ser un perro, un gato, un pececito, un pájaro...',
 mascotaNombre:'Si todavía no tiene nombre, ¡puedes inventarte uno ahora!',
 hermanosNom:'Dime el primero que se te ocurra.'};
var INDEC_ABIERTA={
 comida:['¡Qué suerte tener tantas comidas favoritas! Dime la primera que se te venga a la cabeza.','Jo, jo, jo, con tanta comida rica me entra hambre. Si tuvieras que elegir una para Nochebuena, ¿cuál sería?'],
 juego:['¡Cuántos juegos! Eso es que sabes divertirte. Si solo pudieras jugar a uno hoy, ¿a cuál sería?','¡Qué bien, tienes muchos juegos favoritos! Dime el primero que te venga a la cabeza.'],
 color:['¡Todos los colores son bonitos! Si tuvieras que pintar un copo de nieve de un solo color, ¿cuál elegirías?','¡Qué bien, un montón de colores! Dime el que más te gusta hoy.'],
 cole:['¡Qué bien que te guste tanto del cole! Si tuvieras que quedarte con una cosa, ¿cuál sería?','Jo, jo, jo, ¡cuántas cosas buenas! Dime la que más te gusta de todas.'],
 nochebuena:['¡Cuánta gente, qué bonito! ¿Con quién tienes más ganas de estar?','Qué bien, una Nochebuena llena de gente. ¿Qué es lo que más te gusta hacer ese día?'],
 navidad:['¡Todo! A mí también me pasa. ¿Hay algo que te guste un poquito más que lo demás?','Jo, jo, jo, qué bien. Si tuvieras que elegir una sola cosa de la Navidad, ¿cuál sería?'],
 renoCual:['¡Todos los renos estarán encantados! Si tuvieras que elegir solo uno, ¿cuál sería?','Jo, jo, jo, los renos se van a poner muy contentos. ¿Y si tuvieras que quedarte con uno?'],
 deporteCual:['¡Cuántos deportes, qué energía! ¿Cuál es el que más te gusta?','¡Eso es mucha energía! Dime el que más te gusta de todos.'],
 mascotaTipo:['¡Cuántos animalitos! Cuéntame cuáles son.','¡Qué casa tan animada! Dime qué animalitos tienes.'],
 mascotaNombre:['¡Cuántos nombres bonitos tendrán! Dime el primero que se te venga a la cabeza.'],
 hermanosNom:['¡Una casa llena de gente! Dime el nombre del primero que se te ocurra.'],
 deseos:['¡Cuántas cosas! Eso es que tienes mucha imaginación. Empieza por lo que más ilusión te haga y me lo cuentas, ¿vale?','Jo, jo, jo, ¡qué lista tan larga debes de tener! No hace falta que me lo cuentes todo de golpe. Empieza por lo que más ilusión te haga.','Entiendo, cuando hay tantas cosas cuesta elegir. Empieza por lo que más ilusión te haga y luego me cuentas las demás.']};
var FORMA_DESEOS_R2=['Te ayudo a empezar. ¿Es algo para jugar, para leer, para construir, para dibujar o para moverte? Dime qué te hace más ilusión de todo eso.','Probemos otra cosa. Piensa en lo último que viste y te hizo decir «¡quiero uno!». ¿Qué era?','Vamos poco a poco. Si solo pudieras abrir un regalo por la mañana, ¿qué te gustaría que hubiera dentro?'];
var FORMA_DESEOS={
 todo:['¡Jo, jo, jo! ¡Todo! Eso sí que es ilusión. Pero para empezar, ¿qué es lo que más ilusión te haría?','Todo es mucho para mi saco, pero me encanta tu entusiasmo. Dime una cosa que quieras de verdad, la primera que se te venga a la cabeza.'],
 sorpresa:['¡Qué bonito! Una sorpresa es lo más mágico que hay. Aun así, si hay algo que te haga especial ilusión, puedes contármelo cuando quieras.','Me encanta que quieras una sorpresa. Los elfos y las elfas adoran preparar sorpresas. Si más tarde se te ocurre algo, me lo cuentas.','¡Una sorpresa! Esa es de las mejores peticiones. La magia decidirá, y yo me encargo de que sea bonita.'],
 nada:['Qué bonito que no necesites nada. A veces lo mejor de la Navidad es estar en familia. Si algún día se te ocurre algo, me lo cuentas.','¿Nada de nada? ¡Qué corazón tan grande! Si cambias de idea, aquí estoy.','Me gusta que estés tan a gusto con lo que tienes. Si más adelante quieres pedirme algo, me lo cuentas.'],
 nose:['No pasa nada, ¡no hay prisa! Piensa en lo que más te ha hecho sonreír últimamente y empieza por ahí.','A veces cuesta decidir. Cierra los ojos un segundo e imagina qué te gustaría encontrar debajo del árbol. ¿Qué ves?','Sin prisa. ¿Qué es lo que más te gusta hacer? A lo mejor de ahí sale una idea.']};
var DESEO_ESP=[
 [/\b(novi[oa]s?|noviet[oa]|un chico|una chica|casarme|marido|esposa|mujer para mi|hombre para mi|enamorad[oa]|un amor|amor de verdad|beso de amor|crush)\b/,['¡Jo, jo, jo! ¡Vaya, vaya{n}! Eso no cabe en mi saco. El amor no se fabrica en el taller de los elfos y las elfas, llega solito cuando tiene que llegar, y todavía queda mucho para eso.','¡Jo, jo, jo! Se me han puesto los mofletes más rojos que el gorro. Eso no lo puedo envolver{n}, el amor de verdad llega solito cuando seas mayor. Ahora toca disfrutar de jugar y de tus amigos.','¡Ay, qué risa{n}! Mamá Noel dice que el amor no se pide por carta, que llega solito cuando toca. ¡Y para eso todavía falta muchísimo!']],
 [/\b(dinero|millones?|euros|billetes|ser ric[oa]|una tarjeta de credito|oro)\b/,['¡Jo, jo, jo! En el Polo Norte no fabricamos dinero, solo juguetes y mucha ilusión.','Uy{n}, el dinero no crece en los árboles de Navidad. Pero los regalos hechos con cariño valen mucho más.']],
 [/\b(paz|que no haya guerras|que todos sean felices|que nadie pase hambre|salud para todos|que todo el mundo|que mi familia este bien|que mi familia sea feliz|amor para todos)\b/,['¡Qué deseo tan bonito{n}! Ese lo guardo en el sitio más especial de mi corazón, y voy a echar muchísima magia para que se cumpla.','¡Ay, qué corazón tan grande tienes! Deseos así hacen que la magia de la Navidad brille más que nunca.']],
 [/\b(un perro|un perrito|una perrita|un gato|un gatito|una gatita|un caballo|un poni|un pony|un conejito|un conejo|un hamster|una mascota|un cachorro|un animal de verdad)\b/,['¡Qué bonito{n}! Pero los animalitos de verdad no viajan en mi trineo, que pasan mucho frío. Tener una mascota es una decisión muy grande que se toma en familia, así que eso lo tenéis que hablar en casa.','¡Jo, jo, jo! Los animalitos de verdad necesitan muchos cuidados, y eso se decide en familia. Yo solo traigo los de peluche, que no pasan frío en el trineo.']],
 [/\b(un hermanit[oa]|una hermanit[oa]|un hermano|una hermana|un bebe|una bebe)\b/,['¡Qué corazón tan grande tienes{n}! Pero eso no se fabrica en el taller de los elfos, es algo muy especial que solo deciden los papás y las mamás.','¡Jo, jo, jo! Un hermanito o una hermanita no cabe en mi saco. Eso es cosa de tu familia, no de mis elfos.']],
 [/\b(que me apruebe|aprobar|sacar buenas notas|buenas notas|ser list[oa]|ser el mejor|ser la mejor)\b/,['¡Eso depende de ti{n}! Pero te mando un montón de magia para que estudies con ganas. ¡Seguro que lo consigues!','Las buenas notas no se fabrican en el taller, pero tú puedes conseguirlas con esfuerzo. ¡Yo confío en ti!']]
];
var DESEO_SIN_OBJETO=['Mmm, no sé si te he entendido bien. ¿Qué cosa te gustaría encontrar debajo del árbol?','Cuéntame un poquito más. ¿Qué regalo te haría más ilusión?','No lo he pillado del todo, ¡cosas de las barbas! ¿Qué te gustaría pedir?'];
var FORMA_SORPRESA_FIN='No pasa nada, piénsalo con calma. Cuando se te ocurra algo, me lo cuentas. Mientras tanto, cuéntame otra cosa.';
var FORMA_PORTARSE={
 hedgeBien:['Me gusta ese «creo», es de quien se esfuerza de verdad. Seguro que sí, y si no, todavía queda tiempo hasta Nochebuena.','Seguro que sí. Los elfos y las elfas me cuentan que quien se lo pregunta es porque tiene buen corazón.','Me alegra oírlo, ¡y con ese «creo» tan humilde todavía más! Sigue así hasta Nochebuena.','Con eso ya estás en mi lista de buenos, y si puedes ayudar un poquito más en casa, ¡mejor!'],
 hedge:['Nadie es perfecto, ni siquiera Papá Noel. Si has intentado ayudar y ser amable, ya estás en mi lista de buenos.','Un «más o menos» muy sincero, ¡y eso también cuenta! Todavía quedan días de diciembre para sumar ayuditas en casa.','Gracias por contármelo con tanta sinceridad. Los elfos y las elfas dicen que quien se lo pregunta es porque tiene buen corazón.','Con un poquito de esfuerzo cada día, llegarás a Nochebuena con la lista llena de buenas acciones.','Un poquito sí y un poquito no, como casi todo el mundo. Lo importante es querer hacerlo mejor, ¡y eso ya lo tienes!','Entiendo, hay días mejores y días peores. Lo importante es intentarlo otra vez al día siguiente.'],
 pos:['¡Eso me encanta! Los elfos y las elfas ya lo habían oído en sus informes, y lo tengo apuntado en la lista de buenos.','¡Qué alegría! Seguir así es la mejor magia de la Navidad.','Jo, jo, jo, ¡eso es lo que quería oír! Sigue así hasta Nochebuena.','Muy bien, ¡enhorabuena! Se nota que tienes buen corazón.'],
 neg:['Gracias por contármelo con tanta sinceridad. Todos nos equivocamos alguna vez, y lo bonito es querer mejorar. Todavía quedan días hasta Nochebuena para ayudar en casa.','Ay, no pasa nada. Lo importante es darse cuenta y volver a intentarlo. Una ayudita en casa cada día y en el Polo Norte lo notaremos.','Qué sinceridad. En Navidad siempre hay una oportunidad para empezar de nuevo, con un abrazo y una ayudita en casa.'],
 nose:['No pasa nada si no lo sabes. Piensa en esta semana, ¿has ayudado en casa o has hecho reír a alguien? Eso cuenta muchísimo.','A veces cuesta saber cómo se ha portado uno. Con haberlo pensado ya es una buena señal.']};
var FORMA_SINO_HEDGE={
 arbol:['Un árbol a medias también tiene su encanto, ¡y todavía quedan días para terminarlo!'],
 galletas:['Si te acuerdas, ¡genial! Y si no, tranquilidad, que con tu cariño tengo bastante.'],
 nieve:['¡Un poquito de nieve también es nieve! Se nota que hay magia en el aire.'],
 amigos:['Tener algún amigo o alguna amiga ya es un tesoro. ¡Y siempre me tienes a mí!'],
 dibujo:['A veces sí y a veces no, como los artistas de verdad. Dibujar cuando apetece es lo mejor.'],
 deporte:['Hacer deporte de vez en cuando también está genial, lo importante es moverse y divertirse.'],
 magia:['¡Un poquito de creer ya es magia! Y esa chispita se hace más grande cada Navidad.'],
 elfos:['Un poquito, ¡pues te guardo el gorro rojo por si acaso!'],
 reno:['Un «a lo mejor» también vale. Los renos esperan por si te animas, ¡jo, jo, jo!']};
var FORMA_SINO_GEN={
 hedge:['Un «más o menos» también vale, ¡gracias por contármelo con sinceridad!','Ya veo, ni sí ni no. A veces eso es lo más honesto. ¡Me gusta que me lo cuentes tal cual!','Entiendo, depende del día. ¡Eso también tiene su magia!'],
 nose:['No pasa nada si todavía no lo sabes, ¡ya me lo contarás otro día!','Sin prisa. Lo piensas y, cuando lo sepas, me lo cuentas.','No te preocupes, ¡no hace falta tener todas las respuestas! Ya lo pensaremos juntos.']};
var FORMA_ELF={
 elfoTravesura:{plural:['Madre mía, ¡{etu} no para! Cuéntame la que más gracia te haya hecho.','¡Cuántas travesuras! Me encantan. ¿Cuál ha sido la más divertida de todas?'],nose:['Si no te acuerdas, ¡seguro que mañana {etu} se encarga de hacer otra!']},
 elfoLugar:{plural:['Qué bien se esconde {etu}, ¡cada día en un sitio nuevo! ¿Cuál fue el escondite más difícil de encontrar?','¡Cuántos escondites! Cuéntame cuál te sorprendió más.'],nose:['Si todavía no lo has encontrado, ¡mira bien por la casa! A veces están a la vista y nadie los ve.']},
 elfoNombre:{nose:['Si aún no tiene nombre, ¡puedes ponerle uno juntos! ¿Qué nombre le pondrías?'],hedge:['Cualquier nombre que se te ocurra será perfecto para {etu}.']},
 elfoLlegada:{nose:['No pasa nada si no te acuerdas, ¡lo importante es que ahora está contigo!']},
 elfoFeliz:{hedge:['Seguro que {etu} lo está pasando bien con tu familia, aunque a veces se le note menos. Un mimo o una notita le animan mucho.'],nose:['Si lo cuidas con cariño, seguro que sí. Los elfos y las elfas se notan muy queridos.']}};
var ACK_MM=['Jo, jo, jo, estás pensando, ¿verdad? Tómate tu tiempo, que el chocolate está caliente.','Mmm... yo también me quedo pensando a veces. No hay prisa.','Parece que le estás dando vueltas, ¡me gusta! Tómate el tiempo que quieras.','Mmm, qué misterio. Sin prisa, que los renos esperan.'];
var ACK_OK=['¡Perfecto! Me alegra mucho charlar contigo.','¡Estupendo, vamos genial!','¡Vale! Me encanta que estemos tan a gusto.','¡Entendido! Cuéntame lo que quieras, que tengo todo el tiempo del Polo Norte.','¡Genial! Los elfos y las elfas dicen que charlamos de maravilla.','¡Muy bien! Qué ratito tan bueno estamos pasando.'];
var ACK_PREF_MM=['Mmm, parece que lo estás pensando. ','¡Tómate tu tiempo! ','Jo, jo, jo, qué misterio. '];
var ACK_PREF_OK=['¡Vale, vale! ','Creo que no me he explicado bien. ','¡Jo, jo, jo! A veces pregunto con la barba enredada. '];
function formaTipo(ctx,n,pal,conItem){
 var ab=FORMA_ABIERTA.test(ctx);
 if(ctx==='deseos'){
  if(conItem)return '';
  if(F_SORP.test(n))return 'sorpresa';
  if(F_INDEC.test(n))return 'indec';
  if(F_NADA.test(n))return 'nada';
  if(F_TODO.test(n)&&pal<=8)return 'todo';
  if(F_NOSE.test(n)&&pal<=9)return 'nose';
  return '';}
 if(ab){
  if(F_NADA.test(n)&&pal<=6)return 'nada';
  if((F_TODO.test(n)||F_INDEC.test(n))&&pal<=9)return 'indec';
  if(FORMA_PLURAL.test(ctx)&&F_PLUR.test(n)&&pal<=6&&!/\b(llama|llaman)\b/.test(n))return 'plural';
  if(F_NOSE.test(n)&&pal<=8)return 'nose';
  return '';}
 if(ctx==='portarse'){
  if(F_NEG.test(n))return 'neg';
  if(F_HEDGE.test(n)&&!/^(creo que|supongo que|pienso que|diria que)\s+(si|no)\b/.test(n)&&pal<=9)return 'hedge';
  if(F_POS.test(n)&&pal<=6)return 'pos';
  if(F_NOSE.test(n)&&pal<=8)return 'nose';
  return '';}
 if(/^elfo[A-Z]/.test(ctx)){
  if(FORMA_PLURAL.test(ctx)&&F_PLUR.test(n)&&pal<=6)return 'plural';
  if(F_NOSE.test(n)&&pal<=8)return 'nose';
  if(F_HEDGE.test(n)&&pal<=6&&ctx!=='elfoNombre')return 'hedge';
  return '';}
 if(FORMA_PLURAL.test(ctx)&&F_PLUR.test(n)&&pal<=6&&(/^(si|claro|[2-9]|[1-9]\d+|seis|siete|ocho|nueve|diez|varios|varias|muchos|muchas|un monton|unos cuantos|unas cuantas|dos|tres|cuatro|cinco|bastantes|montones)\b/.test(n)||/^(tengo|tenemos)\b/.test(n)))return 'plural';
 if(F_NOSE.test(n)&&pal<=8)return 'nose';
 if(F_HEDGE.test(n)&&pal<=7&&!/^(creo que|supongo que|pienso que|diria que|pues)\s+(si|no)\b/.test(n))return 'hedge';
 return '';
}
C.petsDe=function(n,o){
 var ts=n.split(/[^a-zñ]+/).filter(function(w){return PET_PAL[w];}); if(!ts.length)return null;
 var vistos={},partes=[],tipos=0;
 ts.forEach(function(w){var plural=/s$/.test(w)&&w!=='hamster';var base=w.replace(/(es|s)$/,'');var k=base.slice(0,4);if(vistos[k])return;vistos[k]=1;tipos++;partes.push(plural?(MASC[w]||('tus '+w)):(MASC[w]||('tu '+w)));});
 var multi=tipos>1, w0=ts[0], plural0=/s$/.test(w0)&&w0!=='hamster';
 var nom=''; var mn=o.match(/(?:se\s+llama|llamad[oa])\s+([A-Za-zÁÉÍÓÚÜÑáéíóúüñ]{2,15})/i); if(mn&&!NO_NOMBRE.test(pl(mn[1])))nom=T._limpiaNombre(mn[1]);
 if(multi)return {tipo:'varios',d:partes.join(', ').replace(/, ([^,]*)$/,' y $1'),nombre:'',fem:false,plural:true};
 return {tipo:w0,d:partes[0],nombre:nom,fem:FEM_M.test(w0),plural:plural0||/^tus /.test(partes[0])};
};
C.nombresMascotas=function(o){
 var res=[],vist={},pets='(?:perr[oa]s?|perrit[oa]s?|gat[oa]s?|gatit[oa]s?|conej[oa]s?|conejit[oa]s?|h[aá]msters?|tortugas?|pez|peces|p[aá]jaros?|periquitos?|loros?|cobayas?|caballos?|ponis?|canarios?)';
 function add(w){if(!w)return;var k=pl(w);if(k.length<2||k.length>15||NO_NOMBRE.test(k)||PET_PAL[k]||/^(dos|tres|cuatro|cinco|seis|varios|varias|unos|unas|tambien|pero|hay|tenemos|claro|y|o|con|otro|otra|otros|mas|muy|se|llama|llaman|llamado|llamada)$/.test(k)||T._tieneFea(w)||vist[k])return;vist[k]=1;var c=T._limpiaNombre(w);if(c)res.push(c);}
 var re1=new RegExp('([A-Za-zÁÉÍÓÚÜÑáéíóúüñ]{2,15})\\s+(?:es\\s+|son\\s+)?mis?\\s+'+pets+'\\b','gi'),x;
 while((x=re1.exec(o)))add(x[1]);
 var re2=new RegExp(pets+'\\s+(?:que\\s+)?(?:se\\s+llaman?|llamad[oa]s?)\\s+([A-Za-zÁÉÍÓÚÜÑáéíóúüñ]{2,15})(?:\\s+y\\s+([A-Za-zÁÉÍÓÚÜÑáéíóúüñ]{2,15}))?','gi');
 while((x=re2.exec(o))){add(x[1]);add(x[2]);}
 var toks=o.split(/[\s,.;!¡¿?]+/).filter(Boolean);
 toks.forEach(function(w,i){if(i>0&&/^[A-ZÁÉÍÓÚÑ][a-záéíóúüñ]{1,14}$/.test(w))add(w);});
 return res;
};
C.respondeForma=function(ctx,o,n,conItem){
 var m=this.mem,pal=n.split(' ').length; if(pal>14)return null;
 if(/\?\s*$/.test(o))return null;
 if(!m.forma)m.forma={};
 /* mascotas: lo que cuenta es el animal */
 if(ctx==='mascotaTipo'||ctx==='mascota'){
  var pt=this.petsDe(n,o);
  if(pt&&(ctx==='mascotaTipo'||/\b(tengo|tenemos|si|hay|mi|mis)\b/.test(n)||pal<=3)&&!/\b(no tengo|no tenemos|ninguno|ninguna)\b/.test(n)){m.mascota=pt;m.preg.mascota=1;m.memo.mascota=1;m.temas.mascota=1;
   var nms=this.nombresMascotas(o);
   if(nms.length>=2||(nms.length===1&&!pt.plural)){pt.nombre=nms.join(', ').replace(/, ([^,]*)$/,' y $1');m.mascota=pt;
    var lista=pt.nombre, mm=pt.d;
    return {r:this.elige(['¡'+lista+'! Qué nombres tan bonitos. Dale un achuchón a '+mm+' de parte de Papá Noel.','¡Qué familia tan bonita! '+lista+'... Rodolfo dice que quiere conocerlos algún día.','¡Me encantan esos nombres! '+lista+'. Seguro que con '+mm+' en casa nunca te aburres.']).replace(/^¡([^!]*)!/,function(a,b){return '¡'+b.charAt(0).toUpperCase()+b.slice(1)+'!';}),k:0,ctx:null};}
   var rr=this.elige(MASCOTA_R);
   var pedN=pt.plural&&!pt.nombre; if(pedN)rr+=' '+this.elige(['¿Cómo se llaman?','¿Y cómo se llaman?']);
   return {r:rr,k:0,ctx:pedN?'mascotaNombrePl':null};}
 }
 var tipo=formaTipo(ctx,n,pal,conItem); if(!tipo)return null;
 var key=ctx+'.'+tipo; var veces=m.forma[key]=(m.forma[key]||0)+1;
 var R=null,k=0,ctxN=null,E;
 if(ctx==='deseos'){
  if(tipo==='indec'||tipo==='nose'){
   if(veces===1)R=this.elige(tipo==='indec'?INDEC_ABIERTA.deseos:FORMA_DESEOS.nose),k=1;
   else if(veces===2)R=this.elige(FORMA_DESEOS_R2),k=1;
   else R=FORMA_SORPRESA_FIN,k=0;}
  else if(tipo==='todo'){R=veces<3?this.elige(FORMA_DESEOS.todo):FORMA_SORPRESA_FIN;k=veces<3?1:0;}
  else {R=this.elige(FORMA_DESEOS[tipo]);k=0;}
 } else if(FORMA_ABIERTA.test(ctx)){
  if(tipo==='indec'){R=veces<3?this.elige(INDEC_ABIERTA[ctx]||[]):'No pasa nada, ¡hay tantas cosas! Lo dejamos para otro día.';k=veces<3?1:0;}
  else if(tipo==='nose'){R=veces<2?('No pasa nada, ¡no hay prisa! '+(AYUDA_ABIERTA[ctx]||'')):'No pasa nada, lo dejamos para otro día y ya me lo contarás.';k=veces<2?1:0;}
  else if(tipo==='nada'){R=this.elige(ctx==='cole'?['A veces cuesta, pero seguro que hay algo que te gusta, aunque sea el recreo. ¡Jo, jo, jo!','No pasa nada, no todo tiene que gustar. ¿Y el recreo? Ese siempre gusta.']:['No pasa nada, cada persona es distinta. ¡Ya me lo contarás si se te ocurre algo!','Está bien, no hace falta decidirlo ahora. Cuando lo sepas, me lo cuentas.']);k=0;}
  else if(tipo==='plural'){
   R=this.elige(INDEC_ABIERTA[ctx]||['¡Cuántos! Me encanta.']);k=1;}
 } else if(/^elfo[A-Z]/.test(ctx)){
  var te=FORMA_ELF[ctx]&&FORMA_ELF[ctx][tipo]; if(!te)return null; R=this.elige(te);k=(tipo==='plural')?1:0;
 } else if(ctx==='portarse'){
  var tp=(tipo==='hedge'&&/\b(bien|creo|supongo)\b/.test(n)&&!/\b(mal|regular|veces|menos|poco|depende)\b/.test(n))?'hedgeBien':tipo;R=this.elige(FORMA_PORTARSE[tp]);k=0;
 } else {
  if(tipo==='plural'){
   if(ctx==='mascota'){R=this.elige(['¡Qué bien, varios animalitos! ¿Qué animalitos son y cómo se llaman?','¡Una casa llena de animalitos, qué maravilla! ¿Qué animalitos son y cómo se llaman?','¡Vaya, qué familia peluda! ¿Qué animalitos son y cómo se llaman?']);ctxN='mascotaTipo';m.mascota={tipo:'varios',d:'tus mascotas',nombre:'',fem:true,plural:true,varios:true};m.preg.mascota=1;m.memo.mascota=1;}
   else if(ctx==='hermanos'){R=this.elige(['¡Qué bonito, una casa llena de gente! ¿Cómo se llaman?','¡Vaya, qué casa tan animada! ¿Cómo se llaman?']);ctxN='hermanosNom';m.hermanos=[{t:'hermanos',n:''},{t:'',n:''}];m.preg.hermanos=1;m.memo.hermanos=1;}
   else if(ctx==='amigos'){R=this.elige(['¡Qué suerte tener tantos amigos y amigas! ¿A qué soléis jugar?','¡Cuántos amigos y amigas! Eso es un tesoro. ¿A qué os gusta jugar juntos?']);ctxN='juego';m.preg.juego=1;}
   else if(ctx==='deporte'){R=this.elige(['¡Varios deportes, qué energía! ¿Cuál es el que más te gusta?','¡Cuántos deportes! Eso es mucha energía. ¿Cuál es tu favorito de todos?']);ctxN='deporteCual';}
   else return null;
  } else if(tipo==='hedge'){R=this.elige(FORMA_SINO_HEDGE[ctx]||FORMA_SINO_GEN.hedge);}
  else R=this.elige(FORMA_SINO_GEN.nose);
 }
 if(!R)return null;
 return {r:R,k:k,ctx:ctxN};
};

ACK.push.apply(ACK,ACK_OK);
C.otroTema=function(nt,n,o,ctx){
 if(/\b(papa noel|santa)\b/.test(n)&&/\b(tienes|eres|vives|comes|haces)\b/.test(n))return true;
 for(var i=1;i<TEMAS.length;i++){var t=TEMAS[i];if(!t.r.length||!t.re.test(nt))continue;
  if(t.id===ctx||t.q===ctx)continue;
  if(ctx==='reno'&&t.id==='trineo')continue;
  if((ctx==='mascota'||ctx==='mascotaTipo'||ctx==='mascotaNombre')&&t.id==='mascota')continue;
  if(ctx==='deseos'&&(t.id==='regalos'))continue;
  return true;}
 return false;
};
var CTX_ESP={cole:[
 [/\b(patio|recreo|recre|descanso|jugar|juego|jugamos|pilla pilla|pillar|escondite|comba|futbol)\b/,['¡El recreo! Jo, jo, jo, a mí también me encantaba. En la escuela de elfos jugábamos a lanzarnos bolas de nieve.','¡Qué bien! El recreo es mágico, sobre todo con amigos. ¿A qué te gusta jugar en el patio?','¡Jo, jo, jo! El patio es lo mejor para correr y reír. Los elfos y las elfas también tienen su recreo en el taller.']],
 [/^(nada|nada de nada|ninguna|ninguno|nadie|no me gusta|no me gusta nada|no me gusta el cole|odio el cole|el cole es un rollo|es un rollo|todo mal)\b/,['Jo, jo, jo, te entiendo. A mí tampoco me gustaba madrugar para ir a la escuela de elfos. Pero seguro que hay algún ratito bueno, aunque sea ver a tus amigos.','Ay, cariño, hay días que cuesta. Pero seguro que algo bonito hay, como el recreo o alguna amiga o amigo especial.','No pasa nada. Hasta a Rodolfo le costaba ir a la escuela de vuelo. ¡Ánimo, que tú puedes con todo!']],
 [/\b(comedor|comer|comida|almuerzo|bocadillo|bocata|merienda|desayuno)\b/,['¡Jo, jo, jo! La hora de comer también es de mis favoritas. Yo nunca digo que no a una galleta.','¡Qué rico! Mamá Noel dice que con la barriga llena se aprende mejor.']],
 [/\b(gimnasia|educacion fisica|deporte|deportes|correr|psico|psicomotricidad)\b/,['¡Qué bien! Moverse es divertidísimo. Yo hago gimnasia cargando sacos de regalos.','¡Jo, jo, jo! Los renos también hacen gimnasia cada mañana para estar en forma en Nochebuena.']],
 [/\b(amig[oa]s?|compis?|companer[oa]s?)\b/,['¡Qué bonito! Los amigos y las amigas hacen que todo sea mejor. Dales un abrazo de mi parte.','Tener amigos es un regalo enorme. ¡Me alegra mucho que los tengas!']],
 [/\b(matematicas|mates|sumar|restar|numeros|cuentas)\b/,['¡Las mates! Me vienen genial para contar todos los regalos del trineo.','¡Jo, jo, jo! Los elfos y las elfas usan las mates para saber cuántos juguetes hacer. ¡Eres un cerebrito!']],
 [/\b(lengua|leer|escribir|lectura|letras|cuentos?)\b/,['¡Qué bien! Así podrás escribirme unas cartas preciosas.','Leer y escribir es pura magia. ¡Yo leo todas las cartas que me llegan!']],
 [/\b(ingles|frances|idiomas?)\b/,['Hello! Jo, jo, jo, yo también hablo un poquito de inglés, porque reparto regalos por todo el mundo.','¡Qué bien! Con los idiomas podrás hablar con niños y niñas de todos los países, como hago yo.']],
 [/\b(musica|cantar|canciones|cancion|flauta|bailar|baile)\b/,['¡Qué bonito! En el taller cantamos villancicos todo el día.','¡Jo, jo, jo! La música es pura magia. Los renos bailan cuando la oyen.']],
 [/\b(plastica|dibujo|dibujar|pintar|manualidades|arte|colorear|plastilina)\b/,['¡Qué bonito! Me encantaría ver tus dibujos. En el Polo Norte tenemos una pared llena de ellos.','¡Jo, jo, jo! Los elfos y las elfas también pintan los juguetes con mucho cuidado.']],
 [/\b(naturales|ciencias|sociales|animales|experimentos|plantas|planetas|dinosaurios)\b/,['¡Qué interesante! A mí me encanta aprender cosas de la naturaleza, sobre todo de los osos polares.','¡Jo, jo, jo! Aprender cómo funciona el mundo es muy emocionante.']],
 [/\b(excursion|excursiones|salida|salidas|granja|museo|teatro|fiestas?|carnaval|festival)\b/,['¡Las excursiones son geniales! ¿A cuál has ido que te haya gustado más?','¡Qué divertido! Seguro que lo pasasteis genial.']],
 [/\b(salir|irme a casa|ir a casa|la hora de salir|vacaciones|fin de semana|cuando se acaba)\b/,['¡Jo, jo, jo! A mí también me gustaba mucho la hora de volver a casa. ¡Y ahora llegan las vacaciones de Navidad!','Ja, ja, las vacaciones son estupendas. Aprovecha para jugar mucho y descansar.']],
 [/\b(profe|profes|profesora?|maestr[oa]|seno|senorita|tutora?)\b/,['¡Un aplauso para tu profe! Ser profe es de las cosas más bonitas.','¡Qué bien! Los profes que nos cuidan son un tesoro.']],
 [/^(todo|me gusta todo|todo me gusta)\b/,['¡Jo, jo, jo, qué maravilla! Eso es que eres una persona muy curiosa.','¡Qué bien que te guste todo! Así cada día es una aventura.']]
]};
C.respondeCtx=function(ctx,o,n,esPreg,otro){
 if(CTX_ESP[ctx]&&!esPreg){for(var ie=0;ie<CTX_ESP[ctx].length;ie++){if(CTX_ESP[ctx][ie][0].test(n))return this.elige(CTX_ESP[ctx][ie][1]);}}
 var c=CTXQ[ctx]; if(!c)return '';
 var pal=n.split(' ').length, r='';
 var abierta=/^(deseos|cole|comida|juego|color|nochebuena|navidad|renoCual|hermanosNom|mascotaNombre|deporteCual)$/.test(ctx);
 if(NOSE_RE.test(n))r=this.elige(['No pasa nada si no lo sabes, ¡no hay prisa! Ya me lo contarás otro día.','No pasa nada, a veces cuesta decidir. ¡Lo pensamos juntos otro día!']);
 else if((ctx==='renoCual'||ctx==='reno')&&PUEDO_RE.test(n))r=this.elige(CTXQ.reno.pre);
 else if(PUEDO_RE.test(n)&&this.mem.renoUlt&&this.n-this.mem.renoUlt<=2&&!/^(mascota|hermanos)/.test('x'))r=this.elige(CTXQ.reno.pre);
 else if(PUEDO_RE.test(n)&&c.pre.length)r=this.elige(c.pre);
 else if(!abierta&&SI_RE.test(n)&&!ACK_RE.test(n)&&pal<=7&&c.si.length)r=this.elige(c.si);
 else if(!abierta&&NO_RE.test(n)&&pal<=7&&c.no.length)r=this.elige(c.no);
 else if(otro)r='';
 else if(esPreg&&c.pre.length)r=this.elige(c.pre);
 else if(!esPreg&&pal<=12&&ctx!=='deseos')r=this.elige(c.otr);
 return r;
};
/* ===== v12 · Los elfos y las elfas que viajan a las casas (tema principal) ===== */
var R_MARCA=/\b(the elf on the shelf|elf on the shelf|elf on a shelf|elfos? on the shelf|elfo en la estanteria|elfa en la estanteria|scout elf|elves behaving badly|elf behaving badly|elves be having bad mood|elves having bad mood)\b/;
var R_ELFOS=/\b(elfos?|elfas?|elfs?|elves|duendes?|duendas?)\b/;
var ELF_NO_NOMBRE=/^(noel|navidad|navideno|navideena|viajero|viajera|travieso|traviesa|rojo|roja|verde|pequeno|pequena|magico|magica|bueno|buena|malo|mala|nuevo|nueva|mio|mia|tambien|ayer|hoy|anoche|esta|este|que|de|del|en|con|y|pero|porque|cuando|donde|se|ha|es|esta|muy|mas|ya|un|una|el|la|los|las|me|mi|lo|la|papa|mama|hermano|hermana|otro|otra|amigo|amiga)$/;
var ELF={
 general:[
  '¡Los elfos y las elfas que viajan a las casas son muy especiales! En diciembre salen del Polo Norte para acompañar a las familias y contarme cómo va todo.',
  'Me encanta hablar de los elfos y las elfas que visitan las casas en diciembre. Son mis pequeños ayudantes y me cuentan muchas cosas bonitas.',
  'Los elfos y las elfas de las casas son unos curiosos. Observan, juegan y cada noche vienen volando al Polo Norte a contarme lo que han visto.',
  '¡Qué ilusión que me hables de los elfos y las elfas! Son parte de la magia de diciembre y les encanta estar con los niños y las niñas.',
  'En el Polo Norte preparamos a los elfos y las elfas viajeros antes de diciembre. Les damos su gorrito rojo y muchas ganas de pasarlo bien.',
  'Los elfos y las elfas que van a las casas son como pequeños embajadores del Polo Norte. Llevan un poquito de magia a cada hogar.'],
 llegada:[
  '¡Qué emoción cuando llegan! Muchos elfos y elfas aparecen por sorpresa un día de diciembre, como si la magia los hubiera dejado allí.',
  'La llegada de {elfo} es un momento mágico. A veces aparecen en la cocina, otras en el salón, ¡siempre con una sorpresa!',
  'Cuando un elfo o una elfa llega a una casa, en el Polo Norte tocamos una campanita para celebrarlo. ¡Un nuevo miembro para la familia!',
  'Los elfos y las elfas viajeros suelen llegar a principios de diciembre, cuando empieza a oler a Navidad.',
  '¡Seguro que el día que llegó {eCarl} fue muy emocionante! Los elfos y las elfas están un poco nerviosos el primer día, pero enseguida se sienten como en casa.'],
 esconde:[
  '¡A los elfos y las elfas les encanta esconderse! Cada mañana aparecen en un sitio distinto, y encontrarlos es como un pequeño juego.',
  'A veces {elfo} aparece encima de la nevera, otras veces entre los libros o junto al árbol. ¡Nunca se sabe dónde estará!',
  'Buscar a {eCarl} por la mañana es una aventura. Mira detrás de las cortinas, entre los libros o junto a los juguetes.',
  'Los elfos y las elfas son muy buenos escondiéndose, pero siempre dejan alguna pista, como una risita o un poco de purpurina.',
  'Dicen que a {elfo} le gustan los sitios altos, para verlo todo. ¡Aunque a veces se esconde dentro de una zapatilla!',
  'Si un día no encuentras a {eCarl}, no te preocupes. Puede estar descansando en un rinconcito secreto antes de volver al Polo Norte.'],
 travesura:[
  '¡Jo, jo, jo! Las travesuras de los elfos y las elfas son famosas. Les encanta hacer pequeñas bromas sin hacer daño a nadie.',
  'Una vez un elfo llenó la cocina de harina y dejó huellas pequeñitas por todas partes. ¡Menuda sorpresa por la mañana!',
  'A algunas elfas les encanta el papel higiénico. Lo desenrollan por el salón y hacen un caminito blanco muy divertido.',
  'El chocolate es la perdición de muchos elfos y elfas. A veces aparecen con la carita manchada y una sonrisa pícara.',
  'Los elfos y las elfas traviesos hacen trastadas como esconder los calcetines, cambiar los adornos de sitio o dibujar sonrisas en los cristales con nieve falsa.',
  '¡Las travesuras son su forma de jugar! Mientras sean bromas que hacen reír a la familia, los elfos y las elfas se lo pasan en grande.',
  'Me han contado que {eCarl} es muy {etravieso}. ¡En el Polo Norte todos los elfos y elfas se ríen con sus trastadas!',
  'A veces los elfos y las elfas construyen fuertes con cajas, hacen muñecos con plastilina o dejan mensajes escritos con cereales.'],
 malhumor:[
  'Si {elfo} está de mal humor o ha hecho alguna trastada fea, no pasa nada. Hasta los elfos y las elfas tienen días raros, igual que nosotros.',
  'A veces los elfos y las elfas se ponen un poco gruñones porque echan de menos el Polo Norte. Con un poquito de cariño se les pasa.',
  'Si {eCarl} se ha portado mal, puedes dejarle una nota amable recordándole que las bromas tienen que hacer reír, no molestar.',
  'Los elfos y las elfas aprenden, igual que los niños y las niñas. Si un día se equivocan, al día siguiente pueden hacerlo mejor.',
  'Cuando un elfo o una elfa se enfada, en el Polo Norte le damos un chocolate caliente y una charla tranquila. ¡Funciona siempre!'],
 noche:[
  'Por la noche, cuando todos duermen, los elfos y las elfas se mueven con mucho cuidado para buscar un nuevo escondite.',
  'Los elfos y las elfas solo se mueven de noche. Por eso, si los miras fijamente durante el día, ¡parecen quietecitos como estatuas!',
  'Dicen que si alguien ve moverse a un elfo o a una elfa, se quedan quietos al instante. ¡Son muy rápidos!',
  'Cada noche {eCarl} aprovecha para estirar las piernas, dar un paseo por la casa y pensar en la travesura del día siguiente.'],
 informe:[
  'Cada noche los elfos y las elfas que viajan a las casas vuelan al Polo Norte para contarme cómo ha ido el día.',
  'Cuando la casa está dormida, {eCarl} vuelve volando al Polo Norte y me cuenta si todos están contentos y se portan bien.',
  'Me encanta cuando los elfos y las elfas llegan de noche con sus historias. Me cuentan las risas, los juegos y las cosas bonitas que han visto.',
  'Los elfos y las elfas no chivan nada malo, ¿eh? Sobre todo me cuentan las cosas buenas, como cuando ayudas en casa o compartes con tus hermanos.',
  'Antes del amanecer, {elfo} vuelve a casa para que lo encuentres por la mañana en un sitio nuevo.'],
 notocar:[
  'Es verdad que a los elfos y las elfas es mejor no tocarlos. Si alguien los toca, pueden perder un poquito de su magia.',
  'Mirar con los ojos y tocar con el corazón, eso dicen los elfos y las elfas. Así su magia sigue brillando.',
  'Si alguna vez tocas a {eCarl} sin querer, no te preocupes ni te pongas triste. Hay una manera mágica de devolverle la magia.',
  'Los elfos y las elfas son muy delicados, por eso prefieren que los miremos sin tocarlos. ¡Así pueden seguir haciendo su magia!'],
 canela:[
  '¡La canela es mágica para los elfos y las elfas! Si alguien toca a {eCarl}, se puede espolvorear un poquito de canela a su alrededor para devolverle la magia.',
  'Dicen que el olor a canela recuerda a los elfos y las elfas el Polo Norte, y así recuperan su magia y sus ganas de jugar.',
  'Si {elfo} ha perdido su magia, una pizca de canela con mucho cariño le ayuda a recuperarla. ¡Y además la casa huele a Navidad!',
  'La canela es uno de los secretos mejor guardados del Polo Norte. Devuelve la magia a los elfos y las elfas cuando alguien los toca.'],
 mascota:[
  '¡Uy, los gatos y los perros son muy curiosos! Si tu mascota toca a {eCarl}, no pasa nada, se le puede devolver la magia con un poquito de canela.',
  'A las mascotas les llama mucho la atención un elfo o una elfa pequeñito. Si lo tocan, la canela mágica lo arregla.',
  'Los animales no saben que los elfos y las elfas pierden magia si los tocan. No es culpa de nadie, y la canela siempre ayuda.',
  'En el Polo Norte los renos también son curiosos y a veces rozan a los elfos. ¡Por eso siempre tenemos canela a mano!'],
 noMovio:[
  'Si un día {eCarl} no se movió, puede que estuviera con mucho sueño después de un viaje largo al Polo Norte.',
  'A veces los elfos y las elfas se quedan en el mismo sitio porque están descansando o vigilando algo muy importante.',
  'No te preocupes si {elfo} no cambió de sitio. Al día siguiente seguro que busca un escondite nuevo.',
  'Puede que esa noche hubiera mucho trabajo en el Polo Norte y {eCarl} se quedara con los ojitos cerrados. ¡Hasta los elfos y las elfas necesitan dormir!'],
 notas:[
  '¡Qué bonito dejar notas a {eCarl}! Los elfos y las elfas las leen por la noche y a veces contestan con otra notita.',
  'A los elfos y las elfas les encanta recibir dibujos y cartas pequeñas. Se las traen al Polo Norte para enseñármelas.',
  'Si le escribes una nota a {elfo}, cuéntale algo bonito de tu día. ¡Le hará muchísima ilusión!',
  'Algunas elfas dejan notas con pistas para encontrarlas por la mañana. ¡Son muy juguetonas!'],
 amigos:[
  '¡Qué bien que {eCarl} tenga amigos! A veces los elfos y las elfas se visitan por la noche y se cuentan sus aventuras.',
  'Los elfos y las elfas de las casas son muy amigos entre ellos. En el Polo Norte se reúnen para contarse las travesuras del día.',
  'Si {elfo} tiene un amigo o una amiga elfa, seguro que juntos hacen trastadas todavía más divertidas.',
  'Los amigos elfos y las amigas elfas se ayudan mucho. Si uno está triste, el otro le anima con una canción.'],
 vuelta:[
  'En Nochebuena, los elfos y las elfas que viajan a las casas vuelven al Polo Norte para celebrar la Navidad con todos nosotros.',
  'Cuando llega la Nochebuena, {eCarl} se despide y vuelve a casa, al Polo Norte, para ayudar con los últimos preparativos.',
  'La vuelta al Polo Norte es muy emotiva. Los elfos y las elfas cuentan todo lo que han vivido y descansan hasta el año siguiente.',
  'Aunque {elfo} vuelva al Polo Norte en Nochebuena, se lleva en el corazón todos los momentos bonitos que ha vivido con tu familia.'],
 comoEsta:[
  '¡Gracias por preguntar por {eCarl}! Seguro que está bien y {econtento} de estar con tu familia.',
  'Los elfos y las elfas que viajan a las casas suelen estar muy felices, sobre todo cuando juegan y se ríen con los niños y las niñas.',
  'Si quieres saber cómo está {elfo}, fíjate en su carita por la mañana. ¡Seguro que tiene una sonrisa!',
  'Me alegra mucho que te preocupes por {eCarl}. Eso demuestra que tienes un corazón muy grande.'],
 quedar:[
  'Entiendo que quieras que {eCarl} se quede para siempre. Aunque vuelva al Polo Norte, siempre se acordará de ti.',
  'Los elfos y las elfas viajeros vuelven al Polo Norte en Nochebuena, pero la magia de diciembre regresa cada año.',
  'Aunque no pueda prometer nada, te aseguro que {elfo} te llevará siempre en su corazón.',
  'Guardar los recuerdos de {eCarl} es como guardar un poquito de magia. ¡Y cada diciembre la magia vuelve!'],
 taller:[
  'En el taller del Polo Norte hay muchísimos elfos y elfas. Unos hacen juguetes, otras pintan, y algunos prueban los trineos.',
  'Los elfos y las elfas del taller trabajan cantando villancicos. ¡Es un sitio lleno de alegría!',
  'Mis elfos y elfas llevan peto o vestido verde, cinturón negro, camiseta de rayas rojas y blancas, cuello blanco y gorro rojo de punta.',
  'Algunos elfos y elfas del taller son los que viajan a las casas en diciembre. ¡Les encanta conocer a las familias!',
  'En el taller hay una elfa jefa que organiza las listas y un elfo que se encarga de los lazos. ¡Todos trabajan en equipo!'],
 nombre:[
  '¡{eN}! Qué nombre tan bonito para {etu}. Lo apunto en mi libreta mágica.',
  '¡Me encanta el nombre {eN}! Seguro que {eN} está {eorgullo} de llamarse así.',
  '{eN}, ¡qué nombre tan especial! Se lo diré a los elfos y las elfas del taller.',
  '¡Qué bien, ahora ya sé cómo se llama! Hola, {eN}, te mando un saludo desde el Polo Norte.']
};
var ELF_MEMO=['¡Por cierto, dale un saludo a {eCarl} de mi parte!','Me acuerdo de {eCarl}, ¿eh? Seguro que esta noche me cuenta algo de ti.','¿Y cómo está {eCarl} hoy? ¡Espero que esté {econtento}!','Los elfos y las elfas del taller me preguntan mucho por {eCarl}.'];
var ELF_MARCA=['¡Qué bonito que me hables de los elfos y las elfas que viajan a las casas! Me encanta saber de ellos.','¡Ah, los elfos y las elfas que visitan las casas en diciembre! Son de mis ayudantes favoritos.'];
var ELF_PREG={
 elfoNombre:{q:['¿Cómo se llama {etu}?','¿Tu elfo o tu elfa tiene nombre? ¿Cómo se llama?'],clarif:'Te preguntaba cómo se llama {etu}.'},
 elfoLugar:{q:['¿Dónde apareció {etu} esta mañana?','¿Cuál es el escondite favorito de {etu}?'],clarif:'Te preguntaba dónde aparece {etu} por las mañanas.'},
 elfoTravesura:{q:['¿Qué travesura ha hecho {etu} estos días?','¿Cuál ha sido la travesura más divertida de {etu}?'],clarif:'Te preguntaba qué travesuras ha hecho {etu}.'},
 elfoLlegada:{q:['¿Cuándo llegó {etu} a tu casa?','¿Te acuerdas del día que llegó {etu}?'],clarif:'Te preguntaba cuándo llegó {etu} a tu casa.'},
 elfoFeliz:{q:['¿Crees que {etu} está {econtento} en tu casa?','¿Tu elfo o tu elfa está feliz?'],clarif:'Te preguntaba si crees que {etu} está {econtento} en tu casa.'}
};

ELF.general.push('Los elfos y las elfas de las casas llegan con una misión muy bonita, que es llenar diciembre de risas y sorpresas.','Cada elfo y cada elfa viajero tiene su propia personalidad. Algunos son bromistas, otros muy dormilones y otros muy curiosos.','En el Polo Norte nos hace mucha ilusión saber que los elfos y las elfas están cuidando de las familias.','Los elfos y las elfas viajeros llevan en el bolsillo un poquito de nieve mágica, para que no echen de menos el Polo Norte.','Es un honor para mí que los elfos y las elfas visiten las casas. Les doy un abrazo muy fuerte antes de que salgan de viaje.');
ELF.llegada.push('El día que llega {eCarl} es especial. En el Polo Norte lo despedimos con una fiesta de bolas de nieve.','Aunque parezca que los elfos y las elfas aparecen de repente, en realidad viajan un montón para llegar a tiempo.','Para llegar a una casa, un elfo o una elfa vuela con un copo de nieve gigante. ¡Aterrizan muy suavecito!');
ELF.esconde.push('Los elfos y las elfas eligen los escondites con mucho cuidado, y les gusta cambiar cada noche para sorprender.','Un día {elfo} puede estar junto a las luces del árbol y al siguiente en el borde de una taza. ¡Qué divertido!','Los mejores escondites de los elfos y las elfas son los que están a la vista, pero nadie mira. ¡Jo, jo, jo!','Si miras con mucha atención, a veces se nota una huellita de purpurina cerca del escondite de {eCarl}.');
ELF.travesura.push('Algunas elfas dibujan caritas en el espejo con la pasta de dientes. ¡Es una travesura muy limpia!','Los elfos y las elfas a veces visten a los peluches con gorritos rojos mientras todos duermen.','Una vez un elfo se disfrazó de muñeco de nieve y dio un susto simpático a toda la familia.','Las travesuras favoritas de los elfos y las elfas son las que hacen sonreír a todos por la mañana.','Los elfos y las elfas son muy cuidadosos. Sus travesuras nunca rompen nada ni hacen daño a nadie.','Si {eCarl} hizo una travesura, seguro que se lo pasó genial pensándola toda la noche.');
ELF.malhumor.push('Hay días en que a los elfos y las elfas les sale una travesura que no tiene tanta gracia. Entonces piden perdón en el Polo Norte y lo intentan de nuevo.','Un elfo o una elfa con mal humor necesita un abrazo y una canción. Yo siempre se lo doy cuando vuelven.','Si {eCarl} se ha pasado de travieso, una notita cariñosa suele arreglarlo todo.');
ELF.noche.push('Los elfos y las elfas no hacen ruido cuando se mueven. Pisan con sus botitas rojas como si fueran copos de nieve.','De noche {eCarl} va de puntillas por la casa, ¡y a veces se le escapa una risita!','Los elfos y las elfas se mueven tan deprisa que nadie los ve. Es parte de su magia.');
ELF.informe.push('Cuando {eCarl} llega al Polo Norte, me cuenta las cosas bonitas del día mientras toma un chocolate calentito.','Los elfos y las elfas me traen noticias de ayuda en casa, de abrazos y de risas. ¡Eso es lo que más me gusta oír!','Cada noche escucho muchas historias de elfos y elfas. ¡No me canso de oírlas!');
ELF.notocar.push('Si quieres acercarte mucho a {eCarl}, puedes decirle algo bonito en voz baja. Los elfos y las elfas oyen todo.','Los elfos y las elfas prefieren los saludos con la mano en el aire, y no con las manos encima. ¡Así guardan su magia!','Es mejor mirar a {eCarl} sin tocar, aunque se te quede una cosquillita en los dedos.');
ELF.canela.push('Un poquito de canela alrededor de {eCarl}, un deseo bonito y a la mañana siguiente la magia suele estar de vuelta.','La canela huele a Navidad y a Polo Norte, y los elfos y las elfas la adoran.');
ELF.mascota.push('Los gatos y los perros no lo hacen con mala intención. Solo quieren jugar con {eCarl}. Con un poquito de canela mágica todo se arregla.','Si tu mascota se acercó a {eCarl}, una pizca de canela cerca y mucho cariño suelen devolverle la magia.');
ELF.noMovio.push('Hay noches en que los elfos y las elfas se quedan observando la casa y no cambian de sitio. ¡Es su forma de cuidaros!','Si {eCarl} no se movió, seguro que estaba pensando en una travesura muy especial para otro día.');
ELF.notas.push('Las notas que se dejan a {eCarl} llegan al Polo Norte por la mañana. ¡A veces las colgamos en el tablón del taller!','Si quieres, puedes dejarle a {eCarl} un dibujo o una pregunta, y ver si por la mañana aparece una respuesta.','A los elfos y las elfas les emociona mucho recibir cartitas con letra de niño y de niña.');
ELF.amigos.push('Los elfos y las elfas hacen amigos de todos los sitios, también peluches, muñecos y adornos de Navidad.','En el Polo Norte, los elfos y las elfas se cuentan sus aventuras como si fueran cuentos.');
ELF.vuelta.push('El 24 de diciembre los elfos y las elfas viajeros regresan al Polo Norte, y nos cuentan cómo ha sido la casa que visitaron.','Cuando {eCarl} regrese al taller, lo celebraremos con una fiesta y un gran abrazo.','Los elfos y las elfas se despiden con mucho cariño, aunque saben que volverán cuando llegue la magia de diciembre.');
ELF.quedar.push('Lo bonito es que {eCarl} vuelve cada diciembre, y cada vez trae aventuras nuevas.','Aunque se despida en Nochebuena, los elfos y las elfas dejan una chispita de su magia en cada casa.');
ELF.comoEsta.push('Seguro que {eCarl} se siente muy {equerido} en tu casa. Los elfos y las elfas lo notan cuando los quieren.','Si cuidas de {elfo} con cariño, estará feliz. Y por las noches me lo cuenta.');
ELF.taller.push('En el taller hay elfos que pintan trenes y elfas que cosen peluches. ¡Todo huele a madera y a canela!','Los elfos y las elfas del taller tienen un reloj especial que les avisa cuándo toca tomar chocolate caliente.','Algunos elfos y elfas se especializan en lazos, otros en pegatinas y otros en probar juguetes.');
ELF.nombre.push('¡Qué nombre tan simpático, {eN}! Los elfos y las elfas del Polo Norte van a querer conocer a {etu}.','¡{eN}! Me encanta. Lo escribo en mi libreta junto al tuyo.');

MEMO.elfo=ELF_MEMO;
var ELF_ORDEN=['elfoNombre','elfoLugar','elfoTravesura','elfoLlegada','elfoFeliz'];
/* ================= API ================= */
function cuenta(){
 var temas=TEMAS.filter(function(t){return t.r.length;}).length+Object.keys(CUIDA).length+4;
 var resp=0;TEMAS.forEach(function(t){resp+=t.r.length;});
 [ACK,CUIDA_TRAS,DESEO_R,DESEO_ANIMAL,DESEO_PANTALLA,DESEO_BONITO,DESEO_MUCHOS,FALLBACK,FALLBACK_PREG,NOSENTIDO,REPE,EMOJI,FEO,INSULTO,PRIVADO,CUIDA_SIGUE,MASCOTA_R,MASCOTA_NOMBRE,MASCOTA_NOMBRE_OK,HERMANO_R,NOMBRE_OK,NOMBRE_OTRA,NOMBRE_SIN,PIDE_EDAD,EDAD_OK_P,EDAD_OK_M,EDAD_OK_G,EDAD_NO,PIDE_PAIS,PAIS_OK,PAIS_OK_0,PAIS_OTRA,SALUDOS,SALUDOS_VUELVE,AUSENTE,AUSENTE_COLA,DESPIDE_COLA].forEach(function(a){resp+=a.length;});
 Object.keys(CUIDA).forEach(function(k){resp+=CUIDA[k].length;});
 Object.keys(PREG).forEach(function(k){var p=PREG[k];resp+=p.q.length+(p.si||[]).length+(p.no||[]).length;});
 Object.keys(RESP_A).forEach(function(k){resp+=RESP_A[k].length;});
 Object.keys(MEMO).forEach(function(k){resp+=MEMO[k].length;});
 var elfR=0;Object.keys(ELF).forEach(function(k){elfR+=ELF[k].length;});var elfP=0;Object.keys(ELF_PREG).forEach(function(k){elfP+=(ELF_PREG[k].q||[]).length;});
 return {despedidasCombinaciones:DESP_ABRE.length*DESP_EXCUSA.length*DESP_CIERRE.length,despedidasExcusas:DESP_EXCUSA.length,saludosCombinaciones:SAL_ABRE.length*SAL_ESCENA.length*SAL_PIDE.length+SALV_ABRE.length*SALV_ESCENA.length*SALV_PIDE.length+SALH_ABRE.length*SALH_PIDE.length,ausenteCombinaciones:AUS_PRED.length*AUS_CIERRE.length,elfoSubtemas:Object.keys(ELF).length,elfoRespuestas:elfR+ELF_MARCA.length+ELF_MEMO.length,elfoPreguntas:elfP,temas:temas+Object.keys(ELF).length,respuestas:resp+elfR,preguntas:Object.keys(PREG).length,saludos:SALUDOS.length+SALUDOS_VUELVE.length,despedidas:DESPEDIDAS.length,despedidasSuaves:DESPEDIDAS_SUAVE.length,ausente:AUSENTE.length};
}
/* r43b métodos */
C.sorpresaOtro=function(o,n){
 var q=detectaSorpresaOtro(n); if(!q)return null;
 var self=this, ok=SORPRESA_OTRO.filter(function(s){return !self.usadas['so|'+s];}); if(!ok.length)ok=SORPRESA_OTRO;
 var s=al(ok); this.usadas['so|'+s]=1;
 return this.rellena(s.replace(/\{q\}/g,q));
};
C.padresNueva=function(){
 var d=new Date(); this.padresId='c'+d.getTime().toString(36)+Math.floor(Math.random()*1e4).toString(36);
 this.padresConv={id:this.padresId,ts:d.getTime(),fecha:fechaTxt(d)+' '+horaTxt(d),nombre:'',mensajes:[]};
};
C.padresApunta=function(quien,txt){
 if(this.ausenteFlag||!this.padresConv)return;
 var c=this.padresConv; c.mensajes.push({quien:quien,texto:String(txt),hora:horaTxt(new Date())});
 if(this.mem&&this.mem.nombre)c.nombre=this.mem.nombre;
 var a=leePadres(), i=-1; for(var k=0;k<a.length;k++)if(a[k]&&a[k].id===c.id)i=k;
 if(i<0){a.push(c);while(a.length>TOPE_PADRES)a.shift();} else a[i]=c;
 guardaPadresLS(a);
};
C.padresMonta=function(){
 var self=this; cssPadres();
 var chat=this.z.querySelector('.cs-chat'); if(!chat||chat.querySelector('.cs-padres-btn'))return;
 var b=document.createElement('button'); b.type='button'; b.className='cs-padres-btn'; b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M7 10V7a5 5 0 0 1 10 0v3" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><rect x="4.5" y="10" width="15" height="11" rx="2.5" fill="currentColor"/></svg><span>Padres</span>';
 b.setAttribute('aria-label','Zona de padres, conversaciones guardadas'); b.title='';
 b.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();self.padresAbre();});
 var xb=this.cab.querySelector('.cs-chat-cerrar'); if(xb)this.cab.insertBefore(b,xb); else this.cab.appendChild(b); this.padresBtn=b;
};
C.padresCierra=function(){if(this.padresCapa){this.padresCapa.remove();this.padresCapa=null;}};
C.padresAbre=function(){
 var self=this; this.padresCierra();
 var capa=document.createElement('div'); capa.className='cs-padres-capa';
 capa.innerHTML='<div class="cs-padres-caja" role="dialog" aria-modal="true" aria-label="Zona de padres"><div class="cs-padres-cab"><b class="cs-padres-tit">Zona de padres</b><button type="button" class="cs-padres-x" aria-label="Volver al chat">×</button></div><div class="cs-padres-cuerpo"></div></div>';
 this.z.querySelector('.cs-chat').appendChild(capa); this.padresCapa=capa;
 capa.querySelector('.cs-padres-x').addEventListener('click',function(){self.padresCierra();});
 capa.addEventListener('click',function(e){if(e.target===capa)self.padresCierra();});
 this.padresPregunta('');
};
C.padresPregunta=function(aviso){
 var self=this, cuerpo=this.padresCapa.querySelector('.cs-padres-cuerpo'); this.padresOp=nuevaOperacion();
 this.padresCapa.querySelector('.cs-padres-tit').textContent='Zona de padres';
 cuerpo.innerHTML='<p class="cs-padres-nota">Esta zona es solo para personas adultas. Resuelve esta operación para ver las conversaciones guardadas en este dispositivo.</p>'+
  '<div class="cs-padres-preg">'+esc(this.padresOp.txt)+' = ?</div>'+
  '<form class="cs-padres-fila"><input class="cs-padres-in" type="text" inputmode="numeric" autocomplete="off" aria-label="Resultado"><button type="submit" class="cs-padres-b">Entrar</button></form>'+
  '<p class="cs-padres-aviso" aria-live="polite">'+esc(aviso||'')+'</p>'+
  '<button type="button" class="cs-padres-link cs-padres-cambia">Cambiar pregunta</button>';
 cuerpo.querySelector('form').addEventListener('submit',function(e){
  e.preventDefault(); var v=cuerpo.querySelector('.cs-padres-in').value.replace(',', '.').trim();
  if(v!==''&&Number(v)===self.padresOp.res)self.padresLista();
  else self.padresPregunta('Casi, prueba con esta otra operación.');
 });
 cuerpo.querySelector('.cs-padres-cambia').addEventListener('click',function(){self.padresPregunta('');});
 try{cuerpo.querySelector('.cs-padres-in').focus();}catch(e){}
};
C.padresLista=function(){
 var self=this, cuerpo=this.padresCapa.querySelector('.cs-padres-cuerpo');
 this.padresCapa.querySelector('.cs-padres-tit').textContent='Conversaciones guardadas';
 var a=leePadres().filter(function(c){return c&&c.mensajes&&c.mensajes.length;}).slice().reverse();
 var h='<p class="cs-padres-nota">Se guardan solo en este móvil u ordenador, nunca se envían a ningún sitio. Se conservan las últimas '+TOPE_PADRES+' conversaciones.</p>';
 if(!a.length)h+='<p style="text-align:center;margin:18px 0">Todavía no hay ninguna conversación guardada en este dispositivo.</p>';
 a.forEach(function(c){
  var nm=c.nombre?esc(c.nombre):'Sin nombre todavía';
  h+='<button type="button" class="cs-padres-item" data-id="'+esc(c.id)+'"><span><b>'+nm+'</b><br><small>'+esc(c.fecha||'')+'</small></span><small>'+c.mensajes.length+' mensajes</small></button>';
 });
 h+='<div class="cs-padres-acciones"><button type="button" class="cs-padres-b suave cs-padres-volver">Volver al chat</button>'+(a.length?'<button type="button" class="cs-padres-b rojo cs-padres-todo">Borrar todo</button>':'')+'</div><div class="cs-padres-confzona"></div>';
 cuerpo.innerHTML=h;
 Array.prototype.forEach.call(cuerpo.querySelectorAll('.cs-padres-item'),function(b){b.addEventListener('click',function(){self.padresVer(b.getAttribute('data-id'));});});
 cuerpo.querySelector('.cs-padres-volver').addEventListener('click',function(){self.padresCierra();});
 var t=cuerpo.querySelector('.cs-padres-todo');
 if(t)t.addEventListener('click',function(){self.padresConfirma(cuerpo.querySelector('.cs-padres-confzona'),'¿Seguro que quieres borrar todas las conversaciones guardadas?',function(){guardaPadresLS([]);self.padresLista();});});
};
C.padresConfirma=function(zona,txt,si){
 zona.innerHTML='<div class="cs-padres-conf">'+esc(txt)+'<div class="cs-padres-acciones"><button type="button" class="cs-padres-b rojo cs-padres-si">Sí, borrar</button><button type="button" class="cs-padres-b suave cs-padres-no">Cancelar</button></div></div>';
 zona.querySelector('.cs-padres-si').addEventListener('click',si);
 zona.querySelector('.cs-padres-no').addEventListener('click',function(){zona.innerHTML='';});
};
C.padresBusca=function(id){var a=leePadres();for(var k=0;k<a.length;k++)if(a[k]&&a[k].id===id)return a[k];return null;};
C.padresVer=function(id){
 var self=this, c=this.padresBusca(id); if(!c)return this.padresLista();
 var cuerpo=this.padresCapa.querySelector('.cs-padres-cuerpo');
 this.padresCapa.querySelector('.cs-padres-tit').textContent=(c.nombre||'Conversación')+' · '+(c.fecha||'');
 var h='<div class="cs-padres-conv">'+c.mensajes.map(function(m){return '<div class="cs-padres-m '+(m.quien==='nino'?'nino':'santa')+'"><b style="font-size:11px;opacity:.7">'+(m.quien==='nino'?esc(c.nombre||'El peque'):'Papá Noel')+'</b><br>'+esc(m.texto)+'<small>'+esc(m.hora||'')+'</small></div>';}).join('')+'</div>'+
  '<div class="cs-padres-acciones"><button type="button" class="cs-padres-b cs-padres-desc">Descargar</button><button type="button" class="cs-padres-b rojo cs-padres-borra">Borrar</button><button type="button" class="cs-padres-b suave cs-padres-atras">Volver a la lista</button><button type="button" class="cs-padres-b suave cs-padres-volver">Volver al chat</button></div><div class="cs-padres-confzona"></div>';
 cuerpo.innerHTML=h;
 cuerpo.querySelector('.cs-padres-desc').addEventListener('click',function(){self.padresDescarga(c);});
 cuerpo.querySelector('.cs-padres-borra').addEventListener('click',function(){self.padresConfirma(cuerpo.querySelector('.cs-padres-confzona'),'¿Seguro que quieres borrar esta conversación?',function(){guardaPadresLS(leePadres().filter(function(x){return !x||x.id!==id;}));self.padresLista();});});
 cuerpo.querySelector('.cs-padres-atras').addEventListener('click',function(){self.padresLista();});
 cuerpo.querySelector('.cs-padres-volver').addEventListener('click',function(){self.padresCierra();});
};
C.padresHtml=function(c){
 var nm=c.nombre||'tu peque';
 var msgs=c.mensajes.map(function(m){var nino=m.quien==='nino';return '<div class="m '+(nino?'nino':'santa')+'"><div class="q">'+(nino?esc(c.nombre||'El peque'):'Papá Noel')+'</div><div>'+esc(m.texto)+'</div><div class="h">'+esc(m.hora||'')+'</div></div>';}).join('');
 return '<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Conversación con Papá Noel · '+esc(nm)+'</title><style>'+
 'body{margin:0;background:#f6ecd6;font-family:Georgia,"Times New Roman",serif;color:#3b2416}'+
 '.hoja{max-width:720px;margin:18px auto;background:#fffdf6;border:3px solid #d9a441;border-radius:16px;overflow:hidden;box-shadow:0 6px 20px rgba(60,20,0,.15)}'+
 'header{background:linear-gradient(180deg,#a3202c,#7d1620);color:#fff;text-align:center;padding:18px 14px;border-bottom:4px solid #d9a441}'+
 'header h1{margin:0;font-size:28px}header p{margin:6px 0 0;color:#ffe9c2}'+
 '.copos{color:#d9a441;letter-spacing:8px;font-size:16px}'+
 'main{padding:16px 18px;display:flex;flex-direction:column}'+
 '.m{max-width:80%;padding:9px 13px;border-radius:14px;margin:0 0 10px;line-height:1.4}.santa{background:#f3e3c3;align-self:flex-start;border-bottom-left-radius:4px}.nino{background:#dcefdc;align-self:flex-end;border-bottom-right-radius:4px}'+
 '.q{font-size:12px;font-weight:bold;opacity:.7}.h{font-size:11px;opacity:.6;text-align:right;margin-top:3px}'+
 'footer{text-align:center;padding:12px;color:#7a5a40;font-size:13px;border-top:2px dashed #e2c98f}'+
 '.imp{display:block;margin:14px auto;background:#1f6b3a;color:#fff;border:2px solid #d9a441;border-radius:10px;padding:10px 18px;font-size:16px;cursor:pointer}'+
 '@media print{.imp{display:none}body{background:#fff}.hoja{box-shadow:none;margin:0;max-width:none}}'+
 '</style></head><body><button class="imp" onclick="window.print()">Imprimir o guardar en PDF</button><div class="hoja"><header><div class="copos">❄ ❄ ❄</div><h1>Conversación con Papá Noel</h1><p>'+esc(nm)+' · '+esc(c.fecha||'')+'</p></header><main>'+msgs+'</main><footer>🎄 Somos Elfos · somoselfos.com 🎄<br>Guardado con cariño desde el Polo Norte</footer></div></body></html>';
};
C.padresDescarga=function(c){
 try{
  var blob=new Blob([this.padresHtml(c)],{type:'text/html;charset=utf-8'}), url=URL.createObjectURL(blob);
  var a=document.createElement('a'); a.href=url; a.download='conversacion-papa-noel-'+String(c.nombre||'peque').toLowerCase().replace(/[^a-z0-9áéíóúñ]+/gi,'-')+'-'+String(c.fecha||'').replace(/[\/ :]/g,'-')+'.html';
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(function(){URL.revokeObjectURL(url);},4000);
 }catch(e){}
};
var actual=null;
window.CartaSantaChat={
 abrir:function(cont,op){op=op||{};if(window.CartaSantaChat._rapido)op.rapido=window.CartaSantaChat._rapido;if(actual)actual.parar();actual=new Chat(cont,op);actual.empieza();return actual;},
 parar:function(){if(actual){actual.parar();actual=null;}},
 disponible:function(){var ls=leeLS();return !(ls.dia===hoy()&&ls.fin);},
 _reset:function(){try{localStorage.removeItem(CLAVE);}catch(e){}},
 _actual:function(){return actual;},
 _cuenta:cuenta
};
})();
