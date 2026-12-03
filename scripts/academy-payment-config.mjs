import fs from 'node:fs';
const env={...process.env};for(const line of fs.readFileSync('.env.local','utf8').split(/\r?\n/)){const m=line.match(/^([A-Z_0-9]+)=(.*)$/);if(m)env[m[1]]=m[2].replace(/^['"]|['"]$/g,'');}
const r=await fetch('https://api.mercadopago.com/users/me',{headers:{Authorization:`Bearer ${env.MERCADO_PAGO_ACCESS_TOKEN}`},signal:AbortSignal.timeout(15000)});
const data=await r.json();
console.log(JSON.stringify({status:r.status,collectorId:data.id,country:data.country_id,isTestUser:data.tags?.includes('test_user')??false,siteId:data.site_id,webhookSecretConfigured:Boolean(env.MERCADO_PAGO_WEBHOOK_SECRET)}));
if(r.ok&&data.id){const key='MERCADO_PAGO_COLLECTOR_ID';let text=fs.readFileSync('.env.local','utf8');if(!new RegExp(`^${key}=`, 'm').test(text))fs.appendFileSync('.env.local',`\n${key}=${data.id}\n`);}
