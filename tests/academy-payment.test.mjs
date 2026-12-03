import test from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {createHmac} from 'node:crypto';
import fs from 'node:fs';
import ts from 'typescript';
const require=createRequire(import.meta.url),module={exports:{}};
class AcademyError extends Error{}
const server={AcademyError,checked:r=>{if(r.error)throw r.error;return r.data;}};
const source=ts.transpileModule(fs.readFileSync('lib/academy/mercado-pago.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
new Function('require','exports','module',source)(name=>name==='./server'?server:name==='resend'?{Resend:class{}}:require(name),module.exports,module);
const {validSignature,reconcilePayment}=module.exports;
test('signed webhook authenticates id, timestamp and request id',()=>{
 const now=Date.now(),ts=String(now),secret='fixture-secret',id='abc123',rid='request-fixture';
 const v1=createHmac('sha256',secret).update(`id:${id};request-id:${rid};ts:${ts};`).digest('hex');
 assert.equal(validSignature(`ts=${ts},v1=${v1}`,rid,id,secret,now),true);
 assert.equal(validSignature(`ts=${ts},v1=${v1}`,rid,'different',secret,now),false);
 assert.equal(validSignature(`ts=${ts},v1=${v1}`,'different',id,secret,now),false);
 assert.equal(validSignature(`ts=${ts},v1=${v1}`,rid,id,secret,now+700000),false);
 assert.equal(validSignature(null,rid,id,secret,now),false);
});
test('provider verification rejects wrong recipient, currency and environment before database writes',async()=>{
 const previous=globalThis.fetch;process.env.MERCADO_PAGO_ACCESS_TOKEN='fixture-only';process.env.MERCADO_PAGO_COLLECTOR_ID='fixture-seller';process.env.MERCADO_PAGO_USE_SANDBOX='true';
 try{for(const p of [{collector_id:'wrong',currency_id:'COP',live_mode:false},{collector_id:'fixture-seller',currency_id:'USD',live_mode:false},{collector_id:'fixture-seller',currency_id:'COP',live_mode:true}]){globalThis.fetch=async()=>({ok:true,json:async()=>p});await assert.rejects(()=>reconcilePayment('123'),AcademyError);}}finally{globalThis.fetch=previous;}
});
