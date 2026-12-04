import {redirect} from 'next/navigation';
import Link from 'next/link';
import {supportIdentity} from '@/lib/support/server';
import {AcademyError} from '@/lib/academy/server';
import {AcademyHeader,AcademyFooter} from '@/components/academy/AcademyShell';
import {SupportSession} from '@/components/support/SupportSession';
export const dynamic='force-dynamic';
export const metadata={title:'Tu taller de inglés | LANCELOT MET',robots:{index:false,follow:false}};
export default async function Layout({children}:{children:React.ReactNode}){
 let denied='',userId='';try{userId=(await supportIdentity()).id;}catch(e){if(e instanceof AcademyError&&e.status===401)redirect('/login?next=/portal/apoyo');if(e instanceof AcademyError)denied=e.message;else throw e;}
 return <div className="academy"><a className="ac-skip" href="#support-content">Saltar al taller</a><AcademyHeader portal/>{denied?<main id="support-content" className="ac-workspace"><h1>Tu taller de inglés</h1><p>{denied}</p><Link className="ac-button" href="/portal/academico?section=payments">Revisar mi matrícula y pagos</Link></main>:<SupportSession key={userId} ownerId={userId}>{children}</SupportSession>}<AcademyFooter/></div>;
}
