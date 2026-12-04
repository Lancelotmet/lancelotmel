import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import ts from 'typescript';
const curriculum=JSON.parse(fs.readFileSync('content/academy/curriculo-2027.json','utf8'));
const source=ts.transpileModule(fs.readFileSync('lib/academy/campaign-navigation.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.ES2022,target:ts.ScriptTarget.ES2022}}).outputText;
const {campaignHref}=await import(`data:text/javascript;base64,${Buffer.from(source).toString('base64')}`);
test('complete A1 and B1 curriculum: 48 unique units in their original module order',()=>{
 assert.deepEqual(curriculum.courses.map(c=>c.level),['A1','B1']);
 const codes=[];
 for(const c of curriculum.courses){
  assert.equal(c.modules.length,6);
  c.modules.forEach((m,i)=>{
   assert.equal(m.number,i+1);assert.equal(m.start_week,i*4+1);assert.equal(m.end_week,(i+1)*4);assert.equal(m.units.length,4);
   for(const key of ['goal','mindset','transfer','checkpoint','badge'])assert.ok(m[key].length>10);
   m.units.forEach((u,j)=>{assert.equal(u.number,i*4+j+1);assert.equal(u.code,`${c.level}-U${String(u.number).padStart(2,'0')}`);codes.push(u.code);for(const key of ['title','can','game','evidence'])assert.ok(u[key].length>5);});
  });
  assert.equal(c.final_steps.length,5);assert.equal(c.dimensions.length,6);
 }
 assert.equal(new Set(codes).size,48);
});
test('selected level wins over incoming level while preserving enrollment mode and attribution',()=>{
 const url=new URL(campaignHref('/matricula?mode=returning','?level=A1&shift=evening&utm_source=whatsapp&utm_campaign=school&unrelated=ignored','B1'),'https://lancelotmet.com');
 assert.equal(url.searchParams.get('level'),'B1');assert.equal(url.searchParams.get('mode'),'returning');assert.equal(url.searchParams.get('shift'),'evening');assert.equal(url.searchParams.get('utm_source'),'whatsapp');assert.equal(url.searchParams.get('utm_campaign'),'school');assert.equal(url.searchParams.has('unrelated'),false);
 assert.equal(new URL(campaignHref('/matricula','','A1'),'https://lancelotmet.com').searchParams.get('utm_campaign'),'prom2027');
 assert.equal(campaignHref('/portal/academico?section=payments','','B1'),'/portal/academico?section=payments');
});
