import {redirect} from 'next/navigation';
import {supportIdentity} from '@/lib/support/server';
import {AcademyHeader,AcademyFooter} from '@/components/academy/AcademyShell';
import {SupportAdmin} from '@/components/support/SupportAdmin';
export const dynamic='force-dynamic';
export const metadata={title:'Administrar biblioteca | LANCELOT MET',robots:{index:false,follow:false}};
export default async function Page(){try{await supportIdentity(undefined,true);}catch{redirect('/login?next=/admin/academia/apoyo');}return <div className="academy"><AcademyHeader/><SupportAdmin/><AcademyFooter/></div>;}
