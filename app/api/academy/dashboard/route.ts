import { NextRequest,NextResponse } from 'next/server';
import { checked,allRows,db,failure,identity,rpc } from '@/lib/academy/server';
import {canViewMeet} from '@/lib/academy/rules';
export async function GET(req:NextRequest) {try {
 const user=await identity(req);
 if(!req.nextUrl.searchParams.has('scope'))checked(await db().from('lm_enrollments').update({user_id:user.id}).is('user_id',null).eq('email',user.email!.toLowerCase()));
 const enrollments=checked(await db().from('lm_enrollments').select('id,cohort_id,full_name,email,phone,shift,status,email_status,created_at').eq('user_id',user.id));
 if(!enrollments?.length) return NextResponse.json({user,enrollments:[]},{headers:{'Cache-Control':'no-store'}});
 const ids=enrollments.map(x=>x.id), cohorts=[...new Set(enrollments.map(x=>x.cohort_id))];
 const scope=req.nextUrl.searchParams.get('scope')||'all';
 const wanted:Record<string,string[]>={agenda:['lessons','sessions','reservations','attendance'],payments:['periods','orders','coverage','subscriptions'],exams:['exams','attempts']};
 const keys=['cohorts','periods','lessons','sessions','reservations','attendance','unlocks','orders','coverage','subscriptions','exams','attempts','promotions','progress'];
 const queries=[
 db().from('lm_cohorts').select('*').in('id',cohorts),db().from('lm_periods').select('*').in('cohort_id',cohorts).order('ordinal'),
 db().from('lm_lessons').select('*').in('cohort_id',cohorts).order('week_of'),db().from('lm_sessions').select('*').in('cohort_id',cohorts).order('starts_at'),
 db().from('lm_reservations').select('*').in('enrollment_id',ids),db().from('lm_attendance').select('*').in('enrollment_id',ids),
 db().from('lm_unlocks').select('enrollment_id,lesson_id').in('enrollment_id',ids),db().from('lm_orders').select('id,enrollment_id,period_id,amount,enrollment_fee,status,created_at').in('enrollment_id',ids),
 db().from('lm_coverage').select('*').in('enrollment_id',ids),db().from('lm_subscriptions').select('enrollment_id,status,next_payment_at').in('enrollment_id',ids).order('authorized_at',{ascending:false}),
 db().from('lm_exams').select('id,cohort_id,title,opens_at,closes_at,duration_minutes,pass_score,version,promotion_required').in('cohort_id',cohorts).eq('published',true),
 db().from('lm_attempts').select('id,enrollment_id,exam_id,version,started_at,deadline,submitted_at,score,status').in('enrollment_id',ids),
 db().from('lm_promotions').select('*').in('enrollment_id',ids),db().from('lm_activity_progress').select('*').in('enrollment_id',ids)
 ];
 const selected=keys.map((key,i)=>({key,query:queries[i]})).filter(x=>!wanted[scope]||wanted[scope].includes(x.key));
 const data:Record<string,any>=Object.fromEntries(await Promise.all(selected.map(async x=>[x.key,await allRows(x.query)])));
 if(!wanted[scope]){
 const lessonIds=data.lessons.map((x:{id:string})=>x.id);
 data.resources=lessonIds.length?await allRows(db().from('lm_resources').select('id,lesson_id,title,instructions,kind,downloadable').in('lesson_id',lessonIds).eq('published',true).order('id')):[];
 }
 if(data.sessions){
 const allReservations=await rpc('lm_occupancy',{p_cohorts:cohorts}) as {session_id:string;occupied:number}[];
 const now=Date.now();
 data.sessions=data.sessions.map((s:any)=>({...s,meet_url:canViewMeet(s,data.reservations.some((r:any)=>r.session_id===s.id),now)?s.meet_url:null,occupied:Number(allReservations?.find(r=>r.session_id===s.id)?.occupied||0)}));
 }
 return NextResponse.json({user,enrollments,...data,serverNow:new Date().toISOString()},{headers:{'Cache-Control':'no-store'}});
}catch(e){return failure(e);}}
