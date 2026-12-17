import 'server-only';
import {createHash} from 'node:crypto';
import type {LearningCommand,LearningEvent} from '@/lib/stream/learning-types';
const bucket='learner-progress';
type Envelope={command:LearningCommand;event:LearningEvent};
const cache=new Map<string,{used:number;items:Map<string,Envelope>}>();
function settings(){const url=process.env.NEXT_PUBLIC_SUPABASE_URL;const secret=process.env.SUPABASE_SECRET_KEY||process.env.SUPABASE_SERVICE_ROLE_KEY;if(!url||!secret)throw new Error('learning_storage_unconfigured');return {url,headers:{apikey:secret,authorization:`Bearer ${secret}`}};}
function prefix(userId:string){if(!/^[\da-f-]{36}$/i.test(userId))throw new Error('identity_invalid');return `${userId}/english-learning/events`;}
function name(id:string){if(!/^[\da-f-]{36}$/i.test(id))throw new Error('event_id_invalid');return `${id}.json`;}
const fingerprint=(value:LearningCommand)=>createHash('sha256').update(JSON.stringify(Object.fromEntries(Object.entries(value).sort(([a],[b])=>a.localeCompare(b))))).digest('hex');
async function read(userId:string,id:string):Promise<Envelope|null>{const c=settings();const res=await fetch(`${c.url}/storage/v1/object/${bucket}/${prefix(userId)}/${name(id)}`,{headers:c.headers,cache:'no-store',signal:AbortSignal.timeout(15000)});if(res.status===404)return null;if(!res.ok){const error=await res.json().catch(()=>null);if(String(error?.statusCode)==='404')return null;throw new Error('learning_storage_read');}return res.json();}
export async function readLearningEvents(userId:string):Promise<LearningEvent[]> {
 const c=settings();let state=cache.get(userId);if(!state){state={used:Date.now(),items:new Map()};cache.set(userId,state);}state.used=Date.now();for(const [id,v]of cache)if(v.used<Date.now()-300000)cache.delete(id);
 const names:string[]=[];
 for(let offset=0;;offset+=1000){const response=await fetch(`${c.url}/storage/v1/object/list/${bucket}`,{method:'POST',headers:{...c.headers,'content-type':'application/json'},body:JSON.stringify({prefix:prefix(userId),limit:1000,offset,sortBy:{column:'name',order:'asc'}}),cache:'no-store',signal:AbortSignal.timeout(15000)});if(!response.ok)throw new Error('learning_storage_list');const rows=await response.json() as {name:string}[];for(const row of rows)if(/^[\da-f-]{36}\.json$/i.test(row.name))names.push(row.name.slice(0,-5));if(rows.length<1000)break;}
 const missing=names.filter(id=>!state!.items.has(id));for(let i=0;i<missing.length;i+=8){const batch=await Promise.all(missing.slice(i,i+8).map(async id=>({id,envelope:await read(userId,id)})));for(const {id,envelope}of batch){if(!envelope)throw new Error('learning_storage_incomplete');state.items.set(id,envelope);}}
 return names.map(id=>state!.items.get(id)!.event);
}
export async function existingLearningEvent(userId:string,command:LearningCommand){const found=await read(userId,command.eventId);if(!found)return null;if(fingerprint(found.command)!==fingerprint(command))throw new Error('event_conflict');return found.event;}
export async function appendLearningEvent(userId:string,command:LearningCommand,event:LearningEvent){
 const c=settings(),envelope={command,event};
 const response=await fetch(`${c.url}/storage/v1/object/${bucket}/${prefix(userId)}/${name(command.eventId)}`,{method:'POST',headers:{...c.headers,'content-type':'application/json','x-upsert':'false'},body:JSON.stringify(envelope),signal:AbortSignal.timeout(15000)});
 if(!response.ok){const found=await existingLearningEvent(userId,command);if(found)return found;throw new Error('learning_storage_write');}
 cache.get(userId)?.items.set(command.eventId,envelope);return event;
}
