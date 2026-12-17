'use client';
import {useEffect,useRef,useState} from 'react';
import {interventionFor} from '@/lib/stream/metacognition';
import type {LearningCommand,LearningEvent,LearningItem,UnitSpec} from '@/lib/stream/learning-types';
import s from './learning.module.css';
export default function MetacognitiveSupport({unit,item,events,attemptId,send}:{unit:UnitSpec;item:LearningItem;events:LearningEvent[];attemptId:string;send:(c:Omit<LearningCommand,'eventId'>)=>Promise<string>}){
 const [message,setMessage]=useState<ReturnType<typeof interventionFor>>(null),[response,setResponse]=useState(''),[closed,setClosed]=useState(false),shown=useRef(false);
 const candidate=interventionFor(unit,item,events,attemptId);
 useEffect(()=>{if(candidate&&!shown.current){shown.current=true;setMessage(candidate);void send({kind:'reflection',unitId:unit.id,contentVersion:unit.contentVersion,attemptId,stepId:candidate.stepId,value:'offered'});}},[candidate?.stepId]);
 if(!message||closed)return null;
 return <aside className={s.hint}><p>{message.message}</p><label>Una observación sobre tu intento (opcional)<input value={response} maxLength={500} onChange={e=>setResponse(e.target.value)}/></label><div className={s.actions}><button className={s.button} onClick={()=>{void send({kind:'reflection',unitId:unit.id,contentVersion:unit.contentVersion,attemptId,stepId:'reflection:'+message.id,response:response||'Sin comentario',value:'learner_observation'});setClosed(true);}}>Guardar mi observación</button><button className={s.button} onClick={()=>setClosed(true)}>Cerrar y seguir</button></div><p className={s.small}>Puedes continuar sin responder. Esto no cambia tu resultado de inglés.</p></aside>;
}
