import {catalogue,normalizeAnswer,type ScreenProgress,type Episode} from './content';

export function restartEpisode(progress:ScreenProgress,id:string,now=new Date().toISOString()):ScreenProgress {
 if(!catalogue.some(e=>e.id===id))return progress;
 return {...progress,episodes:{...progress.episodes,[id]:{line:0,solved:[],completed:false,updatedAt:now}}};
}
export function nextUnsolved(episode:Episode,solved:number[]){const index=episode.questions.findIndex((_,i)=>!solved.includes(i));return index<0?0:index;}
export function dictationTarget(episode:Episode,index:number){
 const words=episode.lines[index].words;
 const candidates=words.map((w,i)=>({i,length:normalizeAnswer(w.text).length})).filter(w=>w.length>3);
 return candidates.sort((a,b)=>b.length-a.length||a.i-b.i)[0]?.i??words.length-1;
}
export function isDialogueOrderCorrect(order:number[],length:number){return order.length===length&&order.every((value,i)=>value===i);}

export type VoiceChoice={name:string;lang:string;voiceURI:string};
// Stable casting even while the operating system asynchronously loads its voices.
export function chooseBrowserVoice<T extends VoiceChoice>(voices:T[],speaker:string):T|null {
 const english=voices.filter(v=>/^en(?:-|_)/i.test(v.lang));
 const ranked=[...english].sort((a,b)=>Number(/natural|online|google|neural/i.test(b.name))-Number(/natural|online|google|neural/i.test(a.name))||a.voiceURI.localeCompare(b.voiceURI));
 const identities=['Vera','Nico','Control','Estación','La nota','Informe'];
 const index=Math.max(0,identities.indexOf(speaker));
 return ranked.length?ranked[index%ranked.length]:null;
}
