// Fresh-project bootstrap only. Existing marketplace example products are excluded.
// This file prepares SQL for review; it never connects to a database itself.
import fs from 'node:fs';
const schema=fs.readFileSync('supabase/schema.sql','utf8');
const base=schema.slice(0,schema.indexOf('-- Seed'))+schema.slice(schema.indexOf('-- Legacy appointment module retained.'));
const order=['20261203_academy.sql','20261203_academy_student_admin.sql','20261204_academy_contact_location.sql','20261204_academy_weekly_reservations.sql','20261205_academy_support_library.sql','20261205_academy_support_catalog_view.sql'];
const strip=s=>s.replace(/^\s*(begin|commit);\s*$/gmi,'');
const sql=['begin;',strip(base),...order.map(file=>'-- '+file+'\n'+strip(fs.readFileSync('supabase/migrations/'+file,'utf8'))),"insert into storage.buckets(id,name,public) values('learner-progress','learner-progress',false) on conflict(id) do update set public=false;","notify pgrst,'reload schema';","commit;","select 'Lancelot schema ready' as result;"].join('\n');
if(/\b(drop table|truncate table)\b/i.test(sql))throw new Error('Unexpected destructive operation.');
fs.mkdirSync('tmp',{recursive:true});fs.writeFileSync('tmp/lancelot-project-bootstrap.sql',sql);
console.log({file:'tmp/lancelot-project-bootstrap.sql',characters:sql.length,transaction:true,marketplaceExampleProducts:false});
