import { NextRequest,NextResponse } from 'next/server';
import { AcademyError,failure } from '@/lib/academy/server';
import { reconcilePayment,validSignature } from '@/lib/academy/mercado-pago';
import { reconcileSubscription,reconcileAuthorizedPayment } from '@/lib/academy/subscriptions';
export async function POST(req:NextRequest) {try {
 const id=req.nextUrl.searchParams.get('data.id')||'';
 if(!/^[a-zA-Z0-9_-]+$/.test(id)||!validSignature(req.headers.get('x-signature'),req.headers.get('x-request-id'),id,process.env.MERCADO_PAGO_WEBHOOK_SECRET||'')) throw new AcademyError('Firma no válida.',401);
 const body=await req.json(); const topic=body.type||req.nextUrl.searchParams.get('type');
 if(topic==='payment') await reconcilePayment(id);
 else if(topic==='subscription_preapproval') await reconcileSubscription(id);
 else if(topic==='subscription_authorized_payment') await reconcileAuthorizedPayment(id);
 return NextResponse.json({received:true});
}catch(e){return failure(e);}}
