const test=require('node:test'),assert=require('node:assert/strict');
const {load}=require('../scripts/load-learning-modules.cjs');
const {teachingGuide,teachingGuideIds}=load('lib/stream/teaching-guides.ts');
const {readableResponse,readableHint,wordChanges,interactionInstruction}=load('lib/stream/material-presentation.ts');
const registry=load('lib/stream/learning-registry.ts');
test('Every English unit has its own coherent three-decision guide and bilingual vocabulary',async()=>{
 const units=(await registry.loadAvailableUnits()).filter(u=>u.kind==='english');assert.equal(units.length,60);assert.deepEqual(new Set(teachingGuideIds),new Set(units.map(u=>u.id)));
 for(const u of units){const g=teachingGuide(u.id);assert.equal(g.route.length,3);assert.equal(g.notes.length,3);assert.equal(new Set(g.route).size,3);assert.ok(g.notes.every(n=>n.length>25));assert.ok(g.glossary.every(([en,es])=>en&&es));}
 assert.equal(new Set(units.map(u=>teachingGuide(u.id).question)).size,60);
});
test('Choice and multiple evidence hints show meaning instead of storage keys',async()=>{
 for(const unit of await registry.loadAvailableUnits())for(const q of [...unit.activities.flatMap(a=>a.items),...unit.recovery]){
  const p=q.payload,options=p.kind==='choice'?p.options:p.kind==='evidence'?p.fragments:p.kind==='audio'?p.options:undefined;
  if(options&&q.evaluation.kind==='closed')for(const accepted of q.evaluation.accepted){const shown=readableResponse(p,accepted);assert.ok(accepted.split('|').every(id=>shown.includes(options.find(o=>o.id===id).label)),q.id);assert.ok(readableHint(q,3).includes(readableResponse(p,q.evaluation.accepted[0])),q.id);assert.ok(!readableHint(q,2).startsWith('Compara tu respuesta con esta estructura: '+accepted));}
 }
});
test('Simulation and map display human-readable decisions without changing evaluator values',async()=>{
 const units=await registry.loadAvailableUnits();let count=0;
 for(const unit of units)for(const q of unit.activities.flatMap(a=>a.items))if(['scenario','map'].includes(q.payload.kind)&&q.evaluation.kind==='closed'){
  const raw=q.evaluation.accepted[0],shown=readableResponse(q.payload,raw);assert.notEqual(shown,raw,q.id);assert.ok(!shown.includes('clarify>confirm'));assert.equal(q.evaluation.accepted[0],raw);count++;
 }assert.ok(count>20);
});
test('Word comparison preserves duplicate words and marks grammatical changes',()=>{
 const change=wordChanges('She works here.','Does she work here?');assert.deepEqual(change.after.filter(x=>x.changed).map(x=>x.word),['Does','work']);assert.deepEqual(change.before.filter(x=>x.changed).map(x=>x.word),['works']);
 assert.equal(wordChanges('had had','had').before.filter(x=>x.changed).length,1);
});
test('Instructions distinguish multi-selection, dictation and open writing',async()=>{
 const units=await registry.loadAvailableUnits(),items=units.flatMap(u=>u.activities.flatMap(a=>a.items));
 const evidence=items.find(q=>q.payload.kind==='evidence'&&q.payload.multiple),audio=items.find(q=>q.payload.kind==='audio'&&!q.payload.options),open=items.find(q=>q.evaluation.kind==='open');
 assert.match(interactionInstruction(evidence),/juntos/);assert.match(interactionInstruction(audio),/escribe/);assert.match(interactionInstruction(open),/borrador/);
});
