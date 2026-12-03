import {NextRequest,NextResponse} from 'next/server';
import {randomUUID} from 'node:crypto';
import {AcademyError,checked,required,db,failure,sameOrigin,staff} from '@/lib/academy/server';
const types:Record<string,[string,string]>={pdf:['pdf','application/pdf'],ppt:['presentation','application/vnd.ms-powerpoint'],pptx:['presentation','application/vnd.openxmlformats-officedocument.presentationml.presentation'],png:['image','image/png'],jpg:['image','image/jpeg'],jpeg:['image','image/jpeg'],webp:['image','image/webp'],mp3:['audio','audio/mpeg'],wav:['audio','audio/wav'],mp4:['video','video/mp4'],webm:['video','video/webm'],html:['html','text/html; charset=utf-8'],txt:['file','text/plain'],docx:['file','application/vnd.openxmlformats-officedocument.wordprocessingml.document']};
export async function POST(req:NextRequest){try {
 sameOrigin(req);if(Number(req.headers.get('content-length'))>105000000)throw new AcademyError('El archivo supera 100 MB.');
 const form=await req.formData();const file=form.get('file');const lessonId=String(form.get('lessonId')||'');
 const lesson=required(await db().from('lm_lessons').select('cohort_id').eq('id',lessonId).single());const user=await staff(lesson.cohort_id,req);
 if(!(file instanceof File)||file.size<1||file.size>104857600)throw new AcademyError('Selecciona un archivo de hasta 100 MB.');
 const ext=file.name.split('.').pop()!.toLowerCase();const type=types[ext];if(!type)throw new AcademyError('Formato no permitido. Usa PDF, PPT/PPTX, imagen, audio, video, DOCX, TXT o HTML autónomo.');
 const bytes=new Uint8Array(await file.arrayBuffer());
 if(bytes[0]===0x4d&&bytes[1]===0x5a)throw new AcademyError('No se permiten ejecutables.');
 if(ext==='pdf'&&new TextDecoder().decode(bytes.slice(0,5))!=='%PDF-')throw new AcademyError('El archivo no es un PDF válido.');
 if(['pptx','docx'].includes(ext)&&(bytes[0]!==0x50||bytes[1]!==0x4b))throw new AcademyError('El archivo no es un documento Office válido.');
 if(ext==='html'&&file.size>20971520)throw new AcademyError('Las actividades HTML autónomas admiten hasta 20 MB.');
 const path=`${lesson.cohort_id}/${lessonId}/${randomUUID()}.${ext}`;
 checked(await db().storage.from('academy-private').upload(path,bytes,{contentType:type[1],upsert:false}));
 const title=String(form.get('title')||file.name).slice(0,150);
 const resource=required(await db().from('lm_resources').insert({lesson_id:lessonId,title,kind:type[0],mime:type[1],storage_path:path,size_bytes:file.size}).select('id').single());
 checked(await db().from('lm_audit').insert({actor:user.id,action:'upload_resource',entity_id:resource.id,reason:'Archivo privado en borrador'}));
 return NextResponse.json({id:resource.id,published:false});
}catch(e){return failure(e);}}
