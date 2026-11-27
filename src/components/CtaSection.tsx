import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useSiteData } from '../context/SiteDataContext';

export function CtaSection() {
  const { data } = useSiteData();
  const settings = data?.settings;

  const heading =
    settings?.ctaHeading || "Have a Project in Mind? Let's Build Something Exceptional.";
  const body =
    settings?.ctaBody ||
    'Whether you are planning a new development, seeking professional construction services or requiring reliable procurement solutions, our team is ready to discuss your requirements.';

  return (
    <section className="bg-[#101820] text-white border-t border-white/10">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-end">
          <div className="lg:col-span-8 space-y-5">
            <p className="text-xs font-medium tracking-wider uppercase text-[#159CC4]">
              Project Consultation
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-white">
              {heading}
            </h2>
            <p className="text-base text-[#B9C1C7] max-w-2xl leading-relaxed">
              {body}
            </p>
          </div>
          <div className="lg:col-span-4 flex flex-wrap lg:justify-end gap-4">
            <Link
              to="/contact"
              className="inline-flex items-center gap-2 px-6 py-3.5 text-sm font-medium bg-[#159CC4] text-white hover:bg-[#1183A6] transition-colors whitespace-nowrap"
            >
              <span>Discuss Your Project</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/projects"
              className="inline-flex items-center px-6 py-3.5 text-sm font-medium border border-white/25 text-white hover:border-[#159CC4] hover:text-[#159CC4] transition-colors whitespace-nowrap"
            >
              Explore Projects
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
