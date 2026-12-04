import {NextRequest,NextResponse} from 'next/server';
import {z} from 'zod';
import {randomUUID} from 'node:crypto';
import {AcademyError,checked,db,failure,required,rpc,sameOrigin} from '@/lib/academy/server';
import {learnerState,metadata,publishedCatalog,publishedResource,resourceQuestions,supportIdentity} from '@/lib/support/server';
import {taxonomy} from '@/lib/support/schema';
import {grade} from '@/lib/support/grading';
const headers={'Cache-Control':'private, no-store'};
export async function GET(req:NextRequest){try{
 const user=await supportIdentity(req);const id=req.nextUrl.searchParams.get('id');
 if(id){const resource=await publishedResource(id);const questions=await resourceQuestions(resource);return NextResponse.json({resource,questions},{headers});}
 const [catalog,state,tags]=await Promise.all([publishedCatalog(),learnerState(user.id),db().from('lm_support_taxonomy').select('*').eq('active',true).order('id')]);
 const labels=checked(tags)||[];const label=(axis:string,id:string,fallback:string)=>labels.find((t:any)=>t.id===axis+'-'+id)?.label||fallback;
 const displayTaxonomy={...taxonomy,topics:taxonomy.topics.map(t=>({...t,label:label('topic',t.id,t.label)})),situations:taxonomy.situations.map(t=>({...t,label:label('situation',t.id,t.label)})),formats:taxonomy.formats.map(([id,name])=>[id,label('format',id,name)]),skills:taxonomy.skills.map(([id,name])=>[id,label('skill',id,name)]),collections:taxonomy.collections.map(([id,name])=>[id,label('collection',id,name)])};
 return NextResponse.json({catalog:catalog.map(metadata),state,taxonomy:displayTaxonomy,labels,audioProvider:'browser-speech-synthesis',user:{id:user.id,name:user.email?.split('@')[0]}},{headers});
}catch(e){return failure(e);}}
const input=z.object({action:z.enum(['start','position','favorite','preferences','hint','reveal','answer','finish']),resourceId:z.string().max(100).optional(),version:z.number().int().positive().optional(),runId:z.uuid().optional(),questionId:z.string().max(120).optional(),requestId:z.uuid().optional(),answer:z.string().max(12000).optional(),entryId:z.string().max(100).default(''),favorite:z.boolean().optional(),restart:z.boolean().optional(),position:z.object({index:z.number().int().min(0).max(10000).optional(),lineId:z.string().max(120).optional(),runId:z.uuid().optional(),gameState:z.string().max(40).optional()}).optional(),preferences:z.object({rate:z.number().min(.5).max(1.25).optional(),spanish:z.boolean().optional(),reducedMotion:z.boolean().optional(),sound:z.boolean().optional()}).optional()});
export async function POST(req:NextRequest){try{
 sameOrigin(req);const user=await supportIdentity(req);const v=input.parse(await req.json());
 if(v.action==='preferences'){checked(await db().from('lm_support_preferences').upsert({user_id:user.id,settings:v.preferences||{},updated_at:new Date().toISOString()}));return NextResponse.json({saved:true},{headers});}
 if(!v.resourceId)throw new AcademyError('Selecciona un recurso.');
 const resource=await publishedResource(v.resourceId);
 if(v.action==='favorite'){
  if(v.entryId&&(resource.body.kind!=='reference'||!resource.body.entries.some(e=>e.id===v.entryId)))throw new AcademyError('Entrada no encontrada.');
  if(v.favorite)checked(await db().from('lm_support_favorites').upsert({user_id:user.id,resource_id:resource.id,entry_id:v.entryId}));
  else checked(await db().from('lm_support_favorites').delete().eq('user_id',user.id).eq('resource_id',resource.id).eq('entry_id',v.entryId));
  return NextResponse.json({saved:true},{headers});
 }
 if(v.version!==resource.contentVersion)throw new AcademyError('Hay una versión nueva de este recurso. Vuelve a abrirlo; tu práctica anterior se conserva.',409);
 if(v.action==='start'){
  checked(await db().from('lm_support_progress').upsert({user_id:user.id,resource_id:resource.id,version:resource.contentVersion},{onConflict:'user_id,resource_id,version',ignoreDuplicates:true}));
  const progress=required(await db().from('lm_support_progress').select('*').eq('user_id',user.id).eq('resource_id',resource.id).eq('version',resource.contentVersion).single());
  let run=progress.position?.runId&&!v.restart?checked(await db().from('lm_support_runs').select('*').eq('id',progress.position.runId).eq('user_id',user.id).eq('resource_id',resource.id).eq('version',resource.contentVersion).maybeSingle()):null;
  if(!run){run=required(await db().from('lm_support_runs').insert({id:randomUUID(),user_id:user.id,resource_id:resource.id,version:resource.contentVersion}).select('*').single());checked(await db().from('lm_support_progress').update({position:{index:0,runId:run.id},completed_at:null,updated_at:new Date().toISOString()}).eq('user_id',user.id).eq('resource_id',resource.id).eq('version',resource.contentVersion));}
  const attempts=checked(await db().from('lm_support_attempts').select('question_id,correct,assistance,help_count').eq('run_id',run.id).eq('user_id',user.id));
  return NextResponse.json({run,position:v.restart?{index:0}:progress.position,attempts,completed:!!progress.completed_at&&!v.restart},{headers});
 }
 if(!v.runId)throw new AcademyError('Abre el recurso para iniciar tu práctica.');
 const run=required(await db().from('lm_support_runs').select('*').eq('id',v.runId).eq('user_id',user.id).eq('resource_id',resource.id).eq('version',resource.contentVersion).maybeSingle());
 const questions=await resourceQuestions(resource);
 if(v.action==='position'){checked(await db().from('lm_support_progress').update({position:{...v.position,runId:run.id},updated_at:new Date().toISOString()}).eq('user_id',user.id).eq('resource_id',resource.id).eq('version',resource.contentVersion));return NextResponse.json({saved:true},{headers});}
 if(v.action==='finish'){
  const attempts=checked(await db().from('lm_support_attempts').select('question_id').eq('run_id',run.id).eq('user_id',user.id).eq('correct',true));
  if(questions.some(q=>!attempts?.some(a=>a.question_id===q.id)))throw new AcademyError('Completa las comprobaciones de este recurso antes de cerrar la práctica.',409);
  checked(await db().from('lm_support_progress').update({completed_at:new Date().toISOString(),updated_at:new Date().toISOString()}).eq('user_id',user.id).eq('resource_id',resource.id).eq('version',resource.contentVersion));
  return NextResponse.json({completed:true,message:'Práctica de apoyo completada. Este resultado no modifica asistencia, exámenes ni promoción.'},{headers});
 }
 const q=questions.find(q=>q.id===v.questionId);if(!q)throw new AcademyError('Pregunta fuera de esta práctica.',400);
 if(v.action==='hint'||v.action==='reveal'){
  const result=await rpc('lm_support_record',{p_user:user.id,p_run:run.id,p_action:v.action,p_question:q.id,p_payload:{}});
  return NextResponse.json({...result,hint:v.action==='reveal'?`${q.answers[0]} · ${q.explanation}`:q.hints[Math.min(3,result.helpCount-1)]},{headers});
 }
 if(v.action==='answer'){
  if(!v.requestId||v.answer===undefined)throw new AcademyError('Termina tu respuesta antes de comprobar.');
  const result=await rpc('lm_support_record',{p_user:user.id,p_run:run.id,p_action:'answer',p_question:q.id,p_payload:{requestId:v.requestId,answer:v.answer,correct:grade(q,v.answer)}});
  if(!result.correct&&result.helpCount===0){const help=await rpc('lm_support_record',{p_user:user.id,p_run:run.id,p_action:'hint',p_question:q.id,p_payload:{}});result.helpCount=help.helpCount;}
  return NextResponse.json({...result,explanation:q.explanation,equivalent:q.equivalent},{headers});
 }
 throw new AcademyError('Acción no válida.');
}catch(e){return failure(e);}}
