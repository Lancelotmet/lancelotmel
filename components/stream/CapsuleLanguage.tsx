'use client';
import {useState} from 'react';
import {capsuleEnglish,levelLearningExamples} from '@/lib/stream/capsule-language';
import type {EnglishLevel} from '@/lib/stream/learning-types';
import s from './learning.module.css';
export default function CapsuleLanguage({id,userId}:{id:string;userId:string}){
 const [language,setLanguage]=useState(()=>{try{return localStorage.getItem('lancelot:concept-language:'+userId)||'es';}catch{return 'es';}}),[level,setLevel]=useState<EnglishLevel>('A1');
 return <details className={s.details}><summary>Idioma del concepto y ejemplo según tu inglés</summary><p>Elige por comodidad. El nivel de inglés no mide cuánto sabes sobre aprender.</p><label>Explicación del concepto<select value={language} onChange={e=>{setLanguage(e.target.value);try{localStorage.setItem('lancelot:concept-language:'+userId,e.target.value);}catch{}}}><option value="es">Español (recorrido principal)</option><option value="en">English</option></select></label>{language==='en'?<p lang="en">{capsuleEnglish[id]}</p>:<p>La explicación y las instrucciones del recorrido están en español.</p>}<label>Ejemplo para observar una decisión<select value={level} onChange={e=>setLevel(e.target.value as EnglishLevel)}>{Object.keys(levelLearningExamples).map(l=><option key={l}>{l}</option>)}</select></label><p lang="en">{levelLearningExamples[level].en}</p><p>{levelLearningExamples[level].es}</p><p className={s.small}>Este ejemplo es apoyo opcional; no suma un ítem ni acredita un nivel.</p></details>;
}
