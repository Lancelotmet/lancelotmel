import {NextRequest,NextResponse} from 'next/server';
import {z} from 'zod';
import {identity,sameOrigin,failure} from '@/lib/academy/server';
import {assessPlacement} from '@/lib/stream/placement';
const schema=z.object({level:z.enum(['A1','A2','B1','B2','C1']),responses:z.record(z.string().max(30),z.string().max(1000)).refine(value=>Object.keys(value).length<=4)}).strict();
export async function POST(request:NextRequest){try{sameOrigin(request);await identity(request);const body=await request.text();if(body.length>6000)return NextResponse.json({error:'La respuesta es demasiado extensa. Envía los cuatro casos de este tramo.'},{status:413});const input=schema.parse(JSON.parse(body));return NextResponse.json(assessPlacement(input.level,input.responses),{headers:{'cache-control':'private, no-store'}});}catch(e){return failure(e);}}
