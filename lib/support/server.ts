import 'server-only';
import type {NextRequest} from 'next/server';
import {AcademyError,allRows,checked,db,identity,required,rpc} from '@/lib/academy/server';
import {resourceSchema,type SupportResource,type SupportQuestion} from './schema';
import {createReadCache} from '@/lib/academy/read-cache';
const versions=createReadCache<SupportResource>({ttl:1800000,limit:300});
const catalogs=createReadCache<SupportResource[]>({ttl:120000,limit:3});
const tags=createReadCache<any[]>({ttl:60000,limit:1});
export function invalidateSupportContent(){catalogs.clear();tags.clear();}
export function supportLabels(){return tags.get('labels',async()=>checked(await db().from('lm_support_taxonomy').select('*').eq('active',true).order('id'))||[]);}

export async function supportIdentity(req?:NextRequest,admin=false){
 const user=await identity(req);
 if(admin){if(!['admin','super_admin'].includes(user.role))throw new AcademyError('Solo administración puede gestionar la biblioteca.',403);}
 else if(!await rpc('lm_support_access',{p_user:user.id}))throw new AcademyError('Tu taller se habilita al confirmar una matrícula con pago acreditado. Tener cuenta o autorizar una suscripción no acredita el pago.',403);
 return user;
}
export async function publishedCatalog(){
 // Publication pointers remain live: withdrawing a resource is never hidden by a cache.
 const pointers=await allRows(db().from('lm_support_resources').select('id,published_version').not('published_version','is',null).order('id'));
 const key=JSON.stringify(pointers);
 return catalogs.get(key,async()=>{
  const documents=(await allRows(db().from('lm_support_published').select('id,document').order('id'))).map(r=>r.document) as SupportResource[];
  for(const r of documents)versions.set(r.id+':'+r.contentVersion,r);
  return documents;
 });
}
export async function publishedResource(id:string){
 const r=required(await db().from('lm_support_resources').select('published_version').eq('id',id).maybeSingle());
 if(!r.published_version)throw new AcademyError('Este recurso todavía no está publicado.',404);
 return versions.get(id+':'+r.published_version,async()=>resourceSchema.parse(required(await db().from('lm_support_versions').select('document').eq('resource_id',id).eq('version',r.published_version).eq('status','published').single()).document));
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
export function metadata(r:SupportResource){const {body,...meta}=r;const terms=new Set<string>();function collect(v:unknown){if(typeof v==='string')terms.add(v);else if(Array.isArray(v))v.forEach(collect);else if(v&&typeof v==='object')Object.values(v).forEach(collect);}collect(body);return {...meta,kind:body.kind,searchText:[...terms].join(' ')};}
export async function learnerState(userId:string){
 const [progress,favorites,attemptSummary,prefs,enrollments]=await Promise.all([
  allRows(db().from('lm_support_progress').select('resource_id,version,completed_at').eq('user_id',userId).order('updated_at',{ascending:false})),
  allRows(db().from('lm_support_favorites').select('resource_id,entry_id').eq('user_id',userId).order('resource_id')),
  learnerAttemptSummary(userId),
  db().from('lm_support_preferences').select('settings').eq('user_id',userId).maybeSingle(),
  db().from('lm_enrollments').select('cohort_id,lm_cohorts(level)').eq('user_id',userId).in('status',['active','completed'])
 ]);
 return {progress,favorites,attemptSummary,preferences:checked(prefs)?.settings||{},recommendedLevels:[...new Set((checked(enrollments)||[]).map((e:any)=>e.lm_cohorts?.level).filter(Boolean))]};
}
// Exact counts return headers only, even after years of practice. Individual
// attempts and resume positions are loaded only when opening that resource.
export async function learnerAttemptSummary(userId:string){
 const groups=['independent','hinted','revealed'] as const;
 const counts=await Promise.all(groups.map(async assistance=>{
  const result=await db().from('lm_support_attempts').select('id',{count:'exact',head:true}).eq('user_id',userId).eq('correct',true).eq('assistance',assistance);
  checked(result);return result.count||0;
 }));
 return {independent:counts[0],hinted:counts[1],revealed:counts[2]};
}
