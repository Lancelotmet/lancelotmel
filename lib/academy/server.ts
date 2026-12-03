import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';
import { createHash, timingSafeEqual } from 'node:crypto';
import { ZodError } from 'zod';
import { createSupabaseServerClient } from '@/lib/supabase/server';
export const db = () => createSupabaseServerClient();
export class AcademyError extends Error { constructor(message: string, public status=400) { super(message); } }
export function checked<T>(result: {data:T;error:unknown}): T {
 if(result.error) { console.error('Academy database operation failed', (result.error as {code?:string}).code); throw new AcademyError('No pudimos guardar o consultar la información. Intenta de nuevo; tus datos se conservan.',503); } return result.data;
}
export function required<T>(result: {data:T;error:unknown}): NonNullable<T> {
 const value=checked(result); if(value==null)throw new AcademyError('Registro no encontrado.',404);return value as NonNullable<T>;
}
export async function allRows(query:any):Promise<any[]> {
 const rows:any[]=[];
 for(let offset=0;;offset+=1000){const page=checked(await query.range(offset,offset+999)) as any[];rows.push(...(page||[]));if(!page||page.length<1000)return rows;}
}
export async function rpc(name:string, args:Record<string,unknown>) {
 const {data,error}=await db().rpc(name,args);
 if(error) { if(error.code==='P0001') throw new AcademyError(error.message,409); checked({data,error}); } return data;
}
export function failure(error:unknown) {
 if(error instanceof ZodError || error instanceof SyntaxError) return NextResponse.json({error:'Revisa los datos enviados y vuelve a intentarlo.'},{status:400});
 if(error instanceof AcademyError) return NextResponse.json({error:error.message},{status:error.status});
 console.error('Academy operation failed',error instanceof Error?error.name:'unknown');
 return NextResponse.json({error:'No se pudo completar la operación. Intenta nuevamente.'},{status:503});
}
export function hash(value:string) { return createHash('sha256').update(value).digest('hex'); }
export function equal(a:string,b:string) { return timingSafeEqual(Buffer.from(hash(a)),Buffer.from(hash(b))); }
export function sameOrigin(request:NextRequest) {
 const origin=request.headers.get('origin');
 let matchesHost=false;
 try {const parsed=new URL(origin||'');matchesHost=['https:','http:'].includes(parsed.protocol)&&parsed.host===request.headers.get('host');}catch{}
 if(!origin || !matchesHost && origin!==request.nextUrl.origin && origin!==process.env.APP_URL) throw new AcademyError('Origen de solicitud no permitido.',403);
}
export async function identity(request?:NextRequest) {
 const url=process.env.NEXT_PUBLIC_SUPABASE_URL!; const key=process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY||process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!;
 const jar=await cookies();
 const client=createServerClient(url,key,{cookies:{getAll:()=>jar.getAll(),setAll:()=>undefined}});
 const bearer=request?.headers.get('authorization')?.replace(/^Bearer /,'');
 const {data:{user}}=bearer?await db().auth.getUser(bearer):await client.auth.getUser();
 if(!user) throw new AcademyError('Inicia sesión para continuar.',401);
 if(!user.email_confirmed_at) throw new AcademyError('Verifica tu correo antes de continuar.',403);
 const profile=checked(await db().from('profiles').select('role').eq('id',user.id).maybeSingle());
 return {id:user.id,email:user.email,role:profile?.role||'student'};
}
export async function staff(cohortId?:string,request?:NextRequest) {
 const user=await identity(request);
 if(['admin','super_admin'].includes(user.role)) return user;
 if(cohortId && checked(await db().from('lm_teachers').select('user_id').eq('user_id',user.id).eq('cohort_id',cohortId).maybeSingle())) return user;
 throw new AcademyError('No tienes permiso para administrar estos datos.',403);
}
export async function ownedEnrollment(id:string,request?:NextRequest) {
 const user=await identity(request);
 const e=checked(await db().from('lm_enrollments').select('*').eq('id',id).eq('user_id',user.id).maybeSingle());
 if(!e) throw new AcademyError('Matrícula no encontrada.',404); return e;
}
export async function publicEnrollment(id:string,request:NextRequest) {
 const e=checked(await db().from('lm_enrollments').select('*').eq('id',id).maybeSingle());
 if(!e) throw new AcademyError('Registro no encontrado.',404);
 const token=request.cookies.get('lm_registration')?.value;
 if(token && equal(hash(token),e.access_hash)) return e;
 return ownedEnrollment(id,request);
}
