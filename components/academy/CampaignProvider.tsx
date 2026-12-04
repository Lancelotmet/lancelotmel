'use client';

import {createContext, useContext, useEffect, useState, type ReactNode} from 'react';
import type {CampaignLevel} from '@/lib/academy/campaign-navigation';

const CampaignContext = createContext<{level: CampaignLevel; selectLevel: (level: CampaignLevel) => void} | null>(null);

export function CampaignProvider({children}: {children: ReactNode}) {
  const [level, setLevel] = useState<CampaignLevel>('A1');
  useEffect(() => {
    const sync = () => setLevel(new URLSearchParams(location.search).get('level') === 'B1' ? 'B1' : 'A1');
    sync();
    window.addEventListener('popstate', sync);
    return () => window.removeEventListener('popstate', sync);
  }, []);
  function selectLevel(next: CampaignLevel) {
    setLevel(next);
    const url = new URL(location.href);
    url.searchParams.set('level', next);
    // Preserve campaign attribution and scroll position. This is exploration,
    // never academic progress or a new navigation entry.
    history.replaceState(history.state, '', url);
  }
  return <CampaignContext.Provider value={{level, selectLevel}}>{children}</CampaignContext.Provider>;
}

export const useCampaign = () => useContext(CampaignContext);
