import type {AudioClip} from './audio';
const key=(text:string)=>text.normalize('NFC').replace(/[‘’]/g,"'").replace(/\s+/g,' ').trim().toLowerCase();
/** Exact spoken words only. Never substitute a merely similar lesson or answer. */
export function findRecordedClip(clips:AudioClip[],text:string):AudioClip|undefined{
 const target=key(text),exact=clips.find(c=>key(c.text)===target);if(exact)return exact;
 const tokens=target.split(' ');if(tokens.length<2)return undefined;
 for(const clip of clips){
  const words=clip.words.map(w=>key(w.text));
  for(let i=0;i<=words.length-tokens.length;i++){
   // Ignore terminal punctuation only at a segment boundary, preserving every word.
   if(!tokens.every((word,j)=>word.replace(/[.!?,]+$/,'')===words[i+j].replace(/[.!?,]+$/,'')))continue;
   const selected=clip.words.slice(i,i+tokens.length),before=clip.words[i-1]?.end??clip.from,after=clip.words[i+tokens.length]?.start??clip.to;
   return {...clip,text,from:Math.max(before,selected[0].start-.06),to:Math.min(after,selected.at(-1)!.end+.12),words:selected};
  }
 }
 return undefined;
}
