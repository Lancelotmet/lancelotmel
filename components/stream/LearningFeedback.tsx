'use client';
import {useEffect,useRef} from 'react';
import type {LearningEvent,LearningItem,UnitSpec} from '@/lib/stream/learning-types';
import {normalize} from '@/lib/stream/learning-evidence';
import s from './learning.module.css';
import {readableResponse} from '@/lib/stream/material-presentation';
export function revealIfOutside(element:HTMLElement|null){if(!element)return;const r=element.getBoundingClientRect();if(r.top<20||r.bottom>window.innerHeight-30)element.scrollIntoView({block:'nearest',behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});}
export default function LearningFeedback({event,item,unit}:{event:LearningEvent;item:LearningItem;unit:UnitSpec}){
 const ref=useRef<HTMLDivElement>(null);useEffect(()=>revealIfOutside(ref.current),[event.eventId]);
 const family=unit.errors.find(e=>e.id===item.errorFamilyId),specific=family?.wrongExamples.find(e=>normalize(e.response)===normalize(event.response||''));
 const shown=readableResponse(item.payload,event.response||'');
 const expected=item.payload.kind==='map'&&item.evaluation.kind==='closed'?item.evaluation.accepted[0].split('>'):null;
 const actual=(event.response||'').split('>'),deviation=expected?actual.findIndex((node,i)=>node!==expected[i]):-1;
 return <section ref={ref} className={event.outcome==='correct'?s.success:s.feedback} aria-label="Resultado de tu intento" tabIndex={-1}>
 <strong role="status">{event.value==='skipped'&&item.evaluation.kind==='open'?'Producción pospuesta por tu elección':event.outcome==='correct'?(event.independent?'Respuesta independiente en este caso':'Respuesta conseguida con práctica o apoyo'):event.outcome==='not_evaluated'?'Producción recibida para autoevaluación':event.outcome==='needs_review'?'Redacción pendiente de revisión':'Un punto para revisar'}</strong>
 <p>Tu respuesta</p><blockquote>{shown}</blockquote>
 {item.payload.kind==='map'&&expected&&event.outcome!=='correct'&&<p>Primer punto para revisar: {deviation<0?'el trayecto aún no llega al destino':`después de ${item.payload.nodes.find(n=>n.id===actual[Math.max(0,deviation-1)])?.label||'la salida'}`}. Compara la orientación antes del giro y prueba el trayecto de nuevo.</p>}
 {specific&&<p>{specific.validPart} {specific.explain}</p>}
 <p>{event.outcome==='correct'&&item.evaluation.kind==='closed'?item.evaluation.reason:['not_evaluated','needs_review','partial'].includes(event.outcome||'')?event.reason:family?.explain||event.reason}</p>
 {family&&event.outcome!=='correct'&&<p><b>Compara:</b> {family.contrast}</p>}
 {event.outcome!=='correct'&&item.evaluation.kind==='closed'&&<p><b>La decisión en este caso:</b> {item.evaluation.reason}</p>}
 {item.evaluation.kind==='open'&&event.value!=='skipped'&&<p><b>Para revisar tu versión:</b> {item.feedbackBefore}</p>}
 <p className={s.small}>{event.modality==='text_only'&&item.payload.kind==='audio'?'Trabajaste con texto; esta respuesta no acredita escucha sin apoyo.':event.modality==='audio_text'?'Usaste audio y texto. La modalidad queda registrada.':event.support?.solutionRevealed?'La solución se mostró. Prueba un caso nuevo para comprobar sin modelo.':'Puedes revisar la explicación, probar otra vez o continuar con repaso pendiente.'}</p>
 </section>;
}
