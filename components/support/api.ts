'use client';
export const API='/api/academy/support';
export async function supportFetch(body?:unknown,url=API){const r=await fetch(url,body?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),keepalive:JSON.stringify(body).length<20000}:{cache:'no-store'});const d=await r.json();if(!r.ok)throw Object.assign(new Error(d.error||'No pudimos conectar. Conserva esta página y vuelve a intentarlo.'),{status:r.status});return d;}
