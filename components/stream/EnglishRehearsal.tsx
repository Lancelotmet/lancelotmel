'use client';
import {useEffect,useId,useState} from 'react';
import type {EnglishFocus} from '@/lib/stream/english-focus';
import {compareRehearsal} from '@/lib/stream/english-focus';
import s from './learning.module.css';

export default function EnglishRehearsal({focus,value,onChange,storageKey,savedResponse}:{focus:EnglishFocus;value:string;onChange:(v:string)=>void;storageKey:string;savedResponse?:string}){
 const inputId=useId();
 const [result,setResult]=useState<'matched'|'compare'|null>(null),[storageNotice,setStorageNotice]=useState('');
 useEffect(()=>{try{onChange(localStorage.getItem(storageKey)||savedResponse||'');}catch{onChange(savedResponse||'');}},[storageKey]);
 function change(text:string){setResult(null);onChange(text);try{localStorage.setItem(storageKey,text);setStorageNotice('Borrador en este dispositivo. Al continuar se guardará con tu recorrido.');}catch{setStorageNotice('Tu intento permanece en esta pestaña. Continúa para enviarlo a tu cuenta.');}}
 return <section className={s.englishRehearsal} aria-label="Primer intento de inglés"><p className={s.eyebrow}>Escribe en inglés · ensayo sin nota</p><p>{focus.task}</p><label htmlFor={inputId}>Tu frase en inglés</label><textarea id={inputId} lang="en" value={value} onChange={e=>change(e.target.value)} placeholder="Write your sentence here…"/><div className={s.actions}><button type="button" className={s.button} disabled={!value.trim()} onClick={()=>setResult(compareRehearsal(focus,value))}>Comparar mi frase</button></div>{!value.trim()&&<p className={s.small}>Escribe un intento para compararlo, o continúa a la explicación si necesitas un ejemplo.</p>}{storageNotice&&<p className={s.small} role="status">{storageNotice}</p>}
 {result&&<div className={s.feedback} role="status"><h3>{result==='matched'?'Tu frase coincide con una variante de este ensayo':'Compara la forma y el significado'}</h3><p>Tu intento: <span lang="en">{value}</span></p><p className={s.exampleSentence} lang="en">{focus.accepted[0]}</p><p>{focus.translation}</p><p>{focus.reason}</p>{result==='compare'&&<p>Si tu redacción es distinta, comprueba que conserve la consigna. Esta comparación no decide la validez de todas las formas posibles.</p>}<p className={s.small}>Es práctica con explicación; no añade una respuesta independiente al checkpoint.</p></div>}
 </section>;
}
