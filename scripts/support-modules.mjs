import fs from 'node:fs';
import path from 'node:path';
import {createRequire,Module} from 'node:module';
import ts from 'typescript';
const cache=new Map();
export function loadSupport(name){const file=path.resolve('lib/support',name+'.ts');if(cache.has(file))return cache.get(file).exports;const m=new Module(file);m.filename=file;m.paths=Module._nodeModulePaths(path.dirname(file));const native=createRequire(file);m.require=id=>id.startsWith('./')?loadSupport(id.slice(2)):native(id);cache.set(file,m);m._compile(ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true}}).outputText,file);return m.exports;}
