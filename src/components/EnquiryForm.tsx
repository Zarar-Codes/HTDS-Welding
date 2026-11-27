import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { CheckCircle2, Paperclip, Phone, X, AlertCircle } from 'lucide-react';
import { ENQUIRY_TYPE_OPTIONS, HTDS_CONTACT } from '../data/htdsData';

interface EnquiryFormProps {
  preselectedEnquiryType?: string;
}

interface AttachmentState {
  name: string;
  mimeType: string;
  sizeBytes: number;
  data: string;
}

const MAX_FILE_BYTES = 5 * 1024 * 1024;
const ALLOWED_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'application/pdf',
];

function getConditionalPrompt(enquiryType: string): { label: string; placeholder: string } | null {
  switch (enquiryType) {
    case 'Architectural and bespoke metalwork':
    case 'Aluminium or stainless steel work':
      return {
        label: 'Site location & installation requirement (optional)',
        placeholder: 'e.g. Chichester PO20 — supply and installation required, or workshop collection',
      };
    case 'Industrial repair':
    case 'Hardfacing and coating':
      return {
        label: 'Equipment, machinery or component type (optional)',
        placeholder: 'e.g. Plant bucket wear edge, bracket repair or worn shaft surface',
      };
    case 'Subcontract welding and fabrication':
    case 'Pipe welding':
      return {
        label: 'Drawings or site access notes (optional)',
        placeholder: 'e.g. Drawings ready to share, workshop fabrication or site work',
      };
    case 'Training and lessons':
      return {
        label: 'Current welding experience & goals (optional)',
        placeholder: 'e.g. Beginner looking for practical workshop basics or specific skills',
      };
    default:
      return null;
  }
}

export function EnquiryForm({ preselectedEnquiryType }: EnquiryFormProps) {
  const [fullName, setFullName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [enquiryType, setEnquiryType] = useState<string>(
    preselectedEnquiryType || ENQUIRY_TYPE_OPTIONS[0]
  );
  const [projectContext, setProjectContext] = useState('');
  const [description, setDescription] = useState('');
  const [preferredContact, setPreferredContact] = useState<'Phone' | 'Email' | 'Either'>('Phone');
  const [attachment, setAttachment] = useState<AttachmentState | null>(null);
  // Honeypot spam field (hidden from users, checked server-side)
  const [websiteUrl, setWebsiteUrl] = useState('');

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [receipt, setReceipt] = useState<{
    reference: string;
    deliveryMode: 'forwarded' | 'recorded';
  } | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (preselectedEnquiryType) {
      setEnquiryType(preselectedEnquiryType);
    }
  }, [preselectedEnquiryType]);

  const conditionalPrompt = getConditionalPrompt(enquiryType);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    setFieldErrors((prev) => {
      const next = { ...prev };
      delete next.attachment;
      return next;
    });

    if (!file) {
      setAttachment(null);
      return;
    }

    if (!ALLOWED_MIME_TYPES.includes(file.type)) {
      setFieldErrors((prev) => ({
        ...prev,
        attachment: 'Please attach a JPG, PNG, WebP image or PDF document.',
      }));
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    if (file.size > MAX_FILE_BYTES) {
      setFieldErrors((prev) => ({
        ...prev,
        attachment: 'File must be 5 MB or smaller.',
      }));
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const base64 = result.includes(',') ? result.split(',')[1] : result;
      setAttachment({
        name: file.name,
        mimeType: file.type,
        sizeBytes: file.size,
        data: base64,
      });
    };
    reader.readAsDataURL(file);
  };

  const clearAttachment = () => {
    setAttachment(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const validateClient = () => {
    const errs: Record<string, string> = {};
    if (fullName.trim().length < 2) {
      errs.fullName = 'Please enter your full name.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) {
      errs.email = 'Please enter a valid email address.';
    }
    const digits = phone.replace(/[^\d+]/g, '');
    if (digits.length < 7 || digits.length > 20) {
      errs.phone = 'Please enter a valid telephone number.';
    }
    if (description.trim().length < 15) {
      errs.description = 'Please provide a brief project description (at least 15 characters).';
    }
    return errs;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    const errs = validateClient();
    if (Object.keys(errs).length > 0) {
      setFieldErrors(errs);
      return;
    }

    setFieldErrors({});
    setIsSubmitting(true);

    try {
      const response = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: fullName.trim(),
          companyName: companyName.trim(),
          email: email.trim(),
          phone: phone.trim(),
          enquiryType,
          projectContext: projectContext.trim(),
          description: description.trim(),
          preferredContact,
          attachment,
          websiteUrl,
        }),
      });

      const data = await response.json();
      if (!response.ok || !data.ok) {
        if (data.fieldErrors) setFieldErrors(data.fieldErrors);
        setSubmitError(
          data.error || 'We could not submit your enquiry right now. Please call 07716 888716.'
        );
        return;
      }

      setReceipt({
        reference: data.reference,
        deliveryMode: data.deliveryMode,
      });
      setFullName('');
      setCompanyName('');
      setEmail('');
      setPhone('');
      setProjectContext('');
      setDescription('');
      clearAttachment();
    } catch {
      setSubmitError(
        'Connection issue while sending your enquiry. You can call Nick directly on 07716 888716 or email info@htdsweldingfabrications.com.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (receipt) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="rounded-sm border border-htds-charcoal/15 bg-htds-alabaster p-8 sm:p-10"
      >
        <div className="flex items-start gap-4">
          <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-htds-slate" aria-hidden="true" />
          <div>
            <p className="font-mono text-xs font-medium text-htds-corten-deep">
              Enquiry Reference: {receipt.reference}
            </p>
            <h3 className="mt-2 font-display text-2xl font-semibold text-htds-ink">
              Project Enquiry Received
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-htds-ink-muted">
              Thank you for getting in touch with HTDS Welding &amp; Fabrications Ltd. Your project details have been validated and recorded under reference{' '}
              <span className="font-mono font-medium text-htds-ink">{receipt.reference}</span>.
            </p>
            {receipt.deliveryMode === 'recorded' && (
              <p className="mt-3 rounded-sm border border-htds-charcoal/15 bg-htds-linen px-4 py-3 text-xs leading-relaxed text-htds-ink-muted">
                Note for live deployment: To forward web form submissions automatically to{' '}
                <span className="font-medium text-htds-ink">{HTDS_CONTACT.email}</span>, set{' '}
                <span className="font-mono">ENQUIRY_WEBHOOK_URL</span> in your server environment. For urgent workshop enquiries right now, please call{' '}
                <a href={HTDS_CONTACT.phoneHref} className="font-medium text-htds-ink underline">
                  {HTDS_CONTACT.phoneDisplay}
                </a>
                .
              </p>
            )}
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => setReceipt(null)}
                className="whitespace-nowrap rounded-sm bg-htds-charcoal px-5 py-2.5 text-sm font-medium text-htds-alabaster transition-colors hover:bg-htds-obsidian"
              >
                Send Another Enquiry
              </button>
              <a
                href={HTDS_CONTACT.phoneHref}
                className="inline-flex items-center gap-2 whitespace-nowrap rounded-sm border border-htds-charcoal/25 px-5 py-2.5 text-sm font-medium text-htds-ink transition-colors hover:border-htds-charcoal"
              >
                <Phone className="h-4 w-4 text-htds-corten-deep" aria-hidden="true" />
                Call {HTDS_CONTACT.phoneDisplay}
              </a>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="rounded-sm border border-htds-charcoal/15 bg-htds-alabaster p-6 sm:p-8 lg:p-10"
    >
      <div className="flex flex-col justify-between gap-2 border-b border-htds-charcoal/12 pb-5 sm:flex-row sm:items-end">
        <div>
          <h3 className="font-display text-2xl font-semibold text-htds-ink">
            Project Enquiry Form
          </h3>
          <p className="mt-1 text-xs text-htds-ink-muted">
            Fields marked with <span className="text-htds-corten-deep">*</span> are required.
          </p>
        </div>
        <span className="font-mono text-xs text-htds-ink-muted">
          Free quotation service
        </span>
      </div>

      {submitError && (
        <div
          role="alert"
          className="mt-5 flex items-start gap-3 rounded-sm border border-red-700/30 bg-red-50 px-4 py-3 text-sm text-red-900"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-700" aria-hidden="true" />
          <span>{submitError}</span>
        </div>
      )}

      {/* Hidden spam honeypot field */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor="enquiry-website">Website</label>
        <input
          id="enquiry-website"
          name="websiteUrl"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={websiteUrl}
          onChange={(e) => setWebsiteUrl(e.target.value)}
        />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
        {/* Full Name */}
        <div>
          <label htmlFor="fullName" className="block text-xs font-semibold text-htds-ink">
            Full name <span className="text-htds-corten-deep">*</span>
          </label>
          <input
            id="fullName"
            name="fullName"
            type="text"
            required
            autoComplete="name"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            aria-invalid={Boolean(fieldErrors.fullName)}
            aria-describedby={fieldErrors.fullName ? 'fullName-error' : undefined}
            placeholder="Your full name"
            className={`mt-1.5 w-full rounded-sm border bg-white px-3.5 py-2.5 text-sm text-htds-ink placeholder:text-htds-ink-muted/60 focus:border-htds-corten-deep focus:outline-none ${
              fieldErrors.fullName ? 'border-red-700' : 'border-htds-charcoal/25'
            }`}
          />
          {fieldErrors.fullName && (
            <p id="fullName-error" className="mt-1.5 text-xs text-red-700">
              {fieldErrors.fullName}
            </p>
          )}
        </div>

        {/* Company Name (optional) */}
        <div>
          <label htmlFor="companyName" className="block text-xs font-semibold text-htds-ink">
            Company name <span className="font-normal text-htds-ink-muted">(optional)</span>
          </label>
          <input
            id="companyName"
            name="companyName"
            type="text"
            autoComplete="organization"
            value={companyName}
            onChange={(e) => setCompanyName(e.target.value)}
            placeholder="Business or contractor name"
            className="mt-1.5 w-full rounded-sm border border-htds-charcoal/25 bg-white px-3.5 py-2.5 text-sm text-htds-ink placeholder:text-htds-ink-muted/60 focus:border-htds-corten-deep focus:outline-none"
          />
        </div>

        {/* Email Address */}
        <div>
          <label htmlFor="email" className="block text-xs font-semibold text-htds-ink">
            Email address <span className="text-htds-corten-deep">*</span>
          </label>
          <input
            id="email"
            name="email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            aria-invalid={Boolean(fieldErrors.email)}
            aria-describedby={fieldErrors.email ? 'email-error' : undefined}
            placeholder="you@example.co.uk"
            className={`mt-1.5 w-full rounded-sm border bg-white px-3.5 py-2.5 text-sm text-htds-ink placeholder:text-htds-ink-muted/60 focus:border-htds-corten-deep focus:outline-none ${
              fieldErrors.email ? 'border-red-700' : 'border-htds-charcoal/25'
            }`}
          />
          {fieldErrors.email && (
            <p id="email-error" className="mt-1.5 text-xs text-red-700">
              {fieldErrors.email}
            </p>
          )}
        </div>

        {/* Phone Number */}
        <div>
          <label htmlFor="phone" className="block text-xs font-semibold text-htds-ink">
            Phone number <span className="text-htds-corten-deep">*</span>
          </label>
          <input
            id="phone"
            name="phone"
            type="tel"
            required
            autoComplete="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            aria-invalid={Boolean(fieldErrors.phone)}
            aria-describedby={fieldErrors.phone ? 'phone-error' : undefined}
            placeholder="07xxx xxxxxx"
            className={`mt-1.5 w-full rounded-sm border bg-white px-3.5 py-2.5 text-sm text-htds-ink placeholder:text-htds-ink-muted/60 focus:border-htds-corten-deep focus:outline-none ${
              fieldErrors.phone ? 'border-red-700' : 'border-htds-charcoal/25'
            }`}
          />
          {fieldErrors.phone && (
            <p id="phone-error" className="mt-1.5 text-xs text-red-700">
              {fieldErrors.phone}
            </p>
          )}
        </div>
      </div>

      {/* Type of Enquiry */}
      <div className="mt-5">
        <label htmlFor="enquiryType" className="block text-xs font-semibold text-htds-ink">
          Type of enquiry <span className="text-htds-corten-deep">*</span>
        </label>
        <select
          id="enquiryType"
          name="enquiryType"
          value={enquiryType}
          onChange={(e) => setEnquiryType(e.target.value)}
          className="mt-1.5 w-full rounded-sm border border-htds-charcoal/25 bg-white px-3.5 py-2.5 text-sm text-htds-ink focus:border-htds-corten-deep focus:outline-none"
        >
          {ENQUIRY_TYPE_OPTIONS.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      </div>

      {/* Conditional contextual field */}
      {conditionalPrompt && (
        <div className="mt-5">
          <label htmlFor="projectContext" className="block text-xs font-semibold text-htds-ink">
            {conditionalPrompt.label}
          </label>
          <input
            id="projectContext"
            name="projectContext"
            type="text"
            value={projectContext}
            onChange={(e) => setProjectContext(e.target.value)}
            placeholder={conditionalPrompt.placeholder}
            className="mt-1.5 w-full rounded-sm border border-htds-charcoal/25 bg-white px-3.5 py-2.5 text-sm text-htds-ink placeholder:text-htds-ink-muted/60 focus:border-htds-corten-deep focus:outline-none"
          />
        </div>
      )}

      {/* Project Description */}
      <div className="mt-5">
        <label htmlFor="description" className="block text-xs font-semibold text-htds-ink">
          Project description <span className="text-htds-corten-deep">*</span>
        </label>
        <textarea
          id="description"
          name="description"
          rows={4}
          required
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          aria-invalid={Boolean(fieldErrors.description)}
          aria-describedby={fieldErrors.description ? 'description-error' : undefined}
          placeholder="Tell us what you need made, repaired or fabricated, along with any helpful measurements, site details or questions."
          className={`mt-1.5 w-full rounded-sm border bg-white px-3.5 py-2.5 text-sm text-htds-ink placeholder:text-htds-ink-muted/60 focus:border-htds-corten-deep focus:outline-none ${
            fieldErrors.description ? 'border-red-700' : 'border-htds-charcoal/25'
          }`}
        />
        {fieldErrors.description && (
          <p id="description-error" className="mt-1.5 text-xs text-red-700">
            {fieldErrors.description}
          </p>
        )}
      </div>

      {/* Preferred Contact Method & Optional File Attachment */}
      <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
        <fieldset>
          <legend className="text-xs font-semibold text-htds-ink">
            Preferred contact method <span className="text-htds-corten-deep">*</span>
          </legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {(['Phone', 'Email', 'Either'] as const).map((method) => {
              const selected = preferredContact === method;
              return (
                <button
                  key={method}
                  type="button"
                  onClick={() => setPreferredContact(method)}
                  aria-pressed={selected}
                  className={`whitespace-nowrap rounded-sm border px-4 py-2 text-xs font-medium transition-colors ${
                    selected
                      ? 'border-htds-charcoal bg-htds-charcoal text-htds-alabaster'
                      : 'border-htds-charcoal/25 bg-white text-htds-ink hover:border-htds-charcoal'
                  }`}
                >
                  {method}
                </button>
              );
            })}
          </div>
        </fieldset>

        <div>
          <label htmlFor="attachment" className="block text-xs font-semibold text-htds-ink">
            Sketch, photo or drawing <span className="font-normal text-htds-ink-muted">(optional, up to 5 MB)</span>
          </label>
          <div className="mt-2">
            {attachment ? (
              <div className="flex items-center justify-between gap-2 rounded-sm border border-htds-charcoal/25 bg-white px-3 py-2 text-xs text-htds-ink">
                <span className="flex items-center gap-2 truncate">
                  <Paperclip className="h-3.5 w-3.5 shrink-0 text-htds-corten-deep" aria-hidden="true" />
                  <span className="truncate">{attachment.name}</span>
                  <span className="shrink-0 font-mono text-htds-ink-muted">
                    ({Math.max(1, Math.round(attachment.sizeBytes / 1024))} KB)
                  </span>
                </span>
                <button
                  type="button"
                  onClick={clearAttachment}
                  aria-label="Remove attachment"
                  className="shrink-0 text-htds-ink-muted hover:text-htds-ink"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            ) : (
              <label
                htmlFor="attachment"
                className="flex cursor-pointer items-center justify-center gap-2 rounded-sm border border-dashed border-htds-charcoal/30 bg-white px-3.5 py-2 text-xs font-medium text-htds-ink-muted transition-colors hover:border-htds-corten-deep hover:text-htds-ink"
              >
                <Paperclip className="h-3.5 w-3.5 text-htds-corten-deep" aria-hidden="true" />
                Attach JPG, PNG, WebP or PDF
              </label>
            )}
            <input
              ref={fileInputRef}
              id="attachment"
              type="file"
              accept=".jpg,.jpeg,.png,.webp,.pdf"
              onChange={handleFileChange}
              className="sr-only"
            />
          </div>
          {fieldErrors.attachment && (
            <p className="mt-1.5 text-xs text-red-700">{fieldErrors.attachment}</p>
          )}
        </div>
      </div>

      {/* Submit Bar */}
      <div className="mt-8 flex flex-col gap-3 border-t border-htds-charcoal/12 pt-6 sm:flex-row sm:items-center sm:justify-between">
        <button
          type="submit"
          disabled={isSubmitting}
          className="whitespace-nowrap rounded-sm bg-htds-charcoal px-7 py-3.5 text-sm font-semibold text-htds-alabaster transition-colors hover:bg-htds-obsidian disabled:opacity-60"
        >
          {isSubmitting ? 'Sending Enquiry…' : 'Send a Project Enquiry'}
        </button>
        <a
          href={HTDS_CONTACT.phoneHref}
          className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-sm border border-htds-charcoal/25 px-5 py-3.5 text-sm font-medium text-htds-ink transition-colors hover:border-htds-charcoal"
        >
          <Phone className="h-4 w-4 text-htds-corten-deep" aria-hidden="true" />
          Call {HTDS_CONTACT.phoneDisplay}
        </a>
      </div>
    </form>
  );
}
