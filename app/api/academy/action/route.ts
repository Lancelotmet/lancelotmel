import { NextRequest,NextResponse } from 'next/server';
import { z } from 'zod';
import { AcademyError,checked,required,db,failure,identity,ownedEnrollment,rpc,sameOrigin } from '@/lib/academy/server';
export async function POST(req:NextRequest) {try {
 sameOrigin(req); const user=await identity(req);
 const v=z.object({action:z.enum(['reserve','reserveWeek','exam','progress','profile']),enrollmentId:z.uuid(),sessionId:z.uuid().optional(),weekOf:z.iso.date().optional(),sessionIds:z.array(z.uuid()).min(1).max(3).optional(),examId:z.uuid().optional(),examAction:z.enum(['start','save','submit']).optional(),answers:z.record(z.string().max(80),z.string().max(2000)).optional(),resourceId:z.uuid().optional(),progress:z.number().int().min(0).max(100).optional(),state:z.record(z.string(),z.unknown()).optional(),phone:z.string().regex(/^\+[1-9][0-9\s()-]{7,20}$/).optional()}).parse(await req.json());
 const e=await ownedEnrollment(v.enrollmentId,req);
 if(v.action==='reserve') {
  if(!v.sessionId)throw new AcademyError('Selecciona una sesión.');
  return NextResponse.json({id:await rpc('lm_reserve',{p_actor:user.id,p_enrollment:e.id,p_session:v.sessionId})});
 }
 if(v.action==='reserveWeek') {
  if(!v.weekOf||!v.sessionIds?.length||new Set(v.sessionIds).size!==v.sessionIds.length)throw new AcademyError('Revisa la semana y los horarios seleccionados.');
  const result=await rpc('lm_reserve_week',{p_actor:user.id,p_enrollment:e.id,p_week:v.weekOf,p_sessions:v.sessionIds});
  return NextResponse.json({...result,message:'Tu agenda quedó guardada. Consulta las reservas confirmadas de esta semana.'});
 }
 if(v.action==='exam') return NextResponse.json(await rpc('lm_exam_action',{p_actor:user.id,p_enrollment:e.id,p_exam:v.examId,p_action:v.examAction,p_answers:v.answers||{}}));
 if(v.action==='profile'&&v.phone) {checked(await db().from('lm_enrollments').update({phone:v.phone}).eq('id',e.id)); return NextResponse.json({saved:true});}
 if(v.action==='progress') {
  const r=required(await db().from('lm_resources').select('lesson_id,published').eq('id',v.resourceId!).single());
  const allowed=await rpc('lm_has_resource',{p_user:user.id,p_resource:v.resourceId});
  if(!allowed||!r.published) throw new AcademyError('Actividad no habilitada.',403);
  if(v.state&&JSON.stringify(v.state).length>65536)throw new AcademyError('El avance supera el tamaño permitido.');
  const lesson=required(await db().from('lm_lessons').select('cohort_id').eq('id',r.lesson_id).single());
  if(lesson.cohort_id!==e.cohort_id)throw new AcademyError('Actividad fuera de tu matrícula.',403);
  checked(await db().from('lm_activity_progress').upsert({enrollment_id:e.id,resource_id:v.resourceId,progress:v.progress||0,...(v.state?{result:v.state}:{}),updated_at:new Date().toISOString()}));
  return NextResponse.json({saved:true});
 }
 throw new AcademyError('Acción no válida.');
}catch(e){return failure(e);}}
