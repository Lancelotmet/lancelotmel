const fs=require('node:fs');
const {load}=require('./load-learning-modules.cjs');
(async()=>{
 const units=await load('lib/stream/learning-registry.ts').loadAvailableUnits();
 const report=units.map(u=>({id:u.id,title:u.title,kind:u.kind,scenario:u.scenario,explanation:u.steps.find(s=>s.kind==='explanation')?.text,examples:u.steps.filter(s=>s.kind==='worked-example').map(s=>s.example||s.text),activities:u.activities.map(a=>({title:a.title,items:a.items.map(q=>({id:q.id,prompt:q.prompt,payload:q.payload,answer:q.evaluation.kind==='closed'?q.evaluation.accepted:q.evaluation.model,reason:q.evaluation.kind==='closed'?q.evaluation.reason:q.evaluation.reviewPrompts,hints:q.hints}))}))}));
 fs.mkdirSync('deliverables/material-review',{recursive:true});fs.writeFileSync('deliverables/material-review/content-audit.json',JSON.stringify(report,null,2));
 const args=process.argv.slice(2),selected=report.filter(u=>!args.length||args.some(l=>u.id.startsWith(l)));
 for(const u of selected)console.log(JSON.stringify({id:u.id,title:u.title,scenario:u.scenario,explanation:u.explanation,examples:u.examples}));
 console.log(JSON.stringify({units:units.length,activities:units.reduce((n,u)=>n+u.activities.length,0),items:units.reduce((n,u)=>n+u.activities.reduce((s,a)=>s+a.items.length,0),0)}));
})().catch(e=>{console.error(e.message);process.exitCode=1;});
