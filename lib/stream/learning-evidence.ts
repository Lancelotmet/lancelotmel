import type {LearningCommand,LearningEvent,LearningItem,LearningProjection,Support,UnitSpec,UnitProgress} from './learning-types';
export function normalize(value:string,mode='sentence') {
 let s=value.normalize('NFKC').replace(/[‘’]/g,"'").trim().replace(/\s+/g,' ');
 if(mode==='exact')return s;
 if(mode==='set')return s.split('|').sort().join('|');
 return s.toLowerCase().replace(/[.!?]+$/,'').replace(/\bdoesn't\b/g,'does not').replace(/\bdon't\b/g,'do not').replace(/\bdidn't\b/g,'did not').replace(/\bwe've\b/g,'we have').replace(/\bi've\b/g,'i have');
}
export function findItem(unit:UnitSpec,id?:string){return [...unit.activities.flatMap(a=>a.items),...unit.recovery].find(q=>q.id===id);}
export function supportFor(events:LearningEvent[],unitId:string,itemId:string):Support {
 // Exposure follows an item across restarts, preventing a revealed answer becoming a fresh independent answer.
 const relevant=events.filter(e=>e.unitId===unitId&&e.itemId===itemId);
 const highestHint=Math.min(4,relevant.filter(e=>e.kind==='hint').length) as Support['highestHint'];
 return {highestHint,solutionRevealed:highestHint===4,itemModelSeen:relevant.some(e=>e.kind==='model'),transcriptShown:relevant.some(e=>e.kind==='transcript')};
}
export function evaluate(item:LearningItem,response:string){
 if(item.evaluation.kind==='open')return {outcome:'not_evaluated' as const,reason:'Producción guardada para autoevaluación. No se ha validado su calidad lingüística.'};
 const correct=item.evaluation.accepted.some(a=>normalize(a,item.evaluation.kind==='closed'?item.evaluation.normalization:'sentence')===normalize(response,item.evaluation.kind==='closed'?item.evaluation.normalization:'sentence'));
 const freeSentence=item.payload.kind==='text'&&!item.payload.tokens&&response.trim().split(/\s+/).length>5&&item.evaluation.accepted.some(a=>a.split(/\s+/).length>5);
 return {outcome:correct?'correct' as const:freeSentence?'needs_review' as const:'incorrect' as const,reason:correct?item.evaluation.reason:freeSentence?'Esta redacción no coincide con las variantes comprobables del caso. No puedo decidir si conserva todos sus datos: compara el contexto y el modelo; tu respuesta queda para revisión.':'Compara tu intento con la relación explicada. Si tu versión expresa otra lectura válida, conserva el borrador y usa la revisión guiada.'};
}
export function validateCommand(command:LearningCommand,unit:UnitSpec,history:LearningEvent[],now=new Date().toISOString()):LearningEvent {
 if(unit.status!=='available'||command.unitId!==unit.id||command.contentVersion!==unit.contentVersion)throw new Error('content_version');
 const previous=history.find(e=>e.eventId===command.eventId);if(previous){if(JSON.stringify(stripEvent(previous))!==JSON.stringify(command))throw new Error('event_conflict');return previous;}
 const starts=history.filter(e=>e.unitId===unit.id&&e.attemptId===command.attemptId&&e.kind==='start');
 if(command.kind!=='start'&&!starts.length&&!['preference','favorite'].includes(command.kind))throw new Error('attempt_missing');
 const item=findItem(unit,command.itemId);
 if(['answer','hint','transcript','model','draft','audio','experiment'].includes(command.kind)&&!item)throw new Error('item_missing');
 const event:LearningEvent={...command,recordedAt:now,origin:'learner_action',evaluatorVersion:1};
 if(command.kind==='step'){
  const done=new Set(history.filter(e=>e.unitId===unit.id&&e.attemptId===command.attemptId&&e.kind==='step').map(e=>e.stepId));
  const index=unit.steps.findIndex(s=>s.id===command.stepId);if(index<0||unit.steps.slice(0,index).some(s=>!done.has(s.id)))throw new Error('step_order');
  const step=unit.steps[index];
  if((step.kind==='prediction'||step.kind==='pattern-check')&&!step.optional&&!history.some(e=>e.unitId===unit.id&&e.attemptId===command.attemptId&&e.kind==='reflection'&&e.stepId===step.id&&e.response?.trim()))throw new Error('reflection_missing');
  if(step.kind==='activity'){
   const activity=unit.activities.find(a=>a.id===step.activityId)!;
   if(activity.items.some(q=>!history.some(e=>e.unitId===unit.id&&e.attemptId===command.attemptId&&e.itemId===q.id&&e.kind==='answer')))throw new Error('activity_unfinished');
  }
 }
 if(command.kind==='model'&&item?.evaluation.kind==='open'&&!history.some(e=>e.unitId===unit.id&&e.attemptId===command.attemptId&&e.itemId===item.id&&['draft','answer'].includes(e.kind)))throw new Error('draft_missing');
 if(item&&['answer','hint','transcript','model','experiment','audio'].includes(command.kind)){
  const activity=unit.activities.find(a=>a.items.some(q=>q.id===item.id));
  if(activity){const index=unit.steps.findIndex(s=>s.kind==='activity'&&s.activityId===activity.id);const done=new Set(history.filter(e=>e.unitId===unit.id&&e.attemptId===command.attemptId&&e.kind==='step').map(e=>e.stepId));if(unit.steps.slice(0,index).some(s=>!done.has(s.id)))throw new Error('lesson_gate');}
 }
 if(command.kind==='answer'&&item){
  if(!command.response?.trim())throw new Error('response_empty');
  let result:{outcome:LearningEvent['outcome'];reason:string}=evaluate(item,command.response);const support=supportFor(history,unit.id,item.id);
  if(item.evaluation.kind==='open'&&command.value==='skipped')result={outcome:'not_evaluated',reason:'Decidiste posponer esta producción. Puedes continuar y volver a escribirla; no se registra como producción autoevaluada.'};
  if(result.outcome==='correct'&&item.rationale){let rationale='';try{rationale=JSON.parse(command.value||'{}').rationale||'';}catch{}if(rationale!==item.rationale.accepted)result={outcome:'partial',reason:'La frase encaja. La explicación elegida no identifica todavía la relación que la sostiene. Compara las razones y revisa tu elección; conservamos el acierto formal de este intento.'};}
  const first=!history.some(e=>e.unitId===unit.id&&e.itemId===item.id&&e.kind==='answer');
  const audioPlayed=history.some(e=>e.unitId===unit.id&&e.attemptId===command.attemptId&&e.itemId===item.id&&e.kind==='audio');
  event.modality=item.payload.kind==='audio'?(audioPlayed?(support.transcriptShown?'audio_text':'audio_only'):'text_only'):'written';
  Object.assign(event,result,{support,origin:item.evaluation.kind==='closed'?'closed_evaluator':command.value==='skipped'?'learner_action':'self_review',independent:result.outcome==='correct'&&['independent','transfer','review'].includes(item.role)&&first&&!support.highestHint&&!support.solutionRevealed&&!support.itemModelSeen&&!support.transcriptShown&&(item.payload.kind!=='audio'||audioPlayed)});
 }
 return event;
}
export function stripEvent(e:LearningEvent):LearningCommand {const {recordedAt,outcome,independent,support,origin,reason,evaluatorVersion,...command}=e;void recordedAt;void outcome;void independent;void support;void origin;void reason;void evaluatorVersion;return command;}
export function project(events:LearningEvent[],units:UnitSpec[],now=Date.now()):LearningProjection {
 const ordered=[...new Map(events.map(e=>[e.eventId,e])).values()].sort((a,b)=>a.recordedAt.localeCompare(b.recordedAt)||a.eventId.localeCompare(b.eventId));
 const result:LearningProjection={events:ordered,units:{},favorites:[],preferences:{}};
 for(const e of ordered){if(e.kind==='favorite'){result.favorites=result.favorites.filter(id=>id!==e.unitId);if(e.value==='on')result.favorites.push(e.unitId);}if(e.kind==='preference'&&e.stepId&&e.value!==undefined)result.preferences[e.stepId]=e.value;}
 for(const unit of units){
  const all=ordered.filter(e=>e.unitId===unit.id);const start=all.filter(e=>e.kind==='start').at(-1);if(!start)continue;
  const current=all.filter(e=>e.attemptId===start.attemptId),steps=[...new Set(current.filter(e=>e.kind==='step').map(e=>e.stepId!))];
  const answers:UnitProgress['answers']={},drafts:UnitProgress['drafts']={};
  for(const e of current)if(e.itemId){if(e.kind==='answer')(answers[e.itemId]??=[]).push(e);if(e.kind==='draft')(drafts[e.itemId]??=[]).push(e);}
  const checkpoint=unit.activities.find(a=>a.slot==='S6');
  // Recompute first-ever response and support from raw history, including concurrent writes.
  const independent=all.filter(e=>e.contentVersion===unit.contentVersion&&e.kind==='answer'&&e.outcome==='correct'&&e.independent&&all.find(x=>x.kind==='answer'&&x.itemId===e.itemId)?.eventId===e.eventId);
  const checkpointIndependent=checkpoint?.items.filter(q=>independent.some(e=>e.itemId===q.id)).length||0;
  const transfer=checkpoint?.items.filter(q=>q.role==='transfer'&&independent.some(e=>e.itemId===q.id)).length||0;
  const recoveredSkills=[...new Set(unit.recovery.map(q=>q.errorFamilyId))].filter(family=>unit.recovery.filter(q=>q.errorFamilyId===family&&independent.some(e=>e.itemId===q.id)).length>=2);
  const cursor=unit.steps.findIndex(s=>!steps.includes(s.id));
  const lastIndependent=independent.at(-1)?.recordedAt;
  const reviewSuccesses=independent.filter(e=>unit.recovery.some(q=>q.id===e.itemId)).length;
  const days=[1,3,7,21][Math.min(3,Math.floor(reviewSuccesses/2))];
  const due=lastIndependent?new Date(Date.parse(lastIndependent)+days*86400000).toISOString():null;
  result.units[unit.id]={unitId:unit.id,attemptId:start.attemptId,cursor:cursor<0?unit.steps.length-1:cursor,steps,answers,drafts,events:current,updatedAt:current.at(-1)!.recordedAt,journeyCompleted:cursor<0,practiceCompleted:unit.activities.every(a=>a.items.every(q=>answers[q.id]?.length)),independent:independent.length,assisted:all.filter(e=>e.kind==='answer'&&e.outcome==='correct'&&!e.independent).length,transfer,checkpointIndependent,checkpointDone:!!checkpoint?.items.every(q=>answers[q.id]?.length),recommendAdvance:checkpointIndependent>=5&&transfer>=2,recoveredSkills,openProductions:all.filter(e=>e.kind==='answer'&&e.origin==='self_review').length,reviewDue:due&&Date.parse(due)<=now?due:null};
 }
 return result;
}
