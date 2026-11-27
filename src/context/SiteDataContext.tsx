import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { PublicSiteData } from '../types/site';

interface SiteDataContextValue {
  data: PublicSiteData | null;
  loading: boolean;
  error: string | null;
  refreshSiteData: () => Promise<void>;
}

const SiteDataContext = createContext<SiteDataContextValue>({
  data: null,
  loading: true,
  error: null,
  refreshSiteData: async () => {},
});

export function SiteDataProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<PublicSiteData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchSiteData = useCallback(async () => {
    try {
      setError(null);
      const res = await fetch('/api/public/site-data');
      if (!res.ok) {
        throw new Error('Failed to load corporate site content.');
      }
      const json = (await res.json()) as PublicSiteData;
      setData(json);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Unable to connect to server.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchSiteData();
  }, [fetchSiteData]);

  return (
    <SiteDataContext.Provider
      value={{
        data,
        loading,
        error,
        refreshSiteData: fetchSiteData,
      }}
    >
      {children}
    </SiteDataContext.Provider>
  );
}

export function useSiteData() {
  return useContext(SiteDataContext);
}
