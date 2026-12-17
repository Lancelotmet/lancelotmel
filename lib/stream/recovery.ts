import type {LearningEvent,LearningItem,UnitProgress,UnitSpec} from './learning-types';

/** Prioritise evidence gaps, without treating every supported practice as an error. */
export function recoveryItemsFor(unit:UnitSpec,progress:UnitProgress,events:LearningEvent[]):LearningItem[]{
 const independent=new Set(events.filter(e=>e.unitId===unit.id&&e.contentVersion===unit.contentVersion&&e.kind==='answer'&&e.independent).map(e=>e.itemId));
 const checkpoint=unit.activities.find(a=>a.slot==='S6');
 const pending=new Set(checkpoint?.items.filter(q=>!independent.has(q.id)).map(q=>q.errorFamilyId)||[]);
 for(const q of unit.activities.flatMap(a=>a.items))if(progress.answers[q.id]?.some(e=>['incorrect','partial','needs_review'].includes(e.outcome||'')||!!e.support?.highestHint||e.support?.itemModelSeen||e.support?.transcriptShown))pending.add(q.errorFamilyId);
 for(const skill of progress.recoveredSkills)pending.delete(skill);
 // All authored cases remain available, with the relevant families first.
 return [...unit.recovery].sort((a,b)=>Number(pending.has(b.errorFamilyId))-Number(pending.has(a.errorFamilyId)));
}
