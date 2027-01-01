import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  FileText,
  Globe2,
  Inbox,
  LayoutDashboard,
  Lock,
  LogOut,
  Megaphone,
  Menu,
  MessageSquareQuote,
  Plus,
  RotateCcw,
  Save,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import type {
  AdminOverviewResponse,
  AdminStatusResponse,
  EditablePromoSlide,
  EnquiryRecord,
  EnquiryStatus,
  SiteContentData,
} from '../types/site';
import { DEFAULT_SITE_CONTENT } from '../data/defaults';
import { VfsLogo } from './VfsLogo';

type AdminTab =
  | 'overview'
  | 'enquiries'
  | 'hero'
  | 'promos'
  | 'testimonials'
  | 'insights';

interface AdminPanelProps {
  onBackToSite: () => void;
  onContentSaved: (content: SiteContentData) => void;
  initialContent: SiteContentData;
}

const NAV_ITEMS: Array<{ id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'enquiries', label: 'Enquiries', icon: Inbox },
  { id: 'hero', label: 'Hero & Footprint', icon: Globe2 },
  { id: 'promos', label: 'Promo Offers', icon: Megaphone },
  { id: 'testimonials', label: 'Testimonials', icon: MessageSquareQuote },
  { id: 'insights', label: 'Insights', icon: FileText },
];

const STATUS_LABEL: Record<EnquiryStatus, string> = {
  new: 'New',
  in_review: 'In Review',
  resolved: 'Resolved',
};

const STATUS_STYLE: Record<EnquiryStatus, string> = {
  new: 'text-[#B53714]',
  in_review: 'text-[#1A5684]',
  resolved: 'text-[#15803D]',
};

const PROMO_TONES: Array<{ value: EditablePromoSlide['tone']; label: string }> = [
  { value: 'coastal', label: 'Coastal Teal' },
  { value: 'navy', label: 'Deep Navy' },
  { value: 'slate', label: 'Slate Charcoal' },
  { value: 'steel', label: 'Steel Blue' },
  { value: 'vermilion', label: 'Vermilion' },
];

function formatDateTime(iso: string): string {
  try {
    return new Date(iso).toLocaleString(undefined, {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
}

export function AdminPanel({
  onBackToSite,
  onContentSaved,
  initialContent,
}: AdminPanelProps) {
  // Token kept strictly in React memory (never localStorage/sessionStorage)
  const [token, setToken] = useState<string | null>(null);
  const [authStatus, setAuthStatus] = useState<AdminStatusResponse | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [backendUnavailable, setBackendUnavailable] = useState(false);

  const [passcode, setPasscode] = useState('');
  const [confirmPasscode, setConfirmPasscode] = useState('');
  const [showPasscode, setShowPasscode] = useState(false);
  const [authError, setAuthError] = useState('');
  const [authSubmitting, setAuthSubmitting] = useState(false);

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [overview, setOverview] = useState<AdminOverviewResponse | null>(null);
  const [enquiries, setEnquiries] = useState<EnquiryRecord[]>([]);
  const [selectedEnquiryId, setSelectedEnquiryId] = useState<string | null>(null);
  const [enquiryQuery, setEnquiryQuery] = useState('');
  const [enquiryFilter, setEnquiryFilter] = useState<'all' | EnquiryStatus>('all');
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  const [draft, setDraft] = useState<SiteContentData>(initialContent);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ kind: 'success' | 'error'; text: string } | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [dataLoading, setDataLoading] = useState(false);

  const showToast = useCallback((kind: 'success' | 'error', text: string) => {
    setToast({ kind, text });
    window.setTimeout(() => {
      setToast((prev) => (prev?.text === text ? null : prev));
    }, 3800);
  }, []);

  const authHeaders = useCallback(
    (bearer?: string | null): Record<string, string> => {
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      };
      const t = bearer ?? token;
      if (t) headers.Authorization = `Bearer ${t}`;
      return headers;
    },
    [token]
  );

  // Check initial auth status from server
  useEffect(() => {
    let cancelled = false;
    async function loadStatus() {
      try {
        const res = await fetch('/api/admin/status');
        const contentType = res.headers.get('content-type') || '';
        if (!res.ok || !contentType.includes('application/json')) {
          if (!cancelled) {
            setBackendUnavailable(true);
            setAuthLoading(false);
          }
          return;
        }
        const data = (await res.json()) as AdminStatusResponse;
        if (!cancelled) {
          setAuthStatus(data);
          setBackendUnavailable(false);
          setAuthLoading(false);
        }
      } catch {
        if (!cancelled) {
          setBackendUnavailable(true);
          setAuthLoading(false);
        }
      }
    }
    loadStatus();
    return () => {
      cancelled = true;
    };
  }, []);

  const loadAdminData = useCallback(
    async (bearer: string) => {
      setDataLoading(true);
      try {
        const [ovRes, enqRes, siteRes] = await Promise.all([
          fetch('/api/admin/overview', { headers: authHeaders(bearer) }),
          fetch('/api/admin/enquiries', { headers: authHeaders(bearer) }),
          fetch('/api/site-data'),
        ]);

        if (ovRes.status === 401 || enqRes.status === 401) {
          setToken(null);
          setAuthStatus((prev) => (prev ? { ...prev, authenticated: false } : prev));
          setAuthError('Session expired. Please sign in again.');
          return;
        }

        if (ovRes.ok) {
          setOverview((await ovRes.json()) as AdminOverviewResponse);
        }
        if (enqRes.ok) {
          setEnquiries((await enqRes.json()) as EnquiryRecord[]);
        }
        if (siteRes.ok) {
          const site = (await siteRes.json()) as SiteContentData & { isDefault?: boolean };
          if (site && !site.isDefault && site.hero && site.footprint) {
            setDraft(site);
          } else {
            setDraft(DEFAULT_SITE_CONTENT);
          }
          setDirty(false);
        }
      } catch {
        showToast('error', 'Failed to load dashboard data.');
      } finally {
        setDataLoading(false);
      }
    },
    [authHeaders, showToast]
  );

  const handleSetup = async (event: React.FormEvent) => {
    event.preventDefault();
    setAuthError('');
    if (passcode.trim().length < 6) {
      setAuthError('Choose a passcode of at least 6 characters.');
      return;
    }
    if (passcode.trim() !== confirmPasscode.trim()) {
      setAuthError('Passcodes do not match.');
      return;
    }
    setAuthSubmitting(true);
    try {
      const res = await fetch('/api/admin/setup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode: passcode.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || 'Could not complete setup.');
        return;
      }
      setToken(data.token);
      setPasscode('');
      setConfirmPasscode('');
      setAuthStatus({
        configured: true,
        setupRequired: false,
        authenticated: true,
        source: data.source || 'claimed',
      });
      await loadAdminData(data.token);
    } catch {
      setAuthError('Unable to reach the admin server.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleLogin = async (event: React.FormEvent) => {
    event.preventDefault();
    setAuthError('');
    if (!passcode.trim()) {
      setAuthError('Please enter your admin passcode.');
      return;
    }
    setAuthSubmitting(true);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode: passcode.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || 'Incorrect admin passcode.');
        return;
      }
      setToken(data.token);
      setPasscode('');
      setAuthStatus((prev) =>
        prev ? { ...prev, authenticated: true } : prev
      );
      await loadAdminData(data.token);
    } catch {
      setAuthError('Unable to reach the admin server.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleLogout = async () => {
    try {
      if (token) {
        await fetch('/api/admin/logout', {
          method: 'POST',
          headers: authHeaders(token),
        });
      }
    } catch {
      // Clear local session regardless
    }
    setToken(null);
    setOverview(null);
    setEnquiries([]);
    setSelectedEnquiryId(null);
    setAuthStatus((prev) => (prev ? { ...prev, authenticated: false } : prev));
  };

  const updateDraft = (updater: (prev: SiteContentData) => SiteContentData) => {
    setDraft((prev) => updater(prev));
    setDirty(true);
  };

  const handleSaveSiteData = async () => {
    if (!token) return;
    setSaving(true);
    try {
      const res = await fetch('/api/admin/site-data', {
        method: 'PUT',
        headers: authHeaders(token),
        body: JSON.stringify(draft),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast('error', data.error || 'Could not save changes.');
        return;
      }
      setDraft(data as SiteContentData);
      setDirty(false);
      onContentSaved(data as SiteContentData);
      showToast('success', 'Changes saved and published live.');
      await loadAdminData(token);
    } catch {
      showToast('error', 'Network error while saving changes.');
    } finally {
      setSaving(false);
    }
  };

  const handleResetSiteData = async () => {
    if (!token) return;
    setSaving(true);
    try {
      const res = await fetch('/api/admin/site-data/reset', {
        method: 'POST',
        headers: authHeaders(token),
      });
      if (!res.ok) {
        showToast('error', 'Could not reset content.');
        return;
      }
      const data = (await res.json()) as SiteContentData & { isDefault?: boolean };
      const nextContent =
        data && !data.isDefault && data.hero && data.footprint
          ? data
          : { ...DEFAULT_SITE_CONTENT, updatedAt: new Date().toISOString() };
      setDraft(nextContent);
      setDirty(false);
      setConfirmReset(false);
      onContentSaved(nextContent);
      showToast('success', 'Site content restored to defaults.');
      await loadAdminData(token);
    } catch {
      showToast('error', 'Network error while resetting content.');
    } finally {
      setSaving(false);
    }
  };

  const handleUpdateEnquiryStatus = async (id: string, status: EnquiryStatus) => {
    if (!token) return;
    try {
      const res = await fetch(`/api/admin/enquiries/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        headers: authHeaders(token),
        body: JSON.stringify({ status }),
      });
      if (!res.ok) {
        showToast('error', 'Could not update enquiry status.');
        return;
      }
      const updated = (await res.json()) as EnquiryRecord;
      setEnquiries((prev) => prev.map((e) => (e.id === id ? updated : e)));
      showToast('success', `Marked as ${STATUS_LABEL[status]}.`);
      const ovRes = await fetch('/api/admin/overview', { headers: authHeaders(token) });
      if (ovRes.ok) setOverview((await ovRes.json()) as AdminOverviewResponse);
    } catch {
      showToast('error', 'Network error updating status.');
    }
  };

  const handleDeleteEnquiry = async (id: string) => {
    if (!token) return;
    try {
      const res = await fetch(`/api/admin/enquiries/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: authHeaders(token),
      });
      if (!res.ok) {
        showToast('error', 'Could not delete enquiry.');
        return;
      }
      setEnquiries((prev) => prev.filter((e) => e.id !== id));
      if (selectedEnquiryId === id) setSelectedEnquiryId(null);
      setDeleteConfirmId(null);
      showToast('success', 'Enquiry deleted.');
      const ovRes = await fetch('/api/admin/overview', { headers: authHeaders(token) });
      if (ovRes.ok) setOverview((await ovRes.json()) as AdminOverviewResponse);
    } catch {
      showToast('error', 'Network error deleting enquiry.');
    }
  };

  const filteredEnquiries = useMemo(() => {
    const q = enquiryQuery.trim().toLowerCase();
    return enquiries.filter((item) => {
      if (enquiryFilter !== 'all' && item.status !== enquiryFilter) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.email.toLowerCase().includes(q) ||
        item.reference.toLowerCase().includes(q) ||
        item.topic.toLowerCase().includes(q) ||
        item.message.toLowerCase().includes(q)
      );
    });
  }, [enquiries, enquiryFilter, enquiryQuery]);

  const selectedEnquiry = useMemo(
    () => enquiries.find((item) => item.id === selectedEnquiryId) ?? null,
    [enquiries, selectedEnquiryId]
  );

  // Unauthenticated gate (Loading, Setup, Backend Unavailable, or Login)
  if (!token) {
    return (
      <div className="min-h-screen bg-[#0A1628] bg-meridian-dark text-white flex flex-col">
        <header className="px-6 sm:px-10 h-16 border-b border-[#213654] flex items-center justify-between gap-4">
          <VfsLogo tone="light" />
          <button
            type="button"
            onClick={onBackToSite}
            className="inline-flex items-center gap-2 text-[13.5px] font-medium text-[#CBD5E1] hover:text-white transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to website</span>
          </button>
        </header>

        <main className="flex-1 flex items-center justify-center px-5 py-12">
          <div className="w-full max-w-[440px] bg-white text-[#0A1628] border border-[#D8E0EB] rounded-[4px] p-7 sm:p-8 shadow-[0_24px_60px_-24px_rgba(3,9,18,0.65)]">
            <div className="flex items-center gap-2.5 text-[#B53714] mb-3">
              <Lock className="w-4 h-4" />
              <span className="font-mono text-[12px] font-medium tracking-[0.02em]">
                /admin · Protected Access
              </span>
            </div>

            {authLoading ? (
              <div className="py-8 space-y-3">
                <div className="h-6 w-44 bg-[#E9EEF5] rounded animate-pulse" />
                <div className="h-4 w-full bg-[#F4F6F9] rounded animate-pulse" />
                <div className="h-11 w-full bg-[#F4F6F9] rounded animate-pulse mt-4" />
              </div>
            ) : backendUnavailable ? (
              <div className="space-y-4">
                <h1 className="font-display text-[26px] leading-tight text-[#0A1628]">
                  Admin API Unavailable
                </h1>
                <p className="text-[14.5px] leading-relaxed text-[#334155]">
                  The server API did not respond yet. Ensure the <span className="font-mono text-[13px] text-[#0A1628]">/api/index.ts</span> serverless function is deployed on Vercel (or run <span className="font-mono text-[13px] text-[#0A1628]">npm run start</span> on a Node host) and set <span className="font-mono text-[13px] text-[#0A1628]">ADMIN_PASSCODE</span> in Environment Variables.
                </p>
                <button
                  type="button"
                  onClick={onBackToSite}
                  className="h-11 px-5 w-full bg-[#0A1628] hover:bg-[#D4451D] text-white text-sm font-semibold rounded-[4px] transition-colors cursor-pointer"
                >
                  Return to website
                </button>
              </div>
            ) : authStatus?.setupRequired ? (
              <form onSubmit={handleSetup} className="space-y-4" noValidate>
                <div>
                  <h1 className="font-display text-[28px] leading-[1.15] text-[#0A1628]">
                    Set Admin Passcode
                  </h1>
                  <p className="mt-2 text-[14px] leading-relaxed text-[#52637A]">
                    No <span className="font-mono text-[12.5px] text-[#0A1628]">ADMIN_PASSCODE</span> environment secret is set yet. Claim your admin panel now by choosing a passcode. It is stored securely as a salted server hash and locks further setup.
                  </p>
                </div>

                <div>
                  <label htmlFor="setup-pass" className="block text-[13px] font-medium text-[#0A1628] mb-1.5">
                    New admin passcode
                  </label>
                  <div className="relative">
                    <input
                      id="setup-pass"
                      type={showPasscode ? 'text' : 'password'}
                      value={passcode}
                      onChange={(e) => setPasscode(e.target.value)}
                      autoComplete="new-password"
                      placeholder="Enter passcode"
                      className="w-full h-11 pl-3.5 pr-11 border border-[#CBD5E1] focus:border-[#0A1628] rounded-[4px] text-[14.5px] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPasscode((p) => !p)}
                      aria-label={showPasscode ? 'Hide passcode' : 'Show passcode'}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#52637A] hover:text-[#0A1628] cursor-pointer"
                    >
                      {showPasscode ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label htmlFor="setup-pass-confirm" className="block text-[13px] font-medium text-[#0A1628] mb-1.5">
                    Confirm passcode
                  </label>
                  <input
                    id="setup-pass-confirm"
                    type={showPasscode ? 'text' : 'password'}
                    value={confirmPasscode}
                    onChange={(e) => setConfirmPasscode(e.target.value)}
                    autoComplete="new-password"
                    placeholder="Re-enter passcode"
                    className="w-full h-11 px-3.5 border border-[#CBD5E1] focus:border-[#0A1628] rounded-[4px] text-[14.5px] focus:outline-none"
                  />
                </div>

                {authError && (
                  <p role="alert" className="inline-flex items-start gap-2 text-[13px] font-medium text-[#B53714]">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{authError}</span>
                  </p>
                )}

                <button
                  type="submit"
                  disabled={authSubmitting}
                  className="w-full h-11 bg-[#D4451D] hover:bg-[#B53714] disabled:opacity-60 text-white text-sm font-semibold rounded-[4px] transition-colors cursor-pointer"
                >
                  {authSubmitting ? 'Saving passcode...' : 'Claim & Open Admin Panel'}
                </button>
              </form>
            ) : (
              <form onSubmit={handleLogin} className="space-y-4" noValidate>
                <div>
                  <h1 className="font-display text-[28px] leading-[1.15] text-[#0A1628]">
                    Admin Sign In
                  </h1>
                  <p className="mt-2 text-[14px] leading-relaxed text-[#52637A]">
                    Enter your admin passcode to manage enquiries, hero copy, metrics, promo slides, testimonials, and insights.
                  </p>
                </div>

                <div>
                  <label htmlFor="admin-passcode" className="block text-[13px] font-medium text-[#0A1628] mb-1.5">
                    Passcode
                  </label>
                  <div className="relative">
                    <input
                      id="admin-passcode"
                      type={showPasscode ? 'text' : 'password'}
                      value={passcode}
                      onChange={(e) => setPasscode(e.target.value)}
                      autoComplete="current-password"
                      placeholder="Enter admin passcode"
                      className="w-full h-11 pl-3.5 pr-11 border border-[#CBD5E1] focus:border-[#0A1628] rounded-[4px] text-[14.5px] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPasscode((p) => !p)}
                      aria-label={showPasscode ? 'Hide passcode' : 'Show passcode'}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#52637A] hover:text-[#0A1628] cursor-pointer"
                    >
                      {showPasscode ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {authError && (
                  <p role="alert" className="inline-flex items-start gap-2 text-[13px] font-medium text-[#B53714]">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{authError}</span>
                  </p>
                )}

                <button
                  type="submit"
                  disabled={authSubmitting}
                  className="w-full h-11 bg-[#D4451D] hover:bg-[#B53714] disabled:opacity-60 text-white text-sm font-semibold rounded-[4px] transition-colors cursor-pointer"
                >
                  {authSubmitting ? 'Verifying...' : 'Unlock Admin Panel'}
                </button>
              </form>
            )}
          </div>
        </main>
      </div>
    );
  }

  const currentTabLabel =
    NAV_ITEMS.find((n) => n.id === activeTab)?.label ?? 'Overview';

  const isEditorTab =
    activeTab === 'hero' ||
    activeTab === 'promos' ||
    activeTab === 'testimonials' ||
    activeTab === 'insights';

  return (
    <div className="min-h-screen bg-[#F4F6F9] text-[#0A1628] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col w-[248px] shrink-0 bg-[#0A1628] text-white border-r border-[#213654] sticky top-0 h-screen">
        <div className="px-5 h-16 flex items-center border-b border-[#213654]">
          <VfsLogo tone="light" />
        </div>

        <nav aria-label="Admin sections" className="flex-1 p-3 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            const badgeCount =
              item.id === 'enquiries' ? overview?.newEnquiries ?? 0 : 0;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`w-full px-3.5 py-2.5 flex items-center justify-between gap-2 text-[13.5px] font-medium rounded-[4px] transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#D4451D] text-white'
                    : 'text-[#CBD5E1] hover:bg-[#12233D] hover:text-white'
                }`}
              >
                <span className="flex items-center gap-2.5 truncate">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </span>
                {badgeCount > 0 && (
                  <span className="font-mono text-[11px] tabular-nums opacity-90">
                    {badgeCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-3 border-t border-[#213654] space-y-1.5">
          <button
            type="button"
            onClick={onBackToSite}
            className="w-full px-3.5 py-2.5 flex items-center gap-2.5 text-[13.5px] font-medium text-[#CBD5E1] hover:bg-[#12233D] hover:text-white rounded-[4px] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" />
            <span>View Live Site</span>
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full px-3.5 py-2.5 flex items-center gap-2.5 text-[13.5px] font-medium text-[#CBD5E1] hover:bg-[#12233D] hover:text-white rounded-[4px] transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden bg-[#0A1628]/60 flex"
          onClick={() => setSidebarOpen(false)}
        >
          <aside
            onClick={(e) => e.stopPropagation()}
            className="w-[260px] h-full bg-[#0A1628] text-white flex flex-col border-r border-[#213654]"
          >
            <div className="px-5 h-16 flex items-center justify-between border-b border-[#213654]">
              <VfsLogo tone="light" />
              <button
                type="button"
                aria-label="Close menu"
                onClick={() => setSidebarOpen(false)}
                className="p-1.5 text-[#CBD5E1] hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 p-3 space-y-1">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(item.id);
                      setSidebarOpen(false);
                    }}
                    className={`w-full px-3.5 py-2.5 flex items-center gap-2.5 text-[14px] font-medium rounded-[4px] cursor-pointer ${
                      active
                        ? 'bg-[#D4451D] text-white'
                        : 'text-[#CBD5E1] hover:bg-[#12233D]'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
            <div className="p-3 border-t border-[#213654] space-y-1">
              <button
                type="button"
                onClick={onBackToSite}
                className="w-full px-3.5 py-2.5 flex items-center gap-2.5 text-[14px] text-[#CBD5E1] hover:text-white cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>View Live Site</span>
              </button>
              <button
                type="button"
                onClick={handleLogout}
                className="w-full px-3.5 py-2.5 flex items-center gap-2.5 text-[14px] text-[#CBD5E1] hover:text-white cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span>Sign Out</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 h-16 bg-white border-b border-[#D8E0EB] px-5 sm:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              aria-label="Open navigation menu"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden w-10 h-10 inline-flex items-center justify-center border border-[#D8E0EB] rounded-[4px] text-[#0A1628] cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="text-[13.5px] truncate">
              <span className="text-[#52637A]">Admin</span>
              <span className="mx-2 text-[#94A3B8]">/</span>
              <span className="font-semibold text-[#0A1628]">{currentTabLabel}</span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {isEditorTab && (
              <>
                {confirmReset ? (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={handleResetSiteData}
                      disabled={saving}
                      className="h-9 px-3 bg-[#B53714] text-white text-[12.5px] font-semibold rounded-[4px] cursor-pointer whitespace-nowrap"
                    >
                      Confirm Reset
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmReset(false)}
                      className="h-9 px-3 border border-[#CBD5E1] text-[12.5px] font-medium rounded-[4px] cursor-pointer whitespace-nowrap"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmReset(true)}
                    className="hidden sm:inline-flex items-center gap-1.5 h-9 px-3 border border-[#D8E0EB] hover:border-[#0A1628] text-[12.5px] font-medium text-[#334155] rounded-[4px] cursor-pointer whitespace-nowrap"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reset Defaults</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleSaveSiteData}
                  disabled={!dirty || saving}
                  className="h-9 px-4 inline-flex items-center gap-1.5 bg-[#D4451D] hover:bg-[#B53714] disabled:bg-[#CBD5E1] text-white text-[13px] font-semibold rounded-[4px] transition-colors cursor-pointer disabled:cursor-not-allowed whitespace-nowrap"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>{saving ? 'Saving...' : dirty ? 'Save Changes' : 'Saved'}</span>
                </button>
              </>
            )}
          </div>
        </header>

        {toast && (
          <div className="px-5 sm:px-8 pt-4">
            <div
              role="status"
              className={`px-4 py-3 rounded-[4px] border text-[13.5px] font-medium flex items-center justify-between gap-3 ${
                toast.kind === 'success'
                  ? 'bg-[#EDF4FA] border-[#1A5684] text-[#0A1628]'
                  : 'bg-[#FDF2EE] border-[#B53714] text-[#B53714]'
              }`}
            >
              <span className="inline-flex items-center gap-2">
                {toast.kind === 'success' ? (
                  <CheckCircle2 className="w-4 h-4 text-[#1A5684]" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-[#B53714]" />
                )}
                {toast.text}
              </span>
              <button
                type="button"
                onClick={() => setToast(null)}
                aria-label="Dismiss notification"
                className="cursor-pointer opacity-70 hover:opacity-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        <main className="flex-1 p-5 sm:p-8 max-w-[1200px] w-full">
          {dataLoading && !overview ? (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="h-28 bg-white border border-[#D8E0EB] rounded-[4px] animate-pulse" />
                ))}
              </div>
              <div className="h-64 bg-white border border-[#D8E0EB] rounded-[4px] animate-pulse" />
            </div>
          ) : null}

          {/* OVERVIEW TAB */}
          {activeTab === 'overview' && overview && (
            <div className="space-y-8">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <h1 className="font-display text-[30px] leading-tight text-[#0A1628]">
                    Portal Overview
                  </h1>
                  <p className="text-[14px] text-[#52637A] mt-1">
                    Last content update · {formatDateTime(overview.updatedAt)}
                    {authStatus?.source === 'claimed'
                      ? ' · Passcode stored via server hash'
                      : ' · Passcode managed by ADMIN_PASSCODE env'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('hero')}
                  className="h-10 px-4 bg-[#0A1628] hover:bg-[#D4451D] text-white text-[13.5px] font-semibold rounded-[4px] transition-colors cursor-pointer whitespace-nowrap"
                >
                  Edit Site Content
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  { label: 'Total Enquiries', value: overview.totalEnquiries, sub: `${overview.newEnquiries} new awaiting review` },
                  { label: 'Resolved Enquiries', value: overview.resolvedEnquiries, sub: 'Completed support tickets' },
                  { label: 'Route Lookups', value: overview.totalRouteLookups, sub: 'Anonymous destination checks' },
                  { label: 'Published Items', value: overview.promoSlidesCount + overview.testimonialsCount + overview.insightsCount, sub: `${overview.promoSlidesCount} promos · ${overview.insightsCount} insights` },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    className="bg-white border border-[#D8E0EB] rounded-[4px] p-5"
                  >
                    <p className="text-[13px] font-medium text-[#52637A]">
                      {stat.label}
                    </p>
                    <p className="font-display text-[34px] leading-none text-[#0A1628] mt-3 tabular-nums">
                      {stat.value}
                    </p>
                    <p className="text-[12px] text-[#52637A] mt-2.5">
                      {stat.sub}
                    </p>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <section className="lg:col-span-7 bg-white border border-[#D8E0EB] rounded-[4px] overflow-hidden">
                  <div className="px-5 py-4 border-b border-[#D8E0EB] flex items-center justify-between gap-2">
                    <h2 className="text-[15px] font-semibold text-[#0A1628]">
                      Recent Enquiries
                    </h2>
                    <button
                      type="button"
                      onClick={() => setActiveTab('enquiries')}
                      className="text-[12.5px] font-semibold text-[#B53714] hover:text-[#0A1628] underline underline-offset-4 cursor-pointer"
                    >
                      View all
                    </button>
                  </div>
                  {overview.recentEnquiries.length === 0 ? (
                    <div className="px-5 py-10 text-center text-[14px] text-[#52637A]">
                      No enquiries submitted yet. Contact form submissions from the website appear here automatically.
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-[13.5px]">
                        <thead className="bg-[#F4F6F9] border-b border-[#D8E0EB] text-[#52637A] text-[12px]">
                          <tr>
                            <th className="py-2.5 px-4 font-semibold">Reference</th>
                            <th className="py-2.5 px-4 font-semibold">Sender</th>
                            <th className="py-2.5 px-4 font-semibold">Topic</th>
                            <th className="py-2.5 px-4 font-semibold">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#E9EEF5]">
                          {overview.recentEnquiries.map((enq) => (
                            <tr
                              key={enq.id}
                              onClick={() => {
                                setSelectedEnquiryId(enq.id);
                                setActiveTab('enquiries');
                              }}
                              className="hover:bg-[#F4F6F9] cursor-pointer"
                            >
                              <td className="py-2.5 px-4 font-mono text-[12px] tabular-nums text-[#0A1628]">
                                {enq.reference}
                              </td>
                              <td className="py-2.5 px-4 font-medium text-[#0A1628]">
                                {enq.name}
                              </td>
                              <td className="py-2.5 px-4 text-[#334155] truncate max-w-[180px]">
                                {enq.topic}
                              </td>
                              <td className={`py-2.5 px-4 font-medium ${STATUS_STYLE[enq.status]}`}>
                                {STATUS_LABEL[enq.status]}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </section>

                <section className="lg:col-span-5 bg-white border border-[#D8E0EB] rounded-[4px] overflow-hidden">
                  <div className="px-5 py-4 border-b border-[#D8E0EB]">
                    <h2 className="text-[15px] font-semibold text-[#0A1628]">
                      Recent Route Lookups
                    </h2>
                  </div>
                  {overview.recentLookups.length === 0 ? (
                    <div className="px-5 py-10 text-center text-[14px] text-[#52637A]">
                      No destination lookups recorded yet.
                    </div>
                  ) : (
                    <ul className="divide-y divide-[#E9EEF5]">
                      {overview.recentLookups.slice(0, 7).map((item) => (
                        <li
                          key={item.id}
                          className="px-5 py-3 flex items-center justify-between gap-3 text-[13px]"
                        >
                          <div className="min-w-0">
                            <p className="font-medium text-[#0A1628] truncate">
                              {item.fromName} → {item.toName}
                            </p>
                            <p className="text-[11.5px] text-[#52637A] capitalize">
                              {item.serviceTab}
                            </p>
                          </div>
                          <span className="font-mono text-[11px] text-[#52637A] tabular-nums shrink-0">
                            {formatDateTime(item.createdAt)}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              </div>
            </div>
          )}

          {/* ENQUIRIES TAB */}
          {activeTab === 'enquiries' && (
            <div className="space-y-6">
              <div>
                <h1 className="font-display text-[30px] leading-tight text-[#0A1628]">
                  Customer Enquiries
                </h1>
                <p className="text-[14px] text-[#52637A] mt-1">
                  Review, filter, and update messages submitted via the Contact us drawer.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-1 p-1 bg-white border border-[#D8E0EB] rounded-[4px] overflow-x-auto">
                  {(['all', 'new', 'in_review', 'resolved'] as const).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setEnquiryFilter(st)}
                      className={`px-3 py-1.5 text-[12.5px] font-medium rounded-[3px] whitespace-nowrap cursor-pointer ${
                        enquiryFilter === st
                          ? 'bg-[#0A1628] text-white'
                          : 'text-[#52637A] hover:text-[#0A1628]'
                      }`}
                    >
                      {st === 'all' ? 'All' : STATUS_LABEL[st]}
                    </button>
                  ))}
                </div>

                <div className="relative w-full sm:w-72">
                  <Search className="w-4 h-4 text-[#52637A] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={enquiryQuery}
                    onChange={(e) => setEnquiryQuery(e.target.value)}
                    placeholder="Search reference, name, email..."
                    className="w-full h-10 pl-9 pr-3 bg-white border border-[#CBD5E1] focus:border-[#0A1628] rounded-[4px] text-[13.5px] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <div className="lg:col-span-7 bg-white border border-[#D8E0EB] rounded-[4px] overflow-hidden">
                  {filteredEnquiries.length === 0 ? (
                    <div className="p-10 text-center text-[14px] text-[#52637A]">
                      {enquiries.length === 0
                        ? 'No enquiries received yet.'
                        : 'No enquiries match your current filter.'}
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-[13.5px]">
                        <thead className="bg-[#F4F6F9] border-b border-[#D8E0EB] text-[#52637A] text-[12px]">
                          <tr>
                            <th className="py-2.5 px-4 font-semibold">Ref</th>
                            <th className="py-2.5 px-4 font-semibold">Name</th>
                            <th className="py-2.5 px-4 font-semibold">Status</th>
                            <th className="py-2.5 px-4 font-semibold text-right">Received</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#E9EEF5]">
                          {filteredEnquiries.map((enq) => {
                            const active = selectedEnquiryId === enq.id;
                            return (
                              <tr
                                key={enq.id}
                                onClick={() => setSelectedEnquiryId(enq.id)}
                                className={`cursor-pointer transition-colors ${
                                  active ? 'bg-[#EDF4FA]' : 'hover:bg-[#F4F6F9]'
                                }`}
                              >
                                <td className="py-3 px-4 font-mono text-[12px] tabular-nums text-[#0A1628]">
                                  {enq.reference}
                                </td>
                                <td className="py-3 px-4">
                                  <span className="font-medium text-[#0A1628] block">
                                    {enq.name}
                                  </span>
                                  <span className="text-[12px] text-[#52637A]">
                                    {enq.topic}
                                  </span>
                                </td>
                                <td className={`py-3 px-4 font-medium ${STATUS_STYLE[enq.status]}`}>
                                  {STATUS_LABEL[enq.status]}
                                </td>
                                <td className="py-3 px-4 text-right font-mono text-[11.5px] text-[#52637A] tabular-nums whitespace-nowrap">
                                  {formatDateTime(enq.createdAt)}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>

                <div className="lg:col-span-5 bg-white border border-[#D8E0EB] rounded-[4px] p-5">
                  {selectedEnquiry ? (
                    <div className="space-y-4">
                      <div className="flex items-start justify-between gap-3 pb-3 border-b border-[#E9EEF5]">
                        <div>
                          <p className="font-mono text-[12px] text-[#B53714] tabular-nums">
                            {selectedEnquiry.reference}
                          </p>
                          <h2 className="font-display text-[21px] text-[#0A1628] mt-0.5">
                            {selectedEnquiry.name}
                          </h2>
                          <p className="text-[13px] text-[#52637A]">
                            {selectedEnquiry.email}
                          </p>
                        </div>
                        <span className={`text-[12.5px] font-semibold ${STATUS_STYLE[selectedEnquiry.status]}`}>
                          {STATUS_LABEL[selectedEnquiry.status]}
                        </span>
                      </div>

                      <div>
                        <p className="text-[12px] text-[#52637A]">Topic</p>
                        <p className="text-[14px] font-medium text-[#0A1628] mt-0.5">
                          {selectedEnquiry.topic}
                        </p>
                      </div>

                      <div>
                        <p className="text-[12px] text-[#52637A]">Message</p>
                        <p className="text-[14.5px] leading-relaxed text-[#334155] mt-1 whitespace-pre-wrap">
                          {selectedEnquiry.message}
                        </p>
                      </div>

                      <div className="pt-3 border-t border-[#E9EEF5] space-y-3">
                        <p className="text-[12px] font-medium text-[#52637A]">
                          Update status
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {(['new', 'in_review', 'resolved'] as const).map((st) => (
                            <button
                              key={st}
                              type="button"
                              onClick={() => handleUpdateEnquiryStatus(selectedEnquiry.id, st)}
                              className={`h-8 px-3 text-[12.5px] font-medium border rounded-[4px] cursor-pointer ${
                                selectedEnquiry.status === st
                                  ? 'bg-[#0A1628] border-[#0A1628] text-white'
                                  : 'border-[#CBD5E1] text-[#334155] hover:border-[#0A1628]'
                              }`}
                            >
                              {STATUS_LABEL[st]}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="pt-3 border-t border-[#E9EEF5]">
                        {deleteConfirmId === selectedEnquiry.id ? (
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => handleDeleteEnquiry(selectedEnquiry.id)}
                              className="h-9 px-3.5 bg-[#B53714] text-white text-[12.5px] font-semibold rounded-[4px] cursor-pointer"
                            >
                              Confirm Delete
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteConfirmId(null)}
                              className="h-9 px-3 border border-[#CBD5E1] text-[12.5px] rounded-[4px] cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setDeleteConfirmId(selectedEnquiry.id)}
                            className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#B53714] hover:text-[#0A1628] cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Delete enquiry</span>
                          </button>
                        )}
                      </div>
                    </div>
                  ) : (
                    <p className="text-[14px] text-[#52637A] py-8 text-center">
                      Select an enquiry row to read the full message and update its status.
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* HERO & FOOTPRINT TAB */}
          {activeTab === 'hero' && (
            <div className="space-y-8">
              <div>
                <h1 className="font-display text-[30px] leading-tight text-[#0A1628]">
                  Hero & Footprint Content
                </h1>
                <p className="text-[14px] text-[#52637A] mt-1">
                  Changes update the public homepage immediately once saved.
                </p>
              </div>

              <section className="bg-white border border-[#D8E0EB] rounded-[4px] p-6 space-y-5">
                <h2 className="text-[16px] font-semibold text-[#0A1628] pb-3 border-b border-[#E9EEF5]">
                  Hero Stage — Individuals & Governments
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[12.5px] font-medium text-[#52637A] mb-1">
                      Individuals Eyebrow
                    </label>
                    <input
                      type="text"
                      value={draft.hero.eyebrowIndividuals}
                      onChange={(e) =>
                        updateDraft((p) => ({
                          ...p,
                          hero: { ...p.hero, eyebrowIndividuals: e.target.value },
                        }))
                      }
                      className="w-full h-10 px-3 border border-[#CBD5E1] focus:border-[#0A1628] rounded-[4px] text-[14px] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[12.5px] font-medium text-[#52637A] mb-1">
                      Anniversary Label
                    </label>
                    <input
                      type="text"
                      value={draft.hero.anniversaryText}
                      onChange={(e) =>
                        updateDraft((p) => ({
                          ...p,
                          hero: { ...p.hero, anniversaryText: e.target.value },
                        }))
                      }
                      className="w-full h-10 px-3 border border-[#CBD5E1] focus:border-[#0A1628] rounded-[4px] text-[14px] focus:outline-none"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-[12.5px] font-medium text-[#52637A] mb-1">
                      Individuals Main Headline
                    </label>
                    <input
                      type="text"
                      value={draft.hero.headlineIndividuals}
                      onChange={(e) =>
                        updateDraft((p) => ({
                          ...p,
                          hero: { ...p.hero, headlineIndividuals: e.target.value },
                        }))
                      }
                      className="w-full h-10 px-3 border border-[#CBD5E1] focus:border-[#0A1628] rounded-[4px] text-[14px] focus:outline-none"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-[12.5px] font-medium text-[#52637A] mb-1">
                      Individuals Supporting Copy
                    </label>
                    <textarea
                      rows={2}
                      value={draft.hero.subcopyIndividuals}
                      onChange={(e) =>
                        updateDraft((p) => ({
                          ...p,
                          hero: { ...p.hero, subcopyIndividuals: e.target.value },
                        }))
                      }
                      className="w-full p-3 border border-[#CBD5E1] focus:border-[#0A1628] rounded-[4px] text-[14px] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[12.5px] font-medium text-[#52637A] mb-1">
                      Governments Eyebrow
                    </label>
                    <input
                      type="text"
                      value={draft.hero.eyebrowGovernments}
                      onChange={(e) =>
                        updateDraft((p) => ({
                          ...p,
                          hero: { ...p.hero, eyebrowGovernments: e.target.value },
                        }))
                      }
                      className="w-full h-10 px-3 border border-[#CBD5E1] focus:border-[#0A1628] rounded-[4px] text-[14px] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[12.5px] font-medium text-[#52637A] mb-1">
                      Governments Main Headline
                    </label>
                    <input
                      type="text"
                      value={draft.hero.headlineGovernments}
                      onChange={(e) =>
                        updateDraft((p) => ({
                          ...p,
                          hero: { ...p.hero, headlineGovernments: e.target.value },
                        }))
                      }
                      className="w-full h-10 px-3 border border-[#CBD5E1] focus:border-[#0A1628] rounded-[4px] text-[14px] focus:outline-none"
                    />
                  </div>
                </div>
              </section>

              <section className="bg-white border border-[#D8E0EB] rounded-[4px] p-6 space-y-5">
                <h2 className="text-[16px] font-semibold text-[#0A1628] pb-3 border-b border-[#E9EEF5]">
                  Footprint Statistics
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-[12.5px] font-medium text-[#52637A] mb-1">
                      Transaction Count (millions)
                    </label>
                    <input
                      type="text"
                      value={draft.footprint.transactionCount}
                      onChange={(e) =>
                        updateDraft((p) => ({
                          ...p,
                          footprint: { ...p.footprint, transactionCount: e.target.value },
                        }))
                      }
                      className="w-full h-10 px-3 border border-[#CBD5E1] focus:border-[#0A1628] rounded-[4px] text-[14px] font-mono tabular-nums focus:outline-none"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-[12.5px] font-medium text-[#52637A] mb-1">
                      Footnote Explanation
                    </label>
                    <input
                      type="text"
                      value={draft.footprint.footnote}
                      onChange={(e) =>
                        updateDraft((p) => ({
                          ...p,
                          footprint: { ...p.footprint, footnote: e.target.value },
                        }))
                      }
                      className="w-full h-10 px-3 border border-[#CBD5E1] focus:border-[#0A1628] rounded-[4px] text-[14px] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
                  {draft.footprint.metrics.map((metric, idx) => (
                    <div key={idx} className="p-4 bg-[#F4F6F9] border border-[#D8E0EB] rounded-[4px] space-y-2.5">
                      <label className="block text-[11.5px] font-medium text-[#52637A]">
                        Metric {idx + 1} Value
                      </label>
                      <input
                        type="text"
                        value={metric.value}
                        onChange={(e) =>
                          updateDraft((p) => {
                            const next = p.footprint.metrics.map((m, i) =>
                              i === idx ? { ...m, value: e.target.value } : m
                            );
                            return { ...p, footprint: { ...p.footprint, metrics: next } };
                          })
                        }
                        className="w-full h-9 px-3 bg-white border border-[#CBD5E1] rounded-[4px] text-[14px] font-mono tabular-nums focus:outline-none focus:border-[#0A1628]"
                      />
                      <label className="block text-[11.5px] font-medium text-[#52637A]">
                        Label
                      </label>
                      <input
                        type="text"
                        value={metric.label}
                        onChange={(e) =>
                          updateDraft((p) => {
                            const next = p.footprint.metrics.map((m, i) =>
                              i === idx ? { ...m, label: e.target.value } : m
                            );
                            return { ...p, footprint: { ...p.footprint, metrics: next } };
                          })
                        }
                        className="w-full h-9 px-3 bg-white border border-[#CBD5E1] rounded-[4px] text-[13.5px] focus:outline-none focus:border-[#0A1628]"
                      />
                    </div>
                  ))}
                </div>
              </section>
            </div>
          )}

          {/* PROMO OFFERS TAB */}
          {activeTab === 'promos' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <h1 className="font-display text-[30px] leading-tight text-[#0A1628]">
                    Promo Carousel Offers
                  </h1>
                  <p className="text-[14px] text-[#52637A] mt-1">
                    Manage slides shown in the partner offer banner below the hero.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    updateDraft((p) => ({
                      ...p,
                      promoSlides: [
                        ...p.promoSlides,
                        {
                          id: `offer-${Date.now()}`,
                          headline: 'New Travel Offer',
                          subline: 'Supporting headline goes here',
                          offer: 'Describe the key benefit clearly.',
                          ctaLabel: 'Learn more',
                          partner: 'VFS Partner',
                          disclaimer: "T&C's apply",
                          tone: 'navy',
                          details: 'Add full details shown inside the slide drawer.',
                          highlights: ['Available across participating centres'],
                        },
                      ],
                    }))
                  }
                  className="h-10 px-4 inline-flex items-center gap-1.5 bg-[#0A1628] hover:bg-[#D4451D] text-white text-[13px] font-semibold rounded-[4px] cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Offer Slide</span>
                </button>
              </div>

              <div className="space-y-4">
                {draft.promoSlides.map((slide, idx) => (
                  <div
                    key={slide.id}
                    className="bg-white border border-[#D8E0EB] rounded-[4px] p-5 space-y-4"
                  >
                    <div className="flex items-center justify-between gap-3 pb-3 border-b border-[#E9EEF5]">
                      <span className="font-mono text-[12px] text-[#52637A] tabular-nums">
                        Slide 0{idx + 1} · {slide.partner}
                      </span>
                      {draft.promoSlides.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            updateDraft((p) => ({
                              ...p,
                              promoSlides: p.promoSlides.filter((_, i) => i !== idx),
                            }))
                          }
                          className="inline-flex items-center gap-1 text-[12.5px] font-medium text-[#B53714] hover:text-[#0A1628] cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Remove</span>
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                      <div>
                        <label className="block text-[12px] text-[#52637A] mb-1">Headline</label>
                        <input
                          type="text"
                          value={slide.headline}
                          onChange={(e) =>
                            updateDraft((p) => ({
                              ...p,
                              promoSlides: p.promoSlides.map((s, i) =>
                                i === idx ? { ...s, headline: e.target.value } : s
                              ),
                            }))
                          }
                          className="w-full h-9 px-3 border border-[#CBD5E1] rounded-[4px] text-[13.5px] focus:outline-none focus:border-[#0A1628]"
                        />
                      </div>
                      <div>
                        <label className="block text-[12px] text-[#52637A] mb-1">Partner Name</label>
                        <input
                          type="text"
                          value={slide.partner}
                          onChange={(e) =>
                            updateDraft((p) => ({
                              ...p,
                              promoSlides: p.promoSlides.map((s, i) =>
                                i === idx ? { ...s, partner: e.target.value } : s
                              ),
                            }))
                          }
                          className="w-full h-9 px-3 border border-[#CBD5E1] rounded-[4px] text-[13.5px] focus:outline-none focus:border-[#0A1628]"
                        />
                      </div>
                      <div>
                        <label className="block text-[12px] text-[#52637A] mb-1">Banner Tone</label>
                        <select
                          value={slide.tone}
                          onChange={(e) =>
                            updateDraft((p) => ({
                              ...p,
                              promoSlides: p.promoSlides.map((s, i) =>
                                i === idx
                                  ? { ...s, tone: e.target.value as EditablePromoSlide['tone'] }
                                  : s
                              ),
                            }))
                          }
                          className="w-full h-9 px-3 border border-[#CBD5E1] rounded-[4px] text-[13.5px] bg-white focus:outline-none focus:border-[#0A1628]"
                        >
                          {PROMO_TONES.map((tone) => (
                            <option key={tone.value} value={tone.value}>
                              {tone.label}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-[12px] text-[#52637A] mb-1">Subline</label>
                        <input
                          type="text"
                          value={slide.subline}
                          onChange={(e) =>
                            updateDraft((p) => ({
                              ...p,
                              promoSlides: p.promoSlides.map((s, i) =>
                                i === idx ? { ...s, subline: e.target.value } : s
                              ),
                            }))
                          }
                          className="w-full h-9 px-3 border border-[#CBD5E1] rounded-[4px] text-[13.5px] focus:outline-none focus:border-[#0A1628]"
                        />
                      </div>
                      <div>
                        <label className="block text-[12px] text-[#52637A] mb-1">Offer Line</label>
                        <input
                          type="text"
                          value={slide.offer}
                          onChange={(e) =>
                            updateDraft((p) => ({
                              ...p,
                              promoSlides: p.promoSlides.map((s, i) =>
                                i === idx ? { ...s, offer: e.target.value } : s
                              ),
                            }))
                          }
                          className="w-full h-9 px-3 border border-[#CBD5E1] rounded-[4px] text-[13.5px] focus:outline-none focus:border-[#0A1628]"
                        />
                      </div>
                      <div>
                        <label className="block text-[12px] text-[#52637A] mb-1">Button Label</label>
                        <input
                          type="text"
                          value={slide.ctaLabel}
                          onChange={(e) =>
                            updateDraft((p) => ({
                              ...p,
                              promoSlides: p.promoSlides.map((s, i) =>
                                i === idx ? { ...s, ctaLabel: e.target.value } : s
                              ),
                            }))
                          }
                          className="w-full h-9 px-3 border border-[#CBD5E1] rounded-[4px] text-[13.5px] focus:outline-none focus:border-[#0A1628]"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TESTIMONIALS TAB */}
          {activeTab === 'testimonials' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <h1 className="font-display text-[30px] leading-tight text-[#0A1628]">
                    Customer Testimonials
                  </h1>
                  <p className="text-[14px] text-[#52637A] mt-1">
                    Add, edit, or remove customer quotes featured on the homepage.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    updateDraft((p) => ({
                      ...p,
                      testimonials: [
                        ...p.testimonials,
                        {
                          id: `quote-${Date.now()}`,
                          quote: 'Share customer experience feedback here.',
                          author: 'Customer Name',
                          country: 'Country',
                        },
                      ],
                    }))
                  }
                  className="h-10 px-4 inline-flex items-center gap-1.5 bg-[#0A1628] hover:bg-[#D4451D] text-white text-[13px] font-semibold rounded-[4px] cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Testimonial</span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {draft.testimonials.map((item, idx) => (
                  <div
                    key={item.id}
                    className="bg-white border border-[#D8E0EB] rounded-[4px] p-5 space-y-3"
                  >
                    <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#E9EEF5]">
                      <span className="font-mono text-[12px] text-[#52637A] tabular-nums">
                        Quote 0{idx + 1}
                      </span>
                      {draft.testimonials.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            updateDraft((p) => ({
                              ...p,
                              testimonials: p.testimonials.filter((_, i) => i !== idx),
                            }))
                          }
                          className="text-[12.5px] font-medium text-[#B53714] hover:text-[#0A1628] cursor-pointer"
                        >
                          Remove
                        </button>
                      )}
                    </div>
                    <textarea
                      rows={3}
                      value={item.quote}
                      onChange={(e) =>
                        updateDraft((p) => ({
                          ...p,
                          testimonials: p.testimonials.map((t, i) =>
                            i === idx ? { ...t, quote: e.target.value } : t
                          ),
                        }))
                      }
                      className="w-full p-2.5 border border-[#CBD5E1] rounded-[4px] text-[13.5px] focus:outline-none focus:border-[#0A1628]"
                    />
                    <div className="grid grid-cols-2 gap-3">
                      <input
                        type="text"
                        placeholder="Author"
                        value={item.author}
                        onChange={(e) =>
                          updateDraft((p) => ({
                            ...p,
                            testimonials: p.testimonials.map((t, i) =>
                              i === idx ? { ...t, author: e.target.value } : t
                            ),
                          }))
                        }
                        className="h-9 px-3 border border-[#CBD5E1] rounded-[4px] text-[13.5px] focus:outline-none focus:border-[#0A1628]"
                      />
                      <input
                        type="text"
                        placeholder="Country"
                        value={item.country}
                        onChange={(e) =>
                          updateDraft((p) => ({
                            ...p,
                            testimonials: p.testimonials.map((t, i) =>
                              i === idx ? { ...t, country: e.target.value } : t
                            ),
                          }))
                        }
                        className="h-9 px-3 border border-[#CBD5E1] rounded-[4px] text-[13.5px] focus:outline-none focus:border-[#0A1628]"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* INSIGHTS TAB */}
          {activeTab === 'insights' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <h1 className="font-display text-[30px] leading-tight text-[#0A1628]">
                    Featured Insights & Articles
                  </h1>
                  <p className="text-[14px] text-[#52637A] mt-1">
                    Toggle which articles appear in the homepage Featured Insights section.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    updateDraft((p) => ({
                      ...p,
                      insights: [
                        {
                          id: `insight-${Date.now()}`,
                          title: 'New Mobility Update',
                          category: 'Partnerships',
                          date: 'January 2027',
                          readTime: '4 min read',
                          featured: false,
                          excerpt: 'Brief article summary shown in the insights listing.',
                          paragraphs: ['Full article text goes here.'],
                          keyPoints: ['Highlight point one'],
                        },
                        ...p.insights,
                      ],
                    }))
                  }
                  className="h-10 px-4 inline-flex items-center gap-1.5 bg-[#0A1628] hover:bg-[#D4451D] text-white text-[13px] font-semibold rounded-[4px] cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Article</span>
                </button>
              </div>

              <div className="space-y-4">
                {draft.insights.map((article, idx) => (
                  <div
                    key={article.id}
                    className="bg-white border border-[#D8E0EB] rounded-[4px] p-5 space-y-3.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#E9EEF5]">
                      <div className="flex items-center gap-4">
                        <span className="font-mono text-[12px] text-[#52637A] tabular-nums">
                          Article 0{idx + 1}
                        </span>
                        <label className="inline-flex items-center gap-2 text-[13px] font-medium text-[#0A1628] cursor-pointer">
                          <input
                            type="checkbox"
                            checked={article.featured}
                            onChange={(e) =>
                              updateDraft((p) => ({
                                ...p,
                                insights: p.insights.map((a, i) =>
                                  i === idx ? { ...a, featured: e.target.checked } : a
                                ),
                              }))
                            }
                            className="accent-[#D4451D] w-4 h-4"
                          />
                          <span>Featured on homepage</span>
                        </label>
                      </div>
                      {draft.insights.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            updateDraft((p) => ({
                              ...p,
                              insights: p.insights.filter((_, i) => i !== idx),
                            }))
                          }
                          className="text-[12.5px] font-medium text-[#B53714] hover:text-[#0A1628] cursor-pointer"
                        >
                          Remove
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                      <div className="md:col-span-3">
                        <label className="block text-[12px] text-[#52637A] mb-1">Title</label>
                        <input
                          type="text"
                          value={article.title}
                          onChange={(e) =>
                            updateDraft((p) => ({
                              ...p,
                              insights: p.insights.map((a, i) =>
                                i === idx ? { ...a, title: e.target.value } : a
                              ),
                            }))
                          }
                          className="w-full h-9 px-3 border border-[#CBD5E1] rounded-[4px] text-[14px] font-medium focus:outline-none focus:border-[#0A1628]"
                        />
                      </div>
                      <div>
                        <label className="block text-[12px] text-[#52637A] mb-1">Category</label>
                        <input
                          type="text"
                          value={article.category}
                          onChange={(e) =>
                            updateDraft((p) => ({
                              ...p,
                              insights: p.insights.map((a, i) =>
                                i === idx ? { ...a, category: e.target.value } : a
                              ),
                            }))
                          }
                          className="w-full h-9 px-3 border border-[#CBD5E1] rounded-[4px] text-[13.5px] focus:outline-none focus:border-[#0A1628]"
                        />
                      </div>
                      <div>
                        <label className="block text-[12px] text-[#52637A] mb-1">Date</label>
                        <input
                          type="text"
                          value={article.date}
                          onChange={(e) =>
                            updateDraft((p) => ({
                              ...p,
                              insights: p.insights.map((a, i) =>
                                i === idx ? { ...a, date: e.target.value } : a
                              ),
                            }))
                          }
                          className="w-full h-9 px-3 border border-[#CBD5E1] rounded-[4px] text-[13.5px] focus:outline-none focus:border-[#0A1628]"
                        />
                      </div>
                      <div>
                        <label className="block text-[12px] text-[#52637A] mb-1">Read Time</label>
                        <input
                          type="text"
                          value={article.readTime}
                          onChange={(e) =>
                            updateDraft((p) => ({
                              ...p,
                              insights: p.insights.map((a, i) =>
                                i === idx ? { ...a, readTime: e.target.value } : a
                              ),
                            }))
                          }
                          className="w-full h-9 px-3 border border-[#CBD5E1] rounded-[4px] text-[13.5px] focus:outline-none focus:border-[#0A1628]"
                        />
                      </div>
                      <div className="md:col-span-3">
                        <label className="block text-[12px] text-[#52637A] mb-1">Excerpt</label>
                        <textarea
                          rows={2}
                          value={article.excerpt}
                          onChange={(e) =>
                            updateDraft((p) => ({
                              ...p,
                              insights: p.insights.map((a, i) =>
                                i === idx ? { ...a, excerpt: e.target.value } : a
                              ),
                            }))
                          }
                          className="w-full p-2.5 border border-[#CBD5E1] rounded-[4px] text-[13.5px] focus:outline-none focus:border-[#0A1628]"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
