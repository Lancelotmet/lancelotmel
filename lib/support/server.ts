import 'server-only';
import type {NextRequest} from 'next/server';
import {AcademyError,allRows,checked,db,identity,required,rpc} from '@/lib/academy/server';
import {resourceSchema,type SupportResource,type SupportQuestion} from './schema';

export async function supportIdentity(req?:NextRequest,admin=false){
 const user=await identity(req);
 if(admin){if(!['admin','super_admin'].includes(user.role))throw new AcademyError('Solo administración puede gestionar la biblioteca.',403);}
 else if(!await rpc('lm_support_access',{p_user:user.id}))throw new AcademyError('Tu taller se habilita al confirmar una matrícula con pago acreditado. Tener cuenta o autorizar una suscripción no acredita el pago.',403);
 return user;
}
export async function publishedCatalog(){
 return (await allRows(db().from('lm_support_published').select('id,document').order('id'))).map(r=>r.document) as SupportResource[];
}
export async function publishedResource(id:string){
 const r=required(await db().from('lm_support_resources').select('published_version').eq('id',id).maybeSingle());
 if(!r.published_version)throw new AcademyError('Este recurso todavía no está publicado.',404);
 return resourceSchema.parse(required(await db().from('lm_support_versions').select('document').eq('resource_id',id).eq('version',r.published_version).eq('status','published').single()).document);
}
export async function resourceQuestions(r:SupportResource):Promise<SupportQuestion[]>{
 const b=r.body;
 if(b.kind==='guide')return [b.question];
 if(b.kind==='practice'||b.kind==='conversation')return b.questions;
 if(b.kind==='game'){
  if(b.questionIds.slice(0,b.rounds).every(id=>b.questions.some(q=>q.id===id)))return b.questionIds.slice(0,b.rounds).map(id=>b.questions.find(q=>q.id===id)!);
  const all=await publishedCatalog();const bank=[...b.questions,...all.flatMap(r=>r.body.kind==='practice'?r.body.questions:[])];
  return b.questionIds.slice(0,b.rounds).map(id=>{const q=bank.find(q=>q.id===id);if(!q)throw new AcademyError('El juego necesita una pregunta publicada. Contacta al centro.',503);return q;});
 }
 return [];
}
export function metadata(r:SupportResource){const {body,...meta}=r;return {...meta,kind:body.kind,searchText:JSON.stringify(body)};}
export async function learnerState(userId:string){
 const [progress,favorites,attempts,prefs,enrollments]=await Promise.all([
  allRows(db().from('lm_support_progress').select('*').eq('user_id',userId).order('updated_at',{ascending:false})),
  allRows(db().from('lm_support_favorites').select('resource_id,entry_id').eq('user_id',userId).order('resource_id')),
  allRows(db().from('lm_support_attempts').select('question_id,correct,assistance,run_id').eq('user_id',userId).order('created_at')),
  db().from('lm_support_preferences').select('settings').eq('user_id',userId).maybeSingle(),
  db().from('lm_enrollments').select('cohort_id,lm_cohorts(level)').eq('user_id',userId).in('status',['active','completed'])
 ]);
 return {progress,favorites,attempts,preferences:checked(prefs)?.settings||{},recommendedLevels:[...new Set((checked(enrollments)||[]).map((e:any)=>e.lm_cohorts?.level).filter(Boolean))]};
}
