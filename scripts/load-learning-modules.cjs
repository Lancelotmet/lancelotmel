const fs=require('node:fs'),path=require('node:path'),ts=require('typescript');
const cache=new Map();
function load(file){
 const absolute=path.resolve(file);if(cache.has(absolute))return cache.get(absolute).exports;
 const module={exports:{}};cache.set(absolute,module);
 const compiled=ts.transpileModule(fs.readFileSync(absolute,'utf8'),{reportDiagnostics:true,compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true}});
 if(compiled.diagnostics?.some(d=>d.category===ts.DiagnosticCategory.Error))throw new Error(absolute+': '+compiled.diagnostics.map(d=>ts.flattenDiagnosticMessageText(d.messageText,' ')).join('; '));
 const output=compiled.outputText;
 const localRequire=id=>{if(id==='server-only')return {};if(id.startsWith('.')||id.startsWith('@/')){const target=id.startsWith('@/')?path.resolve(id.slice(2)):path.resolve(path.dirname(absolute),id);return load(fs.existsSync(target)?target:target+'.ts');}return require(id);};
 new Function('require','module','exports',output)(localRequire,module,module.exports);return module.exports;
}
module.exports={load};
