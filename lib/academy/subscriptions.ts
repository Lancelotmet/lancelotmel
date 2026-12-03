import { AcademyError,checked,required,db,rpc } from './server';
import { mp,provisionAccess } from './mercado-pago';
export async function reconcileSubscription(id:string) {
 const p=await mp(`/preapproval/${encodeURIComponent(id)}`);
 if(String(p.collector_id)!==process.env.MERCADO_PAGO_COLLECTOR_ID||p.auto_recurring?.currency_id!=='COP'||Number(p.auto_recurring?.transaction_amount)!==120000) throw new AcademyError('Suscripción incompatible.',409);
 const s=checked(await db().from('lm_subscriptions').select('*').eq('provider_id',id).maybeSingle());
 if(!s||p.external_reference!==s.id) return;
 if(s.provider_updated_at&&Date.parse(s.provider_updated_at)>Date.parse(p.last_modified)) return;
 const settled=['cancelled','paused'].includes(p.status)?await syncInvoices(id):true;
 checked(await db().from('lm_subscriptions').update({status:settled?p.status:'reconciling',next_payment_at:p.next_payment_date,provider_updated_at:p.last_modified}).eq('id',s.id));
}
export async function reconcileAuthorizedPayment(id:string) {
 const invoice=await mp(`/authorized_payments/${encodeURIComponent(id)}`);
 const s=checked(await db().from('lm_subscriptions').select('*').eq('provider_id',invoice.preapproval_id).maybeSingle());
 if(!s||!invoice.payment?.id) return;
 const p=await mp(`/v1/payments/${encodeURIComponent(String(invoice.payment.id))}`);
 if(String(p.collector_id)!==process.env.MERCADO_PAGO_COLLECTOR_ID||p.currency_id!=='COP'||Number(p.transaction_amount)!==120000||Boolean(p.live_mode)!==(process.env.MERCADO_PAGO_USE_SANDBOX!=='true')) throw new AcademyError('Pago recurrente incompatible.',409);
 const e=required(await db().from('lm_enrollments').select('cohort_id').eq('id',s.enrollment_id).single());
 const localDay=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Bogota',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(invoice.debit_date));
 const period=checked(await db().from('lm_periods').select('*').eq('cohort_id',e.cohort_id).lte('starts_on',localDay).gte('ends_on',localDay).maybeSingle());
 if(!period||period.ordinal===1) throw new AcademyError('Cobro fuera del período recurrente contratado; requiere revisión.',409);
 const o=await rpc('lm_recurring_order',{p_subscription:s.id,p_period:period.id});
 await rpc('lm_apply_payment',{p_order:o,p_payment:String(p.id),p_status:p.status,p_amount:p.transaction_amount,p_updated:p.date_last_updated});
 if(p.status==='approved') await provisionAccess(s.enrollment_id);
}
export async function syncInvoices(providerId:string) {
 let offset=0;
 for(;;) {
  const list=await mp(`/authorized_payments/search?preapproval_id=${encodeURIComponent(providerId)}&limit=50&offset=${offset}`);
  for(const row of list.results||[]) await reconcileAuthorizedPayment(String(row.id));
  if((list.results||[]).some((row:{status:string})=>['scheduled','recycling','pending'].includes(row.status))) return false;
  offset+=50; if(offset>=(list.paging?.total||0)) return true;
 }
}
