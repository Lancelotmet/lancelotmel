import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import ts from 'typescript';
const code=ts.transpileModule(fs.readFileSync('lib/stream/content.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.ES2022,target:ts.ScriptTarget.ES2022}}).outputText;
const {episodes,skills,parseProgress,normalizeAnswer}=await import(`data:text/javascript;base64,${Buffer.from(code).toString('base64')}`);
const contentUrl=`data:text/javascript;base64,${Buffer.from(code).toString('base64')}`;
const practiceCode=ts.transpileModule(fs.readFileSync('lib/stream/practice.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.ES2022,target:ts.ScriptTarget.ES2022}}).outputText.replace("'./content'",JSON.stringify(contentUrl));
const {restartEpisode,nextUnsolved,dictationTarget,isDialogueOrderCorrect,chooseBrowserVoice}=await import(`data:text/javascript;base64,${Buffer.from(practiceCode).toString('base64')}`);
test('every catalogue entry has playable teaching, local art and three valid exercises',()=>{
 assert.equal(episodes.length,12);assert.equal(new Set(episodes.map(e=>e.id)).size,12);
 for(const skill of skills)assert.equal(episodes.filter(e=>e.skill===skill).length,2,skill);
 for(const e of episodes){assert.ok(fs.existsSync('public'+e.image));assert.equal(e.questions.length,3);assert.ok(e.rule.explanation.length>80);assert.ok(e.objective.length>20);for(const q of e.questions){assert.ok(q.hint&&q.why);if(q.kind==='order')assert.deepEqual(q.options.join(' ').split(' ').sort(),q.answer.split(' ').sort(),e.id+': phrase pieces must build the answer');else if(q.kind!=='write')assert.ok(q.options.includes(q.answer));assert.equal(normalizeAnswer('  '+q.answer.toUpperCase()+'  '),normalizeAnswer(q.answer));}}
});

test('restart clears incomplete and completed attempts, survives reload, and preserves other learning',()=>{
 for(const e of episodes)for(const solved of [[0],[0,1,2]]){
  const other=episodes.find(x=>x.id!==e.id).id;
  const before=parseProgress({favorites:[e.id,other],episodes:{[e.id]:{line:3,solved,updatedAt:'before'},[other]:{line:2,solved:[1],updatedAt:'keep'}}});
  const after=restartEpisode(before,e.id,'restart-time');
  assert.deepEqual(after.episodes[e.id],{line:0,solved:[],completed:false,updatedAt:'restart-time'});
  assert.deepEqual(after.favorites,before.favorites);assert.deepEqual(after.episodes[other],before.episodes[other]);assert.notDeepEqual(after.episodes[e.id],before.episodes[e.id]);
  assert.deepEqual(parseProgress(JSON.parse(JSON.stringify(after))),after);assert.equal(nextUnsolved(e,after.episodes[e.id].solved),0);
 }
});
test('recorded audio covers every promised character and timings map exactly to subtitles',()=>{
 const manifest=JSON.parse(fs.readFileSync('lib/stream/audio-manifest.json','utf8'));let recorded=0,browser=0;
 for(const e of episodes){const identities=new Map();for(const [i,l]of e.lines.entries()){
  const clip=manifest.clips[e.id+'-'+i];if(!clip){assert.ok(['Control','Estación'].includes(l.speaker));browser++;continue;}
  recorded++;assert.equal(clip.text,l.en);assert.equal(clip.speaker,l.speaker);assert.deepEqual(clip.words.map(w=>w.text),l.words.map(w=>w.text));assert.ok(fs.existsSync('public'+clip.src));
  for(const [j,w]of clip.words.entries()){assert.ok(w.start>=clip.from&&w.end<=clip.to&&w.end>w.start);if(j)assert.ok(w.start>=clip.words[j-1].end-.001);}
  identities.set(l.speaker,clip.voice);
 }assert.equal(new Set(identities.values()).size,identities.size,'Characters in the same scene must use distinct voices');}
 assert.equal(recorded,42);assert.equal(browser,6);
});
test('all activities support contextual dictation and nontrivial dialogue reconstruction',()=>{
 for(const e of episodes){for(let i=0;i<e.lines.length;i++){const target=dictationTarget(e,i);assert.ok(target>=0&&target<e.lines[i].words.length);assert.ok(normalizeAnswer(e.lines[i].words[target].text).length>3);}
  assert.equal(isDialogueOrderCorrect([0,1,2,3],e.lines.length),true);assert.equal(isDialogueOrderCorrect([0,1,3,2],e.lines.length),false);assert.equal(isDialogueOrderCorrect([0,1,2],e.lines.length),false);assert.equal(isDialogueOrderCorrect([0,1,1,3],e.lines.length),false);
 }
});
test('browser casting handles delayed voices and selects distinct stable English identities',()=>{
 assert.equal(chooseBrowserVoice([],'Control'),null);
 const voices=[{name:'Español',lang:'es-ES',voiceURI:'es'},...['Amy Natural','Brian Natural','Charles Natural'].map((name,i)=>({name,lang:'en-US',voiceURI:String(i)}))];
 const choices=['Vera','Nico','Control'].map(s=>chooseBrowserVoice(voices,s).voiceURI);assert.equal(new Set(choices).size,3);assert.equal(chooseBrowserVoice([...voices].reverse(),'Control').voiceURI,choices[2]);
});
test('every subtitle word has a contextual meaning; no empty translation fallbacks',()=>{
 for(const e of episodes)for(const l of e.lines){assert.equal(l.words.map(w=>w.text).join(' '),l.en);for(const w of l.words)assert.ok(w.meaning?.trim(),`${e.id}: ${w.text} in ${l.en}`);assert.ok(l.es&&l.speaker);}
});
test('saved state is bounded to published content and completion requires all challenges',()=>{
 const p=parseProgress({favorites:['first-signal','unknown','first-signal'],episodes:{'first-signal':{line:800,solved:[0,0,1,9,-1,'2'],completed:true},'identity-code':{line:-1,solved:[0,1,2],completed:false},unknown:{line:4,solved:[]}}});
 assert.deepEqual(p.favorites,['first-signal']);assert.equal(p.episodes['first-signal'].line,3);assert.deepEqual(p.episodes['first-signal'].solved,[0,1]);assert.equal(p.episodes['first-signal'].completed,false);assert.equal(p.episodes['identity-code'].completed,true);assert.equal(p.episodes['identity-code'].line,0);assert.equal(p.episodes.unknown,undefined);assert.deepEqual(parseProgress(null),{favorites:[],episodes:{}});
});
