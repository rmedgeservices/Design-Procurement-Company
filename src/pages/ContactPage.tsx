import { useState } from 'react';
import { ExternalLink, Instagram, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { useSiteData } from '../context/SiteDataContext';
import { usePageSeo } from '../components/Layout';
import { InquiryForm, type InquiryVariant } from '../components/InquiryForm';

export function ContactPage() {
  const { data } = useSiteData();
  const settings = data?.settings;
  const [formTab, setFormTab] = useState<InquiryVariant>('general');
  const [selectedOfficeIndex, setSelectedOfficeIndex] = useState(0);

  usePageSeo(
    'Contact Us | Design Procurement Ltd.',
    'Contact Design Procurement Ltd. across our Lagos, London, and Dubai offices for architectural design, construction, and procurement inquiries.'
  );

  const offices = settings?.offices || [
    {
      city: 'Lagos',
      country: 'Nigeria',
      address: '1 A Alfred Rewane, Ikoyi, Lagos, Nigeria',
      phone: '+234 813 288 9168',
    },
    {
      city: 'London',
      country: 'United Kingdom',
      address: '20–22 Wenlock Road, London N1 7GU, United Kingdom',
      phone: '+44 7979 90602',
    },
    {
      city: 'Dubai',
      country: 'UAE',
      address: 'Parklane Tower 1214, Business Bay, Dubai, UAE',
      phone: '+971 50 712 7573',
    },
  ];

  const email = settings?.email || 'info@dpc.ng';
  const whatsappClean = (settings?.whatsappNumber || '+2348132889168').replace(/[^\d]/g, '');
  const activeOffice = offices[selectedOfficeIndex] || offices[0];
  const mapQuery = encodeURIComponent(activeOffice ? activeOffice.address : 'Ikoyi, Lagos, Nigeria');

  return (
    <div>
      <section className="bg-[#101820] text-white py-20 lg:py-24 border-b border-white/10">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
          <p className="text-xs font-medium tracking-wider uppercase text-[#159CC4]">
            Contact Us
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-semibold tracking-tight max-w-3xl">
            Start a Conversation With Our Consultancy
          </h1>
          <p className="text-base sm:text-lg text-[#B9C1C7] max-w-2xl leading-relaxed">
            Reach our teams in Nigeria, the United Kingdom, and the United Arab Emirates for project
            consultations, construction briefs, and procurement mandates.
          </p>
        </div>
      </section>

      <section className="bg-[#F4F5F3] py-16 lg:py-24">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
          {/* Offices & Direct Contact */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {offices.map((office, idx) => (
              <div
                key={office.city}
                className="bg-white border border-[#101820]/10 p-6 sm:p-8 flex flex-col justify-between space-y-6"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium uppercase tracking-wider text-[#159CC4]">
                      {office.country}
                    </span>
                    <MapPin className="w-4 h-4 text-[#159CC4]" />
                  </div>
                  <h2 className="font-display text-2xl font-semibold text-[#101820]">
                    {office.city} Office
                  </h2>
                  <p className="text-sm text-[#101820]/75 leading-relaxed">{office.address}</p>
                </div>

                <div className="pt-4 border-t border-[#101820]/10 space-y-3">
                  <a
                    href={`tel:${office.phone.replace(/[^+\d]/g, '')}`}
                    className="flex items-center gap-2 text-sm font-mono-tabular font-medium text-[#101820] hover:text-[#159CC4] transition-colors"
                  >
                    <Phone className="w-4 h-4 text-[#159CC4]" />
                    <span>{office.phone}</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => setSelectedOfficeIndex(idx)}
                    className="text-xs font-medium text-[#159CC4] hover:underline cursor-pointer"
                  >
                    View {office.city} location map
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Direct Email, WhatsApp & Social Strip */}
          <div className="bg-[#101820] text-white p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="space-y-1">
              <p className="text-xs uppercase tracking-wider text-[#159CC4]">Direct Channels</p>
              <p className="font-display text-xl font-semibold">
                Email, WhatsApp & Social Desk
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-4">
              <a
                href={`mailto:${email}`}
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-medium bg-white text-[#101820] hover:bg-[#159CC4] hover:text-white transition-colors"
              >
                <Mail className="w-4 h-4" />
                <span>{email}</span>
              </a>
              <a
                href={`https://wa.me/${whatsappClean}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-medium bg-[#159CC4] text-white hover:bg-[#1183A6] transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>WhatsApp Consultation</span>
              </a>
              <a
                href="http://instagram.com/designprocurement"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Design Procurement Ltd. on Instagram"
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-medium border border-white/25 text-white hover:border-[#159CC4] hover:text-[#159CC4] transition-colors"
              >
                <Instagram className="w-4 h-4" />
                <span>@designprocurement</span>
              </a>
            </div>
          </div>

          {/* Inquiry Forms + Interactive Office Map */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            <div className="lg:col-span-7 bg-white border border-[#101820]/10 p-6 sm:p-8 space-y-6">
              <div className="space-y-4 border-b border-[#101820]/10 pb-5">
                <h2 className="font-display text-2xl font-semibold text-[#101820]">
                  Project & Service Inquiry
                </h2>
                <div className="flex flex-wrap gap-2">
                  {[
                    { id: 'general' as const, label: 'General Inquiry' },
                    { id: 'construction_design' as const, label: 'Construction & Design' },
                    { id: 'procurement' as const, label: 'Procurement Inquiry' },
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setFormTab(tab.id)}
                      className={`px-4 py-2 text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
                        formTab === tab.id
                          ? 'bg-[#101820] text-white'
                          : 'bg-[#F4F5F3] text-[#101820]/75 hover:text-[#159CC4]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              <InquiryForm variant={formTab} sourcePage="/contact" />
            </div>

            <div className="lg:col-span-5 space-y-6">
              <div className="bg-white border border-[#101820]/10 p-6 space-y-4">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-xs uppercase tracking-wider text-[#159CC4]">
                      Office Locator
                    </p>
                    <h3 className="font-display text-xl font-semibold text-[#101820]">
                      {activeOffice?.city}, {activeOffice?.country}
                    </h3>
                  </div>
                  <a
                    href={`https://www.google.com/maps/search/?api=1&query=${mapQuery}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#159CC4] hover:underline"
                  >
                    <span>Open Maps</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>

                <div className="flex flex-wrap gap-2">
                  {offices.map((o, idx) => (
                    <button
                      key={o.city}
                      type="button"
                      onClick={() => setSelectedOfficeIndex(idx)}
                      className={`px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                        selectedOfficeIndex === idx
                          ? 'bg-[#159CC4] text-white'
                          : 'bg-[#F4F5F3] text-[#101820]/70 hover:text-[#101820]'
                      }`}
                    >
                      {o.city}
                    </button>
                  ))}
                </div>

                <div className="aspect-[4/3] w-full bg-[#E6E8E5] border border-[#101820]/10 overflow-hidden">
                  <iframe
                    title={`${activeOffice?.city} office map`}
                    src={`https://maps.google.com/maps?q=${mapQuery}&t=&z=14&ie=UTF8&iwloc=&output=embed`}
                    className="w-full h-full border-0"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                  />
                </div>
                <p className="text-xs text-[#101820]/70 leading-relaxed">
                  {activeOffice?.address}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
