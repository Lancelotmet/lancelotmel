import {redirect} from 'next/navigation';
import {checked,db,identity} from '@/lib/academy/server';
import {AcademyHeader,AcademyFooter} from '@/components/academy/AcademyShell';
import {AdminPortal} from '@/components/academy/AdminPortal';
export const dynamic='force-dynamic';
export const metadata={title:'Administración académica | LANCELOT MET',robots:{index:false,follow:false}};
export default async function Page(){let allowed=false;try{const u=await identity();allowed=['admin','super_admin'].includes(u.role)||Boolean(checked(await db().from('lm_teachers').select('cohort_id').eq('user_id',u.id).limit(1))?.length);}catch{}if(!allowed)redirect('/login?next=/admin/academia');return <div className="academy"><AcademyHeader/><AdminPortal/><AcademyFooter/></div>}
