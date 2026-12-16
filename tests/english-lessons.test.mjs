import test from 'node:test';
import assert from 'node:assert/strict';
import {content,lessons,practice} from '../scripts/load-stream-modules.mjs';

test('Every catalogue experience teaches meaning, structure, bilingual examples and recap before practice',()=>{
 assert.equal(content.catalogue.length,110);
 for(const entry of content.catalogue){
  const lesson=lessons.lessonFor(entry,content.episodes);
  assert.ok(lesson.intro.length>55,entry.id+' explanation');
  assert.ok(lesson.structure.length>20,entry.id+' structure');
  assert.ok(lesson.examples.length>=2,entry.id+' worked examples');
  for(const example of lesson.examples){assert.ok(example.en.trim().split(/\s+/).length>=2,entry.id);assert.ok(example.es.trim().length>5,entry.id);assert.ok(example.note.length>25,entry.id);}
  assert.ok(lesson.tips.length>=2);
  if(entry.engine==='pairs')assert.deepEqual(lesson.words,entry.tasks.map(t=>({en:t.prompt,es:t.answer})));
  if(entry.engine==='listening'&&entry.tasks[0].audio)assert.ok(lesson.examples.every(e=>e.episode&&Number.isInteger(e.line)));
 }
});
test('Chapters must be covered in order; reviewing does not skip ahead or remove progress',()=>{
 assert.equal(lessons.lessonReady(undefined),false);
 assert.equal(lessons.lessonReady(3),false);
 let covered=0;
 assert.equal(lessons.nextLessonStep(covered,3),0);
 for(let chapter=0;chapter<4;chapter++){
  assert.equal(lessons.lessonReady(covered),false);
  covered=lessons.nextLessonStep(covered,chapter);
  if(chapter>0)assert.equal(lessons.nextLessonStep(covered,0),covered);
 }
 assert.equal(covered,4);assert.equal(lessons.lessonReady(covered),true);
 assert.equal(lessons.nextLessonStep(covered,3),4);
});
test('Lesson progress survives normalization, and restart resets both lesson and assessment without touching other entries',()=>{
 for(const entry of content.catalogue){
  const progress={favorites:[entry.id],episodes:{[entry.id]:{line:0,solved:[0],completed:false,lessonStep:3,updatedAt:'now'},keep:{line:0,solved:[],lessonStep:2,completed:false,updatedAt:'keep'}}};
  assert.equal(content.parseProgress(progress).episodes[entry.id].lessonStep,3);
  const reset=practice.restartEpisode(progress,entry.id);
  assert.equal(lessons.lessonReady(reset.episodes[entry.id].lessonStep),false);
  assert.deepEqual(reset.episodes[entry.id].solved,[]);
  assert.deepEqual(reset.episodes.keep,progress.episodes.keep);
  assert.deepEqual(reset.favorites,progress.favorites);
  assert.equal(progress.episodes[entry.id].lessonStep,3);
 }
 for(const invalid of [-1,5,999,3.5,'4',null])assert.equal(content.parseProgress({episodes:{'first-signal':{lessonStep:invalid}}}).episodes['first-signal'].lessonStep,undefined);
 // Existing scores are preserved, but do not silently mark a new lesson as viewed.
 const old=content.parseProgress({episodes:{'first-signal':{solved:[0,1,2],completed:true}}});
 assert.equal(old.episodes['first-signal'].completed,true);
 assert.equal(lessons.lessonReady(old.episodes['first-signal'].lessonStep),false);
});
