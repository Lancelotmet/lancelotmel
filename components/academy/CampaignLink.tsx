'use client';
import {useEffect,useState,type ReactNode} from 'react';
import {useCampaign} from './CampaignProvider';
import {campaignHref} from '@/lib/academy/campaign-navigation';
export function CampaignLink({href,className,children}:{href:string;className?:string;children:ReactNode}){
 const campaign=useCampaign();
 const [search,setSearch]=useState('');
 useEffect(()=>{setSearch(location.search);},[campaign?.level]);
 return <a href={campaignHref(href,search,campaign?.level)} className={className} onClick={event=>{event.currentTarget.href=campaignHref(href,location.search,campaign?.level);}}>{children}</a>;
}
