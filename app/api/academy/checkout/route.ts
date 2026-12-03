import { NextRequest,NextResponse } from 'next/server';
import { z } from 'zod';
import { AcademyError, checked,required, db, failure, publicEnrollment, rpc, sameOrigin } from '@/lib/academy/server';
import { mp, paymentsReady, reconcileOrder } from '@/lib/academy/mercado-pago';
import {reconcileSubscription} from '@/lib/academy/subscriptions';
import {checkoutPaymentMethods,withoutEfecty} from '@/lib/payment-methods';
export async function POST(req:NextRequest) {try {
 sameOrigin(req); const {enrollmentId}=z.object({enrollmentId:z.uuid()}).parse(await req.json());
 const e=await publicEnrollment(enrollmentId,req);
 if(!paymentsReady()) throw new AcademyError('Tu inscripción está guardada. El pago en línea está pendiente de configuración; contacta al centro para continuar.',503);
 const subs=checked(await db().from('lm_subscriptions').select('provider_id').eq('enrollment_id',enrollmentId));
 for(const sub of subs||[]) if(sub.provider_id)await reconcileSubscription(sub.provider_id);
 let o=await rpc('lm_create_order',{p_enrollment:enrollmentId});
 if(o.preference_id) { await reconcileOrder(o.id); const updated=required(await db().from('lm_orders').select('status').eq('id',o.id).single()); if(updated.status==='approved') return NextResponse.json({paid:true,id:o.id}); }
 o=await rpc('lm_claim_checkout',{p_order:o.id});
 if(o.checkout_url){
  // Existing pending orders keep their reference and coverage; update their preference too.
  const preference=await mp(`/checkout/preferences/${encodeURIComponent(o.preference_id)}`);
  if(!preference.payment_methods?.excluded_payment_methods?.some((method:{id:string})=>method.id==='efecty')) {
   await mp(`/checkout/preferences/${encodeURIComponent(o.preference_id)}`,{payment_methods:withoutEfecty(preference.payment_methods)},'PUT');
  }
  return NextResponse.json({checkoutUrl:o.checkout_url,id:o.id});
 }
 const base=process.env.APP_URL||'https://lancelotmet.com';
 const result=await mp('/checkout/preferences',{external_reference:o.id,payment_methods:checkoutPaymentMethods,items:[...(o.enrollment_fee?[{id:'matricula',title:'Matrícula LANCELOT MET',quantity:1,unit_price:35000,currency_id:'COP'}]:[]),{id:o.period_id,title:'Mensualidad académica LANCELOT MET',quantity:1,unit_price:120000,currency_id:'COP'}],payer:{email:e.email},back_urls:Object.fromEntries(['success','pending','failure'].map(k=>[k,`${base}/matricula/resultado?registration=${e.id}`])),auto_return:'approved',notification_url:`${base}/api/academy/webhook`,expires:true,expiration_date_to:o.checkout_expires_at},undefined,o.id);
 const checkoutUrl=process.env.MERCADO_PAGO_USE_SANDBOX==='true'?result.sandbox_init_point:result.init_point;
 if(!checkoutUrl) throw new AcademyError('El proveedor no devolvió un enlace de pago.',502);
 checked(await db().from('lm_orders').update({preference_id:result.id,checkout_url:checkoutUrl}).eq('id',o.id));
 return NextResponse.json({id:o.id,checkoutUrl});
}catch(e){return failure(e);}}
