import React, { useState } from 'react';
import { ArrowDown, ArrowUp, Check, Plus, Star, Trash2 } from 'lucide-react';
import type { ProjectItem } from '../../types/site';
import { ImageUploadButton } from '../../components/admin/ImageUploadButton';
import { resolveMediaUrl } from '../../lib/mediaAssets';

interface ProjectsTabProps {
  projects: ProjectItem[];
  getAuthHeaders: () => Promise<Record<string, string>>;
  onReload: () => Promise<void>;
  onNotice: (msg: string) => void;
  onError: (msg: string) => void;
}

const CATEGORIES = [
  'Architectural Design',
  'Residential',
  'Commercial',
  'Industrial',
  'Renovation',
  'Construction',
];

export function ProjectsTab({
  projects,
  getAuthHeaders,
  onReload,
  onNotice,
  onError,
}: ProjectsTabProps) {
  const [editingId, setEditingId] = useState<number | null>(null);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Architectural Design');
  const [status, setStatus] = useState('Portfolio Showcase');
  const [location, setLocation] = useState('');
  const [summary, setSummary] = useState('');
  const [description, setDescription] = useState('');
  const [isFeatured, setIsFeatured] = useState(true);
  const [isPublished, setIsPublished] = useState(true);
  const [saving, setSaving] = useState(false);

  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setCategory('Architectural Design');
    setStatus('Portfolio Showcase');
    setLocation('');
    setSummary('');
    setDescription('');
    setIsFeatured(true);
    setIsPublished(true);
  };

  const startEdit = (p: ProjectItem) => {
    setEditingId(p.id);
    setTitle(p.title);
    setCategory(p.category);
    setStatus(p.status);
    setLocation(p.location || '');
    setSummary(p.summary);
    setDescription(p.description);
    setIsFeatured(p.isFeatured);
    setIsPublished(p.isPublished);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const headers = await getAuthHeaders();
      const url = editingId ? `/api/admin/projects/${editingId}` : '/api/admin/projects';
      const method = editingId ? 'PATCH' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { ...headers, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          category,
          status,
          location: location.trim() || null,
          summary,
          description,
          isFeatured,
          isPublished,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to save project.');
      onNotice(editingId ? 'Project updated.' : 'Project created.');
      resetForm();
      await onReload();
    } catch (err: unknown) {
      onError(err instanceof Error ? err.message : 'Save failed.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number, name: string) => {
    try {
      const headers = await getAuthHeaders();
      const res = await fetch(`/api/admin/projects/${id}`, { method: 'DELETE', headers });
      if (!res.ok) throw new Error('Failed to delete project.');
      onNotice(`Deleted "${name}".`);
      if (editingId === id) resetForm();
      await onReload();
    } catch (err: unknown) {
      onError(err instanceof Error ? err.message : 'Delete failed.');
    }
  };

  const togglePublish = async (p: ProjectItem) => {
    try {
      const headers = await getAuthHeaders();
      const res = await fetch(`/api/admin/projects/${p.id}`, {
        method: 'PATCH',
        headers: { ...headers, 'Content-Type': 'application/json' },
        body: JSON.stringify({ isPublished: !p.isPublished }),
      });
      if (!res.ok) throw new Error('Failed to update status.');
      await onReload();
    } catch (err: unknown) {
      onError(err instanceof Error ? err.message : 'Update failed.');
    }
  };

  const attachImage = async (projectId: number, imageUrl: string, projectTitle: string) => {
    try {
      const headers = await getAuthHeaders();
      const res = await fetch(`/api/admin/projects/${projectId}/images`, {
        method: 'POST',
        headers: { ...headers, 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageUrl, altText: projectTitle }),
      });
      if (!res.ok) throw new Error('Failed to attach image.');
      onNotice('Project image uploaded and attached.');
      await onReload();
    } catch (err: unknown) {
      onError(err instanceof Error ? err.message : 'Attach failed.');
    }
  };

  const setFeaturedImage = async (project: ProjectItem, imageId: number) => {
    const orderedIds = (project.images || []).map((i) => i.id);
    try {
      const headers = await getAuthHeaders();
      const res = await fetch(`/api/admin/projects/${project.id}/images/reorder`, {
        method: 'PATCH',
        headers: { ...headers, 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderedIds, featuredImageId: imageId }),
      });
      if (!res.ok) throw new Error('Failed to set featured image.');
      onNotice('Featured project image updated.');
      await onReload();
    } catch (err: unknown) {
      onError(err instanceof Error ? err.message : 'Update failed.');
    }
  };

  const moveImage = async (project: ProjectItem, index: number, direction: -1 | 1) => {
    const imgs = [...(project.images || [])];
    const target = index + direction;
    if (target < 0 || target >= imgs.length) return;
    [imgs[index], imgs[target]] = [imgs[target], imgs[index]];
    try {
      const headers = await getAuthHeaders();
      const res = await fetch(`/api/admin/projects/${project.id}/images/reorder`, {
        method: 'PATCH',
        headers: { ...headers, 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderedIds: imgs.map((i) => i.id) }),
      });
      if (!res.ok) throw new Error('Failed to reorder images.');
      await onReload();
    } catch (err: unknown) {
      onError(err instanceof Error ? err.message : 'Reorder failed.');
    }
  };

  const deleteImage = async (projectId: number, imageId: number) => {
    try {
      const headers = await getAuthHeaders();
      const res = await fetch(`/api/admin/projects/${projectId}/images/${imageId}`, {
        method: 'DELETE',
        headers,
      });
      if (!res.ok) throw new Error('Failed to delete image.');
      onNotice('Image removed from project gallery.');
      await onReload();
    } catch (err: unknown) {
      onError(err instanceof Error ? err.message : 'Remove failed.');
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* Create / Edit Project Form */}
      <form
        onSubmit={handleSave}
        className="lg:col-span-5 bg-white border border-[#101820]/10 p-6 space-y-4"
      >
        <div className="flex items-center justify-between border-b border-[#101820]/10 pb-3">
          <h2 className="font-display text-lg font-semibold text-[#101820]">
            {editingId ? 'Edit Project' : 'Add New Project'}
          </h2>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="text-xs text-[#159CC4] hover:underline cursor-pointer"
            >
              Cancel Edit
            </button>
          )}
        </div>

        <div>
          <label className="block text-xs font-medium text-[#101820]/75 mb-1">Title</label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Project Title"
            className="w-full border border-[#101820]/20 px-3 py-2 text-sm"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-[#101820]/75 mb-1">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full border border-[#101820]/20 px-3 py-2 text-sm bg-white"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#101820]/75 mb-1">Status</label>
            <input
              type="text"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              placeholder="e.g. Completed / Ongoing"
              className="w-full border border-[#101820]/20 px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-[#101820]/75 mb-1">
            Location (Optional)
          </label>
          <input
            type="text"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="e.g. Ikoyi, Lagos"
            className="w-full border border-[#101820]/20 px-3 py-2 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-[#101820]/75 mb-1">Brief Summary</label>
          <textarea
            required
            rows={2}
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            className="w-full border border-[#101820]/20 px-3 py-2 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-[#101820]/75 mb-1">
            Full Project Description
          </label>
          <textarea
            required
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full border border-[#101820]/20 px-3 py-2 text-sm"
          />
        </div>

        <div className="flex items-center gap-6 pt-1 text-xs">
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={isPublished}
              onChange={(e) => setIsPublished(e.target.checked)}
            />
            <span>Published</span>
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={isFeatured}
              onChange={(e) => setIsFeatured(e.target.checked)}
            />
            <span>Featured on Homepage</span>
          </label>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium bg-[#159CC4] text-white hover:bg-[#1183A6] disabled:opacity-60 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>{saving ? 'Saving...' : editingId ? 'Update Project' : 'Create Project'}</span>
        </button>
      </form>

      {/* Project List & Multi-Image Gallery Management */}
      <div className="lg:col-span-7 space-y-4">
        {projects.map((p) => (
          <div key={p.id} className="bg-white border border-[#101820]/10 p-5 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-xs text-[#101820]/60">
                  <span>{p.category}</span>
                  <span>·</span>
                  <span>{p.isPublished ? 'Published' : 'Draft'}</span>
                  {p.isFeatured && (
                    <>
                      <span>·</span>
                      <span className="text-[#159CC4] font-medium">Featured</span>
                    </>
                  )}
                </div>
                <h3 className="font-display text-lg font-semibold text-[#101820]">{p.title}</h3>
                <p className="text-xs text-[#101820]/70">{p.summary}</p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => startEdit(p)}
                  className="px-3 py-1.5 text-xs border border-[#101820]/20 hover:border-[#159CC4] cursor-pointer"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => togglePublish(p)}
                  className="px-3 py-1.5 text-xs border border-[#101820]/20 hover:border-[#159CC4] cursor-pointer"
                >
                  {p.isPublished ? 'Unpublish' : 'Publish'}
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(p.id, p.title)}
                  aria-label={`Delete ${p.title}`}
                  className="p-1.5 text-xs border border-red-200 text-red-700 hover:bg-red-50 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Gallery & Direct File Upload */}
            <div className="pt-3 border-t border-[#101820]/10 space-y-3">
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs font-medium text-[#101820]/75">
                  Project Photographs ({p.images?.length || 0})
                </span>
                <ImageUploadButton
                  label="Upload Photos"
                  multiple
                  getAuthHeaders={getAuthHeaders}
                  onUploaded={(url) => attachImage(p.id, url, p.title)}
                  onError={onError}
                />
              </div>

              {p.images && p.images.length > 0 && (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {p.images.map((img, idx) => (
                    <div key={img.id} className="border border-[#101820]/12 bg-[#F4F5F3] p-2 space-y-2">
                      <img
                        src={resolveMediaUrl(img.imageUrl) || img.imageUrl}
                        alt={img.altText}
                        referrerPolicy="no-referrer"
                        className="w-full aspect-[4/3] object-cover"
                      />
                      <div className="flex items-center justify-between gap-1 text-[11px]">
                        <button
                          type="button"
                          onClick={() => setFeaturedImage(p, img.id)}
                          className={`inline-flex items-center gap-1 px-1.5 py-1 cursor-pointer ${
                            img.isFeatured
                              ? 'bg-[#159CC4] text-white'
                              : 'bg-white border border-[#101820]/15 text-[#101820]/75'
                          }`}
                        >
                          {img.isFeatured ? <Check className="w-3 h-3" /> : <Star className="w-3 h-3" />}
                          <span>{img.isFeatured ? 'Featured' : 'Set Cover'}</span>
                        </button>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => moveImage(p, idx, -1)}
                            disabled={idx === 0}
                            aria-label="Move left"
                            className="p-1 bg-white border border-[#101820]/15 disabled:opacity-40 cursor-pointer"
                          >
                            <ArrowUp className="w-3 h-3 -rotate-90" />
                          </button>
                          <button
                            type="button"
                            onClick={() => moveImage(p, idx, 1)}
                            disabled={idx === (p.images?.length || 1) - 1}
                            aria-label="Move right"
                            className="p-1 bg-white border border-[#101820]/15 disabled:opacity-40 cursor-pointer"
                          >
                            <ArrowDown className="w-3 h-3 -rotate-90" />
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteImage(p.id, img.id)}
                            aria-label="Remove image"
                            className="p-1 bg-white border border-red-200 text-red-700 cursor-pointer"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
