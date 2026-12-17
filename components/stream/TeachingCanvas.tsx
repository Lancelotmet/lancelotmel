'use client';
import {useState} from 'react';
import type {UnitSpec} from '@/lib/stream/learning-types';
import {teachingGuide} from '@/lib/stream/teaching-guides';
import LearningIllustration from './LearningIllustration';
import EvidenceDiagram from './EvidenceDiagram';
import {spokenText} from '@/lib/stream/voice-selection';
import s from './learning.module.css';

export function UnitOrientation({unit}:{unit:UnitSpec}){
 const guide=teachingGuide(unit.id);
 return <div className={s.missionBanner}><LearningIllustration kind={guide?.visual||'route'}/><div><p className={s.eyebrow}>{unit.kind==='capsule'?'Una estrategia que puedes probar':'Tu misión en esta clase'}</p><h2>{guide?.question||'Una estrategia para esta situación'}</h2><p>{unit.kind==='capsule'?unit.scenario:unit.goal}</p><div className={s.missionTags}><span>{unit.activities.length} actividades</span><span>Reanudable</span><span>{unit.minutes} min orientativos</span></div></div></div>;
}
export function TeachingCanvas({unit,onPlay}:{unit:UnitSpec;onPlay?:(text:string)=>void}){
 const guide=teachingGuide(unit.id),[selected,setSelected]=useState(0),[example,setExample]=useState(0),[visible,setVisible]=useState(true);
 const examples=unit.steps.flatMap(st=>'example'in st&&st.example?[st.example]:[]);
 const labels=guide?.route||['Comprender','Probar','Transferir'];
 const concept=unit.steps.find(st=>st.kind==='explanation'),model=unit.steps.find(st=>st.kind==='worked-example');
 const notes=guide?.notes||[concept&&'text'in concept?concept.text:unit.goal,model&&'text'in model?model.text:unit.learningGoal,unit.activities.at(-1)?.items[0]?.prompt||unit.learningGoal];
 return <section className={s.teachingCanvas} aria-label="Mapa de la idea"><p className={s.eyebrow}>{unit.kind==='english'?'Inglés en contexto':'Mira cómo se conecta'}</p><h3>{guide?.question||'Una idea, una prueba y una aplicación'}</h3><p>{unit.kind==='english'?'Compara la forma, escucha el ejemplo y úsalo en las actividades.':'Abre cada decisión para entender qué debes observar.'}</p><div className={s.decisionRail}>{labels.map((label,i)=><button key={label} type="button" aria-pressed={selected===i} aria-controls={'decision-'+unit.id} onClick={()=>setSelected(i)}><span>{i+1}</span><strong>{label}</strong></button>)}</div><div id={'decision-'+unit.id} className={s.decisionDetail} role="status"><span className={s.badge}>{labels[selected]}</span><p>{notes[selected]}</p></div>
 {examples.length>0&&<div className={s.exampleExplorer}><div className={s.actions}>{examples.map((_,i)=><button className={s.button} type="button" aria-pressed={example===i} key={i} onClick={()=>{setExample(i);setVisible(true);}}>Ejemplo {i+1}</button>)}<button className={s.button} type="button" onClick={()=>setVisible(!visible)}>{visible?'Ocultar para recordar':'Volver a ver el ejemplo'}</button></div>{visible?<><p className={s.exampleSentence} lang="en">{examples[example].en}</p><p>{examples[example].es}</p></>:<p className={s.recallPrompt}>Intenta decir o escribir mentalmente qué comunica el ejemplo. Después vuelve a mostrarlo y compara. Esta pausa no califica tu memoria.</p>}</div>}
 {unit.kind==='english'&&visible&&examples[example]&&onPlay&&<button className={s.button} type="button" onClick={()=>onPlay(spokenText(examples[example].en))}>Escuchar ejemplo en inglés</button>}
 {guide&&<dl className={s.glossary}>{guide.glossary.map(([en,es])=><div key={en}><dt lang="en">{en}</dt><dd>{es}</dd></div>)}</dl>}
 {unit.id==='C1-03'&&<EvidenceDiagram/>}</section>;
}
export function ContextNotebook({unit}:{unit:UnitSpec}){
 const guide=teachingGuide(unit.id);
 return <details className={s.contextNotebook}><summary>Consultar la situación y el vocabulario de la clase</summary><p className={s.small}>Estos son los datos de partida. Si el caso actual introduce otra situación, usa los datos de esa consigna.</p>{unit.scenario.split(/\n\s*\n/).map((p,i)=><p key={i}>{p}</p>)}{guide&&<dl className={s.glossary}>{guide.glossary.map(([en,es])=><div key={en}><dt lang="en">{en}</dt><dd>{es}</dd></div>)}</dl>}</details>;
}
