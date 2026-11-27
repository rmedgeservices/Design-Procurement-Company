import { useCallback, useEffect, useRef, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth';
import { AlertCircle, CheckCircle2, LogOut } from 'lucide-react';
import { auth, googleAuthProvider } from '../lib/firebase';
import { useSiteData } from '../context/SiteDataContext';
import { usePageSeo } from '../components/Layout';
import type {
  ClientPartnerItem,
  InquiryItem,
  ProjectItem,
  ServiceItem,
  SiteSettingsData,
} from '../types/site';
import { AdminLoginView } from './admin/AdminLoginView';
import { ProjectsTab } from './admin/ProjectsTab';
import { ClientsTab, ServicesTab } from './admin/EntitiesTabs';
import { InquiriesTab, SettingsTab } from './admin/InquiriesAndSettingsTabs';

type AdminTab =
  | 'overview'
  | 'projects'
  | 'services'
  | 'clients'
  | 'inquiries'
  | 'settings';

interface AdminOverviewData {
  stats: {
    totalProjects: number;
    publishedProjects: number;
    draftProjects: number;
    totalInquiries: number;
    newInquiries: number;
  };
  projects: ProjectItem[];
  services: ServiceItem[];
  clientsPartners: ClientPartnerItem[];
  inquiries: InquiryItem[];
  settings: SiteSettingsData | null;
}

export function AdminPage() {
  const { refreshSiteData } = useSiteData();
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [authChecking, setAuthChecking] = useState(true);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [adminUser, setAdminUser] = useState<{ email: string; name: string } | null>(null);
  const [overview, setOverview] = useState<AdminOverviewData | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [opError, setOpError] = useState<string | null>(null);

  // In-memory session token (never stored in localStorage)
  const sessionTokenRef = useRef<string | null>(null);

  usePageSeo('Administrator Portal | Design Procurement Ltd.');

  const getAuthHeaders = useCallback(async (): Promise<Record<string, string>> => {
    if (sessionTokenRef.current) {
      return { Authorization: `Bearer ${sessionTokenRef.current}` };
    }
    if (auth.currentUser) {
      const idToken = await auth.currentUser.getIdToken();
      return { Authorization: `Bearer ${idToken}` };
    }
    return {};
  }, []);

  const loadOverview = useCallback(async () => {
    const headers = await getAuthHeaders();
    const res = await fetch('/api/admin/overview', {
      headers,
      credentials: 'include',
    });
    if (res.status === 401 || res.status === 403) {
      setAdminUser(null);
      setOverview(null);
      return false;
    }
    if (!res.ok) {
      throw new Error('Failed to load administration overview.');
    }
    const data = (await res.json()) as AdminOverviewData;
    setOverview(data);
    return true;
  }, [getAuthHeaders]);

  const reloadAll = useCallback(async () => {
    await loadOverview();
    await refreshSiteData();
  }, [loadOverview, refreshSiteData]);

  useEffect(() => {
    let mounted = true;

    const checkInitialSession = async () => {
      try {
        const res = await fetch('/api/admin/me', { credentials: 'include' });
        if (res.ok) {
          const json = await res.json();
          if (mounted && json.admin) {
            setAdminUser(json.admin);
            await loadOverview();
            setAuthChecking(false);
            return;
          }
        }
      } catch {
        // Fallback to Firebase auth listener
      }

      const unsub = onAuthStateChanged(auth, async (fbUser) => {
        if (!mounted) return;
        if (fbUser) {
          try {
            const idToken = await fbUser.getIdToken();
            const res = await fetch('/api/admin/me', {
              headers: { Authorization: `Bearer ${idToken}` },
            });
            if (res.ok) {
              const json = await res.json();
              setAdminUser(json.admin);
              await loadOverview();
            } else {
              setAdminUser(null);
            }
          } catch {
            setAdminUser(null);
          }
        }
        setAuthChecking(false);
      });

      return unsub;
    };

    let cleanup: (() => void) | undefined;
    void checkInitialSession().then((unsub) => {
      cleanup = unsub;
    });

    return () => {
      mounted = false;
      if (cleanup) cleanup();
    };
  }, [loadOverview]);

  const handlePasswordLogin = async (email: string, password: string) => {
    setAuthLoading(true);
    setAuthError(null);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ email, password }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || 'Invalid credentials.');
      }
      sessionTokenRef.current = json.sessionToken;
      setAdminUser(json.admin);
      await loadOverview();
    } catch (err: unknown) {
      setAuthError(err instanceof Error ? err.message : 'Sign-in failed.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setAuthLoading(true);
    setAuthError(null);
    try {
      const cred = await signInWithPopup(auth, googleAuthProvider);
      const idToken = await cred.user.getIdToken();
      const res = await fetch('/api/admin/me', {
        headers: { Authorization: `Bearer ${idToken}` },
      });
      const json = await res.json();
      if (!res.ok) {
        await signOut(auth);
        throw new Error(json.error || 'This Google account is not an authorized administrator.');
      }
      sessionTokenRef.current = null;
      setAdminUser(json.admin);
      await loadOverview();
    } catch (err: unknown) {
      setAuthError(err instanceof Error ? err.message : 'Google sign-in failed.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    sessionTokenRef.current = null;
    await fetch('/api/admin/logout', { method: 'POST', credentials: 'include' });
    if (auth.currentUser) {
      await signOut(auth);
    }
    setAdminUser(null);
    setOverview(null);
  };

  if (authChecking) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center text-sm text-[#101820]/60">
        Verifying administrator session...
      </div>
    );
  }

  if (!adminUser) {
    return (
      <AdminLoginView
        onPasswordLogin={handlePasswordLogin}
        onGoogleLogin={handleGoogleLogin}
        error={authError}
        loading={authLoading}
      />
    );
  }

  const tabs: { id: AdminTab; label: string }[] = [
    { id: 'overview', label: 'Overview' },
    { id: 'projects', label: 'Projects' },
    { id: 'services', label: 'Services' },
    { id: 'clients', label: 'Clients & Partners' },
    { id: 'inquiries', label: 'Inquiries' },
    { id: 'settings', label: 'Website Settings' },
  ];

  return (
    <div className="bg-[#F4F5F3] min-h-[85vh] py-10">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Top Admin Header */}
        <div className="bg-[#101820] text-white p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs uppercase tracking-wider text-[#159CC4]">
              Design Procurement Ltd. · CMS
            </p>
            <h1 className="font-display text-2xl font-semibold">Administration Dashboard</h1>
            <p className="text-xs text-[#B9C1C7]">Signed in as {adminUser.email}</p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium border border-white/25 text-white hover:border-[#159CC4] hover:text-[#159CC4] cursor-pointer self-start sm:self-auto"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-[#101820]/10 pb-4">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setActiveTab(tab.id);
                setNotice(null);
                setOpError(null);
              }}
              className={`px-4 py-2 text-xs sm:text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-[#101820] text-white'
                  : 'bg-white text-[#101820]/75 border border-[#101820]/10 hover:border-[#159CC4]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Feedback Banners */}
        {notice && (
          <div className="flex items-center justify-between bg-white border border-[#159CC4] px-4 py-3 text-xs text-[#101820]">
            <span className="inline-flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#159CC4]" />
              {notice}
            </span>
            <button type="button" onClick={() => setNotice(null)} className="underline cursor-pointer">
              Dismiss
            </button>
          </div>
        )}
        {opError && (
          <div className="flex items-center justify-between bg-red-50 border border-red-200 px-4 py-3 text-xs text-red-900">
            <span className="inline-flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-red-600" />
              {opError}
            </span>
            <button type="button" onClick={() => setOpError(null)} className="underline cursor-pointer">
              Dismiss
            </button>
          </div>
        )}

        {/* Overview Tab */}
        {activeTab === 'overview' && overview && (
          <div className="space-y-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {[
                { label: 'Total Projects', value: overview.stats.totalProjects },
                { label: 'Published Projects', value: overview.stats.publishedProjects },
                { label: 'Draft Projects', value: overview.stats.draftProjects },
                { label: 'Total Inquiries', value: overview.stats.totalInquiries },
              ].map((kpi) => (
                <div key={kpi.label} className="bg-white border border-[#101820]/10 p-6 space-y-2">
                  <p className="text-xs text-[#101820]/60">{kpi.label}</p>
                  <p className="font-display text-3xl font-semibold font-mono-tabular text-[#101820]">
                    {kpi.value}
                  </p>
                </div>
              ))}
            </div>

            <div className="bg-white border border-[#101820]/10 p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-semibold text-[#101820]">
                  Recent Inquiries
                </h2>
                <button
                  type="button"
                  onClick={() => setActiveTab('inquiries')}
                  className="text-xs font-semibold text-[#159CC4] hover:underline cursor-pointer"
                >
                  Manage All Inquiries
                </button>
              </div>
              {overview.inquiries.length === 0 ? (
                <p className="text-sm text-[#101820]/60">No inquiries submitted yet.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-[#101820]/10 text-[#101820]/60">
                        <th className="py-2.5 pr-4 font-medium">Client</th>
                        <th className="py-2.5 pr-4 font-medium">Type</th>
                        <th className="py-2.5 pr-4 font-medium">Status</th>
                        <th className="py-2.5 font-medium">Submitted</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#101820]/8">
                      {overview.inquiries.slice(0, 5).map((inq) => (
                        <tr key={inq.id}>
                          <td className="py-3 pr-4 font-medium text-[#101820]">
                            {inq.fullName} ({inq.email})
                          </td>
                          <td className="py-3 pr-4 capitalize text-[#101820]/75">
                            {inq.inquiryType.replace('_', ' & ')}
                          </td>
                          <td className="py-3 pr-4 text-[#159CC4]">{inq.status}</td>
                          <td className="py-3 font-mono-tabular text-[#101820]/60">
                            {new Date(inq.createdAt).toLocaleDateString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'projects' && overview && (
          <ProjectsTab
            projects={overview.projects}
            getAuthHeaders={getAuthHeaders}
            onReload={reloadAll}
            onNotice={setNotice}
            onError={setOpError}
          />
        )}

        {activeTab === 'services' && overview && (
          <ServicesTab
            services={overview.services}
            getAuthHeaders={getAuthHeaders}
            onReload={reloadAll}
            onNotice={setNotice}
            onError={setOpError}
          />
        )}

        {activeTab === 'clients' && overview && (
          <ClientsTab
            clients={overview.clientsPartners}
            getAuthHeaders={getAuthHeaders}
            onReload={reloadAll}
            onNotice={setNotice}
            onError={setOpError}
          />
        )}

        {activeTab === 'inquiries' && overview && (
          <InquiriesTab
            inquiries={overview.inquiries}
            getAuthHeaders={getAuthHeaders}
            onReload={reloadAll}
            onNotice={setNotice}
            onError={setOpError}
          />
        )}

        {activeTab === 'settings' && overview?.settings && (
          <SettingsTab
            settings={overview.settings}
            getAuthHeaders={getAuthHeaders}
            onReload={reloadAll}
            onNotice={setNotice}
            onError={setOpError}
          />
        )}
      </div>
    </div>
  );
}
