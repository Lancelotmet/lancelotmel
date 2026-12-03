import test from 'node:test';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {createServer} from 'node:net';
import fs from 'node:fs';
import {setTimeout as delay} from 'node:timers/promises';

test('production server accepts large cookie headers while retaining a finite limit and private routes', {timeout:60000}, async()=>{
 assert.ok(fs.existsSync('.next/standalone/server.js'),'Run npm run build first');
 const listener=createServer();listener.listen(0,'127.0.0.1');await once(listener,'listening');
 const port=listener.address().port;await new Promise(resolve=>listener.close(resolve));
 const start=JSON.parse(fs.readFileSync('package.json','utf8')).scripts.start.split(' ');
 assert.equal(start.shift(),'node');
 const child=spawn(process.execPath,start,{env:{...process.env,PORT:String(port),NODE_ENV:'production'},stdio:['ignore','pipe','pipe'],windowsHide:true});
 const exited=once(child,'exit');
 // Keep output drained; do not expose environment variables or session data in diagnostics.
 child.stdout.resume();child.stderr.resume();
 const base=`http://127.0.0.1:${port}`;
 try{
  let ready=false;
  for(let i=0;i<80;i++){
   if(child.exitCode!==null)throw new Error('Standalone server stopped before becoming ready');
   try{const r=await fetch(base+'/api/version',{signal:AbortSignal.timeout(1000)});await r.arrayBuffer();if(r.ok){ready=true;break;}}catch{}
   await delay(250);
  }
  assert.ok(ready,'Standalone server did not become ready');
  for(const size of [0,18000,36000,60000]){
   const r=await fetch(base+'/api/version',{headers:size?{cookie:'qa_header_probe='+'x'.repeat(size)}:{},signal:AbortSignal.timeout(10000)});
   assert.equal(r.status,200,`Expected working request with ${size} synthetic cookie bytes`);await r.arrayBuffer();
  }
  const privatePage=await fetch(base+'/portal/academico',{headers:{cookie:'qa_header_probe='+'x'.repeat(18000)},redirect:'manual',signal:AbortSignal.timeout(10000)});
  assert.equal(privatePage.status,307);assert.equal(new URL(privatePage.headers.get('location'),base).pathname,'/login');await privatePage.arrayBuffer();
  const data=await fetch(base+'/api/academy/dashboard',{headers:{cookie:'qa_header_probe='+'x'.repeat(18000)},signal:AbortSignal.timeout(10000)});
  assert.equal(data.status,401);await data.arrayBuffer();
  const oversized=await fetch(base+'/api/version',{headers:{cookie:'qa_header_probe='+'x'.repeat(70000)},signal:AbortSignal.timeout(10000)});
  assert.equal(oversized.status,431,'Requests exceeding the bounded limit must still be rejected');await oversized.arrayBuffer();
 }finally{child.kill();await exited;}
});
