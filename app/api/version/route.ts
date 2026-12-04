import {NextResponse} from 'next/server';
export const dynamic='force-dynamic';
export function GET(){return NextResponse.json({application:'lancelotmet',release:'academy-prom2027',commit:process.env.RENDER_GIT_COMMIT||process.env.APP_COMMIT||'local',academyPaymentsEnabled:process.env.ACADEMY_PAYMENTS_ENABLED==='true',academyAccessEmailConfigured:Boolean((process.env.RESEND_API_KEY||process.env.EMAIL_PROVIDER_KEY)&&process.env.RESEND_FROM_EMAIL)},{headers:{'Cache-Control':'no-store'}});}
