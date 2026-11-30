import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, Check } from 'lucide-react';
import { useSiteData } from '../context/SiteDataContext';
import { SERVICE_PROFILE_META } from '../data/defaultSiteData';
import { usePageSeo } from '../components/Layout';
import { ArchitecturalMedia } from '../components/ArchitecturalMedia';
import { InquiryForm } from '../components/InquiryForm';

const DELIVERY_PROCESS = [
  {
    step: '01',
    title: 'Consultation & Brief',
    description:
      'Reviewing spatial objectives, operational requirements, site conditions, and procurement scope.',
  },
  {
    step: '02',
    title: 'Concept Development',
    description:
      'Translating client aspirations into architectural direction, spatial planning, and preliminary technical solutions.',
  },
  {
    step: '03',
    title: 'Detailed Plans & Engineering',
    description:
      'Developing coordinated architectural drawings, specifications, and integrated project schedules.',
  },
  {
    step: '04',
    title: 'Material & Supplier Sourcing',
    description:
      'Vetting and coordinating international and regional suppliers for structural materials, finishes, and raw goods.',
  },
  {
    step: '05',
    title: 'Execution & Quality Control',
    description:
      'Applying modern construction techniques with active site supervision, cost governance, and quality assurance.',
  },
  {
    step: '06',
    title: 'Commissioning & Handover',
    description:
      'Final technical inspection and structured project delivery calibrated to client expectations.',
  },
];

export function ServicesPage() {
  const { data } = useSiteData();
  const services = data.services || [];
  const projects = data.projects || [];

  usePageSeo(
    'Services | Design Procurement Ltd.',
    'Explore Real Estate & Architectural Design, Construction, Design & Build, and Procurement services by Design Procurement Ltd.'
  );

  return (
    <div>
      {/* Header */}
      <section className="bg-[#101820] text-white py-20 lg:py-24 border-b border-white/10">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <p className="text-xs font-medium tracking-wider uppercase text-[#159CC4]">
            Our Services
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-semibold tracking-tight max-w-3xl">
            Integrated Architectural, Construction & Procurement Capabilities
          </h1>
          <p className="text-base sm:text-lg text-[#B9C1C7] max-w-2xl leading-relaxed">
            Operating across Lagos, London, and Dubai, Design Procurement Ltd. delivers four
            specialized divisions—either as focused standalone mandates or unified under a single
            turnkey engagement.
          </p>

          {/* 4-Division Quick Jump Strip */}
          {services.length > 0 && (
            <div className="pt-6 border-t border-white/15 grid grid-cols-2 lg:grid-cols-4 gap-4">
              {services.map((srv, idx) => (
                <a
                  key={srv.slug}
                  href={`#${srv.slug}`}
                  className="group border border-white/15 bg-white/[0.03] hover:border-[#159CC4] hover:bg-white/[0.06] p-4 transition-colors"
                >
                  <span className="font-mono-tabular text-xs text-[#159CC4] block">
                    0{idx + 1}
                  </span>
                  <span className="font-display text-base font-semibold text-white group-hover:text-[#159CC4] transition-colors mt-1 block">
                    {srv.title}
                  </span>
                </a>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Detailed Service Sections */}
      <section className="bg-[#F4F5F3] divide-y divide-[#101820]/10">
        {services.map((service, index) => {
          const meta = SERVICE_PROFILE_META[service.slug];
          const relatedProjects = (meta?.relatedProjectSlugs || [])
            .map((slug) => projects.find((p) => p.slug === slug))
            .filter((p): p is NonNullable<typeof p> => Boolean(p));

          return (
            <div key={service.id} id={service.slug} className="py-20 lg:py-24 scroll-mt-20">
              <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
                  <div className={`lg:col-span-5 space-y-6 ${index % 2 === 1 ? 'lg:order-2' : ''}`}>
                    <ArchitecturalMedia
                      src={service.imageUrl}
                      alt={service.title}
                      label={service.title}
                      aspectClassName="aspect-[4/3]"
                    />

                    {meta?.sectors && meta.sectors.length > 0 && (
                      <div className="bg-white border border-[#101820]/10 p-5 space-y-2">
                        <p className="text-xs font-semibold uppercase tracking-wider text-[#101820]/55">
                          Sectors & Environments
                        </p>
                        <p className="text-sm font-medium text-[#101820]">
                          {meta.sectors.join(' · ')}
                        </p>
                      </div>
                    )}

                    {relatedProjects.length > 0 && (
                      <div className="bg-white border border-[#101820]/10 p-5 space-y-3">
                        <p className="text-xs font-semibold uppercase tracking-wider text-[#101820]/55">
                          Related Portfolio Commissions
                        </p>
                        <div className="divide-y divide-[#101820]/10">
                          {relatedProjects.map((proj) => (
                            <Link
                              key={proj.slug}
                              to={`/projects/${proj.slug}`}
                              className="py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-3 text-sm group"
                            >
                              <span className="font-medium text-[#101820] group-hover:text-[#159CC4] transition-colors">
                                {proj.title}
                              </span>
                              <span className="inline-flex items-center gap-1 text-xs text-[#101820]/55 group-hover:text-[#159CC4]">
                                {proj.category}
                                <ArrowUpRight className="w-3.5 h-3.5" />
                              </span>
                            </Link>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className={`lg:col-span-7 space-y-7 ${index % 2 === 1 ? 'lg:order-1' : ''}`}>
                    <div className="space-y-3">
                      <span className="font-mono-tabular text-xs text-[#159CC4]">
                        0{index + 1} · Core Division
                      </span>
                      <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#101820]">
                        {service.title}
                      </h2>
                      {meta?.subtitle && (
                        <p className="text-sm font-medium text-[#159CC4]">{meta.subtitle}</p>
                      )}
                      <p className="text-base text-[#101820]/80 leading-relaxed pt-1">
                        {service.fullDescription}
                      </p>
                    </div>

                    {/* Rich Deliverables Grid */}
                    {meta?.deliverables && meta.deliverables.length > 0 ? (
                      <div className="space-y-4 pt-5 border-t border-[#101820]/10">
                        <h3 className="text-xs font-semibold uppercase tracking-wider text-[#101820]/60">
                          Scope & Deliverables
                        </h3>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          {meta.deliverables.map((item) => (
                            <div
                              key={item.title}
                              className="bg-white border border-[#101820]/10 p-4 sm:p-5 space-y-1.5"
                            >
                              <div className="flex items-start gap-2">
                                <Check className="w-4 h-4 text-[#159CC4] shrink-0 mt-0.5" />
                                <h4 className="font-display text-sm font-semibold text-[#101820]">
                                  {item.title}
                                </h4>
                              </div>
                              <p className="text-xs text-[#101820]/70 leading-relaxed pl-6">
                                {item.detail}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>
                    ) : (
                      service.capabilities.length > 0 && (
                        <div className="space-y-3 pt-4 border-t border-[#101820]/10">
                          <h3 className="text-xs font-semibold uppercase tracking-wider text-[#101820]/60">
                            Key Capabilities
                          </h3>
                          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                            {service.capabilities.map((cap) => (
                              <li key={cap} className="flex items-start gap-2 text-sm text-[#101820]/85">
                                <Check className="w-4 h-4 text-[#159CC4] shrink-0 mt-0.5" />
                                <span>{cap}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )
                    )}

                    {service.benefits.length > 0 && (
                      <div className="space-y-2.5 pt-4 border-t border-[#101820]/10">
                        <h3 className="text-xs font-semibold uppercase tracking-wider text-[#101820]/60">
                          Client Outcomes
                        </h3>
                        <ul className="space-y-2">
                          {service.benefits.map((benefit) => (
                            <li key={benefit} className="text-sm text-[#101820]/75 leading-relaxed">
                              · {benefit}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    <div className="pt-2 flex flex-wrap items-center gap-4">
                      <Link
                        to={`/services/${service.slug}`}
                        className="inline-flex items-center gap-2 px-5 py-3 text-sm font-medium bg-[#101820] text-white hover:bg-[#159CC4] transition-colors"
                      >
                        <span>Full {service.title} Details</span>
                        <ArrowRight className="w-4 h-4" />
                      </Link>
                      <a
                        href="#service-inquiry"
                        className="inline-flex items-center px-5 py-3 text-sm font-medium border border-[#101820]/20 bg-white text-[#101820] hover:border-[#159CC4] hover:text-[#159CC4] transition-colors"
                      >
                        Inquire About {service.title}
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </section>

      {/* Integrated Delivery Methodology */}
      <section className="bg-[#101820] text-white py-20 lg:py-24">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-3 max-w-2xl">
              <p className="text-xs font-medium tracking-wider uppercase text-[#159CC4]">
                Delivery Framework
              </p>
              <h2 className="font-display text-3xl font-semibold tracking-tight">
                How Our Four Divisions Work Together
              </h2>
            </div>
            <p className="text-sm text-[#B9C1C7] max-w-md leading-relaxed">
              Clients may engage Design Procurement Ltd. for any single discipline or integrate all
              six delivery stages under one contract.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-px bg-white/10 border border-white/10">
            {DELIVERY_PROCESS.map((stage) => (
              <div key={stage.step} className="bg-[#101820] p-7 space-y-3">
                <span className="font-mono-tabular text-xs text-[#159CC4] block">
                  Stage {stage.step}
                </span>
                <h3 className="font-display text-lg font-semibold text-white">{stage.title}</h3>
                <p className="text-sm text-[#B9C1C7] leading-relaxed">{stage.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Construction & Design Project Inquiry Section */}
      <section id="service-inquiry" className="bg-white border-t border-[#101820]/10">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
            <div className="lg:col-span-5 space-y-4">
              <p className="text-xs font-medium tracking-wider uppercase text-[#159CC4]">
                Start a Conversation
              </p>
              <h2 className="font-display text-3xl font-semibold tracking-tight text-[#101820]">
                Construction & Design Inquiry
              </h2>
              <p className="text-sm sm:text-base text-[#101820]/75 leading-relaxed">
                Share your architectural brief, construction scope, renovation plans, or material
                supply schedule. Our team responds directly from our Lagos, London, or Dubai offices.
              </p>
            </div>
            <div className="lg:col-span-7 bg-[#F4F5F3] border border-[#101820]/10 p-6 sm:p-8">
              <InquiryForm
                variant="construction_design"
                sourcePage="/services"
                submitLabel="Submit Construction & Design Inquiry"
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
