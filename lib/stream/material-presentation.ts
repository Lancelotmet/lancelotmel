import type {LearningItem,Payload} from './learning-types';

/** Translate stored identifiers only for display. Never change the submitted value. */
export function readableResponse(payload:Payload,value:string):string{
 const options=payload.kind==='choice'?payload.options:payload.kind==='evidence'?payload.fragments:payload.kind==='audio'?payload.options:undefined;
 if(options)return value.split('|').map(id=>options.find(o=>o.id===id)?.label||id).join(' · ');
 if(payload.kind==='map')return value.split('>').map(id=>payload.nodes.find(n=>n.id===id)?.label||id).join(' → ');
 if(payload.kind==='scenario'){
  let state=payload.initial;
  return value.split('>').map(id=>{const action=payload.states.find(s=>s.id===state)?.actions.find(a=>a.id===id);if(!action)return 'Decisión no reconocida';state=action.next;return action.label;}).join(' → ');
 }
 return value;
}
export function readableHint(item:LearningItem,index:number):string{
 if(item.evaluation.kind==='open'||index<2)return item.hints[index];
 const p=item.payload,structured=p.kind==='choice'||p.kind==='evidence'||p.kind==='map'||p.kind==='scenario'||p.kind==='audio'&&!!p.options;
 if(!structured)return item.hints[index];
 if(index===2)return p.kind==='scenario'?'Revisa qué información o recurso falta después de la primera decisión. Tu siguiente acción debe resolverlo.':p.kind==='map'?'Localiza tu posición actual y el destino. Comprueba la orientación antes de avanzar al siguiente cruce.':'Compara cada opción con el dato que pide la consigna. En una selección múltiple necesitas todas las partes pertinentes.';
 return readableResponse(p,item.evaluation.accepted[0])+' · '+item.evaluation.reason;
}
export function interactionInstruction(item:LearningItem):string{
 const p=item.payload;
 if(p.kind==='lab')return '1. Escribe tu predicción. 2. Cambia una variable y prueba. 3. Compara el resultado y responde a la consigna.';
 if(p.kind==='timeline')return 'Predice primero. Elige el momento, el marco y lo que quieres comunicar; compara la perspectiva y construye tu respuesta.';
 if(p.kind==='map')return 'Mira tu posición y orientación. Gira o avanza por las calles; al llegar, comprueba el trayecto. Puedes volver un cruce.';
 if(p.kind==='scenario')return 'Elige una acción, lee su consecuencia y toma la siguiente decisión. Comprueba el plan cuando termine la situación.';
 if(p.kind==='audio')return p.options?'Escucha buscando el dato de la pregunta y selecciona la respuesta. Puedes repetir segmentos o abrir la transcripción.':'Escucha y escribe el mensaje. Repite un segmento si lo necesitas. La alternativa escrita sigue disponible.';
 if(p.kind==='evidence')return p.multiple?'Selecciona los fragmentos que, juntos, sostienen la respuesta. Puedes quitar una selección antes de comprobar.':'Selecciona el fragmento que aporta el dato pedido; después comprueba tu elección.';
 if(p.kind==='choice')return p.multiple?'Selecciona todas las opciones pertinentes y comprueba.':'Elige una opción. Puedes cambiarla antes de pulsar Comprobar respuesta.';
 if(item.evaluation.kind==='open')return 'Escribe una versión para el lector indicado. Guarda el borrador, revisa los criterios y compara con un modelo si lo necesitas.';
 if(p.kind==='text'&&p.tokens)return 'Construye la frase tocando las piezas. Puedes deshacer, empezar de nuevo o editar el resultado antes de comprobar.';
 return /completa|hueco/i.test(item.prompt)?'Escribe solo lo que falta en el hueco. Si hay dos huecos, separa las partes con / tal como pide la consigna.':/repara|revisa|transforma|pregunta|ordena|construye/i.test(item.prompt)?'Escribe la frase completa que pide la consigna. Conserva sus datos; después comprueba tu versión.':'Lee el caso y escribe la respuesta solicitada. Puedes pedir una pista sin perder lo que escribiste.';
}
export function wordChanges(before:string,after:string){
 const a=before.split(/\s+/),b=after.split(/\s+/),key=(s:string)=>s.toLowerCase().replace(/[.,!?]/g,'');
 const left=new Map<string,number>();a.forEach(w=>left.set(key(w),(left.get(key(w))||0)+1));
 const added=b.map(word=>{const n=left.get(key(word))||0;if(n)left.set(key(word),n-1);return {word,changed:!n};});
 const right=new Map<string,number>();b.forEach(w=>right.set(key(w),(right.get(key(w))||0)+1));
 const removed=a.map(word=>{const n=right.get(key(word))||0;if(n)right.set(key(word),n-1);return {word,changed:!n};});
 return {before:removed,after:added};
}
