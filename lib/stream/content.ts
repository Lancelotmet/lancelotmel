import {arcadeMissions,taskCount,type ArcadeMission} from './arcade';
export type Skill = 'Listening' | 'Grammar' | 'Conversation' | 'Reading' | 'Vocabulary' | 'Game';
export type Word = { text: string; meaning: string };
export type Line = { speaker: string; en: string; es: string; words: Word[] };
export type Question = { prompt: string; options: string[]; answer: string; why: string; hint: string; kind?: 'order' | 'write' };
export type Episode = {
  id: string; title: string; subtitle: string; skill: Skill; level: 'A1' | 'A2' | 'B1'; minutes: number;
  image: string; color: string; objective: string; context: string; lines: Line[];
  rule: { title: string; explanation: string; parts: [string, string][]; example: string; contrast: string };
  questions: Question[]; words: { text: string; meaning: string; pronunciation: string; example: string; x: number; y: number }[];
};
const line = (speaker: string, en: string, es: string, meanings: string): Line => {
 const words=en.split(' '),glosses=meanings.split('|');
 if(words.length!==glosses.length)throw new Error('Subtitle meanings must align with every word: '+en);
 return {speaker,en,es,words:words.map((text,i)=>({text,meaning:glosses[i]}))};
};
const q = (prompt:string,options:string[],answer:string,why:string,hint:string,kind?:Question['kind']):Question=>({prompt,options,answer,why,hint,kind});
const rule=(title:string,explanation:string,parts:[string,string][],example:string,contrast:string)=>({title,explanation,parts,example,contrast});
const street='/stream/art/street.webp',room='/stream/art/newsroom.webp',cargo='/stream/art/cargo.webp';
const cityWords=[
 {text:'street',meaning:'calle',pronunciation:'/striːt/',example:'The street is quiet.',x:48,y:66},
 {text:'window',meaning:'ventana',pronunciation:'/ˈwɪndoʊ/',example:'The window is open.',x:15,y:20},
 {text:'car',meaning:'carro',pronunciation:'/kɑːr/',example:'The car is outside.',x:8,y:54},
 {text:'bridge',meaning:'puente',pronunciation:'/brɪdʒ/',example:'Cross the bridge.',x:85,y:21},
 {text:'shop',meaning:'tienda',pronunciation:'/ʃɑːp/',example:'The shop is on the corner.',x:20,y:38}
];
const roomWords=[
 {text:'desk',meaning:'escritorio',pronunciation:'/desk/',example:'The radio is on the desk.',x:37,y:45},
 {text:'chair',meaning:'silla',pronunciation:'/tʃer/',example:'The chair is near the desk.',x:35,y:54},
 {text:'window',meaning:'ventana',pronunciation:'/ˈwɪndoʊ/',example:'The window is behind the desk.',x:44,y:20},
 {text:'door',meaning:'puerta',pronunciation:'/dɔːr/',example:'The door is closed.',x:48,y:86},
 {text:'lamp',meaning:'lámpara',pronunciation:'/læmp/',example:'The lamp is above the desk.',x:42,y:34}
];
export const episodes: Episode[] = [
 {
  id:'first-signal',title:'La primera señal',subtitle:'Una voz rompe el silencio.',skill:'Listening',level:'A1',minutes:8,image:street,color:'#7ddde7',
  objective:'Reconocer quién habla, dónde está y qué necesita.',context:'En una ciudad sin señal, Nico escucha a Vera por primera vez. Escucha las voces y reconstruye el mensaje.',
  lines:[line('Nico','Hello, can you hear me?','Hola, ¿puedes oírme?','hola|puedes|tú|oír|a mí'),line('Vera','Yes, I am at the station.','Sí, estoy en la estación.','sí|yo|estoy|en|la|estación'),line('Nico','I need a map.','Necesito un mapa.','yo|necesito|un|mapa'),line('Vera','The map is on the desk.','El mapa está sobre el escritorio.','el|mapa|está|sobre|el|escritorio')],
  rule:rule('Escucha las palabras que llevan el mensaje','Primero identifica la persona y el lugar. En una segunda escucha, busca el objeto. No necesitas traducir todo a la vez.',[['I','persona'],['am','verbo be'],['at the station','lugar']],'I am at the station.','I am = yo soy / estoy. Aquí indica ubicación: estoy.'),
  questions:[q('¿Dónde está Vera?',['At the station','At the shop','On the bridge'],'At the station','Vera dice “I am at the station”: está en la estación.','Escucha la segunda intervención.'),q('¿Qué necesita Nico?',['A radio','A map','A car'],'A map','“I need a map” significa “Necesito un mapa”.','Busca el sustantivo después de need.'),q('Completa lo que escuchas: The map is ___ the desk.',[],'on','On sitúa un objeto sobre una superficie.','La preposición tiene dos letras.','write')],words:cityWords
 },
 {
  id:'who-is-there',title:'¿Quién está ahí?',subtitle:'Las primeras palabras abren puertas.',skill:'Conversation',level:'A1',minutes:10,image:room,color:'#e7c58e',
  objective:'Presentarte, preguntar un nombre y responder con am / are.',context:'Llegas a la redacción. Practica primero las dos voces; después responde como Nico.',
  lines:[line('Vera','Hi, I am Vera.','Hola, soy Vera.','hola|yo|soy|Vera'),line('Nico','Hello, my name is Nico.','Hola, mi nombre es Nico.','hola|mi|nombre|es|Nico'),line('Vera','Are you the new reporter?','¿Eres el nuevo reportero?','eres|tú|el|nuevo|reportero'),line('Nico','Yes, I am. Nice to meet you.','Sí. Encantado de conocerte.','sí|yo|soy|agradable|partícula de infinitivo|conocer|a ti')],
  rule:rule('De la afirmación a la pregunta','Con be, cambia el orden: You are pasa a Are you? Para responder brevemente, conserva el pronombre y la forma de be.',[['Are','verbo be'],['you','persona'],['the new reporter?','información']],'You are the new reporter. → Are you the new reporter?','I am, you are, she is. No uses “I are”.'),
  questions:[q('Vera dice: Hi, I am Vera. Preséntate.',['Hello, my name is Nico.','Yes, on the desk.','The station is closed.'],'Hello, my name is Nico.','My name is permite presentarte en este contexto.','Necesitas decir tu nombre.'),q('Responde: Are you the new reporter?',['Yes, I are.','Yes, I am.','Yes, you is.'],'Yes, I am.','La pregunta usa you; al hablar de ti cambias a I am.','Piensa en la pareja I + be.'),q('Construye una presentación.',['Nico.','am','I'],'I am Nico.','Persona + am + nombre: I am Nico.','Empieza por la persona.','order')],words:roomWords
 },
 {
  id:'identity-code',title:'Código de identidad',subtitle:'Una frase. Tres piezas. Todo cambia.',skill:'Grammar',level:'A1',minutes:9,image:room,color:'#c5a0ff',
  objective:'Construir afirmaciones y negaciones con el verbo be.',context:'El equipo verifica las identidades antes de encender la radio. Observa cómo cambia el verbo según la persona.',
  lines:[line('Nico','I am a reporter.','Soy reportero.','yo|soy|un|reportero'),line('Vera','She is our editor.','Ella es nuestra editora.','ella|es|nuestra|editora'),line('Nico','We are ready.','Estamos listos.','nosotros|estamos|listos'),line('Vera','The radio is not ready.','La radio no está lista.','la|radio|está|no|lista')],
  rule:rule('La estructura de be','El sujeto decide la forma: I am; he / she / it is; you / we / they are. Para negar, coloca not justo después del verbo.',[['The radio','sujeto'],['is','verbo be'],['not','negación'],['ready','estado']],'We are ready. → We are not ready.','“She is” es correcto; “She are” cambia el verbo a una forma que no corresponde.'),
  questions:[q('Completa: She ___ our editor.',['am','is','are'],'is','She se combina con is.','She pertenece al grupo he / she / it.'),q('Construye la negación.',['ready.','not','are','We'],'We are not ready.','Not va después de are, antes del estado ready.','Sujeto → be → not → estado.','order'),q('Completa: I ___ a reporter.',[],'am','I usa am, tanto con una profesión como con un estado.','La forma de be que acompaña a I.','write')],words:roomWords
 },
 {
  id:'city-objects',title:'La ciudad tiene nombre',subtitle:'Mira. Encuentra. Nómbralo.',skill:'Vocabulary',level:'A1',minutes:7,image:street,color:'#90ddb0',
  objective:'Relacionar cinco objetos de la ciudad con sus palabras y ubicaciones.',context:'Explora los puntos de la imagen. Toca cada objeto, escucha su nombre y úsalo en una frase.',
  lines:[line('Vera','The shop is on the corner.','La tienda está en la esquina.','la|tienda|está|en|la|esquina'),line('Nico','A car is in the street.','Hay un carro en la calle.','un|carro|está|en|la|calle'),line('Vera','The window is open.','La ventana está abierta.','la|ventana|está|abierta'),line('Nico','The bridge is near the shop.','El puente está cerca de la tienda.','el|puente|está|cerca de|la|tienda')],
  rule:rule('Aprende una palabra con su entorno','Une el objeto a su lugar. Street es calle; shop es tienda; bridge es puente. La imagen te ayuda a recuperar el significado sin traducir una lista aislada.',[['The shop','objeto'],['is','verbo'],['on the corner','ubicación']],'The shop is on the corner.','Near significa cerca de; on the corner es una expresión de ubicación: en la esquina.'),
  questions:[q('¿Qué palabra nombra el puente?',['bridge','window','street'],'bridge','Bridge conecta dos lados de un paso o río. Mira el punto alto a la derecha.','No es la vía ni la ventana.'),q('¿Qué está abierto según el diálogo?',['The car','The window','The bridge'],'The window','La línea “The window is open” describe la ventana.','Escucha la tercera línea.'),q('Escribe en inglés: tienda.',[],'shop','Shop es tienda. Úsala en contexto: The shop is on the corner.','Tiene cuatro letras y empieza por sh.','write')],words:cityWords
 },
 {
  id:'night-note',title:'Una nota en la redacción',subtitle:'Lee entre las luces.',skill:'Reading',level:'A1',minutes:8,image:room,color:'#e4c58d',
  objective:'Encontrar persona, lugar y hora en una nota breve.',context:'Vera dejó una nota para Nico. Lee primero para entender la idea general; luego busca evidencia para cada respuesta.',
  lines:[line('La nota','Nico, the meeting is at nine.','Nico, la reunión es a las nueve.','Nico|la|reunión|es|a|nueve'),line('La nota','We are in the newsroom.','Estamos en la redacción.','nosotros|estamos|en|la|redacción'),line('La nota','Your map is under the lamp.','Tu mapa está debajo de la lámpara.','tu|mapa|está|debajo de|la|lámpara'),line('La nota','Please bring your radio.','Por favor, trae tu radio.','por favor|trae|tu|radio')],
  rule:rule('Lee con una pregunta en mente','What time? busca una hora. Where? busca un lugar. What? busca un objeto o una acción. Señala la línea que justifica tu respuesta.',[['The meeting','evento'],['is','verbo'],['at nine','hora']],'The meeting is at nine.','At nine indica hora. In the newsroom indica un lugar interior.'),
  questions:[q('What time is the meeting?',['At seven','At nine','At ten'],'At nine','La primera línea dice “the meeting is at nine”.','Busca la expresión at + número.'),q('Where is the map?',['Under the lamp','In the car','On the bridge'],'Under the lamp','La tercera línea ubica el mapa debajo de la lámpara.','Busca Your map.'),q('¿Qué debe llevar Nico?',['His radio','His chair','His lamp'],'His radio','La última línea pide “Please bring your radio”.','Bring introduce el objeto que debe llevar.')],words:roomWords
 },
 {
  id:'signal-rescue',title:'Rescate de señal',subtitle:'Tres decisiones para volver al aire.',skill:'Game',level:'A1',minutes:8,image:cargo,color:'#fcad85',
  objective:'Tomar decisiones siguiendo instrucciones breves en inglés.',context:'La radio está apagada. Lee la misión, elige una acción y recupera tres partes de la señal. Un error ofrece una pista; puedes volver a intentar.',
  lines:[line('Control','Find the radio near the door.','Encuentra la radio cerca de la puerta.','encuentra|la|radio|cerca de|la|puerta'),line('Control','Put the battery in the radio.','Pon la batería en la radio.','pon|la|batería|en|la|radio'),line('Control','Turn on the radio.','Enciende la radio.','activa|partícula de encendido|la|radio'),line('Nico','We are back on air!','¡Estamos de nuevo al aire!','nosotros|estamos|de vuelta|en|emisión')],
  rule:rule('El imperativo pone la misión en marcha','Para dar instrucciones, comienza con el verbo base: Find, Put, Turn. El sujeto you se entiende. Aprende turn on como unidad: encender.',[['Put','acción'],['the battery','objeto'],['in the radio','destino']],'Put the battery in the radio.','Turn on = encender. Turn off = apagar. La partícula cambia el significado.'),
  questions:[q('Misión 1 · Find the radio near the door. ¿A dónde vas?',['To the door','To the bridge','To the window'],'To the door','La instrucción sitúa la radio cerca de la puerta. Recuperaste el receptor.','Near the door te da el lugar.'),q('Misión 2 · ¿Cómo instalas la batería?',['Put the battery under the chair.','Put the battery in the radio.','Put the radio on the roof.'],'Put the battery in the radio.','In indica dentro. Has conectado la batería al receptor.','La batería debe ir dentro de la radio.'),q('Misión 3 · Enciende el receptor.',['Turn off the radio.','Close the radio.','Turn on the radio.'],'Turn on the radio.','Turn on enciende el dispositivo. ¡La señal vuelve a estar al aire!','On activa; off desactiva.')],words:[]
 },
 {
  id:'last-train',title:'El último aviso',subtitle:'No pierdas el detalle que importa.',skill:'Listening',level:'A2',minutes:10,image:street,color:'#7ddde7',
  objective:'Distinguir horarios y cambios de plan en un anuncio.',context:'La transmisión anuncia un cambio en la estación. Escucha una vez sin traducción y después compara los detalles.',
  lines:[line('Estación','The last train leaves at eight.','El último tren sale a las ocho.','el|último|tren|sale|a|ocho'),line('Vera','Does it stop near the bridge?','¿Se detiene cerca del puente?','auxiliar de pregunta|él (el tren)|se detiene|cerca de|el|puente'),line('Estación','No, it stops at the north station.','No, se detiene en la estación norte.','no|él (el tren)|se detiene|en|la|norte|estación'),line('Nico','Then we need to leave now.','Entonces necesitamos salir ahora.','entonces|nosotros|necesitamos|partícula de infinitivo|salir|ahora')],
  rule:rule('Escucha la corrección','Una pregunta puede mencionar un lugar incorrecto. Espera la respuesta antes de decidir: No introduce la corrección. En presente simple, it stops lleva s; Does it stop? usa el verbo base.',[['Does','auxiliar'],['it','sujeto'],['stop','verbo base'],['near the bridge?','lugar']],'It stops. → Does it stop?','No repitas la s después de does: “Does it stops?” no es correcto.'),
  questions:[q('¿A qué hora sale el último tren?',['At eight','At nine','At six'],'At eight','El anuncio dice “leaves at eight”.','Escucha el final de la primera línea.'),q('¿Dónde se detiene realmente?',['Near the bridge','At the north station','At the shop'],'At the north station','La respuesta corrige la ubicación sugerida por Vera.','No es el lugar mencionado en la pregunta.'),q('Completa: Does it ___ near the bridge?',[],'stop','Después de does usamos la base stop, sin s.','La pregunta ya lleva la marca de tercera persona en does.','write')],words:cityWords
 },
 {
  id:'ask-for-help',title:'Una petición cambia todo',subtitle:'Hablar también es saber pedir.',skill:'Conversation',level:'A2',minutes:11,image:cargo,color:'#e7c58e',
  objective:'Pedir ayuda con cortesía y comprobar que entendiste una indicación.',context:'Nico necesita llegar al puerto. Escoge respuestas que mantengan la conversación y confirmen el camino.',
  lines:[line('Nico','Could you help me, please?','¿Podrías ayudarme, por favor?','podrías|tú|ayudar|a mí|por favor'),line('Vera','Of course. What do you need?','Claro. ¿Qué necesitas?','expresión de cortesía|claro|qué|auxiliar de pregunta|tú|necesitas'),line('Nico','How do I get to the port?','¿Cómo llego al puerto?','cómo|auxiliar de pregunta|yo|llego|a|el|puerto'),line('Vera','Go straight and turn left.','Sigue derecho y gira a la izquierda.','ve|derecho|y|gira|izquierda')],
  rule:rule('Pedir ayuda sin perder el hilo','Could you + verbo base hace una petición cortés. How do I get to…? pregunta cómo llegar. Repite la indicación si necesitas confirmar.',[['Could','modal'],['you','persona'],['help','verbo base'],['me, please?','petición']],'Could you help me, please?','Could you no necesita to antes del verbo: “Could you to help” no corresponde.'),
  questions:[q('Necesitas ayuda. ¿Cómo empiezas?',['Could you help me, please?','You help yesterday.','Where you help?'],'Could you help me, please?','Could you + help formula una petición cortés.','Usa could you y el verbo base.'),q('Vera dice: Go straight and turn left. Confirma la indicación.',['Right, then stop?','Straight, then left?','Back to the station?'],'Straight, then left?','Repetir las dos acciones permite confirmar que entendiste.','Conserva el orden: derecho, luego izquierda.'),q('Ordena la pregunta.',['the port?','get to','How','I','do'],'How do I get to the port?','How + do + I + get to + destino.','Empieza con How do I.','order')],words:[]
 },
 {
  id:'what-happened',title:'Lo que pasó anoche',subtitle:'El pasado deja una estructura.',skill:'Grammar',level:'A2',minutes:12,image:room,color:'#c5a0ff',
  objective:'Diferenciar afirmaciones, preguntas y negaciones en pasado simple.',context:'El equipo reconstruye la noche del apagón. Encuentra las pistas que conectan acciones terminadas.',
  lines:[line('Vera','I found the message yesterday.','Encontré el mensaje ayer.','yo|encontré|el|mensaje|ayer'),line('Nico','Did you call the station?','¿Llamaste a la estación?','auxiliar de pasado|tú|llamar|a la|estación'),line('Vera','Yes, but they did not answer.','Sí, pero no respondieron.','sí|pero|ellos|auxiliar de pasado|no|responder'),line('Nico','We checked the radio together.','Revisamos la radio juntos.','nosotros|revisamos|la|radio|juntos')],
  rule:rule('Did ya lleva el pasado','En afirmaciones, cambia el verbo: find → found, check → checked. En preguntas y negaciones con did, vuelve a la base: Did you call? They did not answer.',[['Did','auxiliar de pasado'],['you','sujeto'],['call','verbo base'],['the station?','complemento']],'You called. → Did you call? → You did not call.','“Did you called?” marca el pasado dos veces. La forma correcta es “Did you call?”.'),
  questions:[q('Completa: I ___ the message yesterday.',['find','found','finding'],'found','Found es el pasado irregular de find. Yesterday sitúa la acción en el pasado.','El pasado de find no termina en -ed.'),q('Construye la pregunta.',['call','Did','the station?','you'],'Did you call the station?','Did ya indica pasado; call permanece en su forma base.','Did → sujeto → verbo base.','order'),q('Completa: They did not ___ the call.',[],'answer','Did not va seguido del verbo base answer.','Responder en inglés; no agregues -ed.','write')],words:roomWords
 },
 {
  id:'newsroom-map',title:'Dentro de la redacción',subtitle:'Cada objeto tiene su lugar.',skill:'Vocabulary',level:'A2',minutes:8,image:room,color:'#90ddb0',
  objective:'Describir posiciones con on, under, behind y above.',context:'Observa la redacción y localiza sus objetos. Después usa las preposiciones para indicar dónde está cada cosa.',
  lines:[line('Nico','The lamp is above the desk.','La lámpara está encima del escritorio.','la|lámpara|está|encima de|el|escritorio'),line('Vera','The chair is near the desk.','La silla está cerca del escritorio.','la|silla|está|cerca de|el|escritorio'),line('Nico','The window is behind the desk.','La ventana está detrás del escritorio.','la|ventana|está|detrás de|el|escritorio'),line('Vera','The papers are on the desk.','Los papeles están sobre el escritorio.','los|papeles|están|sobre|el|escritorio')],
  rule:rule('La preposición crea el mapa','On indica contacto con una superficie. Above indica una posición más alta, sin exigir contacto. Under es debajo de; behind es detrás de.',[['The lamp','objeto'],['is','verbo'],['above','relación espacial'],['the desk','referencia']],'The lamp is above the desk.','Above y on no son intercambiables: una lámpara colgante está above the desk; un papel apoyado está on the desk.'),
  questions:[q('La lámpara cuelga más arriba del escritorio. Elige la relación.',['above','under','inside'],'above','Above expresa una posición más alta sin contacto.','Piensa en altura, no en apoyo.'),q('¿Qué significa behind?',['delante de','detrás de','dentro de'],'detrás de','Behind sitúa algo por detrás del punto de referencia.','La ventana está detrás del escritorio.'),q('Escribe en inglés: silla.',[],'chair','Chair es silla. The chair is near the desk.','Empieza por ch.','write')],words:roomWords
 },
 {
  id:'the-evidence',title:'El mensaje incompleto',subtitle:'Una buena lectura cambia la historia.',skill:'Reading',level:'B1',minutes:12,image:cargo,color:'#e4c58d',
  objective:'Distinguir evidencia, causa y una inferencia razonable.',context:'Un informe parece culpar a la radio. Lee las evidencias antes de aceptar esa conclusión.',
  lines:[line('Informe','The radio worked before the storm.','La radio funcionaba antes de la tormenta.','la|radio|funcionaba|antes de|la|tormenta'),line('Informe','Although the lights failed, the battery was full.','Aunque las luces fallaron, la batería estaba llena.','aunque|las|luces|fallaron|la|batería|estaba|llena'),line('Informe','We found a broken cable outside.','Encontramos un cable roto afuera.','nosotros|encontramos|un|roto|cable|afuera'),line('Informe','The team repaired it and the signal returned.','El equipo lo reparó y la señal volvió.','el|equipo|reparó|lo (el cable)|y|la|señal|volvió')],
  rule:rule('Evidencia antes que conclusión','Although introduce una circunstancia que contrasta con otra. Para inferir una causa, conecta las evidencias: batería llena, cable roto y señal recuperada al repararlo.',[['Although the lights failed','contraste'],['the battery was full','dato que se mantiene']],'Although the lights failed, the battery was full.','El texto apoya que el cable afectó la señal. No dice quién lo rompió ni demuestra una intención.'),
  questions:[q('¿Qué conclusión tiene mejor apoyo?',['The battery was empty.','The damaged cable affected the signal.','Someone stole the radio.'],'The damaged cable affected the signal.','La señal vuelve después de reparar el cable. Esa relación está respaldada por el informe.','Relaciona las dos últimas líneas.'),q('En “The team repaired it”, ¿a qué se refiere it?',['The storm','The cable','The team'],'The cable','It retoma el cable roto mencionado en la oración anterior.','Busca el objeto que se puede reparar.'),q('¿Qué dato NO está demostrado?',['The battery was full.','The signal returned.','Someone deliberately broke the cable.'],'Someone deliberately broke the cable.','El informe no identifica un responsable ni una intención. Separar hechos de suposiciones mejora la comprensión.','No confundas un cable roto con evidencia de sabotaje.')],words:[]
 },
 {
  id:'midnight-route',title:'La ruta de medianoche',subtitle:'Tu inglés decide el siguiente paso.',skill:'Game',level:'B1',minutes:12,image:street,color:'#fcad85',
  objective:'Resolver una ruta con condiciones, obligación y consecuencias.',context:'Debes llevar el mensaje a la estación. Cada decisión usa una pista distinta: condición, obligación o permiso.',
  lines:[line('Vera','If the bridge is closed, take the tunnel.','Si el puente está cerrado, toma el túnel.','si|el|puente|está|cerrado|toma|el|túnel'),line('Nico','The bridge is closed tonight.','El puente está cerrado esta noche.','el|puente|está|cerrado|esta noche'),line('Vera','You must show your pass at the gate.','Debes mostrar tu pase en la entrada.','tú|debes|mostrar|tu|pase|en|la|entrada'),line('Control','You can enter after the guard checks it.','Puedes entrar después de que el guardia lo revise.','tú|puedes|entrar|después de|el|guardia|revisa|lo (el pase)')],
  rule:rule('Lee la condición antes de actuar','If marca una condición. Must indica obligación y can expresa permiso en esta escena. After establece qué acción ocurre primero.',[['If the bridge is closed','condición'],['take the tunnel','acción']],'If the bridge is closed, take the tunnel.','Must show exige mostrar el pase. Can enter da permiso, pero solo después de la revisión.'),
  questions:[q('El puente está cerrado. ¿Qué ruta respeta la instrucción?',['Take the bridge.','Take the tunnel.','Wait on the bridge.'],'Take the tunnel.','La condición se cumple: debes tomar el túnel. Has llegado a la entrada.','Aplica la cláusula que empieza con If.'),q('En la entrada, ¿qué es obligatorio?',['Show your pass.','Buy a new radio.','Close the tunnel.'],'Show your pass.','Must show indica la acción obligatoria: mostrar tu pase.','Busca la instrucción con must.'),q('¿Cuándo puedes entrar?',['Before the guard checks the pass.','After the guard checks the pass.','Without showing the pass.'],'After the guard checks the pass.','After establece la secuencia: primero revisión, después entrada. ¡Mensaje entregado!','El permiso depende de una acción anterior.')],words:[]
 }
];
export type CatalogueEntry=Episode|ArcadeMission;
export const catalogue:CatalogueEntry[]=[...episodes,...arcadeMissions];
export const skills: Skill[] = ['Listening','Grammar','Conversation','Reading','Vocabulary','Game'];
export type ScreenProgress = { favorites:string[]; episodes:Record<string,{line:number; solved:number[]; completed:boolean; lessonStep?:number; draft?:string; updatedAt:string}> };
export function normalizeAnswer(value:string){return value.trim().toLowerCase().replace(/[.,!?]/g,'').replace(/\s+/g,' ');}
export function parseProgress(value:unknown):ScreenProgress {
 const result:ScreenProgress={favorites:[],episodes:{}};
 if(!value||typeof value!=='object')return result;
 const v=value as Partial<ScreenProgress>;
 result.favorites=Array.isArray(v.favorites)?[...new Set(v.favorites.filter(id=>catalogue.some(e=>e.id===id)))]:[];
 for(const e of catalogue){const p=v.episodes?.[e.id];if(!p||typeof p!=='object')continue;const total=taskCount(e),positions='engine'in e?total:e.lines.length;const solved=Array.isArray(p.solved)?[...new Set(p.solved.filter(i=>Number.isInteger(i)&&i>=0&&i<total))]:[];result.episodes[e.id]={line:Number.isInteger(p.line)?Math.max(0,Math.min(positions-1,p.line)):0,solved,completed:solved.length===total,...('engine'in e&&e.transfer&&typeof p.draft==='string'?{draft:p.draft.slice(0,3000)}:{}),updatedAt:typeof p.updatedAt==='string'?p.updatedAt:'',...(Number.isInteger(p.lessonStep)&&p.lessonStep!>=0&&p.lessonStep!<=4?{lessonStep:p.lessonStep}:{})};}
 return result;
}
