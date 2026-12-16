import {redirect} from 'next/navigation';
import {AcademyError,identity} from '@/lib/academy/server';
import {AcademyHeader,AcademyFooter} from '@/components/academy/AcademyShell';
import {StudentPortal} from '@/components/academy/StudentPortal';
import {portalInitialTab,STUDENT_LOGIN,STUDENT_PORTAL} from '@/lib/academy/navigation';
import {EnglishScreen} from '@/components/stream/EnglishScreen';
import {readLearnerProgress} from '@/lib/portal/learner-progress';
export const dynamic='force-dynamic';
export const metadata={title:'Mi portal académico | LANCELOT MET',robots:{index:false,follow:false}};
export default async function Page({searchParams}:{searchParams:Promise<{section?:string;episode?:string}>}){
 const {section,episode}=await searchParams;
 let userId='',email='';try{const user=await identity();userId=user.id;email=user.email||'';}catch(error){if(error instanceof AcademyError && [401,403].includes(error.status)){const query=new URLSearchParams();if(section)query.set('section',section);if(episode)query.set('episode',episode);redirect(query.size?`/login?next=${encodeURIComponent(STUDENT_PORTAL+'?'+query)}`:STUDENT_LOGIN);}throw error;}
 if(!['payments','agenda','classes','account'].includes(section||''))return <EnglishScreen key={userId} userId={userId} name={email.split('@')[0]||'aprendiz'} initialProgress={await readLearnerProgress(userId,'english_screen',true)} initialEpisode={episode}/>;
 return <div className="academy"><a className="ac-skip" href="#student-content">Saltar al contenido del portal</a><AcademyHeader portal/><div className="ac-container" style={{paddingTop:24}}><a className="ac-button ac-outline" href={STUDENT_PORTAL}>← Volver al catálogo de inglés</a>{section==='account'&&<p><a href="/cuenta/acceso">Cambiar mi contraseña</a></p>}</div><StudentPortal userId={userId} initialTab={portalInitialTab(section)}/><AcademyFooter/></div>;
}
