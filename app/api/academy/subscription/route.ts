import { NextRequest,NextResponse } from 'next/server';
import { z } from 'zod';
import { AcademyError,checked,required,db,failure,ownedEnrollment,rpc,sameOrigin } from '@/lib/academy/server';
import { mp,paymentsReady,reconcileOrder } from '@/lib/academy/mercado-pago';
import { reconcileSubscription,syncInvoices } from '@/lib/academy/subscriptions';
import { TERMS_VERSION } from '@/lib/academy/rules';
export async function POST(req:NextRequest) {try {
 sameOrigin(req); const v=z.object({enrollmentId:z.uuid(),action:z.enum(['authorize','cancel','refresh']),accepted:z.boolean().optional()}).parse(await req.json());
 const e=await ownedEnrollment(v.enrollmentId,req);
 if(!paymentsReady()) throw new AcademyError('La suscripción aún no está habilitada.',503);
 let s=checked(await db().from('lm_subscriptions').select('*').eq('enrollment_id',e.id).order('authorized_at',{ascending:false}).limit(1).maybeSingle());
 if(s?.provider_id) {await reconcileSubscription(s.provider_id); await syncInvoices(s.provider_id);}
 if(v.action==='cancel') {
  if(!s?.provider_id) throw new AcademyError('No tienes una suscripción activa.');
  await mp(`/preapproval/${s.provider_id}`,{status:'cancelled'},'PUT');
  const settled=await syncInvoices(s.provider_id);
  checked(await db().from('lm_subscriptions').update({status:settled?'cancelled':'reconciling',next_payment_at:null}).eq('id',s.id));
  return NextResponse.json({message:settled?'Renovación automática desactivada. Conservas los períodos pagados.':'Renovación desactivada. Hay un pago en conciliación; el pago manual se habilita al resolverlo.'});
 }
 if(v.action==='refresh') return NextResponse.json({subscription:checked(await db().from('lm_subscriptions').select('status,next_payment_at').eq('enrollment_id',e.id).order('authorized_at',{ascending:false}).limit(1).maybeSingle())});
 if(!v.accepted) throw new AcademyError('Autoriza expresamente la renovación automática para continuar.');
 const orders=checked(await db().from('lm_orders').select('id').eq('enrollment_id',e.id));
 for(const o of orders||[]) await reconcileOrder(o.id);
 s=await rpc('lm_claim_subscription',{p_enrollment:e.id,p_consent:TERMS_VERSION});
 if(s.provider_id&&s.checkout_url) return NextResponse.json({checkoutUrl:s.checkout_url});
 const p=required(await db().from('lm_periods').select('*').eq('id',s.start_period_id).single());
 const c=required(await db().from('lm_cohorts').select('ends_on').eq('id',e.cohort_id).single());
 const subscription=await mp('/preapproval',{reason:'Mensualidad LANCELOT MET · semestre 2027',external_reference:s.id,payer_email:e.email,auto_recurring:{frequency:1,frequency_type:'months',start_date:`${p.starts_on}T08:00:00.000-05:00`,end_date:`${c.ends_on}T23:59:59.000-05:00`,transaction_amount:120000,currency_id:'COP'},back_url:`${process.env.APP_URL||'https://lancelotmet.com'}/portal/academico`,status:'pending'},undefined,s.id);
 checked(await db().from('lm_subscriptions').update({provider_id:subscription.id,status:subscription.status,checkout_url:subscription.init_point}).eq('id',s.id));
 return NextResponse.json({checkoutUrl:subscription.init_point});
}catch(e){return failure(e);}}
