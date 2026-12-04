import {NextRequest,NextResponse} from 'next/server';
import {createHash} from 'node:crypto';
import {AcademyError,allRows,checked,db,failure,rpc,sameOrigin} from '@/lib/academy/server';
import {publishedCatalog,supportIdentity,invalidateSupportContent} from '@/lib/support/server';
import {taxonomy} from '@/lib/support/schema';
import {validateDocuments,validateLinks} from '@/lib/support/validation';
const headers={'Cache-Control':'private, no-store'};
export async function GET(req:NextRequest){try{await supportIdentity(req,true);const [resources,versions,media,labels]=await Promise.all([allRows(db().from('lm_support_resources').select('*').order('id')),allRows(db().from('lm_support_versions').select('*').order('resource_id').order('version',{ascending:false})),allRows(db().from('lm_support_media').select('*').order('id')),db().from('lm_support_taxonomy').select('*')]);return NextResponse.json({resources,versions,media,labels:checked(labels),taxonomy},{headers});}catch(e){return failure(e);}}
export async function POST(req:NextRequest){try{
 sameOrigin(req);const user=await supportIdentity(req,true);
 if(req.headers.get('content-type')?.includes('multipart/form-data')){
  const f=await req.formData(),file=f.get('file'),id=String(f.get('id')||''),alt=String(f.get('alt')||''),source=String(f.get('source')||'');
  if(!(file instanceof File)||!/^[a-z0-9][a-z0-9-]{1,100}$/.test(id)||!alt.trim()||!source.trim())throw new AcademyError('Archivo, ID estable, descripción y procedencia son obligatorios.');
  if(file.size>15*1024*1024)throw new AcademyError('El archivo supera 15 MB. Comprímelo o divide el audio por intervenciones.');
  const bytes=Buffer.from(await file.arrayBuffer()),head=bytes.subarray(0,16).toString('hex');const mime=file.type;
  const signatures:Record<string,boolean>={'application/pdf':head.startsWith('25504446'),'image/png':head.startsWith('89504e47'),'image/jpeg':head.startsWith('ffd8ff'),'image/webp':bytes.subarray(8,12).toString()==='WEBP','audio/mpeg':head.startsWith('494433')||head.startsWith('ff'),'audio/wav':bytes.subarray(8,12).toString()==='WAVE','audio/ogg':head.startsWith('4f676753')};
  if(!signatures[mime])throw new AcademyError('Usa un PDF, PNG, JPEG, WebP, MP3, WAV u OGG válido.');
  const hash=createHash('sha256').update(bytes).digest('hex'),path=`support/${id}/${hash}`;
  const existing=checked(await db().from('lm_support_media').select('sha256').eq('id',id).maybeSingle());if(existing&&existing.sha256!==hash)throw new AcademyError('Este ID ya identifica otro archivo. Usa un ID nuevo para conservar las versiones anteriores.',409);
  checked(await db().storage.from('academy-private').upload(path,bytes,{contentType:mime,upsert:true}));checked(await db().from('lm_support_media').upsert({id,path:'storage:'+path,mime,alt,source,sha256:hash}));invalidateSupportContent();return NextResponse.json({saved:true,id},{headers});
 }
 const v=await req.json();
 if(v.action==='taxonomy'){const existing=checked(await db().from('lm_support_taxonomy').select('id').eq('id',v.id).maybeSingle());if(!existing||typeof v.label!=='string'||!v.label.trim()||v.label.length>120)throw new AcademyError('Selecciona una etiqueta existente y escribe un nombre de hasta 120 caracteres.');checked(await db().from('lm_support_taxonomy').update({label:v.label.trim()}).eq('id',v.id));invalidateSupportContent();return NextResponse.json({saved:true},{headers});}
 if(v.action==='hide'){const catalog=(await publishedCatalog()).filter(r=>r.id!==v.id);try{validateLinks([],catalog,(checked(await db().from('lm_support_media').select('id'))||[]).map(m=>m.id));}catch(e){throw new AcademyError('Actualiza primero las referencias que apuntan a este recurso. '+(e as Error).message);}checked(await db().from('lm_support_resources').update({published_version:null}).eq('id',String(v.id)));invalidateSupportContent();return NextResponse.json({saved:true},{headers});}
 if(!['validate','save'].includes(v.action))throw new AcademyError('Acción de administración no válida.');
 let docs;try{docs=validateDocuments(v.documents);validateLinks(docs,await publishedCatalog(),(checked(await db().from('lm_support_media').select('id'))||[]).map(m=>m.id));}catch(e){throw new AcademyError((e as Error).message);}
 const bank=[...docs,...await publishedCatalog()].flatMap(r=>r.body.kind==='practice'?r.body.questions:[]);
 for(const d of docs)if(d.body.kind==='game'){const b=d.body;b.questions=b.questionIds.map(id=>b.questions.find(q=>q.id===id)||bank.find(q=>q.id===id)!).filter(Boolean);}
 const result=v.action==='save'?await rpc('lm_support_save',{p_user:user.id,p_documents:docs}):[];
 if(v.action==='save')invalidateSupportContent();
 return NextResponse.json({valid:true,count:docs.length,result},{headers});
}catch(e){return failure(e);}}
