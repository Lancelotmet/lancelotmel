// Small position/preference updates: latest value wins, serialized, errors remain retryable.
export function createCoalescedWriter<T>(send:(value:T)=>Promise<unknown>,onError:(error:Error)=>void,delay=5000){
 const pending=new Map<string,T>(),saved=new Map<string,string>();
 let timer:ReturnType<typeof setTimeout>|undefined,flight:Promise<void>|undefined;
 function schedule(key:string,value:T){
  if(saved.get(key)===JSON.stringify(value)&&!pending.has(key)&&!flight)return;
  pending.set(key,value);
  if(!timer)timer=setTimeout(()=>{timer=undefined;void flush().catch(()=>{});},delay);
 }
 async function flush():Promise<void>{
  if(timer){clearTimeout(timer);timer=undefined;}
  if(flight){await flight;if(pending.size)return flush();return;}
  if(!pending.size)return;
  flight=(async()=>{while(pending.size){const [key,value]=pending.entries().next().value!;pending.delete(key);const fingerprint=JSON.stringify(value);if(saved.get(key)===fingerprint)continue;try{await send(value);saved.set(key,fingerprint);}catch(e){if(!pending.has(key))pending.set(key,value);onError(e as Error);throw e;}}})();
  try{await flight;}finally{flight=undefined;}
 }
 return {schedule,flush};
}
