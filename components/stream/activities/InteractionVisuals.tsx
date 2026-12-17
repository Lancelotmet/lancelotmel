import type {Payload} from '@/lib/stream/learning-types';
import {wordChanges} from '@/lib/stream/material-presentation';
import s from '../learning.module.css';
export function Transformation({before,after,reason}:{before:string;after:string;reason:string}){
 const diff=wordChanges(before,after);
 return <figure className={s.transformation}><figcaption>Qué cambió · las palabras marcadas cambian entre versiones</figcaption><div className={s.comparison}><div><strong>Antes</strong><p lang="en">{diff.before.map((p,i)=><span key={i} className={p.changed?s.changedBefore:undefined}>{p.word} </span>)}</p></div><div><strong>Después</strong><p lang="en">{diff.after.map((p,i)=><span key={i} className={p.changed?s.changedAfter:undefined}>{p.word} </span>)}</p></div></div><p className={s.consequence}><b>Esto significa:</b> {reason}</p></figure>;
}
export function TimeFrame({payload,values}:{payload:Extract<Payload,{kind:'timeline'}>;values:Record<string,string>}){
 const event=payload.events?.find(o=>o.id===values.event)?.label,frame=payload.frames.find(o=>o.id===values.frame)?.label,perspective=payload.perspectives.find(o=>o.id===values.perspective)?.label;
 return <figure className={s.timeFrame}><figcaption>Un hecho, distintas formas de contarlo</figcaption><div className={s.timeTrack}><span>Antes</span><i aria-hidden="true"/><strong>Ahora</strong><i aria-hidden="true"/><span>Después</span></div><div className={s.timeCards}>{payload.events&&<div><span>1 · Momento del hecho</span><strong>{event||'Elige cuándo ocurre'}</strong></div>}<div><span>{payload.events?'2':'1'} · Marco que enfocas</span><strong>{frame||'Elige el periodo'}</strong></div><div><span>{payload.events?'3':'2'} · Intención del mensaje</span><strong>{perspective||'Elige qué quieres comunicar'}</strong></div></div><p className={s.small}>Esquema de lectura, sin escala de duración. Cambiar la perspectiva cambia el mensaje; no cambia por sí solo los hechos.</p></figure>;
}
export function ScenarioTrail({payload,path}:{payload:Extract<Payload,{kind:'scenario'}>;path:string[]}){
 let state=payload.initial;
 const decisions=path.flatMap(id=>{const action=payload.states.find(s=>s.id===state)?.actions.find(a=>a.id===id);if(!action)return [];state=action.next;return [action];});
 return <ol className={s.scenarioTrail} aria-label="Cómo ha cambiado la situación"><li><span>Inicio</span><p>{payload.states.find(s=>s.id===payload.initial)?.text}</p></li>{decisions.map((a,i)=><li key={i}><span>Decisión {i+1}</span><strong>{a.label}</strong><p>{a.consequence}</p></li>)}</ol>;
}
