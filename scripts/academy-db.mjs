import fs from 'node:fs';
import { spawnSync } from 'node:child_process';
import { createClient } from '@supabase/supabase-js';
const env = {...process.env};
for (const line of fs.readFileSync('.env.local','utf8').split(/\r?\n/)) { const m=line.match(/^([A-Z_0-9]+)=(.*)$/); if(m) env[m[1]]=m[2].replace(/^['"]|['"]$/g,''); }
const url=env.NEXT_PUBLIC_SUPABASE_URL;
const db=createClient(url,env.SUPABASE_SERVICE_ROLE_KEY||env.SUPABASE_SECRET_KEY);
if(process.argv[2]==='probe') {
 const {data,error}=await db.from('profiles').select('role').limit(10);
 console.log(JSON.stringify({host:new URL(url).hostname,profiles:error?error.code:data?.map(x=>x.role)}));
 const passwordFile=fs.readFileSync('DatabasePasword.txt','utf8').trim();
 console.log(JSON.stringify({passwordFileLines:passwordFile.split(/\r?\n/).length,postgresUrl:passwordFile.startsWith('postgres'),passwordOnly:!passwordFile.includes('\n')&&!passwordFile.includes(' ')}));
} else {
 const secret=fs.readFileSync('DatabasePasword.txt','utf8').trim().split(/\r?\n/).find(x=>x.trim()&&!x.includes(':'))?.trim();
 const ref=process.env.ACADEMY_DB_REF||new URL(url).hostname.split('.')[0];
 const pgEnv={...env,PGPASSWORD:secret,PGCONNECT_TIMEOUT:'10',PGSSLMODE:'require'};
 const host=process.env.ACADEMY_DB_HOST||`aws-1-us-west-2.pooler.supabase.com`;
 const user=host.startsWith('db.')?'postgres':`postgres.${ref}`;
 const args=['-h',host,'-U',user,'-d','postgres','-v','ON_ERROR_STOP=1'];
 if(process.argv[2]==='migrate') {
  for(const file of fs.readdirSync('supabase/migrations').filter(name=>/^20261203_academy.*\.sql$/.test(name)).sort()) args.push('-f',`supabase/migrations/${file}`);
 }
 else if(process.argv[2]==='migrate-file') {
  const file=process.argv[3];
  if(!/^\d{8}_academy_[a-z_]+\.sql$/.test(file||''))throw Error('Expected an academy migration filename.');
  args.push('-f',`supabase/migrations/${file}`);
 }
 else if(process.argv[2]==='test') args.push('-f','tests/academy.sql');
 else args.push('-c','select current_database(),current_user');
 const result=spawnSync('C:/Program Files/PostgreSQL/18/bin/psql.exe',args,{env:pgEnv,encoding:'utf8'});
 console.log(result.stdout); console.error(result.stderr); process.exitCode=result.status??1;
}
