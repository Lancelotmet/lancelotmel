import { NextRequest, NextResponse } from 'next/server';
import {normalizePhone} from '@/lib/academy/contact';
import {resolveLocation} from '@/lib/academy/location-server';
import { z } from 'zod';
import { AcademyError, checked,required, db, equal, failure, hash, sameOrigin } from '@/lib/academy/server';
import { TERMS_VERSION } from '@/lib/academy/rules';
const input=z.object({name:z.string().trim().min(5).max(160),email:z.email().max(254).transform(s=>s.toLowerCase()),phone:z.string().min(6).max(25),phoneCountry:z.string().length(2),country:z.string().length(2),city:z.string().min(1).max(120),otherCity:z.string().max(120).default(''),level:z.enum(['A1','B1']),shift:z.enum(['morning','evening']),preferences:z.string().max(500).default(''),comment:z.string().max(1500).default(''),accepted:z.literal(true),requestKey:z.uuid(),source:z.string().max(500).optional(),utm:z.record(z.string().max(40),z.string().max(300)).optional(),website:z.string().max(0).optional()});
export async function POST(req:NextRequest) { try {
 sameOrigin(req);
 if(Number(req.headers.get('content-length'))>12000) throw new AcademyError('Formulario demasiado extenso.');
 const parsed=input.safeParse(await req.json()); if(!parsed.success) throw new AcademyError('Revisa nombre, correo, país, ciudad, teléfono con indicativo y aceptación de condiciones.');
 const v=parsed.data;
 let contact,location;try{contact=normalizePhone(v.phone,v.phoneCountry);location=await resolveLocation(v.country,v.city,v.otherCity);}catch(error){throw new AcademyError(error instanceof Error?error.message:'Revisa los datos de contacto.');}
 const cohort=required(await db().from('lm_cohorts').select('id').eq('level',v.level).eq('starts_on','2027-01-05').single());
 const existing=checked(await db().from('lm_enrollments').select('id,request_key,access_hash,shift').eq('email',v.email).eq('cohort_id',cohort.id).eq('campaign','prom2027').maybeSingle());
 const current=req.cookies.get('lm_registration')?.value;
 if(existing) {
  if(existing.request_key!==v.requestKey&&(!current||!equal(hash(current),existing.access_hash))) throw new AcademyError('Ya recibimos un registro con estos datos. Ingresa a tu cuenta o contacta al centro para continuar.',409);
  const res=NextResponse.json({id:existing.id,level:v.level,shift:existing.shift,saved:true});
  if(existing.request_key===v.requestKey)res.cookies.set('lm_registration',v.requestKey,{httpOnly:true,secure:req.nextUrl.protocol==='https:',sameSite:'strict',path:'/api/academy',maxAge:86400*7});
  return res;
 }
 const token=v.requestKey;
 const ipHash=hash(req.headers.get('x-forwarded-for')?.split(',')[0]||'unknown');
 const rate=await db().rpc('lm_rate_limit',{p_key:ipHash,p_limit:8}); checked(rate);
 if(!rate.data) throw new AcademyError('Has realizado varios intentos. Espera unos minutos antes de volver a enviar.',429);
 const record=required(await db().from('lm_enrollments').insert({full_name:v.name,email:v.email,...contact,...location,cohort_id:cohort.id,shift:v.shift,preferences:v.preferences,comment:v.comment,terms_version:TERMS_VERSION,source:v.source,utm:v.utm,request_key:v.requestKey,access_hash:hash(token)}).select('id').single());
 const res=NextResponse.json({id:record.id,level:v.level,shift:v.shift,saved:true},{status:201});
 res.cookies.set('lm_registration',token,{httpOnly:true,secure:req.nextUrl.protocol==='https:',sameSite:'strict',path:'/api/academy',maxAge:86400*7}); return res;
 } catch(e) {return failure(e);} }
