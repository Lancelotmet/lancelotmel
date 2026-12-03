const {test}=require('node:test'),assert=require('node:assert/strict');
const bank=require('../public/demos/signal-run/questions.js'),{Engine,RULES,deck}=require('../public/demos/signal-run/engine.js');
function rng(seed){return()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};}
function toQuestion(e){for(let n=0;n<2000&&e.state!=='question';n++)e.update(1/60,0);assert.equal(e.state,'question');e.armQuestion(10000);}
function until(e,state){for(let n=0;n<2000&&e.state!==state;n++)e.update(1/120,0);assert.equal(e.state,state);}
test('32 valid, balanced adjective-only questions with complete metadata',()=>{
 assert.equal(bank.length,32);assert.equal(new Set(bank.map(q=>q.id)).size,32);assert.equal(bank.filter(q=>q.answer==='too').length,16);
 for(const q of bank){assert.equal(q.sentence.split('___').length,2);assert.equal(q.full,q.sentence.replace('___',q.answer));assert.ok(q.translation&&q.explanation);assert.ok(q.full.split(' ').length>=4&&q.full.split(' ').length<=8);if(q.answer==='too')assert.ok(q.sentence.includes('___ '+q.adjective));else assert.ok(q.sentence.includes(q.adjective+' ___'));}
});
test('every deck has six TOO, six ENOUGH and two negative ENOUGH without repeats',()=>{for(let seed=0;seed<200;seed++){const d=deck(bank,rng(seed));assert.equal(d.length,12);assert.equal(new Set(d.map(q=>q.id)).size,12);assert.equal(d.filter(q=>q.answer==='too').length,6);assert.equal(d.filter(q=>q.pattern==='not-enough').length,2);}});
test('exact 3000 ms clock, frozen world, single resolution at deadline',()=>{
 const e=new Engine(bank,rng(4));e.start();toQuestion(e);assert.equal(e.deadline-e.questionStart,3000);const s=e.snapshot();e.update(.1,12999.999);assert.equal(e.state,'question');assert.equal(e.remaining(12999.999),.0010000000002037268);
 for(const key of ['x','y','camera','worldTime'])assert.equal(e[key],s[key]);
 assert.equal(e.answer(e.question().answer,13000),true);assert.equal(e.state,'fail-run');assert.equal(e.timeouts,1);assert.equal(e.answer(e.question().answer,13000),false);e.update(.1,13000);assert.equal(e.records.length,1);
});
test('a correct answer at 2999.99 ms succeeds and double input is ignored',()=>{const e=new Engine(bank);e.start();toQuestion(e);assert.equal(e.answer(e.question().answer,12999.99),true);assert.equal(e.state,'jump');assert.equal(e.answer(e.question().answer,12999.995),false);assert.equal(e.records.length,1);});
test('timer does not run before card is armed and visibility pause preserves remaining time',()=>{
 const e=new Engine(bank);e.start();for(let n=0;n<1000&&e.state!=='question';n++)e.update(.05,0);e.update(.1,500000);assert.equal(e.state,'question');assert.equal(e.deadline,null);
 e.armQuestion(1000);e.pause(2143.25);assert.equal(e.state,'paused');assert.equal(e.pauseRemaining,1856.75);const s=e.snapshot();e.update(.1,500000);assert.deepEqual(e.snapshot(),s);e.resume();assert.equal(e.deadline,null);e.armQuestion(600000);assert.equal(e.deadline,601856.75);e.answer(e.question().answer,600100);assert.equal(e.result.elapsed,1243.25);
});
test('wrong and timeout each charge one life, explanation freezes, retry stays safe and reverses choices',()=>{
 const e=new Engine(bank);e.start();toQuestion(e);const order=[...e.options],id=e.question().id;e.answer(e.question().answer==='too'?'enough':'too',11000);until(e,'explanation');assert.equal(e.lives,2);assert.equal(e.wrong,1);const s=e.snapshot();for(let i=0;i<100;i++)e.update(.1,900000);assert.deepEqual(e.snapshot(),s);e.continue();assert.equal(e.question().id,id);assert.deepEqual(e.options,order.reverse());assert.equal(e.x,e.obstacle().x-RULES.triggerDistance);assert.equal(e.overlaps(e.obstacle()),false);e.armQuestion(20000);e.update(.1,23000);until(e,'explanation');assert.equal(e.lives,1);assert.equal(e.timeouts,1);e.continue();e.armQuestion(24000);e.update(.1,27000);until(e,'explanation');assert.equal(e.lives,0);e.continue();assert.equal(e.state,'gameover');
});
test('200 full runs: automatic jumps clear every obstacle across frame rates',()=>{
 for(let seed=0;seed<200;seed++){
  const e=new Engine(bank,rng(seed));e.start();let guard=0;const dt=[1/144,1/60,1/30,.1][seed%4];
  while(e.state!=='victory'&&guard++<20000){
   if(e.state==='question'){const o=e.obstacle();assert.ok(e.x+RULES.playerHalfWidth<o.x);e.armQuestion(1000);e.answer(e.question().answer,1100);}
   const oldState=e.state,oldIndex=e.index;e.update(dt,0);
   if(e.state==='jump')assert.equal(e.overlaps(e.obstacle()),false,'jump must never intersect geometry');
   if(e.index!==oldIndex){assert.equal(oldState,'jump');assert.equal(e.y,RULES.ground);}
  }
  assert.equal(e.state,'victory');assert.equal(e.score,12);assert.equal(e.first,12);assert.equal(e.lives,3);assert.equal(e.records.length,12);
 }
});
test('restart clears all active state and retry success does not award first-attempt credit',()=>{
 const e=new Engine(bank);e.start();toQuestion(e);e.answer(e.question().answer==='too'?'enough':'too',11000);until(e,'explanation');e.continue();e.armQuestion(20000);e.answer(e.question().answer,20100);until(e,'running');assert.equal(e.score,1);assert.equal(e.first,0);e.start();assert.equal(e.score,0);assert.equal(e.first,0);assert.equal(e.lives,3);assert.equal(e.records.length,0);assert.equal(e.presentation,0);assert.equal(e.deadline,null);assert.deepEqual(e.attempts,Array(12).fill(0));
});
