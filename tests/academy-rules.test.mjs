import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import ts from 'typescript';
const code=ts.transpileModule(fs.readFileSync('lib/academy/rules.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.ES2022,target:ts.ScriptTarget.ES2022}}).outputText;
const rules=await import(`data:text/javascript;base64,${Buffer.from(code).toString('base64')}`);
test('confirmed 24-hour examples and exact boundary',()=>{
 const original='2027-01-12T07:00:00-05:00',target='2027-01-11T07:00:00-05:00';
 assert.equal(rules.canReschedule(original,target,Date.parse('2027-01-10T06:00:00-05:00')),true);
 assert.equal(rules.canReschedule(original,target,Date.parse('2027-01-10T18:00:00-05:00')),false);
 assert.equal(rules.canReschedule(target,original,Date.parse('2027-01-10T18:00:00-05:00')),false);
 assert.equal(rules.canReschedule(target,original,Date.parse('2027-01-10T07:00:00-05:00')),true);
});
test('initial booking uses previous Colombia week without extra 24h restriction',()=>{
 assert.equal(rules.priorWeekWindow('2027-01-11T07:00:00-05:00',Date.parse('2027-01-10T23:59:59-05:00')),true);
 assert.equal(rules.priorWeekWindow('2027-01-11T07:00:00-05:00',Date.parse('2027-01-11T00:00:00-05:00')),false);
 assert.equal(rules.priorWeekWindow('2027-01-05T07:00:00-05:00',Date.parse('2027-01-03T23:59:59-05:00')),true);
});
test('exact schedules and prices',()=>{
 assert.equal(rules.schedule('A1','morning').weekdays,'7:00–8:00 a. m.');assert.equal(rules.schedule('B1','evening').weekdays,'7:00–8:00 p. m.');
 assert.equal(rules.schedule('A1','evening').saturday,'2:00–3:00 p. m.');assert.equal(rules.schedule('B1','morning').saturday,'3:00–4:00 p. m.');
 assert.equal(rules.MONTHLY_COP+rules.ENROLLMENT_COP,155000);
});
test('CSV protects formula execution and quotes',()=>{assert.equal(rules.csvCell('=1+1'),'"\'=1+1"');assert.equal(rules.csvCell('a"b'),'"a""b"');});
test('Meet appears only for a reservation from exactly 24 hours before until session end',()=>{
 const session={starts_at:'2027-01-05T07:00:00-05:00',ends_at:'2027-01-05T08:00:00-05:00',status:'available'};
 const start=Date.parse(session.starts_at);
 assert.equal(rules.canViewMeet(session,true,start-86400001),false);
 assert.equal(rules.canViewMeet(session,true,start-86400000),true);
 assert.equal(rules.canViewMeet(session,false,start),false);
 assert.equal(rules.canViewMeet({...session,status:'cancelled'},true,start),false);
 assert.equal(rules.canViewMeet(session,true,Date.parse(session.ends_at)+1),false);
});
