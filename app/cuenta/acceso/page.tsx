import {AcademyHeader,AcademyFooter} from '@/components/academy/AcademyShell';
import {AccountAccess} from '@/components/academy/AccountAccess';
export const metadata={title:'Acceso a tu cuenta | LANCELOT MET',robots:{index:false,follow:false}};
export default function Page(){return <div className="academy"><AcademyHeader/><main className="ac-container ac-section"><AccountAccess/></main><AcademyFooter/></div>}
