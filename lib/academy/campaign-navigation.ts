export type CampaignLevel = 'A1' | 'B1';

/** Extend the existing level/shift/UTM contract without touching checkout. */
export function campaignHref(href: string, search: string, level?: CampaignLevel) {
  const target = new URL(href, 'https://lancelotmet.com');
  const incoming = new URLSearchParams(search);
  for (const [key, value] of incoming) {
    if ((key.startsWith('utm_') || ['level', 'shift'].includes(key)) && !target.searchParams.has(key)) {
      target.searchParams.set(key, value.slice(0, 300));
    }
  }
  if (level && target.pathname === '/matricula') {
    target.searchParams.set('level', level);
    if (!target.searchParams.has('utm_campaign')) target.searchParams.set('utm_campaign', 'prom2027');
  }
  return `${target.pathname}${target.search}${target.hash}`;
}
