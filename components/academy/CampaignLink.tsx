'use client';
import {ReactNode} from 'react';
export function CampaignLink({href,className,children}:{href:string;className?:string;children:ReactNode}){return <a href={href} className={className} onClick={event=>{const target=new URL(href,location.origin);for(const [key,value] of new URLSearchParams(location.search))if((key.startsWith('utm_')||['level','shift'].includes(key))&&!target.searchParams.has(key))target.searchParams.set(key,value.slice(0,300));event.currentTarget.href=target.toString();}}>{children}</a>}
