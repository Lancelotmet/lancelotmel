import {englishFocus} from './english-focus';
import {teachingGuide} from './teaching-guides';
import type {LearningItem,UnitSpec,Engine,Payload,ErrorFamily} from './learning-types';
export type ItemSeed = {prompt:string;answer:string|string[];why:string;engine?:Engine;payload?:Payload;hint?:string;error?:string;open?:boolean;role?:LearningItem['role']};
export function item(id:string,s:ItemSeed):LearningItem {
 const answers=Array.isArray(s.answer)?s.answer:[s.answer];
 return {id,role:s.role||'supported',skillIds:[s.error||'application'],prompt:s.prompt,instruction:s.open?'Escribe tu versión. Guárdala antes de comparar con el modelo.':'Responde y después comprueba. Puedes pedir apoyo sin perder tu intento.',engine:s.engine||'repair',payload:s.payload||{kind:'text'},evaluation:s.open?{kind:'open',model:answers[0],rubric:['Cumple el propósito','Conserva la información','Usa las relaciones del ejemplo','Permite entender el siguiente paso'].map((label,i)=>({id:String(i),label,anchors:['Todavía no se observa','Se observa parcialmente; puedo señalar qué revisar','Se observa; puedo señalar la frase que lo demuestra']})),reviewPrompts:['Señala una decisión que funciona.','Revisa una oración sin cambiar lo que quieres decir.']}:{kind:'closed',accepted:answers,reason:s.why,normalization:s.payload?.kind==='evidence'&&s.payload.multiple?'set':'sentence',fallback:'guided_compare'},errorFamilyId:s.error||'application',hints:[s.hint||'Identifica primero qué información pide la consigna.',s.why,'Compara tu respuesta con esta estructura: '+(s.open?'propósito → idea → detalle':answers[0].split(' ').map((w,i)=>i%2?w.replace(/[A-Za-z]/g,'_'):w).join(' ')),answers[0]+' · '+s.why],feedbackBefore:s.why,recoveryItemIds:[]};
}
export function makeUnit(meta:{id:string;level:UnitSpec['level'];title:string;goal:string;scenario:string;explanation:string;examples:[string,string][];pattern:string;strategyId:string;capsuleId:string;learningGoal:string;sources?:string[]},groups:ItemSeed[][],recovery:ItemSeed[]=[],errors:ErrorFamily[]=[]):UnitSpec {
 const focus=englishFocus(meta.id),guide=teachingGuide(meta.id);
 const titles=['Experimenta con el inglés','Construye con apoyo','Escucha y comprueba','Revisa y explica','Úsalo en otro contexto','Comprueba sin modelo'];
 const activities=groups.map((group,i)=>({id:`${meta.id}-S${i+1}`,slot:`S${i+1}` as UnitSpec['activities'][number]['slot'],title:titles[i],objective:i===5?'Comprueba estas tareas nuevas. Puedes pedir apoyo; quedará registrado.':meta.goal,items:group.map((s,n)=>item(`${meta.id}-S${i+1}-${String(n+1).padStart(2,'0')}`,{...s,role:i===5?(n>=4?'transfer':'independent'):i===0?'discovery':i===4?'transfer':'supported'}))}));
 const bank=recovery.map((s,n)=>item(`${meta.id}-R${String(n+1).padStart(2,'0')}`,{...s,role:'review'}));
 if(['A1-06','B1-01'].includes(meta.id))for(const q of activities[3].items){
  q.rationale={accepted:'relation',options:[{id:'relation',label:q.evaluation.kind==='closed'?q.evaluation.reason:meta.pattern},{id:'appearance',label:meta.id==='A1-06'?'Una pregunta siempre necesita be y un verbo con s.':'Una palabra como today decide siempre el tiempo, sin mirar el propósito.'},{id:'copy',label:'La frase más larga siempre es la más precisa.'}]};
 }
 const hintFocus:Record<string,string>={'A1-E1':'Mira el verbo principal después del sujeto. ¿Ya aparece does?','A1-E2':'Localiza la persona: ¿es singular o plural?','A1-E3':'Localiza la negación y comprueba a qué persona se refiere.','A1-E4':'Busca si hay auxiliar o si es una afirmación simple.','A1-E5':'Distingue ubicación o identidad de una acción habitual.','B1-E1':'Mira el propósito y el marco temporal, no solo una palabra.','B1-E2':'Mira qué forma sigue a have o has.','B1-E3':'Mira el verbo principal después de did.','B1-E4':'Decide si la expresión es un inicio o una duración.','B1-E5':'Lee la pregunta: ¿pide un balance hasta ahora o situar un hecho?','C1-E1':'Comprueba qué otras condiciones cambiaron.','C1-E2':'Distingue falta de prueba de prueba de ausencia.','C1-E3':'Separa el dato registrado de su explicación.','C1-E4':'Localiza dónde se recogieron los datos.','C1-E5':'Compara la acción propuesta con el límite reconocido.','C1-E6':'Busca el total de oportunidades antes de hablar de una tasa.'};
 for(const q of [...activities.flatMap(a=>a.items),...bank])if(hintFocus[q.errorFamilyId])q.hints[0]=hintFocus[q.errorFamilyId];
 for(const a of activities)for(const q of a.items)q.recoveryItemIds=bank.filter(r=>r.errorFamilyId===q.errorFamilyId).map(r=>r.id);
 return {...meta,languageFocus:focus,editorialAlias:meta.id,contentVersion:1,kind:'english',status:'available',image:'/stream/art/newsroom.webp',minutes:meta.level==='C1'?50:35,skillIds:[meta.id+'-use'],prerequisiteSkillIds:[],sources:meta.sources||[],errors,recovery:bank,activities,
 steps:[
 {id:'situation',kind:'situation',chapter:'understand',title:'Una situación para resolver',text:meta.scenario},
 {id:'goal',kind:'objective',chapter:'understand',title:'Lo que podrás hacer',text:meta.goal+'\nInglés de esta clase: '+(focus?.target||meta.pattern)},
 {id:'activate',kind:'activation',chapter:'understand',title:'Empieza con una frase en inglés',text:focus?.task||meta.goal,options:[],optional:true},
 {id:'explain',kind:'explanation',chapter:'understand',title:'Cómo se construye y qué significa',text:meta.explanation},
 ...meta.examples.map(([en,es],i)=>({id:'example-'+i,kind:'worked-example' as const,chapter:'understand' as const,title:'Observa y compara',text:i===0?'Localiza qué se comunica y cómo se construye.':'Compara qué cambió y qué se mantuvo.',example:{en,es}})),
 {id:'predict',kind:'prediction',chapter:'build',title:'Anticipa el cambio en inglés',text:(guide?.question||meta.pattern)+' Elige la relación lingüística que vas a probar en los ejemplos siguientes.',options:guide?.notes||[meta.pattern,'Necesito ver el cambio en una frase'],optional:false},
 {id:'activity-1',kind:'activity',chapter:'build',activityId:activities[0].id},
 {id:'pattern',kind:'pattern-check',chapter:'build',title:'Explica la relación en inglés',text:meta.pattern,options:[focus?.reason||meta.pattern,'Consultar de nuevo los ejemplos'],optional:true},
 {id:'confirm',kind:'explanation',chapter:'build',title:'La relación que puedes usar',text:meta.explanation},
 {id:'activity-2',kind:'activity',chapter:'build',activityId:activities[1].id},
 {id:'activity-3',kind:'activity',chapter:'listen_observe',activityId:activities[2].id},
 {id:'activity-4',kind:'activity',chapter:'listen_observe',activityId:activities[3].id},
 {id:'activity-5',kind:'activity',chapter:'connect',activityId:activities[4].id},
 {id:'reflect',kind:'reflection',chapter:'connect',title:'Reflexión opcional antes de comprobar tu inglés',text:'¿Qué decisión o apoyo te permitió avanzar? Puedes omitir esta reflexión.',options:['Localicé una pista del contexto','Comparé dos ejemplos','Pedí ayuda y probé otra vez','Omitir por ahora'],optional:true},
 {id:'activity-6',kind:'activity',chapter:'connect',activityId:activities[5].id},
 {id:'next',kind:'next-step',chapter:'connect',title:'Un siguiente paso concreto',text:'Revisa qué pudiste responder sin ayuda y qué conviene recuperar. Puedes continuar con repaso pendiente. Esta colección no certifica un nivel del idioma.'}],
 discovery:{observe:meta.examples.map((_,i)=>'example-'+i),prediction:'predict',manipulationItem:activities[0].items[0].id,pattern:'pattern',explanation:'confirm',applicationItem:activities[1].items[0].id}};
}
