import { createHmac, timingSafeEqual } from 'node:crypto';
import { Resend } from 'resend';
import { AcademyError, checked, db, rpc } from './server';
export async function mp(path:string, body?:unknown, method?:string, key?:string) {
 const token=process.env.MERCADO_PAGO_ACCESS_TOKEN;
 if(!token) throw new AcademyError('Mercado Pago aún no está habilitado. Tu inscripción permanece guardada; contacta al centro.',503);
 const response=await fetch(`https://api.mercadopago.com${path}`,{method:method||(body?'POST':'GET'),headers:{Authorization:`Bearer ${token}`,'Content-Type':'application/json',...(key?{'X-Idempotency-Key':key}:{})},body:body?JSON.stringify(body):undefined,cache:'no-store',signal:AbortSignal.timeout(18000)});
 const data=await response.json(); if(!response.ok) throw new AcademyError('Mercado Pago no pudo completar la solicitud. Puedes intentarlo nuevamente.',502); return data;
}
export function paymentsReady() { return process.env.ACADEMY_PAYMENTS_ENABLED==='true' && Boolean(process.env.MERCADO_PAGO_ACCESS_TOKEN && process.env.MERCADO_PAGO_WEBHOOK_SECRET && process.env.MERCADO_PAGO_COLLECTOR_ID); }
export function validSignature(signature:string|null,requestId:string|null,id:string,secret:string,now=Date.now()) {
 if(!signature||!requestId||!secret) return false;
 const parts=Object.fromEntries(signature.split(',').map(x=>x.trim().split('='))); const ts=parts.ts, v=parts.v1;
 if(!ts||!/^[a-f0-9]{64}$/i.test(v||'')) return false;
 const timestamp=Number(ts)*(ts.length<=10?1000:1);
 if(!Number.isFinite(timestamp)||Math.abs(now-timestamp)>600000) return false;
 const digest=createHmac('sha256',secret).update(`id:${id.toLowerCase()};request-id:${requestId};ts:${ts};`).digest('hex');
 return timingSafeEqual(Buffer.from(digest,'hex'),Buffer.from(v,'hex'));
}
export async function reconcilePayment(id:string) {
 const p=await mp(`/v1/payments/${encodeURIComponent(id)}`);
 if(String(p.collector_id)!==process.env.MERCADO_PAGO_COLLECTOR_ID||p.currency_id!=='COP'||Boolean(p.live_mode)!==(process.env.MERCADO_PAGO_USE_SANDBOX!=='true')) throw new AcademyError('Pago incompatible con el receptor, moneda o entorno.',409);
 let orderId=p.external_reference;
 if(!/^[0-9a-f-]{36}$/.test(orderId||'')) return;
 const order=checked(await db().from('lm_orders').select('*').eq('id',orderId).maybeSingle());
 if(!order) return;
 await rpc('lm_apply_payment',{p_order:order.id,p_payment:String(p.id),p_status:p.status,p_amount:p.transaction_amount,p_updated:p.date_last_updated});
 if(p.status==='approved') await provisionAccess(order.enrollment_id);
}
export async function reconcileOrder(orderId:string) {
 const result=await mp(`/v1/payments/search?external_reference=${encodeURIComponent(orderId)}&sort=date_created&criteria=desc&limit=50`);
 for(const p of result.results||[]) await reconcilePayment(String(p.id));
}
export async function provisionAccess(enrollmentId:string, resend=false) {
 const e=checked(await db().from('lm_enrollments').select('*').eq('id',enrollmentId).single());
 if(e.status!=='active'||e.email_status==='sent'&&!resend) return;
 const key=process.env.RESEND_API_KEY||process.env.EMAIL_PROVIDER_KEY;
 const from=process.env.RESEND_FROM_EMAIL;
 // Generate an email-bound one-time link; never disclose it to the checkout browser.
 const link=await db().auth.admin.generateLink({type:'magiclink',email:e.email,options:{redirectTo:`${process.env.APP_URL||'https://lancelotmet.com'}/auth/confirm`}});
 if(link.error||!link.data.user) { await db().from('lm_enrollments').update({email_status:'pending'}).eq('id',e.id); return; }
 checked(await db().from('lm_enrollments').update({user_id:link.data.user.id,email_status:'pending'}).eq('id',e.id));
 checked(await db().from('profiles').upsert({id:link.data.user.id,email:e.email,full_name:e.full_name},{onConflict:'id',ignoreDuplicates:true}));
 if(!key||!from) return;
 const accessUrl=`${process.env.APP_URL||'https://lancelotmet.com'}/auth/confirm?token_hash=${encodeURIComponent(link.data.properties.hashed_token)}`;
 const result=await new Resend(key).emails.send({from,to:e.email,subject:'Tu matrícula LANCELOT MET y acceso al portal',text:`Tu pago de matrícula está confirmado. Referencia: ${e.id}. Ingresa mediante este enlace personal de un solo uso: ${accessUrl}\nAgenda y materiales: https://lancelotmet.com/portal/academico. El material se habilita con asistencia confirmada.`},{idempotencyKey:`academy-access/${e.id}/${resend?new Date().toISOString().slice(0,13):'initial'}`});
 if(!result.error) checked(await db().from('lm_enrollments').update({email_status:'sent',email_sent_at:new Date().toISOString()}).eq('id',e.id));
}
