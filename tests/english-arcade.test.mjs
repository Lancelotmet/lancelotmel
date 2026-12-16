import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {arcade,content,practice} from '../scripts/load-stream-modules.mjs';
const {arcadeMissions:allMissions,engines,attemptMission,shuffledIndices}=arcade;
const {catalogue,episodes,parseProgress}=content;
const missions=allMissions.filter(m=>m.id.startsWith("arcade-"));
test('42 distinct missions cover seven mechanics and all levels, with 204 authored tasks',()=>{
 assert.equal(missions.length,42);assert.equal(catalogue.length,110);assert.equal(new Set(catalogue.map(m=>m.id)).size,110);assert.equal(new Set(missions.map(m=>m.title)).size,42);
 assert.equal(missions.reduce((n,m)=>n+m.tasks.length,0),204);
 for(const engine of Object.keys(engines))for(const level of ['A1','A2','B1'])assert.equal(missions.filter(m=>m.engine===engine&&m.level===level).length,2);
 for(const m of missions){assert.ok(fs.existsSync('public'+m.image));assert.ok(m.context.length>35);assert.ok(m.objective.length>30);assert.ok(engines[m.engine].instruction.length>70);for(const t of m.tasks){assert.ok(t.why.length>20);assert.ok(t.hint.length>20);assert.ok(t.answer);if(t.options){assert.equal(new Set(t.options).size,t.options.length);assert.ok(t.options.includes(t.answer));}if(m.engine==='order')assert.equal(t.tokens.join(' '),t.answer);if(m.engine==='repair'){assert.ok(t.errorIndex>=0&&t.errorIndex<t.tokens.length);assert.notEqual(t.tokens[t.errorIndex],t.answer);}if(m.engine==='evidence')assert.ok(t.source[Number(t.answer)]);}}
});
test('all 42 missions reject wrong attempts, finish only after every task, and remain idempotent',()=>{
 for(const m of missions){let solved=[];for(const [index,t]of m.tasks.entries()){
  const wrong=attemptMission(m,solved,index,'definitely wrong',t.errorIndex);assert.equal(wrong.correct,false);assert.deepEqual(wrong.solved,solved);assert.equal(wrong.completed,false);
  if(m.engine==='repair'){const half=attemptMission(m,solved,index,t.answer,(t.errorIndex+1)%t.tokens.length);assert.equal(half.correct,false);assert.deepEqual(half.solved,solved);}
  const right=attemptMission(m,solved,index,t.answer,t.errorIndex);assert.equal(right.correct,true);assert.equal(right.completed,index===m.tasks.length-1);solved=right.solved;
  assert.deepEqual(attemptMission(m,solved,index,t.answer,t.errorIndex).solved,solved);
 }assert.equal(solved.length,m.tasks.length);assert.equal(attemptMission(m,solved,999,'x').correct,false);}
});
test('new mission progress survives reload and resetting preserves old lessons and favorites',()=>{
 for(const m of missions){for(const solved of [[0],m.tasks.map((_,i)=>i)]){const input={favorites:[m.id,'first-signal'],episodes:{[m.id]:{line:m.tasks.length-1,solved,updatedAt:'now'},'first-signal':{line:2,solved:[0],updatedAt:'before'}}};const before=parseProgress(input);assert.equal(before.episodes[m.id].completed,solved.length===m.tasks.length);const after=practice.restartEpisode(before,m.id,'restart');assert.deepEqual(after.episodes[m.id],{line:0,solved:[],completed:false,updatedAt:'restart'});assert.deepEqual(after.episodes['first-signal'],before.episodes['first-signal']);assert.deepEqual(after.favorites,input.favorites);assert.deepEqual(parseProgress(JSON.parse(JSON.stringify(after))),after);}
 const bad=parseProgress({episodes:{[m.id]:{line:9999,solved:[-1,0,0,999,'1'],completed:true}}});assert.equal(bad.episodes[m.id].line,m.tasks.length-1);assert.deepEqual(bad.episodes[m.id].solved,[0]);assert.equal(bad.episodes[m.id].completed,false);}
});
test('listening missions reference real lines and use the existing natural voices when available',()=>{
 const manifest=JSON.parse(fs.readFileSync('lib/stream/audio-manifest.json','utf8'));let natural=0,browser=0;
 for(const m of missions.filter(m=>m.engine==='listening'))for(const t of m.tasks){const [id,index]=t.audio;const line=episodes.find(e=>e.id===id)?.lines[index];assert.ok(line);const clip=manifest.clips[id+'-'+index];if(clip){assert.equal(clip.text,line.en);natural++;}else{assert.ok(['Control','Estación'].includes(line.speaker));browser++;}}
 assert.equal(natural,21);assert.equal(browser,3);
});
test('pair meanings are unambiguous within a board and shuffles retain every tile',()=>{
 for(const m of missions){if(m.engine==='pairs'){assert.equal(new Set(m.tasks.map(t=>t.prompt)).size,m.tasks.length);assert.equal(new Set(m.tasks.map(t=>t.answer)).size,m.tasks.length);}for(let seed=0;seed<15;seed++){const n=m.tasks.length,shuffle=shuffledIndices(n,seed);assert.deepEqual([...shuffle].sort((a,b)=>a-b),Array.from({length:n},(_,i)=>i));assert.notDeepEqual(shuffle,Array.from({length:n},(_,i)=>i));}}
});
test('every repair produces the intended grammatical sentence with one replacement',()=>{
 const corrected=missions.filter(m=>m.engine==='repair').flatMap(m=>m.tasks.map(t=>t.tokens.map((w,i)=>i===t.errorIndex?t.answer:w).join(' ')));
 assert.deepEqual(corrected,[
 'I am ready.','They are outside.','She is our teacher.','We are at home.',
 'It is an umbrella.','These are my books.','She has a car.','That is my bicycle.',
 'Did you see the light?','We went to the station.','She did not call me.','They were at the port.',
 'There are many boxes.','We need some water.','This bag is heavier than mine.','She is the tallest student in her class.',
 'If it rains, we will wait.','You must show your pass.','She can speak English.','When he arrives, call me.',
 'She has finished the task.','We have known him for years.','I have lived here for two years.','He has worked here since Monday.'
 ]);
});
