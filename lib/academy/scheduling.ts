import {canReschedule, priorWeekWindow} from './rules';

export type AgendaLesson = {id:string;week_of:string;number:number;title:string;unit?:string};
export type AgendaSession = {id:string;lesson_id:string;starts_at:string;ends_at:string;status:string;capacity:number;occupied:number};
export type AgendaReservation = {id:string;lesson_id:string;session_id:string};

export function colombiaMonday(now:number) {
  const local=new Date(now-5*3600000);
  local.setUTCDate(local.getUTCDate()-(local.getUTCDay()+6)%7);
  return local.toISOString().slice(0,10);
}
export function agendaWeeks(lessons:AgendaLesson[]) {
  return [...new Set(lessons.map(l=>l.week_of))].sort();
}
export function initialAgendaWeek(weeks:string[],now:number) {
  const next=colombiaMonday(now+7*86400000);
  return weeks.includes(next)?next:weeks.find(w=>w>=colombiaMonday(now))||weeks.at(-1)||'';
}

/** Display guidance only. PostgreSQL validates time, ownership and capacity again. */
export function bookingChoice(session:AgendaSession,original:AgendaSession|undefined,active:boolean,attended:boolean,now:number) {
  const selected=original?.id===session.id;
  const remaining=Math.max(0,Math.min(20,session.capacity)-session.occupied);
  let reason='';
  if(!active)reason='Necesitas una matrícula activa para programar clases.';
  else if(attended)reason='Ya asististe a esta clase.';
  else if(session.status!=='available')reason='Sesión cancelada por el centro.';
  else if(Date.parse(session.starts_at)<=now)reason='Esta sesión ya comenzó.';
  else if(selected)return {allowed:false,selected,remaining,reason:'Reserva confirmada'};
  else if(!remaining)reason='Sin cupos. Elige otro horario.';
  else if(original&&!canReschedule(original.starts_at,session.starts_at,now))reason='Para cambiar deben faltar al menos 24 horas para la sesión original y la nueva.';
  else if(!original&&!priorWeekWindow(session.starts_at,now))reason='Puedes reservar durante la semana anterior. Para excepciones, contacta al centro.';
  return {allowed:!reason,selected,remaining,reason};
}
