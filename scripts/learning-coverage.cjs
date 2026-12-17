const fs=require('node:fs');
const {load}=require('./load-learning-modules.cjs');
(async()=>{
 const units=await load('lib/stream/learning-registry.ts').loadAvailableUnits();
 const {curriculum}=load('lib/stream/curriculum.ts'),{validateUnit}=load('lib/stream/content-validation.ts');
 const {capsuleIndex}=load('lib/stream/capsule-index.ts');
 const errors=units.flatMap(u=>validateUnit(u).map(e=>u.id+': '+e));
 const items=u=>u.activities.flatMap(a=>a.items);
 const referenceFlows=['A1-06','B1-01','C1-03'];
 const report={
  generatedAt:new Date().toISOString(),plannedEnglishUnits:60,
  levels:['A1','A2','B1','B2','C1'].map(level=>{
   const content=units.filter(u=>u.kind==='english'&&u.level===level);
   return {level,planned:12,authored:content.length,integrated:content.length,activities:content.reduce((n,u)=>n+u.activities.length,0),mainItems:content.reduce((n,u)=>n+items(u).length,0),recoveryItems:content.reduce((n,u)=>n+u.recovery.length,0),engines:[...new Set(content.flatMap(u=>items(u).map(q=>q.engine)))],audioItems:content.reduce((n,u)=>n+items(u).filter(q=>q.payload.kind==='audio').length,0),audioSource:'Síntesis del navegador identificada; alternativa escrita. Sin grabaciones nuevas.',automatedValidation:'Contratos, claves, variantes, ayudas y referencias',browserCompleteUnits:content.filter(u=>referenceFlows.includes(u.id)).map(u=>u.id),editorialReview:'Revisión inicial de autoría; no se afirma revisión editorial independiente ni partida manual completa de cada unidad.',pending:curriculum.filter(u=>u.level===level&&!u.available).map(u=>u.id)};
  }),
  capsules:units.filter(u=>u.kind==='capsule').length,
  capsuleActions:units.filter(u=>u.kind==='capsule').reduce((n,u)=>n+u.activities.length,0),
  capsuleItems:units.filter(u=>u.kind==='capsule').reduce((n,u)=>n+items(u).length,0),
  conceptCoverage:capsuleIndex,
  engines:[...new Set(units.flatMap(u=>items(u).map(q=>q.engine)))],
  units:units.map(u=>({id:u.id,title:u.title,kind:u.kind,activities:u.activities.length,items:items(u).length,recovery:u.recovery.length,errors:validateUnit(u),engines:[...new Set(items(u).map(q=>q.engine))],learningGoal:u.learningGoal,strategy:u.strategyId,capsule:u.capsuleId,contentVersion:u.contentVersion,status:u.status,audio:'Síntesis del navegador con alternativa textual; no es grabación nueva'})),
  validationErrors:errors
 };
 fs.mkdirSync('deliverables/english-learning',{recursive:true});fs.writeFileSync('deliverables/english-learning/coverage.json',JSON.stringify(report,null,2));
 console.log(JSON.stringify({english:units.filter(u=>u.kind==='english').length,capsules:report.capsules,mainItems:report.levels.reduce((n,l)=>n+l.mainItems,0),recoveryItems:report.levels.reduce((n,l)=>n+l.recoveryItems,0),engines:report.engines,errors},null,2));
 if(errors.length)process.exitCode=1;
})();
