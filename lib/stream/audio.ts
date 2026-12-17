import data from './audio-manifest.json';
import {findRecordedClip} from './recorded-voice';
export type AudioWord={text:string;start:number;end:number};
export type AudioClip={src:string;voice:string;speaker:string;text:string;from:number;to:number;words:AudioWord[]};
export const audioClips:Record<string,AudioClip>=data.clips;
export function clipForLine(episode:string,index:number){return audioClips[episode+'-'+index];}
export function clipForText(text:string){return findRecordedClip(Object.values(audioClips),text);}
export function wordAtTime(words:AudioWord[],seconds:number){return words.findIndex(w=>seconds>=w.start&&seconds<w.end);}
