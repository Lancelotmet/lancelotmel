import {AcademyHeader,AcademyFooter} from '@/components/academy/AcademyShell';
import {PaymentResult} from '@/components/academy/PaymentResult';
export const metadata={title:'Estado de matrícula | LANCELOT MET',robots:{index:false,follow:false}};
export default async function Page({searchParams}:{searchParams:Promise<{registration?:string}>}){const p=await searchParams;return <div className="academy"><AcademyHeader/><main className="ac-container ac-section"><PaymentResult id={p.registration||''}/></main><AcademyFooter/></div>}
