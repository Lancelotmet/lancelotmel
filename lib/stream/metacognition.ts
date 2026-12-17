import type {LearningEvent,LearningItem,UnitSpec} from './learning-types';
export const interventions=[
 ['M01','El error se repite en este punto. Señala qué parte de la frase decide la forma del verbo.','Comparar persona, auxiliar y acción'],
 ['M02','Cambiemos de estrategia: compara este ejemplo con el tuyo antes de volver a responder.','Comparar los dos intentos'],
 ['M03','Puedes pedir una pista pequeña. Primero te mostraré dónde mirar, sin resolverlo.','Pedir ayuda de nivel 1'],
 ['M04','Reconocerlo no es lo mismo que recuperarlo. Oculta el modelo y resuelve otro caso.','Probar una variante'],
 ['M05','Antes de mirar tus apuntes, escribe o construye lo que recuerdas del patrón.','Intentar recuperar'],
 ['M06','¿Qué pista del texto sostiene tu elección? Márcala.','Señalar evidencia'],
 ['M07','La traducción palabra por palabra cambia el sentido aquí. Compara lo que quieres decir con estas dos versiones.','Revisar la intención'],
 ['M08','Esa palabra no impide resolver la misión. Prueba a seguir y comprueba si puedes recuperar la idea.','Seguir o consultar el glosario'],
 ['M09','Tu seguridad y el resultado no coincidieron. ¿Qué dato te haría revisar la respuesta?','Revisar evidencia y confianza'],
 ['M10','Compara tus dos intentos. ¿Qué cambio mejoró la respuesta?','Explicar el cambio'],
 ['M11','En estos dos casos elegiste la forma sin pistas. Ese es un avance concreto que podemos registrar.','Ver los dos casos'],
 ['M12','Aquí puedes progresar: este patrón todavía necesitó ayuda. Te propongo dos casos breves.','Practicar o posponer'],
 ['M13','Cambia el escenario, conserva la idea. ¿Qué parte del patrón sigue sirviendo?','Identificar la relación reutilizable'],
 ['M14','Ajusta el apoyo, no tu valor como aprendiz: ejemplo visible, pista breve o intento independiente.','Elegir apoyo'],
 ['M15','Elige un siguiente paso pequeño: terminar esta cápsula, recuperar este patrón o seguir con la siguiente unidad.','Guardar una intención'],
 ['M16','Esta vez puedes escuchar buscando solo el dato que necesitas. La traducción seguirá disponible.','Definir qué dato buscas'],
 ['M17','La opción encaja, pero tu explicación señala otra regla. Comparemos ambas antes de darla por comprendida.','Contrastar la justificación'],
 ['M18','Por escrito lo resolviste. Al hablar apareció otra dificultad. Vamos a practicar esa parte por separado.','Practicar por modalidad']
].map(([id,message,action])=>({id,message,action}));
// Only triggers for which this implementation has observable evidence are automated.
// M09/M18 require confidence or externally reviewed oral evidence;
// mere clicks, pauses and TTS playback cannot trigger those claims.
export function interventionFor(unit:UnitSpec,item:LearningItem,events:LearningEvent[],attemptId:string){
 const current=events.filter(e=>e.unitId===unit.id&&e.attemptId===attemptId),activity=unit.activities.find(a=>a.items.some(q=>q.id===item.id));
 const shown=current.filter(e=>e.kind==='reflection'&&e.stepId?.startsWith('meta:'));
 if(!activity||shown.length>=2||shown.some(e=>e.stepId?.endsWith(':'+activity.id)))return null;
 const attempts=current.filter(e=>e.kind==='answer'&&e.itemId===item.id),last=attempts.at(-1);if(!last)return null;
 const sameFamily=current.filter(e=>e.kind==='answer'&&e.outcome==='incorrect'&&unit.activities.flatMap(a=>a.items).find(q=>q.id===e.itemId)?.errorFamilyId===item.errorFamilyId);
 let id:string|undefined;
 if(last.outcome==='partial'&&item.rationale)id='M17';
 else if(new Set(sameFamily.map(e=>e.itemId)).size>=2&&last.outcome==='incorrect'&&/^(A1-E[1-5]|B1-E[1-3])$/.test(item.errorFamilyId))id='M01';
 else if(attempts.length>=3&&last.outcome==='incorrect')id='M02';
 else if(attempts.length>1&&attempts.at(-2)?.outcome!=='correct'&&last.outcome==='correct')id='M10';
 else if(current.filter(e=>e.kind==='answer'&&e.independent&&unit.activities.flatMap(a=>a.items).find(q=>q.id===e.itemId)?.errorFamilyId===item.errorFamilyId).length>=2)id='M11';
 else if(item.role==='transfer')id='M13';
 if(!id)return null;return {...interventions.find(m=>m.id===id)!,stepId:`meta:${id}:${activity.id}`};
}
