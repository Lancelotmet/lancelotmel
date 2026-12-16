// Load the pure TypeScript content modules in Node-based content checks.
import fs from 'node:fs';
import ts from 'typescript';
const compile=path=>ts.transpileModule(fs.readFileSync(path,'utf8'),{compilerOptions:{module:ts.ModuleKind.ES2022,target:ts.ScriptTarget.ES2022}}).outputText;
const url=code=>'data:text/javascript;base64,'+Buffer.from(code).toString('base64');
export const arcadeUrl=url(compile('lib/stream/arcade.ts'));
export const contentUrl=url(compile('lib/stream/content.ts').replace("'./arcade'",JSON.stringify(arcadeUrl)));
export const practiceUrl=url(compile('lib/stream/practice.ts').replace("'./content'",JSON.stringify(contentUrl)));
export const arcade=await import(arcadeUrl),content=await import(contentUrl),practice=await import(practiceUrl);

export const lessons=await import(url(compile('lib/stream/lessons.ts')));
