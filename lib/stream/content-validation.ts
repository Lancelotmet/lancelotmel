import {z} from 'zod';
import type {UnitSpec} from './learning-types';
const option=z.object({id:z.string().min(1),label:z.string().min(1),why:z.string().optional()});
const direction=z.enum(['north','east','south','west']);
export const payloadSchema=z.discriminatedUnion('kind',[
 z.object({kind:z.literal('text'),initial:z.string().optional(),tokens:z.array(z.string()).optional()}),
 z.object({kind:z.literal('choice'),options:z.array(option).min(2),multiple:z.boolean().optional()}),
 z.object({kind:z.literal('audio'),text:z.string().min(1),segments:z.array(z.string().min(1)).min(1),source:z.literal('browser'),options:z.array(option).optional()}),
 z.object({kind:z.literal('evidence'),fragments:z.array(option).min(1),multiple:z.boolean()}),
 z.object({kind:z.literal('lab'),before:z.string(),variables:z.array(z.object({id:z.string(),label:z.string(),options:z.array(option).min(2)})).min(1),cases:z.array(z.object({values:z.record(z.string(),z.string()),after:z.string(),consequence:z.string()})).min(2),pattern:z.string()}),
 z.object({kind:z.literal('timeline'),facts:z.array(z.string()).min(1),events:z.array(option).min(2).optional(),frames:z.array(option).min(2),perspectives:z.array(option).min(2),cases:z.array(z.object({event:z.string().optional(),frame:z.string(),perspective:z.string(),sentence:z.string(),reason:z.string()})).min(2)}),
 z.object({kind:z.literal('map'),nodes:z.array(z.object({id:z.string(),label:z.string(),x:z.number(),y:z.number()})).min(2),edges:z.array(z.object({from:z.string(),to:z.string(),direction,label:z.string()})).min(1),start:z.string(),orientation:direction,destination:z.string(),instruction:z.string()}),
 z.object({kind:z.literal('scenario'),initial:z.string(),states:z.array(z.object({id:z.string(),text:z.string(),actions:z.array(z.object({id:z.string(),label:z.string(),next:z.string(),consequence:z.string()})),terminal:z.boolean().optional()})).min(3)}),
 z.object({kind:z.literal('editor'),initial:z.string(),reader:z.string(),purpose:z.string()})
]);
export function validateUnit(unit:UnitSpec){
 const errors:string[]=[],items=[...unit.activities.flatMap(a=>a.items),...unit.recovery],ids=new Set(items.map(q=>q.id)),stepIds=new Set(unit.steps.map(s=>s.id));
 if(ids.size!==items.length)errors.push('IDs de ítem duplicados');
 if(stepIds.size!==unit.steps.length)errors.push('IDs de paso duplicados');
 if(unit.kind==='english'&&(unit.activities.length!==6||unit.activities.some((a,i)=>a.items.length<(i===5?6:4))))errors.push('No cumple seis actividades y 26 ítems');
 if(unit.kind==='capsule'&&(unit.activities.length<3||unit.activities.some(a=>!a.items.length)))errors.push('Cápsula sin tres acciones');
 const checkpoint=unit.activities.find(a=>a.slot==='S6');if(unit.kind==='english'&&checkpoint?.items.filter(q=>q.role==='transfer').length!==2)errors.push('Checkpoint sin dos transferencias');
 if(unit.kind==='english'&&checkpoint?.items.some(q=>q.evaluation.kind!=='closed'))errors.push('Checkpoint cerrado contiene producción abierta');
 for(const q of items){
  if(!payloadSchema.safeParse(q.payload).success)errors.push(q.id+': payload inválido');
  if(!q.prompt||q.hints.length!==4||q.hints.some(h=>!h.trim()))errors.push(q.id+': enseñanza o ayudas incompletas');
  if(q.recoveryItemIds.some(id=>!ids.has(id)))errors.push(q.id+': recuperación inexistente');
  if(q.rationale&&!q.rationale.options.some(o=>o.id===q.rationale?.accepted))errors.push(q.id+': explicación sin clave válida');
  const p=q.payload;
  if(p.kind==='choice'||p.kind==='evidence'||p.kind==='audio'&&p.options){const options=p.kind==='evidence'?p.fragments:p.options!;if(new Set(options.map(o=>o.id)).size!==options.length)errors.push(q.id+': opción duplicada');if(q.evaluation.kind==='closed'&&q.evaluation.accepted.some(a=>a.split('|').some(id=>!options.some(o=>o.id===id))))errors.push(q.id+': clave fuera de opciones');}
  if(p.kind==='lab')for(const c of p.cases)if(p.variables.some(v=>!v.options.some(o=>o.id===c.values[v.id])))errors.push(q.id+': caso de laboratorio incompleto');
  if(p.kind==='timeline')for(const c of p.cases)if(!p.frames.some(o=>o.id===c.frame)||!p.perspectives.some(o=>o.id===c.perspective)||(p.events&&!p.events.some(o=>o.id===c.event)))errors.push(q.id+': marco temporal o momento del hecho inválido');
  if(p.kind==='scenario'&&(!p.states.some(s=>s.id===p.initial)||p.states.some(s=>s.actions.some(a=>!p.states.some(t=>t.id===a.next)))))errors.push(q.id+': transición inexistente');
  if(p.kind==='map'){
   if(!p.nodes.some(n=>n.id===p.start)||!p.nodes.some(n=>n.id===p.destination)||p.edges.some(e=>!p.nodes.some(n=>n.id===e.from)||!p.nodes.some(n=>n.id===e.to)))errors.push(q.id+': referencia de mapa inválida');
   const seen=new Set([p.start]);for(let i=0;i<p.nodes.length;i++)for(const e of p.edges)if(seen.has(e.from))seen.add(e.to);if(!seen.has(p.destination))errors.push(q.id+': destino inaccesible');
  }
 }
 for(const step of unit.steps)if(step.kind==='activity'&&!unit.activities.some(a=>a.id===step.activityId))errors.push(step.id+': actividad inexistente');
 for(const id of [...unit.discovery.observe,unit.discovery.prediction,unit.discovery.pattern,unit.discovery.explanation])if(!stepIds.has(id))errors.push('Descubrimiento sin paso '+id);
 for(const id of [unit.discovery.manipulationItem,unit.discovery.applicationItem])if(!ids.has(id))errors.push('Descubrimiento sin ítem '+id);
 return errors;
}
