export type VoiceChoice={name:string;lang:string;voiceURI:string;localService?:boolean};
export function voiceQuality(voice:VoiceChoice){
 if(/natural|neural/i.test(voice.name))return 3;
 if(/enhanced|premium|google|online/i.test(voice.name))return 2;
 if(/espeak|compact|desktop|microsoft (david|zira|mark|helen|hazel|george|susan)/i.test(voice.name))return 0;
 return 1;
}
export function voicesForLanguage<T extends VoiceChoice>(voices:T[],lang='en'){
 const prefix=lang.split(/[-_]/)[0].toLowerCase();
 return voices.filter(v=>v.lang.split(/[-_]/)[0].toLowerCase()===prefix)
  .sort((a,b)=>voiceQuality(b)-voiceQuality(a)||a.voiceURI.localeCompare(b.voiceURI));
}
/** A character must never force a lower-quality voice. Cast only within the best tier. */
export function chooseBrowserVoice<T extends VoiceChoice>(voices:T[],speaker:string,lang='en',preferredURI?:string):T|null{
 const ranked=voicesForLanguage(voices,lang);
 const preferred=ranked.find(v=>v.voiceURI===preferredURI);if(preferred)return preferred;
 const best=ranked.filter(v=>voiceQuality(v)===voiceQuality(ranked[0]));
 const index=Math.max(0,['Vera','Nico','Control','Estación','La nota','Informe'].indexOf(speaker));
 return best.length?best[index%best.length]:null;
}
export function spokenText(text:string,lang='en'){
 return (lang.startsWith('en')?text.replace(/\s+\/\s+/g,'. ').replace(/([.!?])\./g,'$1'):text).replace(/\s+/g,' ').trim();
}
/** Preserve sentence cadence; do not synthesize isolated words or grammatical fragments. */
export function speechChunks(text:string,maxLength=240){
 const sentences=text.split(/(?<=[.!?])\s+/);
 const chunks:string[]=[];
 for(const sentence of sentences){
  let rest=sentence.trim();
  while(rest.length>maxLength){let cut=rest.lastIndexOf(', ',maxLength);if(cut<maxLength/2)cut=rest.lastIndexOf(' ',maxLength);if(cut<=0)break;chunks.push(rest.slice(0,cut+(rest[cut]===','?1:0)).trim());rest=rest.slice(cut+1).trim();}
  if(rest)chunks.push(rest);
 }
 return chunks;
}
