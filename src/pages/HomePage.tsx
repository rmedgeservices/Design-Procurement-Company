import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { useSiteData } from '../context/SiteDataContext';
import { SERVICE_PROFILE_META } from '../data/defaultSiteData';
import { BUNDLED_IMAGES, resolveMediaUrl } from '../lib/mediaAssets';
import { usePageSeo } from '../components/Layout';
import { ArchitecturalMedia } from '../components/ArchitecturalMedia';
import { PartnerLogoMark } from '../components/PartnerLogoMark';
import { CtaSection } from '../components/CtaSection';

const PROCESS_STAGES = [
  {
    step: '01',
    title: 'Consultation',
    description:
      'Aligning on project objectives, spatial requirements, operational constraints, and commercial parameters.',
  },
  {
    step: '02',
    title: 'Concept Development',
    description:
      'Establishing architectural direction, preliminary massing, and client-centred spatial strategies.',
  },
  {
    step: '03',
    title: 'Design and Planning',
    description:
      'Producing detailed architectural plans, coordinated engineering packages, and execution schedules.',
  },
  {
    step: '04',
    title: 'Procurement and Sourcing',
    description:
      'Sourcing specification-grade building materials, raw materials, and goods through vetted international suppliers.',
  },
  {
    step: '05',
    title: 'Construction and Execution',
    description:
      'Managing site works, modern construction methodologies, quality control, and timeline supervision.',
  },
  {
    step: '06',
    title: 'Project Delivery',
    description:
      'Final inspections, commissioning, and structured handover calibrated to client expectations.',
  },
];

export function HomePage() {
  const { data } = useSiteData();
  const settings = data?.settings;
  const services = data?.services || [];
  const projects = data?.projects || [];
  const clients = data?.clientsPartners || [];

  usePageSeo(
    settings?.seoTitle || 'Design Procurement Ltd. | Building Excellence, Designing the Future',
    settings?.seoDescription ||
      'Design Procurement Ltd. (RC 1654382) delivers architectural design, construction, design-and-build, and procurement solutions across Lagos, London, and Dubai.'
  );

  const featuredProjects = projects.filter((p) => p.isFeatured).slice(0, 6);
  const displayedProjects = featuredProjects.length > 0 ? featuredProjects : projects.slice(0, 6);

  const coreValues = settings?.coreValues?.length
    ? settings.coreValues
    : [
        {
          title: 'Innovative Thinking',
          description:
            'Pioneering progressive architectural and engineering concepts tailored to contemporary built environments.',
        },
        {
          title: 'Creative Design',
          description:
            'Crafting purposeful spaces that elevate human experience and spatial functionality.',
        },
        {
          title: 'Professional Excellence',
          description:
            'Maintaining rigorous technical precision, quality control, and budget discipline across every phase.',
        },
        {
          title: 'Client Collaboration',
          description:
            'Working alongside clients from initial consultation through construction and material delivery.',
        },
        {
          title: 'Sustainable Practices',
          description:
            'Integrating eco-friendly architectural thinking and responsible material sourcing for long-term resilience.',
        },
      ];

  return (
    <div>
      {/* Section 2: Architectural Hero */}
      <section className="relative bg-[#101820] text-white overflow-hidden">
        <div className="absolute inset-0">
          <img
            src={resolveMediaUrl(settings?.heroImageUrl) || BUNDLED_IMAGES.heroArchitecture}
            alt="Contemporary commercial architecture designed and engineered to international consultancy standards"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover opacity-55"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#101820] via-[#101820]/65 to-[#101820]/45" />
        </div>

        <div className="relative z-10 max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-24 sm:py-32 lg:py-40">
          <div className="max-w-3xl space-y-6">
            <p className="text-xs sm:text-sm font-medium tracking-wider uppercase text-[#159CC4]">
              Design Procurement Ltd. · Lagos · London · Dubai
            </p>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-[58px] font-semibold tracking-tight leading-[1.08] text-white">
              {settings?.heroHeading || 'Building Excellence. Designing the Future.'}
            </h1>
            <p className="text-base sm:text-lg text-[#E2E6E9] leading-relaxed max-w-2xl">
              {settings?.heroSubheading ||
                'From innovative architectural concepts to construction execution and seamless procurement solutions, we create spaces and deliver solutions that inspire progress.'}
            </p>
            <div className="pt-2 flex flex-wrap items-center gap-4">
              <Link
                to="/projects"
                className="inline-flex items-center gap-2 px-6 py-3.5 text-sm font-medium bg-[#159CC4] text-white hover:bg-[#1183A6] transition-colors"
              >
                <span>Explore Our Projects</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/contact"
                className="inline-flex items-center px-6 py-3.5 text-sm font-medium border border-white/30 text-white hover:border-white hover:bg-white/10 transition-colors"
              >
                Discuss a Project
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Section 3: Company Introduction (Asymmetric Split) */}
      <section className="bg-[#F4F5F3] border-b border-[#101820]/10">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-28">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-between space-y-8">
              <div className="space-y-5">
                <p className="text-xs font-medium tracking-wider uppercase text-[#159CC4]">
                  The Consultancy
                </p>
                <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#101820]">
                  {settings?.introHeading || 'More Than Construction. We Create Possibilities.'}
                </h2>
                <p className="text-base text-[#101820]/75 leading-relaxed">
                  {settings?.introBody ||
                    'Design Procurement Ltd. is an architectural design, construction, design-and-build, and procurement consultancy. Operating across Lagos, London, and Dubai, we unite concept development, technical planning, disciplined site execution, and international material sourcing into a single cohesive delivery model.'}
                </p>
              </div>

              <div className="pt-6 border-t border-[#101820]/12 flex flex-wrap items-center justify-between gap-4">
                <div className="text-xs text-[#101820]/65 font-mono-tabular">
                  {settings?.registrationNumber || 'RC 1654382'} · Real Estate · Construction ·
                  Design & Build · Procurement
                </div>
                <Link
                  to="/about"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#159CC4] hover:text-[#101820] transition-colors"
                >
                  <span>About Our Practice</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6">
              <ArchitecturalMedia
                src={resolveMediaUrl(settings?.introImageUrl) || BUNDLED_IMAGES.serviceDesignBuild}
                alt="Contemporary executive atrium interior showcasing spatial planning and architectural finishes"
                aspectClassName="aspect-[4/3] lg:h-full lg:min-h-[380px]"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Section 4: Our Expertise (Asymmetric Bento Layout) */}
      <section className="bg-white border-b border-[#101820]/10">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-28">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
            <div className="space-y-3 max-w-2xl">
              <p className="text-xs font-medium tracking-wider uppercase text-[#159CC4]">
                Our Expertise
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#101820]">
                Four Integrated Disciplines Under One Roof
              </h2>
            </div>
            <Link
              to="/services"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#101820] hover:text-[#159CC4] transition-colors whitespace-nowrap"
            >
              <span>Explore All Services</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {services.map((service, index) => {
              const isWide = index === 0 || index === 3;
              const meta = SERVICE_PROFILE_META[service.slug];
              return (
                <article
                  key={service.id}
                  className={`group bg-[#F4F5F3] border border-[#101820]/10 flex flex-col justify-between overflow-hidden transition-colors hover:border-[#159CC4]/60 ${
                    isWide ? 'lg:col-span-7' : 'lg:col-span-5'
                  }`}
                >
                  <div className="overflow-hidden">
                    <ArchitecturalMedia
                      src={service.imageUrl}
                      alt={service.title}
                      label={service.title}
                      aspectClassName={isWide ? 'aspect-[16/9]' : 'aspect-[4/3]'}
                      imgClassName="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                    />
                  </div>
                  <div className="p-6 sm:p-8 flex-1 flex flex-col justify-between space-y-5">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between text-xs text-[#101820]/55 font-mono-tabular">
                        <span>0{index + 1}</span>
                        <span>{meta?.subtitle ? 'Core Division' : 'Core Service'}</span>
                      </div>
                      <h3 className="font-display text-2xl font-semibold text-[#101820]">
                        {service.title}
                      </h3>
                      <p className="text-sm sm:text-base text-[#101820]/75 leading-relaxed">
                        {service.shortDescription}
                      </p>
                      {service.capabilities.length > 0 && (
                        <p className="text-xs text-[#101820]/65 leading-relaxed pt-1">
                          {service.capabilities.join(' · ')}
                        </p>
                      )}
                    </div>
                    <div className="pt-4 border-t border-[#101820]/10">
                      <Link
                        to={`/services/${service.slug}`}
                        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#159CC4] hover:text-[#101820] transition-colors"
                      >
                        <span>Explore {service.title} Scope</span>
                        <ArrowUpRight className="w-4 h-4" />
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Section 5: Featured Projects */}
      <section className="bg-[#F4F5F3] border-b border-[#101820]/10">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-28">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
            <div className="space-y-3 max-w-2xl">
              <p className="text-xs font-medium tracking-wider uppercase text-[#159CC4]">
                Selected Portfolio
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#101820]">
                Featured Projects
              </h2>
              <p className="text-sm sm:text-base text-[#101820]/70">
                Architectural design, commercial, residential, renovation, and industrial commissions
                from the Design Procurement Ltd. portfolio.
              </p>
            </div>
            <Link
              to="/projects"
              className="inline-flex items-center gap-2 px-5 py-3 text-sm font-medium bg-[#101820] text-white hover:bg-[#159CC4] transition-colors whitespace-nowrap self-start md:self-auto"
            >
              <span>View All Projects</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {displayedProjects.map((project) => (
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
                      {project.location && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>{project.location}</span>
                        </>
                      )}
                    </div>
                    <h3 className="font-display text-xl font-semibold text-[#101820] group-hover:text-[#159CC4] transition-colors">
                      {project.title}
                    </h3>
                    <p className="text-sm text-[#101820]/70 line-clamp-2 leading-relaxed">
                      {project.summary}
                    </p>
                  </div>
                  <div className="pt-4 border-t border-[#101820]/8 flex items-center justify-between text-xs font-semibold text-[#159CC4]">
                    <span>View Project</span>
                    <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Section 6: Why Choose Us (Core Values) */}
      <section className="bg-white border-b border-[#101820]/10">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-28">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
            <div className="lg:col-span-4 space-y-4">
              <p className="text-xs font-medium tracking-wider uppercase text-[#159CC4]">
                Why Design Procurement
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#101820]">
                Principles That Guide Every Commission
              </h2>
              <p className="text-sm sm:text-base text-[#101820]/70 leading-relaxed">
                Every architectural plan, construction site, and procurement mandate is governed by
                five foundational commitments.
              </p>
            </div>

            <div className="lg:col-span-8 divide-y divide-[#101820]/10 border-t border-b border-[#101820]/10">
              {coreValues.map((val, idx) => (
                <div
                  key={val.title}
                  className="py-6 grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-6 items-baseline"
                >
                  <div className="sm:col-span-1 font-mono-tabular text-xs text-[#159CC4] font-medium">
                    0{idx + 1}
                  </div>
                  <h3 className="sm:col-span-4 font-display text-lg font-semibold text-[#101820]">
                    {val.title}
                  </h3>
                  <p className="sm:col-span-7 text-sm text-[#101820]/75 leading-relaxed">
                    {val.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Section 7: Our Process */}
      <section className="bg-[#101820] text-white">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-28">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-14">
            <div className="space-y-3 max-w-2xl">
              <p className="text-xs font-medium tracking-wider uppercase text-[#159CC4]">
                Our Process
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-white">
                Structured Delivery From Brief to Handover
              </h2>
            </div>
            <p className="text-sm text-[#B9C1C7] max-w-md">
              Exact delivery stages depend on the agreed project scope—whether architectural design,
              full design-and-build, construction, or standalone procurement.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-px bg-white/10 border border-white/10">
            {PROCESS_STAGES.map((stage) => (
              <div key={stage.step} className="bg-[#101820] p-7 sm:p-8 space-y-4">
                <span className="font-mono-tabular text-xs text-[#159CC4] block">
                  Stage {stage.step}
                </span>
                <h3 className="font-display text-xl font-semibold text-white">{stage.title}</h3>
                <p className="text-sm text-[#B9C1C7] leading-relaxed">{stage.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section 8: Clients & Partners */}
      <section className="bg-white">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-24">
          <div className="space-y-3 max-w-2xl mb-12">
            <p className="text-xs font-medium tracking-wider uppercase text-[#159CC4]">
              Clients & Partners
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#101820]">
              Organizations We Work With
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {clients.map((partner) => (
              <PartnerLogoMark key={partner.id} partner={partner} />
            ))}
          </div>
        </div>
      </section>

      {/* Section 10: Call to Action */}
      <CtaSection />
    </div>
  );
}
