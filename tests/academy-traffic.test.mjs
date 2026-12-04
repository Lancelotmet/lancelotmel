import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import ts from 'typescript';
import {Module,createRequire} from 'node:module';
import path from 'node:path';
async function load(file){const code=ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.ES2022,target:ts.ScriptTarget.ES2022}}).outputText;return import(`data:text/javascript;base64,${Buffer.from(code).toString('base64')}`);}
const {createReadCache}=await load('lib/academy/read-cache.ts');
const {createCoalescedWriter}=await load('lib/academy/coalesced-writer.ts');
const {pendingWrites}=await load('lib/academy/pending-writes.ts');
const {practiceSummary,addPracticeAttempt}=await load('lib/support/practice-summary.ts');

test('practice counters stay accurate without retaining the answer history',()=>{
 let state={attempts:[{correct:true,assistance:'hinted'},{correct:false,assistance:'independent'}]};
 assert.deepEqual(practiceSummary(state),{independent:0,hinted:1,revealed:0});
 const summary=addPracticeAttempt(practiceSummary(state),{correct:true,assistance:'revealed'});
 assert.deepEqual(summary,{independent:0,hinted:1,revealed:1});
 assert.equal(addPracticeAttempt(summary,{correct:false,assistance:'independent'}),summary);
 assert.equal(practiceSummary({...state,attemptSummary:summary}),summary);
});

test('learner counters request only HEAD counts scoped to the current user',async()=>{
 const queries=[];let fail=false;
 const academy={db:()=>({from(table){const record={table,filters:{}};queries.push(record);const q={select(columns,options){record.columns=columns;record.options=options;return q;},eq(k,v){record.filters[k]=v;return q;},then(resolve,reject){return Promise.resolve({data:null,count:{independent:12000,hinted:3000,revealed:400}[record.filters.assistance],error:fail?new Error('unavailable'):null}).then(resolve,reject);}};return q;}}),checked:r=>{if(r.error)throw r.error;return r.data;}};
 const file=path.resolve('lib/support/server.ts'),native=createRequire(file),m=new Module(file);m.filename=file;m.require=id=>id==='server-only'?{}:id==='@/lib/academy/server'?academy:id==='@/lib/academy/read-cache'?{createReadCache}:id==='./schema'?{}:native(id);
 m._compile(ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,file);
 assert.deepEqual(await m.exports.learnerAttemptSummary('student-a'),{independent:12000,hinted:3000,revealed:400});
 assert.equal(queries.length,3);
 for(const q of queries){assert.equal(q.table,'lm_support_attempts');assert.deepEqual(q.options,{count:'exact',head:true});assert.equal(q.filters.user_id,'student-a');assert.equal(q.filters.correct,true);}
 fail=true;await assert.rejects(m.exports.learnerAttemptSummary('student-b'),/unavailable/);
});
test('pending preferences survive reload, exclude answers and stay isolated by account',()=>{
 const values=new Map(),storage={getItem:k=>values.get(k)||null,setItem:(k,v)=>values.set(k,v),removeItem:k=>values.delete(k)};
 const a=pendingWrites('a',storage),b=pendingWrites('b',storage),first={action:'preferences',preferences:{rate:.75}},second={action:'preferences',preferences:{rate:1}};
 a.record(first);a.record(second);a.complete(first);a.record({action:'answer',answer:'private'});
 assert.deepEqual(pendingWrites('a',storage).read(),[second]);assert.deepEqual(b.read(),[]);a.complete(second);assert.deepEqual(a.read(),[]);a.record(first);a.clear();assert.deepEqual(a.read(),[]);
});
test('reads coalesce concurrent requests, expire, retry failures, and isolate owners',async()=>{
 let now=0,calls=0;const cache=createReadCache({ttl:50,limit:3,now:()=>now});
 const get=key=>cache.get(key,async()=>{calls++;await Promise.resolve();return key+calls;});
 const values=await Promise.all([get('user-a'),get('user-a'),get('user-a')]);assert.equal(calls,1);assert.deepEqual(values,['user-a1','user-a1','user-a1']);
 await get('user-b');assert.equal(calls,2);now=51;await get('user-a');assert.equal(calls,3);
 await assert.rejects(cache.get('error',async()=>{throw Error('offline');}));assert.equal(await cache.get('error',async()=>42),42);
 cache.clear();await get('user-a');assert.equal(calls,4);
});
test('invalidated in-flight responses cannot repopulate another session cache',async()=>{
 const cache=createReadCache();let resolve;const old=cache.get('owner',()=>new Promise(r=>resolve=r));cache.clear();cache.set('owner','new session');resolve('old session');await old;assert.equal(await cache.get('owner',async()=>0),'new session');
});
test('read cache is bounded and publication versions have separate keys',async()=>{
 const cache=createReadCache({limit:2});cache.set('guide:1','v1');cache.set('guide:2','v2');assert.equal(await cache.get('guide:2',async()=>0),'v2');cache.set('other:1','other');assert.equal(await cache.get('guide:1',async()=>'refetched'),'refetched');
});
test('rapid audio and preference changes save only final values; no repeat writes',async()=>{
 const sent=[];const writer=createCoalescedWriter(async v=>sent.push(v),()=>{},5000);
 for(let i=0;i<20;i++)writer.schedule('position',{index:i});writer.schedule('preferences',{rate:1});writer.schedule('preferences',{rate:.75});await writer.flush();assert.deepEqual(sent,[{index:19},{rate:.75}]);writer.schedule('position',{index:19});await writer.flush();assert.equal(sent.length,2);
});
test('writes serialize, preserve the newest position, and retain failures for retry',async()=>{
 const sent=[];let release;const writer=createCoalescedWriter(async v=>{sent.push(v);if(v===1)await new Promise(r=>release=r);},()=>{});
 writer.schedule('position',1);const first=writer.flush();writer.schedule('position',2);writer.schedule('position',3);release();await first;await writer.flush();assert.deepEqual(sent,[1,3]);
 let fail=true,errors=0;const retry=createCoalescedWriter(async()=>{if(fail)throw Error('offline');},()=>errors++);retry.schedule('position',4);await assert.rejects(retry.flush());fail=false;await retry.flush();assert.equal(errors,1);
});
test('shared published content avoids repeated large queries but observes unpublish immediately',async()=>{
 const catalog=JSON.parse(fs.readFileSync('content/support/catalog.json','utf8'));let version=1,largeReads=0,versionReads=0,access=true;
 const document={...catalog[0],contentVersion:1};
 const db={from(table){const query={select(){return query;},not(){return query;},order(){return query;},eq(){return query;},maybeSingle:async()=>({data:{published_version:version},error:null}),single:async()=>{versionReads++;return {data:{document:{...document,contentVersion:version}},error:null};}};query.table=table;return query;}};
 const checked=r=>{if(r.error)throw r.error;return r.data;};
 const academy={db:()=>db,allRows:async q=>{if(q.table==='lm_support_resources')return version?[{id:document.id,published_version:version}]:[];largeReads++;return version?[{id:document.id,document:{...document,contentVersion:version}}]:[];},checked,required:checked,identity:async()=>({id:'student',role:'student'}),rpc:async()=>access,AcademyError:class extends Error{constructor(message,status){super(message);this.status=status;}}};
 const file=path.resolve('lib/support/server.ts'),native=createRequire(file),m=new Module(file);m.filename=file;m.require=id=>id==='server-only'?{}:id==='@/lib/academy/server'?academy:id==='@/lib/academy/read-cache'?{createReadCache}:id==='./schema'?{resourceSchema:{parse:x=>x}}:native(id);
 m._compile(ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,file);
 const api=m.exports;for(let i=0;i<10;i++){await api.supportIdentity();await api.publishedCatalog();await api.publishedResource(document.id);}assert.equal(largeReads,1);assert.equal(versionReads,0);
 version=2;assert.equal((await api.publishedResource(document.id)).contentVersion,2);assert.equal(versionReads,1);
 version=null;await assert.rejects(api.publishedResource(document.id),e=>e.status===404);assert.deepEqual(await api.publishedCatalog(),[]);
 access=false;await assert.rejects(api.supportIdentity(),e=>e.status===403);
 const previous=Buffer.byteLength(JSON.stringify({...document,searchText:JSON.stringify(document.body)}));const compact=Buffer.byteLength(JSON.stringify(api.metadata(document)));assert.ok(compact<previous);
});
