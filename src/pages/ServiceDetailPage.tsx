import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import { useSiteData } from '../context/SiteDataContext';
import { SERVICE_PROFILE_META } from '../data/defaultSiteData';
import { usePageSeo } from '../components/Layout';
import { ArchitecturalMedia } from '../components/ArchitecturalMedia';
import { InquiryForm } from '../components/InquiryForm';

export function ServiceDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { data, loading } = useSiteData();
  const service = (data.services || []).find((s) => s.slug === slug);
  const projects = data.projects || [];

  usePageSeo(
    service ? `${service.title} | Design Procurement Ltd.` : 'Service | Design Procurement Ltd.',
    service?.shortDescription
  );

  if (loading && !service) {
    return (
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-24 text-sm text-[#101820]/60">
        Loading service details...
      </div>
    );
  }

  if (!service) {
    return (
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-24 space-y-6">
        <h1 className="font-display text-3xl font-semibold text-[#101820]">Service Not Found</h1>
        <p className="text-sm text-[#101820]/70">
          The requested service division could not be found.
        </p>
        <Link
          to="/services"
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#159CC4] hover:underline"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Return to Services</span>
        </Link>
      </div>
    );
  }

  const meta = SERVICE_PROFILE_META[service.slug];
  const relatedProjects = (meta?.relatedProjectSlugs || [])
    .map((pSlug) => projects.find((p) => p.slug === pSlug))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));
  const formVariant = service.slug === 'procurement' ? 'procurement' : 'construction_design';

  return (
    <div>
      <section className="bg-[#101820] text-white py-16 lg:py-24">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
          <Link
            to="/services"
            className="inline-flex items-center gap-2 text-xs font-medium text-[#B9C1C7] hover:text-white transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>All Services</span>
          </Link>
          {meta?.subtitle && (
            <p className="text-xs font-medium tracking-wider uppercase text-[#159CC4]">
              {meta.subtitle}
            </p>
          )}
          <h1 className="font-display text-4xl sm:text-5xl font-semibold tracking-tight">
            {service.title}
          </h1>
          <p className="text-base sm:text-lg text-[#B9C1C7] max-w-2xl leading-relaxed">
            {service.shortDescription}
          </p>
        </div>
      </section>

      <section className="bg-[#F4F5F3] border-b border-[#101820]/10 py-16 lg:py-24">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            <div className="lg:col-span-6 space-y-6">
              <ArchitecturalMedia
                src={service.imageUrl}
                alt={service.title}
                label={service.title}
                aspectClassName="aspect-[4/3]"
                loading="eager"
              />
              {meta?.sectors && meta.sectors.length > 0 && (
                <div className="bg-white border border-[#101820]/10 p-5 space-y-1.5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#101820]/55">
                    Sectors & Applications
                  </p>
                  <p className="text-sm font-medium text-[#101820]">{meta.sectors.join(' · ')}</p>
                </div>
              )}
            </div>

            <div className="lg:col-span-6 space-y-6">
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#101820]">
                Practice Scope & Execution
              </h2>
              <p className="text-base text-[#101820]/80 leading-relaxed">
                {service.fullDescription}
              </p>

              {service.capabilities.length > 0 && (
                <div className="pt-4 border-t border-[#101820]/10 space-y-3">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-[#101820]/60">
                    Core Capabilities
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
              )}

              {service.benefits.length > 0 && (
                <div className="pt-4 border-t border-[#101820]/10 space-y-2.5">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-[#101820]/60">
                    Client Outcomes
                  </h3>
                  <ul className="space-y-2">
                    {service.benefits.map((b) => (
                      <li key={b} className="text-sm text-[#101820]/75 leading-relaxed">
                        · {b}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>

          {/* Structured Deliverables Breakdown */}
          {meta?.deliverables && meta.deliverables.length > 0 && (
            <div className="pt-12 border-t border-[#101820]/10 space-y-6">
              <div className="space-y-2 max-w-2xl">
                <p className="text-xs font-medium tracking-wider uppercase text-[#159CC4]">
                  Detailed Scope
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#101820]">
                  {service.title} Deliverables Breakdown
                </h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {meta.deliverables.map((item, idx) => (
                  <div key={item.title} className="bg-white border border-[#101820]/10 p-6 space-y-2.5">
                    <span className="font-mono-tabular text-xs text-[#159CC4]">0{idx + 1}</span>
                    <h3 className="font-display text-lg font-semibold text-[#101820]">
                      {item.title}
                    </h3>
                    <p className="text-sm text-[#101820]/75 leading-relaxed">{item.detail}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Related Projects */}
          {relatedProjects.length > 0 && (
            <div className="pt-12 border-t border-[#101820]/10 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <h2 className="font-display text-2xl font-semibold text-[#101820]">
                  Representative Portfolio Commissions
                </h2>
                <Link
                  to="/projects"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#159CC4] hover:text-[#101820]"
                >
                  <span>View Full Portfolio</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {relatedProjects.map((rel) => (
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
                      imgClassName="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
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

      <section className="bg-white py-20">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-5 space-y-4">
            <p className="text-xs font-medium tracking-wider uppercase text-[#159CC4]">
              Project Consultation
            </p>
            <h2 className="font-display text-3xl font-semibold text-[#101820]">
              Discuss Your {service.title} Requirements
            </h2>
            <p className="text-sm text-[#101820]/75 leading-relaxed">
              Provide an outline of your brief and location. Our team responds directly from our
              Lagos, London, or Dubai offices.
            </p>
          </div>
          <div className="lg:col-span-7 bg-[#F4F5F3] border border-[#101820]/10 p-6 sm:p-8">
            <InquiryForm
              variant={formVariant}
              sourcePage={`/services/${service.slug}`}
              submitLabel={
                service.slug === 'procurement'
                  ? 'Request a Procurement Consultation'
                  : `Inquire About ${service.title}`
              }
            />
          </div>
        </div>
      </section>
    </div>
  );
}
