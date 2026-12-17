'use client';
import {useEffect,useRef,useState} from 'react';
import {wordAtTime,type AudioClip} from '@/lib/stream/audio';
import {chooseBrowserVoice} from '@/lib/stream/practice';

export function useLessonAudio(){
 const [playing,setPlaying]=useState(false),[paused,setPaused]=useState(false),[wordIndex,setWordIndex]=useState(-1),[status,setStatus]=useState(''),[voices,setVoices]=useState<SpeechSynthesisVoice[]>([]);
 const source=useRef<'file'|'tts'>('tts');
 const audio=useRef<HTMLAudioElement|null>(null),epoch=useRef(0),frame=useRef(0),gap=useRef<ReturnType<typeof setTimeout>|null>(null),utterance=useRef<SpeechSynthesisUtterance|null>(null),watchdog=useRef<ReturnType<typeof setTimeout>|null>(null);
 function stop(){
  epoch.current++;if(gap.current)clearTimeout(gap.current);if(watchdog.current)clearTimeout(watchdog.current);gap.current=null;cancelAnimationFrame(frame.current);
  if(audio.current){audio.current.onended=null;audio.current.onerror=null;audio.current.pause();}
  window.speechSynthesis?.cancel();setPlaying(false);setPaused(false);setWordIndex(-1);
 }
 function pause(){if(!playing)return;if(source.current==='file')audio.current?.pause();else window.speechSynthesis?.pause();setPlaying(false);setPaused(true);setStatus('Audio en pausa. Puedes continuar o repetir el segmento.');}
 function resume(){if(!paused)return;if(source.current==='file'){void audio.current?.play().then(()=>{setPlaying(true);setPaused(false);setStatus('Reproduciendo el segmento.');}).catch(()=>setStatus('No se pudo continuar. Puedes repetir el segmento o leer el texto.'));}else{window.speechSynthesis?.resume();setPlaying(true);setPaused(false);setStatus('Reproduciendo con la voz del navegador.');}}
 useEffect(()=>{const refresh=()=>setVoices(window.speechSynthesis?.getVoices()||[]);refresh();window.speechSynthesis?.addEventListener('voiceschanged',refresh);return()=>{epoch.current++;if(gap.current)clearTimeout(gap.current);cancelAnimationFrame(frame.current);audio.current?.pause();window.speechSynthesis?.cancel();window.speechSynthesis?.removeEventListener('voiceschanged',refresh);};},[]);
 useEffect(()=>{const hidden=()=>{if(document.hidden)stop();};document.addEventListener('visibilitychange',hidden);return()=>{document.removeEventListener('visibilitychange',hidden);if(watchdog.current)clearTimeout(watchdog.current);};},[]);
 function play({clip,text,speaker,speed,onEnd,onStart,lang='en-US'}:{clip?:AudioClip;text:string;speaker:string;speed:number;onEnd?:()=>void;onStart?:()=>void;lang?:string}){
  stop();const token=epoch.current;
  const finish=()=>{if(token!==epoch.current)return;if(watchdog.current)clearTimeout(watchdog.current);audio.current?.pause();cancelAnimationFrame(frame.current);setPlaying(false);setWordIndex(-1);setStatus('Frase terminada. Puedes repetirla.');if(onEnd)gap.current=setTimeout(()=>{if(token===epoch.current)onEnd();},280);};
  watchdog.current=setTimeout(()=>{if(token===epoch.current){stop();setStatus('El audio no respondió a tiempo. Puedes reintentar o leer el texto.');}},15000);
  const started=()=>{if(watchdog.current)clearTimeout(watchdog.current);onStart?.();};
  if(clip){
   source.current='file';
   const a=audio.current??(audio.current=new Audio());a.preload='auto';a.playbackRate=speed;a.preservesPitch=true;
   a.src=clip.src;a.currentTime=clip.from;
   let finished=false;
   const end=()=>{if(finished)return;finished=true;finish();};
   const tick=()=>{if(token!==epoch.current)return;if(a.currentTime>=clip.to){end();return;}setWordIndex(wordAtTime(clip.words,a.currentTime));frame.current=requestAnimationFrame(tick);};
   a.onended=end;a.onerror=()=>{if(token!==epoch.current)return;cancelAnimationFrame(frame.current);setPlaying(false);setWordIndex(-1);setStatus('No se pudo cargar el audio. Revisa tu conexión y pulsa reproducir de nuevo.');};
   setStatus('Cargando la voz de '+speaker+'…');
   void a.play().then(()=>{if(token!==epoch.current)return;started();setPlaying(true);setStatus('Escuchando a '+speaker+' · voz natural grabada');frame.current=requestAnimationFrame(tick);}).catch(()=>{if(token!==epoch.current)return;setPlaying(false);setStatus('Pulsa reproducir para habilitar el audio en este navegador.');});
  }else{
   source.current='tts';
   if(!window.speechSynthesis){if(watchdog.current)clearTimeout(watchdog.current);setStatus('La voz de este personaje necesita un navegador con síntesis de voz. El texto sigue disponible.');return;}
   const u=new SpeechSynthesisUtterance(text);utterance.current=u;u.lang=lang;u.rate=speed;
   const available=window.speechSynthesis.getVoices();u.voice=lang.startsWith('en')?chooseBrowserVoice(available,speaker):available.find(v=>v.lang.startsWith(lang.slice(0,2)))||null;
   if(!u.voice||!u.voice.lang.startsWith(lang.slice(0,2))){if(watchdog.current)clearTimeout(watchdog.current);setStatus('No hay una voz disponible en este idioma. Puedes reintentar o leer el texto.');return;}
   u.lang=u.voice.lang;
   u.onstart=()=>{if(token!==epoch.current)return;started();setPlaying(true);setStatus('Escuchando a '+speaker+' · voz del navegador');};
   u.onboundary=event=>{if(token===epoch.current&&event.name==='word')setWordIndex(text.slice(0,event.charIndex).split(' ').length-1);};
   u.onend=finish;u.onerror=()=>{if(token!==epoch.current)return;setPlaying(false);setWordIndex(-1);setStatus('La voz del navegador no respondió. Puedes volver a intentarlo o leer la intervención.');};
   window.speechSynthesis.speak(u);
  }
 }
 return {playing,paused,wordIndex,status,setStatus,play,stop,pause,resume,voices};
}
