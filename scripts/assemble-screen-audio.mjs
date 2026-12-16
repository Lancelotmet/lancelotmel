// Package accepted HeyGen takes and their actual word timings. Never synthesizes.
import fs from 'node:fs';
import assert from 'node:assert/strict';
const plan=JSON.parse(fs.readFileSync('tmp/screen-audio/plan.json','utf8'));
const manifest={version:1,voices:{},clips:{}};
const clean=s=>s.toLowerCase().replace(/[^a-z0-9']/g,'');
fs.mkdirSync('public/stream/audio',{recursive:true});
for(const p of plan){
 const raw=JSON.parse(fs.readFileSync(`tmp/screen-audio/${p.id}-response.json`,'utf8'));
 const result=JSON.parse(raw.content.find(c=>c.type==='text').text);
 if(raw.isError||result.error){manifest.voices[p.id]={name:'English voice available on the device',kind:'browser',speakers:p.speakers};continue;}
 assert.ok(result.audio_url&&result.original_words?.length);
 const file=`public/stream/audio/${p.id}.wav`;
 if(!fs.existsSync(file)){const response=await fetch(result.audio_url);assert.ok(response.ok);fs.writeFileSync(file,Buffer.from(await response.arrayBuffer()));}
 const bytes=fs.readFileSync(file);assert.equal(bytes.toString('ascii',0,4),'RIFF');assert.equal(bytes.toString('ascii',8,12),'WAVE');
 manifest.voices[p.id]={name:p.name,kind:'recorded',voiceId:p.voiceId,speakers:p.speakers,duration:result.duration};
 let cursor=0;
 for(const line of p.lines){const tokens=line.text.split(' ');const words=result.original_words.slice(cursor,cursor+tokens.length);assert.deepEqual(words.map(w=>clean(w.text)),tokens.map(clean),line.episode+': audio words must match the lesson');
  const previous=cursor?result.original_words[cursor-1].end_time:0,next=result.original_words[cursor+tokens.length]?.start_time??result.duration;
  const from=Math.max(previous,words[0].start_time-.06),to=Math.min(next-.02,words.at(-1).end_time+.13,result.duration);
  assert.ok(to>from&&words.every(w=>Number.isFinite(w.start_time)&&w.end_time>w.start_time));
  manifest.clips[line.episode+'-'+line.index]={src:`/stream/audio/${p.id}.wav`,voice:p.id,speaker:line.speaker,text:line.text,from,to,words:words.map((w,i)=>({text:tokens[i],start:w.start_time,end:w.end_time}))};cursor+=tokens.length;
 }
 assert.equal(cursor,result.original_words.length,'No generated words omitted');
}
fs.writeFileSync('lib/stream/audio-manifest.json',JSON.stringify(manifest,null,2));
console.log({voices:Object.keys(manifest.voices),recordedLines:Object.keys(manifest.clips).length,browserLines:48-Object.keys(manifest.clips).length});
