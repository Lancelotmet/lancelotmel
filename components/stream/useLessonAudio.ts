'use client';
import {useEffect,useRef,useState} from 'react';
import {wordAtTime,type AudioClip} from '@/lib/stream/audio';
import {chooseBrowserVoice} from '@/lib/stream/practice';

export function useLessonAudio(){
 const [playing,setPlaying]=useState(false),[wordIndex,setWordIndex]=useState(-1),[status,setStatus]=useState(''),[voices,setVoices]=useState<SpeechSynthesisVoice[]>([]);
 const audio=useRef<HTMLAudioElement|null>(null),epoch=useRef(0),frame=useRef(0),gap=useRef<ReturnType<typeof setTimeout>|null>(null),utterance=useRef<SpeechSynthesisUtterance|null>(null);
 function stop(){
  epoch.current++;if(gap.current)clearTimeout(gap.current);gap.current=null;cancelAnimationFrame(frame.current);
  if(audio.current){audio.current.onended=null;audio.current.onerror=null;audio.current.pause();}
  window.speechSynthesis?.cancel();setPlaying(false);setWordIndex(-1);
 }
 useEffect(()=>{const refresh=()=>setVoices(window.speechSynthesis?.getVoices()||[]);refresh();window.speechSynthesis?.addEventListener('voiceschanged',refresh);return()=>{epoch.current++;if(gap.current)clearTimeout(gap.current);cancelAnimationFrame(frame.current);audio.current?.pause();window.speechSynthesis?.cancel();window.speechSynthesis?.removeEventListener('voiceschanged',refresh);};},[]);
 function play({clip,text,speaker,speed,onEnd}:{clip?:AudioClip;text:string;speaker:string;speed:number;onEnd?:()=>void}){
  stop();const token=epoch.current;
  const finish=()=>{if(token!==epoch.current)return;audio.current?.pause();cancelAnimationFrame(frame.current);setPlaying(false);setWordIndex(-1);setStatus('Frase terminada. Puedes repetirla.');if(onEnd)gap.current=setTimeout(()=>{if(token===epoch.current)onEnd();},280);};
  if(clip){
   const a=audio.current??(audio.current=new Audio());a.preload='auto';a.playbackRate=speed;a.preservesPitch=true;
   a.src=clip.src;a.currentTime=clip.from;
   let finished=false;
   const end=()=>{if(finished)return;finished=true;finish();};
   const tick=()=>{if(token!==epoch.current)return;if(a.currentTime>=clip.to){end();return;}setWordIndex(wordAtTime(clip.words,a.currentTime));frame.current=requestAnimationFrame(tick);};
   a.onended=end;a.onerror=()=>{if(token!==epoch.current)return;cancelAnimationFrame(frame.current);setPlaying(false);setWordIndex(-1);setStatus('No se pudo cargar el audio. Revisa tu conexión y pulsa reproducir de nuevo.');};
   setStatus('Cargando la voz de '+speaker+'…');
   void a.play().then(()=>{if(token!==epoch.current)return;setPlaying(true);setStatus('Escuchando a '+speaker+' · voz natural grabada');frame.current=requestAnimationFrame(tick);}).catch(()=>{if(token!==epoch.current)return;setPlaying(false);setStatus('Pulsa reproducir para habilitar el audio en este navegador.');});
  }else{
   if(!window.speechSynthesis){setStatus('La voz de este personaje necesita un navegador con síntesis de voz. El texto sigue disponible.');return;}
   const u=new SpeechSynthesisUtterance(text);utterance.current=u;u.lang='en-US';u.rate=speed;
   u.voice=chooseBrowserVoice(window.speechSynthesis.getVoices(),speaker);if(u.voice)u.lang=u.voice.lang;
   u.onstart=()=>{if(token!==epoch.current)return;setPlaying(true);setStatus('Escuchando a '+speaker+' · voz del navegador');};
   u.onboundary=event=>{if(token===epoch.current&&event.name==='word')setWordIndex(text.slice(0,event.charIndex).split(' ').length-1);};
   u.onend=finish;u.onerror=()=>{if(token!==epoch.current)return;setPlaying(false);setWordIndex(-1);setStatus('La voz del navegador no respondió. Puedes volver a intentarlo o leer la intervención.');};
   window.speechSynthesis.speak(u);
  }
 }
 return {playing,wordIndex,status,setStatus,play,stop,voices};
}
