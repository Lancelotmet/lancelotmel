import {curriculum,type CurriculumEntry} from './curriculum';
import type {LearningProjection} from './learning-types';
export const PATHWAY_POLICY_VERSION=1;
export function recommend(progress:LearningProjection,explicit?:string):{unit:CurriculumEntry;reason:string;policyVersion:number}|null {
 const available=curriculum.filter(u=>u.available);const choose=(unit:CurriculumEntry,reason:string)=>({unit,reason,policyVersion:PATHWAY_POLICY_VERSION});
 if(explicit){const u=available.find(u=>u.id===explicit);if(u)return choose(u,'Elegiste trabajar esta unidad.');}
 const unfinished=Object.values(progress.units).filter(u=>!u.journeyCompleted&&available.some(a=>a.id===u.unitId)).sort((a,b)=>b.updatedAt.localeCompare(a.updatedAt))[0];
 if(unfinished)return choose(available.find(u=>u.id===unfinished.unitId)!,'Tienes un recorrido sin terminar. Continúa desde el paso guardado.');
 const chosen=available.find(u=>u.id===progress.preferences.nextUnit);if(chosen&&!progress.units[chosen.id]?.journeyCompleted)return choose(chosen,'Elegiste continuar por esta unidad; conservas los repasos pendientes.');
 const due=available.find(u=>progress.units[u.id]?.reviewDue);if(due)return choose(due,'Hay un repaso pendiente de recuperación; también puedes continuar tu ruta.');
 const level=progress.preferences.level||'A1';const next=available.find(u=>u.level===level&&!progress.units[u.id]?.journeyCompleted)||available.find(u=>!progress.units[u.id]?.journeyCompleted);
 if(!next)return available[0]?choose(available[0],'Trabajaste los recorridos disponibles. Revisa qué habilidades tienen evidencia independiente y cuáles conviene recuperar.'):null;
 const gap=next.prerequisites.find(id=>!progress.units[id]?.recommendAdvance);
 return choose(next,gap?`Esta unidad usa bases de ${gap}. Puedes consultar apoyo sin bloquear tu recorrido.`:'Es la siguiente unidad disponible sin comprobación independiente suficiente.');
}
