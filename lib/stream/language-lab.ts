export type RoutineSubject='I'|'you'|'we'|'they'|'he'|'she'|'it';
export type RoutineIntent='statement'|'question'|'negative';
const verbs={work:{third:'works',complement:'here'},live:{third:'lives',complement:'nearby'},play:{third:'plays',complement:'here'},open:{third:'opens',complement:'at eight'}};
export function routineSentence(subject:RoutineSubject,verb:keyof typeof verbs,intention:RoutineIntent){
 const third=['he','she','it'].includes(subject),v=verbs[verb],capital=subject==='I'?'I':subject[0].toUpperCase()+subject.slice(1);
 if(intention==='question')return `${third?'Does':'Do'} ${subject} ${verb} ${v.complement}?`;
 if(intention==='negative')return `${capital} ${third?"doesn't":"don't"} ${verb} ${v.complement}.`;
 return `${capital} ${third?v.third:verb} ${v.complement}.`;
}
export const routineLab={kind:'lab' as const,before:'She works here.',variables:[{id:'person',label:'Persona',options:['I','you','we','they','he','she','it'].map(id=>({id,label:id}))},{id:'verb',label:'Acción',options:Object.keys(verbs).map(id=>({id,label:id}))},{id:'intention',label:'Intención',options:[{id:'statement',label:'Afirmar'},{id:'question',label:'Preguntar'},{id:'negative',label:'Negar'}]}],cases:(['I','you','we','they','he','she','it'] as RoutineSubject[]).flatMap(person=>(Object.keys(verbs) as (keyof typeof verbs)[]).flatMap(verb=>(['statement','question','negative'] as RoutineIntent[]).map(intention=>({values:{person,verb,intention},after:routineSentence(person,verb,intention),consequence:intention==='statement'?'En afirmación, he/she/it modifica el verbo principal.':'Do/does lleva la relación con la persona; el verbo principal queda en base.'})))),pattern:'Cambia una variable cada vez. Compara persona, auxiliar y forma del verbo antes de responder.'};
