import { Link } from 'react-router-dom';
import { ArrowRight, Check } from 'lucide-react';
import { useSiteData } from '../context/SiteDataContext';
import { usePageSeo } from '../components/Layout';
import { ArchitecturalMedia } from '../components/ArchitecturalMedia';
import { InquiryForm } from '../components/InquiryForm';

export function ServicesPage() {
  const { data } = useSiteData();
  const services = data?.services || [];

  usePageSeo(
    'Services | Design Procurement Ltd.',
    'Explore Real Estate & Architectural Design, Construction, Design & Build, and Procurement services by Design Procurement Ltd.'
  );

  return (
    <div>
      {/* Header */}
      <section className="bg-[#101820] text-white py-20 lg:py-24 border-b border-white/10">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
          <p className="text-xs font-medium tracking-wider uppercase text-[#159CC4]">
            Our Services
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-semibold tracking-tight max-w-3xl">
            Integrated Architectural, Construction & Procurement Capabilities
          </h1>
          <p className="text-base sm:text-lg text-[#B9C1C7] max-w-2xl leading-relaxed">
            Whether engaged for a standalone discipline or full turnkey delivery, our practice
            aligns architectural quality, site precision, and supply reliability.
          </p>
        </div>
      </section>

      {/* Detailed Service Sections */}
      <section className="bg-[#F4F5F3] divide-y divide-[#101820]/10">
        {services.map((service, index) => (
          <div key={service.id} id={service.slug} className="py-20 lg:py-24">
            <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
                <div className={`lg:col-span-6 ${index % 2 === 1 ? 'lg:order-2' : ''}`}>
                  <ArchitecturalMedia
                    src={service.imageUrl}
                    alt={service.title}
                    label={service.title}
                    aspectClassName="aspect-[4/3]"
                  />
                </div>

                <div className={`lg:col-span-6 space-y-6 ${index % 2 === 1 ? 'lg:order-1' : ''}`}>
                  <div className="space-y-3">
                    <span className="font-mono-tabular text-xs text-[#159CC4]">
                      0{index + 1} · Core Service
                    </span>
                    <h2 className="font-display text-3xl font-semibold tracking-tight text-[#101820]">
                      {service.title}
                    </h2>
                    <p className="text-base text-[#101820]/80 leading-relaxed">
                      {service.fullDescription}
                    </p>
                  </div>

                  {service.capabilities.length > 0 && (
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

                  <div className="pt-4 flex flex-wrap items-center gap-4">
                    <Link
                      to={`/services/${service.slug}`}
                      className="inline-flex items-center gap-2 px-5 py-3 text-sm font-medium bg-[#101820] text-white hover:bg-[#159CC4] transition-colors"
                    >
                      <span>Service Overview</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                    <a
                      href="#service-inquiry"
                      className="inline-flex items-center px-5 py-3 text-sm font-medium border border-[#101820]/20 text-[#101820] hover:border-[#159CC4] hover:text-[#159CC4] transition-colors"
                    >
                      Inquire About {service.title}
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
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
                Share your architectural brief, construction scope, or renovation requirements. Our
                project leadership team will review your submission and coordinate a consultation.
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
