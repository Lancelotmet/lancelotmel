import {redirect} from 'next/navigation';
import {AcademyError,identity} from '@/lib/academy/server';
import {AcademyHeader,AcademyFooter} from '@/components/academy/AcademyShell';
import {StudentPortal} from '@/components/academy/StudentPortal';
import {portalInitialTab,STUDENT_LOGIN,STUDENT_PORTAL} from '@/lib/academy/navigation';
export const dynamic='force-dynamic';
export const metadata={title:'Mi portal académico | LANCELOT MET',robots:{index:false,follow:false}};
export default async function Page({searchParams}:{searchParams:Promise<{section?:string}>}){
 const {section}=await searchParams;
 let userId='';try{userId=(await identity()).id;}catch(error){if(error instanceof AcademyError && [401,403].includes(error.status))redirect(['payments','agenda'].includes(section||'')?`/login?next=${encodeURIComponent(STUDENT_PORTAL+'?section='+section)}`:STUDENT_LOGIN);throw error;}
 return <div className="academy"><a className="ac-skip" href="#student-content">Saltar al contenido del portal</a><AcademyHeader portal/><StudentPortal userId={userId} initialTab={portalInitialTab(section)}/><AcademyFooter/></div>;
}
