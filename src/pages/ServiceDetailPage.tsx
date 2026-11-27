import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Check } from 'lucide-react';
import { useSiteData } from '../context/SiteDataContext';
import { usePageSeo } from '../components/Layout';
import { ArchitecturalMedia } from '../components/ArchitecturalMedia';
import { InquiryForm } from '../components/InquiryForm';

export function ServiceDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { data, loading } = useSiteData();
  const service = (data?.services || []).find((s) => s.slug === slug);

  usePageSeo(
    service ? `${service.title} | Design Procurement Ltd.` : 'Service | Design Procurement Ltd.',
    service?.shortDescription
  );

  if (loading) {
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
          <h1 className="font-display text-4xl sm:text-5xl font-semibold tracking-tight">
            {service.title}
          </h1>
          <p className="text-base sm:text-lg text-[#B9C1C7] max-w-2xl leading-relaxed">
            {service.shortDescription}
          </p>
        </div>
      </section>

      <section className="bg-[#F4F5F3] border-b border-[#101820]/10 py-16 lg:py-24">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-6">
            <ArchitecturalMedia
              src={service.imageUrl}
              alt={service.title}
              label={service.title}
              aspectClassName="aspect-[4/3]"
            />
          </div>
          <div className="lg:col-span-6 space-y-6">
            <h2 className="font-display text-2xl font-semibold text-[#101820]">
              Practice Scope & Execution
            </h2>
            <p className="text-base text-[#101820]/80 leading-relaxed">
              {service.fullDescription}
            </p>

            {service.capabilities.length > 0 && (
              <div className="pt-4 border-t border-[#101820]/10 space-y-3">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#101820]/60">
                  Core Deliverables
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
                  Client Benefits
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
