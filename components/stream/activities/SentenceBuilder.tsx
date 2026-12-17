'use client';
import {useState} from 'react';
import s from '../learning.module.css';
export default function SentenceBuilder({tokens,response,onChange}:{tokens:string[];response:string;onChange:(s:string)=>void}){
 const [history,setHistory]=useState<string[]>([]);
 const parts=response.trim().split(/\s+/),counts=new Map<string,number>();parts.forEach(p=>counts.set(p,(counts.get(p)||0)+1));
 const used=tokens.map(t=>{const count=counts.get(t)||0;if(count)counts.set(t,count-1);return count>0;});
 const change=(next:string)=>{setHistory([...history,response]);onChange(next);};
 return <div className={s.builder}><p className={s.small}>Banco de palabras · toca una pieza para añadirla</p><div className={s.tokens}>{tokens.map((token,i)=><button type="button" key={i} disabled={used[i]} aria-label={'Añadir '+token} onClick={()=>change((response+' '+token).trim())}>{token}{used[i]&&<span aria-hidden="true"> ✓</span>}</button>)}</div><div className={s.answerPieces} aria-label="Frase en construcción">{response.trim()?parts.map((word,i)=><button type="button" key={i} aria-label={'Quitar '+word+' de la posición '+(i+1)} onClick={()=>change(parts.filter((_,n)=>n!==i).join(' '))}>{word}<span aria-hidden="true"> ×</span></button>):<span>Aquí aparecerá tu frase. También puedes escribirla en el campo inferior.</span>}</div><div className={s.actions}><button type="button" className={s.button} disabled={!history.length} onClick={()=>{onChange(history.at(-1)!);setHistory(history.slice(0,-1));}}>Deshacer pieza</button><button type="button" className={s.button} disabled={!response} onClick={()=>change('')}>Vaciar frase</button></div></div>;
}
