import { NextRequest,NextResponse } from 'next/server';
import { createServerClient } from '@supabase/ssr';
export async function GET(req:NextRequest) {
 const res=NextResponse.redirect(new URL('/portal/academico',req.url));
 const client=createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!,process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY||process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,{cookies:{getAll:()=>req.cookies.getAll(),setAll:values=>values.forEach(v=>res.cookies.set(v.name,v.value,v.options))}});
 const code=req.nextUrl.searchParams.get('code');
 if(code) { const {error}=await client.auth.exchangeCodeForSession(code); if(!error) return res; }
 const token=req.nextUrl.searchParams.get('token_hash');
 if(token) {const {error}=await client.auth.verifyOtp({token_hash:token,type:'magiclink'}); if(!error)return res;}
 return NextResponse.redirect(new URL('/login?next=/portal/academico',req.url));
}
