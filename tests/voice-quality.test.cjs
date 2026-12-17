const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const {load}=require('../scripts/load-learning-modules.cjs');
const {chooseBrowserVoice,voicesForLanguage,speechChunks,spokenText}=load('lib/stream/voice-selection.ts');
const {findRecordedClip}=load('lib/stream/recorded-voice.ts');
const {lessonNarration}=load('lib/stream/lesson-narration.ts');
const voices=[{name:'Microsoft David Desktop',lang:'en-US',voiceURI:'david'},{name:'Google US English',lang:'en-US',voiceURI:'google'},{name:'Microsoft Jenny Online (Natural)',lang:'en-US',voiceURI:'jenny'},{name:'Microsoft Elena Online (Natural)',lang:'es-CO',voiceURI:'elena'}];
test('every character gets the highest quality available; explicit language preference wins',()=>{
 for(const speaker of ['Vera','Nico','Control','Estación','La nota','Informe','LANCELOT'])assert.equal(chooseBrowserVoice(voices,speaker).voiceURI,'jenny');
 assert.equal(chooseBrowserVoice(voices,'Nico','es-CO').voiceURI,'elena');
 assert.equal(chooseBrowserVoice(voices,'Nico','en','google').voiceURI,'google');
 assert.equal(chooseBrowserVoice(voices,'Nico','en','elena').voiceURI,'jenny');
 assert.equal(chooseBrowserVoice([],'Nico'),null);assert.equal(chooseBrowserVoice(voices,'Nico','fr'),null);
 assert.deepEqual(voicesForLanguage(voices,'en').map(v=>v.voiceURI),['jenny','google','david']);
});
test('speech segmentation preserves decimal numbers, words, contractions and sentence punctuation',()=>{
 for(const text of ["It cost 9.20 pounds. We didn't buy two.","Does she work here? She doesn't work on Sundays.",'The report is available, but the cause remains uncertain. '.repeat(14).trim()])assert.equal(speechChunks(text).join(' '),text);
 assert.equal(spokenText('She works here. / Does she work here?'),'She works here. Does she work here?');
 assert.equal(spokenText('Yes / No'),'Yes. No');
});
test('reuse only real exact words, preserve timestamps and never substitute a different answer',()=>{
 const clips=Object.values(JSON.parse(fs.readFileSync('lib/stream/audio-manifest.json','utf8')).clips);
 for(const clip of clips){assert.equal(findRecordedClip(clips,clip.text)?.text,clip.text);assert.ok(fs.existsSync('public'+clip.src));
  const text=clip.words.slice(0,2).map(w=>w.text).join(' '),match=findRecordedClip([clip],text);assert.ok(match);assert.ok(match.from>=clip.from&&match.to<=clip.to);assert.equal(match.words.length,2);}
 assert.equal(findRecordedClip(clips,'Does the purple rocket serve pancakes?'),undefined);
 assert.equal(findRecordedClip(clips,'work'),undefined);
});
test('all 60 English units have explicit Spanish narration, distinct from English playback',()=>{
 const {curriculum}=load('lib/stream/curriculum.ts');const scripts=curriculum.map(u=>lessonNarration(u.id));assert.equal(scripts.length,60);assert.equal(new Set(scripts).size,60);
 for(const script of scripts){assert.ok(script?.length>100);assert.ok(!/[→+]|\b(?:does|have|would|should|perfect|simple)\b/i.test(script));}
 assert.equal(lessonNarration('unknown'),undefined);
 for(let i=1;i<=24;i++)assert.ok(lessonNarration('AA'+String(i).padStart(2,'0'))?.length>100);
});
