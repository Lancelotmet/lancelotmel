import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import ts from 'typescript';
const compile=file=>ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.ES2022,target:ts.ScriptTarget.ES2022}}).outputText;
const dataURL=code=>`data:text/javascript;base64,${Buffer.from(code).toString('base64')}`;
const agenda=await import(dataURL(compile('lib/academy/scheduling.ts').replace("'./rules'",JSON.stringify(dataURL(compile('lib/academy/rules.ts'))))));
const now=Date.parse('2027-01-10T07:00:00-05:00');
const session={id:'target',starts_at:'2027-01-11T07:00:00-05:00',ends_at:'2027-01-11T08:00:00-05:00',status:'available',capacity:20,occupied:19};
const original={...session,id:'original',starts_at:'2027-01-12T07:00:00-05:00'};
test('weekly agenda defaults to next Colombia week and sorts published weeks',()=>{
 assert.equal(agenda.colombiaMonday(Date.parse('2027-01-11T04:59:59Z')),'2027-01-04');
 assert.equal(agenda.colombiaMonday(Date.parse('2027-01-11T05:00:00Z')),'2027-01-11');
 assert.deepEqual(agenda.agendaWeeks([{week_of:'2027-01-18'},{week_of:'2027-01-11'},{week_of:'2027-01-11'}]),['2027-01-11','2027-01-18']);
 assert.equal(agenda.initialAgendaWeek(['2027-01-04','2027-01-11','2027-01-18'],now),'2027-01-11');
 assert.equal(agenda.initialAgendaWeek([],now),'');
});
test('initial booking, full capacity, cancelled session and attendance',()=>{
 assert.equal(agenda.bookingChoice(session,undefined,true,false,now).allowed,true);
 for(const [s,active,attended] of [[{...session,occupied:20},true,false],[{...session,status:'cancelled'},true,false],[session,false,false],[session,true,true]])assert.equal(agenda.bookingChoice(s,undefined,active,attended,now).allowed,false);
 assert.equal(agenda.bookingChoice(session,undefined,true,false,Date.parse('2027-01-11T05:00:00Z')).allowed,false);
 assert.equal(agenda.bookingChoice({...session,occupied:21},undefined,true,false,now).remaining,0);
});
test('change boundaries check both sessions and keep selected full reservation visible',()=>{
 assert.equal(agenda.bookingChoice(session,original,true,false,now).allowed,true);
 assert.equal(agenda.bookingChoice(session,original,true,false,now+1).allowed,false);
 assert.equal(agenda.bookingChoice(original,session,true,false,now+1).allowed,false);
 const full={...original,occupied:20};
 assert.equal(agenda.bookingChoice(full,full,true,false,now).selected,true);
 assert.equal(agenda.bookingChoice(full,full,true,false,now).reason,'Reserva confirmada');
});
