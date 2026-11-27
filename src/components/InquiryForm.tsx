import React, { useState } from 'react';
import { CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';

export type InquiryVariant = 'general' | 'procurement' | 'construction_design';

interface InquiryFormProps {
  variant: InquiryVariant;
  sourcePage: string;
  submitLabel?: string;
  defaultService?: string;
}

export function InquiryForm({
  variant,
  sourcePage,
  submitLabel,
  defaultService = '',
}: InquiryFormProps) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [serviceRequired, setServiceRequired] = useState(defaultService || 'Real Estate & Architectural Design');
  const [projectLocation, setProjectLocation] = useState('');
  const [productMaterial, setProductMaterial] = useState('');
  const [quantity, setQuantity] = useState('');
  const [projectType, setProjectType] = useState('Commercial');
  const [estimatedBudget, setEstimatedBudget] = useState('');
  const [message, setMessage] = useState('');
  const [companyWebsite, setCompanyWebsite] = useState(''); // honeypot

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedId, setSubmittedId] = useState<number | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    setError(null);
    const trimmedEmail = email.trim();
    if (fullName.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmedEmail)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (phone.trim().length < 6) {
      setError('Please enter a valid telephone number.');
      return;
    }
    if (variant === 'procurement' && productMaterial.trim().length < 2) {
      setError('Please specify the product or building material required.');
      return;
    }
    if (message.trim().length < 10) {
      setError('Please provide brief details (at least 10 characters).');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/public/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          inquiryType: variant,
          fullName: fullName.trim(),
          email: trimmedEmail,
          phone: phone.trim(),
          companyName: companyName.trim() || undefined,
          serviceRequired: variant === 'general' ? serviceRequired : undefined,
          projectLocation: projectLocation.trim() || undefined,
          productMaterial: variant === 'procurement' ? productMaterial.trim() : undefined,
          quantity: variant === 'procurement' ? quantity.trim() || undefined : undefined,
          projectType: variant === 'construction_design' ? projectType : undefined,
          estimatedBudget:
            variant === 'construction_design' ? estimatedBudget.trim() || undefined : undefined,
          message: message.trim(),
          sourcePage,
          companyWebsite,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Submission failed. Please verify your details.');
      }

      setSubmittedId(data.id);
      setFullName('');
      setEmail('');
      setPhone('');
      setCompanyName('');
      setProjectLocation('');
      setProductMaterial('');
      setQuantity('');
      setEstimatedBudget('');
      setMessage('');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Unable to submit inquiry.';
      setError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedId !== null) {
    return (
      <div className="bg-white border border-[#101820]/12 p-8 space-y-4">
        <div className="flex items-start gap-3">
          <CheckCircle2 className="w-6 h-6 text-[#159CC4] shrink-0 mt-0.5" />
          <div className="space-y-2">
            <h3 className="font-display text-xl font-semibold text-[#101820]">
              Inquiry Received
            </h3>
            <p className="text-sm text-[#101820]/75 leading-relaxed">
              Thank you for contacting Design Procurement Ltd. Your inquiry (Reference{' '}
              <span className="font-mono-tabular font-medium text-[#101820]">#{submittedId}</span>)
              has been recorded, and a member of our consultancy team will review your requirements.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setSubmittedId(null)}
          className="inline-flex items-center px-4 py-2 text-sm font-medium border border-[#101820]/20 text-[#101820] hover:border-[#159CC4] hover:text-[#159CC4] transition-colors"
        >
          Submit Another Inquiry
        </button>
      </div>
    );
  }

  const inputClass =
    'w-full bg-white border border-[#101820]/20 px-4 py-3 text-sm text-[#101820] placeholder:text-[#101820]/40 focus:outline-none focus:border-[#159CC4] focus:ring-1 focus:ring-[#159CC4] transition-colors';
  const labelClass = 'block text-xs font-medium text-[#101820]/80 mb-1.5';

  return (
    <form onSubmit={handleSubmit} className="space-y-5" noValidate>
      {/* Spam honeypot field hidden from human users */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor={`hp-${variant}`}>Company Website</label>
        <input
          id={`hp-${variant}`}
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={companyWebsite}
          onChange={(e) => setCompanyWebsite(e.target.value)}
        />
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2.5 bg-red-50 border border-red-200 text-red-900 px-4 py-3 text-sm"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div>
          <label htmlFor={`${variant}-name`} className={labelClass}>
            Full Name <span className="text-[#159CC4]">*</span>
          </label>
          <input
            id={`${variant}-name`}
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="e.g. Adebayo Johnson"
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor={`${variant}-email`} className={labelClass}>
            Email Address <span className="text-[#159CC4]">*</span>
          </label>
          <input
            id={`${variant}-email`}
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@company.com"
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor={`${variant}-phone`} className={labelClass}>
            Phone Number <span className="text-[#159CC4]">*</span>
          </label>
          <input
            id={`${variant}-phone`}
            type="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+234 / +44 / +971"
            className={inputClass}
          />
        </div>

        {variant === 'general' && (
          <div>
            <label htmlFor={`${variant}-company`} className={labelClass}>
              Company Name (Optional)
            </label>
            <input
              id={`${variant}-company`}
              type="text"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              placeholder="Organization name"
              className={inputClass}
            />
          </div>
        )}

        {variant === 'procurement' && (
          <div>
            <label htmlFor={`${variant}-company`} className={labelClass}>
              Company Name <span className="text-[#159CC4]">*</span>
            </label>
            <input
              id={`${variant}-company`}
              type="text"
              required
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              placeholder="Organization or project entity"
              className={inputClass}
            />
          </div>
        )}

        {variant === 'construction_design' && (
          <div>
            <label htmlFor={`${variant}-ptype`} className={labelClass}>
              Type of Project <span className="text-[#159CC4]">*</span>
            </label>
            <select
              id={`${variant}-ptype`}
              value={projectType}
              onChange={(e) => setProjectType(e.target.value)}
              className={inputClass}
            >
              <option value="Residential">Residential Development</option>
              <option value="Commercial">Commercial Building</option>
              <option value="Industrial">Industrial Facility</option>
              <option value="Renovation">Renovation & Fit-Out</option>
              <option value="Architectural Design">Architectural Design & Planning</option>
              <option value="Design & Build">Full Design & Build</option>
            </select>
          </div>
        )}
      </div>

      {variant === 'general' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <label htmlFor="general-service" className={labelClass}>
              Service Required <span className="text-[#159CC4]">*</span>
            </label>
            <select
              id="general-service"
              value={serviceRequired}
              onChange={(e) => setServiceRequired(e.target.value)}
              className={inputClass}
            >
              <option value="Real Estate & Architectural Design">
                Real Estate & Architectural Design
              </option>
              <option value="Construction">Construction</option>
              <option value="Design & Build">Design & Build</option>
              <option value="Procurement">Procurement</option>
              <option value="General Consultancy">General Consultancy</option>
            </select>
          </div>
          <div>
            <label htmlFor="general-location" className={labelClass}>
              Project Location <span className="text-[#159CC4]">*</span>
            </label>
            <input
              id="general-location"
              type="text"
              required
              value={projectLocation}
              onChange={(e) => setProjectLocation(e.target.value)}
              placeholder="City, Country"
              className={inputClass}
            />
          </div>
        </div>
      )}

      {variant === 'procurement' && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          <div className="sm:col-span-2">
            <label htmlFor="proc-material" className={labelClass}>
              Product or Material Required <span className="text-[#159CC4]">*</span>
            </label>
            <input
              id="proc-material"
              type="text"
              required
              value={productMaterial}
              onChange={(e) => setProductMaterial(e.target.value)}
              placeholder="e.g. Structural steel, architectural glazing, stone finishes, raw materials"
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="proc-qty" className={labelClass}>
              Quantity (Optional)
            </label>
            <input
              id="proc-qty"
              type="text"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              placeholder="e.g. 500 units / 20 tons"
              className={inputClass}
            />
          </div>
          <div className="sm:col-span-3">
            <label htmlFor="proc-delivery" className={labelClass}>
              Delivery Location <span className="text-[#159CC4]">*</span>
            </label>
            <input
              id="proc-delivery"
              type="text"
              required
              value={projectLocation}
              onChange={(e) => setProjectLocation(e.target.value)}
              placeholder="Destination city, port, or project site"
              className={inputClass}
            />
          </div>
        </div>
      )}

      {variant === 'construction_design' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <label htmlFor="cd-location" className={labelClass}>
              Project Location <span className="text-[#159CC4]">*</span>
            </label>
            <input
              id="cd-location"
              type="text"
              required
              value={projectLocation}
              onChange={(e) => setProjectLocation(e.target.value)}
              placeholder="City, Country"
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="cd-budget" className={labelClass}>
              Estimated Budget (Optional)
            </label>
            <input
              id="cd-budget"
              type="text"
              value={estimatedBudget}
              onChange={(e) => setEstimatedBudget(e.target.value)}
              placeholder="Indicative budget range or currency"
              className={inputClass}
            />
          </div>
        </div>
      )}

      <div>
        <label htmlFor={`${variant}-message`} className={labelClass}>
          {variant === 'procurement'
            ? 'Additional Requirements & Specifications'
            : variant === 'construction_design'
              ? 'Project Description'
              : 'Project / Inquiry Details'}{' '}
          <span className="text-[#159CC4]">*</span>
        </label>
        <textarea
          id={`${variant}-message`}
          required
          rows={4}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder={
            variant === 'procurement'
              ? 'Describe technical specifications, target delivery schedule, or supplier preferences...'
              : 'Outline your project scope, site status, and preferred timeline...'
          }
          className={inputClass}
        />
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="inline-flex items-center justify-center gap-2 px-7 py-3.5 text-sm font-medium bg-[#159CC4] text-white hover:bg-[#1183A6] disabled:opacity-60 transition-colors duration-150 cursor-pointer"
      >
        {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
        <span>
          {submitting
            ? 'Submitting...'
            : submitLabel ||
              (variant === 'procurement'
                ? 'Request a Procurement Consultation'
                : 'Submit Project Inquiry')}
        </span>
      </button>
    </form>
  );
}
