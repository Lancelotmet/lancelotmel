import { NextRequest,NextResponse } from 'next/server';
import { checked,db,failure,publicEnrollment } from '@/lib/academy/server';
import { paymentsReady,reconcileOrder } from '@/lib/academy/mercado-pago';
export async function GET(req:NextRequest) {try {
 const id=req.nextUrl.searchParams.get('registration')||''; const e=await publicEnrollment(id,req);
 const orders=checked(await db().from('lm_orders').select('id,status,amount,period_id').eq('enrollment_id',e.id));
 if(paymentsReady()) for(const o of orders||[]) if(o.status==='pending') await reconcileOrder(o.id);
 const latest=checked(await db().from('lm_enrollments').select('id,status,email_status,shift,cohort_id').eq('id',id).single());
 return NextResponse.json({registration:latest,orders:checked(await db().from('lm_orders').select('id,status,amount').eq('enrollment_id',id))},{headers:{'Cache-Control':'no-store'}});
}catch(e){return failure(e);}}
