// «La última batalla de un ave fénix» — historia a dos voces: Arlen y Alex.
// Cada nodo es una escena cinematográfica (con animación y diálogo) o un tramo jugable.
const ACTS=['I · Las ventanas','II · El océano','III · La otra orilla','IV · Quedarse']

const STORY=[
{type:'scene',id:'act1',act:0,title:'I · Las ventanas',bg:'roomCold',clockMax:5.8,
 beats:[
  {at:0,text:'Durante muchos años, Arlen creyó que no estaba hecha para ser cariñosa.',who:'arlen',mood:'calm'},
  {at:2.5,text:'Era seca, de pocas muestras de afecto. No acostumbraba decir palabras bonitas.',who:'arlen',mood:'calm'}
 ]},
{type:'scene',id:'child',act:0,title:'La habitación cerrada',bg:'roomCold',clockMax:15,
 props:['childWindow'],
 beats:[
  {at:.4,text:'Había aprendido a vivir de esa manera y, con el tiempo, llegó a pensar que simplemente era su forma de ser.',who:'arlen',mood:'calm'},
  {at:4.4,text:'Incluso creyó haberse enamorado una vez. Pasó varios años en una relación donde nunca aprendió a ceder, donde sus necesidades siempre iban primero.',who:'arlen',mood:'sad'},
  {at:9.2,text:'No parecía existir espacio para cambiar demasiado por alguien más.',who:'arlen',mood:'sad'},
  {at:12.2,text:'Hasta que apareció él. Alex.',who:'arlen',mood:'smile',big:'Alex',think:'heart'}
 ]},
{type:'play',id:'meet',act:0,title:'El parque de las conversaciones',bg:'parkWarm',len:4600,player:'alex',
 intro:'Caminá con Arlen. Tocá para saltar, dos veces para el doble salto.',
 objects:[
  ['heart',420,30],['heart',480,72],['heart',540,30],['heart',980,62],['heart',1040,98],['heart',1100,62],
  ['letter',1360,42,'nota1'],['heart',1720,30],['heart',1780,70],['heart',1840,110],['heart',1900,70],
  ['heart',2320,56],['heart',2380,92],['heart',2970,30],['heart',3030,66],['letter',3450,44,'nota2'],
  ['heart',3900,76],['heart',3960,112],['heart',4020,76]
 ],
 wisps:[[2100,24],[2650,27],[3650,30]],
 checkpoints:[1500,3100],
 secrets:[{x:1130,h:102,id:'flor',name:'Un beso imaginado',text:'Alex se distrae pensando en cómo sería besarte sin que te pongas tan nerviosa… y le encanta la idea de lograrlo.'},
          {x:3300,h:108,id:'sonrisa',name:'Una mano que quiere sostener',text:'Dice que si pudiera, ahora mismo te tomaría la mano y no te soltaría en toda la tarde.'}],
 interactables:[{x:1360,h:42,id:'nota1',label:'Leer',title:'Lo que no sabía decir',lines:['Se preguntaba si había comido, si estaba cansado, si había tenido un buen día.','Empezó a usar palabras que antes le costaban tanto, solo para cuidarlo.']},
                {x:3450,h:42,id:'nota2',label:'Leer',title:'Escucharlo',lines:['Le gustaba escucharlo explicar cosas que a veces ni siquiera entendía,','simplemente porque le gustaba verlo hablar de aquello que le apasionaba.']}],
 triggers:[
  {at:900,who:'arlen',text:'Empezó a preocuparse por cosas que antes parecían insignificantes.'},
  {at:2000,who:'arlen',text:'Descubrió que también quería ser un refugio para alguien.'},
  {at:2900,who:'arlen',text:'Por primera vez en mucho tiempo, no sentía que tuviera que protegerse de todo.'},
  {at:4100,who:'arlen',text:'Pero había algo que nunca consiguió silenciar del todo: el miedo.'}
 ]},
{type:'scene',id:'windows',act:0,title:'Pequeñas ventanas',bg:'parkWarm',clockMax:20.8,
 props:['windows'],
 beats:[
  {at:.4,text:'No era perfecta. Seguía siendo vergonzosa, sencilla y sensible.',who:'arlen',mood:'sad',think:'sad'},
  {at:3.2,text:'—Y me gustas así, Arlen —le dijo él—. Vergonzosa, sencilla, sensible. No necesito que seas perfecta.',who:'alex',mood:'laugh',think:'heart'},
  {at:6.8,text:'Con él había conseguido soltarse un poquito. Aquella persona que había mantenido sus sentimientos bajo llave comenzó a abrir pequeñas ventanas.',who:'arlen',mood:'smile'},
  {at:10.6,text:'Pero el miedo seguía ahí: no ser suficiente. Ella era estable, tranquila; él parecía pertenecer a otro mundo.',who:'arlen',mood:'sad',think:'plead'},
  {at:14.2,text:'—Nunca fuiste poca cosa para mí —respondió Alex—. El que a veces no sabe decir lo que siente soy yo.',who:'alex',mood:'sad',think:'sad'},
  {at:17.6,text:'«¿Y si me quiere, pero no soy la persona con la que realmente quiere vivir su vida?»',who:'arlen',mood:'cry',think:'broken'}
 ]},
{type:'scene',id:'question',act:1,title:'Dos palabras',bg:'station',clockMax:14.3,
 props:['question'],
 beats:[
  {at:.4,text:'A veces solo necesitaba escuchar que él también la imaginaba en su futuro.',who:'arlen',mood:'sad'},
  {at:3.2,text:'Hasta que una noche decidió preguntárselo. Le preguntó si creía que ella era lo que quería en su vida.',who:'arlen',mood:'sad',think:'plead'},
  {at:7,text:'—No sé.',who:'alex',mood:'numb',big:'«No sé.»',think:'sad'},
  {at:10,text:'Nada más. Dos palabras que dejaron un silencio enorme, y que Arlen guardó como si fueran una sentencia.',who:'arlen',mood:'cry',think:'broken'}
 ]},
{type:'scene',id:'ashes',act:1,title:'Cenizas',bg:'storm',clockMax:12.8,
 props:['fallPhoenix'],
 beats:[
  {at:.4,text:'No porque hubiera dejado de quererlo, sino porque comenzó a preguntarse cuánto tiempo más podría seguir intentando ser suficiente sin olvidarse de sí misma.',who:'arlen',mood:'cry',think:'broken'},
  {at:5.1,text:'Aun así, no dejó de remar. Porque ella era así: se consideraba un ave fénix.',who:'arlen',mood:'calm'},
  {at:8.2,text:'Podía caer, convertirse en cenizas y aun así encontrar la manera de levantarse, con el corazón todavía latiendo por él.',who:'arlen',mood:'calm',big:'Un ave fénix',think:'sparkle'}
 ]},
{type:'play',id:'seaArlen',act:1,title:'El océano de las tormentas',bg:'storm',len:6600,player:'arlen',boat:true,
 intro:'Arlen rema en medio del océano. Saltá las sombras del olvido y recogé los recuerdos.',
 objects:[
  ['heart',420,40],['heart',480,86],['heart',540,40],['letter',980,50,'mar1'],
  ['heart',1500,46],['heart',1560,92],['heart',1620,46],['heart',2240,34],['heart',2300,74],
  ['letter',2860,54,'mar2'],['heart',3440,44],['heart',3500,90],['heart',3560,44],
  ['heart',4140,52],['letter',4720,46,'mar3'],['heart',5340,36],['heart',5400,82],['heart',6000,48]
 ],
 wisps:[[1250,26],[1980,28],[2600,30],[3220,27],[3900,31],[4520,28],[5100,33],[5760,29]],
 checkpoints:[1600,3300,5000],
 secrets:[{x:1120,h:104,id:'promesa',name:'Un secreto de Alex',text:'«Si te caés al mar, nado hasta vos. Aunque no sepa nadar.» — Alex, intentando sonar valiente.'},
          {x:2770,h:100,id:'risa',name:'Tu risa es su canción favorita',text:'Alex confesó que pone tus mensajes de voz en repeat solo para escucharte reír. No lo niegues: te va a gustar.'},
          {x:4300,h:108,id:'abrazo',name:'Un abrazo pendiente',text:'Prometió que cuando te vea te va a dar el abrazo más largo del mundo. Andá pensando dónde esconderte, porque va en serio.'}],
 interactables:[{x:980,h:50,id:'mar1',label:'Leer',title:'Carta mojada',lines:['No quería convertirlo en un recuerdo.','Quería vivirlos: escucharlo hablar durante horas, verlo alcanzar sus sueños, estar ahí.']},
                {x:2860,h:54,id:'mar2',label:'Leer',title:'Amar no es saber',lines:['Amar a alguien no siempre significa saber si esa persona quiere recorrer el mismo camino,','y eso duele todavía más cuando se quiere de verdad.']},
                {x:4720,h:46,id:'mar3',label:'Leer',title:'Levantarse',lines:['Sabía que había algo que nadie podía quitarle: la capacidad de levantarse una vez más.']}],
 triggers:[
  {at:700,who:'arlen',text:'Un océano inmenso, oscuro y lleno de tormentas. No sabía cuánto faltaba para llegar a la orilla.'},
  {at:2400,who:'arlen',text:'Quizás al llegar descubriría que todos sus miedos habían sido pensamientos que nunca se hicieron realidad.'},
  {at:3800,who:'arlen',text:'O quizás encontraría a Alex esperándola… o descubriría que había remado hacia un lugar al que nunca llegarían juntos.'},
  {at:5500,who:'arlen',text:'Y esa era la parte que más miedo le daba, porque seguía queriéndolo con todo.'}
 ]},
{type:'mini',id:'miniRow',game:'row',act:1,title:'El pulso del remo',bg:'storm',need:5,
 intro:'Tocá cuando el anillo dorado coincida con el remo.',
 doneText:'El fénix encontró su ritmo entre las olas.'},
{type:'scene',id:'phoenix',act:1,title:'La última batalla',bg:'storm',clockMax:12,
 props:['phoenixRise'],
 beats:[
  {at:.4,text:'Porque ella no quería convertirlo en un recuerdo.',who:'arlen',mood:'cry',think:'heart'},
  {at:3.4,text:'Aunque algunas noches se sintiera pequeña frente a un mundo tan grande, sabía que podía levantarse una vez más.',who:'arlen',mood:'calm'},
  {at:6.8,text:'Y si algún día la orilla no era donde debía quedarse, esperaba tener la valentía de continuar su camino sin dejar de ser tierna.',who:'arlen',mood:'calm',big:'La última batalla de un ave fénix',think:'sparkle'}
 ]},
{type:'scene',id:'act3',act:2,title:'III · La otra orilla',bg:'roomCold',clockMax:7.3,
 props:['childBed'],
 beats:[
  {at:.4,text:'Del otro lado del mar, Alex también tenía una historia que no había sabido contar.',who:'alex',mood:'sad',think:'sad'},
  {at:3,text:'«Hay cosas de mi vida que nunca te he contado bien y creo que necesitas conocerlas para entender algunas cosas de mí.»',who:'alex',mood:'sad'}
 ]},
{type:'scene',id:'metalBed',act:2,title:'La cama de metal',bg:'sakura',clockMax:17.6,
 props:['metalBed','hug'],
 beats:[
  {at:.4,text:'Desde pequeño no tuve mucho afecto de mis padres. También recibí golpes.',who:'alex',mood:'sad',think:'sad'},
  {at:3.8,text:'Recuerdo una vez que estaba acostado en una cama de metal. Tenía frío y miedo a la oscuridad.',who:'alex',mood:'sad'},
  {at:7.6,text:'Escuchaba cómo mi mamá abrazaba a mi hermana. Cuando pedí que me abrazara a mí, me lo negó.',who:'alex',mood:'cry',think:'broken'},
  {at:12,text:'Puede parecer un recuerdo pequeño, pero es algo que todavía tengo presente.',who:'alex',mood:'cry'},
  {at:14.4,text:'Y sin embargo, cuando apareciste tú, algo en mí sí quería quedarse cerca.',who:'alex',mood:'sad',think:'heart'}
 ]},
{type:'scene',id:'fourteen',act:2,title:'Los catorce',bg:'parkCold',clockMax:15.3,
 props:['fourteen'],
 beats:[
  {at:.4,text:'A los 14 años me enamoré de alguien y terminé viendo cómo tomaba de la mano a otro.',who:'alex',mood:'sad',think:'broken'},
  {at:4,text:'También encontré conversaciones amorosas con esa persona. Pasé meses mal.',who:'alex',mood:'sad'},
  {at:8,text:'Recuerdo que incluso cuando quería llorar casi no podía hacerlo. Desde entonces sentí que algo en mí se desconectó del amor.',who:'alex',mood:'numb',think:'sad'},
  {at:11.9,text:'Pero contigo no fue indiferencia. Fue miedo a no saber cómo volver a sentir.',who:'alex',mood:'sad',think:'plead'}
 ]},
{type:'play',id:'dates',act:2,title:'Lo que sí fue real',bg:'parkWarm',len:5800,player:'alex',fadeWarm:true,
 intro:'Los primeros meses fueron reales. Recogé lo que quedó de ellos.',
 objects:[
  ['heart',400,34],['heart',460,76],['heart',520,34],['letter',980,46,'cita1'],
  ['heart',1520,40],['heart',1580,84],['heart',1640,40],['heart',2200,54],['heart',2260,96],
  ['letter',2760,44,'cita2'],['heart',3360,34],['heart',3420,76],['heart',3480,34],
  ['letter',4180,46,'cita3'],['heart',4760,48],['heart',4820,90]
 ],
 wisps:[[1900,25],[2520,28],[3120,30],[3740,27],[4460,31],[5100,26]],
 checkpoints:[1600,3200,4700],
 secrets:[{x:1240,h:98,id:'juego',name:'Tu compañera de juego',text:'Entre 99 noches en el bosque y todos los juegos que se te ocurran, Alex siempre te va a elegir a vos.'},
          {x:2980,h:104,id:'sorpresa',name:'Le gusta tu sonrisa',text:'Se le escapó una sonrisa enorme al pensar en la tuya. Dice que deberías sonreír más seguido, porque le alegrás el día.'},
          {x:4600,h:110,id:'silencio',name:'Cita secreta',text:'Pensó en invitarte a ver el atardecer sin decirte nada más. Y después, si te animás, a una segunda cita… y a una tercera.'}],
 interactables:[{x:980,h:46,id:'cita1',label:'Leer',title:'Al principio',lines:['Al principio contigo sí sentía muchas cosas.','Disfrutaba nuestras citas, jugar contigo, nuestras conversaciones, las sorpresas.','Y te elegía a ti, sin pensarlo dos veces.']},
                {x:2760,h:44,id:'cita2',label:'Leer',title:'En automático',lines:['Con el tiempo sentía que daba mucho de mí y no recibía lo que necesitaba.','La emoción se fue apagando poco a poco, y yo no supe pedir ayuda.']},
                {x:4180,h:46,id:'cita3',label:'Leer',title:'Sin saber',lines:['Llegué a decir cosas que ya ni siquiera sabía si sentía,','pero nunca dejaste de importarme.']}],
 triggers:[
  {at:700,who:'alex',text:'No estaba fingiendo cuando empezó todo. Realmente me emocionaba estar contigo.'},
  {at:2100,who:'alex',text:'Pero con el tiempo algo fue cambiando: sentía que estaba dando mucho de mí.'},
  {at:3400,who:'alex',text:'Poco a poco esa emoción se fue apagando y empecé a hacer las cosas en automático.'},
  {at:4900,who:'alex',text:'Y lo más complicado es que no me pasa solamente contigo. Nunca fue que yo no te amara.'}
 ]},
{type:'scene',id:'roblox',act:2,title:'99 noches en el bosque',bg:'forest',clockMax:27,
 props:['roblox'],
 beats:[
  {at:.4,text:'—¿Te acordás de cómo empezó todo? —dice Alex—. Nos conocimos en Roblox, jugando a «99 noches en el bosque».',who:'alex',mood:'smile',think:'heart'},
  {at:4.2,text:'Yo entré sin esperar nada. Vos estabas ahí, entre los árboles, y al principio solo éramos dos desconocidos sobreviviendo a la noche.',who:'alex',mood:'calm'},
  {at:8.4,text:'Pero me dieron ganas de saber qué ibas a decir después. Quería que entráramos juntos a la partida, y me encontraba esperando que te conectaras.',who:'alex',mood:'smile',think:'flower'},
  {at:12.4,text:'Así empezó todo: jugando, riéndonos de tonterías, hablando de cualquier cosa hasta que se nos pasaban las horas.',who:'alex',mood:'laugh'},
  {at:16.4,text:'Y un día me animé a invitarte a una cita. Estuve pensando un montón cómo hacerla, porque quería que te gustara de verdad.',who:'alex',mood:'smile',think:'sparkle'},
  {at:20.4,text:'Con vos hasta lo simple se volvía divertido. Nunca me aburría de estar contigo, y cuando no estabas, te extrañaba.',who:'alex',mood:'calm'},
  {at:24,text:'Por eso, cuando digo que todo lo que vivimos fue real, lo digo en serio. Lo que empezó en «99 noches en el bosque» fue lo más lindo que me pasó.',who:'alex',mood:'smile',think:'heart'}
 ]},
{type:'scene',id:'numb',act:2,title:'Desconectado',bg:'parkCold',clockMax:15.6,
 props:['numbAlex'],
 beats:[
  {at:.4,text:'Últimamente estoy desconectado de muchas cosas. No me nace abrazar a alguien, no busco cariño.',who:'alex',mood:'numb',think:'sad'},
  {at:4,text:'Hasta ante situaciones familiares muy graves he notado que no consigo sentir lo que se supone que debería sentir.',who:'alex',mood:'serious'},
  {at:7.8,text:'No te cuento esto para decir que todo lo que me pasa es culpa de mi infancia. Ni siquiera yo entiendo completamente qué sucede conmigo.',who:'alex',mood:'sad'},
  {at:11.9,text:'Pero tú no eres una cosa más. Eres la persona a la que quiero volver, aunque no sepa cómo demostrarlo.',who:'alex',mood:'sad',think:'heart'}
 ]},
{type:'play',id:'crossing',act:2,title:'El cruce',bg:'calmSea',len:6200,player:'alex',boat:true,
 intro:'Alex rema hacia la luz de Arlen. El mar empieza a calmarse.',
 objects:[
  ['heart',420,44],['heart',480,90],['heart',540,44],['letter',1100,48,'cruce1'],
  ['heart',1700,40],['heart',1760,82],['heart',1820,40],['heart',2380,50],['heart',2440,96],
  ['letter',3040,46,'cruce2'],['heart',3640,42],['heart',3700,86],['heart',3760,42],
  ['letter',4440,50,'cruce3'],['heart',5080,40],['heart',5140,84],['heart',5700,50]
 ],
 wisps:[[1350,26],[2050,29],[2750,27],[3400,31],[4100,28],[4800,32],[5400,27]],
 checkpoints:[1500,3100,4900],
 secrets:[{x:1520,h:102,id:'leido',name:'Te leo todos los días',text:'Alex guarda cada mensaje tuyo como si fuera un tesoro. Sí, incluso esos en los que te quejás de todo.'},
          {x:3260,h:106,id:'sostener',name:'Si te ponés vergonzosa…',text:'«Me encanta cuando te apenás por todo. Te juro que no hay nada más lindo que mirarte reír.»'},
          {x:5200,h:108,id:'explicar',name:'Lo que todavía no te dijo',text:'Tiene guardada una lista de planes para los dos: helado a medianoche, películas malas y perderse con vos sin mirar la hora.'}],
 interactables:[{x:1100,h:48,id:'cruce1',label:'Leer',title:'Sin culpas',lines:['No quiero culparte por cómo me siento.','Tampoco quiero usar lo que viví para justificar cómo te he hecho sentir.']},
                {x:3040,h:46,id:'cruce2',label:'Leer',title:'Extrañar',lines:['Me cuesta imaginar que ya no estés porque me acostumbré a tenerte en mi vida.','Y no solo me acostumbré: te quiero en ella.']},
                {x:4440,h:50,id:'cruce3',label:'Leer',title:'La verdad',lines:['No soy bueno prometiendo, y me daba miedo decir «te amo» sin saber cómo demostrarlo.','Pero te amo. Aunque me cueste sentir, aunque se me apague la voz: te amo.']}],
 triggers:[
  {at:600,who:'alex',text:'He leído lo que me escribiste y entiendo lo que sientes. No mereces esperar en silencio.'},
  {at:2300,who:'alex',text:'Entiendo que tengas miedo de no ser suficiente, y quiero decirte algo que no supe decir aquella noche.'},
  {at:3900,who:'alex',text:'No fue que dejara de amarte. Fue que no supe cómo sentir sin miedo, y me equivoqué al callarme.'},
  {at:5400,who:'alex',text:'Te amo, Arlen. No sé hacerlo perfecto, pero quiero aprender a quedarme contigo.'}
 ]},
{type:'mini',id:'miniLanterns',game:'lanterns',act:3,title:'Faroles en el agua',bg:'lanterns',need:6,
 intro:'Tocá los faroles que flotan para encenderlos.',
 doneText:'Cada farol encendido marcaba el camino hacia vos.'},
{type:'scene',id:'twoBoats',act:3,title:'Dos barcos, dos verdades',bg:'calmSea',clockMax:26.5,
 props:['twoBoats'],
 beats:[
  {at:.4,text:'Se encontraron en medio del mar, con el corazón todavía temblando.',who:'arlen',mood:'sad'},
  {at:3.4,text:'«Cuando te dije "No sé", no era porque no te amara. Era porque me aterraba prometerte algo que no sabía cómo cumplir.»',who:'alex',mood:'sad',think:'plead'},
  {at:7,text:'«Te amo. Aunque a veces no se me note, aunque me cueste abrazarte, aunque esté desconectado de todo: te amo y te quiero en mi vida.»',who:'alex',mood:'smile'},
  {at:10.8,text:'«Sé que te da miedo no ser suficiente. Pero nunca fue que te faltara algo a ti: era yo el que no sabía cómo quedarse sin miedo.»',who:'alex',mood:'sad',think:'broken'},
  {at:14.4,text:'«Me gusta que seas vergonzosa, sencilla y sensible. Me gusta que seas tú. Y sí: te imagino en mi futuro, en mis días tranquilos y en los difíciles.»',who:'alex',mood:'smile',think:'heart'},
  {at:18.6,text:'«No sé hacerlo perfecto, pero quiero aprender a quedarme contigo. No eres un "quizás" en mi vida, Arlen. Eres mi lugar.»',who:'alex',mood:'smile',think:'sparkle'},
  {at:22.4,text:'Y ella, que había remado tanto por miedo a no ser suficiente, lloró en silencio… pero esta vez el silencio estaba lleno de él.',who:'arlen',mood:'cry',think:'heart'}
 ]},
{type:'play',id:'shore',act:3,title:'La orilla',bg:'shore',len:5400,player:'arlen',
 intro:'El mar se calma. Caminá hacia la orilla y recogé lo que queda.',
 objects:[
  ['heart',420,36],['heart',480,80],['heart',540,36],['letter',1040,44,'orilla1'],
  ['heart',1620,40],['heart',1680,84],['heart',1740,40],['heart',2360,48],['heart',2420,90],
  ['letter',3000,46,'orilla2'],['heart',3600,36],['heart',3660,78],['heart',3720,36],
  ['letter',4300,44,'orilla3'],['heart',4860,48]
 ],
 wisps:[[1300,24],[2000,27],[2700,29],[3400,26],[4100,30],[4700,25]],
 checkpoints:[1700,3400,4700],
 secrets:[{x:1200,h:104,id:'camino',name:'Tu lugar favorito',text:'Si tuviera que elegir un lugar en el mundo, Alex elegiría donde estés vos. Aunque sea un martes cualquiera.'},
          {x:2800,h:100,id:'victoria',name:'Te como a besos',text:'Alex tiene unas ganas enormes de comerte a besos. Lo pensó en serio: no es una forma de hablar.'},
          {x:4500,h:108,id:'hogar',name:'¿Y si te queda mirando?',text:'Aviso: Alex se queda mirándote cuando no te das cuenta. Si lo pescás, se va a sonrojar y va a fingir que mira el paisaje.'}],
 interactables:[{x:1040,h:44,id:'orilla1',label:'Leer',title:'Si llega',lines:['Quizás al llegar descubriría que todos sus miedos nunca se hicieron realidad.','Y que él también había estado remando hacia ella.']},
                {x:3000,h:46,id:'orilla2',label:'Leer',title:'Elegirse',lines:['No porque hubiera amado poco.','Sino porque había amado tanto que también tendría que aprender a cuidarse, sin dejar de querer.']},
                {x:4300,h:44,id:'orilla3',label:'Leer',title:'En calma',lines:['Ella no era una tormenta. Era un hogar.','Y alguien había decidido quedarse cuando el mar estuviera en calma.']}],
 triggers:[
  {at:700,who:'arlen',text:'Porque ella no era una tormenta. Era un hogar.'},
  {at:2200,who:'arlen',text:'Le dolía haber tenido que remar tanto por algo que ya estaba ahí, esperándola.'},
  {at:3800,who:'arlen',text:'Y quizás esa fuera su verdadera victoria: poder quererlo y, al mismo tiempo, quedarse consigo misma.'}
 ]},
{type:'mini',id:'miniHearts',game:'hearts',act:3,title:'El jardín de los cerezos',bg:'sakura',need:6,
 intro:'Tocá los corazones que caen de los cerezos.',
 doneText:'Los pétalos también parecían celebrar.'},
{type:'scene',id:'finalPhoenix',act:3,title:'Levantarse',bg:'shore',clockMax:13.2,
 props:['finalPhoenix'],
 beats:[
  {at:.4,text:'Descubrir que no necesitaba convertirse en la chispa de nadie para merecer una vida extraordinaria.',who:'arlen',mood:'calm'},
  {at:4.2,text:'Aunque algunas noches se sintiera pequeña frente a un mundo tan grande, seguía teniendo su capacidad de levantarse una vez más.',who:'arlen',mood:'smile',think:'sparkle'},
  {at:8,text:'La última batalla de un ave fénix no fue contra el mar. Fue contra el miedo de no ser suficiente… y esta vez no la libró sola.',who:'arlen',mood:'smile',big:'La última batalla\nde un ave fénix',think:'heart'}
 ]},
{type:'scene',id:'ending',act:3,title:'Fin',bg:'shore',clockMax:21,
 props:['ending'],
 beats:[
  {at:.4,text:'Ella no era una tormenta. Era un hogar.',who:'arlen',mood:'smile',big:'Era un hogar',think:'heart'},
  {at:4,text:'Y Alex, que había aprendido a amar en silencio y con miedo, quiso quedarse en ese hogar.',who:'alex',mood:'smile'},
  {at:7.2,text:'«No tienes que ser suficiente para nadie, Arlen —le dijo—. Para mí ya eres suficiente. Me quedo contigo.»',who:'alex',mood:'smile',think:'heart'},
  {at:10.8,text:'No fue fácil ni perfecto. Hubo noches frías, silencios largos y cartas escritas desde el dolor; pero también hubo manos que volvieron a encontrarse.',who:'arlen',mood:'calm'},
  {at:15.2,text:'El mar quedó en calma. Se eligieron a sí mismos y se eligieron el uno al otro, y lo que hubo entre los dos nunca dejó de ser real.',who:'arlen',mood:'smile',think:'sparkle'},
  {at:19.6,text:'',who:'',mood:'calm',big:'Fin'}
 ]}
]
