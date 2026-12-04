import fs from 'node:fs';
import {createClient} from '@supabase/supabase-js';
import {loadSupport} from './support-modules.mjs';
const {validateDocuments,validateLinks}=loadSupport('validation'),{taxonomy}=loadSupport('schema');
const docs=validateDocuments(JSON.parse(fs.readFileSync('content/support/catalog.json','utf8'))),media=JSON.parse(fs.readFileSync('content/support/media-manifest.json','utf8'));
validateLinks(docs,[],media.map(m=>m.id));
const labels=[...taxonomy.topics.map(t=>({id:'topic-'+t.id,axis:'topic',label:t.label})),...taxonomy.situations.map(t=>({id:'situation-'+t.id,axis:'situation',label:t.label})),...taxonomy.levels.map(l=>({id:'level-'+l,axis:'level',label:l})),...taxonomy.formats.map(([id,label])=>({id:'format-'+id,axis:'format',label})),...taxonomy.skills.map(([id,label])=>({id:'skill-'+id,axis:'skill',label})),...taxonomy.collections.map(([id,label])=>({id:'collection-'+id,axis:'collection',label}))];
const quote=value=>"'"+JSON.stringify(value).replace(/'/g,"''")+"'::jsonb";
if(process.argv.includes('--local-sql')){
 let sql='begin;\n';for(const r of docs)sql+=`insert into lm_support_resources(id,slug,published_version) values('${r.id}','${r.slug}',1) on conflict(id) do nothing;\ninsert into lm_support_versions(resource_id,version,status,document) values('${r.id}',1,'published',${quote(r)}) on conflict(resource_id,version) do nothing;\n`;
 for(const m of media)sql+=`insert into lm_support_media(id,path,mime,alt,source,sha256) select x.id,x.path,x.mime,x.alt,x.source,x.sha256 from jsonb_populate_record(null::lm_support_media,${quote(m)}) x on conflict(id) do nothing;\n`;
 for(const t of labels)sql+=`insert into lm_support_taxonomy(id,axis,label) select x.id,x.axis,x.label from jsonb_populate_record(null::lm_support_taxonomy,${quote(t)}) x on conflict(id) do nothing;\n`;
 fs.mkdirSync('tmp',{recursive:true});fs.writeFileSync('tmp/support-seed.sql',sql+'commit;\n');console.log('Prepared local seed: '+docs.length+' resources, '+media.length+' files.');
}else if(process.argv.includes('--production')){
 const env={...process.env};for(const line of fs.readFileSync('.env.local','utf8').split(/\r?\n/)){const m=line.match(/^([A-Z_0-9]+)=(.*)$/);if(m)env[m[1]]=m[2].replace(/^['"]|['"]$/g,'');}
 const db=createClient(env.NEXT_PUBLIC_SUPABASE_URL,env.SUPABASE_SERVICE_ROLE_KEY);const check=r=>{if(r.error)throw Error(r.error.message);return r.data;};
 const admin=check(await db.from('profiles').select('id').in('role',['admin','super_admin']).limit(1))[0];if(!admin)throw Error('No configured administrator.');
 for(const m of media){const existing=check(await db.from('lm_support_media').select('sha256').eq('id',m.id).maybeSingle());if(existing&&existing.sha256!==m.sha256)throw Error('Media ID has changed bytes: '+m.id);const {dimensions,...row}=m;check(await db.from('lm_support_media').upsert(row,{onConflict:'id',ignoreDuplicates:true}));}
 check(await db.from('lm_support_taxonomy').upsert(labels,{onConflict:'id',ignoreDuplicates:true}));
 const result=check(await db.rpc('lm_support_save',{p_user:admin.id,p_documents:docs}));console.log(JSON.stringify({resources:result.length,unchanged:result.filter(r=>r.unchanged).length,media:media.length,taxonomy:labels.length}));
}else console.log('Validated only. Use --local-sql or --production explicitly.');
