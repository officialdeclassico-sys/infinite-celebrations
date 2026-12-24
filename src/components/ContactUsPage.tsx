import React, {useCallback, useEffect, useRef, useState} from 'react';
import {
  AlertCircle,
  Check,
  Loader2,
  Mail,
  Pencil,
  Phone,
  Send,
  User,
} from 'lucide-react';
import {
  CONTACT_PAGE_COPY,
  CONTACT_SUBJECT_OPTIONS,
  defaultContactAdapter,
  normalizeContactAdminConfig,
  submitContactMessage,
  validateContactForm,
  type ContactAdminConfig,
  type ContactBackendAdapter,
  type ContactValidationErrors,
} from '../utils/contact';
import {sanitizeNameInput, stripControlCharacters} from '../utils/profile';
import {
  ContactChatBubblesIcon,
  ContactEnvelopeHeaderIllustration,
  ContactMailFilledIcon,
  MyMomentsSubtitleHeartIcon,
} from './CelebrationIllustrations';
import {NeumorphicPressable} from './NeumorphicPressable';
import {PageHeader} from './PageHeader';
import {SocialLinksSection} from './SocialLinksSection';
import {SubjectDropdown} from './SubjectDropdown';

interface ContactUsPageProps {
  onBack: () => void;
  backendAdapter?: ContactBackendAdapter;
}

export const ContactUsPage: React.FC<ContactUsPageProps> = ({
  onBack,
  backendAdapter = defaultContactAdapter,
}) => {
  const [adminConfig, setAdminConfig] = useState<ContactAdminConfig>(() =>
    normalizeContactAdminConfig(null),
  );
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [contactNumber, setContactNumber] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [websiteHoneypot, setWebsiteHoneypot] = useState('');

  const [errors, setErrors] = useState<ContactValidationErrors>({});
  const [hasAttemptedSubmit, setHasAttemptedSubmit] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [configNotice, setConfigNotice] = useState<string | null>(null);
  const [submissionStatus, setSubmissionStatus] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const submittingRef = useRef(false);

  useEffect(() => {
    let active = true;
    void backendAdapter
      .fetchAdminConfig()
      .then((config) => {
        if (!active) return;
        setAdminConfig(normalizeContactAdminConfig(config));
      })
      .catch(() => {
        // Retain safe unconfigured defaults if admin settings lookup fails
      });
    return () => {
      active = false;
    };
  }, [backendAdapter]);

  const validateSingleUpdate = useCallback(
    (patch: Partial<{
      name: string;
      email: string;
      contactNumber: string;
      subject: string;
      message: string;
    }>) =>
      validateContactForm({
        name: patch.name ?? name,
        email: patch.email ?? email,
        contactNumber: patch.contactNumber ?? contactNumber,
        subject: patch.subject ?? subject,
        message: patch.message ?? message,
        websiteHoneypot,
      }),
    [contactNumber, email, message, name, subject, websiteHoneypot],
  );

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const cleaned = stripControlCharacters(e.target.value);
    setName(cleaned);
    setSubmissionStatus(null);
    if (hasAttemptedSubmit) {
      const next = validateSingleUpdate({name: cleaned});
      setErrors((prev) => ({...prev, name: next.errors.name}));
    }
  };

  const handleNameBlur = () => {
    const trimmed = sanitizeNameInput(name);
    if (trimmed !== name) {
      setName(trimmed);
    }
    if (hasAttemptedSubmit || trimmed.length > 0) {
      const next = validateSingleUpdate({name: trimmed});
      setErrors((prev) => ({...prev, name: next.errors.name}));
    }
  };

  const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const cleaned = stripControlCharacters(e.target.value);
    setEmail(cleaned);
    setSubmissionStatus(null);
    if (hasAttemptedSubmit) {
      const next = validateSingleUpdate({email: cleaned});
      setErrors((prev) => ({...prev, email: next.errors.email}));
    }
  };

  const handleEmailBlur = () => {
    const trimmed = email.trim();
    if (trimmed !== email) {
      setEmail(trimmed);
    }
    if (hasAttemptedSubmit || trimmed.length > 0) {
      const next = validateSingleUpdate({email: trimmed});
      setErrors((prev) => ({...prev, email: next.errors.email}));
    }
  };

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const cleaned = stripControlCharacters(e.target.value);
    setContactNumber(cleaned);
    setSubmissionStatus(null);
    if (hasAttemptedSubmit) {
      const next = validateSingleUpdate({contactNumber: cleaned});
      setErrors((prev) => ({...prev, contactNumber: next.errors.contactNumber}));
    }
  };

  const handlePhoneBlur = () => {
    const trimmed = contactNumber.trim();
    if (trimmed !== contactNumber) {
      setContactNumber(trimmed);
    }
    if (hasAttemptedSubmit || trimmed.length > 0) {
      const next = validateSingleUpdate({contactNumber: trimmed});
      setErrors((prev) => ({...prev, contactNumber: next.errors.contactNumber}));
    }
  };

  const handleSubjectChange = (val: string) => {
    setSubject(val);
    setSubmissionStatus(null);
    if (hasAttemptedSubmit) {
      const next = validateSingleUpdate({subject: val});
      setErrors((prev) => ({...prev, subject: next.errors.subject}));
    }
  };

  const handleMessageChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const cleaned = stripControlCharacters(e.target.value);
    setMessage(cleaned);
    setSubmissionStatus(null);
    if (hasAttemptedSubmit) {
      const next = validateSingleUpdate({message: cleaned});
      setErrors((prev) => ({...prev, message: next.errors.message}));
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (submittingRef.current) {
      return;
    }

    setHasAttemptedSubmit(true);
    setSubmissionStatus(null);

    const trimmedName = sanitizeNameInput(name);
    const trimmedEmail = email.trim();
    const trimmedPhone = contactNumber.trim();
    setName(trimmedName);
    setEmail(trimmedEmail);
    setContactNumber(trimmedPhone);

    const validation = validateContactForm({
      name: trimmedName,
      email: trimmedEmail,
      contactNumber: trimmedPhone,
      subject,
      message,
      websiteHoneypot,
    });

    if (validation.isSpamTriggered) {
      setSubmissionStatus({
        type: 'error',
        message: 'Submission could not be processed. Please try again.',
      });
      return;
    }

    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }

    setErrors({});
    submittingRef.current = true;
    setIsSubmitting(true);

    try {
      const result = await submitContactMessage(
        {
          name: trimmedName,
          email: trimmedEmail,
          contactNumber: trimmedPhone,
          subject,
          message,
          websiteHoneypot,
        },
        backendAdapter,
      );

      setSubmissionStatus({
        type: result.status,
        message: result.message,
      });

      if (result.status === 'success') {
        setName('');
        setEmail('');
        setContactNumber('');
        setSubject('');
        setMessage('');
        setHasAttemptedSubmit(false);
        setErrors({});
      }
    } finally {
      submittingRef.current = false;
      setIsSubmitting(false);
    }
  };

  return (
    <div
      data-screen="contact"
      className="min-h-[100dvh] w-full pb-[calc(94px+env(safe-area-inset-bottom))]"
    >
      <div className="mx-auto w-full max-w-[780px] px-3.5 pt-3.5 min-[375px]:px-4 sm:px-8 sm:pt-6">
        {/* A. Global Page Header with envelope illustration */}
        <PageHeader
          onBack={onBack}
          title={CONTACT_PAGE_COPY.heading}
          subtitle={
            <>
              <span>{CONTACT_PAGE_COPY.subtitle}</span>
              <MyMomentsSubtitleHeartIcon className="ml-1 inline-block h-[14px] w-[15px] align-[-2px] sm:h-[16px] sm:w-[17px]" />
              <span className="sr-only"> {CONTACT_PAGE_COPY.subtitleEmoji}</span>
            </>
          }
          illustration={
            <ContactEnvelopeHeaderIllustration className="-mr-2 h-[82px] w-[116px] sm:mr-0 sm:h-[118px] sm:w-[166px]" />
          }
        />

        <main className="space-y-4 sm:space-y-5">
          {/* B. Email Us Card */}
          <section aria-labelledby="email-us-heading">
            <div className="neu-surface flex flex-wrap min-[360px]:flex-nowrap items-center justify-between gap-2 rounded-[22px] px-3 py-3 min-[375px]:px-3.5 min-[375px]:py-3.5 sm:gap-4 sm:rounded-[26px] sm:px-6 sm:py-4.5">
              <div className="flex min-w-0 shrink items-center gap-2.5 sm:gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#CBE3FC] sm:h-12 sm:w-12">
                  <ContactMailFilledIcon className="h-5 w-5 sm:h-[22px] sm:w-[22px]" />
                </div>
                <div className="min-w-0">
                  <h2
                    id="email-us-heading"
                    className="text-[14.5px] font-extrabold leading-tight text-[#102342] min-[390px]:text-[15px] sm:text-[17px]"
                  >
                    {CONTACT_PAGE_COPY.emailCardHeading}
                  </h2>
                  <p className="mt-0.5 text-[10.5px] font-medium leading-[1.25] text-[#4C6282] min-[390px]:text-[11px] sm:text-[13px]">
                    {CONTACT_PAGE_COPY.emailCardSubtitle}
                  </p>
                </div>
              </div>

              {adminConfig.contactEmail ? (
                <a
                  href={`mailto:${adminConfig.contactEmail}`}
                  aria-label={`Send email to ${adminConfig.contactEmail}`}
                  className="neu-card-compact neu-interactive inline-flex min-w-0 max-w-[54%] min-h-[38px] shrink-0 items-center gap-1.5 rounded-[13px] px-2.5 py-2 text-[10.5px] font-semibold text-[#128DF0] min-[390px]:text-[11px] sm:min-h-[44px] sm:max-w-none sm:gap-2 sm:rounded-[14px] sm:px-4 sm:text-[13.5px]"
                >
                  <ContactMailFilledIcon className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" />
                  <span className="truncate">{adminConfig.contactEmail}</span>
                </a>
              ) : (
                <button
                  type="button"
                  data-configured="false"
                  onClick={() =>
                    setConfigNotice(
                      'Support email address is not configured in admin settings yet.',
                    )
                  }
                  className="neu-card-compact neu-interactive inline-flex min-w-0 max-w-[54%] min-h-[38px] shrink-0 items-center gap-1.5 rounded-[13px] px-2.5 py-2 text-[10.5px] font-semibold text-[#4C6282] min-[390px]:text-[11px] sm:min-h-[44px] sm:max-w-none sm:gap-2 sm:rounded-[14px] sm:px-4 sm:text-[13px]"
                >
                  <Mail
                    className="h-3.5 w-3.5 shrink-0 text-[#6B85A8] sm:h-4 sm:w-4"
                    aria-hidden="true"
                  />
                  <span className="truncate">{CONTACT_PAGE_COPY.emailUnconfiguredLabel}</span>
                </button>
              )}
            </div>
          </section>

          {/* C. Send Us a Message Form Card */}
          <section aria-labelledby="send-message-heading">
            <div className="neu-surface rounded-[24px] px-4 py-4.5 sm:rounded-[28px] sm:px-6 sm:py-6">
              <div className="flex items-start gap-3">
                <ContactChatBubblesIcon className="mt-0.5 h-8 w-9 shrink-0 sm:h-9 sm:w-10" />
                <div className="min-w-0">
                  <h2
                    id="send-message-heading"
                    className="text-[17px] font-extrabold leading-tight text-[#102342] sm:text-[20px]"
                  >
                    {CONTACT_PAGE_COPY.formHeading}
                  </h2>
                  <p className="mt-0.5 text-[11.5px] font-medium leading-snug text-[#4C6282] sm:text-[13.5px]">
                    {CONTACT_PAGE_COPY.formSubtitle}
                  </p>
                </div>
              </div>

              <form noValidate onSubmit={handleSubmit} className="mt-4 space-y-3 sm:mt-5 sm:space-y-3.5">
                {/* Anti-spam honeypot field */}
                <div className="sr-only" aria-hidden="true">
                  <label htmlFor="contact-website-hp">Leave this field empty</label>
                  <input
                    id="contact-website-hp"
                    name="website"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={websiteHoneypot}
                    onChange={(e) => setWebsiteHoneypot(e.target.value)}
                  />
                </div>

                {/* Field 1: Name */}
                <div>
                  <label htmlFor="contact-name" className="sr-only">
                    Your Name
                  </label>
                  <div
                    data-invalid={errors.name ? 'true' : 'false'}
                    className="neu-input-shell flex min-h-[48px] items-center gap-3 rounded-[16px] px-3.5 sm:min-h-[52px] sm:px-4"
                  >
                    <User
                      className="h-[18px] w-[18px] shrink-0 text-[#128DF0]"
                      fill="#128DF0"
                      strokeWidth={1.6}
                      aria-hidden="true"
                    />
                    <input
                      id="contact-name"
                      name="name"
                      type="text"
                      required
                      autoComplete="name"
                      placeholder="Your Name *"
                      value={name}
                      onChange={handleNameChange}
                      onBlur={handleNameBlur}
                      aria-invalid={Boolean(errors.name)}
                      aria-describedby={errors.name ? 'contact-name-error' : undefined}
                      className="w-full bg-transparent py-2.5 text-[14px] font-medium text-[#102342] placeholder:font-medium placeholder:text-[#5B7294] focus:outline-none sm:text-[15px]"
                    />
                  </div>
                  {errors.name && (
                    <p
                      id="contact-name-error"
                      role="alert"
                      className="mt-1 px-1 text-[12px] font-semibold text-[#C62828]"
                    >
                      {errors.name}
                    </p>
                  )}
                </div>

                {/* Field 2: Email */}
                <div>
                  <label htmlFor="contact-email" className="sr-only">
                    Your Email
                  </label>
                  <div
                    data-invalid={errors.email ? 'true' : 'false'}
                    className="neu-input-shell flex min-h-[48px] items-center gap-3 rounded-[16px] px-3.5 sm:min-h-[52px] sm:px-4"
                  >
                    <ContactMailFilledIcon className="h-[18px] w-[18px] shrink-0" />
                    <input
                      id="contact-email"
                      name="email"
                      type="email"
                      required
                      autoComplete="email"
                      placeholder="Your Email *"
                      value={email}
                      onChange={handleEmailChange}
                      onBlur={handleEmailBlur}
                      aria-invalid={Boolean(errors.email)}
                      aria-describedby={errors.email ? 'contact-email-error' : undefined}
                      className="w-full bg-transparent py-2.5 text-[14px] font-medium text-[#102342] placeholder:font-medium placeholder:text-[#5B7294] focus:outline-none sm:text-[15px]"
                    />
                  </div>
                  {errors.email && (
                    <p
                      id="contact-email-error"
                      role="alert"
                      className="mt-1 px-1 text-[12px] font-semibold text-[#C62828]"
                    >
                      {errors.email}
                    </p>
                  )}
                </div>

                {/* Field 3: Contact Number */}
                <div>
                  <label htmlFor="contact-phone" className="sr-only">
                    Your Contact Number
                  </label>
                  <div
                    data-invalid={errors.contactNumber ? 'true' : 'false'}
                    className="neu-input-shell flex min-h-[48px] items-center gap-3 rounded-[16px] px-3.5 sm:min-h-[52px] sm:px-4"
                  >
                    <Phone
                      className="h-[18px] w-[18px] shrink-0 text-[#128DF0]"
                      fill="#128DF0"
                      strokeWidth={1.5}
                      aria-hidden="true"
                    />
                    <input
                      id="contact-phone"
                      name="contactNumber"
                      type="tel"
                      inputMode="tel"
                      required
                      autoComplete="tel"
                      placeholder="Your Contact Number *"
                      value={contactNumber}
                      onChange={handlePhoneChange}
                      onBlur={handlePhoneBlur}
                      aria-invalid={Boolean(errors.contactNumber)}
                      aria-describedby={
                        errors.contactNumber ? 'contact-phone-error' : undefined
                      }
                      className="w-full bg-transparent py-2.5 text-[14px] font-medium text-[#102342] placeholder:font-medium placeholder:text-[#5B7294] focus:outline-none sm:text-[15px]"
                    />
                  </div>
                  {errors.contactNumber && (
                    <p
                      id="contact-phone-error"
                      role="alert"
                      className="mt-1 px-1 text-[12px] font-semibold text-[#C62828]"
                    >
                      {errors.contactNumber}
                    </p>
                  )}
                </div>

                {/* Field 4: Custom Subject Dropdown */}
                <div>
                  <SubjectDropdown
                    id="contact-subject"
                    name="subject"
                    label="Subject"
                    value={subject}
                    options={CONTACT_SUBJECT_OPTIONS}
                    placeholder="Select a Subject"
                    hasError={Boolean(errors.subject)}
                    describedBy={errors.subject ? 'contact-subject-error' : undefined}
                    onChange={handleSubjectChange}
                  />
                  {errors.subject && (
                    <p
                      id="contact-subject-error"
                      role="alert"
                      className="mt-1 px-1 text-[12px] font-semibold text-[#C62828]"
                    >
                      {errors.subject}
                    </p>
                  )}
                </div>

                {/* Field 5: Message Textarea */}
                <div>
                  <label htmlFor="contact-message" className="sr-only">
                    Your Message
                  </label>
                  <div
                    data-invalid={errors.message ? 'true' : 'false'}
                    className="neu-input-shell flex items-start gap-3 rounded-[16px] px-3.5 py-2.5 sm:px-4 sm:py-3"
                  >
                    <Pencil
                      className="mt-1.5 h-[18px] w-[18px] shrink-0 text-[#128DF0]"
                      strokeWidth={2.1}
                      aria-hidden="true"
                    />
                    <textarea
                      id="contact-message"
                      name="message"
                      required
                      rows={4}
                      maxLength={2000}
                      placeholder="Your Message *"
                      value={message}
                      onChange={handleMessageChange}
                      aria-invalid={Boolean(errors.message)}
                      aria-describedby={errors.message ? 'contact-message-error' : undefined}
                      className="min-h-[88px] w-full resize-none bg-transparent py-0.5 text-[14px] font-medium text-[#102342] placeholder:font-medium placeholder:text-[#5B7294] focus:outline-none sm:text-[15px]"
                    />
                  </div>
                  {errors.message && (
                    <p
                      id="contact-message-error"
                      role="alert"
                      className="mt-1 px-1 text-[12px] font-semibold text-[#C62828]"
                    >
                      {errors.message}
                    </p>
                  )}
                </div>

                {/* Submit Button */}
                <div className="pt-0.5">
                  <NeumorphicPressable
                    type="submit"
                    disabled={isSubmitting || !adminConfig.formSubmissionsEnabled}
                    className="neu-btn-rect-primary type-btn-primary flex min-h-[48px] w-full items-center justify-center gap-2 rounded-[14px] px-6 py-3 text-[15px] text-white sm:min-h-[52px] sm:rounded-[16px] sm:text-[16px]"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="h-[18px] w-[18px] animate-spin" aria-hidden="true" />
                        <span>Sending Message...</span>
                      </>
                    ) : (
                      <>
                        <Send className="h-[17px] w-[17px]" strokeWidth={2.2} aria-hidden="true" />
                        <span>Send Message</span>
                      </>
                    )}
                  </NeumorphicPressable>
                </div>

                {/* Submission Result Banner */}
                {submissionStatus && (
                  <div
                    role={submissionStatus.type === 'error' ? 'alert' : 'status'}
                    aria-live="polite"
                    className={`neu-card-compact flex items-start gap-2.5 rounded-[16px] px-4 py-3 text-[12.5px] font-semibold leading-[1.45] sm:text-[13px] ${
                      submissionStatus.type === 'error'
                        ? 'text-[#B91C1C]'
                        : 'text-[#0F766E]'
                    }`}
                  >
                    {submissionStatus.type === 'success' ? (
                      <Check className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    ) : (
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    )}
                    <span>{submissionStatus.message}</span>
                  </div>
                )}
              </form>
            </div>
          </section>

          {/* D. Follow Us Section — Reusing shared SocialLinksSection */}
          <div className="pt-1 sm:pt-2">
            <SocialLinksSection
              heading={CONTACT_PAGE_COPY.followHeading}
              subtitle={CONTACT_PAGE_COPY.followSubtitle}
              headingId="follow-us-heading"
              socialUrls={adminConfig.socialUrls}
              onUnconfiguredSelect={(msg) => setConfigNotice(msg)}
            />

            {configNotice && (
              <div
                role="status"
                aria-live="polite"
                className="neu-card-compact mt-3 flex items-center justify-between gap-3 rounded-[14px] px-3.5 py-2.5 text-[12px] font-medium text-[#4C6282] sm:text-[12.5px]"
              >
                <span>{configNotice}</span>
                <button
                  type="button"
                  onClick={() => setConfigNotice(null)}
                  className="shrink-0 cursor-pointer font-bold text-[#128DF0] focus-visible:outline-2 focus-visible:outline-[#128DF0]"
                >
                  Dismiss
                </button>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};
