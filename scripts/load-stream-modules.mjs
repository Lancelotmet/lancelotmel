// Load the pure TypeScript content modules in Node-based content checks.
import fs from 'node:fs';
import ts from 'typescript';
const compile=path=>ts.transpileModule(fs.readFileSync(path,'utf8'),{compilerOptions:{module:ts.ModuleKind.ES2022,target:ts.ScriptTarget.ES2022}}).outputText;
const url=code=>'data:text/javascript;base64,'+Buffer.from(code).toString('base64');
const helperUrl=url(compile('lib/stream/studio-kit.ts'));
const advancedParts=['grammar','conversation','reading','listening'].map(name=>[name,url(compile('lib/stream/advanced-'+name+'.ts').replace("'./studio-kit'",JSON.stringify(helperUrl)))]);
let advancedCode=compile('lib/stream/advanced.ts').replace("'./studio-kit'",JSON.stringify(helperUrl));
for(const [name,partUrl] of advancedParts)advancedCode=advancedCode.replace("'./advanced-"+name+"'",JSON.stringify(partUrl));
const advancedUrl=url(advancedCode);
export const arcadeUrl=url(compile('lib/stream/arcade.ts').replace("'./advanced'",JSON.stringify(advancedUrl)));
export const contentUrl=url(compile('lib/stream/content.ts').replace("'./arcade'",JSON.stringify(arcadeUrl)));
const voiceUrl=url(compile('lib/stream/voice-selection.ts'));
export const practiceUrl=url(compile('lib/stream/practice.ts').replace("'./content'",JSON.stringify(contentUrl)).replace("'./voice-selection'",JSON.stringify(voiceUrl)));
export const arcade=await import(arcadeUrl),content=await import(contentUrl),practice=await import(practiceUrl);

export const lessons=await import(url(compile('lib/stream/lessons.ts')));
