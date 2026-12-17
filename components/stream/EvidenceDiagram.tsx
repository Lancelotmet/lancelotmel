'use client';
import {useState} from 'react';
import s from './learning.module.css';
export default function EvidenceDiagram(){
 const [day,setDay]=useState<'monday'|'tuesday'>('monday');
 return <figure className={s.evidenceDiagram}><figcaption><strong>Lo que registra el caso</strong><p>Mensajes ilegibles de 40 enviados cada día. Datos ficticios de esta clase.</p></figcaption><button type="button" aria-pressed={day==='monday'} onClick={()=>setDay('monday')}><span>Lunes</span><span className={s.dataBarTrack}><span style={{width:'30%'}}/></span><b>12 / 40</b></button><button type="button" aria-pressed={day==='tuesday'} onClick={()=>setDay('tuesday')}><span>Martes</span><span className={s.dataBarTrack}><span style={{width:'10%'}}/></span><b>4 / 40</b></button><div className={s.decisionDetail} role="status"><b>{day==='monday'?'Lunes: filtro apagado; interferencia alta.':'Martes: filtro encendido; interferencia más baja.'}</b><p>Cambiaron dos condiciones. La diferencia observada es real en el registro; este gráfico no permite atribuirla solo al filtro.</p></div><p className={s.small}>Las barras usan el mismo total de 40. Selecciona un día para consultar las condiciones; no representan eficacia causal.</p></figure>;
}
