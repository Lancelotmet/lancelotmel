import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import ts from 'typescript';
const code=ts.transpileModule(fs.readFileSync('lib/stream/content.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.ES2022,target:ts.ScriptTarget.ES2022}}).outputText;
const {episodes,skills,parseProgress,normalizeAnswer}=await import(`data:text/javascript;base64,${Buffer.from(code).toString('base64')}`);
test('every catalogue entry has playable teaching, local art and three valid exercises',()=>{
 assert.equal(episodes.length,12);assert.equal(new Set(episodes.map(e=>e.id)).size,12);
 for(const skill of skills)assert.equal(episodes.filter(e=>e.skill===skill).length,2,skill);
 for(const e of episodes){assert.ok(fs.existsSync('public'+e.image));assert.equal(e.questions.length,3);assert.ok(e.rule.explanation.length>80);assert.ok(e.objective.length>20);for(const q of e.questions){assert.ok(q.hint&&q.why);if(q.kind==='order')assert.deepEqual(q.options.join(' ').split(' ').sort(),q.answer.split(' ').sort(),e.id+': phrase pieces must build the answer');else if(q.kind!=='write')assert.ok(q.options.includes(q.answer));assert.equal(normalizeAnswer('  '+q.answer.toUpperCase()+'  '),normalizeAnswer(q.answer));}}
});
test('every subtitle word has a contextual meaning; no empty translation fallbacks',()=>{
 for(const e of episodes)for(const l of e.lines){assert.equal(l.words.map(w=>w.text).join(' '),l.en);for(const w of l.words)assert.ok(w.meaning?.trim(),`${e.id}: ${w.text} in ${l.en}`);assert.ok(l.es&&l.speaker);}
});
test('saved state is bounded to published content and completion requires all challenges',()=>{
 const p=parseProgress({favorites:['first-signal','unknown','first-signal'],episodes:{'first-signal':{line:800,solved:[0,0,1,9,-1,'2'],completed:true},'identity-code':{line:-1,solved:[0,1,2],completed:false},unknown:{line:4,solved:[]}}});
 assert.deepEqual(p.favorites,['first-signal']);assert.equal(p.episodes['first-signal'].line,3);assert.deepEqual(p.episodes['first-signal'].solved,[0,1]);assert.equal(p.episodes['first-signal'].completed,false);assert.equal(p.episodes['identity-code'].completed,true);assert.equal(p.episodes['identity-code'].line,0);assert.equal(p.episodes.unknown,undefined);assert.deepEqual(parseProgress(null),{favorites:[],episodes:{}});
});
