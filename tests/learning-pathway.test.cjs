const test=require('node:test'),assert=require('node:assert/strict');
const {randomUUID}=require('node:crypto');
const {load}=require('../scripts/load-learning-modules.cjs');
const {loadAvailableUnits}=load('lib/stream/learning-registry.ts'),{curriculum}=load('lib/stream/curriculum.ts');
const {validateUnit}=load('lib/stream/content-validation.ts');
const {evaluate,normalize,validateCommand,project}=load('lib/stream/learning-evidence.ts');
const {learningCommandSchema}=load('lib/stream/learning-command.ts');
const {recommend}=load('lib/stream/pathway.ts');
const {learningLayer}=load('lib/stream/learning-strategies.ts');
const {routineSentence}=load('lib/stream/language-lab.ts');

test('language lab changes subject, verb and intention without duplicating third-person marking',()=>{
 assert.equal(routineSentence('she','work','question'),'Does she work here?');
 assert.equal(routineSentence('they','work','question'),'Do they work here?');
 assert.equal(routineSentence('he','play','negative'),"He doesn't play here.");
 assert.equal(routineSentence('it','open','statement'),'It opens at eight.');
 for(const subject of ['I','you','we','they','he','she','it'])for(const verb of ['work','live','play','open'])assert.ok(!/\b(?:works|lives|plays|opens)\b/.test(routineSentence(subject,verb,'question')));
});

test('all fifteen learning orientations have an explicit capsule entry',()=>{
 const {capsuleIndex}=load('lib/stream/capsule-index.ts'),{mindsets}=load('lib/stream/learning-mindsets.ts');
 for(const concept of mindsets)assert.ok(capsuleIndex.some(c=>c.conceptId===concept.id),concept.id);
});
test('editorial registry has 60 stable positions and all available payloads and references validate',async()=>{
 assert.equal(curriculum.length,60);assert.equal(new Set(curriculum.map(x=>x.id)).size,60);
 const units=await loadAvailableUnits();assert.equal(units.filter(u=>u.kind==='capsule').length,24);
 for(const u of units)assert.deepEqual(validateUnit(u),[],u.id);
 for(const e of curriculum){assert.ok(e.prerequisites.every(id=>curriculum.some(u=>u.id===id)));for(const p of e.prerequisites)assert.ok(curriculum.findIndex(u=>u.id===p)<curriculum.indexOf(e));}
});
test('every closed answer evaluates as authored and negation/morphology are not erased',async()=>{
 for(const u of await loadAvailableUnits())for(const q of [...u.activities.flatMap(a=>a.items),...u.recovery])if(q.evaluation.kind==='closed')for(const answer of q.evaluation.accepted)assert.equal(evaluate(q,answer).outcome,'correct',q.id);
 assert.notEqual(normalize('Does she works?'),normalize('Does she work?'));assert.notEqual(normalize('He does work'),normalize('He does not work'));
 assert.equal(normalize("He doesn't work."),normalize('He does not work'));
});
test('server command schema rejects user-selected identity/results and oversized text',()=>{
 const c={eventId:randomUUID(),attemptId:randomUUID(),unitId:'A1-06',contentVersion:1,kind:'answer',response:'Do'};
 assert.equal(learningCommandSchema.safeParse({...c,userId:randomUUID(),correct:true}).success,false);
 assert.equal(learningCommandSchema.safeParse({...c,response:'a'.repeat(6001)}).success,false);
});
test('journey gates, support, restart and independent checkpoint remain separate',async()=>{
 const u=(await loadAvailableUnits()).find(x=>x.id==='A1-06'),attemptId=randomUUID(),events=[];let tick=0;
 const put=c=>{const e=validateCommand({eventId:randomUUID(),attemptId,unitId:u.id,contentVersion:1,...c},u,events,new Date(1760000000000+tick++*1000).toISOString());events.push(e);return e;};
 put({kind:'start'});assert.throws(()=>put({kind:'answer',itemId:u.activities[5].items[0].id,response:'Do'}),/lesson_gate/);
 for(const step of u.steps){if((step.kind==='prediction'||step.kind==='pattern-check')&&!step.optional)put({kind:'reflection',stepId:step.id,response:step.options[0]});if(step.kind==='activity'){const a=u.activities.find(a=>a.id===step.activityId);for(const q of a.items){if(a.slot==='S6'&&q.id.endsWith('01'))put({kind:'hint',itemId:q.id});put({kind:'answer',itemId:q.id,response:q.evaluation.kind==='closed'?q.evaluation.accepted[0]:'My own text.'});}}put({kind:'step',stepId:step.id});}
 const p=project(events,[u],1760000000000).units[u.id];assert.equal(p.journeyCompleted,true);assert.equal(p.checkpointIndependent,5);assert.equal(p.transfer,2);assert.equal(p.recommendAdvance,true);
 const old=events.length;put({kind:'start',attemptId:randomUUID()});assert.ok(events.length>old);assert.equal(project(events,[u]).units[u.id].cursor,0);
 assert.equal(project(events,[u]).units[u.id].independent,p.independent);
});
test('5/6 with a failed transfer does not recommend advancement; explicit navigation prevails',async()=>{
 const u=(await loadAvailableUnits()).find(x=>x.id==='A1-06');const now=new Date().toISOString(),attemptId=randomUUID();
 const events=[{eventId:randomUUID(),attemptId,unitId:u.id,contentVersion:1,kind:'start',recordedAt:now,origin:'learner_action',evaluatorVersion:1},...u.activities[5].items.map((q,i)=>({eventId:randomUUID(),attemptId,unitId:u.id,contentVersion:1,kind:'answer',itemId:q.id,recordedAt:now,origin:'closed_evaluator',evaluatorVersion:1,outcome:i===5?'incorrect':'correct',independent:i!==5}))];
 const p=project(events,[u]);assert.equal(p.units[u.id].checkpointIndependent,5);assert.equal(p.units[u.id].transfer,1);assert.equal(p.units[u.id].recommendAdvance,false);assert.equal(recommend(p,'C1-03').unit.id,'C1-03');
});
test('every existing catalogue entry receives a meaningful strategy association',async()=>{const {content}=await import('../scripts/load-stream-modules.mjs');for(const e of content.catalogue){const layer=learningLayer(e);assert.ok(layer.objective.length>10);assert.match(layer.capsuleId,/^AA\d{2}$/);}});

test('checkpoint transfers are closed and do not repeat a complete practice answer',async()=>{
 for(const u of (await loadAvailableUnits()).filter(u=>u.kind==='english')){
  const prior=u.activities.slice(0,5).flatMap(a=>a.items).filter(q=>q.evaluation.kind==='closed').flatMap(q=>q.evaluation.accepted.map(normalize));
  for(const q of u.activities[5].items){assert.equal(q.evaluation.kind,'closed',q.id);if(q.role==='transfer')for(const a of q.evaluation.accepted)if(a.split(' ').length>3)assert.ok(!prior.includes(normalize(a)),q.id);}
  for(const family of new Set(u.activities.flatMap(a=>a.items).filter(q=>q.evaluation.kind==='closed').map(q=>q.errorFamilyId)))assert.ok(u.recovery.filter(q=>q.errorFamilyId===family).length>=2,u.id+': '+family);
 }
});
test('timeline keeps event time, window and perspective separate',async()=>{
 const u=(await loadAvailableUnits()).find(u=>u.id==='B1-01'),p=u.activities[0].items[0].payload;
 assert.equal(p.kind,'timeline');assert.equal(p.events.length,3);
 assert.equal(p.cases.find(c=>c.event==='08:50'&&c.frame==='past'&&c.perspective==='locate').sentence,'We restored the link at 8:50.');
 assert.equal(p.cases.find(c=>c.event==='08:50'&&c.frame==='now'&&c.perspective==='update').sentence,'We have restored the link.');
 assert.ok(!p.cases.some(c=>c.event==='11:00')); // It is 10:00: not an already-completed result.
});
test('token comparison preserves negation and separates form from punctuation',()=>{
 const {compareTokens}=load('lib/stream/token-comparison.ts');
 assert.ok(compareTokens('Does she work here?','Does she works here?').changes.some(c=>c.kind==='form'&&c.actual==='works'));
 assert.ok(compareTokens('He does not work.','He does work.').changes.some(c=>c.kind==='omission'&&c.expected==='not'));
 assert.equal(compareTokens('We arrived.','we arrived').punctuationOnly,true);
});
test('placement uses separate samples and reports only its bounded tasks',()=>{
 const {placementBank,assessPlacement}=load('lib/stream/placement.ts');
 for(const level of Object.keys(placementBank)){const bank=placementBank[level];assert.equal(bank.length,4);assert.equal(bank.filter(q=>q.task==='comprensión escrita').length,2);const answers=Object.fromEntries(bank.map(q=>[q.id,q.accepted[0]]));const result=assessPlacement(level,answers);assert.equal(result.count,4);assert.equal(result.continueSampling,true);answers[bank[0].id]='wrong';answers[bank[1].id]='wrong';assert.equal(assessPlacement(level,answers).continueSampling,false);}
});
test('legacy content IDs remain stable support links, never evidence migrations',async()=>{
 const {legacyUnitLinks}=load('lib/stream/legacy-learning-links.ts'),{content}=await import('../scripts/load-stream-modules.mjs');
 assert.equal(Object.keys(legacyUnitLinks).length,content.catalogue.length);for(const e of content.catalogue)assert.ok(curriculum.some(u=>u.id===legacyUnitLinks[e.id]),e.id);
});
test('all capsules have an original optional English conceptual explanation',()=>{
 const {capsuleIndex}=load('lib/stream/capsule-index.ts'),{capsuleEnglish}=load('lib/stream/capsule-language.ts');for(const c of capsuleIndex)assert.ok(capsuleEnglish[c.id]?.length>100,c.id);
});
test('closed choices reject distractors and open writing never receives an automatic correctness grade',async()=>{
 for(const u of await loadAvailableUnits())for(const q of u.activities.flatMap(a=>a.items)){
  if(q.evaluation.kind==='open'){assert.equal(evaluate(q,q.evaluation.model).outcome,'not_evaluated',q.id);continue;}
  if(q.payload.kind==='choice'&&!q.payload.multiple)for(const o of q.payload.options)if(!q.evaluation.accepted.includes(o.id))assert.equal(evaluate(q,o.id).outcome,'incorrect',q.id);
 }
});
test('local legacy namespaces isolate accounts and never adopt an unowned key',()=>{
 const {accountStorageKey}=load('lib/portal/account-storage.ts');const a=randomUUID(),b=randomUUID();assert.notEqual(accountStorageKey('grammar',a),accountStorageKey('grammar',b));assert.notEqual(accountStorageKey('grammar',a),'grammar');assert.throws(()=>accountStorageKey('grammar',''));
});
test('a revealed solution remains assisted after another submission',async()=>{
 const unit=(await loadAvailableUnits()).find(u=>u.id==='A1-06'),q=unit.recovery[0],attemptId=randomUUID(),history=[];
 const put=c=>{const e=validateCommand({unitId:unit.id,contentVersion:1,attemptId,eventId:randomUUID(),...c},unit,history);history.push(e);return e;};
 put({kind:'start'});for(let i=0;i<4;i++)put({kind:'hint',itemId:q.id});const answer=q.evaluation.accepted[0];assert.equal(put({kind:'answer',itemId:q.id,response:answer}).independent,false);assert.equal(put({kind:'answer',itemId:q.id,response:answer}).support.solutionRevealed,true);
});

test('a correct repair with an incompatible explanation remains partial',async()=>{
 const unit=(await loadAvailableUnits()).find(u=>u.id==='A1-06'),q=unit.activities[3].items[0],attemptId=randomUUID(),history=[];
 const put=c=>{const event=validateCommand({unitId:unit.id,contentVersion:1,attemptId,eventId:randomUUID(),...c},unit,history);history.push(event);return event;};
 put({kind:'start'});
 for(const step of unit.steps){if(step.kind==='activity'&&step.activityId===unit.activities[3].id)break;if((step.kind==='prediction'||step.kind==='pattern-check')&&!step.optional)put({kind:'reflection',stepId:step.id,response:'Compararé auxiliar y verbo.'});if(step.kind==='activity')for(const item of unit.activities.find(a=>a.id===step.activityId).items)put({kind:'answer',itemId:item.id,response:item.evaluation.accepted[0]});put({kind:'step',stepId:step.id});}
 assert.equal(put({kind:'answer',itemId:q.id,response:q.evaluation.accepted[0],value:JSON.stringify({rationale:'appearance'})}).outcome,'partial');
 const {interventionFor}=load('lib/stream/metacognition.ts');assert.equal(interventionFor(unit,q,history,attemptId).id,'M17');
 assert.equal(put({kind:'answer',itemId:q.id,response:q.evaluation.accepted[0],value:JSON.stringify({rationale:'relation'})}).outcome,'correct');
});

test('recovery keeps every authored case accessible and prioritises a checkpoint gap',async()=>{
 const unit=(await loadAvailableUnits()).find(u=>u.id==='C1-03'),checkpoint=unit.activities[5],target=checkpoint.items.at(-1),events=checkpoint.items.filter(q=>q.errorFamilyId!==target.errorFamilyId).map(q=>({unitId:unit.id,contentVersion:1,kind:'answer',itemId:q.id,independent:true}));
 const {recoveryItemsFor}=load('lib/stream/recovery.ts');const list=recoveryItemsFor(unit,{answers:{},recoveredSkills:[]},events);
 assert.equal(list.length,unit.recovery.length);assert.equal(list[0].errorFamilyId,target.errorFamilyId);assert.ok(list.some(q=>q.id===unit.recovery.at(-1).id));
});

test('all sixty units and twenty-four capsules can traverse their server-enforced steps',async()=>{
 for(const unit of await loadAvailableUnits()){
  const history=[],attemptId=randomUUID();let tick=0;
  const put=c=>{const event=validateCommand({unitId:unit.id,contentVersion:1,attemptId,eventId:randomUUID(),...c},unit,history,new Date(1760000000000+tick++*1000).toISOString());history.push(event);return event;};
  put({kind:'start'});
  for(const step of unit.steps){
   if((step.kind==='prediction'||step.kind==='pattern-check')&&!step.optional)put({kind:'reflection',stepId:step.id,response:'Compararé el contexto y las dos formas.'});
   if(step.kind==='activity')for(const q of unit.activities.find(a=>a.id===step.activityId).items){
    if(q.payload.kind==='audio')put({kind:'audio',itemId:q.id});
    const answer=put({kind:'answer',itemId:q.id,response:q.evaluation.kind==='closed'?q.evaluation.accepted[0]:q.evaluation.model,...(q.rationale?{value:JSON.stringify({rationale:q.rationale.accepted})}:{})});
    assert.equal(answer.outcome,q.evaluation.kind==='closed'?'correct':'not_evaluated',q.id);
   }
   put({kind:'step',stepId:step.id});
  }
  const state=project(history,[unit],1760000000000).units[unit.id];assert.equal(state.journeyCompleted,true,unit.id);assert.equal(state.practiceCompleted,true,unit.id);
  if(unit.kind==='english'){assert.equal(state.checkpointIndependent,6,unit.id);assert.equal(state.transfer,2,unit.id);}
 }
});
