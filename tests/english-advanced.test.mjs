import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import ts from 'typescript';
import {arcade,content,practice,lessons} from '../scripts/load-stream-modules.mjs';
const collectionCode=ts.transpileModule(fs.readFileSync('lib/stream/collections.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.ES2022}}).outputText;
const {entrySkill,matchesSkill,nextInCollection}=await import('data:text/javascript;base64,'+Buffer.from(collectionCode).toString('base64'));
const advanced=arcade.arcadeMissions.filter(m=>m.id.startsWith('studio-'));

test('56 authored B2/C1 experiences add 256 tasks and 56 guided writing briefs',()=>{
 assert.equal(advanced.length,56);assert.equal(content.catalogue.length,110);
 assert.equal(advanced.reduce((n,m)=>n+m.tasks.length,0),256);
 assert.equal(content.catalogue.reduce((n,m)=>n+arcade.taskCount(m),0),496);
 assert.equal(new Set(content.catalogue.map(m=>m.id)).size,110);
 assert.equal(new Set(advanced.map(m=>m.title)).size,56);
 for(const level of ['B2','C1'])for(const engine of Object.keys(arcade.engines))assert.equal(advanced.filter(m=>m.level===level&&m.engine===engine).length,4);
 for(const m of advanced){
  assert.ok(fs.existsSync('public'+m.image));assert.ok(m.transfer.prompt.length>65,m.id);assert.ok(m.transfer.model.length>35,m.id);assert.equal(m.transfer.checklist.length,3);
  assert.strictEqual(lessons.lessonFor(m,content.episodes),m.lesson);
  for(const t of m.tasks){assert.ok(t.why.length>30,m.id);assert.ok(t.hint.length>30);if(t.options){assert.ok(t.options.includes(t.answer));assert.equal(new Set(t.options.map(content.normalizeAnswer)).size,t.options.length,m.id);}if(t.tokens&&m.engine==='order')assert.equal(t.tokens.join(' '),t.answer);}
 }
});
test('All new tasks reject distractors, require the selected repair location, and complete exactly once',()=>{
 for(const m of advanced){let solved=[];for(const [i,t] of m.tasks.entries()){
  for(const wrong of t.options?.filter(o=>o!==t.answer)||['unrelated answer'])assert.equal(arcade.attemptMission(m,solved,i,wrong,t.errorIndex).correct,false,m.id);
  if(m.engine==='repair'){assert.ok(t.errorIndex>=0&&t.errorIndex<t.tokens.length,m.id);assert.notEqual(t.tokens[t.errorIndex],t.answer);assert.equal(arcade.attemptMission(m,solved,i,t.answer,-1).correct,false);}
  const result=arcade.attemptMission(m,solved,i,t.answer,t.errorIndex);assert.equal(result.correct,true,m.id);assert.equal(result.completed,i===m.tasks.length-1);solved=result.solved;
  assert.deepEqual(arcade.attemptMission(m,solved,i,t.answer,t.errorIndex).solved,solved);
 }assert.equal(solved.length,m.tasks.length);}
});
test('Advanced reading uses extended documents; listening has two translated speakers for every exchange',()=>{
 const reading=advanced.filter(m=>m.engine==='evidence'),listening=advanced.filter(m=>m.engine==='listening');
 assert.equal(reading.length,8);assert.equal(listening.length,8);
 const scripts=new Set();
 for(const m of reading){const source=m.tasks[0].source;assert.equal(source.length,4);assert.ok(source.join(' ').split(/\s+/).length>=(m.level==='C1'?230:140),m.id);for(const t of m.tasks){assert.deepEqual(t.source,source);assert.ok(source[Number(t.answer)]);}}
 for(const m of listening)for(const t of m.tasks){assert.equal(t.spoken.length,2);assert.equal(new Set(t.spoken.map(l=>l.speaker)).size,2);for(const l of t.spoken){assert.ok(l.en.split(/\s+/).length>=8,m.id);assert.ok(l.es.length>30);scripts.add(l.en);}assert.equal(t.audio,undefined);}
 assert.equal(scripts.size,64);
});
test('Formal subjunctive repair changes the subordinate verb and leaves the main verb intact',()=>{
 const mission=advanced.find(m=>m.id==='studio-c1-repair-2');
 assert.deepEqual(mission.tasks.map(t=>t.tokens.map((word,i)=>i===t.errorIndex?t.answer:word).join(' ')),[
  'We recommend that she submit a revised draft.',
  'It remains vital that the source be protected.',
  'They insisted that he be present at the next hearing.',
  'The panel requested that the files be retained.'
 ]);
});
test('Writing drafts persist with a length bound, do not grant scores, and reset only the chosen mission',()=>{
 for(const m of advanced){const other=advanced.find(e=>e.id!==m.id),input={favorites:[m.id,other.id],episodes:{[m.id]:{line:2,solved:[0],completed:true,lessonStep:4,draft:'My position is nuanced. '.repeat(200),updatedAt:'now'},[other.id]:{line:0,solved:[],draft:'Keep my writing.',lessonStep:1,updatedAt:'before'}}};
  const p=content.parseProgress(input);assert.equal(p.episodes[m.id].draft.length,3000);assert.equal(p.episodes[m.id].completed,false);assert.deepEqual(p.episodes[m.id].solved,[0]);assert.deepEqual(content.parseProgress(JSON.parse(JSON.stringify(p))),p);
  const reset=practice.restartEpisode(p,m.id);assert.equal(reset.episodes[m.id].draft,undefined);assert.equal(reset.episodes[m.id].lessonStep,undefined);assert.deepEqual(reset.episodes[m.id].solved,[]);assert.deepEqual(reset.episodes[other.id],p.episodes[other.id]);assert.deepEqual(reset.favorites,p.favorites);
 }
 assert.equal(content.parseProgress({episodes:{'first-signal':{draft:'Not a writing activity'}}}).episodes['first-signal'].draft,undefined);
 assert.equal(content.parseProgress({episodes:{[advanced[0].id]:{draft:{unexpected:true}}}}).episodes[advanced[0].id].draft,undefined);
});
test('Skill filters expose all advanced content and next mission follows the same level and mechanic',()=>{
 const expected={pairs:'Vocabulary',order:'Grammar',repair:'Grammar',sort:'Grammar',dialogue:'Conversation',evidence:'Reading',listening:'Listening'};
 for(const m of advanced){assert.equal(entrySkill(m),expected[m.engine]);assert.ok(matchesSkill(m,expected[m.engine]));assert.ok(matchesSkill(m,'Game'));assert.ok(matchesSkill(m,''));assert.equal(matchesSkill(m,'not-a-skill'),false);const next=nextInCollection(m,content.catalogue);assert.equal(next.level,m.level);assert.equal(next.engine,m.engine);assert.notEqual(next.id,m.id);}
 for(const e of content.episodes)assert.equal(entrySkill(e),e.skill);
});
