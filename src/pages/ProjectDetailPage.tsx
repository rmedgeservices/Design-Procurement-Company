import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, ChevronLeft, ChevronRight, Maximize2, X } from 'lucide-react';
import type { ProjectItem } from '../types/site';
import { useSiteData } from '../context/SiteDataContext';
import { DEFAULT_SITE_DATA } from '../data/defaultSiteData';
import { resolveMediaUrl } from '../lib/mediaAssets';
import { usePageSeo } from '../components/Layout';
import { ArchitecturalMedia } from '../components/ArchitecturalMedia';
import { CtaSection } from '../components/CtaSection';

function findFallbackProject(slug: string | undefined, contextProjects: ProjectItem[]): ProjectItem | null {
  if (!slug) return null;
  const pool = contextProjects.length > 0 ? contextProjects : DEFAULT_SITE_DATA.projects;
  const match = pool.find((p) => p.slug === slug) || DEFAULT_SITE_DATA.projects.find((p) => p.slug === slug);
  if (!match) return null;
  return {
    ...match,
    featuredImageUrl:
      resolveMediaUrl(match.featuredImageUrl) ||
      DEFAULT_SITE_DATA.projects.find((p) => p.slug === match.slug)?.featuredImageUrl ||
      null,
    relatedProjects: pool.filter((p) => p.slug !== match.slug).slice(0, 3),
  };
}

export function ProjectDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { data } = useSiteData();
  const initialFallback = findFallbackProject(slug, data.projects);
  const [project, setProject] = useState<ProjectItem | null>(initialFallback);
  const [loading, setLoading] = useState(!initialFallback);
  const [notFound, setNotFound] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  useEffect(() => {
    let active = true;
    const fallback = findFallbackProject(slug, data.projects);
    if (fallback) {
      setProject(fallback);
      setLoading(false);
      setNotFound(false);
    } else {
      setLoading(true);
      setNotFound(false);
    }

    fetch(`/api/public/projects/${encodeURIComponent(slug || '')}`)
      .then((res) => {
        if (res.status === 404) {
          if (active && !fallback) setNotFound(true);
          return null;
        }
        if (!res.ok) throw new Error('Failed to load project');
        return res.json();
      })
      .then((remote: ProjectItem | null) => {
        if (!active || !remote) return;
        const defaultEntry = DEFAULT_SITE_DATA.projects.find((p) => p.slug === remote.slug);
        setProject({
          ...remote,
          featuredImageUrl:
            resolveMediaUrl(remote.featuredImageUrl) ||
            defaultEntry?.featuredImageUrl ||
            null,
          images: (remote.images || []).map((img) => ({
            ...img,
            imageUrl: resolveMediaUrl(img.imageUrl) || img.imageUrl,
          })),
          relatedProjects: (remote.relatedProjects && remote.relatedProjects.length > 0
            ? remote.relatedProjects
            : DEFAULT_SITE_DATA.projects.filter((p) => p.slug !== remote.slug).slice(0, 3)
          ).map((rel) => ({
            ...rel,
            featuredImageUrl:
              resolveMediaUrl(rel.featuredImageUrl) ||
              DEFAULT_SITE_DATA.projects.find((p) => p.slug === rel.slug)?.featuredImageUrl ||
              null,
          })),
        });
      })
      .catch(() => {
        if (active && !fallback) setNotFound(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [slug, data.projects]);

  usePageSeo(
    project ? `${project.title} | Design Procurement Ltd.` : 'Project Details | Design Procurement Ltd.',
    project?.summary
  );

  const galleryImages = (() => {
    if (!project) return [];
    const list = project.images ? [...project.images] : [];
    if (project.featuredImageUrl && !list.some((img) => img.imageUrl === project.featuredImageUrl)) {
      list.unshift({
        id: -1,
        projectId: project.id,
        imageUrl: project.featuredImageUrl,
        caption: project.title,
        altText: project.title,
        isFeatured: true,
        sortOrder: 0,
      });
    }
    return list;
  })();

  useEffect(() => {
    if (lightboxIndex === null) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIndex(null);
      if (e.key === 'ArrowRight' && galleryImages.length > 1) {
        setLightboxIndex((prev) => (prev === null ? null : (prev + 1) % galleryImages.length));
      }
      if (e.key === 'ArrowLeft' && galleryImages.length > 1) {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev - 1 + galleryImages.length) % galleryImages.length
        );
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [lightboxIndex, galleryImages.length]);

  if (loading) {
    return (
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-24 text-sm text-[#101820]/60">
        Loading project record...
      </div>
    );
  }

  if (notFound || !project) {
    return (
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-24 space-y-6">
        <h1 className="font-display text-3xl font-semibold text-[#101820]">Project Not Found</h1>
        <p className="text-sm text-[#101820]/70">
          This project entry is unavailable or currently unpublished.
        </p>
        <Link
          to="/projects"
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#159CC4] hover:underline"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Projects</span>
        </Link>
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <section className="bg-[#101820] text-white py-16 lg:py-24">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <Link
            to="/projects"
            className="inline-flex items-center gap-2 text-xs font-medium text-[#B9C1C7] hover:text-white transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Project Portfolio</span>
          </Link>

          <div className="flex flex-wrap items-center gap-3 text-xs text-[#B9C1C7]">
            <span className="text-[#159CC4] font-medium">{project.category}</span>
            <span aria-hidden="true">·</span>
            <span>{project.status}</span>
            {project.location && (
              <>
                <span aria-hidden="true">·</span>
                <span>{project.location}</span>
              </>
            )}
          </div>

          <h1 className="font-display text-4xl sm:text-5xl font-semibold tracking-tight max-w-3xl">
            {project.title}
          </h1>
          <p className="text-base sm:text-lg text-[#B9C1C7] max-w-2xl leading-relaxed">
            {project.summary}
          </p>
        </div>
      </section>

      {/* Main Media & Description */}
      <section className="bg-[#F4F5F3] py-16 lg:py-24 border-b border-[#101820]/10">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            <div className="lg:col-span-7">
              {galleryImages.length > 0 ? (
                <button
                  type="button"
                  onClick={() => setLightboxIndex(0)}
                  className="group relative block w-full text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#159CC4]"
                >
                  <ArchitecturalMedia
                    src={galleryImages[0].imageUrl}
                    alt={galleryImages[0].altText || project.title}
                    aspectClassName="aspect-[16/10]"
                    loading="eager"
                  />
                  <span className="absolute bottom-4 right-4 inline-flex items-center gap-1.5 bg-[#101820]/85 text-white text-xs px-3 py-1.5 opacity-90 group-hover:bg-[#159CC4] transition-colors">
                    <Maximize2 className="w-3.5 h-3.5" />
                    <span>Enlarge View</span>
                  </span>
                </button>
              ) : (
                <ArchitecturalMedia
                  src={null}
                  alt={project.title}
                  label={project.title}
                  sublabel="Upload verified project photography from the Admin Dashboard."
                  aspectClassName="aspect-[16/10]"
                />
              )}
            </div>

            <div className="lg:col-span-5 space-y-6">
              <div className="bg-white border border-[#101820]/10 p-6 sm:p-8 space-y-5">
                <h2 className="font-display text-xl font-semibold text-[#101820]">
                  Project Overview
                </h2>
                <p className="text-sm sm:text-base text-[#101820]/80 leading-relaxed whitespace-pre-line">
                  {project.description}
                </p>
                <dl className="pt-5 border-t border-[#101820]/10 space-y-3 text-sm">
                  <div className="flex justify-between gap-4">
                    <dt className="text-[#101820]/60">Category</dt>
                    <dd className="font-medium text-[#101820]">{project.category}</dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-[#101820]/60">Status</dt>
                    <dd className="font-medium text-[#101820]">{project.status}</dd>
                  </div>
                  {project.location && (
                    <div className="flex justify-between gap-4">
                      <dt className="text-[#101820]/60">Location</dt>
                      <dd className="font-medium text-[#101820]">{project.location}</dd>
                    </div>
                  )}
                </dl>
                <div className="pt-4">
                  <Link
                    to="/contact"
                    className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-medium bg-[#159CC4] text-white hover:bg-[#1183A6] transition-colors"
                  >
                    <span>Discuss a Similar Commission</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* Project Gallery */}
          {galleryImages.length > 1 && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-2xl font-semibold text-[#101820]">
                  Project Gallery
                </h2>
                <span className="text-xs font-mono-tabular text-[#101820]/60">
                  {galleryImages.length} photographs
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {galleryImages.map((img, idx) => (
                  <button
                    key={img.id}
                    type="button"
                    onClick={() => setLightboxIndex(idx)}
                    className="group relative text-left bg-white border border-[#101820]/10 overflow-hidden cursor-pointer hover:border-[#159CC4] transition-colors"
                  >
                    <ArchitecturalMedia
                      src={img.imageUrl}
                      alt={img.altText || `${project.title} photograph ${idx + 1}`}
                      aspectClassName="aspect-[4/3]"
                      imgClassName="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                    {img.caption && (
                      <div className="p-3 text-xs text-[#101820]/75 border-t border-[#101820]/8">
                        {img.caption}
                      </div>
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Related Projects */}
          {project.relatedProjects && project.relatedProjects.length > 0 && (
            <div className="pt-12 border-t border-[#101820]/10 space-y-8">
              <h2 className="font-display text-2xl font-semibold text-[#101820]">
                Related Projects
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {project.relatedProjects.map((rel) => (
                  <Link
                    key={rel.id}
                    to={`/projects/${rel.slug}`}
                    className="group bg-white border border-[#101820]/10 hover:border-[#159CC4] transition-colors"
                  >
                    <ArchitecturalMedia
                      src={rel.featuredImageUrl}
                      alt={rel.title}
                      label={rel.title}
                      sublabel={rel.category}
                      aspectClassName="aspect-[4/3]"
                    />
                    <div className="p-5 space-y-1.5">
                      <p className="text-xs text-[#101820]/60">{rel.category}</p>
                      <h3 className="font-display text-lg font-semibold text-[#101820] group-hover:text-[#159CC4] transition-colors">
                        {rel.title}
                      </h3>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Lightbox Modal */}
      {lightboxIndex !== null && galleryImages[lightboxIndex] && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Project photograph viewer"
          className="fixed inset-0 z-50 bg-[#101820]/95 flex flex-col justify-between p-4 sm:p-8"
        >
          <div className="flex items-center justify-between text-white">
            <div className="text-sm">
              <span className="font-display font-semibold">{project.title}</span>
              <span className="mx-2 text-white/40">·</span>
              <span className="font-mono-tabular text-xs text-[#B9C1C7]">
                {lightboxIndex + 1} / {galleryImages.length}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setLightboxIndex(null)}
              aria-label="Close lightbox"
              className="w-10 h-10 inline-flex items-center justify-center border border-white/25 text-white hover:border-[#159CC4] hover:text-[#159CC4] transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="relative flex-1 flex items-center justify-center my-4 min-h-0">
            {galleryImages.length > 1 && (
              <button
                type="button"
                onClick={() =>
                  setLightboxIndex(
                    (lightboxIndex - 1 + galleryImages.length) % galleryImages.length
                  )
                }
                aria-label="Previous photograph"
                className="absolute left-2 sm:left-4 z-10 w-11 h-11 bg-[#101820]/80 border border-white/25 text-white flex items-center justify-center hover:border-[#159CC4] cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
            )}

            <img
              src={resolveMediaUrl(galleryImages[lightboxIndex].imageUrl) || galleryImages[lightboxIndex].imageUrl}
              alt={galleryImages[lightboxIndex].altText || project.title}
              referrerPolicy="no-referrer"
              className="max-h-full max-w-full object-contain"
            />

            {galleryImages.length > 1 && (
              <button
                type="button"
                onClick={() => setLightboxIndex((lightboxIndex + 1) % galleryImages.length)}
                aria-label="Next photograph"
                className="absolute right-2 sm:right-4 z-10 w-11 h-11 bg-[#101820]/80 border border-white/25 text-white flex items-center justify-center hover:border-[#159CC4] cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            )}
          </div>

          <div className="text-center text-xs text-[#B9C1C7]">
            {galleryImages[lightboxIndex].caption || galleryImages[lightboxIndex].altText}
          </div>
        </div>
      )}

      <CtaSection />
    </div>
  );
}
