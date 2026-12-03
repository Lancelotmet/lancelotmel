import fs from 'node:fs';
const env={...process.env};for(const line of fs.readFileSync('.env.local','utf8').split(/\r?\n/)){const m=line.match(/^([A-Z_0-9]+)=(.*)$/);if(m)env[m[1]]=m[2].replace(/^['"]|['"]$/g,'');}
const home=await fetch('https://lancelotmet.com/login');const html=await home.text();
const scripts=[...new Set([...html.matchAll(/src="([^"\s]+\.js[^"\s]*)"/g)].map(m=>m[1]))];
const found=new Set();for(const src of scripts){const body=await (await fetch(new URL(src,'https://lancelotmet.com'))).text();for(const match of body.matchAll(/https:\/\/[a-z0-9]+\.supabase\.co/g))found.add(match[0]);}
const u=await fetch(env.NEXT_PUBLIC_SUPABASE_URL+'/auth/v1/admin/users?page=1&per_page=100',{headers:{apikey:env.SUPABASE_SERVICE_ROLE_KEY,Authorization:'Bearer '+env.SUPABASE_SERVICE_ROLE_KEY}});const data=await u.json();
console.log(JSON.stringify({productionSupabase:[...found],localSupabase:env.NEXT_PUBLIC_SUPABASE_URL,authStatus:u.status,ownerExists:data.users?.some(x=>x.email==='cbotero@lancelotmet.com'),usersCount:data.users?.length}));
