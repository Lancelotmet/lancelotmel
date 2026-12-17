const fs=require('node:fs');const names=fs.readdirSync('lib/stream/units').filter(n=>/^[abc][12]-\d{2}\.ts$/.test(n)).sort();const ids=names.map(n=>n.slice(0,-3).toUpperCase());
const file='lib/stream/curriculum.ts';fs.writeFileSync(file,fs.readFileSync(file,'utf8').replace(/const available=new Set\(\[[^\]]*\]\);/,`const available=new Set(${JSON.stringify(ids)});`));
const registry='lib/stream/learning-registry.ts';fs.writeFileSync(registry,fs.readFileSync(registry,'utf8').replace(/const loaders:Record[\s\S]*?\n};/,`const loaders:Record<string,()=>Promise<{default:UnitSpec}>>={\n${names.map((n,i)=>` '${ids[i]}':()=>import('./units/${n.slice(0,-3)}')`).join(',\n')}\n};`));
console.log('Explicit available loaders: '+ids.join(', '));
