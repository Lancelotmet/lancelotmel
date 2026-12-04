import {SupportLibrary} from '@/components/support/SupportLibrary';
export default async function Page({params}:{params:Promise<{id:string}>}){const {id}=await params;return <SupportLibrary resourceId={id}/>;}
