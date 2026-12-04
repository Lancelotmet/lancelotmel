'use client';

import {useEffect,useRef,useState} from 'react';
import {agendaWeeks,bookingChoice,colombiaMonday,initialAgendaWeek,type AgendaLesson,type AgendaReservation,type AgendaSession} from '@/lib/academy/scheduling';
import styles from './WeeklyScheduler.module.css';

const date=(value:string)=>new Intl.DateTimeFormat('es-CO',{timeZone:'America/Bogota',day:'numeric',month:'long'}).format(new Date(value.length===10?value+'T12:00:00-05:00':value));
const day=(value:string)=>new Intl.DateTimeFormat('es-CO',{timeZone:'America/Bogota',weekday:'long',day:'numeric',month:'short'}).format(new Date(value));
const time=(value:string)=>new Intl.DateTimeFormat('es-CO',{timeZone:'America/Bogota',hour:'numeric',minute:'2-digit'}).format(new Date(value));
const range=(s:AgendaSession)=>`${day(s.starts_at)} · ${time(s.starts_at)} – ${time(s.ends_at)}`;
type Props={enrollment:{id:string;status:string};lessons:AgendaLesson[];sessions:AgendaSession[];reservations:AgendaReservation[];attendedIds:string[];serverNow:string;busy:boolean;onRefresh:()=>Promise<void>;onSave:(body:unknown)=>Promise<unknown>};

export function WeeklyScheduler({enrollment,lessons,sessions,reservations,attendedIds,serverNow,busy,onRefresh,onSave}:Props) {
  const weeks=agendaWeeks(lessons);
  const [week,setWeek]=useState(()=>initialAgendaWeek(weeks,Date.parse(serverNow)));
  const [draft,setDraft]=useState<Record<string,string>>({});
  const [now,setNow]=useState(Date.parse(serverNow));
  const [saving,setSaving]=useState(false),[notice,setNotice]=useState('');
  const submitting=useRef(false);
  useEffect(()=>{
    const anchor=performance.now(),server=Date.parse(serverNow);
    const tick=()=>setNow(server+performance.now()-anchor);
    tick();const timer=setInterval(tick,1000);return()=>clearInterval(timer);
  },[serverNow]);
  const weeksKey=weeks.join(',');
  useEffect(()=>{if(!weeks.includes(week))setWeek(initialAgendaWeek(weeks,Date.parse(serverNow)));},[weeksKey,week,serverNow]);
  const weekly=lessons.filter(l=>l.week_of===week).sort((a,b)=>a.number-b.number);
  const originalFor=(id:string)=>sessions.find(s=>s.id===reservations.find(r=>r.lesson_id===id)?.session_id);
  const choices=weekly.map(l=>({lesson:l,original:originalFor(l.id),chosen:sessions.find(s=>s.id===(draft[l.id]||originalFor(l.id)?.id))}));
  const changes=choices.filter(x=>x.chosen&&x.chosen.id!==x.original?.id);
  const invalid=changes.some(x=>!bookingChoice(x.chosen!,x.original,enrollment.status==='active',attendedIds.includes(x.lesson.id),now).allowed);
  const confirmed=choices.filter(x=>x.original?.status==='available').length;
  const nextWeek=colombiaMonday(now+7*86400000);
  const disabled=busy||saving;
  function choose(lessonId:string,sessionId:string){setDraft(d=>({...d,[lessonId]:sessionId}));setNotice('');}
  async function save(){
    if(submitting.current||disabled||!changes.length||invalid)return;
    submitting.current=true;setSaving(true);setNotice('');
    try{
      const result=await onSave({action:'reserveWeek',enrollmentId:enrollment.id,weekOf:week,sessionIds:changes.map(x=>x.chosen!.id)});
      if(result){setDraft(d=>Object.fromEntries(Object.entries(d).filter(([id])=>!weekly.some(l=>l.id===id))));setNotice('Agenda guardada. Tus horarios aparecen como reservas confirmadas.');}
      else{setNotice('No pudimos confirmar la selección. Revisa las reservas y los cupos actualizados antes de volver a intentar.');await onRefresh();}
    }finally{setSaving(false);submitting.current=false;}
  }
  return <section className={styles.scheduler} aria-labelledby="agenda-title" aria-busy={saving}>
    <header className={styles.heading}><div><p className="ac-eyebrow">TUS TRES ENCUENTROS DE LA SEMANA</p><h2 id="agenda-title">Hazle espacio a tu inglés.</h2><p>Elige un horario para cada clase y confirma tu semana en un solo paso. Las repeticiones son alternativas del mismo contenido.</p></div><div className={styles.timezone}><span aria-hidden="true">◷</span><strong>Hora de Colombia</strong><span>America/Bogota · Google Meet</span></div></header>
    <div className={styles.rules}><p><strong>Planea con tiempo.</strong> Reservas la semana siguiente durante la semana anterior, de lunes a domingo.</p><p><strong>Cambia hasta 24 horas antes.</strong> Deben faltar al menos 24 horas para ambas sesiones y quedar cupo. Máximo 20 personas por sesión.</p></div>
    {!weeks.length?<div className="ac-empty"><h3>Tu calendario está por llegar.</h3><p>El centro todavía no ha publicado las clases de tu cohorte. Aquí podrás elegir tus horarios cuando estén disponibles.</p></div>:<>
      <div className={styles.weekbar}><label className="ac-field">Semana de clases<select value={week} disabled={disabled} onChange={ev=>{setWeek(ev.target.value);setNotice('');}}>{weeks.map(w=><option key={w} value={w}>Semana del {date(w)}{w===nextWeek?' · reservas abiertas':''}</option>)}</select></label><button type="button" className="ac-button ac-outline ac-small" disabled={disabled} onClick={()=>void onRefresh()}>Actualizar cupos</button><p aria-live="polite"><strong>{confirmed} de {weekly.length}</strong> clases reservadas</p></div>
      {week!==nextWeek&&<p className={styles.windowNote}>{week>nextWeek?'Las reservas de esta semana aún no están abiertas. Puedes consultar los horarios publicados.':'La reserva inicial de esta semana ya cerró. Puedes cambiar tus reservas si se cumplen las 24 horas. Para primera semana, matrícula tardía o una sesión cancelada, contacta al centro.'}</p>}
      {enrollment.status!=='active'&&<p role="status" className="ac-status">Tu matrícula debe estar activa para reservar o cambiar horarios.</p>}
      <div className={styles.classes}>{choices.map(({lesson,original,chosen})=>{
        const options=sessions.filter(s=>s.lesson_id===lesson.id).sort((a,b)=>a.starts_at.localeCompare(b.starts_at));
        const attended=attendedIds.includes(lesson.id),changed=chosen&&chosen.id!==original?.id;
        return <fieldset className={styles.classCard} key={lesson.id}><legend><span>CLASE {lesson.number}</span><strong>{lesson.title===`Clase ${lesson.number}`?['Conecta y explora','Juega y resuelve','Ponlo en el mundo'][lesson.number-1]:lesson.title}</strong></legend>
          {lesson.unit&&<p className={styles.unit}>{lesson.unit}</p>}
          {original?<div className={styles.current}><strong>{original.status==='cancelled'?'Tu sesión fue cancelada':attended?'Asistencia confirmada':'Tu reserva confirmada'}</strong><span>{range(original)}</span>{!attended&&original.status!=='cancelled'&&<small>Cambios hasta el {day(new Date(Date.parse(original.starts_at)-86400000).toISOString())} a las {time(new Date(Date.parse(original.starts_at)-86400000).toISOString())}, si la nueva sesión también cumple las 24 horas.</small>}</div>:<p className={styles.prompt}>Selecciona el horario que te funciona.</p>}
          <div className={styles.options}>{options.map(s=>{
            const state=bookingChoice(s,original,enrollment.status==='active',attended,now);
            const selected=chosen?.id===s.id;
            return <label key={s.id} className={`${styles.option} ${selected?styles.selected:''} ${!state.allowed&&!state.selected?styles.unavailable:''}`}>
              <input type="radio" name={`agenda-${lesson.id}`} value={s.id} checked={selected} disabled={disabled||(!state.allowed&&!state.selected)||state.selected&&!changed} onChange={()=>choose(lesson.id,s.id)}/>
              <span><strong>{day(s.starts_at)}</strong><span>{time(s.starts_at)} – {time(s.ends_at)}</span><small>{state.selected?'Tu reserva':`${state.remaining} de ${Math.min(20,s.capacity)} cupos libres`}{selected&&!state.selected?' · Seleccionada, sin confirmar':''}</small>{state.reason&&!state.selected&&<em>{state.reason}</em>}</span>
            </label>;
          })}</div>
          {!options.length&&<p className="ac-empty">Aún no hay horarios publicados para esta clase.</p>}
        </fieldset>;
      })}</div>
      <section className={styles.review} aria-labelledby="agenda-review"><div><p className="ac-eyebrow">REVISA Y CONFIRMA</p><h3 id="agenda-review">Tu semana, a tu ritmo.</h3><p>Seleccionar un horario todavía no aparta el cupo. Al confirmar revisamos la disponibilidad de todas tus clases.</p><ul>{choices.map(({lesson,chosen,original})=><li key={lesson.id}><strong>Clase {lesson.number}</strong><span>{chosen?range(chosen):'Falta elegir horario'}</span><small>{chosen?.id!==original?.id?'Pendiente de confirmar':original?(original.status==='cancelled'?'Sesión cancelada':'Reserva confirmada'):'Sin reserva'}</small></li>)}</ul></div><div className={styles.confirm}><p><strong>{changes.length}</strong> {changes.length===1?'horario por confirmar':'horarios por confirmar'}</p><button className="ac-button" disabled={disabled||!changes.length||invalid} onClick={()=>void save()}>{saving?'Confirmando…':confirmed+changes.filter(x=>!x.original).length===weekly.length&&changes.length?'Confirmar mi semana':'Confirmar selección'}</button><button className="ac-button ac-outline" disabled={disabled||!changes.length} onClick={()=>{setDraft(d=>Object.fromEntries(Object.entries(d).filter(([id])=>!weekly.some(l=>l.id===id))));setNotice('Selección descartada. Tus reservas confirmadas se conservan.');}}>Descartar selección</button>{invalid&&<p role="alert">Un horario seleccionado ya no está disponible para reservar o cambiar. Elige otra opción.</p>}<small>Si alguna reserva falla, no se guarda ningún cambio del conjunto. También puedes confirmar una o dos clases y completar la semana después.</small></div></section>
      {notice&&<p className="ac-status" role="status">{notice}</p>}
    </>}
    <p className={styles.footer}>El enlace de Google Meet aparece en «Mis clases» desde 24 horas antes de cada sesión. Tu material se habilita después de que el docente confirme tu asistencia.</p>
  </section>;
}
