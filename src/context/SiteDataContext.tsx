import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { PublicSiteData } from '../types/site';
import { DEFAULT_SITE_DATA } from '../data/defaultSiteData';
import { resolveMediaUrl } from '../lib/mediaAssets';

interface SiteDataContextValue {
  data: PublicSiteData;
  loading: boolean;
  error: string | null;
  refreshSiteData: () => Promise<void>;
}

const SiteDataContext = createContext<SiteDataContextValue>({
  data: DEFAULT_SITE_DATA,
  loading: false,
  error: null,
  refreshSiteData: async () => {},
});

const DEFAULT_PROJECT_BY_SLUG = new Map(
  DEFAULT_SITE_DATA.projects.map((project) => [project.slug, project])
);

const DEFAULT_SERVICE_BY_SLUG = new Map(
  DEFAULT_SITE_DATA.services.map((service) => [service.slug, service])
);

function normalizeSiteData(incoming: PublicSiteData): PublicSiteData {
  const defaultSettings = DEFAULT_SITE_DATA.settings!;
  const mergedSettings = incoming.settings
    ? {
        ...defaultSettings,
        ...incoming.settings,
        heroImageUrl:
          resolveMediaUrl(incoming.settings.heroImageUrl) || defaultSettings.heroImageUrl,
        introImageUrl:
          resolveMediaUrl(incoming.settings.introImageUrl) || defaultSettings.introImageUrl,
        aboutImageUrl:
          resolveMediaUrl(incoming.settings.aboutImageUrl) || defaultSettings.aboutImageUrl,
        procurementImageUrl:
          resolveMediaUrl(incoming.settings.procurementImageUrl) ||
          defaultSettings.procurementImageUrl,
        coreValues:
          incoming.settings.coreValues?.length > 0
            ? incoming.settings.coreValues
            : defaultSettings.coreValues,
        phones:
          incoming.settings.phones?.length > 0
            ? incoming.settings.phones
            : defaultSettings.phones,
        offices:
          incoming.settings.offices?.length > 0
            ? incoming.settings.offices
            : defaultSettings.offices,
      }
    : defaultSettings;

  const services =
    incoming.services && incoming.services.length > 0
      ? incoming.services.map((srv) => {
          const fallback = DEFAULT_SERVICE_BY_SLUG.get(srv.slug);
          return {
            ...srv,
            imageUrl: resolveMediaUrl(srv.imageUrl) || fallback?.imageUrl || null,
          };
        })
      : DEFAULT_SITE_DATA.services;

  const projects =
    incoming.projects && incoming.projects.length > 0
      ? incoming.projects.map((proj) => {
          const fallback = DEFAULT_PROJECT_BY_SLUG.get(proj.slug);
          return {
            ...proj,
            featuredImageUrl:
              resolveMediaUrl(proj.featuredImageUrl) || fallback?.featuredImageUrl || null,
            images: (proj.images || []).map((img) => ({
              ...img,
              imageUrl: resolveMediaUrl(img.imageUrl) || img.imageUrl,
            })),
          };
        })
      : DEFAULT_SITE_DATA.projects;

  const clientsPartners =
    incoming.clientsPartners && incoming.clientsPartners.length > 0
      ? incoming.clientsPartners.map((partner) => ({
          ...partner,
          logoUrl: resolveMediaUrl(partner.logoUrl),
        }))
      : DEFAULT_SITE_DATA.clientsPartners;

  return {
    settings: mergedSettings,
    services,
    projects,
    teamMembers: [],
    clientsPartners,
  };
}

export function SiteDataProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<PublicSiteData>(DEFAULT_SITE_DATA);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const fetchSiteData = useCallback(async () => {
    try {
      setError(null);
      const res = await fetch('/api/public/site-data');
      if (!res.ok) {
        throw new Error('Failed to load corporate site content.');
      }
      const json = (await res.json()) as PublicSiteData;
      setData(normalizeSiteData(json));
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Unable to connect to server.';
      setError(msg);
      // Preserve fallback corporate portfolio & service content so pages never render empty
      setData((prev) => prev || DEFAULT_SITE_DATA);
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
