import { MapPin } from 'lucide-react';
import { useSiteData } from '../context/SiteDataContext';
import { BUNDLED_IMAGES, resolveMediaUrl } from '../lib/mediaAssets';
import { usePageSeo } from '../components/Layout';
import { ArchitecturalMedia } from '../components/ArchitecturalMedia';
import { CtaSection } from '../components/CtaSection';

export function AboutPage() {
  const { data } = useSiteData();
  const settings = data?.settings;

  usePageSeo(
    'About Us | Design Procurement Ltd.',
    'Learn about Design Procurement Ltd. (RC 1654382), our vision, mission, core values, and international offices in Lagos, London, and Dubai.'
  );

  const offices = settings?.offices || [];
  const coreValues = settings?.coreValues || [];

  return (
    <div>
      {/* Page Header */}
      <section className="bg-[#101820] text-white py-20 lg:py-24 border-b border-white/10">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
          <p className="text-xs font-medium tracking-wider uppercase text-[#159CC4]">
            About Design Procurement Ltd.
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-semibold tracking-tight max-w-3xl">
            Architectural Precision Meets Integrated Delivery
          </h1>
          <p className="text-base sm:text-lg text-[#B9C1C7] max-w-2xl leading-relaxed">
            Registered corporate consultancy ({settings?.registrationNumber || 'RC 1654382'})
            uniting architectural design, construction, design-and-build, and international
            procurement.
          </p>
        </div>
      </section>

      {/* Company Background & Philosophy */}
      <section className="bg-[#F4F5F3] border-b border-[#101820]/10">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch">
            <div className="lg:col-span-6 space-y-6">
              <h2 className="font-display text-3xl font-semibold tracking-tight text-[#101820]">
                Company Background & Philosophy
              </h2>
              <p className="text-base text-[#101820]/80 leading-relaxed">
                {settings?.introBody ||
                  'Design Procurement Ltd. is an architectural design, construction, design-and-build, and procurement consultancy operating across Lagos, London, and Dubai.'}
              </p>
              <p className="text-base text-[#101820]/75 leading-relaxed">
                By coordinating early-stage architectural concepts directly alongside construction
                execution and international supplier sourcing, we eliminate the fragmentation that
                commonly compromises quality, timelines, and budgets in the built environment.
              </p>
              <div className="pt-4 border-t border-[#101820]/12 grid grid-cols-2 gap-6 text-sm">
                <div>
                  <span className="text-xs text-[#101820]/60 block">Registration</span>
                  <span className="font-mono-tabular font-semibold text-[#101820]">
                    {settings?.registrationNumber || 'RC 1654382'}
                  </span>
                </div>
                <div>
                  <span className="text-xs text-[#101820]/60 block">Operating Hubs</span>
                  <span className="font-semibold text-[#101820]">Lagos · London · Dubai</span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6">
              <ArchitecturalMedia
                src={resolveMediaUrl(settings?.aboutImageUrl) || BUNDLED_IMAGES.serviceRealEstate}
                alt="Architectural studio blueprints and material specifications"
                aspectClassName="aspect-[4/3] lg:h-full"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Vision & Mission */}
      <section className="bg-white border-b border-[#101820]/10">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-24">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="bg-[#F4F5F3] border border-[#101820]/10 p-8 sm:p-10 space-y-4">
              <p className="text-xs font-medium tracking-wider uppercase text-[#159CC4]">
                Our Vision
              </p>
              <h2 className="font-display text-2xl font-semibold text-[#101820]">
                Transforming Human Experience in the Built Environment
              </h2>
              <p className="text-base text-[#101820]/80 leading-relaxed">
                {settings?.vision ||
                  'To revolutionize the perception of design and transform the human experience within the built environment through eco-friendly designs and creativity.'}
              </p>
            </div>

            <div className="bg-[#101820] text-white p-8 sm:p-10 space-y-4">
              <p className="text-xs font-medium tracking-wider uppercase text-[#159CC4]">
                Our Mission
              </p>
              <h2 className="font-display text-2xl font-semibold text-white">
                Pioneering Sustainable Architectural & Construction Solutions
              </h2>
              <p className="text-base text-[#B9C1C7] leading-relaxed">
                {settings?.mission ||
                  'To pioneer innovative architectural solutions that integrate cutting-edge design, advanced construction techniques and sustainable practices while collaborating closely with clients to realize their aspirations.'}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Core Values */}
      <section className="bg-[#F4F5F3] border-b border-[#101820]/10">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="space-y-3 mb-12">
            <p className="text-xs font-medium tracking-wider uppercase text-[#159CC4]">
              Core Values
            </p>
            <h2 className="font-display text-3xl font-semibold text-[#101820]">
              Standards That Define Our Work
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
            {coreValues.map((val, idx) => (
              <div key={val.title} className="bg-white border border-[#101820]/10 p-6 space-y-3">
                <span className="font-mono-tabular text-xs text-[#159CC4]">0{idx + 1}</span>
                <h3 className="font-display text-lg font-semibold text-[#101820]">{val.title}</h3>
                <p className="text-sm text-[#101820]/70 leading-relaxed">{val.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* International Presence */}
      <section className="bg-white">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-24">
          <div className="space-y-8">
            <div className="space-y-2">
              <p className="text-xs font-medium tracking-wider uppercase text-[#159CC4]">
                International Presence
              </p>
              <h2 className="font-display text-3xl font-semibold text-[#101820]">
                Three Strategic Operating Locations
              </h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {offices.map((office) => (
                <div key={office.city} className="border border-[#101820]/10 p-6 space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-xl font-semibold text-[#101820]">
                      {office.city}
                    </h3>
                    <MapPin className="w-4 h-4 text-[#159CC4]" />
                  </div>
                  <p className="text-xs text-[#101820]/60">{office.country}</p>
                  <p className="text-sm text-[#101820]/80 leading-relaxed">{office.address}</p>
                  <a
                    href={`tel:${office.phone.replace(/[^+\d]/g, '')}`}
                    className="inline-block text-sm font-mono-tabular text-[#159CC4] hover:underline"
                  >
                    {office.phone}
                  </a>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <CtaSection />
    </div>
  );
}
