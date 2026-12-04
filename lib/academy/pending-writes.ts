// Only tiny, unsent position/preferences records, isolated to this tab and owner.
// Never stores credentials, answers, payment information or a cached permission.
export function pendingWrites(owner:string,storage?:Pick<Storage,'getItem'|'setItem'|'removeItem'>){
 const key='lancelot:pending-support:'+owner;
 const identity=(v:any)=>v.action==='preferences'?'preferences':[v.action,v.resourceId,v.version,v.runId].join(':');
 function read():any[]{try{const saved=JSON.parse(storage?.getItem(key)||'null');return saved&&Date.now()-saved.at<600000&&Array.isArray(saved.items)?saved.items.filter((v:any)=>['preferences','position'].includes(v.action)&&JSON.stringify(v).length<20000).slice(-20):[];}catch{return[];}}
 function write(items:any[]){try{if(items.length)storage?.setItem(key,JSON.stringify({at:Date.now(),items:items.slice(-20)}));else storage?.removeItem(key);}catch{/* Memory queue still works when browser storage is unavailable. */}}
 return {read,record(value:any){if(['preferences','position'].includes(value.action))write([...read().filter(v=>identity(v)!==identity(value)),value]);},complete(value:any){write(read().filter(v=>JSON.stringify(v)!==JSON.stringify(value)));},clear(){try{storage?.removeItem(key);}catch{}}};
}
