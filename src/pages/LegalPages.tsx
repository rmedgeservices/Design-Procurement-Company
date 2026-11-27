import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useSiteData } from '../context/SiteDataContext';
import { usePageSeo } from '../components/Layout';

export function PrivacyPolicyPage() {
  const { data } = useSiteData();
  const settings = data?.settings;
  const company = settings?.companyName || 'Design Procurement Ltd.';
  const email = settings?.email || 'info@dpc.ng';

  usePageSeo(
    `Privacy Policy | ${company}`,
    `Privacy Policy governing personal information and project inquiry submissions for ${company}`
  );

  return (
    <div className="bg-[#F4F5F3] py-16 lg:py-24">
      <div className="max-w-[900px] mx-auto px-4 sm:px-6 lg:px-8 bg-white border border-[#101820]/10 p-8 sm:p-12 space-y-8">
        <div className="space-y-3 border-b border-[#101820]/10 pb-6">
          <p className="text-xs font-medium uppercase tracking-wider text-[#159CC4]">
            Legal & Compliance
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#101820]">
            Privacy Policy
          </h1>
          <p className="text-xs text-[#101820]/60">
            {company} ({settings?.registrationNumber || 'RC 1654382'})
          </p>
        </div>

        <div className="space-y-6 text-sm sm:text-base text-[#101820]/80 leading-relaxed">
          <section className="space-y-2">
            <h2 className="font-display text-xl font-semibold text-[#101820]">
              1. Information We Collect
            </h2>
            <p>
              When you submit a general, construction, architectural design, or procurement inquiry
              through our website, we collect the contact details and project specifications you
              voluntarily provide, including your name, email address, telephone number, organization
              name, project location, and project requirements.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-display text-xl font-semibold text-[#101820]">
              2. How We Use Information
            </h2>
            <p>
              Information submitted through this website is used solely to evaluate your project or
              procurement request, respond to your consultation inquiry, prepare technical or
              commercial proposals, and coordinate communication across our Lagos, London, and Dubai
              offices.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-display text-xl font-semibold text-[#101820]">
              3. Data Security & Retention
            </h2>
            <p>
              We apply technical and organizational safeguards to protect inquiry records against
              unauthorized access, disclosure, or alteration. We do not sell or rent client contact
              information to third parties.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-display text-xl font-semibold text-[#101820]">
              4. Contact Regarding Privacy
            </h2>
            <p>
              For inquiries regarding data correction, access, or deletion, please contact us at{' '}
              <a href={`mailto:${email}`} className="text-[#159CC4] hover:underline">
                {email}
              </a>
              .
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}

export function TermsPage() {
  const { data } = useSiteData();
  const settings = data?.settings;
  const company = settings?.companyName || 'Design Procurement Ltd.';
  const email = settings?.email || 'info@dpc.ng';

  usePageSeo(
    `Terms & Conditions | ${company}`,
    `Terms and Conditions governing use of the ${company} corporate website.`
  );

  return (
    <div className="bg-[#F4F5F3] py-16 lg:py-24">
      <div className="max-w-[900px] mx-auto px-4 sm:px-6 lg:px-8 bg-white border border-[#101820]/10 p-8 sm:p-12 space-y-8">
        <div className="space-y-3 border-b border-[#101820]/10 pb-6">
          <p className="text-xs font-medium uppercase tracking-wider text-[#159CC4]">
            Legal & Compliance
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#101820]">
            Terms and Conditions
          </h1>
          <p className="text-xs text-[#101820]/60">
            {company} ({settings?.registrationNumber || 'RC 1654382'})
          </p>
        </div>

        <div className="space-y-6 text-sm sm:text-base text-[#101820]/80 leading-relaxed">
          <section className="space-y-2">
            <h2 className="font-display text-xl font-semibold text-[#101820]">
              1. Corporate Information & Scope
            </h2>
            <p>
              This website provides general corporate information regarding the architectural design,
              construction, design-and-build, and procurement services of {company}. Information
              presented online does not constitute a binding contractual offer or formal
              engineering specification.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-display text-xl font-semibold text-[#101820]">
              2. Project Engagements
            </h2>
            <p>
              All architectural commissions, construction works, and procurement supply mandates are
              governed exclusively by formal written agreements executed between {company} and the
              client, defining exact scope, deliverables, timelines, and commercial terms.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-display text-xl font-semibold text-[#101820]">
              3. Intellectual Property
            </h2>
            <p>
              All architectural concepts, drawings, project documentation, branding, and content
              published on this website remain the intellectual property of {company} or respective
              rightsholders and may not be reproduced without written consent.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-display text-xl font-semibold text-[#101820]">
              4. Contact
            </h2>
            <p>
              Questions concerning these terms may be directed to{' '}
              <a href={`mailto:${email}`} className="text-[#159CC4] hover:underline">
                {email}
              </a>
              .
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}

export function NotFoundPage() {
  usePageSeo('Page Not Found | Design Procurement Ltd.');

  return (
    <div className="bg-[#F4F5F3] py-24 lg:py-32">
      <div className="max-w-[760px] mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
        <p className="font-mono-tabular text-sm text-[#159CC4]">404</p>
        <h1 className="font-display text-4xl sm:text-5xl font-semibold tracking-tight text-[#101820]">
          Page Not Found
        </h1>
        <p className="text-base text-[#101820]/70 max-w-md mx-auto">
          The page you requested does not exist or has been moved. Return to our homepage or explore
          our project portfolio.
        </p>
        <div className="pt-4 flex flex-wrap justify-center gap-4">
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-6 py-3 text-sm font-medium bg-[#101820] text-white hover:bg-[#159CC4] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Home</span>
          </Link>
          <Link
            to="/projects"
            className="inline-flex items-center px-6 py-3 text-sm font-medium border border-[#101820]/20 text-[#101820] hover:border-[#159CC4] hover:text-[#159CC4] transition-colors"
          >
            View Projects
          </Link>
        </div>
      </div>
    </div>
  );
}
