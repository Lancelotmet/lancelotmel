import type {Metadata} from 'next';
import {AcademyHeader,AcademyFooter} from '@/components/academy/AcademyShell';
import {EnrollmentForm} from '@/components/academy/EnrollmentForm';
export const metadata:Metadata={title:'Matrícula 2027 | LANCELOT MET',alternates:{canonical:'https://lancelotmet.com/matricula'}};
export default async function Page({searchParams}:{searchParams:Promise<Record<string,string|undefined>>}){const p=await searchParams;return <div className="academy"><AcademyHeader/><main className="ac-container ac-section"><p className="ac-eyebrow">INGLÉS 2027 · DESDE EL SER PARA EL SABER</p><h1 style={{fontSize:'clamp(2.5rem,5vw,4rem)'}}>Tu matrícula, paso a paso.</h1><EnrollmentForm initialLevel={p.level} initialShift={p.shift} returning={p.mode==='returning'}/></main><AcademyFooter/></div>}
