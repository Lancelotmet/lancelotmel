'use client';
import {useCallback,useEffect,useRef,useState} from 'react';
import {clipForText,wordAtTime,type AudioClip} from '@/lib/stream/audio';
import {chooseBrowserVoice,spokenText,speechChunks,voiceQuality} from '@/lib/stream/voice-selection';

export type AudioRequest={clip?:AudioClip;text:string;speaker:string;speed:number;onEnd?:()=>void;onStart?:()=>void;lang?:string;browserOnly?:boolean};
let cancelActive:(()=>void)|null=null;
export const voicePreferenceKey=(lang:string)=>'lancelot:voice:'+lang.split('-')[0];
export function useLessonAudio(){
 const [playing,setPlaying]=useState(false),[paused,setPaused]=useState(false),[loading,setLoading]=useState(false),[failed,setFailed]=useState(false),[wordIndex,setWordIndex]=useState(-1),[status,setStatus]=useState(''),[voices,setVoices]=useState<SpeechSynthesisVoice[]>([]);
 const audio=useRef<HTMLAudioElement|null>(null),epoch=useRef(0),frame=useRef(0),timer=useRef<ReturnType<typeof setTimeout>|null>(null),source=useRef<'file'|'tts'>('tts'),utterance=useRef<SpeechSynthesisUtterance|null>(null),last=useRef<AudioRequest|null>(null),preferences=useRef<Record<string,string>>({});
 const stop=useCallback(()=>{
  epoch.current++;if(timer.current)clearTimeout(timer.current);cancelAnimationFrame(frame.current);
  if(audio.current){audio.current.onended=null;audio.current.onerror=null;audio.current.onplaying=null;audio.current.onwaiting=null;audio.current.pause();}
  if(cancelActive===stop){cancelActive=null;window.speechSynthesis?.cancel();}
  setLoading(false);setPlaying(false);setPaused(false);setFailed(false);setWordIndex(-1);setStatus('Audio detenido. Puedes repetirlo.');
 },[]);
 useEffect(()=>{
  const refresh=()=>setVoices(window.speechSynthesis?.getVoices()||[]);refresh();
  const hidden=()=>{if(document.hidden)stop();};
  window.speechSynthesis?.addEventListener('voiceschanged',refresh);document.addEventListener('visibilitychange',hidden);
  return()=>{stop();window.speechSynthesis?.removeEventListener('voiceschanged',refresh);document.removeEventListener('visibilitychange',hidden);};
 },[stop]);
 function pause(){if(!playing)return;if(source.current==='file')audio.current?.pause();else window.speechSynthesis?.pause();setPlaying(false);setPaused(true);setStatus('Audio en pausa. Puedes continuar o repetir.');}
 function resume(){
  if(!paused)return;
  if(source.current==='file')void audio.current?.play().then(()=>{setPlaying(true);setPaused(false);setStatus('Reproduciendo el audio.');}).catch(()=>{setStatus('No se pudo continuar. Pulsa Repetir o usa el texto.');});
  else{window.speechSynthesis?.resume();setPlaying(true);setPaused(false);setStatus('Reproduciendo la frase.');}
 }
 function play(request:AudioRequest){
  cancelActive?.();stop();cancelActive=stop;last.current=request;
  const {speaker,onEnd,onStart,lang='en-US',browserOnly=false}=request,text=spokenText(request.text,lang),speed=Math.min(1.5,Math.max(.65,request.speed));
  const token=epoch.current,valid=()=>token===epoch.current;let hasStarted=false;
  const fail=(message:string)=>{if(!valid())return;stop();setFailed(true);setStatus(message);};
  const finish=()=>{if(!valid())return;if(timer.current)clearTimeout(timer.current);audio.current?.pause();cancelAnimationFrame(frame.current);setPlaying(false);setPaused(false);setLoading(false);setWordIndex(-1);setStatus('Audio terminado. Puedes repetirlo.');if(onEnd)timer.current=setTimeout(()=>{if(valid())onEnd();},280);};
  const started=()=>{if(!valid())return;if(timer.current)clearTimeout(timer.current);setLoading(false);setPlaying(true);if(!hasStarted){hasStarted=true;onStart?.();}};
  const waiting=()=>{if(timer.current)clearTimeout(timer.current);timer.current=setTimeout(()=>fail('El audio no respondió a tiempo. Reintenta o usa el texto; tu respuesta se conserva.'),15000);};
  setLoading(true);setStatus('Preparando el audio…');waiting();
  const clip=browserOnly?undefined:request.clip||(lang.startsWith('en')?clipForText(text):undefined);
  if(clip){
   source.current='file';
   const a=audio.current??(audio.current=new Audio());a.preload='auto';a.playbackRate=speed;a.preservesPitch=true;a.src=clip.src;a.currentTime=clip.from;
   let finished=false;const end=()=>{if(finished)return;finished=true;finish();};
   const tick=()=>{if(!valid())return;if(a.currentTime>=clip.to){end();return;}setWordIndex(wordAtTime(clip.words,a.currentTime));frame.current=requestAnimationFrame(tick);};
   a.onended=end;a.onerror=()=>fail('No se pudo cargar el audio preparado. Reintenta o elige la voz de respaldo; el texto sigue disponible.');
   a.onwaiting=()=>{if(valid()){setLoading(true);setStatus('Esperando el audio. Puedes detenerlo o usar el texto.');waiting();}};
   a.onplaying=()=>{if(!valid())return;started();setStatus('Reproduciendo audio preparado · voz generada de '+clip.speaker);};
   void a.play().then(()=>{if(valid())frame.current=requestAnimationFrame(tick);}).catch(()=>fail('No se pudo iniciar el audio. Reintenta o usa el texto.'));
   return;
  }
  source.current='tts';
  if(!window.speechSynthesis){fail('Este navegador no ofrece voz. Puedes seguir con el texto.');return;}
  let preferred:string|undefined=preferences.current[lang.split('-')[0]];if(preferred===undefined)try{preferred=localStorage.getItem(voicePreferenceKey(lang))||undefined;}catch{}
  // Voice lists may arrive after the first click. Wait briefly without inventing a playback event.
  const speak=()=>{
   if(!valid())return;
   const available=window.speechSynthesis.getVoices(),voice=chooseBrowserVoice(available,speaker,lang,preferred);
   if(!voice){fail('No hay una voz disponible en este idioma. Reintenta o usa el texto.');return;}
   setVoices(available);
   const chunks=speechChunks(text);let offset=0;
   const say=(index:number)=>{
    if(!valid())return;if(index>=chunks.length){finish();return;}
    const chunk=chunks[index],start=text.indexOf(chunk,offset);offset=start+chunk.length;
    const u=new SpeechSynthesisUtterance(chunk);utterance.current=u;u.voice=voice;u.lang=voice.lang;u.rate=speed;u.pitch=1;u.volume=1;waiting();
    u.onstart=()=>{if(!valid())return;started();setStatus('Reproduciendo · '+voice.name+(voiceQuality(voice)<2?' · calidad del dispositivo':''));};
    u.onboundary=event=>{if(valid()&&event.name==='word')setWordIndex(text.slice(0,start+event.charIndex).trim().split(/\s+/).filter(Boolean).length);};
    u.onend=()=>{if(valid())say(index+1);};
    u.onerror=()=>fail('La voz no respondió. Puedes elegir otra voz, reintentar o usar el texto.');
    window.speechSynthesis.speak(u);
   };say(0);
  };
  if(window.speechSynthesis.getVoices().length)speak();else{if(timer.current)clearTimeout(timer.current);timer.current=setTimeout(speak,700);}
 }
 function retryWithBrowser(){if(last.current)play({...last.current,browserOnly:true});}
 function selectVoice(lang:string,uri:string){stop();preferences.current[lang]=uri;try{localStorage.setItem(voicePreferenceKey(lang),uri);setStatus('Voz seleccionada. Pulsa Probar voz para escucharla.');}catch{setStatus('Voz seleccionada para esta pantalla; no se pudo guardar la preferencia.');}}
 return {playing,paused,loading,failed,wordIndex,status,setStatus,play,stop,pause,resume,voices,retryWithBrowser,selectVoice,canRetry:!!last.current};
}
