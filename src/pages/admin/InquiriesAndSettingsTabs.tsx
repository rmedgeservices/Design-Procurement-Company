import React, { useEffect, useMemo, useState } from 'react';
import { Save, Search, Trash2 } from 'lucide-react';
import type { InquiryItem, SiteSettingsData } from '../../types/site';
import { ImageUploadButton } from '../../components/admin/ImageUploadButton';
import { resolveMediaUrl } from '../../lib/mediaAssets';

interface SharedAdminProps {
  getAuthHeaders: () => Promise<Record<string, string>>;
  onReload: () => Promise<void>;
  onNotice: (msg: string) => void;
  onError: (msg: string) => void;
}

export function InquiriesTab({
  inquiries,
  getAuthHeaders,
  onReload,
  onNotice,
  onError,
}: SharedAdminProps & { inquiries: InquiryItem[] }) {
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [selectedId, setSelectedId] = useState<number | null>(inquiries[0]?.id || null);
  const [notesDraft, setNotesDraft] = useState('');

  const filtered = useMemo(() => {
    return inquiries.filter((inq) => {
      const matchesType =
        typeFilter === 'all' ||
        inq.inquiryType === typeFilter ||
        (inq.serviceRequired || '').toLowerCase().includes(typeFilter.toLowerCase());
      const q = search.trim().toLowerCase();
      const matchesQuery =
        !q ||
        inq.fullName.toLowerCase().includes(q) ||
        inq.email.toLowerCase().includes(q) ||
        (inq.companyName || '').toLowerCase().includes(q);
      return matchesType && matchesQuery;
    });
  }, [inquiries, search, typeFilter]);

  const selected = inquiries.find((i) => i.id === selectedId) || filtered[0] || null;

  useEffect(() => {
    if (selected) {
      setNotesDraft(selected.internalNotes || '');
    }
  }, [selected?.id]);

  const updateInquiry = async (id: number, patch: { status?: string; internalNotes?: string }) => {
    try {
      const headers = await getAuthHeaders();
      const res = await fetch(`/api/admin/inquiries/${id}`, {
        method: 'PATCH',
        headers: { ...headers, 'Content-Type': 'application/json' },
        body: JSON.stringify(patch),
      });
      if (!res.ok) throw new Error('Failed to update inquiry.');
      onNotice('Inquiry updated.');
      await onReload();
    } catch (err: unknown) {
      onError(err instanceof Error ? err.message : 'Update failed.');
    }
  };

  const deleteInquiry = async (id: number) => {
    try {
      const headers = await getAuthHeaders();
      const res = await fetch(`/api/admin/inquiries/${id}`, { method: 'DELETE', headers });
      if (!res.ok) throw new Error('Delete failed.');
      onNotice('Inquiry deleted.');
      await onReload();
    } catch (err: unknown) {
      onError(err instanceof Error ? err.message : 'Delete failed.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white border border-[#101820]/10 p-4 flex flex-col sm:flex-row gap-4 justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-[#101820]/45 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by client name, email, or company..."
            className="w-full border border-[#101820]/20 pl-9 pr-3 py-2 text-sm"
          />
        </div>
        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="border border-[#101820]/20 px-3 py-2 text-sm bg-white"
        >
          <option value="all">All Inquiries</option>
          <option value="general">General</option>
          <option value="procurement">Procurement</option>
          <option value="construction_design">Construction & Design</option>
          <option value="Real Estate">Real Estate</option>
        </select>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white border border-[#101820]/10 p-10 text-center text-sm text-[#101820]/60">
          No inquiries match the current filter.
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 space-y-2">
            {filtered.map((inq) => (
              <button
                key={inq.id}
                type="button"
                onClick={() => setSelectedId(inq.id)}
                className={`w-full text-left p-4 border transition-colors cursor-pointer ${
                  selected?.id === inq.id
                    ? 'bg-[#101820] text-white border-[#101820]'
                    : 'bg-white text-[#101820] border-[#101820]/10 hover:border-[#159CC4]'
                }`}
              >
                <div className="flex items-center justify-between text-xs opacity-75 mb-1">
                  <span className="capitalize">{inq.inquiryType.replace('_', ' & ')}</span>
                  <span>{inq.status}</span>
                </div>
                <p className="font-display font-semibold text-sm">{inq.fullName}</p>
                <p className="text-xs opacity-75 truncate">{inq.email}</p>
              </button>
            ))}
          </div>

          {selected && (
            <div className="lg:col-span-7 bg-white border border-[#101820]/10 p-6 space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#101820]/10 pb-4">
                <div>
                  <p className="text-xs text-[#159CC4] uppercase font-medium">
                    Inquiry #{selected.id} · {selected.inquiryType.replace('_', ' & ')}
                  </p>
                  <h3 className="font-display text-xl font-semibold text-[#101820]">
                    {selected.fullName}
                  </h3>
                  <p className="text-xs text-[#101820]/65">
                    {selected.email} · {selected.phone}
                    {selected.companyName ? ` · ${selected.companyName}` : ''}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <select
                    value={selected.status}
                    onChange={(e) => updateInquiry(selected.id, { status: e.target.value })}
                    className="border border-[#101820]/20 px-3 py-1.5 text-xs bg-white"
                  >
                    <option value="New">New</option>
                    <option value="In Review">In Review</option>
                    <option value="Contacted">Contacted</option>
                    <option value="Archived">Archived</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => deleteInquiry(selected.id)}
                    aria-label="Delete inquiry"
                    className="p-1.5 border border-red-200 text-red-700 hover:bg-red-50 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                {selected.serviceRequired && (
                  <div>
                    <dt className="text-[#101820]/55">Service Required</dt>
                    <dd className="font-medium text-[#101820]">{selected.serviceRequired}</dd>
                  </div>
                )}
                {selected.projectType && (
                  <div>
                    <dt className="text-[#101820]/55">Project Type</dt>
                    <dd className="font-medium text-[#101820]">{selected.projectType}</dd>
                  </div>
                )}
                {selected.projectLocation && (
                  <div>
                    <dt className="text-[#101820]/55">Location / Delivery</dt>
                    <dd className="font-medium text-[#101820]">{selected.projectLocation}</dd>
                  </div>
                )}
                {selected.productMaterial && (
                  <div>
                    <dt className="text-[#101820]/55">Material / Product</dt>
                    <dd className="font-medium text-[#101820]">{selected.productMaterial}</dd>
                  </div>
                )}
                {selected.quantity && (
                  <div>
                    <dt className="text-[#101820]/55">Quantity</dt>
                    <dd className="font-medium text-[#101820]">{selected.quantity}</dd>
                  </div>
                )}
                {selected.estimatedBudget && (
                  <div>
                    <dt className="text-[#101820]/55">Estimated Budget</dt>
                    <dd className="font-medium text-[#101820]">{selected.estimatedBudget}</dd>
                  </div>
                )}
              </dl>

              <div className="space-y-1.5 bg-[#F4F5F3] p-4 border border-[#101820]/8">
                <p className="text-xs font-medium text-[#101820]/60">Client Message</p>
                <p className="text-sm text-[#101820] whitespace-pre-line leading-relaxed">
                  {selected.message}
                </p>
              </div>

              <div className="space-y-2 pt-2 border-t border-[#101820]/10">
                <label className="block text-xs font-medium text-[#101820]/75">
                  Internal Team Notes
                </label>
                <textarea
                  rows={3}
                  value={notesDraft}
                  onChange={(e) => setNotesDraft(e.target.value)}
                  className="w-full border border-[#101820]/20 px-3 py-2 text-sm"
                />
                <button
                  type="button"
                  onClick={() => updateInquiry(selected.id, { internalNotes: notesDraft })}
                  className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium bg-[#101820] text-white hover:bg-[#159CC4] cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Save Internal Notes</span>
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export function SettingsTab({
  settings,
  getAuthHeaders,
  onReload,
  onNotice,
  onError,
}: SharedAdminProps & { settings: SiteSettingsData }) {
  const [form, setForm] = useState<SiteSettingsData>(settings);
  const [saving, setSaving] = useState(false);
  const [newPassword, setNewPassword] = useState('');

  useEffect(() => {
    setForm(settings);
  }, [settings]);

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const headers = await getAuthHeaders();
      const res = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: { ...headers, 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error('Failed to save website settings.');
      onNotice('Website settings saved and published.');
      await onReload();
    } catch (err: unknown) {
      onError(err instanceof Error ? err.message : 'Save failed.');
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const headers = await getAuthHeaders();
      const res = await fetch('/api/admin/change-password', {
        method: 'POST',
        headers: { ...headers, 'Content-Type': 'application/json' },
        body: JSON.stringify({ newPassword }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to update password.');
      setNewPassword('');
      onNotice(json.message);
    } catch (err: unknown) {
      onError(err instanceof Error ? err.message : 'Password update failed.');
    }
  };

  const updateOffice = (idx: number, field: 'address' | 'phone', val: string) => {
    const next = [...form.offices];
    next[idx] = { ...next[idx], [field]: val };
    setForm({ ...form, offices: next });
  };

  return (
    <div className="space-y-8">
      <form onSubmit={handleSaveSettings} className="bg-white border border-[#101820]/10 p-6 sm:p-8 space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#101820]/10 pb-4">
          <h2 className="font-display text-xl font-semibold text-[#101820]">
            Website Content, Contact & SEO Settings
          </h2>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium bg-[#159CC4] text-white hover:bg-[#1183A6] disabled:opacity-60 cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Saving...' : 'Save All Changes'}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className="block text-xs font-medium text-[#101820]/75 mb-1">Hero Heading</label>
            <input
              type="text"
              value={form.heroHeading}
              onChange={(e) => setForm({ ...form, heroHeading: e.target.value })}
              className="w-full border border-[#101820]/20 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#101820]/75 mb-1">Tagline</label>
            <input
              type="text"
              value={form.tagline}
              onChange={(e) => setForm({ ...form, tagline: e.target.value })}
              className="w-full border border-[#101820]/20 px-3 py-2 text-sm"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-medium text-[#101820]/75 mb-1">Hero Supporting Text</label>
            <textarea
              rows={2}
              value={form.heroSubheading}
              onChange={(e) => setForm({ ...form, heroSubheading: e.target.value })}
              className="w-full border border-[#101820]/20 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#101820]/75 mb-1">Intro Heading</label>
            <input
              type="text"
              value={form.introHeading}
              onChange={(e) => setForm({ ...form, introHeading: e.target.value })}
              className="w-full border border-[#101820]/20 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#101820]/75 mb-1">Contact Email</label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full border border-[#101820]/20 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#101820]/75 mb-1">WhatsApp Number</label>
            <input
              type="text"
              value={form.whatsappNumber}
              onChange={(e) => setForm({ ...form, whatsappNumber: e.target.value })}
              className="w-full border border-[#101820]/20 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#101820]/75 mb-1">Registration Number</label>
            <input
              type="text"
              value={form.registrationNumber}
              onChange={(e) => setForm({ ...form, registrationNumber: e.target.value })}
              className="w-full border border-[#101820]/20 px-3 py-2 text-sm"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-medium text-[#101820]/75 mb-1">Intro Body</label>
            <textarea
              rows={3}
              value={form.introBody}
              onChange={(e) => setForm({ ...form, introBody: e.target.value })}
              className="w-full border border-[#101820]/20 px-3 py-2 text-sm"
            />
          </div>
        </div>

        {/* Website Images Replacement */}
        <div className="pt-4 border-t border-[#101820]/10 space-y-4">
          <h3 className="font-display text-base font-semibold text-[#101820]">
            Website Section Photographs
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {(
              [
                { key: 'heroImageUrl', label: 'Hero Banner' },
                { key: 'introImageUrl', label: 'Home Intro' },
                { key: 'aboutImageUrl', label: 'About Page' },
                { key: 'procurementImageUrl', label: 'Procurement Page' },
              ] as const
            ).map((slot) => (
              <div key={slot.key} className="border border-[#101820]/12 p-3 space-y-2.5 bg-[#F4F5F3]">
                <p className="text-xs font-medium text-[#101820]">{slot.label}</p>
                {form[slot.key] && (
                  <img
                    src={resolveMediaUrl(form[slot.key]) || form[slot.key] || ''}
                    alt={slot.label}
                    className="w-full aspect-[4/3] object-cover"
                  />
                )}
                <ImageUploadButton
                  label="Replace Image"
                  getAuthHeaders={getAuthHeaders}
                  onUploaded={(url) => setForm({ ...form, [slot.key]: url })}
                  onError={onError}
                />
              </div>
            ))}
          </div>
        </div>

        {/* Offices Editor */}
        <div className="pt-4 border-t border-[#101820]/10 space-y-4">
          <h3 className="font-display text-base font-semibold text-[#101820]">
            Office Addresses & Telephone Numbers
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {form.offices.map((o, idx) => (
              <div key={o.city} className="border border-[#101820]/12 p-4 space-y-3 bg-[#F4F5F3]">
                <p className="font-display text-sm font-semibold text-[#101820]">
                  {o.city}, {o.country}
                </p>
                <div>
                  <label className="block text-[11px] text-[#101820]/65 mb-1">Address</label>
                  <input
                    type="text"
                    value={o.address}
                    onChange={(e) => updateOffice(idx, 'address', e.target.value)}
                    className="w-full border border-[#101820]/20 px-2.5 py-1.5 text-xs bg-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-[#101820]/65 mb-1">Telephone</label>
                  <input
                    type="text"
                    value={o.phone}
                    onChange={(e) => updateOffice(idx, 'phone', e.target.value)}
                    className="w-full border border-[#101820]/20 px-2.5 py-1.5 text-xs bg-white"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* SEO & Footer */}
        <div className="pt-4 border-t border-[#101820]/10 grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className="block text-xs font-medium text-[#101820]/75 mb-1">SEO Title</label>
            <input
              type="text"
              value={form.seoTitle}
              onChange={(e) => setForm({ ...form, seoTitle: e.target.value })}
              className="w-full border border-[#101820]/20 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#101820]/75 mb-1">
              Footer Description
            </label>
            <input
              type="text"
              value={form.footerDescription}
              onChange={(e) => setForm({ ...form, footerDescription: e.target.value })}
              className="w-full border border-[#101820]/20 px-3 py-2 text-sm"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-medium text-[#101820]/75 mb-1">
              SEO Meta Description
            </label>
            <textarea
              rows={2}
              value={form.seoDescription}
              onChange={(e) => setForm({ ...form, seoDescription: e.target.value })}
              className="w-full border border-[#101820]/20 px-3 py-2 text-sm"
            />
          </div>
        </div>
      </form>

      {/* Admin Password Configuration */}
      <form
        onSubmit={handlePasswordUpdate}
        className="bg-white border border-[#101820]/10 p-6 sm:p-8 space-y-4 max-w-xl"
      >
        <h3 className="font-display text-lg font-semibold text-[#101820]">
          Administrator Password Security
        </h3>
        <p className="text-xs text-[#101820]/70">
          Set or update your administrator password for email-and-password sign-in (minimum 10
          characters).
        </p>
        <div className="flex flex-col sm:flex-row gap-3">
          <input
            type="password"
            minLength={10}
            required
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="New strong password (10+ chars)"
            className="flex-1 border border-[#101820]/20 px-3 py-2 text-sm"
          />
          <button
            type="submit"
            className="px-5 py-2 text-sm font-medium bg-[#101820] text-white hover:bg-[#159CC4] cursor-pointer whitespace-nowrap"
          >
            Update Password
          </button>
        </div>
      </form>
    </div>
  );
}
