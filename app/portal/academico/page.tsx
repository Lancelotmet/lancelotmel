import {redirect} from 'next/navigation';
import {identity} from '@/lib/academy/server';
import {AcademyHeader,AcademyFooter} from '@/components/academy/AcademyShell';
import {StudentPortal} from '@/components/academy/StudentPortal';
export const dynamic='force-dynamic';
export const metadata={title:'Mi portal académico | LANCELOT MET',robots:{index:false,follow:false}};
export default async function Page(){try{await identity();}catch{redirect('/login?next=/portal/academico');}return <div className="academy"><AcademyHeader/><StudentPortal/><AcademyFooter/></div>}
