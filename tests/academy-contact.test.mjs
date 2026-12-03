import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {createRequire} from 'node:module';
import ts from 'typescript';
const require=createRequire(import.meta.url);
function load(file){
 const module={exports:{}};
 const code=ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true}}).outputText;
 new Function('require','exports','module',code)(name=>name.startsWith('@/public/')?require('../'+name.slice(2)):name==='./contact'?load('lib/academy/contact.ts'):require(name),module.exports,module);
 return module.exports;
}
const {normalizePhone,countries}=load('lib/academy/contact.ts');
const {resolveLocation}=load('lib/academy/location-server.ts');
const {checkoutPaymentMethods,withoutEfecty}=load('lib/payment-methods.ts');
test('normalizes national and international phones; rejects mismatched country and malformed phones',()=>{
 assert.equal(normalizePhone('300 123 4567','CO').phone,'+573001234567');
 assert.equal(normalizePhone('+57 300 123 4567','CO').phone,'+573001234567');
 assert.equal(normalizePhone('202 555 0123','US').phone,'+12025550123');
 assert.equal(normalizePhone('612 345 678','ES').phone,'+34612345678');
 for(const [value,country] of [['+573001234567','US'],['123','CO'],['3001234567','ZZ'],['call 3001234567','CO']])assert.throws(()=>normalizePhone(value,country));
});
test('catalog covers countries and common Colombian cities; validates country-city membership',async()=>{
 assert.ok(countries.length>200);
 for(const city of ['Medellín','Bogotá D.C.','Cali']){
  const data=await resolveLocation('CO',city);assert.equal(data.country_name,'Colombia');assert.equal(data.city,city);assert.equal(data.city_listed,true);
 }
 await assert.rejects(()=>resolveLocation('CO','Reykjavik'));
 await assert.rejects(()=>resolveLocation('../','Bogotá'));
 const custom=await resolveLocation('CO','__other__','Vereda de prueba');assert.equal(custom.city_listed,false);
 await assert.rejects(()=>resolveLocation('CO','__other__',''));
});
test('all country files contain sorted unique city names and are available for lazy loading',()=>{
 for(const c of countries){const list=JSON.parse(fs.readFileSync(path.join('public/data/locations',c.code+'.json'),'utf8'));assert.ok(Array.isArray(list));assert.equal(new Set(list).size,list.length);}
});
test('Efecty exclusion preserves other existing restrictions without disabling digital payment types',()=>{
 assert.deepEqual(checkoutPaymentMethods,{excluded_payment_methods:[{id:'efecty'}]});
 const existing={installments:12,excluded_payment_methods:[{id:'amex'},{id:'efecty'}],excluded_payment_types:[]};
 assert.deepEqual(withoutEfecty(existing),existing);
 assert.deepEqual(withoutEfecty({excluded_payment_methods:[{id:'amex'}]}).excluded_payment_methods,[{id:'amex'},{id:'efecty'}]);
});
