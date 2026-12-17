import {makeUnit,type ItemSeed} from '../unit-authoring';
import type {Payload} from '../learning-types';
import {meaningRecovery} from './meaning-recovery';
export type Row=[prompt:string,answer:string|string[],reason:string,family?:string];
export const text=(r:Row):ItemSeed=>({prompt:r[0],answer:r[1],why:r[2],error:r[3]||'form'});
export const build=(r:Row):ItemSeed=>({...text(r),engine:'order',payload:{kind:'text',tokens:(Array.isArray(r[1])?r[1][0]:r[1]).split(' ').reverse()}});
export const hear=(r:Row,segments?:string[]):ItemSeed=>({...text(r),engine:'segmented-dictation',payload:{kind:'audio',text:Array.isArray(r[1])?r[1][0]:r[1],segments:segments||[Array.isArray(r[1])?r[1][0]:r[1]],source:'browser'}});
export const write=(r:Row,reader:string,purpose:string,initial=''):ItemSeed=>({...text(r),open:true,engine:'register-editor',payload:{kind:'editor',reader,purpose,initial}});
export function choose(prompt:string,options:[string,string][],answer:string,reason:string,family='meaning'):ItemSeed{return {...text([prompt,answer,reason,family]),engine:'evidence',payload:{kind:'choice',options:options.map(([id,label])=>({id,label}))}};}
export function listen(prompt:string,script:string,options:[string,string][],answer:string,why:string):ItemSeed{return {...choose(prompt,options,answer,why),engine:'listening',payload:{kind:'audio',text:script,segments:script.match(/[^.!?]+[.!?]?/g)?.map(s=>s.trim())||[script],source:'browser',options:options.map(([id,label])=>({id,label}))}};}
export function evidence(prompt:string,fragments:[string,string][],answer:string,why:string):ItemSeed{return {...text([prompt,answer,why,'meaning']),engine:'evidence',payload:{kind:'evidence',fragments:fragments.map(([id,label])=>({id,label})),multiple:answer.includes('|')}};}
export function lab(before:string,label:string,rows:[string,string,string,string][],pattern:string):Payload{return {kind:'lab',before,variables:[{id:'change',label,options:rows.map(([id,caption])=>({id,label:caption}))}],cases:rows.map(([id,,after,consequence])=>({values:{change:id},after,consequence})),pattern};}
export const experiment=(r:Row,payload:Payload):ItemSeed=>({...text(r),engine:payload.kind==='timeline'?'timeline':payload.kind==='map'?'directions-map':payload.kind==='scenario'?'scenario-sim':'language-lab',payload});
export function scenario(first:string,second:string,success:string,choices:[string,string,string,string],consequences:[string,string,string,string]):Payload{return {kind:'scenario',initial:'start',states:[{id:'start',text:first,actions:[{id:'clarify',label:choices[0],next:'next',consequence:consequences[0]},{id:'guess',label:choices[1],next:'lost',consequence:consequences[1]}]},{id:'next',text:second,actions:[{id:'confirm',label:choices[2],next:'done',consequence:consequences[2]},{id:'assume',label:choices[3],next:'lost',consequence:consequences[3]}]},{id:'done',text:success,actions:[],terminal:true},{id:'lost',text:'Queda información por aclarar. Puedes explorar otra alternativa y comparar qué cambia.',actions:[],terminal:true}]};}
export function unit(meta:Parameters<typeof makeUnit>[0],groups:ItemSeed[][],recovery:Row[],families:[string,string,string][]){
 recovery=[...recovery,...(meaningRecovery[meta.id]||[]).map(([prompt,answer,reason]):Row=>[prompt,answer,reason,'meaning'])];
 if(recovery.some(r=>r[3]==='meaning')&&!families.some(f=>f[0]==='meaning'))families=[...families,['meaning','Comprueba qué afirma el contexto y qué queda fuera de su alcance.','Dato del caso / conclusión que no se sigue']];
 return makeUnit(meta,groups,recovery.map(text),families.map(([id,explain,contrast])=>({id,explain,contrast,wrongExamples:[],recoveryItemIds:recovery.flatMap((r,i)=>(r[3]||'form')===id?[`${meta.id}-R${String(i+1).padStart(2,'0')}`]:[])})));
}
