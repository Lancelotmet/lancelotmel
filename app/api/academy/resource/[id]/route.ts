import { NextRequest,NextResponse } from 'next/server';
import { AcademyError,checked,required,db,failure,identity,rpc } from '@/lib/academy/server';
export async function GET(req:NextRequest,{params}:{params:Promise<{id:string}>}) {try {
 const {id}=await params; const user=await identity(req);
 if(!await rpc('lm_has_resource',{p_user:user.id,p_resource:id})) throw new AcademyError('Este material requiere asistencia confirmada o autorización docente.',403);
 const r=required(await db().from('lm_resources').select('*').eq('id',id).single());
 const download=req.nextUrl.searchParams.get('download')==='1';
 if(download&&!r.downloadable) throw new AcademyError('Este recurso no permite descarga.',403);
 const file=required(await db().storage.from('academy-private').download(r.storage_path));
 const headers:Record<string,string>={'Content-Type':r.mime,'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff','Content-Disposition':`${download?'attachment':'inline'}; filename="material-${r.id}.${r.storage_path.split('.').pop()}"`,'Referrer-Policy':'no-referrer'};
 if(r.kind==='html') headers['Content-Security-Policy']="sandbox allow-scripts; default-src 'none'; script-src 'unsafe-inline' blob:; style-src 'unsafe-inline'; img-src data: blob:; media-src data: blob:; font-src data:; connect-src 'none'; form-action 'none'; base-uri 'none'; frame-src 'none'";
 else headers['Content-Security-Policy']="sandbox; default-src 'none'; style-src 'unsafe-inline'";
 return new NextResponse(await file.arrayBuffer(),{headers});
}catch(e){return failure(e);}}
