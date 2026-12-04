"""Original editorial sources -> versioned support catalog. No network or database writes."""
from pathlib import Path
import json,re,unicodedata
ROOT=Path(__file__).resolve().parents[1]
SRC=ROOT/'content/support/source'
OUT=ROOT/'content/support'
def slug(s): return re.sub(r'[^a-z0-9]+','-',unicodedata.normalize('NFKD',s).encode('ascii','ignore').decode().lower()).strip('-')
def lines(name): return [x.split('|') for x in (SRC/name).read_text(encoding='utf-8').splitlines() if x.strip()]
FAMILIES=['selection','fill','drag','order','match','classify','listen','dialogue']
NAMES=['Elige con una razón','Completa el mensaje','Construye con piezas','Pon las ideas en orden','Une los sentidos','Organiza lo que observas','Escucha y descubre','Tu turno en la conversación']
TOPICS={'be':'To be','pronouns':'Pronombres','modals':'Modales','phrasal':'Phrasal verbs','verbs':'Verbos','routines':'Rutinas','vocabulary':'Vocabulario','questions':'Preguntas','reading':'Lectura','strategies':'Estrategias','conversation':'Conversación','first-steps':'Primeros pasos'}
catalog=[]
def resource(id,title,level,topic,kind,body,summary,scene='study',collection=None,minutes=8,skills=None,situation=None):
 r=dict(id=id,slug=id,title=title,summary=summary,primaryTopicId=topic,secondaryTopicIds=[],levelTags=[level] if isinstance(level,str) else level,skillTags=skills or ['read','write'],situationTags=[situation or {'welcome':'introductions','shop':'shopping'}.get(scene,scene)],activityType=kind,learningObjective=summary,estimatedMinutes=minutes,helpDegree='guided' if 'A1' in level else 'supported',accessPolicy='SUPPORT_ON_ENROLLMENT',contentVersion=1,status='published',mediaRefs=[scene],collections=collection or ['practice'],body=body)
 r['mediaRefs']=[{'leisure':'cafe'}.get(scene,scene)]
 catalog.append(r);return r
def qbase(id,level,topic,family,prompt,answers,options,explanation,example,exampleAnswer,context='Lee la situación y decide qué forma comunica el mensaje.'):
 return dict(id=id,level=level,topics=[topic],family=family,context=context,instruction='Responde y pulsa «Comprobar» cuando hayas terminado.',prompt=prompt,answers=answers,options=options,pieces=[],pairs=[],explanation=explanation,hints=[f'Un ejemplo diferente: {example.replace("___",exampleAnswer)}',f'Fíjate en el contexto: {context}. Observa las palabras que aparecen antes y después del espacio.',f'Relación que necesitas: {explanation}','Prueba una opción y vuelve a leer el mensaje completo. Puedes solicitar una solución razonada.'],equivalent=dict(prompt=example,answer=exampleAnswer,explanation='Aplica la misma estrategia a este caso. Lee el mensaje completo después de responder.'),caseSensitive=False,punctuationMatters=False,contractionsMatter=False)
all_questions=[]
for level in ['A1','A2','B1']:
 rows=lines(f'questions-{level.lower()}.txt');assert len(rows)==80,(level,len(rows))
 for f,family in enumerate(FAMILIES):
  questions=[]
  for n,row in enumerate(rows[f*10:f*10+10]):
   topic,prompt,answer,wrong,es,explain=row
   answers=answer.split(';');options=list(dict.fromkeys([*answers,*wrong.split('~')]))
   # A different original question of the same topic becomes the transfer case.
   other=next((x for x in rows[rows.index(row)+1:]+rows[:rows.index(row)] if x[0]==topic),rows[(rows.index(row)+1)%len(rows)])
   full=prompt.replace('___',answers[0])
   q=qbase(f'q-{level.lower()}-{family}-{n+1:02}',level,topic,family,prompt,answers,options,explain,other[1],other[2].split(';')[0],f'Mensaje que quieres comunicar: {es}')
   if family in ['drag','order']:
    q['prompt']='Reconstruye este mensaje en inglés: '+es
    q['answers']=[prompt.replace('___',a) for a in answers]
    q['pieces']=full.split(' ')
    q['instruction']='Ordena todas las piezas. Arrastra o selecciona una pieza y después su destino; también puedes usar los botones con teclado.'
   if family=='match':
    candidates=[row,rows[(rows.index(row)+13)%80],rows[(rows.index(row)+27)%80]]
    q['pairs']=[dict(left=x[1].replace('___',x[2].split(';')[0]),right=x[4]) for x in candidates]
    q['prompt']='Relaciona estos tres mensajes: '+es
    q['answers']=[' | '.join(sorted(p['left']+'='+p['right'] for p in q['pairs']))]
    q['instruction']='Selecciona una frase en inglés y después su equivalente en español.'
   if family=='classify':
    label={'be':'Forma de be','pronouns':'Pronombre','modals':'Modal','phrasal':'Expresión con partícula'}.get(topic,'Otras palabras y relaciones')
    q['prompt']=f'Clasifica el elemento «{answers[0]}» en este mensaje: {full}'
    q['pairs']=[dict(left=answers[0]+' · '+full,right=label)]
    q['options']=['Forma de be','Pronombre','Modal','Expresión con partícula','Otras palabras y relaciones']
    q['answers']=[q['pairs'][0]['left']+'='+label]
    q['explanation']=label+'. '+explain
    q['instruction']='Selecciona la pieza y después la categoría correspondiente. Puedes usar arrastre, toque o teclado.'
   if family=='listen':
    q['audioText']=full;q['instruction']='Escucha el mensaje y escribe la palabra o expresión que falta. Si el audio falla, abre el apoyo textual.'
   if family=='dialogue': q['instruction']='Lee las dos voces y elige cómo completar la intervención de respuesta.'
   questions.append(q);all_questions.append(q)
  resource(f'practice-{level.lower()}-{family}',f'{NAMES[f]} · {level}',level,'be' if level=='A1' else 'modals','listen' if family=='listen' else family,dict(kind='practice',family=family,questions=questions),'Diez situaciones distintas con ayudas progresivas, explicación y un caso de transferencia.',collection=['practice'],minutes=10,skills=['listen','write'] if family=='listen' else ['read','write'])
guides=lines('guides.txt');assert len(guides)==24
for i,row in enumerate(guides):
 title,level,topic,scene,goal,model,explain,examples,contrast,prompt,answer,wrong=row
 related=next(q for q in all_questions if q['level']==level and q['topics']==[topic]) if any(q['level']==level and q['topics']==[topic] for q in all_questions) else all_questions[i]
 q=qbase(f'guide-check-{i+1:02}',level,topic,'selection',prompt,[answer],[answer,*wrong.split('~')],explain,related['equivalent']['prompt'],related['equivalent']['answer'],goal)
 resource(f'guide-{i+1:02}',title,level,topic,'guide',dict(kind='guide',model=[x.strip() for x in (model.split(';') if ';' in model else re.split(r'→| / ',model))],explanation=explain,examples=[dict(zip(['en','es'],x.split('~'))) for x in examples.split('^')],contrast=contrast,question=q,nextId=f'guide-{i+2:02}' if i<23 else 'practice-b1-dialogue'),goal,scene=scene,collection=['foundations','start'] if i<6 else ['foundations'],minutes=6)

entries=[]
for i,row in enumerate(lines('verbs.txt')):
 base,third,past,part,ing,meaning,level,situation,en,es=row
 regular=(past==base+'d' or past==base+'ed' or past==base[:-1]+'ied' or past==base+base[-1]+'ed') and part==past
 entries.append(dict(id=f'verb-{slug(base)}',term=base,meaning=meaning,level=level,situation='introductions' if situation=='conversation' else situation,example=dict(en=en,es=es),forms={'base':base,'third':third,'past':past,'participle':part,'ing':ing},regularity='regular' if regular else 'irregular',notes={'be':'I am; you/we/they are; he/she/it is. Pasado: I/he/she/it was; you/we/they were.','read':'La base se pronuncia /riːd/; pasado y participio /red/. La escritura no cambia.','get':'Got es el participio habitual británico; gotten aparece en usos estadounidenses de obtener o llegar a ser. Have got para posesión conserva got.','learn':'Learned y learnt son variantes admitidas; learned también puede ser adjetivo con otra pronunciación.'}.get(base,''),practiceId=f'practice-{level.lower()}-fill',audioRef='browser:'+base))
assert len(entries)>=120,len(entries)
resource('reference-verbs','120 verbos para tu vida diaria',['A1','A2','B1'],'verbs','reference',dict(kind='reference',introduction='Busca por acción, significado o forma. Las traducciones corresponden al ejemplo y no cubren todos los sentidos. Algunas formas -ing existen, aunque los verbos de estado no suelen usarse en continuo.',entries=entries),'Consultar formas, escuchar ejemplos y crear un repaso de tus verbos favoritos.',collection=['verbs'],minutes=12)
verb_entries=entries
entries=[]
for i,row in enumerate(lines('phrasal.txt')):
 term,meaning,level,trans,sep,en,es=row;parts=term.split(' ')
 entries.append(dict(id=f'phrasal-{slug(term)}-{i+1:02}',term=term,meaning=meaning,level=level,situation='help',example=dict(en=en,es=es),forms={},transitivity='Con objeto' if trans=='transitive' else 'Sin objeto en este sentido',separability='Separable' if sep=='yes' else 'No separable en este sentido',pronounPosition=(f'{parts[0]} + it/them + {" ".join(parts[1:])}') if sep=='yes' else ('Después de la expresión completa' if trans=='transitive' else 'No lleva pronombre de objeto en este sentido'),structure=(f'{parts[0]} + objeto + {" ".join(parts[1:])} / {term} + sustantivo') if sep=='yes' else term+(' + objeto' if trans=='transitive' else ''),classification='Verbo con partículas: clasificación de este sentido',notes='Esta ficha describe solo el sentido indicado. Otros sentidos pueden tener una estructura diferente.',practiceId=f'practice-{level.lower() if level!="A1" else "a2"}-selection',audioRef='browser:'+en))
assert len(entries)==60
resource('reference-phrasal','60 expresiones que cobran sentido',['A1','A2','B1'],'phrasal','reference',dict(kind='reference',introduction='Incluye phrasal verbs y otras expresiones verbales con preposición. Cada sentido tiene su propia ficha y estructura. Con un pronombre, los separables exigen colocarlo entre verbo y partícula.',entries=entries),'Relacionar la acción, el sentido y la posición del objeto.',scene='help',collection=['verbs'],minutes=12)

modal_rows=[
('can','capacidad, permiso y petición','A1','I can help you.','Puedo ayudarte.','I can help. / I cannot help. / Can you help?','No lleva -s ni to antes del verbo base.'),
('could','petición cortés, capacidad general pasada y posibilidad','A2','Could you open the window?','¿Podrías abrir la ventana?','I could swim at six. / I could not swim. / Could you help?','Could en una petición actual no significa que la petición ocurra en el pasado.'),
('may','permiso formal y posibilidad','B1','It may rain this evening.','Puede que llueva esta noche.','It may rain. / It may not rain. / May I come in?','May not puede indicar falta de permiso o posibilidad negativa: decide por contexto.'),
('might','posibilidad','B1','The shop might be closed.','Puede que la tienda esté cerrada.','It might work. / It might not work. / Do you think it might work?','No equivale a un porcentaje fijo. Las preguntas directas con might son menos habituales.'),
('must','obligación y deducción contextual','A2','You must keep the door locked.','Debes mantener la puerta cerrada con llave.','You must register. / You must not enter. / Must I register?','Must not prohíbe; don\'t have to quita la obligación. Para obligación pasada suele usarse had to.'),
('shall','propuesta y ofrecimiento con I o we','B1','Shall we start with the first task?','¿Empezamos por la primera tarea?','We shall begin at six. / I shall not be late. / Shall I help?','La afirmación con shall es formal. Para propuestas cotidianas destacan Shall I y Shall we.'),
('should','consejo y expectativa','A2','You should check the address.','Deberías revisar la dirección.','You should rest. / You should not hurry. / Should we wait?','Un consejo no expresa automáticamente una regla obligatoria.'),
('will','decisión, compromiso y predicción','A2','I will call you after class.','Te llamaré después de clase.','I will help. / I will not leave. / Will you join us?','Will not se contrae como won\'t. El verbo siguiente conserva su forma base.'),
('would','petición, ofrecimiento y situación hipotética','B1','Would you like some tea?','¿Te gustaría un poco de té?','I would help. / I would not agree. / Would you mind waiting?','Would you mind lleva -ing. Would like lleva to antes de otro verbo.'),
('have to','obligación','A2','I have to leave at six.','Tengo que salir a las seis.','She has to work. / She does not have to work. / Does she have to work?','Construcción relacionada, no modal central: cambia has/had y usa do/does/did.'),
('need to','necesidad','A2','We need to check the timetable.','Necesitamos revisar el horario.','He needs to go. / He does not need to go. / Does he need to go?','Aquí need funciona como verbo léxico y lleva to. No equivale al uso modal formal needn\'t.'),
('be able to','capacidad en distintas formas temporales','A2','I was able to finish the task.','Pude terminar la tarea.','She is able to help. / She is not able to help. / Is she able to help?','La forma de be cambia. Was able to es útil para un logro concreto en pasado.'),
('ought to','consejo o deber esperado','B1','We ought to tell them about the change.','Deberíamos avisarles del cambio.','You ought to rest. / You ought not to worry. / Ought we to wait?','Semimodal relacionado: conserva to. Las preguntas con should son más frecuentes en conversación.'),
('used to','hábito o estado pasado que contrasta con el presente','B1','I used to walk to school.','Antes iba al colegio caminando.','I used to live here. / I did not use to live here. / Did you use to live here?','No expresa capacidad ni obligación. Distingue used to + verbo de be used to + nombre/-ing (estar acostumbrado).')]
entries=[dict(id='modal-'+slug(t),term=t,meaning=meaning,level=level,situation='help',example=dict(en=en,es=es),forms={},intentions=meaning.split(', '),classification='Modal principal' if i<9 else 'Construcción relacionada',structure=structure,notes=notes,practiceId=f'practice-{level.lower() if level!="A1" else "a2"}-selection',audioRef='browser:'+en) for i,(t,meaning,level,en,es,structure,notes) in enumerate(modal_rows)]
resource('reference-modals','Modales: elige tu intención',['A1','A2','B1'],'modals','reference',dict(kind='reference',introduction='Nueve modales principales y cinco construcciones relacionadas. Lee primero qué quieres comunicar: capacidad, permiso, posibilidad, obligación, consejo, petición u ofrecimiento.',entries=entries),'Distinguir prohibición, opción, consejo y posibilidad sin traducciones automáticas.',scene='work',collection=['verbs'],minutes=12)

pronoun_rows=[('I','me','my','mine','myself'),('you','you','your','yours','yourself/yourselves'),('he','him','his','his','himself'),('she','her','her','hers','herself'),('it','it','its','—','itself'),('we','us','our','ours','ourselves'),('they','them','their','theirs','themselves/themself')]
entries=[]
for i,(subject,obj,det,pos,reflex) in enumerate(pronoun_rows):
 entries.append(dict(id='pronoun-'+subject.lower(),term=subject,meaning=['quien habla','con quien se habla: singular o plural','él','ella','objeto, animal o situación según contexto','grupo que incluye a quien habla','grupo o una persona en usos contextuales'][i],level='A1',situation='introductions',example=dict(en=['I am here. Please call me.','You are welcome. This seat is yours.','He has a bike. I can help him.','She has a book. The book is hers.','It is a small dog. Its coat is brown.','We are ready. Please wait for us.','Alex is new. They are in our group.'][i],es=['Estoy aquí. Por favor, llámame.','Eres bienvenido. Este asiento es tuyo.','Él tiene una bicicleta. Puedo ayudarlo.','Ella tiene un libro. El libro es suyo.','Es un perro pequeño. Su pelaje es marrón.','Estamos listos. Por favor, espéranos.','Alex es nuevo en el grupo. Está con nosotros.'][i]),forms={'subject':subject,'object':obj,'possessiveDeterminer':det,'possessivePronoun':pos,'reflexive':reflex},notes='Sujeto y objeto: A1. Reflexivos: apoyo A2. You puede ser singular/plural. They puede referirse a una persona y mantiene are; themselves es habitual y themself también se usa en singular. Its no suele emplearse solo como pronombre posesivo.',practiceId='practice-a1-selection',audioRef='browser:'+subject))
resource('reference-pronouns','Quién habla, quién recibe y de quién es',['A1','A2'],'pronouns','reference',dict(kind='reference',introduction='Compara cinco funciones distintas. Los determinantes posesivos necesitan un sustantivo; los pronombres posesivos lo sustituyen. Los reflexivos muestran que la acción vuelve al sujeto.',entries=entries),'Elegir pronombres por su función, con apoyo opcional A2 para reflexivos.',scene='welcome',collection=['foundations'],minutes=8)
entries=[]
for person,form,past,es in [('I','am','was','yo'),('you','are','were','tú / ustedes'),('he','is','was','él'),('she','is','was','ella'),('it','is','was','eso'),('we','are','were','nosotros'),('they','are','were','ellos / esa persona según contexto')]:
 contraction={'I':"I'm",'you':"you're",'he':"he's",'she':"she's",'it':"it's",'we':"we're",'they':"they're"}[person]
 entries.append(dict(id='be-'+person.lower(),term=person+' '+form,meaning=es,level='A1',situation='introductions',example=dict(en=f'{person} {form} ready.',es={'I':'Estoy listo.','you':'Estás listo / están listos.','he':'Él está listo.','she':'Ella está lista.','it':'Está listo.','we':'Estamos listos.','they':'Están listos / esa persona está lista.'}[person]),forms={'affirmative':f'{person} {form} ready.','negative':f'{person} {form} not ready.','question':f'{form.capitalize()} {person} ready?','shortAnswer':f'Yes, {person} {form}. / No, {person} {form} not.','contraction':contraction,'past':past},notes='No contraigas el verbo al final de una respuesta breve afirmativa. I am hungry = Tengo hambre; I am cold = Tengo frío. Be no siempre se traduce como ser.',practiceId='practice-a1-selection',audioRef=f'browser:{person} {form} ready.'))
resource('reference-be','To be: persona, forma y significado','A1','be','reference',dict(kind='reference',introduction='Selecciona la persona y compara afirmación, negación, pregunta y respuesta breve. Haz visible lo que cambia de posición y escucha el mensaje completo.',entries=entries),'Construir mensajes con am, is y are y reconocer sus contracciones.',scene='welcome',collection=['foundations','start'],minutes=8)

blocks=(SRC/'conversations.txt').read_text(encoding='utf-8').split('#')[1:]
for block in blocks:
 rows=block.strip().splitlines();id,title,level,scene,goal,prompt,answer,wrong=rows[0].split('|');dialogue=[]
 for n,line in enumerate(rows[1:]):
  speaker,en,es=line.split('|');lid=f'{id}-line-{n+1:02}'
  dialogue.append(dict(id=lid,speaker=speaker,en=en,es=es,audioRef='browser:'+en,segments=[dict(id=lid+'-phrase',en=en,es=es)]))
 q=qbase('conversation-check-'+id,level,'conversation','selection',prompt,[answer],[answer,*wrong.split('~')],'El diálogo permite identificar esta información: '+answer,dialogue[1]['en'],dialogue[1]['en'],goal)
 resource('conversation-'+id,title,level,'conversation','conversation',dict(kind='conversation',characters=list(dict.fromkeys(l['speaker'] for l in dialogue)),lines=dialogue,questions=[q],turnLineIds=[dialogue[i]['id'] for i in [1,3,5,7]]),goal,scene=scene,collection=['conversation'],minutes=7,skills=['listen','read','interact','pronunciation'])
assert len(blocks)==24

game_rows=[
('circuits','Energía de la estación','be','A1','Conecta seis sectores resolviendo mensajes con am, is y are.','Activa un circuito seleccionando su terminal.','Cada acierto ilumina un sector; un error conserva el circuito y permite volver a intentarlo.'),
('identities','Pasaporte de identidades','pronouns','A1','Forma un equipo relacionando personajes y pronombres.','Elige una credencial y resuelve quién habla o recibe la acción.','Un acierto incorpora un integrante; revisa las relaciones antes de formar el siguiente.'),
('runner','Carrera de la señal','be','A1','Cruza seis obstáculos construyendo mensajes con to be.','El personaje corre solo. Antes del obstáculo, el mundo se detiene.','Solo una respuesta correcta activa el salto automático. El modo acompañado no tiene límite; en reto eliges el tiempo.'),
('archive','Archivo fragmentado','be','A1','Reconstruye seis mensajes para activar los terminales del archivo.','Selecciona un terminal y ordena todas las palabras.','Arrastra una pieza o selecciónala y toca su destino. Cada mensaje correcto revela una pista.'),
('doors','Puertas de posibilidad','modals','A2','Abre rutas eligiendo capacidad, permiso, consejo o posibilidad.','Elige una puerta y lee qué necesita el personaje.','Tu respuesta cambia la ruta visible. Si no encaja, conserva la escena y pide una pista.'),
('particles','Taller de partículas','phrasal','B1','Repara seis mecanismos con expresiones y partículas.','Activa una máquina y relaciona el mensaje con la reparación.','Comprueba el sentido y la posición del objeto. Cada reparación modifica el mecanismo.'),
('inventory','Inventario de acciones','verbs','A2','Completa seis encargos y reúne objetos útiles.','Selecciona el encargo activo y lee qué acción necesitas.','Cada acierto añade el objeto al inventario; usa el inventario para completar la entrega final.'),
('radio','Rescate de la conversación','conversation','B1','Recupera una comunicación de radio y reconstruye su mensaje.','Escucha la intervención y completa una respuesta coherente.','La respuesta correcta habilita el siguiente mensaje. Al final reconstruyes el diálogo recuperado.')]
for mechanic,title,topic,level,goal,t1,t2 in game_rows:
 if mechanic=='archive': qs=[q for q in all_questions if q['family']=='order' and 'be' in q['topics']][:6]
 elif mechanic=='radio': qs=[q for q in all_questions if q['family']=='dialogue' and q['level']=='B1'][:6]
 else: qs=[q for q in all_questions if topic in q['topics'] and q['family'] in ['selection','fill','dialogue','listen'] and (q['level']==level or mechanic in ['circuits','runner','identities','inventory'])][:6]
 assert len(qs)==6,(mechanic,len(qs))
 resource('game-'+mechanic,title,[level],'be' if mechanic=='archive' else topic,'minigame',dict(kind='game',mechanic=mechanic,tutorial=[t1,t2,'Puedes pausar, pedir ayuda y reiniciar. Al ocultar la pestaña se pausa la partida.'],questionIds=[q['id'] for q in qs],rounds=6,scene='fm-street' if mechanic=='runner' else 'fm-room',characters=['fm-nico','fm-vera']),goal,scene='help',collection=['games'],minutes=4,skills=['read','interact'])

# Game cases are counted separately from the 240 practice questions.
game_cases={
'inventory':[
('Read the route, then ___ the map to Vera.','bring','lose~sleep','Lee la ruta y lleva el mapa a Vera.','Bring expresa llevar algo hacia la persona o lugar que recibe.','Mapa'),
('The radio is off. ___ the cable to the power unit.','Connect','Forget~Eat','La radio está apagada. Conecta el cable a la fuente de energía.','Connect relaciona físicamente dos partes.','Cable'),
('The door is locked. ___ the key from the desk.','Take','Drink~Wait','La puerta está cerrada con llave. Toma la llave del escritorio.','Take indica tomar o recoger el objeto mencionado.','Llave'),
('We need a written record. ___ the time in the notebook.','Write','Run~Close','Necesitamos un registro escrito. Escribe la hora en el cuaderno.','Write se usa para registrar palabras o información por escrito.','Cuaderno'),
('Before boarding, ___ the ticket to the driver.','Show','Cook~Sleep','Antes de subir, muestra el boleto al conductor.','Show permite que otra persona vea algo.','Boleto'),
('Vera is waiting for news. ___ the message by radio.','Send','Wash~Buy','Vera espera noticias. Envía el mensaje por radio.','Send comunica o hace llegar algo a otra persona.','Mensaje')],
'particles':[
('The room is dark. Turn the lamp ___.','on','off~away','El cuarto está oscuro. Enciende la lámpara.','Turn on significa encender en este contexto. Con pronombre: turn it on.','Lámpara encendida'),
('The radio is too loud. Turn it ___.','down','up~away','La radio está demasiado fuerte. Bájale el volumen.','Turn down reduce el volumen; el pronombre it va entre turn y down.','Volumen ajustado'),
('The cable is disconnected. Plug it ___.','in','out~away','El cable está desconectado. Enchúfalo.','Plug in significa conectar a una toma. Con pronombre: plug it in.','Cable conectado'),
('The fuse is broken. Take it ___.','out','up~on','El fusible está dañado. Sácalo.','Take out significa retirar de un lugar. It se coloca antes de out.','Fusible retirado'),
('The test is finished. Switch the machine ___.','off','up~away','La prueba terminó. Apaga la máquina.','Switch off apaga un aparato. También puedes decir switch it off.','Máquina apagada'),
('The tool belongs on the shelf. Put it ___.','back','on~up','La herramienta pertenece al estante. Devuélvela a su lugar.','Put back significa devolver al lugar de origen. It va antes de back.','Herramienta devuelta')]
}
for mechanic,rows in game_cases.items():
 g=next(r for r in catalog if r['id']=='game-'+mechanic);qs=[]
 for i,(prompt,answer,wrong,es,reason,item) in enumerate(rows):
  other=rows[(i+1)%len(rows)]
  q=qbase(f'game-{mechanic}-case-{i+1:02}','A2' if mechanic=='inventory' else 'B1','verbs' if mechanic=='inventory' else 'phrasal','selection',prompt,[answer],[answer,*wrong.split('~')],reason,other[0],other[1],es)
  qs.append(q)
 g['body']['questions']=qs;g['body']['questionIds']=[q['id'] for q in qs]
radio=[
('Vera','Nico, can you hear me? The signal is weak.','Nico, ¿me escuchas? La señal está débil.','I can hear you, but please speak more slowly.','Te escucho, pero habla más despacio, por favor.','The station opens yesterday.~I prefer a blue notebook.'),
('Vera','We need to reach the station. Where are you now?','Necesitamos llegar a la estación. ¿Dónde estás ahora?','I am beside the old bridge, near the river.','Estoy junto al puente viejo, cerca del río.','I will be there last week.~The radio costs twenty pesos.'),
('Vera','The bridge is closed. Can you take another route?','El puente está cerrado. ¿Puedes tomar otra ruta?','Yes. I can follow the road past the library.','Sí. Puedo seguir el camino que pasa por la biblioteca.','Yes. The bridge is my favourite colour.~No. Yesterday is a person.'),
('Vera','Good. Do you have enough power to keep the radio on?','Bien. ¿Tienes suficiente energía para mantener la radio encendida?','Not much. I should turn down the volume to save power.','No mucha. Debería bajar el volumen para ahorrar energía.','I should turn it up as loud as possible.~The battery is a kind of sandwich.'),
('Vera','I will meet you at the library entrance. Is that clear?','Te encontraré en la entrada de la biblioteca. ¿Quedó claro?','Just to confirm: the main entrance, not the side door?','Para confirmar: ¿la entrada principal, no la puerta lateral?','I bought a coat last month.~A library always means a shop.'),
('Vera','Exactly, the main entrance. Let me know when you arrive.','Exacto, la entrada principal. Avísame cuando llegues.','Understood. I will call you when I get there.','Entendido. Te llamaré cuando llegue.','No, I arrived tomorrow.~The main entrance is a verb.')]
g=next(r for r in catalog if r['id']=='game-radio');qs=[];radio_lines=[]
for i,(speaker,en,es,answer,answer_es,wrong) in enumerate(radio):
 other=radio[(i+1)%6]
 q=qbase(f'game-radio-case-{i+1:02}','B1','conversation','dialogue',en,[answer],[answer,*wrong.split('~')],'La respuesta mantiene el tema y permite que el equipo acuerde el siguiente paso: '+answer_es,other[1],other[3],es)
 qs.append(q);lid=f'game-radio-line-{i+1:02}'
 radio_lines.append(dict(id=lid,speaker='Nico',en=answer,es=answer_es,audioRef='browser:'+answer,segments=[dict(id=lid+'-phrase',en=answer,es=answer_es)]))
g['body']['questions']=qs;g['body']['questionIds']=[q['id'] for q in qs];g['body']['radioLines']=radio_lines

pdf_rows=[
('pronouns','Pronombres para conectar personas','pronouns',['reference-pronouns','guide-07','guide-08']),
('be','To be y contracciones','be',['reference-be','guide-03','guide-04','guide-06']),
('questions','Preguntas y respuestas breves','questions',['guide-05','guide-19']),
('numbers','Números, fechas y horas','vocabulary',['guide-20']),
('verbs','Verbos útiles para cada día','verbs',['reference-verbs']),
('modals','Modales: diferencias que importan','modals',['reference-modals','guide-17','guide-18']),
('phrasal','Phrasal verbs en contexto','phrasal',['reference-phrasal','guide-23']),
('help','Frases para pedir ayuda y seguir conversando','strategies',['guide-01','guide-22'])]
for key,title,topic,ids in pdf_rows:
 sections=[]
 for rid in ids:
  r=next(x for x in catalog if x['id']==rid);b=r['body']
  if b['kind']=='guide': sections.append(dict(title=r['title'],lines=[b['explanation'],*[x['en']+' — '+x['es'] for x in b['examples']],b['contrast']]))
  else:
   for e in b['entries']:
    forms=' · '.join(f'{k}: {v}' for k,v in e.get('forms',{}).items())
    sections.append(dict(title=e['term']+' · '+e['meaning'],lines=[e['example']['en']+' — '+e['example']['es'],forms or e.get('structure','Consulta el ejemplo en contexto.'),e.get('notes','') or e.get('pronounPosition','') or 'Practica con una situación de tu vida.']))
 if key=='numbers': sections.extend([dict(title='Números que conviene distinguir',lines=['13 thirteen / 30 thirty; 14 fourteen / 40 forty; 15 fifteen / 50 fifty.','Twenty-one, thirty-two y forty-three usan guion cuando se escriben completos.','How much is it? — ¿Cuánto cuesta? / How many people? — ¿Cuántas personas?']),dict(title='Fechas sin ambigüedad',lines=['5 January 2027 / January 5, 2027: ambas formas escritas son válidas.','Escribe el mes con letras si 05/01 podría interpretarse de dos maneras.','On Monday; on 5 January; in January; in 2027.']),dict(title='Horas y momentos',lines=['7:00 seven o’clock / 7:30 seven thirty / half past seven.','A quarter past eight = 8:15; a quarter to nine = 8:45.','At seven; in the morning; in the afternoon; in the evening; at night.','Confirma la zona horaria cuando hablas con personas de otro país.'])])
 resource('download-'+key,title,['A1','A2','B1'],topic,'download',dict(kind='download',fileId='pdf-'+key,description='Ficha original LANCELOT en PDF, con ejemplos bilingües y contrastes para consultar sin conexión.',sections=sections),'Llevar una referencia clara para consultar y practicar fuera de pantalla.',collection=['downloads'],minutes=8)

assert len(catalog)==93,len(catalog)
for r in catalog:
 if r['body']['kind']=='game' and not r['body'].get('questions'):
  r['body']['questions']=[next(q for q in all_questions if q['id']==id).copy() for id in r['body']['questionIds']]
assert len({r['id'] for r in catalog})==len(catalog)
assert len(all_questions)==240
assert len({q['id'] for q in all_questions})==240
assert len({q['prompt'] for q in all_questions})==240
OUT.mkdir(parents=True,exist_ok=True)
(OUT/'catalog.json').write_text(json.dumps(catalog,ensure_ascii=False,indent=2),encoding='utf-8')
inventory=dict(resources=len(catalog),guides=24,verbs=len(verb_entries),irregularVerbs=sum(e['regularity']=='irregular' for e in verb_entries),phrasalSenses=60,principalModals=9,relatedConstructions=5,conversations=24,practiceSeries=24,uniqueQuestions=240,games=8,pdfs=8,scenes=8,questionTopics={t:sum(t in q['topics'] for q in all_questions) for t in TOPICS})
(OUT/'inventory.json').write_text(json.dumps(inventory,ensure_ascii=False,indent=2),encoding='utf-8')
print(json.dumps(inventory,ensure_ascii=False))
