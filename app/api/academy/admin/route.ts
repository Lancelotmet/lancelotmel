import {NextRequest,NextResponse} from 'next/server';
import {AcademyError,checked,required,allRows,db,failure,identity,rpc,sameOrigin,staff} from '@/lib/academy/server';
import {adminInput} from '@/lib/academy/admin-schema';
import {csvCell} from '@/lib/academy/rules';
import {paymentsReady,provisionAccess} from '@/lib/academy/mercado-pago';
export async function GET(req:NextRequest){try {
 const user=await identity(req); const admin=['admin','super_admin'].includes(user.role);
 let ids:string[]=[];
 if(!admin) {ids=(checked(await db().from('lm_teachers').select('cohort_id').eq('user_id',user.id))||[]).map(x=>x.cohort_id); if(!ids.length) throw new AcademyError('Acceso docente o administrador requerido.',403);}
 let query=db().from('lm_cohorts').select('*'); if(!admin)query=query.in('id',ids);
 const cohorts=checked(await query); ids=(cohorts||[]).map(c=>c.id);
 let eq=db().from('lm_enrollments').select(admin?'*':'id,cohort_id,full_name,status,shift').in('cohort_id',ids).order('created_at',{ascending:false});
 for(const field of ['shift','registration_status']) {const value=req.nextUrl.searchParams.get(field); if(value&&admin)eq=eq.eq(field,value);}
 const level=req.nextUrl.searchParams.get('level');if(level)eq=eq.in('cohort_id',(cohorts||[]).filter(c=>c.level===level).map(c=>c.id));
 const from=req.nextUrl.searchParams.get('from'),to=req.nextUrl.searchParams.get('to');
 if(from&&/^\d{4}-\d{2}-\d{2}$/.test(from))eq=eq.gte('created_at',`${from}T00:00:00-05:00`);
 if(to&&/^\d{4}-\d{2}-\d{2}$/.test(to))eq=eq.lte('created_at',`${to}T23:59:59-05:00`);
 const enrollments=await allRows(eq);
 if(req.nextUrl.searchParams.get('export')==='csv') {
  if(!admin)throw new AcademyError('Exportación solo para administración.',403);
  const fields=['id','created_at','full_name','email','phone','phone_country','calling_code','country_code','country_name','city','city_listed','cohort_id','shift','preferences','registration_status','status','accepted_at','terms_version','source','comment'];
  checked(await db().from('lm_audit').insert({actor:user.id,action:'export_registrations',reason:'CSV privado desde administración'}));
  return new NextResponse('\uFEFF'+[fields.map(csvCell).join(','),...enrollments.map(e=>fields.map(f=>csvCell(e[f])).join(','))].join('\r\n'),{headers:{'Content-Type':'text/csv; charset=utf-8','Content-Disposition':'attachment; filename="inscripciones-prom2027.csv"','Cache-Control':'no-store'}});
 }
 const data:Record<string,any>={user,cohorts,enrollments};
 if(admin)data.configuration={paymentsReady:paymentsReady(),sandbox:process.env.MERCADO_PAGO_USE_SANDBOX==='true',webhookReady:Boolean(process.env.MERCADO_PAGO_WEBHOOK_SECRET),emailReady:Boolean((process.env.RESEND_API_KEY||process.env.EMAIL_PROVIDER_KEY)&&process.env.RESEND_FROM_EMAIL)};
 for(const table of ['periods','templates','lessons','sessions','exams','teachers']) data[table]=await allRows(db().from(`lm_${table}`).select('*').in('cohort_id',ids).order(table==='sessions'?'starts_at':table==='periods'?'ordinal':table==='teachers'?'user_id':'id').order(table==='teachers'?'cohort_id':'id'));
 const enrollIds=enrollments.map(e=>e.id),lessonIds=data.lessons.map((l:any)=>l.id);
 for(const table of ['reservations','attendance','unlocks','attempts','promotions','activity_progress',...(admin?['orders','coverage','subscriptions']:[])])data[table]=enrollIds.length?await allRows(db().from(`lm_${table}`).select('*').in('enrollment_id',enrollIds)):[];
 data.resources=lessonIds.length?await allRows(db().from('lm_resources').select('*').in('lesson_id',lessonIds).order('id')):[];
 if(admin){data.profiles=await allRows(db().from('profiles').select('id,email,full_name,role').order('id'));data.payments=data.orders.length?await allRows(db().from('lm_payments').select('*').in('order_id',data.orders.map((o:any)=>o.id)).order('provider_id')):[];}
 return NextResponse.json(data,{headers:{'Cache-Control':'no-store'}});
}catch(e){return failure(e);}}
export async function POST(req:NextRequest){try {
 sameOrigin(req);const user=await identity(req);const parsed=adminInput.safeParse(await req.json());if(!parsed.success)throw new AcademyError('Revisa los campos, fechas, opciones de respuesta y el motivo (mínimo 10 caracteres).');const v=parsed.data;
 if(v.action==='resend'){await staff(undefined,req);const e=required(await db().from('lm_enrollments').select('email_sent_at').eq('id',v.enrollmentId).single());if(e.email_sent_at&&Date.now()-Date.parse(e.email_sent_at)<3600000)throw new AcademyError('Espera una hora antes de reenviar el acceso.');await provisionAccess(v.enrollmentId,true);return NextResponse.json({message:'Solicitud procesada. Consulta el estado real de correo en la matrícula.'});}
 if(v.action==='generate')return NextResponse.json({count:await rpc('lm_generate_calendar',{p_actor:user.id,p_cohort:v.cohortId})});
 if(v.action==='student')await rpc('lm_update_student',{p_actor:user.id,p_input:v});
 else if(v.action==='attendance')await rpc('lm_mark_attendance',{p_actor:user.id,p_reservation:v.reservationId,p_attended:v.attended,p_reason:v.reason});
 else if(v.action==='reserve')await rpc('lm_reserve',{p_actor:user.id,p_enrollment:v.enrollmentId,p_session:v.sessionId,p_exception:v.reason});
 else await rpc('lm_manage',{p_actor:user.id,p_input:v});
 return NextResponse.json({saved:true});
}catch(e){return failure(e);}}
