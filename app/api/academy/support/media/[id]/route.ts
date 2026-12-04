import {NextRequest,NextResponse} from 'next/server';
import {readFile} from 'node:fs/promises';
import path from 'node:path';
import {AcademyError,db,failure,required} from '@/lib/academy/server';
import {supportIdentity,publishedCatalog} from '@/lib/support/server';
export async function GET(req:NextRequest,{params}:{params:Promise<{id:string}>}){try{
 await supportIdentity(req,req.nextUrl.searchParams.get('preview')==='1');const {id}=await params;
 if(req.nextUrl.searchParams.get('preview')!=='1'){
  const catalog=await publishedCatalog();
  if(!catalog.some(r=>r.mediaRefs.includes(id)||(r.body.kind==='download'&&r.body.fileId===id)||(r.body.kind==='conversation'&&r.body.lines.some(l=>l.audioRef===id))||(r.body.kind==='game'&&(r.body.scene===id||r.body.characters.includes(id)||['fm-props','fm-cargo'].includes(id)))))throw new AcademyError('Archivo no publicado.',404);
 }
 const media=required(await db().from('lm_support_media').select('*').eq('id',id).maybeSingle());
 let bytes:Uint8Array;
 if(media.path.startsWith('storage:'))bytes=new Uint8Array(await required(await db().storage.from('academy-private').download(media.path.slice(8))).arrayBuffer());
 else{if(!/^[a-z0-9-]+\.(webp|png|pdf|mp3|ogg|wav)$/.test(media.path))throw new AcademyError('Ruta de archivo no válida.',400);bytes=await readFile(path.join(process.cwd(),'content/support/media',media.path));}
 const ext:Record<string,string>={'application/pdf':'pdf','image/webp':'webp','image/png':'png','image/jpeg':'jpg','audio/mpeg':'mp3','audio/wav':'wav','audio/ogg':'ogg'};
 return new NextResponse(bytes as unknown as BodyInit,{headers:{'Content-Type':media.mime,'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff','Content-Disposition':`${media.mime==='application/pdf'?'attachment':'inline'}; filename="${id}.${ext[media.mime]||'bin'}"`,'Referrer-Policy':'no-referrer'}});
}catch(e){return failure(e);}}
