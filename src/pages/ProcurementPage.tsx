import { Check } from 'lucide-react';
import { useSiteData } from '../context/SiteDataContext';
import { BUNDLED_IMAGES, resolveMediaUrl } from '../lib/mediaAssets';
import { usePageSeo } from '../components/Layout';
import { ArchitecturalMedia } from '../components/ArchitecturalMedia';
import { InquiryForm } from '../components/InquiryForm';

const PROCUREMENT_CAPABILITIES = [
  {
    title: 'Material Sourcing',
    description:
      'Specification-driven identification and verification of structural, architectural, and finishing building materials.',
  },
  {
    title: 'Supply of Goods & Raw Materials',
    description:
      'Reliable direct supply of raw materials, bulk construction inputs, and specialized commercial equipment.',
  },
  {
    title: 'International Supplier Coordination',
    description:
      'Coordinating across vetted manufacturers and suppliers in Africa, Europe, the UK, and the Middle East.',
  },
  {
    title: 'End-to-End Procurement Management',
    description:
      'Managing vendor evaluation, technical compliance checks, order tracking, and synchronized site delivery.',
  },
  {
    title: 'Client-Specific Supply Solutions',
    description:
      'Bespoke procurement structures tailored to project budgets, phasing requirements, and architectural standards.',
  },
  {
    title: 'Quality Verification',
    description:
      'Ensuring every sourced item adheres strictly to engineering tolerances and design intent prior to dispatch.',
  },
];

export function ProcurementPage() {
  const { data } = useSiteData();
  const settings = data?.settings;

  usePageSeo(
    'Procurement Solutions | Design Procurement Ltd.',
    'End-to-end building material sourcing, supply of goods and raw materials, and international supplier coordination by Design Procurement Ltd.'
  );

  return (
    <div>
      {/* Header */}
      <section className="bg-[#101820] text-white py-20 lg:py-24 border-b border-white/10">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
          <p className="text-xs font-medium tracking-wider uppercase text-[#159CC4]">
            Procurement Division
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-semibold tracking-tight max-w-3xl">
            Seamless Material Sourcing & International Supply Coordination
          </h1>
          <p className="text-base sm:text-lg text-[#B9C1C7] max-w-2xl leading-relaxed">
            Procurement is not an afterthought—it is a core division of Design Procurement Ltd.,
            delivering specification-verified materials and raw inputs directly to project timelines.
          </p>
          <div className="pt-2">
            <a
              href="#procurement-consultation"
              className="inline-flex items-center px-6 py-3.5 text-sm font-medium bg-[#159CC4] text-white hover:bg-[#1183A6] transition-colors"
            >
              Request a Procurement Consultation
            </a>
          </div>
        </div>
      </section>

      {/* Overview Split */}
      <section className="bg-[#F4F5F3] border-b border-[#101820]/10 py-20 lg:py-24">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6">
            <ArchitecturalMedia
              src={
                resolveMediaUrl(settings?.procurementImageUrl) ||
                BUNDLED_IMAGES.serviceProcurement
              }
              alt="Architectural building materials and international freight coordination"
              aspectClassName="aspect-[4/3]"
            />
          </div>
          <div className="lg:col-span-6 space-y-6">
            <h2 className="font-display text-3xl font-semibold tracking-tight text-[#101820]">
              Built for Technical Accuracy and Supply Continuity
            </h2>
            <p className="text-base text-[#101820]/80 leading-relaxed">
              Complex developments stall when material specifications, supplier lead times, and
              site schedules are disconnected. Our procurement team bridges architectural design and
              global supply chains across Lagos, London, and Dubai.
            </p>
            <ul className="space-y-3 pt-2">
              {[
                'End-to-end procurement coordination from specification to site arrival',
                'Sourcing of structural, mechanical, architectural, and finishing materials',
                'Supply of industrial goods and raw materials tailored to client requirements',
                'International supplier qualification and transparent documentation',
              ].map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-sm text-[#101820]/85">
                  <Check className="w-4 h-4 text-[#159CC4] shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Capabilities Grid */}
      <section className="bg-white border-b border-[#101820]/10 py-20 lg:py-24">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="space-y-3 max-w-2xl">
            <p className="text-xs font-medium tracking-wider uppercase text-[#159CC4]">
              Procurement Capabilities
            </p>
            <h2 className="font-display text-3xl font-semibold text-[#101820]">
              Six Pillars of Our Supply Operations
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {PROCUREMENT_CAPABILITIES.map((cap, idx) => (
              <div
                key={cap.title}
                className="bg-[#F4F5F3] border border-[#101820]/10 p-6 sm:p-8 space-y-3"
              >
                <span className="font-mono-tabular text-xs text-[#159CC4]">0{idx + 1}</span>
                <h3 className="font-display text-xl font-semibold text-[#101820]">{cap.title}</h3>
                <p className="text-sm text-[#101820]/75 leading-relaxed">{cap.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Dedicated Procurement Inquiry Form */}
      <section id="procurement-consultation" className="bg-[#F4F5F3] py-20 lg:py-24">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-5 space-y-4">
            <p className="text-xs font-medium tracking-wider uppercase text-[#159CC4]">
              Procurement Consultation
            </p>
            <h2 className="font-display text-3xl font-semibold text-[#101820]">
              Request a Procurement Consultation
            </h2>
            <p className="text-sm sm:text-base text-[#101820]/75 leading-relaxed">
              Submit your material schedule, raw material requirements, or product specifications.
              Our procurement coordinators will evaluate sourcing options and respond promptly.
            </p>
          </div>
          <div className="lg:col-span-7 bg-white border border-[#101820]/10 p-6 sm:p-8">
            <InquiryForm
              variant="procurement"
              sourcePage="/procurement"
              submitLabel="Request a Procurement Consultation"
            />
          </div>
        </div>
      </section>
    </div>
  );
}
