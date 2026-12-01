import React, { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Instagram, Menu, X } from 'lucide-react';
import { OfficialLogo } from './BrandMark';
import { useSiteData } from '../context/SiteDataContext';

const NAV_ITEMS = [
  { label: 'Home', to: '/' },
  { label: 'About', to: '/about' },
  { label: 'Services', to: '/services' },
  { label: 'Projects', to: '/projects' },
  { label: 'Procurement', to: '/procurement' },
  { label: 'Contact', to: '/contact' },
];

export function usePageSeo(title: string, description?: string) {
  useEffect(() => {
    document.title = title;
    if (description) {
      const metaDesc = document.querySelector('meta[name="description"]');
      if (metaDesc) metaDesc.setAttribute('content', description);
      const ogTitle = document.querySelector('meta[property="og:title"]');
      if (ogTitle) ogTitle.setAttribute('content', title);
      const ogDesc = document.querySelector('meta[property="og:description"]');
      if (ogDesc) ogDesc.setAttribute('content', description);
    }
    let canonical = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    canonical.href = window.location.origin + window.location.pathname;
  }, [title, description]);
}

export function Layout({ children }: { children: React.ReactNode }) {
  const { data } = useSiteData();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  const settings = data?.settings;

  useEffect(() => {
    setMobileMenuOpen(false);
    window.scrollTo(0, 0);
  }, [location.pathname]);

  const companyName = settings?.companyName || 'Design Procurement Ltd.';
  const footerDesc =
    settings?.footerDescription ||
    'An innovative architectural design, construction, design-and-build, and procurement company delivering high-quality building solutions and seamless procurement services.';
  const email = settings?.email || 'info@dpc.ng';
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
  const regNo = settings?.registrationNumber || 'RC 1654382';
  const servicesList = data?.services || [];

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F5F3] text-[#101820]">
      {/* Sticky 3-Zone Top Navigation Bar */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#101820]/10">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 h-16 lg:h-[72px] flex items-center justify-between gap-8">
          {/* Zone 1: Official Brand Wordmark Logo */}
          <Link
            to="/"
            aria-label="Design Procurement Ltd. Home"
            className="flex items-center whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#159CC4]"
          >
            <OfficialLogo size="header" />
          </Link>

          {/* Zone 2: Clean single-line text navigation links */}
          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-6 xl:gap-7 text-sm font-medium text-[#101820]/75"
          >
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `relative py-1 whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#159CC4] ${
                    isActive
                      ? 'text-[#101820] after:absolute after:left-0 after:right-0 after:-bottom-0.5 after:h-[2px] after:bg-[#159CC4]'
                      : 'hover:text-[#159CC4]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          {/* Zone 3: Single Primary Action + Mobile Menu Trigger */}
          <div className="flex items-center gap-3 shrink-0">
            <Link
              to="/contact"
              className="hidden sm:inline-flex items-center justify-center px-4 py-2.5 text-sm font-medium bg-[#159CC4] text-white hover:bg-[#1183A6] transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#159CC4]"
            >
              Discuss a Project
            </Link>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="lg:hidden inline-flex items-center justify-center w-11 h-11 text-[#101820] border border-[#101820]/15 hover:bg-[#F4F5F3] transition-colors"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer Navigation */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-white border-t border-[#101820]/10 px-4 sm:px-6 py-5 space-y-2">
            <nav aria-label="Mobile navigation" className="flex flex-col space-y-1">
              {NAV_ITEMS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  className={({ isActive }) =>
                    `px-3 py-3 text-base font-medium transition-colors ${
                      isActive
                        ? 'text-[#159CC4] bg-[#F4F5F3]'
                        : 'text-[#101820] hover:bg-[#F4F5F3]'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>
            <div className="pt-3 border-t border-[#101820]/10">
              <Link
                to="/contact"
                className="w-full inline-flex items-center justify-center px-5 py-3 text-sm font-medium bg-[#159CC4] text-white hover:bg-[#1183A6] transition-colors"
              >
                Discuss a Project
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1">{children}</main>

      {/* Corporate Footer */}
      <footer className="bg-[#101820] text-white border-t border-white/10">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-12">
            {/* Brand & Summary */}
            <div className="lg:col-span-4 space-y-5">
              <Link to="/" aria-label="Design Procurement Ltd." className="inline-block">
                <OfficialLogo size="footer" />
              </Link>
              <p className="text-sm text-[#B9C1C7] leading-relaxed max-w-sm">
                {footerDesc}
              </p>
              <p className="text-xs font-mono-tabular text-[#B9C1C7]">
                Registration: {regNo}
              </p>
              <div className="pt-1">
                <a
                  href="http://instagram.com/designprocurement"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Design Procurement Ltd. on Instagram"
                  className="inline-flex items-center gap-2.5 text-sm text-[#B9C1C7] hover:text-[#159CC4] transition-colors duration-150"
                >
                  <span className="inline-flex items-center justify-center w-9 h-9 border border-white/20 hover:border-[#159CC4] transition-colors">
                    <Instagram className="w-4 h-4" />
                  </span>
                  <span>@designprocurement</span>
                </a>
              </div>
            </div>

            {/* Navigation */}
            <div className="lg:col-span-2 space-y-4">
              <h3 className="font-display text-sm font-semibold text-white">Navigation</h3>
              <ul className="space-y-2.5 text-sm text-[#B9C1C7]">
                {NAV_ITEMS.map((item) => (
                  <li key={item.to}>
                    <Link
                      to={item.to}
                      className="hover:text-[#159CC4] transition-colors duration-150"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Services */}
            <div className="lg:col-span-2 space-y-4">
              <h3 className="font-display text-sm font-semibold text-white">Core Services</h3>
              <ul className="space-y-2.5 text-sm text-[#B9C1C7]">
                {(servicesList.length > 0
                  ? servicesList
                  : [
                      { slug: 'real-estate', title: 'Real Estate' },
                      { slug: 'construction', title: 'Construction' },
                      { slug: 'design-and-build', title: 'Design & Build' },
                      { slug: 'procurement', title: 'Procurement' },
                    ]
                ).map((srv) => (
                  <li key={srv.slug}>
                    <Link
                      to={`/services/${srv.slug}`}
                      className="hover:text-[#159CC4] transition-colors duration-150"
                    >
                      {srv.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Offices & Contact */}
            <div className="lg:col-span-4 space-y-4">
              <h3 className="font-display text-sm font-semibold text-white">
                International Offices & Contact
              </h3>
              <div className="space-y-4 text-sm text-[#B9C1C7]">
                {offices.map((office) => (
                  <div key={office.city} className="space-y-0.5">
                    <p className="text-white font-medium">
                      {office.city}, {office.country}
                    </p>
                    <p className="text-xs leading-relaxed">{office.address}</p>
                    <a
                      href={`tel:${office.phone.replace(/[^+\d]/g, '')}`}
                      className="inline-block text-xs text-[#159CC4] hover:underline font-mono-tabular"
                    >
                      {office.phone}
                    </a>
                  </div>
                ))}
                <div className="pt-2 border-t border-white/10">
                  <a
                    href={`mailto:${email}`}
                    className="text-sm text-white hover:text-[#159CC4] transition-colors"
                  >
                    {email}
                  </a>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-14 pt-8 border-t border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#B9C1C7]">
            <p>
              &copy; {new Date().getFullYear()} {companyName} All rights reserved.
            </p>
            <div className="flex flex-wrap items-center gap-6">
              <Link to="/privacy-policy" className="hover:text-white transition-colors">
                Privacy Policy
              </Link>
              <Link to="/terms-and-conditions" className="hover:text-white transition-colors">
                Terms and Conditions
              </Link>
              <Link to="/admin" className="hover:text-white transition-colors">
                Admin Portal
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
