import fs from 'node:fs';
import {createClient} from '@supabase/supabase-js';
const env={...process.env};for(const line of fs.readFileSync('.env.local','utf8').split(/\r?\n/)){const m=line.match(/^([A-Z_0-9]+)=(.*)$/);if(m)env[m[1]]=m[2].replace(/^['"]|['"]$/g,'');}
const client=createClient(env.NEXT_PUBLIC_SUPABASE_URL,env.SUPABASE_SERVICE_ROLE_KEY||env.SUPABASE_SECRET_KEY,{auth:{persistSession:false}});
const email='cbotero@lancelotmet.com';
let owner;for(let page=1;!owner;page++){const {data,error}=await client.auth.admin.listUsers({page,perPage:100});if(error)throw new Error('Cannot list users');owner=data.users.find(u=>u.email?.toLowerCase()===email);if(data.users.length<100)break;}
if(process.argv.includes('--invite')&&!owner){const {data,error}=await client.auth.admin.inviteUserByEmail(email,{redirectTo:'https://lancelotmet.com/cuenta/acceso'});if(error)throw new Error(`Owner invite failed: ${error.code||error.status}`);owner=data.user;console.log('Owner invitation accepted by Auth provider.');}
if(!owner){console.log('Owner not present. Use --invite after deployment to send the legitimate owner access email.');process.exit(0);}
const {error}=await client.from('profiles').upsert({id:owner.id,email,full_name:'Administrador LANCELOT MET',role:'admin'});
if(error)throw new Error(`Profile update failed: ${error.code}`);
const {error:auditError}=await client.from('lm_audit').insert({actor:owner.id,action:'owner_admin_setup',entity_id:owner.id,reason:'Explicit owner authorization in implementation request: cbotero@lancelotmet.com'});
if(auditError)throw new Error('Could not persist audit');
console.log('Owner role is admin. Existing identity retained. No password generated or exposed.');
