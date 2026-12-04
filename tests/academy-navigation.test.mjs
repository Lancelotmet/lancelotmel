import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import ts from 'typescript';
const code=ts.transpileModule(fs.readFileSync('lib/academy/navigation.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.ES2022,target:ts.ScriptTarget.ES2022}}).outputText;
const {loginDestination,STUDENT_PORTAL,portalInitialTab}=await import(`data:text/javascript;base64,${Buffer.from(code).toString('base64')}`);
test('existing portal bookmarks and default login use academic portal',()=>{
 for(const next of [null,'','/portal','/portal/'])assert.equal(loginDestination(next),STUDENT_PORTAL);
 assert.equal(loginDestination('/portal?section=payments'),'/portal/academico?section=payments');
 assert.equal(portalInitialTab('payments'),'Mi matrícula y pagos');
 assert.equal(portalInitialTab('agenda'),'Mi agenda');
 assert.equal(loginDestination('/portal/academico?section=agenda'),'/portal/academico?section=agenda');
});
test('admin, marketplace and existing learning destinations remain usable',()=>{
 for(const next of ['/admin/academia','/my-library','/checkout?mode=returning','/portal/grammar/capsule/example'])assert.equal(loginDestination(next),next);
});
test('login refuses external, malformed and disguised redirect targets',()=>{
 for(const next of ['https://evil.example','//evil.example','/\\evil.example','/%5cevil.example','/%2fevil.example','/\nevil.example','javascript:alert(1)','/%'])assert.equal(loginDestination(next),STUDENT_PORTAL);
});
