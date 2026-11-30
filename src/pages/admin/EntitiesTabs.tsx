import React, { useState } from 'react';
import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react';
import type { ClientPartnerItem, ServiceItem, TeamMemberItem } from '../../types/site';
import { ImageUploadButton } from '../../components/admin/ImageUploadButton';
import { resolveMediaUrl } from '../../lib/mediaAssets';

interface SharedAdminProps {
  getAuthHeaders: () => Promise<Record<string, string>>;
  onReload: () => Promise<void>;
  onNotice: (msg: string) => void;
  onError: (msg: string) => void;
}

export function ServicesTab({
  services,
  getAuthHeaders,
  onReload,
  onNotice,
  onError,
}: SharedAdminProps & { services: ServiceItem[] }) {
  const [editingId, setEditingId] = useState<number | null>(null);
  const [title, setTitle] = useState('');
  const [shortDescription, setShortDescription] = useState('');
  const [fullDescription, setFullDescription] = useState('');
  const [capabilitiesText, setCapabilitiesText] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [isVisible, setIsVisible] = useState(true);

  const reset = () => {
    setEditingId(null);
    setTitle('');
    setShortDescription('');
    setFullDescription('');
    setCapabilitiesText('');
    setImageUrl('');
    setIsVisible(true);
  };

  const editItem = (s: ServiceItem) => {
    setEditingId(s.id);
    setTitle(s.title);
    setShortDescription(s.shortDescription);
    setFullDescription(s.fullDescription);
    setCapabilitiesText((s.capabilities || []).join('\n'));
    setImageUrl(s.imageUrl || '');
    setIsVisible(s.isVisible);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const headers = await getAuthHeaders();
      const url = editingId ? `/api/admin/services/${editingId}` : '/api/admin/services';
      const method = editingId ? 'PATCH' : 'POST';
      const capabilities = capabilitiesText
        .split('\n')
        .map((c) => c.trim())
        .filter(Boolean);
      const res = await fetch(url, {
        method,
        headers: { ...headers, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          shortDescription,
          fullDescription,
          capabilities,
          imageUrl: imageUrl.trim() || null,
          isVisible,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to save service.');
      onNotice(editingId ? 'Service updated.' : 'Service created.');
      reset();
      await onReload();
    } catch (err: unknown) {
      onError(err instanceof Error ? err.message : 'Save failed.');
    }
  };

  const handleDelete = async (id: number) => {
    try {
      const headers = await getAuthHeaders();
      const res = await fetch(`/api/admin/services/${id}`, { method: 'DELETE', headers });
      if (!res.ok) throw new Error('Failed to delete service.');
      onNotice('Service removed.');
      if (editingId === id) reset();
      await onReload();
    } catch (err: unknown) {
      onError(err instanceof Error ? err.message : 'Delete failed.');
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      <form
        onSubmit={handleSave}
        className="lg:col-span-5 bg-white border border-[#101820]/10 p-6 space-y-4"
      >
        <div className="flex items-center justify-between border-b border-[#101820]/10 pb-3">
          <h2 className="font-display text-lg font-semibold text-[#101820]">
            {editingId ? 'Edit Service' : 'Add Service'}
          </h2>
          {editingId && (
            <button type="button" onClick={reset} className="text-xs text-[#159CC4] cursor-pointer">
              Cancel
            </button>
          )}
        </div>
        <div>
          <label className="block text-xs font-medium text-[#101820]/75 mb-1">Service Title</label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full border border-[#101820]/20 px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-[#101820]/75 mb-1">
            Short Description
          </label>
          <textarea
            required
            rows={2}
            value={shortDescription}
            onChange={(e) => setShortDescription(e.target.value)}
            className="w-full border border-[#101820]/20 px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-[#101820]/75 mb-1">
            Full Description
          </label>
          <textarea
            required
            rows={4}
            value={fullDescription}
            onChange={(e) => setFullDescription(e.target.value)}
            className="w-full border border-[#101820]/20 px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-[#101820]/75 mb-1">
            Capabilities (One per line)
          </label>
          <textarea
            rows={4}
            value={capabilitiesText}
            onChange={(e) => setCapabilitiesText(e.target.value)}
            className="w-full border border-[#101820]/20 px-3 py-2 text-sm"
          />
        </div>
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-xs font-medium text-[#101820]/75">Service Image</label>
            <ImageUploadButton
              label="Upload Photo"
              getAuthHeaders={getAuthHeaders}
              onUploaded={(url) => setImageUrl(url)}
              onError={onError}
            />
          </div>
          {imageUrl && (
            <img
              src={resolveMediaUrl(imageUrl) || imageUrl}
              alt="Service preview"
              className="w-full aspect-[4/3] object-cover border border-[#101820]/10"
            />
          )}
        </div>
        <label className="inline-flex items-center gap-2 text-xs cursor-pointer">
          <input
            type="checkbox"
            checked={isVisible}
            onChange={(e) => setIsVisible(e.target.checked)}
          />
          <span>Visible on Public Site</span>
        </label>
        <button
          type="submit"
          className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium bg-[#159CC4] text-white hover:bg-[#1183A6] cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>{editingId ? 'Update Service' : 'Create Service'}</span>
        </button>
      </form>

      <div className="lg:col-span-7 space-y-4">
        {services.map((s) => (
          <div
            key={s.id}
            className="bg-white border border-[#101820]/10 p-5 flex flex-col sm:flex-row gap-5 justify-between"
          >
            <div className="space-y-2 flex-1">
              <div className="text-xs text-[#101820]/55">
                {s.isVisible ? 'Visible' : 'Hidden'} · /{s.slug}
              </div>
              <h3 className="font-display text-lg font-semibold text-[#101820]">{s.title}</h3>
              <p className="text-xs text-[#101820]/75 leading-relaxed">{s.shortDescription}</p>
            </div>
            <div className="flex items-start gap-2 shrink-0">
              <button
                type="button"
                onClick={() => editItem(s)}
                className="px-3 py-1.5 text-xs border border-[#101820]/20 hover:border-[#159CC4] cursor-pointer"
              >
                Edit
              </button>
              <button
                type="button"
                onClick={() => handleDelete(s.id)}
                className="p-1.5 text-xs border border-red-200 text-red-700 hover:bg-red-50 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function TeamTab({
  team,
  getAuthHeaders,
  onReload,
  onNotice,
  onError,
}: SharedAdminProps & { team: TeamMemberItem[] }) {
  const [editingId, setEditingId] = useState<number | null>(null);
  const [name, setName] = useState('');
  const [position, setPosition] = useState('');
  const [department, setDepartment] = useState('');
  const [bio, setBio] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [isLeadership, setIsLeadership] = useState(true);
  const [isVisible, setIsVisible] = useState(true);

  const reset = () => {
    setEditingId(null);
    setName('');
    setPosition('');
    setDepartment('');
    setBio('');
    setImageUrl('');
    setIsLeadership(true);
    setIsVisible(true);
  };

  const editItem = (m: TeamMemberItem) => {
    setEditingId(m.id);
    setName(m.name);
    setPosition(m.position);
    setDepartment(m.department || '');
    setBio(m.bio || '');
    setImageUrl(m.imageUrl || '');
    setIsLeadership(m.isLeadership);
    setIsVisible(m.isVisible);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const headers = await getAuthHeaders();
      const url = editingId ? `/api/admin/team/${editingId}` : '/api/admin/team';
      const method = editingId ? 'PATCH' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { ...headers, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          position,
          department: department.trim() || null,
          bio: bio.trim() || null,
          imageUrl: imageUrl.trim() || null,
          isLeadership,
          isVisible,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to save team member.');
      onNotice(editingId ? 'Team member updated.' : 'Team member added.');
      reset();
      await onReload();
    } catch (err: unknown) {
      onError(err instanceof Error ? err.message : 'Save failed.');
    }
  };

  const handleDelete = async (id: number) => {
    try {
      const headers = await getAuthHeaders();
      const res = await fetch(`/api/admin/team/${id}`, { method: 'DELETE', headers });
      if (!res.ok) throw new Error('Delete failed.');
      onNotice('Team member removed.');
      if (editingId === id) reset();
      await onReload();
    } catch (err: unknown) {
      onError(err instanceof Error ? err.message : 'Delete failed.');
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      <form
        onSubmit={handleSave}
        className="lg:col-span-5 bg-white border border-[#101820]/10 p-6 space-y-4"
      >
        <div className="flex items-center justify-between border-b border-[#101820]/10 pb-3">
          <h2 className="font-display text-lg font-semibold text-[#101820]">
            {editingId ? 'Edit Team Member' : 'Add Team Member'}
          </h2>
          {editingId && (
            <button type="button" onClick={reset} className="text-xs text-[#159CC4] cursor-pointer">
              Cancel
            </button>
          )}
        </div>
        <div>
          <label className="block text-xs font-medium text-[#101820]/75 mb-1">Full Name</label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full border border-[#101820]/20 px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-[#101820]/75 mb-1">Position / Title</label>
          <input
            type="text"
            required
            value={position}
            onChange={(e) => setPosition(e.target.value)}
            className="w-full border border-[#101820]/20 px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-[#101820]/75 mb-1">
            Department (Optional)
          </label>
          <input
            type="text"
            value={department}
            onChange={(e) => setDepartment(e.target.value)}
            className="w-full border border-[#101820]/20 px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-[#101820]/75 mb-1">
            Biography (Optional)
          </label>
          <textarea
            rows={3}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            className="w-full border border-[#101820]/20 px-3 py-2 text-sm"
          />
        </div>
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-xs font-medium text-[#101820]/75">Profile Photograph</label>
            <ImageUploadButton
              label="Upload Portrait"
              getAuthHeaders={getAuthHeaders}
              onUploaded={(url) => setImageUrl(url)}
              onError={onError}
            />
          </div>
          {imageUrl && (
            <img
              src={imageUrl}
              alt="Portrait preview"
              className="w-24 h-24 object-cover border border-[#101820]/10"
            />
          )}
        </div>
        <div className="flex items-center gap-6 text-xs">
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={isLeadership}
              onChange={(e) => setIsLeadership(e.target.checked)}
            />
            <span>Executive Leadership</span>
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={isVisible}
              onChange={(e) => setIsVisible(e.target.checked)}
            />
            <span>Visible</span>
          </label>
        </div>
        <button
          type="submit"
          className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium bg-[#159CC4] text-white hover:bg-[#1183A6] cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>{editingId ? 'Update Member' : 'Add Member'}</span>
        </button>
      </form>

      <div className="lg:col-span-7 space-y-4">
        {team.map((m) => (
          <div
            key={m.id}
            className="bg-white border border-[#101820]/10 p-5 flex items-center justify-between gap-4"
          >
            <div className="flex items-center gap-4">
              {m.imageUrl ? (
                <img src={m.imageUrl} alt={m.name} className="w-12 h-12 object-cover" />
              ) : (
                <div className="w-12 h-12 bg-[#101820] text-white flex items-center justify-center text-sm font-semibold">
                  {m.name
                    .split(' ')
                    .map((n) => n[0])
                    .slice(0, 2)
                    .join('')}
                </div>
              )}
              <div>
                <h3 className="font-display text-base font-semibold text-[#101820]">{m.name}</h3>
                <p className="text-xs text-[#159CC4]">{m.position}</p>
                <p className="text-[11px] text-[#101820]/55">
                  {m.isLeadership ? 'Leadership' : 'Team'} · {m.isVisible ? 'Visible' : 'Hidden'}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => editItem(m)}
                className="px-3 py-1.5 text-xs border border-[#101820]/20 hover:border-[#159CC4] cursor-pointer"
              >
                Edit
              </button>
              <button
                type="button"
                onClick={() => handleDelete(m.id)}
                className="p-1.5 text-xs border border-red-200 text-red-700 hover:bg-red-50 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function ClientsTab({
  clients,
  getAuthHeaders,
  onReload,
  onNotice,
  onError,
}: SharedAdminProps & { clients: ClientPartnerItem[] }) {
  const [editingId, setEditingId] = useState<number | null>(null);
  const [name, setName] = useState('');
  const [relationshipType, setRelationshipType] = useState('Client & Partner');
  const [logoUrl, setLogoUrl] = useState('');

  const reset = () => {
    setEditingId(null);
    setName('');
    setRelationshipType('Client & Partner');
    setLogoUrl('');
  };

  const editItem = (c: ClientPartnerItem) => {
    setEditingId(c.id);
    setName(c.name);
    setRelationshipType(c.relationshipType);
    setLogoUrl(c.logoUrl || '');
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const headers = await getAuthHeaders();
      const url = editingId ? `/api/admin/clients/${editingId}` : '/api/admin/clients';
      const method = editingId ? 'PATCH' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { ...headers, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          relationshipType,
          logoUrl: logoUrl.trim() || null,
          sortOrder: editingId ? undefined : clients.length + 1,
        }),
      });
      if (!res.ok) throw new Error('Failed to save client/partner.');
      onNotice(editingId ? 'Partner updated.' : 'Partner added.');
      reset();
      await onReload();
    } catch (err: unknown) {
      onError(err instanceof Error ? err.message : 'Save failed.');
    }
  };

  const moveOrder = async (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= clients.length) return;
    const a = clients[idx];
    const b = clients[target];
    try {
      const headers = await getAuthHeaders();
      await Promise.all([
        fetch(`/api/admin/clients/${a.id}`, {
          method: 'PATCH',
          headers: { ...headers, 'Content-Type': 'application/json' },
          body: JSON.stringify({ sortOrder: target + 1 }),
        }),
        fetch(`/api/admin/clients/${b.id}`, {
          method: 'PATCH',
          headers: { ...headers, 'Content-Type': 'application/json' },
          body: JSON.stringify({ sortOrder: idx + 1 }),
        }),
      ]);
      await onReload();
    } catch (err: unknown) {
      onError(err instanceof Error ? err.message : 'Reorder failed.');
    }
  };

  const handleDelete = async (id: number) => {
    try {
      const headers = await getAuthHeaders();
      const res = await fetch(`/api/admin/clients/${id}`, { method: 'DELETE', headers });
      if (!res.ok) throw new Error('Delete failed.');
      onNotice('Partner removed.');
      if (editingId === id) reset();
      await onReload();
    } catch (err: unknown) {
      onError(err instanceof Error ? err.message : 'Delete failed.');
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      <form
        onSubmit={handleSave}
        className="lg:col-span-5 bg-white border border-[#101820]/10 p-6 space-y-4"
      >
        <div className="flex items-center justify-between border-b border-[#101820]/10 pb-3">
          <h2 className="font-display text-lg font-semibold text-[#101820]">
            {editingId ? 'Edit Client / Partner' : 'Add Client / Partner'}
          </h2>
          {editingId && (
            <button type="button" onClick={reset} className="text-xs text-[#159CC4] cursor-pointer">
              Cancel
            </button>
          )}
        </div>
        <div>
          <label className="block text-xs font-medium text-[#101820]/75 mb-1">Organization Name</label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full border border-[#101820]/20 px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-[#101820]/75 mb-1">
            Relationship Type
          </label>
          <input
            type="text"
            value={relationshipType}
            onChange={(e) => setRelationshipType(e.target.value)}
            className="w-full border border-[#101820]/20 px-3 py-2 text-sm"
          />
        </div>
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-xs font-medium text-[#101820]/75">Partner Logo</label>
            <ImageUploadButton
              label="Upload Logo"
              getAuthHeaders={getAuthHeaders}
              onUploaded={(url) => setLogoUrl(url)}
              onError={onError}
            />
          </div>
          {logoUrl && (
            <img
              src={logoUrl}
              alt="Logo preview"
              className="h-16 object-contain border border-[#101820]/10 p-2 bg-[#F4F5F3]"
            />
          )}
        </div>
        <button
          type="submit"
          className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium bg-[#159CC4] text-white hover:bg-[#1183A6] cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>{editingId ? 'Update Partner' : 'Add Partner'}</span>
        </button>
      </form>

      <div className="lg:col-span-7 space-y-3">
        {clients.map((c, idx) => (
          <div
            key={c.id}
            className="bg-white border border-[#101820]/10 p-4 flex items-center justify-between gap-4"
          >
            <div className="flex items-center gap-4">
              {c.logoUrl ? (
                <img src={c.logoUrl} alt={c.name} className="w-16 h-10 object-contain" />
              ) : (
                <div className="w-16 h-10 bg-[#F4F5F3] border border-[#101820]/10 flex items-center justify-center text-xs font-semibold">
                  Logo
                </div>
              )}
              <div>
                <h3 className="font-display text-base font-semibold text-[#101820]">{c.name}</h3>
                <p className="text-xs text-[#101820]/60">{c.relationshipType}</p>
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => moveOrder(idx, -1)}
                disabled={idx === 0}
                className="p-1.5 border border-[#101820]/15 disabled:opacity-40 cursor-pointer"
              >
                <ArrowUp className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => moveOrder(idx, 1)}
                disabled={idx === clients.length - 1}
                className="p-1.5 border border-[#101820]/15 disabled:opacity-40 cursor-pointer"
              >
                <ArrowDown className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => editItem(c)}
                className="px-3 py-1.5 text-xs border border-[#101820]/20 hover:border-[#159CC4] cursor-pointer"
              >
                Edit
              </button>
              <button
                type="button"
                onClick={() => handleDelete(c.id)}
                className="p-1.5 text-xs border border-red-200 text-red-700 hover:bg-red-50 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
