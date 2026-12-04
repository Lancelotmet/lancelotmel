// Run deliberately after catalog publication. The public landing never queries Supabase.
import fs from 'node:fs';
import {createClient} from '@supabase/supabase-js';
const env={...process.env};for(const line of fs.readFileSync('.env.local','utf8').split(/\r?\n/)){const m=line.match(/^([A-Z_0-9]+)=(.*)$/);if(m)env[m[1]]=m[2].replace(/^['"]|['"]$/g,'');}
const db=createClient(env.NEXT_PUBLIC_SUPABASE_URL,env.SUPABASE_SERVICE_ROLE_KEY||env.SUPABASE_SECRET_KEY,{auth:{persistSession:false}});
const rows=[];for(let offset=0;;offset+=1000){const {data,error}=await db.from('lm_support_published').select('id,document').order('id').range(offset,offset+999);if(error)throw error;rows.push(...data);if(data.length<1000)break;}
const resources=rows.map(r=>r.document).filter(r=>r.status==='published'&&r.accessPolicy==='SUPPORT_ON_ENROLLMENT');
const count=kind=>resources.filter(r=>r.body.kind===kind).length;
const entries=id=>resources.find(r=>r.id===id)?.body.entries.length||0;
const questions=resources.filter(r=>r.body.kind==='practice').flatMap(r=>r.body.questions);
const summary={verifiedAt:new Date().toISOString(),source:'lm_support_published',accessPolicy:'SUPPORT_ON_ENROLLMENT',counts:{resources:resources.length,guides:count('guide'),verbs:entries('reference-verbs'),phrasalVerbs:entries('reference-phrasal'),conversations:count('conversation'),practiceSeries:count('practice'),uniqueQuestions:new Set(questions.map(q=>q.id)).size,games:count('game'),downloads:count('download')}};
fs.mkdirSync('content/academy',{recursive:true});fs.writeFileSync('content/academy/support-public-summary.json',JSON.stringify(summary,null,2));console.log(JSON.stringify(summary,null,2));
