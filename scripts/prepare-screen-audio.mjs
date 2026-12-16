import fs from 'node:fs';
import ts from 'typescript';
const code=ts.transpileModule(fs.readFileSync('lib/stream/content.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.ES2022,target:ts.ScriptTarget.ES2022}}).outputText;
const {episodes}=await import(`data:text/javascript;base64,${Buffer.from(code).toString('base64')}`);
const cast={vera:{voiceId:'69b871e5770542cba2312098d46f7718',name:'Chelsey - Friendly & Casual',speakers:['Vera']},nico:{voiceId:'3b2a59d6edb54e79a40b29726a12d1c3',name:'Calm Carlos',speakers:['Nico']},control:{voiceId:'f2255bc5c44246a28a99a86b4285a90d',name:'Ambrose - Calm & Scholarly',speakers:['Control','Estación']},narrator:{voiceId:'41f17b4ebd334ac99a91c2aada5f86d7',name:'Cecily - Warm & Friendly',speakers:['La nota','Informe']}};
const plan=Object.entries(cast).map(([id,voice])=>{const lines=episodes.flatMap(e=>e.lines.map((l,i)=>({episode:e.id,index:i,speaker:l.speaker,text:l.en}))).filter(l=>voice.speakers.includes(l.speaker));return {id,...voice,lines,text:lines.map(l=>l.text).join('\n\n')};});
fs.mkdirSync('tmp/screen-audio',{recursive:true});fs.writeFileSync('tmp/screen-audio/plan.json',JSON.stringify(plan,null,2));
console.log(plan.map(p=>({id:p.id,lines:p.lines.length,characters:p.text.length})));
