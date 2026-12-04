'use client';
import {useEffect,useRef,useState} from 'react';
import type {SupportLine} from '@/lib/support/schema';
import styles from './support.module.css';
type Props={lines:SupportLine[];rate?:number;spanish?:boolean;initialLineId?:string;adminPreview?:boolean;publicSample?:boolean;onPreference?:(p:{rate?:number;spanish?:boolean})=>void;onPosition?:(lineId:string)=>void;turns?:string[]};
export function AudioPlayer({lines,rate:initialRate=1,spanish:initialSpanish=true,initialLineId,adminPreview=false,publicSample=false,onPreference,onPosition,turns=[]}:Props){
 const [index,setIndex]=useState(0),[segment,setSegment]=useState(-1),[status,setStatus]=useState('idle'),[error,setError]=useState(''),[rate,setRate]=useState(initialRate),[spanish,setSpanish]=useState(initialSpanish),[mode,setMode]=useState('follow');
 const seq=useRef(0),playing=useRef(false),audio=useRef<HTMLAudioElement|null>(null),current=useRef({index:0,segment:0});
 useEffect(()=>{const i=lines.findIndex(l=>l.id===initialLineId);if(i>=0){setIndex(i);current.current={index:i,segment:0};}},[]);
 function stop(){seq.current++;playing.current=false;window.speechSynthesis?.cancel();audio.current?.pause();setSegment(-1);setStatus('idle');}
 useEffect(()=>()=>{seq.current++;playing.current=false;window.speechSynthesis?.cancel();audio.current?.pause();},[]);
 useEffect(()=>{function hide(){if(document.hidden&&playing.current){playing.current=false;seq.current++;window.speechSynthesis?.cancel();audio.current?.pause();setSegment(-1);setStatus('paused');}}document.addEventListener('visibilitychange',hide);return()=>document.removeEventListener('visibilitychange',hide);},[]);
 async function play(at=index,part=0,one=false,resume=false){
  const resumeTime=resume&&audio.current&&!lines[at].audioRef.startsWith('browser:')?audio.current.currentTime:undefined;
  stop();setError('');setIndex(at);current.current={index:at,segment:part};onPosition?.(lines[at].id);
  if(mode==='turn'&&turns.includes(lines[at].id)&&!one){setStatus('turn');return;}
  playing.current=true;const token=seq.current;setStatus('playing');const line=lines[at];
  const next=()=>{if(token!==seq.current||!playing.current)return;setSegment(-1);if(one||at===lines.length-1){playing.current=false;setStatus('idle');}else void play(at+1);};
  if(!line.audioRef.startsWith('browser:')){
   const a=new Audio(`/api/academy/support/media/${line.audioRef}${adminPreview?'?preview=1':''}`);audio.current=a;a.playbackRate=rate;
   a.ontimeupdate=()=>{if(token!==seq.current)return;setSegment(line.segments.findIndex(s=>s.start!==undefined&&s.end!==undefined&&a.currentTime>=s.start&&a.currentTime<s.end));};
   a.onended=next;a.onerror=()=>{if(token===seq.current){playing.current=false;setStatus('idle');setError('No se pudo reproducir el audio. Puedes seguir el texto y avanzar por intervenciones.');}};
   if(resumeTime!==undefined)a.currentTime=resumeTime;else if(line.segments[part]?.start!==undefined)a.currentTime=line.segments[part].start!;
   try{await a.play();}catch{a.onerror?.(new Event('error'));}return;
  }
  if(!('speechSynthesis' in window)){playing.current=false;setStatus('idle');setError('Este navegador no ofrece síntesis de voz. Usa el texto y la navegación por intervenciones.');return;}
  const say=(n:number)=>{
   if(token!==seq.current||!playing.current)return;
   const utterance=new SpeechSynthesisUtterance(line.segments[n].en);utterance.lang='en-GB';utterance.rate=rate;
   const voices=window.speechSynthesis.getVoices();const voice=voices.find(v=>v.lang==='en-GB')||voices.find(v=>v.lang.startsWith('en'));if(voice)utterance.voice=voice;
   utterance.onstart=()=>{if(token===seq.current){current.current={index:at,segment:n};setSegment(n);setStatus('playing');}};
   utterance.onend=()=>{if(token!==seq.current)return;setSegment(-1);if(n+1<line.segments.length)say(n+1);else next();};
   utterance.onerror=e=>{if(token===seq.current&&!['canceled','interrupted'].includes(e.error)){playing.current=false;setStatus('idle');setSegment(-1);setError('La voz no está disponible. Reintenta o sigue la conversación de forma manual.');}};
   window.speechSynthesis.speak(utterance);
  };say(part);
 }
 function pause(){playing.current=false;seq.current++;window.speechSynthesis?.cancel();audio.current?.pause();setSegment(-1);setStatus('paused');}
 const line=lines[index];
 return <section className={styles.audio} aria-label="Reproductor bilingüe">
  <p className={styles.caption}>{lines.every(l=>l.audioRef.startsWith('browser:'))?'Voz del navegador · calidad según dispositivo · sincronización por frases':'Audio con marcas de frase'} · No se inicia automáticamente.</p>
  <div className={styles.controls}>
   <button onClick={()=>status==='playing'?pause():void play(current.current.index,current.current.segment,false,status==='paused')}>{status==='playing'?'Pausar':status==='paused'?'Retomar frase':'Reproducir'}</button>
   <button onClick={()=>{stop();setIndex(0);current.current={index:0,segment:0};}}>Reiniciar</button>
   <label>Velocidad<select value={rate} onChange={e=>{pause();const r=Number(e.target.value);setRate(r);onPreference?.({rate:r});}}><option value={.75}>Reducida · 0,75×</option><option value={1}>Normal · 1×</option></select></label>
   <label>Modo<select value={mode} onChange={e=>{stop();setMode(e.target.value);}}><option value="follow">Escucha y sigue</option>{turns.length>0&&<option value="turn">Completa tu turno</option>}</select></label>
   <label className={styles.check}><input type="checkbox" checked={spanish} onChange={e=>{setSpanish(e.target.checked);onPreference?.({spanish:e.target.checked});}}/>Ver ambos idiomas</label>
  </div>
  {error&&<p className={styles.error} role="alert">{error}</p>}
  {status==='paused'&&<p role="status">En pausa. {line.audioRef.startsWith('browser:')?'La voz del navegador retomará desde el comienzo de la frase; no permite buscar un segundo exacto.':'El audio grabado retomará desde la posición en que lo pausaste.'}</p>}
  {status==='turn'&&<div className={styles.feedback} role="status"><strong>Tu turno: {line.speaker}</strong><p>Intenta decir la intervención en voz alta. Puedes consultar ambos idiomas y escuchar el modelo.</p><button onClick={()=>void play(index,0,true)}>Escuchar el modelo</button><button onClick={()=>index+1<lines.length?void play(index+1):setStatus('idle')}>Ya practiqué: continuar</button></div>}
  <ol className={styles.dialogue}>{lines.map((l,i)=><li key={l.id} className={i===index?styles.currentLine:''}><div className={styles.lineHeading}><strong>{l.speaker}</strong><button aria-label={`Repetir intervención ${i+1} de ${l.speaker}`} onClick={()=>void play(i,0,true)}>Escuchar {i+1}</button><button aria-label={`Ir a intervención ${i+1}`} onClick={()=>{stop();setIndex(i);current.current={index:i,segment:0};onPosition?.(l.id);}}>Ir aquí</button></div>{l.segments.map((s,j)=><div key={s.id} className={i===index&&j===segment?styles.speaking:styles.phrase}><p lang="en">{s.en}</p>{spanish&&<p lang="es">{s.es}</p>}</div>)}</li>)}</ol>
  <p className={styles.caption}>{publicSample?'Escucha a tu ritmo. Puedes pausar, repetir una intervención o seguir el texto sin audio. Esta muestra no guarda progreso en el portal.':'El resaltado sigue los eventos reales de la voz o las marcas verificadas de la grabación. No se simula precisión por palabra. La voz del navegador retoma una frase completa; las grabaciones conservan su posición.'}</p>
 </section>;
}
export function SayButton({text}:{text:string}){const [error,setError]=useState('');useEffect(()=>()=>window.speechSynthesis?.cancel(),[]);return <><button type="button" onClick={()=>{if(!window.speechSynthesis){setError('Audio no disponible: usa el texto del ejemplo.');return;}window.speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.lang='en-GB';u.rate=.85;u.onerror=()=>setError('No se pudo reproducir. Reintenta en un navegador con voz inglesa.');window.speechSynthesis.speak(u);}}>Escuchar ejemplo</button>{error&&<small role="status">{error}</small>}</>;}
