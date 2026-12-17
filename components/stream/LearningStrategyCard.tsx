'use client';
import {legacySupport} from '@/lib/stream/legacy-learning-links';
import {learningLayer,strategies} from '@/lib/stream/learning-strategies';
import s from './learning.module.css';
export default function LearningStrategyCard({entry}:{entry:{id:string;skill:string;engine?:string}}){const support=legacySupport(entry.id);const layer=learningLayer(entry),strategy=strategies.find(s=>s.id===layer.strategyId)!;return <aside className={s.root}><details className={s.details}><summary>Apoyo para estudiar · opcional</summary><h2>{strategy.label}</h2><p>{strategy.when}</p><ol>{strategy.steps.map(step=><li key={step}>{step}</li>)}</ol><details><summary>Si esta estrategia no ayuda</summary><p>{strategy.change}</p><a href={`/portal/academico?modo=libre&unidad=${layer.capsuleId}`}>Practicar esta estrategia en una cápsula</a></details>{support&&<p><a href={'/portal/academico?modo=dirigido&unidad='+support.unitId}>Trabajar esta relación en una unidad completa</a></p>}</details></aside>;}
