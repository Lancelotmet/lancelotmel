import type {CatalogueEntry,Skill} from './content';
export const levelRoutes=[
 {id:'A1',title:'Primeras palabras',detail:'Identidad, objetos y conversaciones cotidianas',focus:'Comprende expresiones básicas y construye tus primeras frases.'},
 {id:'A2',title:'Más allá de lo básico',detail:'Pasado, planes y situaciones de la vida real',focus:'Cuenta experiencias sencillas, pide ayuda y organiza planes.'},
 {id:'B1',title:'Tu voz, con confianza',detail:'Opiniones, condiciones y lectura de evidencias',focus:'Conecta ideas, explica decisiones y sigue el hilo de una historia.'},
 {id:'B2',title:'Beyond the Basics',detail:'Argumentación, negociación y comunicación profesional',focus:'Defiende un punto de vista, interpreta reservas y adapta tu respuesta al contexto.'},
 {id:'C1',title:'The Masterclass Collection',detail:'Matices, discurso académico y lenguaje estratégico',focus:'Interpreta significados implícitos y expresa ideas complejas con precisión, cohesión y registro adecuado.'}
] as const;
export function entrySkill(entry:CatalogueEntry):Skill {
 if(!('engine'in entry))return entry.skill;
 return ({pairs:'Vocabulary',order:'Grammar',repair:'Grammar',sort:'Grammar',dialogue:'Conversation',evidence:'Reading',listening:'Listening'} as const)[entry.engine];
}
export function matchesSkill(entry:CatalogueEntry,skill:string){return !skill||(skill==='Game'?entry.skill==='Game':entrySkill(entry)===skill);}
export function nextInCollection(entry:CatalogueEntry,catalogue:CatalogueEntry[]):CatalogueEntry {
 const collection=catalogue.filter(e=>e.level===entry.level&&('engine'in entry?'engine'in e&&e.engine===entry.engine:!('engine'in e)));
 return collection[(collection.findIndex(e=>e.id===entry.id)+1)%collection.length]||entry;
}
