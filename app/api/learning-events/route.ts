import {NextRequest,NextResponse} from 'next/server';
import {identity,failure,sameOrigin,AcademyError} from '@/lib/academy/server';
import {learningCommandSchema} from '@/lib/stream/learning-command';
import {loadUnit,loadAvailableUnits} from '@/lib/stream/learning-registry';
import {project,validateCommand} from '@/lib/stream/learning-evidence';
import {appendLearningEvent,existingLearningEvent,readLearningEvents} from '@/lib/portal/learning-event-store';
export const dynamic='force-dynamic';
export async function GET(request:NextRequest){try{const user=await identity(request);const [events,units]=await Promise.all([readLearningEvents(user.id),loadAvailableUnits()]);return NextResponse.json({projection:project(events,units)},{headers:{'cache-control':'private, no-store'}});}catch(error){return failure(error);}}
export async function POST(request:NextRequest){
 try{
  sameOrigin(request);const user=await identity(request);
  if(Number(request.headers.get('content-length')||0)>16000)throw new AcademyError('La respuesta es demasiado larga.',413);
  const raw=await request.text();if(raw.length>16000)throw new AcademyError('La respuesta es demasiado larga.',413);
  const command=learningCommandSchema.parse(JSON.parse(raw));const unit=await loadUnit(command.unitId);if(!unit)throw new AcademyError('Esta unidad todavía no está disponible.',404);
  const previous=await existingLearningEvent(user.id,command);if(previous)return NextResponse.json({event:previous,reconciled:true});
  const history=await readLearningEvents(user.id);
  let event;try{event=validateCommand(command,unit,history);}catch(error){const code=error instanceof Error?error.message:'';throw new AcademyError(code==='lesson_gate'||code==='step_order'?'Completa el paso anterior antes de continuar.':code==='activity_unfinished'?'Trabaja los casos de esta actividad antes de continuar.':code==='content_version'?'Esta lección se actualizó. Guarda tu borrador y vuelve a abrirla.':'No se pudo confirmar este intento. Revisa la actividad y vuelve a intentarlo.',409);}
  return NextResponse.json({event:await appendLearningEvent(user.id,command,event)});
 }catch(error){return failure(error);}
}
