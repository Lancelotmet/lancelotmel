'use client';
import {createContext,useCallback,useContext,useEffect,useMemo,useRef,useState,type ReactNode} from 'react';
import {createReadCache} from '@/lib/academy/read-cache';
import {createSupabaseBrowserClient} from '@/lib/supabase/browser';
import {pendingWrites} from '@/lib/academy/pending-writes';
import {API,supportFetch} from './api';
export type StateUpdate=(state:any)=>any;
const Session=createContext<ReturnType<typeof useSessionData>|null>(null);
function useSessionData(ownerId?:string){
 const [data,setData]=useState<any>(null),[error,setError]=useState(''),[loading,setLoading]=useState(false);
 const loadingTask=useRef<Promise<void>|null>(null);
 const reads=useMemo(()=>createReadCache<any>({ttl:120000,limit:30}),[]);
 const outbox=useMemo(()=>{let storage:Storage|undefined;try{if(typeof window!=='undefined')storage=window.sessionStorage;}catch{}return pendingWrites(ownerId||'local-review',storage);},[ownerId]);
 const active=useRef(true);
 const request=useCallback(async(body?:unknown,url=API)=>{
  try{if(!active.current)throw new Error('La sesión cambió. Vuelve a ingresar al portal.');const value=body?await supportFetch(body,url):await reads.get(url,()=>supportFetch(undefined,url));if(!active.current)throw new Error('La sesión cambió. Vuelve a ingresar al portal.');return value;}
  catch(e){if((e as any).status===409)reads.clear();if((e as any).status===401||(e as any).status===403){reads.clear();setData(null);}throw e;}
 },[reads]);
 const load=useCallback((force=false):Promise<void>=>{
  if(loadingTask.current)return loadingTask.current;
  const task=(async()=>{setLoading(true);setError('');if(force)reads.clear();try{for(const body of outbox.read()){try{await request(body);outbox.complete(body);}catch(e){if((e as any).status===409){outbox.complete(body);continue;}throw e;}}setData(await request());}catch(e){setError((e as Error).message);}finally{setLoading(false);}})();
  loadingTask.current=task;void task.finally(()=>{if(loadingTask.current===task)loadingTask.current=null;});return task;
 },[reads,request,outbox]);
 const update=useCallback((fn:StateUpdate)=>setData((d:any)=>d?{...d,state:fn(d.state)}:d),[]);
 useEffect(()=>{void load();},[load]);
 useEffect(()=>{if(!ownerId)return;const {data:{subscription}}=createSupabaseBrowserClient().auth.onAuthStateChange((event,session)=>{if(event==='SIGNED_OUT'||session&&session.user.id!==ownerId){active.current=false;reads.clear();outbox.clear();setData(null);setError('La sesión cambió. Vuelve a ingresar al portal.');}});return()=>subscription.unsubscribe();},[ownerId,reads,outbox]);
 return {data,error,setError,load,loading,update,request,outbox};
}
export function SupportSession({children,ownerId}:{children:ReactNode;ownerId?:string}){const value=useSessionData(ownerId);return <Session.Provider value={value}>{children}</Session.Provider>;}
export function useSupportSession(){return useContext(Session);}
