'use client';
import {useState} from 'react';
import s from './learning.module.css';
export default function ExampleComparison({examples,onInteract}:{examples:{en:string;es:string;note:string}[];onInteract?:()=>void}){
 const [selected,setSelected]=useState(0),[meaning,setMeaning]=useState(false);
 if(!examples.length)return null;const example=examples[selected];
 return <section className={s.teachingCanvas} aria-label="Explora los ejemplos"><p className={s.eyebrow}>Observa una decisión concreta</p><div className={s.actions}>{examples.map((_,i)=><button type="button" className={s.button} aria-pressed={i===selected} key={i} onClick={()=>{onInteract?.();setSelected(i);setMeaning(false);}}>Comparar ejemplo {i+1}</button>)}</div><p className={s.exampleSentence} lang="en">{example.en}</p><p>Antes de abrir la explicación, intenta identificar qué comunica esta frase.</p><button type="button" className={s.button} aria-expanded={meaning} onClick={()=>{onInteract?.();setMeaning(!meaning);}}>{meaning?'Ocultar significado y explicación':'Ver significado y explicación'}</button>{meaning&&<div className={s.decisionDetail}><p>{example.es}</p><p><b>La decisión:</b> {example.note}</p></div>}</section>;
}
