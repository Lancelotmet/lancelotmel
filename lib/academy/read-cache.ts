// Bounded process/tab memory only. Never stores credentials or authorization decisions.
export function createReadCache<T>({ttl=120000,limit=100,now=Date.now}:{ttl?:number;limit?:number;now?:()=>number}={}){
 const entries=new Map<string,{value?:T;expires:number;pending?:Promise<T>}>();
 return {
  async get(key:string,loader:()=>Promise<T>):Promise<T>{
   let entry=entries.get(key);
   if(entry?.pending)return entry.pending;
   if(entry&&entry.expires>now())return entry.value as T;
   entry={expires:0};entries.delete(key);entries.set(key,entry);
   while(entries.size>limit)entries.delete(entries.keys().next().value!);
   const current=entry;
   current.pending=loader().then(value=>{if(entries.get(key)===current){current.value=value;current.expires=now()+ttl;current.pending=undefined;}return value;},error=>{if(entries.get(key)===current)entries.delete(key);throw error;});
   return current.pending;
  },
  set(key:string,value:T){entries.delete(key);entries.set(key,{value,expires:now()+ttl});while(entries.size>limit)entries.delete(entries.keys().next().value!);},
  delete(key:string){entries.delete(key);},
  clear(){entries.clear();}
 };
}
