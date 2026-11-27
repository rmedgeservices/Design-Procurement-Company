import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useSiteData } from '../context/SiteDataContext';
import { usePageSeo } from '../components/Layout';
import { ArchitecturalMedia } from '../components/ArchitecturalMedia';
import { CtaSection } from '../components/CtaSection';

const BASE_CATEGORIES = [
  'All',
  'Architectural Design',
  'Residential',
  'Commercial',
  'Industrial',
  'Renovation',
  'Construction',
];

export function ProjectsPage() {
  const { data, loading } = useSiteData();
  const [selectedCategory, setSelectedCategory] = useState('All');

  usePageSeo(
    'Projects | Design Procurement Ltd.',
    'Explore the Design Procurement Ltd. project portfolio across architectural design, commercial, residential, renovation, and industrial commissions.'
  );

  const projects = data?.projects || [];

  const categories = useMemo(() => {
    const dynamic = Array.from(new Set(projects.map((p) => p.category)));
    const ordered = BASE_CATEGORIES.filter((c) => c === 'All' || dynamic.includes(c));
    for (const cat of dynamic) {
      if (!ordered.includes(cat)) ordered.push(cat);
    }
    return ordered;
  }, [projects]);

  const filtered = useMemo(() => {
    if (selectedCategory === 'All') return projects;
    return projects.filter((p) => p.category === selectedCategory);
  }, [projects, selectedCategory]);

  return (
    <div>
      <section className="bg-[#101820] text-white py-20 lg:py-24 border-b border-white/10">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
          <p className="text-xs font-medium tracking-wider uppercase text-[#159CC4]">
            Project Portfolio
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-semibold tracking-tight max-w-3xl">
            Selected Works & Commissions
          </h1>
          <p className="text-base sm:text-lg text-[#B9C1C7] max-w-2xl leading-relaxed">
            A curated portfolio of architectural design, residential, commercial, renovation, and
            industrial engagements delivered by Design Procurement Ltd.
          </p>
        </div>
      </section>

      <section className="bg-[#F4F5F3] py-16 lg:py-24">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          {/* Interactive Category Filter Tabs */}
          <div className="flex flex-wrap items-center gap-2 border-b border-[#101820]/10 pb-6">
            {categories.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-4 py-2 text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#101820] text-white'
                      : 'bg-white text-[#101820]/75 border border-[#101820]/12 hover:border-[#159CC4] hover:text-[#159CC4]'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          {loading ? (
            <div className="py-16 text-sm text-[#101820]/60">Loading portfolio projects...</div>
          ) : filtered.length === 0 ? (
            <div className="bg-white border border-[#101820]/10 p-12 text-center space-y-3">
              <p className="font-display text-lg font-semibold text-[#101820]">
                No projects in this category yet
              </p>
              <button
                type="button"
                onClick={() => setSelectedCategory('All')}
                className="text-sm font-medium text-[#159CC4] hover:underline"
              >
                Show all projects
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filtered.map((project) => (
                <Link
                  key={project.id}
                  to={`/projects/${project.slug}`}
                  className="group bg-white border border-[#101820]/10 flex flex-col justify-between hover:border-[#159CC4] transition-colors"
                >
                  <div className="overflow-hidden">
                    <ArchitecturalMedia
                      src={project.featuredImageUrl}
                      alt={project.title}
                      label={project.title}
                      sublabel={`${project.category} · ${project.status}`}
                      aspectClassName="aspect-[4/3]"
                      imgClassName="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="p-6 space-y-3 flex-1 flex flex-col justify-between">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-xs text-[#101820]/60">
                        <span>{project.category}</span>
                        <span aria-hidden="true">·</span>
                        <span>{project.status}</span>
                        {project.location && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>{project.location}</span>
                          </>
                        )}
                      </div>
                      <h2 className="font-display text-xl font-semibold text-[#101820] group-hover:text-[#159CC4] transition-colors">
                        {project.title}
                      </h2>
                      <p className="text-sm text-[#101820]/70 line-clamp-2 leading-relaxed">
                        {project.summary}
                      </p>
                    </div>
                    <div className="pt-4 border-t border-[#101820]/8 flex items-center justify-between text-xs font-semibold text-[#159CC4]">
                      <span>View Project Details</span>
                      <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      <CtaSection />
    </div>
  );
}
