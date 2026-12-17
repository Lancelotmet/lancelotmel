const test=require('node:test'),assert=require('node:assert/strict');
const {load}=require('../scripts/load-learning-modules.cjs');
const {englishFocus,englishFocusIds,compareRehearsal}=load('lib/stream/english-focus.ts');
const registry=load('lib/stream/learning-registry.ts');
const {validateCommand,project}=load('lib/stream/learning-evidence.ts');
test('All 60 English units begin with an authored language rehearsal and keep their assessment bank',async()=>{
 const units=(await registry.loadAvailableUnits()).filter(u=>u.kind==='english');
 assert.deepEqual(new Set(units.map(u=>u.id)),new Set(englishFocusIds));
 for(const u of units){const f=u.languageFocus;assert.ok(f?.target&&f.task&&f.translation&&f.reason,u.id);assert.ok(f.accepted.length);assert.equal(u.activities.length,6);assert.equal(u.activities.reduce((n,a)=>n+a.items.length,0),26);assert.equal(u.steps.find(s=>s.id==='activate').text,f.task);assert.deepEqual(u.steps.find(s=>s.id==='activate').options,[]);assert.ok(!u.steps.find(s=>s.id==='goal').text.includes('Aprender a aprender:'));assert.equal(u.steps.find(s=>s.id==='pattern').optional,true);assert.equal(u.steps.find(s=>s.id==='reflect').optional,true);assert.ok(u.steps.find(s=>s.id==='predict').options.every(o=>!o.startsWith('Cambiará la')));}
 assert.equal(new Set(units.map(u=>u.languageFocus.task)).size,60);
});
test('Rehearsal accepts declared variants, retains target morphology and makes no global judgement',()=>{
 for(const id of englishFocusIds)for(const answer of englishFocus(id).accepted)assert.equal(compareRehearsal(englishFocus(id),'  '+answer.toUpperCase().replace(/'/g,'’')+'  '),'matched',id);
 assert.equal(compareRehearsal(englishFocus('A1-06'),'Does Paula reads at home?'),'compare');
 assert.equal(compareRehearsal(englishFocus('B1-01'),'We have replaced the cable yesterday at ten.'),'compare');
 assert.equal(compareRehearsal(englishFocus('C1-03'),'The filter definitely caused the reduction.'),'compare');
 assert.equal(compareRehearsal(englishFocus('A1-06'),'Does Paula usually read at home?'),'compare');
});
test('A language rehearsal is saved as practice without independent evidence or gate bypass',async()=>{
 const unit=await registry.loadUnit('A1-06'),events=[];let i=0;
 const put=(kind,extra={})=>{const event=validateCommand({eventId:'e'+i++,unitId:unit.id,attemptId:'practice',contentVersion:unit.contentVersion,kind,...extra},unit,events,new Date(1700000000000+i).toISOString());events.push(event);return event;};
 put('start');put('step',{stepId:'situation'});put('step',{stepId:'goal'});
 const response=unit.languageFocus.accepted[0];put('reflection',{stepId:'activate',response});put('step',{stepId:'activate'});
 const progress=project(events,[unit]).units[unit.id];assert.equal(progress.cursor,3);assert.equal(progress.independent,0);assert.equal(progress.checkpointIndependent,0);assert.equal(progress.practiceCompleted,false);assert.equal(events.find(e=>e.stepId==='activate'&&e.kind==='reflection').response,response);
 assert.throws(()=>put('answer',{itemId:unit.activities[0].items[0].id,response:'Does she work here?'}),/lesson_gate/);
});
test('Study capsules remain separate from the English language rehearsal',async()=>{
 const capsules=(await registry.loadAvailableUnits()).filter(u=>u.kind==='capsule');assert.equal(capsules.length,24);for(const c of capsules)assert.equal(c.languageFocus,undefined);
});
